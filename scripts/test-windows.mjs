import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import console from 'node:console'
import { existsSync, mkdtempSync, readFileSync, writeFileSync, cpSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { createServer, request } from 'node:http'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium, expect } from '@playwright/test'

const port = process.env.TEST_ISOLATED === '1' ? 4186 : 4173
const url = 'http://127.0.0.1:' + port
const out = 'release/' + JSON.parse(readFileSync('package.json', 'utf8')).version
mkdirSync('.cache', { recursive: true })
const temp = resolve(mkdtempSync('.cache/portable test '))
const folder = join(temp, 'QuizStudio')
const previous = join(temp, 'previous')
execFileSync('tar.exe', ['-xf', out + '/QuizStudio-Windows-x64.zip', '-C', temp])
if (port !== 4173) {
  const server = join(folder, 'server.mjs')
  writeFileSync(
    server,
    readFileSync(server, 'utf8').replace('const port = 4173', 'const port = ' + port),
  )
}
const profile = join(temp, 'user')
mkdirSync(join(profile, 'QuizStudio'), { recursive: true })
const desktop = join(profile, 'Desktop')
mkdirSync(desktop)
const shortcut = join(desktop, 'Quiz Studio.lnk')
function inspectShortcut() {
  const ps = join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  return execFileSync(
    ps,
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      `$s=(New-Object -ComObject WScript.Shell).CreateShortcut($env:TEST_LINK)
    if ($s.TargetPath -ne (Join-Path $env:EXPECTED_DIR 'Start-QuizStudio.bat') -or $s.WorkingDirectory -ne $env:EXPECTED_DIR -or $s.WindowStyle -ne 7 -or $s.IconLocation -ne ((Join-Path $env:EXPECTED_DIR 'QuizStudio.ico')+',0')) { exit 1 }`,
    ],
    { env: { ...process.env, TEST_LINK: shortcut, EXPECTED_DIR: folder }, windowsHide: true },
  )
}
const config = join(profile, 'QuizStudio', 'google.json')
const google = JSON.stringify({
  VITE_GOOGLE_CLIENT_ID: '123-test.apps.googleusercontent.com',
  VITE_GOOGLE_PICKER_API_KEY: 'mock-only',
  VITE_GOOGLE_PROJECT_NUMBER: '123',
})
const check = async (path, host = '127.0.0.1:' + port) =>
  new Promise((resolve, reject) => {
    request(url + path, { headers: { host } }, (r) => {
      let text = ''
      r.on('data', (data) => (text += data))
      r.on('end', () => resolve({ status: r.statusCode, headers: r.headers, text }))
    })
      .on('error', reject)
      .end()
  })
function start(cwd = folder) {
  const child = spawn(process.env.ComSpec, ['/d', '/c', 'Start-QuizStudio.bat'], {
    cwd,
    windowsHide: true,
    env: {
      ...process.env,
      LOCALAPPDATA: profile,
      QUIZ_STUDIO_NO_OPEN: '1',
      QUIZ_STUDIO_TEST_DESKTOP: desktop,
    },
  })
  let text = ''
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (data) => (text += data))
  const done = once(child, 'exit')
  return { done, child, log: () => text }
}
async function stop(proc) {
  if (proc.child.exitCode === null) proc.child.stdin.end('\r\n')
  const [code] = await proc.done
  assert.equal(code, 0, proc.log())
}
async function ready(proc, retries = 100) {
  for (let i = 0; i < retries; i++) {
    if (
      proc.log().includes(url) &&
      proc.child.exitCode === null &&
      (await check('/')).status === 200
    )
      return
    await delay(100)
  }
  throw Error(proc.log())
}
const conflict = createServer((_, res) => res.end('unrelated'))
conflict.listen(port, '127.0.0.1')
await once(conflict, 'listening')
try {
  const busy = start()
  busy.child.stdin.end('x\r\n')
  assert.equal((await busy.done)[0], 1, busy.log())
  assert.equal((await check('/')).text, 'unrelated')
} finally {
  conflict.close()
}
assert(!existsSync(shortcut))
console.log('Occupied port preserved')
cpSync(folder, previous, { recursive: true, filter: (path) => path !== join(folder, 'web') })
execFileSync(
  process.env.ComSpec,
  ['/d', '/c', 'pnpm.cmd exec vite build --mode windows --outDir .cache/windows-A'],
  { env: { ...process.env, VITE_APP_NAME: 'Quiz Studio A' }, stdio: 'ignore' },
)
cpSync('.cache/windows-A', join(previous, 'web'), { recursive: true })
let proc = start(previous)
let browser
try {
  await ready(proc)
  assert.equal((await check('/local-config.js')).text, 'globalThis.quizStudioGoogle={};')
  await expect.poll(() => existsSync(shortcut), { timeout: 12000 }).toBe(true)
  const duplicate = start(previous)
  assert.equal((await duplicate.done)[0], 0, duplicate.log())
  assert(duplicate.log().includes('dùng lại'))
  console.log('Batch launch and instance reuse passed')
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage()
  const button = (name) => page.getByRole('button', { name, exact: typeof name === 'string' })
  const link = (name) => page.getByRole('link', { name, exact: true })
  await page.route('**/*', (r) =>
    r
      .request()
      .url()
      .startsWith(url + '/')
      ? r.continue()
      : r.abort(),
  )
  await page.goto(url)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await expect(page).toHaveTitle(/Quiz Studio A/)
  await link('Mở thư viện').click()
  await page.getByLabel('Chọn tệp đề và ảnh').setInputFiles('fixtures/single-choice.md')
  await button('Xem trước').click()
  await button('Thêm vào thư viện').click()
  await button(/Bắt đầu/).click()
  await page.getByText('08:45', { exact: true }).click()
  await expect(page.getByRole('radio').nth(1)).toBeChecked()
  const session = page.url()
  await button('Tạm dừng').click()
  await button('Học tiếp').waitFor()
  const previousLink = readFileSync(shortcut)
  writeFileSync(config, google)
  if (port === 4186) {
    // Only drive the real WPF controls in the extracted, isolated test copy.
    const file = join(folder, 'restart.ps1')
    const original = readFileSync(file, 'utf8')
    function press(button) {
      const hook =
        '$window.Add_ContentRendered({ $' +
        button +
        '.RaiseEvent([System.Windows.RoutedEventArgs]::new([System.Windows.Controls.Button]::ClickEvent)) })'
      writeFileSync(
        file,
        original.replace('if ($window.ShowDialog()', hook + '\nif ($window.ShowDialog()'),
      )
    }
    press('cancel')
    const cancelled = start()
    cancelled.child.stdin.end('\r\n')
    assert.equal((await cancelled.done)[0], 0, cancelled.log())
    assert.equal(proc.child.exitCode, null)
    assert.deepEqual(readFileSync(shortcut), previousLink)
    assert.equal((await check('/local-config.js')).text, 'globalThis.quizStudioGoogle={};')
    press('confirm')
    const old = proc
    const next = start()
    try {
      await ready(next, 300)
    } catch (error) {
      next.child.stdin.end('\r\n')
      throw error
    } finally {
      writeFileSync(file, original)
    }
    proc = next
    old.child.stdin.end('\r\n')
    await old.done
    console.log('Confirmed restart and cancellation passed')
  } else {
    await stop(proc)
    await assert.rejects(check('/'))
    proc = start()
    await ready(proc)
  }
  await expect
    .poll(() => !readFileSync(shortcut).equals(previousLink), { timeout: 12000 })
    .toBe(true)
  inspectShortcut()
  console.log('Desktop shortcut created and migrated')
  assert.equal((await check('/settings')).status, 200)
  assert.equal((await check('/assets/missing.js')).status, 404)
  assert.equal((await check('/server.mjs')).status, 404)
  assert.equal((await check('/', 'invalid.example')).status, 403)
  assert.equal((await check('/local-config.js')).headers['cache-control'], 'no-store')
  assert.equal((await check('/sw.js')).headers['cache-control'], 'no-cache')
  const html = await check('/')
  const script = html.text.match(/src="(\/assets\/[^"]+.js)"/)[1]
  assert.match((await check(script)).headers['cache-control'], /immutable/)
  await page.evaluate(async () => {
    await (await navigator.serviceWorker.ready).update()
  })
  await link('Về trang chủ').click()
  await link('Cài đặt').click()
  await button('Lưu và cập nhật').click({ timeout: 15000 })
  await expect(page).toHaveTitle(/Quiz Studio$/)
  await link('Trang chủ').click()
  await link('Học tiếp').click()
  await expect(page).toHaveURL(session)
  await button('Học tiếp').click()
  await expect(page.getByRole('radio').nth(1)).toBeChecked()
  await button('Nộp bài').click()
  await button('Xác nhận nộp').click()
  await expect(page.getByText('1/1 điểm')).toBeVisible()
  await page.reload()
  await expect(page.getByText('1/1 điểm')).toBeVisible()
  assert.equal(readFileSync(config, 'utf8'), google)
  console.log('Two builds, SW update, session, score and config preserved')
  await browser.close()
  await new Promise((resolve, reject) => {
    const suite = spawn(
      process.env.ComSpec,
      [
        '/d',
        '/c',
        'pnpm.cmd test:e2e tests/google.spec.ts tests/sync.spec.ts tests/study.spec.ts --workers=2 --reporter=list',
      ],
      {
        windowsHide: true,
        stdio: 'inherit',
        env: { ...process.env, TEST_PORTABLE: '1', TEST_GOOGLE_MOCK: '1' },
      },
    )
    suite.on('exit', (code) => (code === 0 ? resolve() : reject(Error('Portable suite failed'))))
  })
} finally {
  await browser?.close()
  await stop(proc)
}
await assert.rejects(check('/'))
console.log('Stopped')
const managed = readFileSync(shortcut)
await stop(start())
assert.deepEqual(readFileSync(shortcut), managed)
const foreign = shortcut
const shell = join(
  process.env.SystemRoot,
  'System32',
  'WindowsPowerShell',
  'v1.0',
  'powershell.exe',
)
execFileSync(
  shell,
  [
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    `$s=(New-Object -ComObject WScript.Shell).CreateShortcut($env:TEST_LINK)
  $s.TargetPath=$env:ComSpec
  $s.Description='Custom shortcut'
  $s.Save()`,
  ],
  { env: { ...process.env, TEST_LINK: foreign }, windowsHide: true },
)
const custom = readFileSync(foreign)
await stop(start())
assert.deepEqual(readFileSync(foreign), custom)
console.log('Repeat launch and custom shortcut preserved')

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import console from 'node:console'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { Buffer } from 'node:buffer'
import { request } from 'node:https'
assert.equal(process.platform, 'win32')
const runtime = 'node-v24.24.0-win-x64'
const archive = '.cache/' + runtime + '.zip'
const expected = '97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc'
const sha = (data) => createHash('sha256').update(data).digest('hex')
mkdirSync('.cache', { recursive: true })
const out = 'release/' + JSON.parse(readFileSync('package.json', 'utf8')).version
mkdirSync(out, { recursive: true })
if (!existsSync(archive)) {
  const data = await new Promise((resolve, reject) => {
    const req = request('https://nodejs.org/dist/v24.24.0/' + runtime + '.zip', (res) => {
      if (res.statusCode !== 200) {
        res.resume()
        reject(Error('Node download failed'))
        return
      }
      const chunks = []
      res
        .on('data', (chunk) => chunks.push(chunk))
        .on('error', reject)
        .on('end', () => resolve(Buffer.concat(chunks)))
    })
    req.on('error', reject).end()
  })
  assert.equal(sha(data), expected)
  writeFileSync(archive, data, { flag: 'wx' })
}
assert.equal(sha(readFileSync(archive)), expected, 'Unexpected Node.js archive')
const stage = mkdtempSync('.cache/windows-')
const app = join(stage, 'QuizStudio')
const tar = join(process.env.SystemRoot, 'System32', 'tar.exe')
mkdirSync(app)
execFileSync(tar, ['-xf', archive, '-C', app, runtime + '/node.exe', runtime + '/LICENSE'])
renameSync(join(app, runtime), join(app, 'runtime'))
copyFileSync('windows/QuizStudio.ico', join(app, 'QuizStudio.ico'))
copyFileSync('windows/restart.ps1', join(app, 'restart.ps1'))
copyFileSync('windows/shortcut.ps1', join(app, 'shortcut.ps1'))
for (const name of ['server.mjs', 'headers.json', 'google.example.json', 'Start-QuizStudio.bat']) {
  const data = readFileSync(join('windows', name), 'utf8')
  writeFileSync(join(app, name), name.endsWith('.bat') ? data.replace(/\r?\n/g, '\r\n') : data)
}
copyFileSync('docs/WINDOWS.md', join(app, 'HUONG-DAN.txt'))
const src = 'dist-windows'
mkdirSync(join(app, 'web/assets'), { recursive: true })
for (const name of readdirSync(src, { recursive: true })) {
  if (name === 'assets') continue
  if (name === 'licenses.md' || name === 'material-symbols.LICENSE.txt') {
    copyFileSync(join(src, name), join(app, name))
    continue
  }
  assert(
    /^(?:assets\/[\w.-]+\.(?:js|css|woff2?|ttf|svg|png)|index\.html|bird\.svg|(?:apple-touch-icon|icon-192|icon-512|maskable-512)\.png|manifest\.webmanifest|sw\.js|update-guard\.js|workbox-[\w-]+\.js)$/.test(
      name.replaceAll('\\', '/'),
    ),
    'Unexpected build artifact',
  )
  const bytes = readFileSync(join(src, name))
  if (/\.(js|css|html|webmanifest)$/.test(name))
    assert(
      !/GOCSPX-|ya29\.|AIza[\w-]{25}|\d+[-\w]+\.apps\.googleusercontent\.com|BEGIN PRIVATE KEY/.test(
        bytes.toString(),
      ),
      'Unexpected Google or private configuration in web assets',
    )
  writeFileSync(join(app, 'web', name), bytes)
}
const zip = out + '/QuizStudio-Windows-x64.zip'
execFileSync(tar, ['-a', '-cf', join(stage, 'portable.zip'), '-C', stage, 'QuizStudio'])
renameSync(join(stage, 'portable.zip'), zip)
const digest = sha(readFileSync(zip))
writeFileSync(zip + '.sha256', digest + '  QuizStudio-Windows-x64.zip\n')
console.log(zip, digest)

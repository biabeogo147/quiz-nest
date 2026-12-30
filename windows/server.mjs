import console from 'node:console'
import process from 'node:process'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn, spawnSync } from 'node:child_process'
import headers from './headers.json' with { type: 'json' }

const host = '127.0.0.1'
const port = 4173
const authority = host + ':' + port
const url = 'http://' + authority + '/'
const root = fileURLToPath(new URL('./web/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
}

function googleConfig() {
  const file = join(process.env.LOCALAPPDATA, 'QuizStudio', 'google.json')
  try {
    const data = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
    const valid = {
      VITE_GOOGLE_CLIENT_ID: /^\d+[-\w]*\.apps\.googleusercontent\.com$/,
      VITE_GOOGLE_PICKER_API_KEY: /^[\w-]+$/,
      VITE_GOOGLE_PROJECT_NUMBER: /^\d+$/,
    }
    if (
      !data ||
      Array.isArray(data) ||
      typeof data !== 'object' ||
      Object.entries(data).some(
        ([k, v]) =>
          !Object.hasOwn(valid, k) || typeof v !== 'string' || (v !== '' && !valid[k].test(v)),
      )
    )
      throw Error()
    if (
      Boolean(data.VITE_GOOGLE_PICKER_API_KEY) !== Boolean(data.VITE_GOOGLE_PROJECT_NUMBER) ||
      (data.VITE_GOOGLE_PICKER_API_KEY && !data.VITE_GOOGLE_CLIENT_ID)
    )
      throw Error()
    return data
  } catch (error) {
    if (error.code !== 'ENOENT')
      console.error(
        'Cấu hình Google không hợp lệ. Kiểm tra %LOCALAPPDATA%\\QuizStudio\\google.json. Đang mở chế độ khách.',
      )
    return {}
  }
}

// Serve only the immutable snapshot read at launch. Never resolve a request against the filesystem.
const files = new Map()
const fingerprint = createHash('sha256')
  .update(import.meta.dirname)
  .update(readFileSync(new URL(import.meta.url)))
  .update(JSON.stringify(headers))
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !Object.hasOwn(types, extname(entry.name))) continue
  const path = join(entry.parentPath, entry.name)
  const name = '/' + path.slice(root.length).split(sep).join('/')
  const bytes = readFileSync(path)
  files.set(name, bytes)
  fingerprint.update(name).update(bytes)
}
if (!files.has('/index.html') || !files.has('/sw.js'))
  throw Error('Thiếu tệp ứng dụng. Hãy giải nén lại toàn bộ gói.')
const config = Buffer.from('globalThis.quizStudioGoogle=' + JSON.stringify(googleConfig()) + ';')
files.set('/local-config.js', config)
const identity = fingerprint.update(config).digest('hex')

const server = createServer((req, res) => {
  const send = (code) => {
    res.writeHead(code, { 'Cache-Control': 'no-store' })
    res.end()
  }
  if (req.headers.host !== authority) return send(403)
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405)
  let path = req.url.split('?')[0]
  if (path === '/.quiz-studio') {
    res.writeHead(200, { 'Cache-Control': 'no-store', 'X-Quiz-Studio': identity })
    return res.end()
  }
  if (
    path === '/' ||
    /^\/(library|settings|statistics|review|quiz|(?:deck|quiz|result)\/[\w-]+)\/?$/.test(path)
  )
    path = '/index.html'
  const body = files.get(path)
  if (!body) return send(404)
  const cache =
    path === '/local-config.js'
      ? 'no-store'
      : path.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : 'no-cache'
  res.writeHead(200, {
    ...headers,
    'Content-Type': types[extname(path)],
    'Content-Length': body.length,
    'Cache-Control': cache,
  })
  res.end(req.method === 'HEAD' ? undefined : body)
})
function ensureShortcut() {
  if (process.env.QUIZ_STUDIO_NO_OPEN === '1' && !process.env.QUIZ_STUDIO_TEST_DESKTOP) return
  const warn = () =>
    console.warn('Không tạo được lối tắt Desktop. Bạn vẫn có thể mở Start-QuizStudio.bat.')
  const ps = join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  const shortcut = spawn(
    ps,
    [
      '-NoLogo',
      '-NoProfile',
      '-NonInteractive',
      '-File',
      join(import.meta.dirname, 'shortcut.ps1'),
    ],
    {
      windowsHide: true,
      stdio: 'ignore',
      timeout: 10000,
    },
  )
  shortcut.once('error', warn)
  shortcut.once('exit', (code) => {
    if (code !== 0) warn()
  })
}
function open() {
  ensureShortcut()
  console.log('Quiz Studio ' + url)
  if (process.env.QUIZ_STUDIO_NO_OPEN === '1') return
  const child = spawn(join(process.env.SystemRoot, 'explorer.exe'), [url], {
    stdio: 'ignore',
    windowsHide: true,
  })
  child.on('error', () => console.error('Hãy mở địa chỉ trên bằng trình duyệt.'))
  child.unref()
}
let retried = false
server.on('error', async (error) => {
  if (error.code === 'EADDRINUSE') {
    try {
      const response = await fetch(url + '.quiz-studio', {
        method: 'HEAD',
        redirect: 'error',
        signal: AbortSignal.timeout(2000),
      })
      if (response.ok && response.headers.get('x-quiz-studio') === identity) {
        console.log('Đang dùng lại cửa sổ máy chủ.')
        open()
        return
      }
      const current = response.headers.get('x-quiz-studio')
      if (!retried && response.ok && /^[a-f0-9]{64}$/.test(current ?? '')) {
        const result = spawnSync(
          join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
          [
            '-NoProfile',
            '-NonInteractive',
            '-STA',
            '-ExecutionPolicy',
            'Bypass',
            '-File',
            join(import.meta.dirname, 'restart.ps1'),
            '-Port',
            String(port),
            '-Identity',
            current,
          ],
          { windowsHide: true, stdio: ['ignore', 'ignore', 'inherit'] },
        )
        if (result.status === 3) return
        if (result.status === 0) {
          retried = true
          server.listen({ host, port, exclusive: true })
          return
        }
      }
    } catch {
      /* Unknown listener. Never open it or terminate it. */
    }
  }
  console.error(
    'Không thể dùng ' +
      url +
      ' Hãy dừng bản cũ hoặc kiểm tra ứng dụng đang dùng cổng 4173. Không tự đổi cổng.',
  )
  process.exitCode = 1
})
server.once('listening', () => {
  console.log(
    'Giữ cửa sổ này khi học. Tạm dừng bài, chờ lưu và đóng các tab Quiz Studio trước khi nhấn Enter để dừng.',
  )
  open()
  function stop() {
    process.stdin.destroy()
    server.close(() => console.log('Đã dừng Quiz Studio.'))
    // Chromium may keep speculative TCP connections open without sending a request.
    // Only static reads are served here. Allow in-flight responses to drain first.
    setTimeout(() => server.closeAllConnections(), 2000).unref()
  }
  process.once('SIGINT', stop)
  process.stdin.once('data', stop)
})

server.listen({ host, port, exclusive: true })

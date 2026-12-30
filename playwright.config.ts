import { chromium, defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
const dev = process.env.TEST_DEV === '1'
const portable = process.env.TEST_PORTABLE === '1'
const browser = process.env.TEST_BROWSER
const port = dev ? 5176 : 4176
const baseURL =
  'http://127.0.0.1:' + (portable ? (process.env.TEST_ISOLATED === '1' ? 4186 : 4173) : port)
export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL,
    browserName: browser === 'webkit' ? 'webkit' : 'chromium',
    channel:
      browser === 'webkit'
        ? undefined
        : browser === 'msedge'
          ? 'msedge'
          : existsSync(chromium.executablePath())
            ? 'chromium'
            : 'chrome',
  },
  webServer: portable
    ? undefined
    : {
        command:
          'pnpm ' +
          (dev ? 'dev' : 'preview') +
          ' --host 127.0.0.1 --port ' +
          port +
          ' --strictPort',
        url: baseURL,
      },
})

import { test, expect, chromium, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
const button = (p: Page, name: string | RegExp) =>
  p.getByRole('button', { name, exact: typeof name === 'string' })
const link = (p: Page, name: string) => p.getByRole('link', { name, exact: true })
async function ready(p: Page) {
  await p.goto('/')
  await p.waitForFunction(() => !!navigator.serviceWorker.controller)
}
async function quiz(p: Page) {
  await link(p, 'Mở thư viện').click()
  await p.getByLabel('Chọn tệp đề và ảnh').setInputFiles('fixtures/single-choice.md')
  await button(p, 'Xem trước').click()
  await button(p, 'Thêm vào thư viện').click()
  await button(p, /Bắt đầu/).click()
  await p.getByText('08:45', { exact: true }).click()
  await expect(p.getByRole('radio').nth(1)).toBeChecked()
}
test.skip(process.env.TEST_DEV === '1', 'Requires built service worker')
test('manifest, cached assets and browser installability', async ({
  page,
  browserName,
  baseURL,
  channel,
}) => {
  await ready(page)
  const manifest = await page.evaluate(async () => (await fetch('/manifest.webmanifest')).json())
  expect(manifest).toMatchObject({
    name: 'Quiz Studio',
    scope: '/',
    start_url: '/',
    display: 'standalone',
  })
  expect(manifest.icons).toContainEqual(
    expect.objectContaining({ purpose: 'maskable', sizes: '512x512' }),
  )
  const urls = await page.evaluate(async () => {
    const keys = await caches.keys()
    return (
      await Promise.all(
        keys.map(async (k) => (await (await caches.open(k)).keys()).map((r) => r.url)),
      )
    ).flat()
  })
  expect(urls.some((u) => u.includes('.woff2'))).toBe(true)
  expect(
    urls.every(
      (s) =>
        new URL(s).origin === new URL(page.url()).origin && !/oauth|access_token|\/api\//.test(s),
    ),
  ).toBe(true)
  for (const icon of manifest.icons) expect(urls.some((url) => url.includes(icon.src))).toBe(true)
  if (browserName === 'chromium') {
    const profile = await chromium.launchPersistentContext('', { channel, baseURL })
    try {
      const tab = await profile.newPage()
      await ready(tab)
      const cdp = await profile.newCDPSession(tab)
      await cdp.send('Page.enable')
      const report = await cdp.send('Page.getInstallabilityErrors')
      expect(report.installabilityErrors).toEqual([])
    } finally {
      await profile.close()
    }
  }
})
test('a waiting update preserves answers and cannot take over another tab', async ({
  page,
  context,
}) => {
  await ready(page)
  await quiz(page)
  const id = page.url()
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('/sw.js?release=2', { scope: '/' })
  })
  await page.waitForFunction(
    async () => !!(await navigator.serviceWorker.getRegistration())?.waiting,
  )
  await expect(page).toHaveURL(id)
  await expect(page.getByRole('radio').nth(1)).toBeChecked()
  await button(page, 'Tạm dừng').click()
  await link(page, 'Về trang chủ').click()
  await link(page, 'Cài đặt').click()
  const apply = button(page, 'Lưu và cập nhật')
  await expect(apply).toBeVisible()
  const second = await context.newPage()
  await second.goto('/bird.svg')
  await apply.click()
  await expect(page.getByText(/đóng các tab Quiz Studio khác/)).toBeVisible()
  await second.close()
  await Promise.all([page.waitForEvent('domcontentloaded'), apply.click()])
  await link(page, 'Trang chủ').click()
  await link(page, 'Học tiếp').click()
  await expect(page).toHaveURL(id)
  await button(page, 'Học tiếp').click()
  await expect(page.getByRole('radio').nth(1)).toBeChecked()
})
test('background checkpoint and offline restore in a fresh profile from backup', async ({
  page,
  browser,
  baseURL,
  context,
}) => {
  await ready(page)
  await context.setOffline(true)
  await quiz(page)
  const id = page.url()
  await page.evaluate(() => {
    window.dispatchEvent(new Event('pagehide'))
  })
  await expect(button(page, 'Học tiếp')).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
  await link(page, 'Về trang chủ').click()
  await link(page, 'Cài đặt').click()
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    button(page, 'Xuất bản sao lưu').click(),
  ])
  const other = await browser.newPage({ baseURL })
  try {
    await ready(other)
    await other.context().setOffline(true)
    await link(other, 'Cài đặt').click()
    other.once('dialog', (d) => d.accept())
    await other.locator('input[accept*="quizbackup"]').setInputFiles({
      name: file.suggestedFilename(),
      mimeType: 'application/octet-stream',
      buffer: readFileSync(await file.path()),
    })
    await expect(other.getByText(/Đã khôi phục/)).toBeVisible()
    await link(other, 'Trang chủ').click()
    await link(other, 'Học tiếp').click()
    await expect(other).toHaveURL(id)
    await button(other, 'Học tiếp').click()
    await expect(other.getByRole('radio').nth(1)).toBeChecked()
  } finally {
    await other.close()
  }
})
test('no horizontal overflow on portrait and landscape screens', async ({ page }) => {
  test.setTimeout(70000)
  await ready(page)
  const check = async () => {
    for (const width of [360, 390, 768, 1024, 1440]) {
      for (const height of [Math.ceil(width * 1.4), Math.floor(width * 0.68)]) {
        await page.setViewportSize({ width, height })
        await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => done())))
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          page.url() + ' ' + width + 'x' + height,
        ).toBeLessThanOrEqual(width)
      }
    }
  }
  await check()
  await quiz(page)
  await check()
  await button(page, 'Tạm dừng').click()
  await link(page, 'Về trang chủ').click()
  for (const name of ['Thư viện', 'Ôn tập', 'Tiến độ', 'Cài đặt']) {
    await (
      name === 'Cài đặt'
        ? link(page, name)
        : page.getByRole('navigation').getByRole('link', { name, exact: true })
    ).click()
    await expect(page.locator('main h2,main legend').first()).toBeVisible()
    await check()
  }
})
test('warns about quota and rolls back a failed outbox write', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.storage, 'estimate', {
      value: async () => ({ usage: 90, quota: 100 }),
    })
    const add = IDBObjectStore.prototype.add
    let full = true
    IDBObjectStore.prototype.add = function (...args) {
      if (full && this.name === 'syncOutbox') {
        full = false
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      }
      return add.apply(this, args)
    }
  })
  await ready(page)
  await link(page, 'Cài đặt').click()
  await expect(page.getByText(/Dung lượng sắp đầy/)).toBeVisible()
  await link(page, 'Thư viện').click()
  await page.getByLabel('Chọn tệp đề và ảnh').setInputFiles('fixtures/single-choice.md')
  await button(page, 'Xem trước').click()
  await button(page, 'Thêm vào thư viện').click()
  await expect(page.getByRole('alert')).toContainText('không đủ dung lượng')
  await page.reload()
  await expect(page.getByText('Chưa có bộ đề')).toBeVisible()
})
test('profile a 1000-question dropped deck, bounded palette and keyboard navigation', async ({
  page,
}, info) => {
  test.setTimeout(90000)
  await ready(page)
  await link(page, 'Mở thư viện').click()
  await page.getByLabel('Chọn tệp đề và ảnh').waitFor({ state: 'attached' })
  const source =
    '---\nschema_version: "1.0"\nid: profile\ntitle: Large\n---\n\n' +
    Array.from(
      { length: 1000 },
      (_, i) => '## Q' + i + '\ntype: single\n\nTest ' + i + '?\n\n- [x] A. A\n- [ ] B. B\n\n',
    ).join('')
  const dataTransfer = await page.evaluateHandle((md) => {
    const dt = new DataTransfer()
    dt.items.add(new File([md], 'large.md'))
    return dt
  }, source)
  const start = Date.now()
  await page.locator('main .stack').first().dispatchEvent('drop', { dataTransfer })
  await button(page, 'Xem trước').click()
  await button(page, 'Thêm vào thư viện').click({ timeout: 30000 })
  await button(page, /Bắt đầu/).waitFor({ timeout: 30000 })
  const loaded = Date.now()
  await button(page, /Bắt đầu/).click()
  await expect(page.locator('.palette button')).toHaveCount(50)
  const opened = Date.now()
  await page.keyboard.press('Alt+ArrowRight')
  await expect(page.getByText('Test 1?', { exact: true })).toBeVisible()
  const measurements = {
    previewAndImportMs: loaded - start,
    openMs: opened - loaded,
    moveMs: Date.now() - opened,
  }
  await info.attach('profile', {
    body: JSON.stringify(measurements),
    contentType: 'application/json',
  })
  console.log(measurements)
  await page.locator('.palette select').selectOption('19')
  await page.getByRole('button', { name: /^Câu 1000,/ }).click()
  await expect(page.getByText('Test 999?', { exact: true })).toBeVisible()
})

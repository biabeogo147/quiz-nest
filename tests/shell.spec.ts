import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

test('settings shows the running build version offline', async ({ page, context }, info) => {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
  await page.goto('/settings')
  const label = page.getByText('Phiên bản v' + version, { exact: true })
  await expect(label).toBeVisible()
  if (process.env.TEST_DEV !== '1') {
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
    await context.setOffline(true)
    await page.reload()
    await expect(label).toBeVisible()
  }
  for (const width of [1440, 1280, 768, 360]) {
    await page.setViewportSize({ width, height: 800 })
    await label.scrollIntoViewIfNeeded()
    await expect(label).toBeInViewport({ ratio: 1 })
    await page.screenshot({ path: info.outputPath('settings-' + width + '.png') })
  }
})

test('route error boundary keeps navigation usable', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, serviceWorkers: 'block' })
  const page = await context.newPage()
  await page.route(
    /\/(assets\/Library-.*\.js|src\/features\/library\/Library\.tsx)(\?.*)?$/,
    (route) => route.abort(),
  )
  await page.goto('/')
  await page.getByRole('link', { name: 'Mở thư viện' }).click()
  await expect(page.getByRole('alert')).toContainText('Không mở được trang này')
  await page.getByRole('navigation').getByText('Trang chủ').click()
  await expect(page.getByText('Chào bạn!')).toBeVisible()
  await context.close()
})
for (const width of [360, 768, 1440]) {
  test('shell ' + width, async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width, height: width === 360 ? 800 : 960 })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Trang chủ' })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: info.outputPath('home.png'), fullPage: true })
    const nav = page.getByRole('navigation')
    await expect(nav.getByRole('link')).toHaveCount(4)
    const bounds = await nav.boundingBox()
    expect(width === 360 ? bounds?.y : bounds?.x).toBeGreaterThanOrEqual(width === 360 ? 700 : 0)
    await page.getByText('Tạo tệp Markdown').click()
    await expect(page.getByText(/Lưu tệp .md/)).toBeVisible()
    await page.getByRole('link', { name: 'Bài đang làm' }).click()
    await expect(page).toHaveURL(/\/quiz$/)
    for (const label of ['Thư viện', 'Ôn tập', 'Tiến độ', 'Cài đặt', 'Trang chủ']) {
      const link =
        label === 'Cài đặt'
          ? page.getByRole('link', { name: label })
          : nav.getByRole('link', { name: label })
      await link.click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
        width === 360
          ? label
          : label === 'Thư viện'
            ? 'Thư viện bộ đề'
            : label === 'Ôn tập'
              ? 'Ôn tập thông minh'
              : label,
      )
      await expect(page.locator('main h2,main legend').first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    }
    await page.getByRole('button', { name: 'Bật giao diện tối' }).click()
    await expect(page.getByText('Đã bật giao diện tối')).toBeVisible()
    await page.reload()
    await expect(page.locator('html')).toHaveClass('dark')
    await page.screenshot({ path: info.outputPath('dark.png') })
    await page.getByRole('link', { name: 'Cài đặt' }).click()
    await page.getByRole('radio', { name: 'Sáng' }).check()
    await expect(page.locator('html')).not.toHaveClass('dark')
    expect(errors).toEqual([])
  })
}
test('keyboard and unknown route recovery', async ({ page }) => {
  await page.goto('/missing')
  await expect(page.getByRole('link', { name: 'Về trang chủ' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Đến nội dung' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Về trang chủ' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/')
})
test('offline reload and lazy route from production precache', async ({ page, context }) => {
  test.skip(process.env.TEST_DEV === '1', 'Production service worker only')
  await page.goto('/')
  await expect(page.getByText('Sẵn sàng ngoại tuyến')).toBeVisible()
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('Ngoại tuyến', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Mở thư viện' }).click()
  await expect(page.getByText('Chưa có bộ đề')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Chưa có bộ đề')).toBeVisible()
})

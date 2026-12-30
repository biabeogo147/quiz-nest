import { test, expect } from '@playwright/test'

if (process.env.TEST_DEV !== '1') {
  test('release policy and SPA deep link', async ({ page }) => {
    const response = await page.goto('/settings')
    expect(response?.status()).toBe(200)
    expect(response?.headers()['content-security-policy']).toContain("object-src 'none'")
    await expect(page.getByRole('heading', { name: 'Cài đặt', exact: true }).first()).toBeVisible()
    expect(
      await page.evaluate(() => {
        const script = document.createElement('script')
        script.textContent = "document.body.dataset.executed='yes'"
        document.body.append(script)
        return document.body.dataset.executed
      }),
    ).toBeUndefined()
  })
  test.describe('mobile Chromium', () => {
    test.use({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
    })
    test('touch import, offline answer and resume', async ({ page, context, browserName }) => {
      test.skip(browserName !== 'chromium')
      await page.goto('/library')
      await page.waitForFunction(() => !!navigator.serviceWorker.controller)
      await context.setOffline(true)
      await page.getByLabel('Chọn tệp đề và ảnh').setInputFiles('fixtures/single-choice.md')
      const tap = (name: string | RegExp) =>
        page.getByRole('button', { name, exact: typeof name === 'string' }).tap()
      await tap('Xem trước')
      await tap('Thêm vào thư viện')
      await tap(/Bắt đầu/)
      await page.getByText('08:45', { exact: true }).tap()
      await expect(page.getByRole('radio').nth(1)).toBeChecked()
      await tap('Tạm dừng')
      await expect(page.getByRole('button', { name: 'Học tiếp' })).toBeEnabled()
      await page.reload()
      await tap('Học tiếp')
      await expect(page.getByRole('radio').nth(1)).toBeChecked()
    })
  })
}

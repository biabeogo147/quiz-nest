import { expect, test, type Page } from '@playwright/test'
async function publish(page: Page) {
  await page.goto('/library')
  await page.getByLabel('Chọn tệp đề và ảnh').setInputFiles('fixtures/reading-group.md')
  await page.getByRole('button', { name: 'Xem trước' }).click()
  await page.getByRole('button', { name: 'Thêm vào thư viện' }).click()
  await expect(page.getByRole('button', { name: /Bắt đầu/ })).toBeVisible()
}
test('search, layouts and scoped review use the same imported deck', async ({ page: p }) => {
  await p.setViewportSize({ width: 1440, height: 900 })
  await publish(p)
  await p.goto('/')
  const field = p.getByLabel('Tìm nhanh bộ đề')
  await expect(field).toBeVisible()
  await p.keyboard.press('Control+k')
  await expect(field).toBeFocused()
  await field.fill('river')
  await field.press('Enter')
  await expect(p.getByLabel('Tìm đề')).toHaveValue('river')
  await p.getByRole('button', { name: 'Danh sách' }).click()
  await expect(p.locator('main a[href="/deck/river-trip"]')).toHaveCount(1)
  for (const [width, size] of [
    [1360, 'desktop'],
    [1359, 'landscape'],
    [1200, 'landscape'],
    [1199, 'portrait'],
    [740, 'portrait'],
    [739, 'mobile'],
    [360, 'mobile'],
  ] as const) {
    await p.setViewportSize({ width, height: 850 })
    await expect(p.locator('.s-frame')).toHaveAttribute('data-size', size)
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
      String(width),
    ).toBeLessThanOrEqual(width)
  }
  await p.getByRole('button', { name: 'Bộ lọc' }).click()
  await p.getByRole('button', { name: 'Đã hoàn thành' }).click()
  await expect(p.getByText('Không tìm thấy đề phù hợp.')).toBeVisible()
  await p.goto('/review?mode=marked')
  await expect(p.getByRole('button', { name: /Đã đánh dấu/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await p.getByRole('button', { name: /Chưa học/ }).click()
  await p.getByRole('button', { name: /Ôn 2 câu · A walk/ }).click()
  await expect(p.getByText(/Mai packed/)).toBeVisible()
})
test('inclusive range starts only the second question and preserves reading context', async ({
  page: p,
}) => {
  await publish(p)
  await p.getByLabel('Từ câu').fill('2')
  await expect(p.getByLabel('Số câu', { exact: true })).toHaveValue('1')
  await p.getByRole('button', { name: /Bắt đầu/ }).click()
  await expect(p.getByText(/Mai packed/)).toBeVisible()
  await expect(p.getByRole('checkbox')).toHaveCount(3)
  await expect(p.getByRole('button', { name: 'Câu sau' })).toBeDisabled()
})

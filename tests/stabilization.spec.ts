import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'

test('a batch keeps the other preview after saving the first deck', async ({ page }) => {
  await page.goto('/library')
  await page
    .getByLabel('Chọn tệp đề và ảnh')
    .setInputFiles(['fixtures/single-choice.md', 'fixtures/multiple-choice.md'])
  await page.getByRole('button', { name: 'Xem trước' }).click()
  const add = page.getByRole('button', { name: 'Thêm vào thư viện' })
  await expect(add).toHaveCount(2)
  await add.first().click()
  await expect(page.getByRole('link', { name: /Đọc đồng hồ/ })).toBeVisible()
  await expect(add).toHaveCount(1)
  await add.click()
  await expect(page.getByRole('heading', { name: 'Đọc mã Python' })).toBeVisible()
})
test('editing the import while a file is being read invalidates its preview', async ({ page }) => {
  await page.goto('/library')
  const picker = page.getByLabel('Chọn tệp đề và ảnh')
  await picker.setInputFiles('fixtures/single-choice.md')
  await page.evaluate(() => {
    const read = File.prototype.arrayBuffer
    File.prototype.arrayBuffer = function () {
      File.prototype.arrayBuffer = read
      return new Promise<ArrayBuffer>((resolve) =>
        window.addEventListener('finish-read', () => resolve(read.call(this)), { once: true }),
      )
    }
  })
  await page.getByRole('button', { name: 'Xem trước' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Đang xử lý' })).toBeVisible()
  await picker.setInputFiles('fixtures/multiple-choice.md')
  await page.evaluate(() => window.dispatchEvent(new Event('finish-read')))
  await expect(page.getByText('Đang xử lý bộ đề…')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Thêm vào thư viện' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Xem trước' }).click()
  await expect(page.getByText('Đọc mã Python', { exact: true }).first()).toBeVisible()
})
test('reading tabs retain scroll and shortcuts respect the first question', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/library')
  const source = readFileSync('fixtures/reading-group.md', 'utf8').replace(
    'Mai packed',
    'Reading text. '.repeat(600) + 'Mai packed',
  )
  await page
    .getByLabel('Chọn tệp đề và ảnh')
    .setInputFiles({ name: 'long.md', mimeType: 'text/markdown', buffer: Buffer.from(source) })
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Xem trước').click()
  await button('Thêm vào thư viện').click()
  await page.getByRole('button', { name: /Bắt đầu/ }).click()
  await expect(page.getByRole('timer', { name: 'Thời gian đã học' })).toBeVisible()
  await page.getByRole('radio').last().click()
  await expect(page.getByRole('radio').last()).toBeChecked()
  await button('Bài đọc').click()
  const passage = page.getByRole('region', { name: 'Bài đọc' })
  await passage.evaluate((e) => {
    e.scrollTop = 240
  })
  await page.keyboard.press('Alt+ArrowLeft')
  await expect(passage).toBeVisible()
  await button('Câu hỏi').click()
  await expect(page.getByRole('radio').last()).toBeChecked()
  await button('Bài đọc').click()
  await expect.poll(() => passage.evaluate((e) => e.scrollTop)).toBe(240)
  await page.keyboard.press('Alt+ArrowRight')
  await expect(page.getByRole('checkbox').first()).toBeVisible()
  for (const [width, height] of [
    [360, 800],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
  }
})

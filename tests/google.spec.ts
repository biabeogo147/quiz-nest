import { test, expect } from '@playwright/test'
if (process.env.TEST_GOOGLE_MOCK === '1') {
  test('mock GIS, account switch, picker, expired session and disconnect', async ({ page }) => {
    let calls = 0,
      revoked = false
    const token = 'test-grant-in-memory'
    await page.route('https://accounts.google.com/gsi/client', (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: `window.google={accounts:{oauth2:{initTokenClient:config=>({requestAccessToken(){config.callback({access_token:'${token}',expires_in:3600,scope:config.scope})}})}}}`,
      }),
    )
    await page.route('https://apis.google.com/js/api.js', (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: `window.gapi={load:(_,cfg)=>cfg.callback()};window.google.picker={Feature:{MULTISELECT_ENABLED:'all'},DocsView:class{setMimeTypes(){return this}},PickerBuilder:class{setAppId(){return this}setDeveloperKey(){return this}setOAuthToken(){return this}addView(){return this}enableFeature(){return this}setCallback(f){this.f=f;return this}build(){return this}dispose(){}setVisible(){this.f({action:'picked',docs:[{id:'f',name:'test.md'}]})}}}`,
      }),
    )
    await page.route('https://www.googleapis.com/**', (route) => {
      expect(route.request().method()).toBe('GET')
      expect(route.request().headers().authorization).toBe('Bearer ' + token)
      if (revoked) return route.fulfill({ status: 401, json: {} })
      if (route.request().url().includes('files/f'))
        return route.request().url().includes('alt=media')
          ? route.fulfill({ path: 'fixtures/single-choice.md' })
          : route.fulfill({ json: { id: 'f', name: 'test.md', mimeType: 'text/markdown' } })
      if (route.request().url().includes('/files?')) return route.fulfill({ json: { files: [] } })
      const id = calls++ < 2 ? 'a' : 'b'
      return route.fulfill({ json: { user: { permissionId: id, displayName: 'Test ' + id } } })
    })
    const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
    await page.goto('/settings')
    await click('Kết nối Google Drive')
    await click('Chọn tài khoản Google')
    await expect(page.getByText('Test a')).toBeVisible()
    await expect(
      page.getByRole('region', { name: 'Đồng bộ' }).getByText('Đã đồng bộ'),
    ).toBeVisible()
    await click('Đồng bộ ngay')
    await click('Kiểm tra kết nối')
    await expect(page.getByText('Kết nối đang hoạt động.')).toBeVisible()
    await page.getByRole('link', { name: 'Thư viện' }).click()
    await click('Chọn tệp từ Drive')
    await click('Xem trước')
    await click('Thêm vào thư viện')
    await expect(page.getByRole('heading', { name: 'Đọc đồng hồ' })).toBeVisible()
    await page.getByRole('link', { name: 'Cài đặt' }).click()
    await click('Đổi tài khoản')
    await expect(page.getByText('Test b')).toBeVisible()
    expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(
      token,
    )
    await page.getByRole('link', { name: 'Thư viện' }).click()
    await expect(page.getByText('Chưa có bộ đề')).toBeVisible()
    await page.getByRole('link', { name: 'Cài đặt' }).click()
    revoked = true
    await click('Kiểm tra kết nối')
    await expect(page.getByText('Cần kết nối lại', { exact: true })).toBeVisible()
    revoked = false
    await click('Cấp lại quyền')
    await expect(page.getByText('Test b')).toBeVisible()
    await expect(
      page.getByRole('region', { name: 'Đồng bộ' }).getByText('Đã đồng bộ'),
    ).toBeVisible()
    await click('Ngắt kết nối')
    await expect(page.getByText('Chế độ khách', { exact: true })).toBeVisible()
  })
}

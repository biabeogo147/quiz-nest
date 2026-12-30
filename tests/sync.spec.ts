import { test, expect, _android, type Page } from '@playwright/test'
import type { DriveFile, Metadata } from '../src/services/drive/client'

if (process.env.TEST_GOOGLE_MOCK === '1') {
  test('isolated installations exchange one paused quiz and result via mock Drive', async ({
    page,
    browser,
    baseURL,
  }) => {
    test.setTimeout(process.env.TEST_ANDROID_SERIAL ? 180000 : 90000)
    const accountId = 'sync-test-' + crypto.randomUUID()
    let secondary = false
    let loseNextAcknowledgement = false
    let interruptedBatch: string | undefined
    const files = new Map<string, DriveFile>(),
      content = new Map<string, Buffer>()
    const button = (p: Page, name: string | RegExp) =>
      p.getByRole('button', { name, exact: typeof name === 'string' })
    const synced = (p: Page) =>
      expect(p.getByRole('region', { name: 'Đồng bộ' }).getByText('Đã đồng bộ')).toBeVisible()
    async function connect(p: Page, platform: 'android' | 'ios' | 'web' | 'apk' = 'web') {
      // Playwright WebKit omits Blob bodies in intercepted requests. Give the
      // mock the identical bytes without changing the production upload path.
      if (browser.browserType().name() === 'webkit')
        await p.addInitScript(() => {
          const original = window.fetch.bind(window)
          window.fetch = async (input, init) => {
            if (
              init?.body instanceof Blob &&
              String(input).startsWith('https://www.googleapis.com/upload/')
            )
              return original(input, { ...init, body: await init.body.arrayBuffer() })
            return original(input, init)
          }
        })
      if (platform !== 'web' && platform !== 'apk')
        await p.addInitScript((os) => {
          if (os === 'android') Object.assign(window, { androidBridge: {} })
          else
            Object.defineProperty(window, 'webkit', {
              value: { messageHandlers: { bridge: {} } },
              configurable: true,
            })
          Object.assign(window, {
            Capacitor: {
              PluginHeaders: [
                {
                  name: 'DriveAuthorization',
                  methods: ['authorize', 'remember', 'disconnect', 'invalidate', 'revoke'].map(
                    (name) => ({ name, rtype: 'promise' }),
                  ),
                },
              ],
              nativePromise: async (
                plugin: string,
                method: string,
                opts?: { interactive: boolean },
              ) => {
                if (plugin !== 'DriveAuthorization') throw Error('Unexpected plugin')
                if (method !== 'authorize') return
                if (opts?.interactive === false) sessionStorage.setItem('silentRestore', 'yes')
                return {
                  accessToken: os + '-bridge-only',
                  expiresIn: 3000,
                  scopes: [
                    'https://www.googleapis.com/auth/drive.file',
                    'https://www.googleapis.com/auth/drive.appdata',
                  ],
                }
              },
            },
          })
        }, platform)
      await p.route('https://accounts.google.com/gsi/client', (r) =>
        r.fulfill({
          contentType: 'application/javascript',
          body: `window.google={accounts:{oauth2:{initTokenClient:c=>({requestAccessToken(){c.callback({access_token:'mock',expires_in:3600,scope:c.scope})}})}}}`,
        }),
      )
      await p.route('https://www.googleapis.com/**', async (route) => {
        const req = route.request(),
          url = new URL(req.url()),
          id = url.pathname.split('/').at(-1)!
        if (platform === 'apk' && secondary) {
          if (id === 'about')
            return route.fulfill({
              json: {
                user: { permissionId: accountId + '-other', displayName: 'Second test profile' },
              },
            })
          expect(req.method()).toBe('GET')
          return route.fulfill({ json: { files: [] } })
        }
        if (id === 'about') return route.fulfill({ json: { user: { permissionId: accountId } } })
        if (req.method() === 'POST') {
          const boundary = req.headers()['content-type']!.split('boundary=')[1]
          const parts = req
            .postDataBuffer()!
            .toString('binary')
            .split('--' + boundary)
          const meta: Metadata = boundary
            ? JSON.parse(Buffer.from(parts[1]!.split('\r\n\r\n')[1]!, 'binary').toString())
            : req.postDataJSON()
          const key = String(files.size + 1)
          const file = {
            ...meta,
            id: key,
            spaces: [meta.parents?.includes('appDataFolder') ? 'appDataFolder' : 'drive'],
          }
          files.set(key, file)
          if (boundary)
            content.set(
              key,
              Buffer.from(parts[2]!.slice(parts[2]!.indexOf('\r\n\r\n') + 4, -2), 'binary'),
            )
          if (
            platform === 'apk' &&
            loseNextAcknowledgement &&
            meta.appProperties?.kind === 'batch'
          ) {
            loseNextAcknowledgement = false
            interruptedBatch = meta.appProperties.logicalId
            return route.abort('connectionfailed')
          }
          return route.fulfill({ json: file })
        }
        if (id === 'files') {
          const q = url.searchParams.get('q')!
          return route.fulfill({
            json: {
              files: [...files.values()].filter(
                (f) =>
                  f.spaces?.includes(url.searchParams.get('spaces')!) &&
                  [...q.matchAll(/key='([^']+)' and value='([^']+)'/g)].every(
                    (m) => f.appProperties?.[m[1]!] === m[2],
                  ),
              ),
            },
          })
        }
        return route.fulfill({ body: content.get(id)! })
      })
      if (platform !== 'apk') await p.goto('/settings')
      if (platform === 'web') await button(p, 'Kết nối Google Drive').click()
      await button(p, 'Chọn tài khoản Google').click()
      await synced(p)
    }
    await connect(page)
    await page.getByRole('link', { name: 'Thư viện' }).click()
    await page.getByLabel('Chọn tệp đề và ảnh').setInputFiles('fixtures/single-choice.md')
    await button(page, 'Xem trước').click()
    await button(page, 'Thêm vào thư viện').click()
    await button(page, /Bắt đầu/).click()
    await page.getByText('08:45', { exact: true }).click()
    await page.context().setOffline(true)
    await button(page, 'Đánh dấu').click()
    await button(page, 'Tạm dừng').click()
    const id = new URL(page.url()).pathname
    await page.getByRole('link', { name: 'Về trang chủ' }).click()
    await page.getByRole('link', { name: 'Cài đặt' }).click()
    await expect(
      page.getByRole('region', { name: 'Đồng bộ' }).getByText('Ngoại tuyến'),
    ).toBeVisible()
    await page.context().setOffline(false)
    await synced(page)
    expect(content.size).toBeGreaterThanOrEqual(2)
    if (process.env.TEST_ANDROID_SERIAL) {
      const device = (await _android.devices()).find(
        (d) => d.serial() === process.env.TEST_ANDROID_SERIAL,
      )
      if (!device) throw Error('Missing validation emulator')
      const pkg = 'app.quizstudio.personal.validation'
      try {
        const view = await device.webView({ pkg }, { timeout: 15000 })
        const phone = await view.page()
        phone.setDefaultTimeout(12000)
        if (!phone.url().endsWith('/settings'))
          await phone.getByRole('link', { name: 'Cài đặt' }).click()
        await phone.evaluate(() => {
          const cap = (
            window as Window & {
              Capacitor?: {
                nativePromise: (name: string, op: string, data: unknown) => Promise<unknown>
              }
            }
          ).Capacitor
          if (!cap) throw Error('Missing Android bridge')
          const original = cap.nativePromise.bind(cap)
          cap.nativePromise = async (name, op, data) => {
            if (name !== 'DriveAuthorization') return original(name, op, data)
            if (op === 'authorize')
              return {
                accessToken: 'android-bridge-only',
                scopes: [
                  'https://www.googleapis.com/auth/drive.file',
                  'https://www.googleapis.com/auth/drive.appdata',
                ],
              }
          }
        })
        if (await button(phone, 'Ngắt kết nối').count()) await button(phone, 'Ngắt kết nối').click()
        await connect(phone, 'apk')
        const visit = async (p: Page, label: string) =>
          p.getByRole('link', { name: label, exact: true }).first().click()
        const open = async (p: Page) => {
          await visit(p, 'Trang chủ')
          await p
            .locator('a[href="' + id + '"]')
            .first()
            .click()
          await button(p, 'Học tiếp').click()
          await expect(p.getByRole('radio', { checked: true })).toHaveCount(1)
          await expect(button(p, 'Bỏ đánh dấu')).toBeVisible()
        }
        const pause = async (p: Page) => {
          await button(p, 'Tạm dừng').click()
          await visit(p, 'Về trang chủ')
          await visit(p, 'Cài đặt')
        }
        const region = (p: Page) => p.getByRole('region', { name: 'Đồng bộ' })
        const offline = async (p: Page, yes: boolean) =>
          p.evaluate((value) => {
            Object.defineProperty(navigator, 'onLine', { value: !value, configurable: true })
            window.dispatchEvent(new Event(value ? 'offline' : 'online'))
          }, yes)
        await open(phone)
        await open(page)
        for (const p of [page, phone]) await offline(p, true)
        await page.getByText('08:30', { exact: true }).click()
        await phone.getByText('09:00', { exact: true }).click()
        for (const p of [page, phone]) {
          await pause(p)
          await expect(region(p).getByText('Ngoại tuyến')).toBeVisible()
          await expect(region(p).getByText(/[1-9]\d* thay đổi đang chờ/)).toBeVisible()
        }
        await offline(page, false)
        await synced(page)
        await phone.route(
          'https://www.googleapis.com/**',
          (r) => r.fulfill({ status: 401, json: {} }),
          { times: 1 },
        )
        await offline(phone, false)
        await expect(button(phone, 'Cấp lại quyền')).toBeVisible()
        await expect(region(phone).getByText('Đã đồng bộ')).toHaveCount(0)
        await expect(region(phone).getByText(/[1-9]\d* thay đổi đang chờ/)).toBeVisible()
        await button(phone, 'Cấp lại quyền').click()
        await expect(region(phone).getByText('Có xung đột')).toBeVisible({ timeout: 15000 })
        await expect(region(phone).getByText(/Câu 1 → A/)).toBeVisible()
        await expect(region(phone).getByText(/Câu 1 → C/)).toBeVisible()
        await button(phone, 'Giữ cả các bài đang làm').first().click()
        await synced(phone)
        await button(page, 'Đồng bộ ngay').click()
        await synced(page)
        for (const p of [page, phone]) {
          await visit(p, 'Trang chủ')
          await expect(p.locator('.rows a[href^="/quiz/"]')).toHaveCount(2)
        }
        const ids = await phone
          .locator('.rows a[href^="/quiz/"]')
          .evaluateAll((list) => list.map((a) => a.getAttribute('href')))
        const selected: string[] = []
        for (const [i, p] of [page, phone].entries()) {
          await p
            .locator('a[href="' + ids[i] + '"]')
            .first()
            .click()
          await button(p, 'Học tiếp').click()
          selected.push(await p.getByRole('radio', { checked: true }).locator('..').innerText())
          await offline(p, true)
          await button(p, 'Nộp bài').click()
          await button(p, 'Xác nhận nộp').click()
          await expect(p.getByRole('heading', { name: 'Xem lại bài làm' })).toBeVisible()
          await visit(p, 'Cài đặt')
        }
        expect(selected.some((s) => s.includes('08:30'))).toBe(true)
        expect(selected.some((s) => s.includes('09:00'))).toBe(true)
        loseNextAcknowledgement = true
        await offline(phone, false)
        await expect.poll(() => interruptedBatch).toBeTruthy()
        await expect(region(phone).getByText('Đã đồng bộ')).toHaveCount(0)
        await synced(phone)
        expect(
          [...files.values()].filter((f) => f.appProperties?.logicalId === interruptedBatch),
        ).toHaveLength(1)
        await offline(page, false)
        await synced(page)
        for (const p of [phone, page]) {
          await button(p, 'Đồng bộ ngay').click()
          await synced(p)
          await visit(p, 'Trang chủ')
          await expect(p.locator('a[href^="/result/"]')).toHaveCount(2)
        }
        await visit(phone, 'Ôn tập')
        await button(phone, /1 câu.*Câu sai/).click()
        await button(phone, /Bắt đầu ôn.*1 câu/).click()
        await phone.getByText('08:45', { exact: true }).click()
        await button(phone, 'Kiểm tra').click()
        await button(phone, 'Đã nhớ').click()
        await expect(phone.getByRole('heading', { name: 'Đã ôn 1 câu' })).toBeVisible()
        await visit(phone, 'Cài đặt')
        await synced(phone)
        await visit(page, 'Cài đặt')
        await button(page, 'Đồng bộ ngay').click()
        await synced(page)
        const snapshot = (p: Page) =>
          p.evaluate(async (account) => {
            const db = await new Promise<IDBDatabase>((resolve, reject) => {
              const open = indexedDB.open('quiz-studio:account:' + encodeURIComponent(account))
              open.onupgradeneeded = () => open.transaction?.abort()
              open.onsuccess = () => resolve(open.result)
              open.onerror = () => reject(open.error)
            })
            const names = [
              'attempts',
              'bookmarks',
              'questionProgress',
              'reviewStates',
              'syncEvents',
              'syncOutbox',
            ]
            try {
              const tx = db.transaction(names)
              return await Promise.all(
                names.map(
                  (name) =>
                    new Promise<unknown[]>((resolve, reject) => {
                      const query = tx.objectStore(name).getAll()
                      query.onsuccess = () => resolve(query.result)
                      query.onerror = () => reject(query.error)
                    }),
                ),
              )
            } finally {
              db.close()
            }
          }, accountId)
        const expected = await snapshot(phone)
        expect(expected[0]).toHaveLength(2)
        expect(expected[1]).toHaveLength(1)
        expect(expected[2]).toMatchObject([{ answeredCount: 2, wrongCount: 2 }])
        expect(expected[3]).toMatchObject([{ algorithmVersion: 1, dueAt: expect.any(String) }])
        expect(expected[5]).toEqual([])
        expect(await snapshot(page)).toEqual(expected)
        const clean = await browser.newPage({ baseURL })
        try {
          await connect(clean)
          expect(await snapshot(clean)).toEqual(expected)
          await visit(clean, 'Trang chủ')
          await expect(clean.locator('a[href^="/result/"]')).toHaveCount(2)
        } finally {
          await clean.close()
        }
        secondary = true
        await button(phone, 'Đổi tài khoản').click()
        await expect(phone.getByText('Second test profile')).toBeVisible()
        await synced(phone)
        await visit(phone, 'Thư viện')
        await expect(phone.getByText('Chưa có bộ đề')).toBeVisible()
        await visit(phone, 'Cài đặt')
        secondary = false
        await button(phone, 'Đổi tài khoản').click()
        await expect(phone.getByText('Second test profile')).toHaveCount(0)
        await synced(phone)
        await visit(phone, 'Trang chủ')
        await expect(phone.locator('a[href^="/result/"]')).toHaveCount(2)
        await visit(phone, 'Cài đặt')
        await button(phone, 'Ngắt kết nối').click()
        await expect(phone.getByText('Chế độ khách', { exact: true })).toBeVisible()
      } finally {
        await device.close()
      }
      return
    }
    const ios = process.env.TEST_IOS_BRIDGE === '1'
    const middle = ios
      ? await browser.newPage({ baseURL, viewport: { width: 390, height: 850 } })
      : null
    const mobile = await browser.newPage({ baseURL, viewport: { width: 360, height: 800 } })
    try {
      if (middle) {
        await connect(middle, 'android')
        await middle.getByRole('link', { name: 'Trang chủ' }).click()
        await middle.getByRole('link', { name: 'Học tiếp', exact: true }).click()
        expect(new URL(middle.url()).pathname).toBe(id)
        await button(middle, 'Học tiếp').click()
        await expect(middle.getByRole('radio', { checked: true })).toHaveCount(1)
        await middle.context().setOffline(true)
        await button(middle, 'Kiểm tra').click()
        await expect(middle.getByText('Giải thích')).toBeVisible()
        await button(middle, 'Tạm dừng').click()
        await middle.getByRole('link', { name: 'Về trang chủ' }).click()
        await middle.getByRole('link', { name: 'Cài đặt' }).click()
        const region = middle.getByRole('region', { name: 'Đồng bộ' })
        await expect(region.getByText(/[1-9]\d* thay đổi đang chờ/)).toBeVisible()
        await middle.route(
          'https://www.googleapis.com/**',
          (r) => r.fulfill({ status: 401, json: {} }),
          { times: 1 },
        )
        await middle.context().setOffline(false)
        await expect(button(middle, 'Cấp lại quyền')).toBeVisible()
        await expect(region.getByText('Đã đồng bộ')).toHaveCount(0)
        await expect(region.getByText(/[1-9]\d* thay đổi đang chờ/)).toBeVisible()
        await button(middle, 'Cấp lại quyền').click()
        await synced(middle)
      }
      await connect(mobile, ios ? 'ios' : 'web')
      if (ios) {
        await mobile.reload()
        await synced(mobile)
        expect(await mobile.evaluate(() => sessionStorage.getItem('silentRestore'))).toBe('yes')
        expect(await mobile.evaluate(() => JSON.stringify(localStorage))).not.toContain(
          'ios-bridge-only',
        )
        await expect(mobile.locator('script[src*="accounts.google.com"]')).toHaveCount(0)
      }
      await mobile.getByRole('link', { name: 'Trang chủ' }).click()
      await mobile.getByRole('link', { name: 'Học tiếp', exact: true }).click()
      expect(new URL(mobile.url()).pathname).toBe(id)
      await button(mobile, 'Học tiếp').click()
      await expect(mobile.getByRole('radio', { checked: true })).toHaveCount(1)
      await expect(button(mobile, 'Bỏ đánh dấu')).toBeVisible()
      if (middle) await expect(mobile.getByText('Giải thích')).toBeVisible()
      await button(mobile, 'Nộp bài').click()
      await button(mobile, 'Xác nhận nộp').click()
      await expect(mobile.getByText('1/1 điểm')).toBeVisible()
      await mobile.getByRole('link', { name: 'Cài đặt' }).click()
      await synced(mobile)
      for (const peer of middle ? [page, middle] : [page]) {
        await button(peer, 'Đồng bộ ngay').click()
        await synced(peer)
        await peer.getByRole('link', { name: 'Trang chủ' }).click()
        const result = peer.locator('a[href^="/result/"]')
        await expect(result).toHaveCount(1)
        await result.click()
        await expect(peer.getByText('1/1 điểm')).toBeVisible()
      }
      // External removal of visible files leaves the immutable Drive log behind.
      for (const [key, file] of files) if (file.spaces?.includes('drive')) files.delete(key)
      await page.getByRole('link', { name: 'Cài đặt' }).click()
      for (const peer of [page, mobile]) {
        await button(peer, 'Đồng bộ ngay').click()
        await expect(peer.getByText(/Đã đặt lại theo Drive/)).toBeVisible({ timeout: 15000 })
        await synced(peer)
        await peer.getByRole('link', { name: 'Trang chủ' }).click()
        await expect(peer.getByText('Chào bạn!')).toBeVisible()
        await expect(peer.locator('a[href^="/result/"]')).toHaveCount(0)
      }
      expect([...files.values()].filter((f) => f.spaces?.includes('drive'))).toHaveLength(0)
    } finally {
      await middle?.close()
      await mobile.close()
    }
  })
}

import { it, expect, vi, afterEach } from 'vitest'
import { GoogleAuth, scopes, type Identity } from './google'
import { parseEnv } from '@/app/env'
it('honors iOS SDK expiry, asks for an explicit switch and ignores a late native grant', async () => {
  vi.useFakeTimers()
  const grant = { accessToken: 'ios-test', scopes, expiresIn: 60 }
  const sdk = bridge()
  const provider = { native: { ...sdk.native, authorize: vi.fn(async () => grant) } }
  const fetcher = vi.fn(async () => account('ios-account'))
  const auth = new GoogleAuth('', fetcher)
  await auth.authorize(provider, true)
  expect(provider.native.authorize).toHaveBeenCalledWith({ interactive: true, switchAccount: true })
  vi.advanceTimersByTime(45000)
  expect(auth.snapshot().status).toBe('required')
  const restoring = auth.authorize(provider, false, false)
  auth.disconnect()
  await expect(restoring).rejects.toMatchObject({ code: 'cancelled' })
  expect(auth.snapshot().status).toBe('guest')
  expect(fetcher).toHaveBeenCalledOnce()
  expect(sdk.native.disconnect).toHaveBeenCalledOnce()
})
it('rejects missing iOS client configuration and expired SDK grants before Drive', async () => {
  const sdk = bridge()
  const fetcher = vi.fn()
  const auth = new GoogleAuth('', fetcher)
  sdk.native.authorize.mockRejectedValueOnce({ code: 'configuration' })
  await expect(auth.authorize(sdk)).rejects.toMatchObject({ code: 'invalid' })
  const expired = {
    native: {
      ...sdk.native,
      authorize: async () => ({ accessToken: 'expired', scopes, expiresIn: 5 }),
    },
  }
  await expect(auth.authorize(expired)).rejects.toMatchObject({ code: 'forbidden' })
  expect(fetcher).not.toHaveBeenCalled()
})
function bridge() {
  return {
    native: {
      authorize: vi.fn(async () => ({
        accessToken: 'native-test',
        scopes,
      })),
      invalidate: vi.fn(async () => {}),
      remember: vi.fn(async () => {}),
      disconnect: vi.fn(async () => {}),
      revoke: vi.fn(async () => {}),
    },
  }
}
it('restores only verified Android accounts and invalidates revoked tokens', async () => {
  const sdk = bridge()
  let response = account('other')
  const auth = new GoogleAuth('', async () => response, { permissionId: 'owner' })
  await expect(auth.authorize(sdk, false, false)).rejects.toMatchObject({ code: 'conflict' })
  expect(sdk.native.authorize).toHaveBeenCalledWith({ interactive: false })
  expect(sdk.native.remember).not.toHaveBeenCalled()
  response = account('owner')
  await auth.authorize(sdk, false, false)
  expect(sdk.native.remember).toHaveBeenCalledOnce()
  response = new Response(null, { status: 401 })
  await expect(auth.test()).rejects.toMatchObject({ code: 'authorization' })
  expect(sdk.native.invalidate).toHaveBeenCalledOnce()
  expect(auth.snapshot().status).toBe('required')
  response = account('other')
  await auth.authorize(sdk, true)
  expect(auth.snapshot().account?.permissionId).toBe('other')
  await auth.revoke(sdk)
  expect(sdk.native.revoke).toHaveBeenCalledOnce()
  expect(auth.snapshot().status).toBe('guest')
})
it('never auto-connects an Android guest or accepts partial permissions', async () => {
  const sdk = bridge(),
    fetcher = vi.fn()
  const auth = new GoogleAuth('', fetcher)
  await expect(auth.authorize(sdk, false, false)).rejects.toMatchObject({ code: 'authorization' })
  expect(sdk.native.authorize).not.toHaveBeenCalled()
  sdk.native.authorize.mockResolvedValueOnce({ accessToken: 'test', scopes: [scopes[0]!] })
  await expect(auth.authorize(sdk)).rejects.toMatchObject({ code: 'forbidden' })
  sdk.native.authorize.mockRejectedValueOnce(Object.assign(new Error(), { code: 'cancelled' }))
  await expect(auth.authorize(sdk)).rejects.toMatchObject({ code: 'cancelled' })
  expect(fetcher).not.toHaveBeenCalled()
})
function mock(granted = scopes.join(' '), denied = false): Identity {
  return {
    initTokenClient(config) {
      expect(config.include_granted_scopes).toBe(false)
      expect(config.scope).toBe(
        'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.appdata',
      )
      return {
        requestAccessToken: () =>
          config.callback(
            denied
              ? { error: 'access_denied' }
              : { access_token: 'test-only', expires_in: 60, scope: granted },
          ),
      }
    },
    revoke: (_, done) => done({ successful: true }),
  }
}
const account = (id: string) => Response.json({ user: { permissionId: id, displayName: 'Same' } })
afterEach(() => vi.useRealTimers())
it('starts guest, expires, renews, switches accounts, cancels old clients and revokes', async () => {
  vi.useFakeTimers()
  let id = 'a'
  const auth = new GoogleAuth('client', async () => account(id))
  expect(auth.snapshot().status).toBe('guest')
  await auth.authorize(mock())
  expect(auth.snapshot().account?.permissionId).toBe('a')
  expect(JSON.stringify(auth)).not.toContain('test-only')
  const old = auth.client()
  vi.advanceTimersByTime(60000)
  expect(auth.snapshot().status).toBe('required')
  await expect(old.about()).rejects.toMatchObject({ code: 'cancelled' })
  await auth.authorize(mock())
  id = 'b'
  await expect(auth.authorize(mock())).rejects.toMatchObject({ code: 'conflict' })
  expect(auth.snapshot().account?.permissionId).toBe('a')
  await auth.authorize(mock(), true)
  expect(auth.snapshot().account?.permissionId).toBe('b')
  await auth.revoke(mock())
  expect(auth.snapshot().status).toBe('guest')
})
it('rejects denied and partial permissions before calling Drive', async () => {
  const fetcher = vi.fn()
  const auth = new GoogleAuth('client', fetcher)
  await expect(auth.authorize(mock('', true))).rejects.toMatchObject({ code: 'forbidden' })
  await expect(auth.authorize(mock(scopes[0]))).rejects.toMatchObject({ code: 'forbidden' })
  expect(fetcher).not.toHaveBeenCalled()
})
it('handles revoked credentials and drops late authorization callbacks', async () => {
  let valid = true
  const auth = new GoogleAuth('client', async () =>
    valid ? account('a') : new Response(null, { status: 401 }),
  )
  await auth.authorize(mock())
  valid = false
  await expect(auth.test()).rejects.toMatchObject({ code: 'authorization' })
  expect(auth.snapshot().status).toBe('required')
  const pending = auth.authorize(mock())
  auth.disconnect()
  await expect(pending).rejects.toMatchObject({ code: 'cancelled' })
  expect(auth.snapshot().status).toBe('guest')
})
it('blocks file access while verifying a new account and discards late identity responses', async () => {
  let finish!: (response: Response) => void
  const pending = new Promise<Response>((resolve) => {
    finish = resolve
  })
  const fetcher = vi.fn(async () => pending)
  const auth = new GoogleAuth('client', fetcher, { permissionId: 'a' })
  const switching = auth.authorize(mock(), true)
  const verification = auth.signal
  await Promise.resolve()
  await expect(auth.client().download('private')).rejects.toMatchObject({ code: 'authorization' })
  expect(verification.aborted).toBe(false)
  expect(fetcher).toHaveBeenCalledTimes(1)
  auth.disconnect()
  finish(account('b'))
  await expect(switching).rejects.toMatchObject({ code: 'cancelled' })
  expect(auth.snapshot()).toEqual({ status: 'guest' })
})
it('requires authorization when a suspended tab wakes after expiration', async () => {
  vi.useFakeTimers()
  const auth = new GoogleAuth('client', async () => account('a'))
  await auth.authorize(mock())
  vi.setSystemTime(Date.now() + 60000)
  await expect(auth.test()).rejects.toMatchObject({ code: 'authorization' })
  expect(auth.snapshot().status).toBe('required')
})
it('validates optional configuration and ignores secrets', () => {
  expect(() => parseEnv({ VITE_GOOGLE_CLIENT_ID: 'bad' })).toThrow()
  expect(() => parseEnv({ VITE_GOOGLE_PROJECT_NUMBER: '123' })).toThrow()
  expect(parseEnv({ VITE_GOOGLE_CLIENT_ID: '', SECRET: 'ignored' })).not.toHaveProperty('SECRET')
})

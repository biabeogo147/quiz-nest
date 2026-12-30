import { registerPlugin } from '@capacitor/core'
import { runtime } from '@/app/runtime'
import { DriveClient, DriveError, type TokenProvider } from '../drive/client'
export const scopes = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.appdata',
]
export type Account = Awaited<ReturnType<DriveClient['about']>>
type TokenResult = { access_token?: string; expires_in?: number; scope?: string; error?: string }
export interface Identity {
  initTokenClient(config: {
    client_id: string
    scope: string
    include_granted_scopes: boolean
    callback: (response: TokenResult) => void
    error_callback: () => void
  }): { requestAccessToken: (options: { prompt: string }) => void }
  revoke(token: string, callback: (result: { successful: boolean }) => void): void
}
export interface NativeGrant {
  authorize(options: {
    interactive: boolean
    switchAccount?: boolean
  }): Promise<{ accessToken: string; scopes: string[]; expiresIn?: number }>
  remember(): Promise<void>
  invalidate(): Promise<void>
  disconnect(): Promise<void>
  revoke(): Promise<void>
}
export type Provider = Identity | { native: NativeGrant }
export const nativeProvider =
  runtime.platform === 'android' || runtime.platform === 'ios'
    ? { native: registerPlugin<NativeGrant>('DriveAuthorization') }
    : undefined

async function nativeToken(
  plugin: NativeGrant,
  interactive: boolean,
  switchAccount: boolean,
): Promise<TokenResult> {
  try {
    const grant = await plugin.authorize(
      switchAccount ? { interactive, switchAccount } : { interactive },
    )
    // Cap the RAM lease even when the native SDK supplies a longer lifetime.
    return {
      access_token: grant.accessToken,
      scope: grant.scopes.join(' '),
      expires_in: Math.min(grant.expiresIn ?? 2700, 2700),
    }
  } catch (error) {
    const code = error instanceof Object && 'code' in error ? error.code : undefined
    if (code === 'configuration') throw new DriveError('invalid')
    throw new DriveError(code === 'cancelled' || code === 'forbidden' ? code : 'authorization')
  }
}
type AuthState = { status: 'guest' | 'required' | 'connected'; account?: Account }
const scripts = new Map<string, Promise<void>>()
export function loadScript(url: string) {
  if (!runtime.webAuth) return Promise.reject(new DriveError('forbidden'))
  const previous = scripts.get(url)
  if (previous) return previous
  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = url
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      scripts.delete(url)
      script.remove()
      reject(new DriveError('network'))
    }
    document.head.append(script)
  })
  scripts.set(url, promise)
  return promise
}
export async function identity(): Promise<Provider> {
  if (nativeProvider) return nativeProvider
  await loadScript('https://accounts.google.com/gsi/client')
  const sdk = (window as Window & { google?: { accounts?: { oauth2?: Identity } } }).google
    ?.accounts?.oauth2
  if (!sdk) throw new DriveError('network')
  return sdk
}

export class GoogleAuth {
  #state: AuthState = { status: 'guest' }
  #native?: NativeGrant
  #pending = false
  #invalidating?: Promise<void>
  #access = ''
  #expires = 0
  #timer?: ReturnType<typeof setTimeout>
  #controller = new AbortController()
  #generation = 0
  #listeners = new Set<() => void>()
  constructor(
    private readonly clientId: string,
    private readonly fetcher: typeof fetch = fetch,
    account?: Account,
  ) {
    if (account) this.#state = { status: 'required', account }
  }
  snapshot = () => this.#state
  subscribe = (listener: () => void) => {
    this.#listeners.add(listener)
    return () => {
      this.#listeners.delete(listener)
    }
  }
  private emit(state: AuthState) {
    this.#state = state
    for (const listener of this.#listeners) listener()
  }
  private clear() {
    this.#generation++
    this.#controller.abort()
    this.#controller = new AbortController()
    this.#access = ''
    this.#expires = 0
    clearTimeout(this.#timer)
  }
  private expire() {
    this.clear()
    this.emit({ status: 'required', account: this.#state.account })
  }
  disconnect() {
    void this.#native?.disconnect().catch(() => {})
    this.clear()
    this.emit({ status: 'guest' })
  }
  checkExpiry() {
    if (this.#state.status === 'connected' && Date.now() >= this.#expires) this.expire()
  }
  get signal() {
    return this.#controller.signal
  }
  private access(verifying = false) {
    if (!verifying && this.#state.status !== 'connected') throw new DriveError('authorization')
    if (!this.#access || Date.now() >= this.#expires) {
      if (this.#access) this.expire()
      throw new DriveError('authorization')
    }
    return this.#access
  }
  client() {
    return this.#makeClient(false)
  }
  #makeClient(verifying: boolean) {
    const generation = this.#generation
    const provider: TokenProvider = {
      signal: this.signal,
      token: () => {
        if (this.#generation !== generation) throw new DriveError('cancelled')
        return this.access(verifying)
      },
      invalidate: () => {
        if (this.#generation === generation && (verifying || this.#state.status === 'connected')) {
          this.#invalidating = this.#native?.invalidate().catch(() => {})
          this.expire()
        }
      },
    }
    return new DriveClient(provider, this.fetcher)
  }
  async authorize(sdk: Provider, switchAccount = false, interactive = true) {
    if (this.#pending) throw new DriveError('cancelled')
    if (
      !interactive &&
      (!this.#state.account || this.#state.status !== 'required' || switchAccount)
    )
      throw new DriveError('authorization')
    if (!('native' in sdk) && !this.clientId) throw new DriveError('invalid')
    this.#pending = true
    this.#native = 'native' in sdk ? sdk.native : undefined
    const old = this.#state.account
    this.clear()
    const generation = this.#generation
    this.emit({ status: 'required', account: old })
    try {
      if (this.#invalidating) await this.#invalidating
      if (generation !== this.#generation) throw new DriveError('cancelled')
      const reply =
        'native' in sdk
          ? await nativeToken(sdk.native, interactive, switchAccount)
          : await new Promise<TokenResult>((resolve, reject) => {
              const client = sdk.initTokenClient({
                client_id: this.clientId,
                scope: scopes.join(' '),
                include_granted_scopes: false,
                callback: resolve,
                error_callback: () => reject(new DriveError('cancelled')),
              })
              client.requestAccessToken({ prompt: switchAccount || !old ? 'select_account' : '' })
            })
      if (generation !== this.#generation) throw new DriveError('cancelled')
      if (
        reply.error ||
        !reply.access_token ||
        !reply.expires_in ||
        !Number.isFinite(Number(reply.expires_in)) ||
        reply.expires_in <= 15 ||
        !scopes.every((scope) => reply.scope?.split(' ').includes(scope))
      )
        throw new DriveError('forbidden')
      this.#access = reply.access_token
      const duration = Math.max(0, reply.expires_in * 1000 - 15000)
      this.#expires = Date.now() + duration
      this.#timer = setTimeout(() => {
        this.expire()
        if (
          'native' in sdk &&
          typeof document !== 'undefined' &&
          !document.hidden &&
          navigator.onLine
        )
          void this.authorize(sdk, false, false).catch(() => {})
      }, duration)
      // Only the identity probe can use a token before the account is verified.
      const account = await this.#makeClient(true).about()
      if (generation !== this.#generation) throw new DriveError('cancelled')
      if (!switchAccount && old && account.permissionId !== old.permissionId)
        throw new DriveError('conflict')
      if ('native' in sdk) {
        await sdk.native.remember()
        if (generation !== this.#generation) throw new DriveError('cancelled')
      }
      this.emit({ status: 'connected', account })
      return account
    } catch (error) {
      if (generation === this.#generation) this.expire()
      throw error instanceof DriveError ? error : new DriveError('authorization')
    } finally {
      this.#pending = false
    }
  }
  async test(signal?: AbortSignal) {
    const generation = this.#generation
    const account = await this.client().about(signal)
    if (generation !== this.#generation) throw new DriveError('cancelled')
    if (account.permissionId !== this.#state.account?.permissionId) {
      this.expire()
      throw new DriveError('authorization')
    }
    return account
  }
  async revoke(sdk: Provider) {
    const token = this.access()
    const generation = this.#generation
    const success =
      'native' in sdk
        ? await sdk.native.revoke().then(
            () => true,
            () => false,
          )
        : await new Promise<boolean>((resolve) => sdk.revoke(token, (r) => resolve(r.successful)))
    if (generation !== this.#generation) throw new DriveError('cancelled')
    if (!success) throw new DriveError('authorization')
    this.disconnect()
  }
  async pick(apiKey: string, projectNumber: string) {
    const signal = this.signal
    const { pickFiles } = await import('./picker')
    return pickFiles(apiKey, projectNumber, () => this.access(), signal)
  }
}

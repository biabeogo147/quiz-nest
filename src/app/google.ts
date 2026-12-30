import { runtime } from '@/app/runtime'
import { useSyncExternalStore } from 'react'
import { nativeProvider, GoogleAuth } from '@/services/auth/google'
import { parseEnv } from './env'
const portable = (globalThis as { quizStudioGoogle?: unknown }).quizStudioGoogle
const env = parseEnv(
  !runtime.webAuth ? {} : import.meta.env.MODE === 'windows' ? (portable ?? {}) : import.meta.env,
)
export const configured = Boolean(nativeProvider || env.VITE_GOOGLE_CLIENT_ID)
export const pickerEnabled = Boolean(
  env.VITE_GOOGLE_PICKER_API_KEY && env.VITE_GOOGLE_PROJECT_NUMBER,
)
const storageKey = 'quiz-studio.active-profile'
const profileStorage = () => (nativeProvider ? localStorage : sessionStorage)
function previous() {
  try {
    const permissionId = profileStorage().getItem(storageKey)
    if (permissionId && configured) return { permissionId }
  } catch {
    return
  }
}
export const googleAuth = new GoogleAuth(env.VITE_GOOGLE_CLIENT_ID ?? '', fetch, previous())
const checkExpiry = () => googleAuth.checkExpiry()
window.addEventListener('pageshow', checkExpiry)
window.addEventListener('quiz-resume', checkExpiry)
document.addEventListener('visibilitychange', checkExpiry)
googleAuth.subscribe(() => {
  const id = googleAuth.snapshot().account?.permissionId
  try {
    if (id) profileStorage().setItem(storageKey, id)
    else profileStorage().removeItem(storageKey)
  } catch {
    /* Account selection is tab-memory only if storage is blocked. */
  }
})
const nativeSdk = nativeProvider
if (nativeSdk) {
  const resume = () => {
    const state = googleAuth.snapshot()
    if (state.status === 'required' && state.account && navigator.onLine && !document.hidden)
      void googleAuth.authorize(nativeSdk, false, false).catch(() => {})
  }
  window.addEventListener('online', resume)
  window.addEventListener('quiz-resume', resume)
  window.addEventListener('pageshow', resume)
  resume()
}
export function useAccount() {
  return useSyncExternalStore(googleAuth.subscribe, googleAuth.snapshot)
}
export async function pickMarkdown() {
  const drive = googleAuth.client()
  const chosen = await googleAuth.pick(
    env.VITE_GOOGLE_PICKER_API_KEY!,
    env.VITE_GOOGLE_PROJECT_NUMBER!,
  )
  return Promise.all(
    chosen.map(async (file) => {
      const info = await drive.metadata(file.id)
      if (!/\.(md|jpe?g|webp|png)$/i.test(info.name)) throw new Error('Sai định dạng tệp.')
      const content = await drive.download(info.id)
      return new File([content], info.name, { type: info.mimeType })
    }),
  )
}

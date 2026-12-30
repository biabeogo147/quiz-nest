import { runtime } from './runtime'
type InstallEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: string }>
}
type Platform = {
  install?: InstallEvent
  waiting?: ServiceWorker
  standalone: boolean
  failure?: boolean
}
let state: Platform = {
  standalone:
    matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in navigator && navigator.standalone === true),
}
const listeners = new Set<() => void>()
function update(patch: Partial<Platform>) {
  state = { ...state, ...patch }
  for (const cb of listeners) cb()
}
export const platform = {
  subscribe(cb: () => void) {
    listeners.add(cb)
    return () => {
      listeners.delete(cb)
    }
  },
  snapshot: () => state,
  async install() {
    const event = state.install
    if (!event) return
    update({ install: undefined })
    await event.prompt()
    await event.userChoice
  },
  async apply() {
    const worker = state.waiting
    if (!worker || location.pathname !== '/settings') return
    await new Promise<void>((resolve, reject) => {
      const channel = new MessageChannel()
      const cleanup = () => {
        channel.port1.close()
        clearTimeout(timer)
        navigator.serviceWorker.removeEventListener('controllerchange', changed)
      }
      const changed = () => {
        cleanup()
        update({ waiting: undefined })
        resolve()
        if (location.pathname === '/settings') location.reload()
      }
      const timer = setTimeout(() => {
        cleanup()
        reject(new Error('Chưa thể cập nhật. Hãy đóng các cửa sổ Quiz Studio rồi mở lại.'))
      }, 15000)
      navigator.serviceWorker.addEventListener('controllerchange', changed)
      channel.port1.onmessage = () => {
        cleanup()
        reject(new Error('Hãy lưu bài và đóng các tab Quiz Studio khác trước khi cập nhật.'))
      }
      worker.postMessage({ type: 'QUIZ_APPLY' }, [channel.port2])
    })
  },
}
export function startPlatform() {
  if (runtime.webUpdates)
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault()
      update({ install: e as InstallEvent })
    })
  if (runtime.webUpdates)
    window.addEventListener('appinstalled', () => update({ install: undefined }))
  const viewport = window.visualViewport
  const adjust = () => {
    const editing = document.activeElement?.matches('input,textarea,[contenteditable=true]')
    document.documentElement.toggleAttribute(
      'data-keyboard',
      !!(editing && viewport && viewport.height < window.innerHeight - 110),
    )
  }
  viewport?.addEventListener('resize', adjust)
  document.addEventListener('focusin', adjust)
  document.addEventListener('focusout', adjust)
  if (!runtime.webUpdates || !import.meta.env.PROD || !('serviceWorker' in navigator)) return
  navigator.serviceWorker
    .register('/sw.js', { scope: '/', updateViaCache: 'none' })
    .then((reg) => {
      const watch = () => {
        const worker = reg.installing
        const check = () => {
          if (reg.waiting && navigator.serviceWorker.controller) update({ waiting: reg.waiting })
          if (worker?.state === 'redundant' && !reg.active) update({ failure: true })
        }
        worker?.addEventListener('statechange', check)
        check()
      }
      watch()
      reg.addEventListener('updatefound', watch)
      let last = Date.now()
      const checkUpdate = () => {
        if (!document.hidden && navigator.onLine && Date.now() - last > 3600000) {
          last = Date.now()
          void reg.update().catch(() => {})
        }
      }
      document.addEventListener('visibilitychange', checkUpdate)
      window.addEventListener('online', checkUpdate)
      setInterval(checkUpdate, 3600000)
    })
    .catch(() => update({ failure: true }))
}

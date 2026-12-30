import { Capacitor } from '@capacitor/core'

export function runtimeFor(mode: string, platform: string) {
  const bundled = mode === 'native' || platform !== 'web'
  return {
    bundled,
    platform,
    webAuth: !bundled,
    webUpdates: !bundled,
  }
}
export const runtime = runtimeFor(import.meta.env.MODE, Capacitor.getPlatform())

// The WebViews already expose navigator.onLine and online/offline events.
// Recheck them on foreground because an event may have occurred while suspended.
export async function observeNativeApp(pause: () => void) {
  if (!runtime.bundled || !Capacitor.isNativePlatform()) return
  const { App } = await import('@capacitor/app')
  if (runtime.platform === 'android') {
    await App.addListener('backButton', ({ canGoBack }) => {
      const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')
      if (dialog) dialog.close()
      else if (canGoBack && location.pathname !== '/') history.back()
      else void App.minimizeApp()
    })
  }
  await App.addListener('appStateChange', ({ isActive }) => {
    if (!isActive) pause()
    else {
      window.dispatchEvent(new Event(navigator.onLine ? 'online' : 'offline'))
      window.dispatchEvent(new Event('quiz-resume'))
    }
  })
}

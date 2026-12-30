import { useSyncExternalStore } from 'react'
import { runtime } from '@/app/runtime'
function subscribe(change: () => void) {
  window.addEventListener('resize', change)
  return () => window.removeEventListener('resize', change)
}
function layout() {
  const w = window.innerWidth
  if (runtime.platform === 'android' && Math.min(screen.width, screen.height) >= 600 && w >= 600)
    return matchMedia('(orientation: portrait)').matches ? 'portrait' : 'landscape'
  return w < 740 ? 'mobile' : w < 1200 ? 'portrait' : w < 1360 ? 'landscape' : 'desktop'
}
export function useLayout() {
  return useSyncExternalStore(subscribe, layout)
}

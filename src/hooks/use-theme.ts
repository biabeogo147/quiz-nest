import { SystemBars, SystemBarsStyle } from '@capacitor/core'
import { runtime } from '@/app/runtime'
import { useEffect, useState } from 'react'
export type Theme = 'light' | 'dark'
const key = 'quiz-studio.theme'
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem(key) === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })
  useEffect(() => {
    if (runtime.platform === 'android' || runtime.platform === 'ios')
      void SystemBars.setStyle({
        style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
      }).catch(() => {})
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#131411' : '#FBF9F3')
  }, [theme])
  function changeTheme(next: Theme) {
    setTheme(next)
    try {
      localStorage.setItem(key, next)
      return true
    } catch {
      return false
    }
  }
  return { theme, changeTheme }
}

import { useEffect, useState } from 'react'
import { calendar } from '@/core/progress/learning'
export function useStudyDay() {
  const read = () => calendar()(new Date().toISOString())
  const [day, set] = useState(read)
  useEffect(() => {
    const refresh = () => set(read())
    const timer = setInterval(refresh, 30000)
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('pageshow', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return day
}

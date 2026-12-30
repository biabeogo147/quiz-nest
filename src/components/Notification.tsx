import { useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
export type Notice = { text: string; error?: boolean }
export function Notification({ notice, dismiss }: { notice: Notice | null; dismiss: () => void }) {
  useEffect(() => {
    if (!notice || notice.error) return
    const id = window.setTimeout(dismiss, 3500)
    return () => window.clearTimeout(id)
  }, [notice, dismiss])
  return (
    <div aria-live="polite" aria-atomic="true">
      {notice && (
        <div className="toast" role={notice.error ? 'alert' : 'status'}>
          {notice.text}
          <Button variant="icon" aria-label="Đóng thông báo" onClick={dismiss}>
            <X aria-hidden />
          </Button>
        </div>
      )}
    </div>
  )
}

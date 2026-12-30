import { SymbolIcon } from '@/components/stitch/SymbolIcon'
import { runtime } from '@/app/runtime'
import { useEffect, useState } from 'react'
import { Monitor, WifiOff, MonitorCheck } from 'lucide-react'
import { useSync } from '@/app/sync'
export function ConnectionStatus({ stitch = false }: { stitch?: boolean }) {
  const sync = useSync()
  const [online, setOnline] = useState(navigator.onLine)
  const [ready, setReady] = useState(runtime.bundled)
  useEffect(() => {
    let mounted = true
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    const check = () => {
      if (mounted) setReady(Boolean(navigator.serviceWorker.controller))
    }
    if (runtime.webUpdates && import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', check)
      void navigator.serviceWorker.ready.then(check)
    }
    return () => {
      mounted = false
      if (runtime.webUpdates)
        navigator.serviceWorker?.removeEventListener('controllerchange', check)
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  const Icon = !online ? WifiOff : ready ? MonitorCheck : Monitor
  return (
    <span className="status" role="status" data-offline={!online || undefined}>
      {stitch ? (
        <SymbolIcon name={!online ? 'wifi_off' : sync.owner ? 'cloud' : 'computer'} size={16} />
      ) : (
        <Icon size={18} aria-hidden />
      )}
      <span>
        {!online
          ? 'Ngoại tuyến'
          : sync.owner
            ? sync.label
            : ready
              ? 'Sẵn sàng ngoại tuyến'
              : 'Trên máy này'}
      </span>
    </span>
  )
}

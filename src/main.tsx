import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { ErrorBoundary } from '@/components/States'
import App from '@/app/App'
import '@/styles/index.css'
import '@/styles/study.css'
import '@/styles/stitch.css'
import { startPlatform } from '@/app/platform'
import { observeNativeApp } from '@/app/runtime'
import { running } from '@/app/local'

startPlatform()
void observeNativeApp(() => {
  for (const session of running.values()) {
    // A DOM visibility signal may have already paused this handle.
    if (!session.inactive)
      void session.pause().catch(() => console.error('Không thể lưu phiên làm bài trên máy.'))
  }
}).catch(() => console.warn('Đang dùng tín hiệu hiển thị của trang.'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)

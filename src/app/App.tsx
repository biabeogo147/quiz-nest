import { useSyncRuntime } from './sync'
import { Frame } from '@/components/stitch/Frame'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import {
  ChartColumn,
  House,
  Layers,
  LibraryBig,
  Settings as Gear,
  Sun,
  Moon,
  Compass,
  BookOpen,
} from 'lucide-react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { EmptyState, ErrorBoundary, Loading } from '@/components/States'
import { Notification, type Notice } from '@/components/Notification'
import { ConnectionStatus } from '@/features/sync/ConnectionStatus'
import { useTheme, type Theme } from '@/hooks/use-theme'
import { useAccount } from './google'
import { leave, message } from './local'

import Dashboard from './Dashboard'
import { parseEnv } from './env'

const Library = lazy(() => import('@/features/library/Library'))
const Quiz = lazy(() => import('@/features/quiz/Quiz'))
const Review = lazy(() => import('@/features/review/Review'))
const Statistics = lazy(() => import('@/features/statistics/Statistics'))
const Settings = lazy(() => import('@/features/settings/Settings'))
const Detail = lazy(() => import('@/features/library/Detail'))
const Player = lazy(() => import('@/features/quiz/Player'))
const Result = lazy(() => import('@/features/quiz/Result'))
const name = parseEnv(import.meta.env).VITE_APP_NAME
const navigation = [
  { to: '/', label: 'Trang chủ', icon: House },
  { to: '/library', label: 'Thư viện', icon: LibraryBig },
  { to: '/review', label: 'Ôn tập', icon: Layers },
  { to: '/statistics', label: 'Tiến độ', icon: ChartColumn },
]
const pages = [
  ...navigation,
  { to: '/quiz', label: 'Bài đang làm', icon: BookOpen },
  { to: '/settings', label: 'Cài đặt', icon: Gear },
]

export default function App() {
  // Keep one scheduler mounted when the responsive shell or status badge changes.
  useSyncRuntime()
  const { pathname } = useLocation()
  const { account } = useAccount()
  const title =
    pages.find((page) => page.to === (pathname.replace(/\/+$/, '') || '/'))?.label ??
    (pathname.startsWith('/deck/')
      ? 'Chi tiết bộ đề'
      : pathname.startsWith('/result/')
        ? 'Kết quả'
        : pathname.startsWith('/quiz/')
          ? 'Làm bài'
          : 'Không tìm thấy trang')
  const main = useRef<HTMLElement>(null)
  const previousPage = useRef(pathname)
  const { theme, changeTheme } = useTheme()
  const [notice, setNotice] = useState<Notice | null>(null)
  const dismiss = useCallback(() => setNotice(null), [])
  function choose(next: Theme) {
    const saved = changeTheme(next)
    setNotice(
      saved
        ? { text: next === 'light' ? 'Đã bật giao diện sáng' : 'Đã bật giao diện tối' }
        : { text: 'Chỉ đổi được giao diện trong lần mở này.', error: true },
    )
  }
  useEffect(() => {
    document.title = title + ' · ' + name
    if (previousPage.current === pathname) return
    const old = previousPage.current
    if (old.startsWith('/quiz/'))
      void leave(old.slice(6)).catch((e) => setNotice({ error: true, text: message(e) }))
    previousPage.current = pathname
    main.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname, title])
  const content = (
    <ErrorBoundary
      key={pathname === '/settings' ? pathname : pathname + (account?.permissionId ?? 'guest')}
    >
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/library" element={<Library />} />
          <Route path="/deck/:id" element={<Detail key={pathname} />} />
          <Route path="/result/:id" element={<Result key={pathname} />} />
          <Route path="/quiz/:id" element={<Player key={pathname} />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/review" element={<Review />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/settings" element={<Settings theme={theme} onChange={choose} />} />
          <Route
            path="*"
            element={
              <EmptyState
                icon={Compass}
                title="Đường dẫn này không tồn tại"
                link={{ to: '/', label: 'Về trang chủ' }}
              >
                Hãy kiểm tra lại địa chỉ trang.
              </EmptyState>
            }
          />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
  const path = pathname.replace(/\/+$/, '') || '/'
  const migrated = ['/', '/library', '/quiz', '/review'].includes(path)
  return (
    <>
      <a href="#content" className="skip" tabIndex={0}>
        Đến nội dung
      </a>
      {migrated ? (
        <Frame
          path={path}
          main={main}
          title={title}
          theme={theme}
          toggle={() => choose(theme === 'dark' ? 'light' : 'dark')}
        >
          {content}
        </Frame>
      ) : (
        <>
          <aside className={pathname.startsWith('/quiz/') ? 'hidden' : 'sidebar'}>
            <Link to="/" className="brand" aria-label={name} tabIndex={0}>
              <img src="/bird.svg" alt="" />
              <span>{name}</span>
            </Link>
            <nav aria-label="Điều hướng chính">
              {navigation.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} tabIndex={0} end>
                  <Icon aria-hidden />
                  {label}
                </NavLink>
              ))}
            </nav>
            <NavLink className="settings-link" to="/settings" aria-label="Cài đặt" tabIndex={0}>
              <Gear aria-hidden />
              <span>Cài đặt</span>
            </NavLink>
          </aside>
          <div className={pathname.startsWith('/quiz/') ? 'playing' : 'workspace'}>
            <header>
              <h1>{title}</h1>
              <ConnectionStatus />
              <Button
                variant="icon"
                onClick={() => choose(theme === 'dark' ? 'light' : 'dark')}
                aria-label={theme === 'dark' ? 'Bật giao diện sáng' : 'Bật giao diện tối'}
              >
                {theme === 'dark' ? <Sun /> : <Moon />}
              </Button>
              <NavLink
                className="compact-settings"
                aria-label="Cài đặt"
                to="/settings"
                tabIndex={0}
              >
                <Gear aria-hidden />
              </NavLink>
            </header>
            <main id="content" tabIndex={-1} ref={main}>
              {content}
            </main>
          </div>
        </>
      )}
      <Notification notice={notice} dismiss={dismiss} />
    </>
  )
}

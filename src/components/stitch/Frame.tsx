import { SymbolIcon } from './SymbolIcon'
import { useEffect, useRef, type ReactNode, type Ref } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useLayout } from '@/hooks/use-layout'
import { ConnectionStatus } from '@/features/sync/ConnectionStatus'
import type { Theme } from '@/hooks/use-theme'

const pages = [
  ['/', 'home', 'Trang chủ'],
  ['/library', 'library_books', 'Thư viện'],
  ['/review', 'style', 'Ôn tập'],
  ['/statistics', 'bar_chart', 'Tiến độ'],
] as const

function Navigation() {
  return (
    <nav aria-label="Điều hướng chính" className="s-links">
      {pages.map(([to, icon, label]) => (
        <NavLink key={to} to={to} end>
          {() => (
            <>
              <SymbolIcon name={icon} size={22} />
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
function Monogram() {
  return <span className="s-round s-gold font-display text-[15px] font-bold">QS</span>
}
function QuickSearch() {
  const ref = useRef<HTMLInputElement>(null),
    go = useNavigate()
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.ctrlKey && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        e.preventDefault()
        ref.current?.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return (
    <form
      role="search"
      className="s-search"
      onSubmit={(e) => {
        e.preventDefault()
        void go('/library?q=' + encodeURIComponent(ref.current?.value.trim() ?? ''))
      }}
    >
      <SymbolIcon name="search" />
      <input
        ref={ref}
        aria-label="Tìm nhanh bộ đề"
        className="s-input"
        placeholder="Tìm nhanh bộ đề... (Ctrl+K)"
        type="search"
      />
    </form>
  )
}
export function Frame({
  children,
  title,
  theme,
  toggle,
  main,
  path,
}: {
  children: ReactNode
  title: string
  theme: Theme
  toggle: () => void
  main: Ref<HTMLElement>
  path: string
}) {
  const size = useLayout(),
    mobile = size === 'mobile',
    desktop = size === 'desktop'
  const home = path === '/',
    review = path === '/review'
  const settings = (
    <NavLink aria-label="Cài đặt" className={mobile ? 's-btn s-square' : ''} to="/settings">
      <SymbolIcon name="settings" size={mobile ? 20 : 22} />
      {!mobile && 'Cài đặt'}
    </NavLink>
  )
  const subtitle = home
    ? 'Bắt đầu bằng việc nhập bộ đề đầu tiên'
    : review
      ? 'Tập trung vào câu đến hạn, câu sai và tự đánh giá mức nhớ'
      : path === '/quiz'
        ? 'Mở lại đúng câu, đáp án, dấu và thời gian đang làm dở'
        : ''
  return (
    <div className="stitch s-frame" data-size={size}>
      {!mobile && (
        <aside className="s-rail">
          <Link className="s-brand" to="/" aria-label="Quiz Studio">
            <Monogram />
            {desktop && (
              <div>
                <span className="s-headline-md block">Quiz Studio</span>
                <span className="s-label-sm text-muted-foreground">Ôn tập cá nhân</span>
              </div>
            )}
          </Link>
          <Navigation />
          <div className="s-foot">
            <div className="s-badge">
              <ConnectionStatus stitch />
            </div>
            {settings}
          </div>
        </aside>
      )}
      <div className="s-content" data-page={path}>
        <header>
          <div className="s-line min-w-0" style={{ gap: 12 }}>
            {mobile &&
              (path === '/quiz' ? (
                <Link to="/" aria-label="Về trang chủ" className="s-btn s-square">
                  <SymbolIcon name="arrow_back" />
                </Link>
              ) : (
                <Monogram />
              ))}
            <div>
              <h1 className="s-headline-md">
                {mobile && home ? (
                  <>
                    <span className="s-first">{title}</span>
                    <span className="s-return">Quiz Studio</span>
                  </>
                ) : path === '/library' && !mobile ? (
                  'Thư viện bộ đề'
                ) : review && !mobile ? (
                  'Ôn tập thông minh'
                ) : (
                  title
                )}
              </h1>
              {path === '/library' ? (
                <div id="library-count" className={mobile ? 's-label-md' : 's-body-md'} />
              ) : mobile ? (
                <div className="s-label-md text-muted-foreground">
                  {path === '/quiz' ? null : review ? (
                    <ConnectionStatus stitch />
                  ) : (
                    <>
                      <span className="s-first">Quiz Studio</span>
                      <span className="s-return">Hôm nay ôn chút nhé</span>
                    </>
                  )}
                </div>
              ) : home ? (
                <>
                  <p className="s-body-md s-first">{subtitle}</p>
                  <p className="s-body-md s-return">Chào bạn, hôm nay ôn chút nhé</p>
                </>
              ) : (
                subtitle && <p className="s-body-md">{subtitle}</p>
              )}
            </div>
          </div>
          <div className="s-line" style={{ gap: mobile ? 4 : 12 }}>
            {desktop && home && <QuickSearch />}
            {mobile && home && (
              <div className="s-return s-badge">
                <ConnectionStatus stitch />
              </div>
            )}
            <div id="stitch-search" className="empty:hidden" />
            <div id="stitch-actions" className="s-line empty:hidden" />
            <button
              className="s-btn s-square"
              aria-label={theme === 'dark' ? 'Bật giao diện sáng' : 'Bật giao diện tối'}
              onClick={toggle}
            >
              <SymbolIcon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} />
            </button>
            {mobile && settings}
            {home && !mobile && (
              <Link className="s-btn" to="/library?import=file">
                <SymbolIcon name="upload_file" size={18} />
                Nhập đề
              </Link>
            )}
          </div>
        </header>
        <main id="content" tabIndex={-1} ref={main}>
          {children}
        </main>
      </div>
      {mobile && (path === '/library' || path === '/quiz') && (
        <span className="sr-only">
          <ConnectionStatus stitch />
        </span>
      )}
      {mobile && <Navigation />}
    </div>
  )
}

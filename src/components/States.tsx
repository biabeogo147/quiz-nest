import { CircleAlert, LoaderCircle, type LucideIcon } from 'lucide-react'
import { Component, type PropsWithChildren, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function EmptyState({
  icon: Icon,
  title,
  children,
  link,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
  link?: { to: string; label: string }
}) {
  return (
    <section className="panel empty">
      <Icon aria-hidden size={40} />
      <h2>{title}</h2>
      <p>{children}</p>
      {link && (
        <Link className="text-link" to={link.to} tabIndex={0}>
          {link.label}
        </Link>
      )}
    </section>
  )
}
export function Loading() {
  return (
    <p className="flex items-center gap-2" role="status">
      <LoaderCircle aria-hidden className="motion-safe:animate-spin" />
      Đang mở…
    </p>
  )
}
export class ErrorBoundary extends Component<PropsWithChildren, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <section role="alert" className="panel empty">
        <CircleAlert className="text-destructive" aria-hidden />
        <h2>Không mở được trang này</h2>
        <p>Hãy tải lại trang để thử lại.</p>
        <Button onClick={() => window.location.reload()}>Tải lại</Button>
      </section>
    )
  }
}

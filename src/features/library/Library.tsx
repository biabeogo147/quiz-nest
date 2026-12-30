import { useState } from 'react'
import { pickMarkdown, useAccount, pickerEnabled } from '@/app/google'
import { Link, useSearchParams } from 'react-router'
import { createPortal } from 'react-dom'

import { useLayout } from '@/hooks/use-layout'
import { SymbolIcon as Icon } from '@/components/stitch/SymbolIcon'
import { percent, answered } from '@/app/local'
import { Pending } from '@/components/Study'
import { overview, useLocal } from '@/app/local'

import { Button } from '@/components/ui/button'
import ImportPanel from './ImportPanel'
import { useSync } from '@/app/sync'
export default function Library() {
  const { status } = useAccount()
  const sync = useSync()
  const [pickerError, report] = useState('')
  const [busy, wait] = useState(false)
  const { value, error } = useLocal(overview)
  const [query] = useSearchParams()
  const mobile = useLayout() === 'mobile'
  const [expanded, toggle] = useState(false)
  const [grid, view] = useState(true),
    [filter, filterBy] = useState('Tất cả'),
    [tag, setTag] = useState('')
  const [search, setSearch] = useState(query.get('q') ?? ''),
    [folder, setFolder] = useState('*'),
    [order, sort] = useState('recent')
  const [picking, pick] = useState(query.has('import'))
  const [dropped, drop] = useState<File[]>([])
  if (!value) return <Pending error={error} />
  const active = new Map(value.sessions.map((s) => [s.deckId, s]))
  const folders = [...new Set(value.items.map((i) => i.deck.folder ?? ''))]
  const tags = [...new Set(value.items.flatMap((i) => i.deck.tags))]
  const items = (value?.items ?? []).filter(
    ({ deck: d, summary, offline }) =>
      (filter === 'Tất cả' ||
        (filter === 'Đang làm dở'
          ? active.has(d.deckId)
          : filter === 'Chưa làm'
            ? !summary.studied && !active.has(d.deckId)
            : summary.completion === 1)) &&
      (!tag || (tag === '#Có ảnh' ? offline.total > 0 : d.tags.includes(tag))) &&
      (folder === '*' || (d.folder ?? '') === folder) &&
      [d.title, d.subject, d.folder, ...d.tags]
        .join(' ')
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase()),
  )
  if (order === 'name') items.sort((a, b) => a.deck.title.localeCompare(b.deck.title, 'vi'))
  if (order === 'progress') items.sort((a, b) => b.summary.completion - a.summary.completion)
  const searchField = (
    <label className="s-search">
      <Icon name="search" />
      <input
        className="s-input"
        type="search"
        aria-label="Tìm đề"
        value={search}
        placeholder={mobile ? 'Tìm bộ đề, môn hoặc thẻ...' : 'Tìm tên bộ đề, môn hoặc thẻ...'}
        onChange={(e) => setSearch(e.target.value)}
      />
    </label>
  )
  const buttons = (
    <>
      {['Tất cả', 'Đang làm dở', 'Chưa làm', 'Đã hoàn thành'].map((f) => (
        <button key={f} className="s-btn" aria-pressed={filter === f} onClick={() => filterBy(f)}>
          {f}
        </button>
      ))}
      {[...tags, '#Có ảnh'].map((t) => (
        <button
          key={t}
          className="s-btn"
          aria-pressed={tag === t}
          onClick={() => setTag(tag === t ? '' : t)}
        >
          {t.startsWith('#') ? t : '#' + t}
        </button>
      ))}
    </>
  )
  const sorts = (
    <label className="s-line s-label-md">
      Sắp xếp:
      <select
        className="s-input"
        aria-label="Sắp xếp"
        value={order}
        onChange={(e) => sort(e.target.value)}
      >
        <option value="recent">Học gần đây</option>
        <option value="name">Tên A–Z</option>
        <option value="progress">Tiến độ</option>
      </select>
    </label>
  )
  const count = document.getElementById('library-count'),
    actions = document.getElementById('stitch-actions'),
    field = document.getElementById('stitch-search')
  const header = (
    <>
      {count &&
        createPortal(
          <>
            {value.items.length} bộ đề · {value.items.reduce((n, i) => n + i.total, 0)} câu
            {!mobile && ' hỏi · ' + folders.filter(Boolean).length + ' thư mục'}
          </>,
          count,
        )}
      {field && !mobile && value.items.length > 0 && createPortal(searchField, field)}
      {actions &&
        createPortal(
          <>
            {!mobile && !picking && (
              <button
                className="s-btn"
                onClick={() => {
                  pick(true)
                  document.querySelector<HTMLDetailsElement>('.s-paste')?.setAttribute('open', '')
                  requestAnimationFrame(() => {
                    const el = document.querySelector<HTMLDetailsElement>('.s-paste')
                    if (el) {
                      el.open = true
                      el.querySelector('textarea')?.focus()
                    }
                  })
                }}
              >
                <Icon name="edit_note" />
                Soạn đề
              </button>
            )}
            <button
              className="s-btn s-primary"
              onClick={() => {
                if (picking && value.items.length) {
                  pick(false)
                  drop([])
                  return
                }
                pick(true)
                requestAnimationFrame(() =>
                  document.querySelector<HTMLInputElement>('.drop input')?.click(),
                )
              }}
            >
              <Icon name="add" />
              {picking && value.items.length ? 'Đóng phần nhập' : 'Nhập đề'}
            </button>
          </>,
          actions,
        )}
    </>
  )

  return (
    <div
      className="stack"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        drop(Array.from(e.dataTransfer.files))
        pick(true)
      }}
    >
      {header}
      {!value.items.length && <h2>{sync.busy ? 'Đang tải thư viện…' : 'Chưa có bộ đề'}</h2>}
      {status === 'connected' && pickerEnabled && (
        <Button
          variant="outline"
          disabled={busy}
          onClick={async () => {
            wait(true)
            report('')
            try {
              const files = await pickMarkdown()
              if (files.length) {
                drop(files)
                pick(true)
              }
            } catch {
              report('Không mở được tệp. Kiểm tra quyền Google Drive trong Cài đặt.')
            } finally {
              wait(false)
            }
          }}
        >
          Chọn tệp từ Drive
        </Button>
      )}
      {pickerError && <p role="alert">{pickerError}</p>}
      {(picking || !value?.items.length) && (
        <ImportPanel
          pasteOpen={query.get('import') === 'paste'}
          dropped={dropped}
          refresh={() => {
            pick(true)
            window.dispatchEvent(new Event('quiz-refresh'))
          }}
        />
      )}
      {!!value?.items.length && (
        <>
          {mobile && (
            <div className="s-line">
              {searchField}
              <button
                className="s-btn s-square"
                aria-label="Bộ lọc"
                aria-expanded={expanded}
                onClick={() => toggle(!expanded)}
              >
                <Icon name="tune" />
              </button>
            </div>
          )}
          {mobile && expanded && (
            <div className="row filters s-filters">
              <select
                aria-label="Thư mục"
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
              >
                <option value="*">Mọi thư mục</option>
                {folders.map((f) => (
                  <option key={f} value={f}>
                    {f || 'Chưa phân loại'}
                  </option>
                ))}
              </select>
              {sorts}
              {buttons}
            </div>
          )}
          <div className="s-folders">
            {['*', ...folders].map((f, i) => {
              const entries = value.items.filter((x) => f === '*' || (x.deck.folder ?? '') === f)
              return (
                <button
                  key={f}
                  aria-pressed={folder === f}
                  className={mobile ? 's-btn' : 's-line s-card text-left'}
                  onClick={() => setFolder(f)}
                >
                  {!mobile && (
                    <span className="s-round">
                      <Icon
                        name={
                          ['folder_open', 'translate', 'computer', 'calculate'][i] ?? 'folder_open'
                        }
                      />
                    </span>
                  )}
                  <span className="s-title-md">
                    {f === '*' ? (mobile ? 'Tất cả' : 'Tất cả thư mục') : f || 'Chưa phân loại'}
                    {mobile ? (
                      ' (' + entries.length + ')'
                    ) : (
                      <span className="block s-mono-md">{entries.length} bộ đề</span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
          {!mobile && (
            <div className="s-wrap s-filters">
              {buttons}
              <div className="ml-auto">{sorts}</div>
              <div className="s-line s-box">
                {[true, false].map((v) => (
                  <button
                    key={String(v)}
                    className="s-btn s-square"
                    aria-pressed={grid === v}
                    aria-label={v ? 'Lưới' : 'Danh sách'}
                    onClick={() => view(v)}
                  >
                    <Icon name={v ? 'grid_view' : 'view_list'} />
                  </button>
                ))}
              </div>
            </div>
          )}
          {items.length ? (
            <div className={grid ? 's-library-grid' : 's-stack'}>
              {items.map(({ deck: d, summary, total, offline }) => {
                const session = active.get(d.deckId),
                  done = summary.completion === 1
                return (
                  <Link key={d.deckId} className="s-card s-stack" to={'/deck/' + d.deckId}>
                    <div className="s-wrap justify-between">
                      <span className={'s-badge ' + (session ? 's-soft' : done ? 's-mint' : '')}>
                        {session
                          ? 'Đang làm dở · ' +
                            answered(session) +
                            '/' +
                            session.questionOrder.length
                          : done
                            ? 'Đã hoàn thành'
                            : summary.studied
                              ? d.subject || 'Bộ đề'
                              : 'Chưa làm'}
                      </span>
                      {offline.total > 0 && (
                        <span className={'s-badge ' + (offline.ready ? 's-mint' : 's-gold')}>
                          {offline.ready
                            ? offline.downloaded + '/' + offline.total + ' ảnh sẵn sàng'
                            : 'Thiếu ' + (offline.total - offline.downloaded) + ' ảnh'}
                        </span>
                      )}
                    </div>
                    <div>
                      <h2 className="s-title-lg">{d.title}</h2>
                      <p className="s-body-md">
                        {[d.subject || d.folder, total + ' câu', ...d.tags.map((t) => '#' + t)]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <div className="mt-auto">
                      <div className="s-between s-mono-md mb-1">
                        <span>Hoàn thành: {percent(summary.completion)}</span>
                        <span>
                          {mobile ? 'Đúng' : 'Chính xác'}:{' '}
                          {summary.accuracy === null ? '—' : percent(summary.accuracy)}
                        </span>
                      </div>
                      <div className="s-meter">
                        <span
                          style={{
                            width: percent(summary.completion),
                            background: !offline.ready ? '#B45309' : done ? '#15803D' : undefined,
                          }}
                        />
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <p>Không tìm thấy đề phù hợp.</p>
          )}
        </>
      )}
    </div>
  )
}

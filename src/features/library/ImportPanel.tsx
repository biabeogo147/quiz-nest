import { runtime } from '@/app/runtime'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { SymbolIcon as Icon } from '@/components/stitch/SymbolIcon'
import { FileUp } from 'lucide-react'
import { message, workspace } from '@/app/local'
import { Button } from '@/components/ui/button'
import { QuestionWindow } from '@/components/QuestionWindow'
import { Markdown } from '@/components/Study'
import { preview, editHeader } from './import'
import type { Deck } from '@/core/markdown/model'

type Candidate = Awaited<ReturnType<typeof preview>> & { name: string; source: File }
export default function ImportPanel({
  pasteOpen,
  dropped,
  refresh,
}: {
  pasteOpen: boolean
  dropped: File[]
  refresh: () => void
}) {
  const [docs, setDocs] = useState<File[]>([]),
    [text, paste] = useState(''),
    [pictures, attach] = useState<File[]>([])
  const [snapshot, setSnapshot] = useState<{
    docs: File[]
    pictures: File[]
    text: string
    list: Candidate[]
  }>()
  // A file read can finish after the learner has changed the input.
  const list =
    snapshot?.docs === docs && snapshot.pictures === pictures && snapshot.text === text
      ? snapshot.list
      : []
  const set = (items: Candidate[]) =>
    setSnapshot(items.length ? { docs, pictures, text, list: items } : undefined)
  const [error, fail] = useState(''),
    [busy, wait] = useState(false)
  const navigate = useNavigate()
  function choose(files: File[]) {
    const md = files.filter((f) => /\.md$/i.test(f.name))
    if (md.length) setDocs(list.length ? [...docs, ...md] : md)
    attach((prev) => [
      ...prev.filter((p) => !files.some((f) => f.name === p.name)),
      ...files.filter((f) => !md.includes(f)),
    ])
    set([])
  }
  const [lastDrop, remember] = useState<File[]>()
  if (lastDrop !== dropped) {
    remember(dropped)
    if (dropped.length) choose(dropped)
  }
  const [filter, filterBy] = useState('Tất cả')
  const state = (c: Candidate) => (!c.parsed.ok ? 'lỗi' : c.old ? 'trùng mã' : 'hợp lệ')
  async function inspect() {
    wait(true)
    fail('')
    try {
      const repo = await workspace()
      const images = new Map<string, Uint8Array>()
      for (const f of pictures) {
        if (images.has(f.name)) throw new Error('Ảnh trùng tên. Vui lòng chọn lại.')
        images.set(f.name, new Uint8Array(await f.arrayBuffer()))
      }
      const results: Candidate[] = []
      for (const f of [...docs, ...(text.trim() ? [new File([text], 'Nội dung đã dán.md')] : [])])
        results.push({
          name: f.name,
          source: f,
          ...(await preview(repo, new Uint8Array(await f.arrayBuffer()), images)),
        })
      filterBy('Tất cả')
      set(results)
    } catch (e) {
      fail(message(e))
    } finally {
      wait(false)
    }
  }
  function removeCandidate(item: Candidate) {
    const nextDocs = docs.filter((d) => d !== item.source)
    const nextText = docs.includes(item.source) ? text : ''
    const remaining = list.filter((c) => c !== item)
    setDocs(nextDocs)
    paste(nextText)
    filterBy('Tất cả')
    setSnapshot(
      remaining.length ? { docs: nextDocs, pictures, text: nextText, list: remaining } : undefined,
    )
  }
  async function save(item: Candidate, deck: Deck, copy: boolean) {
    wait(true)
    fail('')
    try {
      const repo = await workspace()
      const data = copy
        ? editHeader(deck.markdownBytes, {
            id: crypto.randomUUID(),
            title: deck.title + ' (bản sao)',
          })
        : deck.markdownBytes
      const revision = await repo.library.publish(
        data,
        item.files,
        copy ? undefined : item.old?.deckRevisionId,
      )
      if (list.length === 1) navigate('/deck/' + revision.deckId)
      else {
        removeCandidate(item)
        refresh()
      }
    } catch (e) {
      fail(message(e) + ' Hãy xem trước lại.')
    } finally {
      wait(false)
    }
  }
  return (
    <section className={list.length ? 's-batch' : 'panel paper stack'}>
      <div className={list.length ? 'hidden' : 's-stack'}>
        <div className="drop">
          <FileUp size={36} />
          <h3>Chọn hoặc thả tệp Markdown</h3>
          <p>Chọn một hoặc nhiều tệp .md cùng ảnh PNG, JPEG hoặc WebP.</p>
          <input
            aria-label="Chọn tệp đề và ảnh"
            type="file"
            multiple
            accept={runtime.bundled ? '*/*' : '.md,.png,.jpg,.jpeg,.webp'}
            onChange={(e) => {
              choose(Array.from(e.target.files ?? []))
              e.target.value = ''
            }}
          />
          {docs.length + pictures.length > 0 && (
            <div>
              {[...docs, ...pictures].map((f) => f.name).join(', ')}{' '}
              <button
                className="text-link"
                onClick={() => {
                  setDocs([])
                  attach([])
                  set([])
                }}
              >
                Bỏ tệp
              </button>
            </div>
          )}
        </div>
        <details className="s-paste" open={pasteOpen || undefined}>
          <summary>Dán Markdown</summary>
          <textarea
            aria-label="Nội dung Markdown"
            rows={8}
            value={text}
            onChange={(e) => {
              paste(e.target.value)
              set([])
            }}
          />
        </details>
        <Button disabled={busy || (!docs.length && !text.trim())} onClick={inspect}>
          Xem trước
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}
      {busy && <p role="status">Đang xử lý bộ đề…</p>}
      {!!list.length && (
        <div className="s-batch-head">
          <div className="s-line">
            <button
              className="s-btn s-square"
              disabled={busy}
              aria-label="Quay lại"
              onClick={() => set([])}
            >
              <Icon name="arrow_back" />
            </button>
            <div>
              <h2 className="s-headline-md">Kiểm tra lô nhập</h2>
              <p className="s-body-md">
                {list.length} tệp · {pictures.length} ảnh đính kèm
              </p>
            </div>
            <button
              disabled={busy}
              className="s-btn ml-auto"
              onClick={() => document.querySelector<HTMLInputElement>('.drop input')?.click()}
            >
              <Icon name="add" />
              Tệp
            </button>
          </div>
          <div className="s-wrap s-filters">
            {['Tất cả', 'lỗi', 'trùng mã', 'hợp lệ'].map((f) => {
              const n = list.filter((c) => f === 'Tất cả' || state(c) === f).length
              return (
                <button
                  key={f}
                  className="s-btn"
                  aria-pressed={filter === f}
                  onClick={() => filterBy(f)}
                >
                  {f === 'Tất cả' ? 'Tất cả (' + n + ')' : n + ' ' + f}
                </button>
              )
            })}
          </div>
        </div>
      )}
      {!!list.length && (
        <aside className="s-stack">
          {list.map((item, i) => (
            <a
              key={i}
              href={'#file-' + i}
              className="s-box s-stack p-3"
              hidden={filter !== 'Tất cả' && filter !== state(item)}
            >
              <span className="s-mono-md">{item.name}</span>
              <span className="s-label-md">{state(item)}</span>
            </a>
          ))}
        </aside>
      )}
      <div className="s-stack">
        {list.map((item, i) => {
          const { parsed, files, old, identical, deleted } = item
          const deck = parsed.ok ? parsed.deck : undefined
          return (
            <article
              id={'file-' + i}
              hidden={filter !== 'Tất cả' && filter !== state(item)}
              className="s-card s-stack s-preview"
              key={item.name + i}
            >
              <div className="s-wrap justify-between">
                <h3 className="s-mono-md">{item.name}</h3>
                <span className={'s-badge ' + (!deck ? 's-danger' : old ? 's-gold' : 's-mint')}>
                  {!deck ? 'Lỗi' : old ? 'Trùng mã' : 'Hợp lệ'}
                </span>
              </div>
              {parsed.diagnostics.map((d, j) => (
                <p key={j} role={d.severity === 'error' ? 'alert' : 'status'}>
                  Dòng {d.line}, cột {d.column} · {d.id} {d.message} {d.hint}
                </p>
              ))}
              <div className="s-wrap">
                <button
                  disabled={busy}
                  className="s-btn"
                  onClick={() => {
                    removeCandidate(item)
                  }}
                >
                  Bỏ tệp
                </button>
              </div>
              {deck && (
                <>
                  <h2>{deck.title}</h2>
                  {old && (
                    <p>
                      {deleted
                        ? 'Đề này đã bị xóa.'
                        : identical
                          ? 'Đề này đã có trong thư viện.'
                          : 'Trùng mã đề, nội dung hoặc ảnh đã thay đổi. Cập nhật vẫn giữ lịch sử cũ.'}
                    </p>
                  )}
                  <div className="row">
                    {identical && !deleted && (
                      <Link to={'/deck/' + deck.id} className="text-link">
                        Mở đề
                      </Link>
                    )}
                    {!identical && !deleted && (
                      <Button
                        className="s-btn s-primary"
                        disabled={busy}
                        onClick={() => save(item, deck, false)}
                      >
                        {old ? 'Cập nhật đề' : 'Thêm vào thư viện'}
                      </Button>
                    )}
                    {old && (
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => save(item, deck, true)}
                      >
                        Lưu bản riêng
                      </Button>
                    )}
                  </div>
                  <div className="preview-body">
                    <QuestionWindow
                      size={12}
                      items={deck.blocks.flatMap((b) =>
                        (b.type === 'group' ? b.questions : [b]).map((q) => ({ b, q })),
                      )}
                    >
                      {({ b, q }, n) => (
                        <div key={q.id}>
                          {b.type === 'group' && (n % 12 === 0 || b.questions[0] === q) && (
                            <Markdown md={b.passageMd} files={files} />
                          )}
                          <b>
                            {q.id} · {q.points} điểm
                          </b>
                          <Markdown md={q.promptMd} files={files} />
                          {q.options.map((o) => (
                            <div className="row" key={o.id}>
                              {o.correct ? <span className="s-correct">✓ Đúng</span> : '○'} {o.id}.{' '}
                              <Markdown md={o.bodyMd} files={files} />
                            </div>
                          ))}
                          {q.explanationMd && <Markdown md={q.explanationMd} files={files} />}
                        </div>
                      )}
                    </QuestionWindow>
                  </div>
                </>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

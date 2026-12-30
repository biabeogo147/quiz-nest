import { QuestionWindow } from '@/components/QuestionWindow'
import { useLayout } from '@/hooks/use-layout'
import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router'
import { SymbolIcon as Icon } from '@/components/stitch/SymbolIcon'
import { message, percent, register, useLocal, workspace } from '@/app/local'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { History, Pending, Sessions } from '@/components/Study'
import { download } from '@/app/files'
import { editHeader } from './import'

export default function Detail() {
  const id = useParams().id!
  const nav = useNavigate()
  const size = useLayout()
  const [reload, refresh] = useState(0)
  const { value, error } = useLocal(async (repo) => {
    const deck = (await repo.library.list()).find((d) => d.deckId === id)
    if (!deck) throw new Error('Đề không còn trong thư viện.')
    const rev = await repo.library.revision(id, deck.activeRevisionId)
    const files = await repo.library.files(rev)
    const summary = await repo.progress.summary(id)
    const history = (await repo.progress.history(id)).sort((a, b) =>
      b.submittedAt.localeCompare(a.submittedAt),
    )
    const sessions = (await repo.sessions.active()).filter((s) => s.deckId === id)
    const marks = (await repo.sessions.bookmarks(id))
      .map((m) => m.questionId)
      .filter((q) => q in rev.contentHashes)
    return {
      deck,
      rev,
      files,
      summary,
      history,
      sessions,
      marks,
      settings: await repo.settings.study(),
    }
  }, String(reload))
  const [busy, wait] = useState(false),
    [problem, fail] = useState(''),
    [selected, select] = useState<string[]>()
  const [mode, setMode] = useState<'practice' | 'exam'>()
  const [managing, manageDeck] = useState(false),
    [success, saved] = useState(false)
  const [bounds, range] = useState<[string, string]>()
  const [manual, expand] = useState(false)
  if (!value) return <Pending error={error} />
  const { deck, rev, files, summary: s, history, sessions, marks, settings } = value
  const ids = Object.keys(rev.contentHashes)
  const active = selected ?? ids
  const run = async (task: () => Promise<void>) => {
    wait(true)
    fail('')
    try {
      await task()
    } catch (e) {
      fail(message(e))
    } finally {
      wait(false)
    }
  }
  if (managing)
    return (
      <div data-size={size} className="stitch s-stack s-manage">
        <div className="s-line">
          <button
            className="s-btn s-square"
            aria-label="Quay lại"
            disabled={busy}
            onClick={() => manageDeck(false)}
          >
            <Icon name="arrow_back" />
          </button>
          <div>
            <p className="s-label-md">Quản lý bộ đề · {ids.length} câu</p>
            <h2 className="s-headline-md">{deck.title}</h2>
          </div>
        </div>
        {success && (
          <div role="status" className="s-box s-mint s-between p-3">
            Đã lưu thay đổi
            <button className="s-btn s-square" aria-label="Đóng" onClick={() => saved(false)}>
              <Icon name="close" />
            </button>
          </div>
        )}
        {problem && <p role="alert">{problem}</p>}
        <div className="s-edit-grid">
          <form
            className="s-card s-stack"
            onChange={() => saved(false)}
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              const field = (key: string) => String(data.get(key) ?? '').trim()
              void run(async () => {
                const repo = await workspace()
                const title = field('title'),
                  subject = field('subject') || undefined,
                  tags = field('tags')
                    .split(',')
                    .map((x) => x.trim())
                    .filter(Boolean)
                if (!title) throw new Error('Cần có tên đề.')
                if (
                  title !== deck.title ||
                  subject !== deck.subject ||
                  JSON.stringify(tags) !== JSON.stringify(deck.tags)
                )
                  await repo.library.publish(
                    editHeader(rev.deck.markdownBytes, { title, subject, tags }),
                    files,
                    rev.deckRevisionId,
                  )
                if (field('folder') !== (deck.folder ?? ''))
                  await repo.library.patch(id, { folder: field('folder') })
                saved(true)
                refresh((n) => n + 1)
              })
            }}
          >
            <div>
              <h2 className="s-headline-md">Thông tin bộ đề</h2>
              <p className="s-label-md">Tên, môn và thẻ cập nhật vào đầu tệp .md.</p>
            </div>
            <label>
              Tên đề
              <Input required name="title" defaultValue={deck.title} />
            </label>
            <label>
              Thư mục
              <Input name="folder" maxLength={120} defaultValue={deck.folder} />
            </label>
            <label>
              Môn học
              <Input name="subject" defaultValue={deck.subject} />
            </label>
            <label>
              Thẻ, cách nhau bằng dấu phẩy
              <Input name="tags" defaultValue={deck.tags.join(', ')} />
            </label>
            <div className="s-wrap">
              {deck.tags.map((t) => (
                <span key={t} className="s-badge s-soft">
                  #{t}
                </span>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              className="s-btn"
              disabled={busy}
              onClick={() => manageDeck(false)}
            >
              Hủy
            </Button>
            <Button className="s-btn s-primary" disabled={busy} type="submit">
              <Icon name="save" />
              Lưu thay đổi
            </Button>
          </form>
          <div className="s-stack">
            <section className="s-card s-stack">
              <h2 className="s-headline-md">Xuất &amp; chia sẻ</h2>
              <p className="s-box s-gold s-label-md p-3">
                Tệp .md xuất riêng không kèm ảnh. Hủy chia sẻ hệ thống vẫn giữ nguyên bộ đề.
              </p>
              <Button
                className="s-btn"
                aria-label="Xuất Markdown"
                variant="outline"
                onClick={() => run(() => download(id + '.md', rev.deck.markdownBytes))}
              >
                <Icon name="share" />
                Chia sẻ / Xuất .md
              </Button>
              {files.size > 0 && <h3 className="s-title-md">Ảnh đính kèm (tải riêng)</h3>}
              {[...files].map(([path, bytes]) => (
                <Button
                  key={path}
                  variant="outline"
                  onClick={() => run(() => download(path.split('/').at(-1)!, bytes))}
                >
                  Tải {path}
                </Button>
              ))}
            </section>
            <section className="s-card s-stack">
              <h2 className="s-headline-md text-destructive">Xóa khỏi thư viện</h2>
              <Button
                className="s-btn s-danger"
                variant="outline"
                disabled={busy}
                onClick={() => {
                  if (confirm('Xóa đề khỏi thư viện? Bài đang làm và kết quả cũ vẫn được giữ.'))
                    void run(async () => {
                      await (await workspace()).library.setDeleted(id, true)
                      nav('/library')
                    })
                }}
              >
                <Icon name="delete" />
                Xóa đề khỏi thư viện
              </Button>
            </section>
          </div>
        </div>
      </div>
    )
  const first = ids.indexOf(active[0] ?? '')
  const contiguous = first >= 0 && active.every((id, i) => ids[first + i] === id)
  const from = bounds?.[0] ?? (contiguous ? String(first + 1) : ''),
    to = bounds?.[1] ?? (contiguous ? String(first + active.length) : '')
  const invalid =
    !!bounds &&
    (!Number.isInteger(+from) ||
      !Number.isInteger(+to) ||
      +from < 1 ||
      +from > +to ||
      +to > ids.length)
  const choose = (questions: string[]) => {
    range(undefined)
    select(questions)
  }
  return (
    <div className="stack">
      <div>
        <Link to="/library" className="text-link">
          ← Thư viện
        </Link>
        <h2>{deck.title}</h2>
        <p>{[deck.folder, deck.subject, ...deck.tags].filter(Boolean).join(' · ')}</p>
      </div>
      {problem && <p role="alert">{problem}</p>}
      {!!s.needsReview.length && (
        <p>Nội dung đã thay đổi. Cần ôn lại {s.needsReview.length} câu.</p>
      )}
      {!!sessions.length && <Sessions sessions={sessions} decks={[deck]} />}
      <div className="metrics panel">
        {[
          ['Số câu', ids.length],
          ['Đã học', percent(s.completion)],
          ['Chính xác', percent(s.accuracy)],
          ['Lượt đúng', s.correct],
          ['Lượt sai', s.wrong],
          ['Chưa học', s.unseen.length],
          ['Đánh dấu', marks.length],
        ].map(([label, n]) => (
          <div key={label}>
            {label}
            <h2>{n}</h2>
          </div>
        ))}
      </div>
      <div className="home-grid">
        <form
          className="stitch s-config s-stack"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            void run(async () => {
              const repo = await workspace()
              const minutes = Number(data.get('minutes'))
              const handle = await repo.sessions.start(
                id,
                {
                  mode: mode ?? settings.mode,
                  shuffleOptions: data.has('options'),
                  shuffleQuestions: data.has('questions'),
                  includedIds: active,
                  ...(minutes ? { limitMs: minutes * 60000 } : {}),
                },
                rev.deckRevisionId,
              )
              nav(register(handle))
            })
          }}
        >
          <h2 className="s-headline-md">Phiên mới · Phạm vi &amp; chế độ</h2>
          <div className="s-wrap">
            {(
              [
                ['Tất cả', ids],
                ['Chưa học', s.unseen],
                ['Câu sai', s.wrongQuestions],
                ['Đã đánh dấu', marks],
              ] as const
            ).map(([label, set]) => (
              <Button
                variant="outline"
                key={String(label)}
                disabled={!set?.length}
                className="s-btn"
                onClick={() => choose(set)}
              >
                {String(label)} ({set?.length})
              </Button>
            ))}
            <button
              type="button"
              className="s-btn"
              aria-expanded={manual}
              onClick={() => expand(!manual)}
            >
              <Icon name="tune" />
              Chọn từng câu
            </button>
          </div>
          <div className="s-card s-stack">
            <div className="s-numbers">
              <label>
                Số câu
                <Input
                  type="number"
                  min={1}
                  max={ids.length}
                  value={active.length || ''}
                  onChange={(e) => choose(ids.slice(0, Math.max(0, Number(e.target.value))))}
                />
              </label>

              {(['Từ câu', 'Đến câu'] as const).map((text, i) => (
                <label key={text}>
                  {text}
                  <Input
                    type="number"
                    min={1}
                    max={ids.length}
                    value={i ? to : from}
                    onChange={(e) => {
                      const next: [string, string] = i
                        ? [from, e.target.value]
                        : [e.target.value, to]
                      range(next)
                      select(ids.slice(Number(next[0]) - 1, Number(next[1])))
                    }}
                  />
                </label>
              ))}
            </div>
            <p className="s-label-md">
              Đổi số lượng sẽ thay lựa chọn thủ công. Nhóm đoạn văn luôn đi cùng nhau.
            </p>
            {manual && (
              <div className="s-box overflow-hidden">
                <QuestionWindow
                  items={rev.deck.blocks.flatMap((b) => (b.type === 'group' ? b.questions : [b]))}
                >
                  {(q, i) => (
                    <label className="row check" key={q.id}>
                      <input
                        type="checkbox"
                        checked={active.includes(q.id)}
                        onChange={() =>
                          choose(
                            active.includes(q.id)
                              ? active.filter((v) => v !== q.id)
                              : [...active, q.id],
                          )
                        }
                      />
                      Câu {i + 1} · {q.promptMd.slice(0, 70)}
                    </label>
                  )}
                </QuestionWindow>
              </div>
            )}
          </div>
          <div className="two">
            {(['practice', 'exam'] as const).map((m) => (
              <label key={m} className="s-box s-stack p-3">
                <input
                  type="radio"
                  name="mode"
                  checked={(mode ?? settings.mode) === m}
                  onChange={() => setMode(m)}
                />
                <Icon name={m === 'exam' ? 'timer' : 'bolt'} />
                <strong>{m === 'exam' ? 'Thi thử' : 'Luyện tập'}</strong>
                <p>
                  {m === 'exam' ? 'Xem đáp án sau khi nộp.' : 'Kiểm tra và xem lời giải từng câu.'}
                </p>
              </label>
            ))}
          </div>
          <div className="s-card s-stack">
            <label className="row check">
              <input name="questions" type="checkbox" defaultChecked={settings.shuffleQuestions} />
              Đảo thứ tự câu
            </label>
            <label className="row check">
              <input name="options" type="checkbox" defaultChecked={settings.shuffleOptions} />
              Đảo thứ tự đáp án
            </label>
            <label>
              Giới hạn thời gian (phút)
              <Input name="minutes" type="number" min={1} max={1440} placeholder="Không giới hạn" />
            </label>
            <Button
              type="submit"
              className="s-btn s-primary"
              disabled={busy || invalid || !active.length}
            >
              Bắt đầu {(mode ?? settings.mode) === 'practice' ? 'Luyện tập' : 'Thi thử'}{' '}
              <Icon name="arrow_forward" />
            </Button>
          </div>
        </form>
        <section className="stack">
          <h2>Lịch sử làm bài</h2>
          {history.length ? (
            <History attempts={history} decks={[deck]} />
          ) : (
            <p>Chưa có lần nộp nào.</p>
          )}
          <Button
            variant="outline"
            onClick={() => {
              manageDeck(true)
              saved(false)
              window.scrollTo(0, 0)
            }}
          >
            Quản lý bộ đề
          </Button>
        </section>
      </div>
    </div>
  )
}

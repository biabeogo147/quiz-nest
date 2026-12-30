import { SymbolIcon as Icon } from '@/components/stitch/SymbolIcon'
import { QuestionWindow } from '@/components/QuestionWindow'
import { useEffect, useRef, useState, useEffectEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Bookmark, ChevronLeft, ChevronRight, Pause, Timer } from 'lucide-react'
import { QuizEngine, type QuizSession } from '@/core/quiz/engine'
import { Markdown, Pending } from '@/components/Study'
import { Button } from '@/components/ui/button'
import { answered, register, running, useLocal, time, workspace, message } from '@/app/local'

export default function Player() {
  const id = useParams().id!
  const nav = useNavigate()
  const { value, error } = useLocal(async (repo) => {
    const state = await repo.sessions.get(id)
    const rev = await repo.library.revision(state.deckId, state.deckRevisionId)
    const marks = (await repo.sessions.bookmarks(state.deckId)).map((m) => m.questionId)
    return {
      state,
      rev,
      files: await repo.library.files(rev),
      engine: new QuizEngine(rev.deck, rev.deckRevisionId),
      marks,
    }
  })
  const [state, update] = useState<QuizSession>()
  const s = state ?? value?.state
  const [saved, setSaved] = useState<string[]>()
  const marks = saved ?? value?.marks ?? []
  const [busy, wait] = useState(false),
    [problem, fail] = useState(''),
    [hidden, stop] = useState(false)
  const [tab, show] = useState<'passage' | 'question'>('question')
  const [split, size] = useState(48)
  const [extra, tick] = useState(0)
  const since = useRef<number | null>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const takeover = useRef<HTMLDialogElement>(null)
  const handle = running.get(id)
  // A stopped timer may still have a pending IndexedDB transaction.
  const paused = !handle || hidden || s?.status === 'paused'
  const qid = s?.currentQuestionId
  const action = async (fn: () => Promise<QuizSession>) => {
    if (busy) return
    wait(true)
    fail('')
    try {
      const next = await fn()
      update(next)
      since.current = performance.now()
      tick(0)
      if (next.status === 'submitted') await result()
    } catch (e) {
      fail(message(e))
      stop(true)
    } finally {
      wait(false)
    }
  }
  async function result() {
    const attemptId = await (await workspace()).sessions.resultId(id)
    if (attemptId) nav('/result/' + attemptId, { replace: true })
  }
  const finish = async () => {
    if (!handle || busy) return
    wait(true)
    try {
      const a = await handle.submit()
      nav('/result/' + a.attemptId, { replace: true })
    } catch (e) {
      fail(message(e))
      stop(true)
      wait(false)
    }
  }
  const clock = useEffectEvent(() => {
    if (!s || busy || hidden) return
    if (s.status === 'submitted') {
      void result()
      return
    }
    if (!handle) return
    if (handle.inactive) {
      wait(true)
      void handle
        .saved()
        .then(result)
        .catch((e: unknown) => fail(message(e)))
        .finally(() => {
          stop(true)
          wait(false)
        })
      return
    }
    const now = performance.now()
    since.current ??= now
    const delta = now - since.current
    // Refresh the visible clock once per second, keeping the deadline check below precise.
    tick((previous) => {
      const seconds = (ms: number) =>
        s.limitMs ? Math.ceil((s.limitMs - ms) / 1000) : Math.floor(ms / 1000)
      return seconds(s.elapsedMs + delta) === seconds(s.elapsedMs + previous) ? previous : delta
    })
    if (s.limitMs && s.elapsedMs + delta >= s.limitMs) void finish()
  })
  useEffect(() => {
    const timer = setInterval(() => clock(), 250)
    const foreground = () => {
      if (!document.hidden) clock()
    }
    document.addEventListener('visibilitychange', foreground)
    window.addEventListener('pageshow', foreground)
    window.addEventListener('quiz-resume', foreground)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', foreground)
      window.removeEventListener('pageshow', foreground)
      window.removeEventListener('quiz-resume', foreground)
    }
  }, [])
  useEffect(() => {
    title.current?.focus()
  }, [qid, paused, tab])
  const keys = useEffectEvent((e: KeyboardEvent) => {
    if (!handle || paused || busy || dialog.current?.open || !e.altKey) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      if (!s) return
      const step = e.key === 'ArrowRight' ? 1 : -1
      if (!s.questionOrder[s.questionOrder.indexOf(s.currentQuestionId) + step]) return
      void action(() => handle.move(step))
      show('question')
    }
  })
  useEffect(() => {
    const listener = (e: KeyboardEvent) => keys(e)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
  if (!value || !s || !qid) return <Pending error={error} />
  const { engine, files, rev } = value
  const { question: q, passageMd, options } = engine.current(s)
  const current = s.questionOrder.indexOf(qid)
  const count = s.questionOrder.length
  const selected = s.answers[qid] ?? []
  const marked = marks.includes(qid)
  const checked = s.mode === 'practice' && s.checked?.[qid]
  const answeredCount = answered(s)
  const remaining = count - answeredCount
  const elapsed = s.elapsedMs + extra
  const resume = (force = false) =>
    action(async () => {
      const repo = await workspace()
      try {
        const next = await repo.sessions.resume(id, force)
        register(next)
        stop(false)
        setSaved((await repo.sessions.bookmarks(s.deckId)).map((m) => m.questionId))
        return repo.sessions.get(id)
      } catch (e) {
        if (force || !message(e).includes('Tab khác')) throw e
        takeover.current?.showModal()
        return s
      }
    })
  if (paused || !handle || s.status === 'submitted')
    return (
      <section className="stitch s-card s-stack s-pause">
        <dialog ref={takeover} className="s-card s-modal" aria-labelledby="take-title">
          <div className="s-stack">
            <h2 className="s-headline-md" id="take-title">
              Phiên này đang mở ở tab khác
            </h2>
            <p>
              Nếu tiếp quản trên màn hình này, tab cũ sẽ ngừng ghi đáp án và dừng tính giờ để tránh
              xung đột dữ liệu.
            </p>
            <button
              className="s-btn s-primary"
              disabled={busy}
              onClick={() => {
                takeover.current?.close()
                void resume(true)
              }}
            >
              Tiếp quản &amp; Học tiếp
            </button>
            <button className="s-btn" onClick={() => nav('/quiz')}>
              Giữ tab cũ
            </button>
          </div>
        </dialog>
        {!problem && s.status !== 'submitted' && (
          <span className="s-badge s-gold">
            <Icon name="pause_circle" size={16} />
            Đã tạm dừng · {time(s.elapsedMs)}
          </span>
        )}
        <h2 className="s-headline-md">{rev.deck.title}</h2>
        <p>
          Câu {current + 1}/{count} · Đã trả lời {answeredCount} câu
        </p>
        {problem && <p role="alert">{problem}</p>}
        {s.status === 'submitted' ? (
          <Button onClick={result}>Xem kết quả</Button>
        ) : (
          <Button disabled={busy} className="s-btn s-primary" onClick={() => resume()}>
            Học tiếp
          </Button>
        )}
        <Link className="text-link" to="/">
          Về trang chủ
        </Link>
      </section>
    )
  const jump = (target: string) => {
    show('question')
    void action(() => handle.goTo(target))
  }
  return (
    <div className="exam">
      <div className="row spread bar">
        <Button
          variant="icon"
          aria-label="Tạm dừng"
          disabled={busy}
          onClick={() => action(() => handle.pause())}
        >
          <Pause />
        </Button>
        <strong>
          {s.mode === 'exam' ? 'Thi thử' : 'Luyện tập'} · {current + 1}/{count}
        </strong>
        <span
          className="row clock"
          role="timer"
          aria-label={s.limitMs ? 'Thời gian còn lại' : 'Thời gian đã học'}
        >
          <Timer size={18} />
          {time(s.limitMs ? Math.max(0, s.limitMs - elapsed) : Math.floor(elapsed / 1000) * 1000)}
        </span>
        <Button disabled={busy} onClick={() => dialog.current?.showModal()}>
          Nộp bài
        </Button>
      </div>
      <progress max={count} value={answeredCount} aria-label="Số câu đã trả lời" />
      <div className="row spread">
        <span>
          Đã trả lời {answeredCount}/{count}
        </span>
        <small role="status">{busy ? 'Đang lưu…' : 'Đã lưu trên máy'}</small>
      </div>
      {passageMd && (
        <div className="row mobile-tabs">
          {(['passage', 'question'] as const).map((v) => (
            <Button
              variant={v === tab ? 'default' : 'outline'}
              key={v}
              aria-pressed={v === tab}
              onClick={() => show(v)}
            >
              {v === 'passage' ? 'Bài đọc' : 'Câu hỏi'}
            </Button>
          ))}
        </div>
      )}
      <div
        className={passageMd ? 'reading' : 'standard'}
        style={passageMd ? { gridTemplateColumns: split + '% minmax(0,1fr)' } : undefined}
      >
        {passageMd && (
          <section
            key={q.groupId}
            className={'panel paper passage ' + (tab === 'question' ? 'mobile-hide' : '')}
            aria-label="Bài đọc"
            tabIndex={0}
          >
            <div className="row spread">
              <h2>Bài đọc</h2>
              <input
                aria-label="Độ rộng bài đọc"
                type="range"
                min="35"
                max="62"
                value={split}
                onChange={(e) => size(Number(e.target.value))}
              />
            </div>
            <Markdown md={passageMd} files={files} />
          </section>
        )}
        <div
          className={'stack question-pane ' + (passageMd && tab === 'passage' ? 'mobile-hide' : '')}
        >
          <section className="panel paper stack" key={qid}>
            <div className="row spread">
              <h2 ref={title} tabIndex={-1}>
                Câu {current + 1} · {q.points} điểm
              </h2>
              <Button
                variant="outline"
                aria-pressed={marked}
                disabled={busy}
                onClick={() =>
                  action(async () => {
                    const next = await handle.bookmark(!marked)
                    setSaved(marked ? marks.filter((v) => v !== qid) : [...marks, qid])
                    return next
                  })
                }
              >
                <Bookmark size={17} fill={marked ? 'currentColor' : 'none'} />
                {marked ? 'Bỏ đánh dấu' : 'Đánh dấu'}
              </Button>
            </div>
            <Markdown md={q.promptMd} files={files} />
            <fieldset className="stack">
              <legend>
                {q.type === 'multiple' ? 'Chọn tất cả đáp án đúng' : 'Chọn một đáp án'}
              </legend>
              {options.map((o, i) => {
                const chosen = selected.includes(o.id)
                return (
                  <label
                    key={o.id}
                    className={
                      'choice ' +
                      (checked
                        ? o.correct
                          ? 'good'
                          : chosen
                            ? 'bad'
                            : ''
                        : chosen
                          ? 'picked'
                          : '')
                    }
                  >
                    <input
                      name={qid}
                      type={q.type === 'single' ? 'radio' : 'checkbox'}
                      checked={chosen}
                      aria-disabled={busy}
                      onChange={() => void action(() => handle.toggle(o.id))}
                    />
                    <b>{String.fromCharCode(65 + i)}.</b>
                    <Markdown md={o.bodyMd} files={files} />
                    {checked && (chosen || o.correct) && (
                      <small>{o.correct ? 'Đáp án đúng' : 'Sai'}</small>
                    )}
                  </label>
                )
              })}
            </fieldset>
            <div className="row spread">
              {q.type === 'single' && selected.length > 0 && (
                <Button
                  disabled={busy}
                  variant="outline"
                  onClick={() => action(() => handle.select([]))}
                >
                  Bỏ chọn
                </Button>
              )}
              {s.mode === 'practice' && !checked && (
                <Button
                  disabled={!selected.length || busy}
                  onClick={() => action(() => handle.check())}
                >
                  Kiểm tra
                </Button>
              )}
            </div>
            {checked && (
              <div className="feedback" role="status">
                <strong>
                  {options.every((o) => o.correct === selected.includes(o.id))
                    ? 'Chính xác'
                    : 'Chưa đúng'}
                </strong>
                {q.explanationMd && (
                  <>
                    <h3>Giải thích</h3>
                    <Markdown md={q.explanationMd} files={files} />
                  </>
                )}
              </div>
            )}
          </section>
        </div>
        <section className="panel paper palette">
          <h3>Danh sách câu hỏi</h3>
          <div className="row">
            <QuestionWindow items={s.questionOrder} focus={current} key={Math.floor(current / 50)}>
              {(id, i) => (
                <button
                  type="button"
                  key={id}
                  aria-current={id === qid ? 'step' : undefined}
                  disabled={busy}
                  aria-label={
                    'Câu ' +
                    (i + 1) +
                    (s.answers[id]?.length ? ', đã trả lời' : ', bỏ trống') +
                    (marks.includes(id) ? ', đánh dấu' : '')
                  }
                  onClick={() => jump(id)}
                >
                  {i + 1}
                  {s.answers[id]?.length ? ' ✓' : ''}
                  {marks.includes(id) ? ' ★' : ''}
                </button>
              )}
            </QuestionWindow>
          </div>
        </section>
      </div>
      <div className="row spread controls">
        <Button
          variant="outline"
          disabled={busy || !current}
          onClick={() => jump(s.questionOrder[current - 1]!)}
        >
          <ChevronLeft size={18} />
          Câu trước
        </Button>
        <small>Alt + ← / →</small>
        <Button
          disabled={busy || current === count - 1}
          onClick={() => jump(s.questionOrder[current + 1]!)}
        >
          Câu sau
          <ChevronRight size={18} />
        </Button>
      </div>
      <dialog ref={dialog} className="stitch s-card s-modal" aria-labelledby="submit-label">
        <h2 className="s-headline-md" id="submit-label">
          Nộp bài?
        </h2>
        <p>
          {remaining ? (
            <>
              Còn <strong>{remaining} câu bỏ trống</strong>.{' '}
            </>
          ) : (
            ''
          )}
          Sau khi nộp, bạn không thể sửa đáp án.
        </p>
        <div className="row">
          <Button
            className="s-btn"
            variant="outline"
            disabled={busy}
            onClick={() => dialog.current?.close()}
          >
            Quay lại
          </Button>
          <Button className="s-btn s-primary" disabled={busy} onClick={finish}>
            {busy ? 'Đang nộp…' : 'Xác nhận nộp'}
          </Button>
        </div>
      </dialog>
    </div>
  )
}

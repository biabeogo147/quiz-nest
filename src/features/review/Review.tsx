import { useState, useRef, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { createPortal } from 'react-dom'
import { useLayout } from '@/hooks/use-layout'
import { SymbolIcon as Icon } from '@/components/stitch/SymbolIcon'
import { message, useLocal, workspace, percent } from '@/app/local'
import { Markdown, Pending } from '@/components/Study'
import { StudyFilters } from '@/components/StudyFilters'
import { useStudyDay } from '@/hooks/use-study-day'
import { Button } from '@/components/ui/button'
import { QuizEngine, type QuizSession } from '@/core/quiz/engine'
import { all, modes, queues, type Mode, type Scope, type Card } from '@/core/progress/learning'

const labels = {
  due: 'Đến hạn',
  wrong: 'Sai gần nhất',
  marked: 'Đã đánh dấu',
  unseen: 'Chưa học',
  low: 'Độ chính xác <70%',
  all: 'Tất cả',
}
const reasons = {
  due: 'Gồm cả câu quá hạn.',
  wrong: 'Trả lời sai ở lần nộp gần nhất.',
  marked: 'Bạn đã đánh dấu khi làm bài.',
  low: 'Đã trả lời và đúng dưới 70% số lượt.',
  unseen: 'Chưa trả lời trong bài đã nộp.',
  all: 'Ôn xen kẽ các bộ đề đã chọn.',
}
type Outcome = { correct: boolean; remembered: boolean; due: string; title: string; id: string }
export default function Review() {
  const [scope, filter] = useState<Scope>(all)
  const [query] = useSearchParams()
  const requested = query.get('mode')
  const mobile = useLayout() === 'mobile'
  const [mode, choose] = useState<Mode>(
    requested === 'wrong' || requested === 'marked' ? requested : 'due',
  )
  const [session, start] = useState<Card[]>()
  const [results, save] = useState<Outcome[]>([])
  const [version, reload] = useState(0)
  const day = useStudyDay()
  const { value, error } = useLocal((repo) => repo.progress.studyData(), version + '-' + day)
  const stop = () => {
    start(undefined)
    save([])
    reload((n) => n + 1)
  }
  if (session) {
    const item = session[results.length]
    if (item)
      return (
        <Question
          key={results.length}
          item={item}
          mode={mode}
          position={results.length + 1}
          count={session.length}
          finish={(outcome) => save((list) => [...list, outcome])}
          stop={stop}
        />
      )
    return (
      <section className="s-stack s-schedule">
        <h2>Đã ôn {results.length} câu</h2>
        <div className="panel metrics">
          {[
            ['Trả lời đúng', results.filter((r) => r.correct).length],
            ['Trả lời sai', results.filter((r) => !r.correct).length],
            ['Đã nhớ', results.filter((r) => r.remembered).length],
            ['Chưa nhớ', results.filter((r) => !r.remembered).length],
          ].map(([label, count]) => (
            <div key={label}>
              {label}
              <h2>{count}</h2>
            </div>
          ))}
        </div>

        <h2 className="s-headline-md">Lịch ôn tiếp theo</h2>
        <div className="s-card s-stack">
          {results.map((r) => (
            <div key={r.id} className="row spread">
              <strong>{r.title}</strong>
              <span>
                {r.remembered ? 'Đã nhớ' : 'Chưa nhớ'} ·{' '}
                {new Date(r.due).toLocaleDateString('vi-VN')}
              </span>
            </div>
          ))}
        </div>
        <Button className="s-btn s-primary" onClick={stop}>
          Về danh sách ôn
        </Button>
      </section>
    )
  }
  if (!value) return <Pending error={error} />
  if (!value.items.length)
    return (
      <section className="panel paper stack">
        <h2>Chưa có câu để ôn</h2>
        <Link className="text-link" to="/library">
          Nhập đề đầu tiên
        </Link>
      </section>
    )
  const lists = queues(value, scope, new Date().toISOString())
  const selection = lists[mode]
  const actions = document.getElementById('stitch-actions')
  const filters = (
    <div className="study-filters">
      <StudyFilters data={value} scope={scope} change={filter} tags />
    </div>
  )
  const begin = () => start(selection)
  const byDeck = new Map<
    string,
    { title: string; due: number; wrong: number; marked: number; questions: Card[] }
  >()
  for (const q of lists.all)
    byDeck.set(q.deck.deckId, { title: q.deck.title, due: 0, wrong: 0, marked: 0, questions: [] })
  for (const k of ['due', 'wrong', 'marked'] as const)
    for (const q of lists[k]) byDeck.get(q.deck.deckId)![k]++
  for (const q of selection) byDeck.get(q.deck.deckId)!.questions.push(q)
  return (
    <section className="s-stack s-review">
      {actions &&
        !mobile &&
        createPortal(
          <button className="s-btn s-primary" onClick={begin} disabled={!selection.length}>
            <Icon name="play_arrow" />
            Bắt đầu phiên ôn ({selection.length})
          </button>,
          actions,
        )}
      {mobile ? (
        <details className="s-box p-3">
          <summary className="s-between">
            Môn: {scope.subject || 'Tất cả'} · Bộ đề:{' '}
            {value.items.find((i) => i.deck.deckId === scope.deck)?.deck.title || 'Tất cả'} · Thẻ:{' '}
            {scope.tag || 'Tất cả'} <Icon name="expand_more" />
          </summary>
          {filters}
        </details>
      ) : (
        filters
      )}
      <div className="s-review-groups" role="group" aria-label="Chọn câu để ôn">
        {(Object.keys(labels) as Mode[]).map((k) => (
          <button
            className={'s-btn ' + (k === 'wrong' ? 's-danger' : k === 'marked' ? 's-gold' : '')}
            key={k}
            aria-pressed={k === mode}
            aria-label={lists[k].length + ' câu · ' + modes[k] + ' · ' + labels[k]}
            title={reasons[k]}
            onClick={() => choose(k)}
          >
            {labels[k]} ({lists[k].length})
          </button>
        ))}
      </div>
      <button
        className="s-btn s-primary s-mix"
        aria-label={'Bắt đầu ôn trộn · ' + selection.length + ' câu'}
        disabled={!selection.length}
        onClick={begin}
      >
        <Icon name="shuffle" />
        Bắt đầu ôn trộn ({selection.length})
      </button>
      {!selection.length && <p>Chưa có câu phù hợp.</p>}
      {!selection.length && mode !== 'all' && lists.all.length > 0 && (
        <button className="text-link text-left" onClick={() => choose('all')}>
          Xem tất cả câu hỏi
        </button>
      )}
      {!!byDeck.size && (
        <div className="s-stack s-by-deck">
          <h2 className="s-headline-md">Theo bộ đề</h2>
          <div className="s-card">
            {[...byDeck].map(([id, d]) => (
              <div className="s-between" key={id}>
                <div className="min-w-0">
                  <h3 className="s-title-md">{d.title}</h3>
                  <p className="s-body-md">
                    {d.due} đến hạn · {d.wrong} sai · {d.marked} đánh dấu
                  </p>
                </div>
                <button
                  className="s-btn s-soft"
                  aria-label={'Ôn ' + d.questions.length + ' câu · ' + d.title}
                  disabled={!d.questions.length}
                  onClick={() => start(d.questions)}
                >
                  Ôn {d.questions.length}
                  {!mobile && ' câu'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
function Question({
  item,
  mode,
  position,
  count,
  finish,
  stop,
}: {
  item: Card
  mode: Mode
  position: number
  count: number
  finish: (result: Outcome) => void
  stop: () => void
}) {
  const { deck, questionId } = item
  const { value, error } = useLocal(async (repo) => {
    const revision = await repo.library.revision(deck.deckId, deck.activeRevisionId)
    const engine = new QuizEngine(revision.deck, revision.deckRevisionId)
    return {
      engine,
      state: engine.create({ includedIds: [questionId] }),
      files: await repo.library.files(revision),
    }
  })
  const [state, set] = useState<QuizSession>()
  const [shown, reveal] = useState(false)
  const [busy, wait] = useState(false)
  const [problem, fail] = useState('')
  const top = useRef<HTMLHeadingElement>(null)
  const ready = Boolean(value)
  useEffect(() => {
    if (ready) top.current?.focus()
  }, [ready])
  if (!value)
    return (
      <>
        <Pending error={error} />
        <Button onClick={stop}>Dừng ôn</Button>
      </>
    )
  const { engine, files } = value
  const current = state ?? value.state
  const { question: q, passageMd } = engine.current(current)
  const grade = engine.score(current).grading[0]!
  const rate = async (remembered: boolean) => {
    if (busy) return
    wait(true)
    try {
      const result = await (
        await workspace()
      ).progress.rate(deck.deckId, questionId, remembered, item.hash)
      finish({
        id: deck.deckId + '/' + questionId,
        title: deck.title + ' · ' + questionId,
        correct: grade.correct,
        remembered,
        due: result.dueAt,
      })
    } catch (e) {
      fail(message(e))
      wait(false)
    }
  }
  return (
    <section className="stack">
      <div className="row spread">
        <h2 ref={top} tabIndex={-1}>
          {deck.title} · {position}/{count}
        </h2>
        <Button variant="outline" disabled={busy} onClick={stop}>
          Dừng ôn
        </Button>
      </div>
      <progress value={position - 1} max={count} aria-label="Số câu đã ôn" />
      <p>
        {modes[mode]}
        {mode === 'low'
          ? ' · ' + percent(item.accuracy)
          : mode === 'due' && item.due
            ? ' · ' + item.due.split('-').reverse().join('/')
            : ' · ' + reasons[mode]}
      </p>
      {passageMd && (
        <article className="panel paper">
          <Markdown md={passageMd} files={files} />
        </article>
      )}
      <div className="panel paper stack">
        <Markdown md={q.promptMd} files={files} />
        <fieldset className="stack" disabled={shown}>
          <legend className="mb-3">
            {q.type === 'single' ? 'Chọn một đáp án' : 'Chọn các đáp án đúng'}
          </legend>
          {q.options.map((o) => {
            const selected = grade.selectedOptionIds.includes(o.id)
            return (
              <label
                key={o.id}
                className={'choice ' + (shown ? (o.correct ? 'good' : selected ? 'bad' : '') : '')}
              >
                <input
                  type={q.type === 'single' ? 'radio' : 'checkbox'}
                  name="review"
                  checked={selected}
                  onChange={() => set(engine.toggle(current, o.id))}
                />
                <Markdown md={o.bodyMd} files={files} />
                {shown && (o.correct || selected) && (
                  <small>{o.correct ? 'Đáp án đúng' : 'Bạn chọn sai'}</small>
                )}
              </label>
            )
          })}
        </fieldset>
        {!shown ? (
          <Button disabled={grade.unanswered} onClick={() => reveal(true)}>
            Kiểm tra
          </Button>
        ) : (
          <>
            <strong role="status">{grade.correct ? 'Chính xác' : 'Chưa đúng'}</strong>
            {q.explanationMd && <Markdown md={q.explanationMd} files={files} />}
            <h3 className="s-title-lg">Bạn nhớ câu này chưa?</h3>
            <div className="row">
              <Button
                className="s-btn s-danger grow"
                disabled={busy}
                variant="outline"
                onClick={() => void rate(false)}
              >
                Chưa nhớ
              </Button>
              <Button className="s-btn s-mint grow" disabled={busy} onClick={() => void rate(true)}>
                Đã nhớ
              </Button>
            </div>
          </>
        )}
        {problem && <p role="alert">{problem}</p>}
      </div>
    </section>
  )
}

import { Link } from 'react-router'
import { overview, useLocal, percent, answered as answerCount, time } from './local'
import { History, Pending } from '@/components/Study'
import { SymbolIcon as Icon } from '@/components/stitch/SymbolIcon'
import { useLayout } from '@/hooks/use-layout'
import { statistics, all, queues } from '@/core/progress/learning'
import { useStudyDay } from '@/hooks/use-study-day'
import Welcome, { Bird } from './Welcome'
import { weekActivity } from './activity'

export default function Dashboard() {
  const day = useStudyDay()
  const layout = useLayout(),
    mobile = layout === 'mobile'
  const { value, error } = useLocal(async (repo) => {
    const data = await overview(repo)
    const study = await repo.progress.studyData()
    const now = new Date().toISOString()
    const { wrong, marked } = queues(study, all, now)
    const { daily } = statistics(study, all, '', '', now)
    return { ...data, wrong: wrong.length, marked: marked.length, ...weekActivity(daily, day) }
  }, day)
  if (!value) return <Pending error={error} />
  const { items, sessions, decks, history, wrong, marked, streak, days } = value
  if (!items.length && !sessions.length && !history.length) return <Welcome />
  const total = items.reduce((n, i) => n + i.total, 0)
  const studied = items.reduce((n, i) => n + i.summary.studied, 0)
  const answered = items.reduce((n, i) => n + i.summary.answered, 0)
  const correct = items.reduce((n, i) => n + i.summary.correct, 0)
  const current = sessions[0]
  const title = decks.find((d) => d.deckId === current?.deckId)?.title
  const shortcuts = (
    <div className="s-review-links">
      {(
        [
          ['wrong', 'replay', 'Câu cần ôn lại', wrong, 's-danger'],
          ['marked', 'bookmark', mobile ? 'Câu đánh dấu' : 'Câu đã đánh dấu', marked, 's-gold'],
        ] as const
      ).map(([id, icon, label, count, color]) => (
        <Link key={id} className={'s-card s-stack ' + color} to={'/review?mode=' + id}>
          <div className="s-between">
            <span className="s-round">
              <Icon name={icon} />
            </span>
            <span className="s-mono-md">{count} câu</span>
          </div>
          <h2 className="s-title-md">{label}</h2>
        </Link>
      ))}
    </div>
  )
  return (
    <div className="s-home">
      <div className="s-history">
        <article className="s-card s-hero">
          <div className="s-line">
            <Bird />
            <div className="s-stack">
              <span className="s-badge s-mono-md">
                Đã học {studied}/{total} câu · Chính xác{' '}
                {percent(answered ? correct / answered : null)}
              </span>
              <h2 className={mobile ? 's-headline-md' : 's-headline-lg'}>
                {current
                  ? mobile
                    ? 'Học tiếp · ' + title
                    : 'Học tiếp'
                  : history.length
                    ? 'Góc học tập'
                    : mobile
                      ? 'Sẵn sàng làm bài đầu tiên'
                      : 'Sẵn sàng bắt đầu'}
              </h2>
              {!mobile && <Meter value={total ? studied / total : 0} />}
            </div>
          </div>
          {mobile && <Meter value={total ? studied / total : 0} />}
          <Link
            className="s-btn s-primary s-title-md"
            to={current ? '/quiz/' + current.sessionId : '/library'}
          >
            <Icon name="play_arrow" />
            {current ? 'Học tiếp' : 'Mở thư viện'}
          </Link>
        </article>
        {!!sessions.length && (
          <section className="s-stack">
            <div className="s-between">
              <h2 className="s-headline-md">Bài đang làm</h2>
              <Link className="text-primary font-bold" to="/quiz">
                {mobile ? 'Tất cả' : 'Xem tất cả'} ({sessions.length})
              </Link>
            </div>
            <div className="s-card rows s-resume">
              {sessions.map((q) => (
                <Link key={q.sessionId} to={'/quiz/' + q.sessionId}>
                  <span className="s-title-md">
                    {decks.find((d) => d.deckId === q.deckId)?.title ?? q.deckId}
                    <small>
                      {q.mode === 'exam' ? 'Thi thử' : 'Luyện tập'} · Câu{' '}
                      {q.questionOrder.indexOf(q.currentQuestionId) + 1}/{q.questionOrder.length} ·
                      Đã trả lời {answerCount(q)} câu{!mobile && ' · ' + time(q.elapsedMs)}
                    </small>
                  </span>
                  <strong>Học tiếp →</strong>
                </Link>
              ))}
            </div>
          </section>
        )}
        {(mobile || layout === 'portrait') && shortcuts}
        <section className="s-stack">
          <div className="s-between">
            <h2 className="s-headline-md">
              {history.length || current ? 'Đề gần đây' : 'Đề đã nhập'}
            </h2>
            <Link className="s-line text-primary font-bold" to="/library">
              Thư viện <Icon name="arrow_forward" size={16} />
            </Link>
          </div>
          <div className="s-decks">
            {items.slice(0, 3).map(({ deck, summary, total, offline }) => (
              <Link className="s-card s-stack" key={deck.deckId} to={'/deck/' + deck.deckId}>
                <div className="s-between s-mono-md">
                  {deck.subject || deck.folder || 'Bộ đề'} {deck.tags.map((t) => '#' + t).join(' ')}
                  <Icon name="arrow_forward" size={18} />
                </div>
                <div>
                  <h3 className="s-title-md">{deck.title}</h3>
                  <p className="s-label-sm">
                    Đã nộp {summary.studied}/{total} câu ·{' '}
                    {summary.accuracy === null
                      ? 'Chưa có điểm'
                      : percent(summary.accuracy) + ' đúng'}
                  </p>
                  {!offline.ready && <small>Thiếu dữ liệu ngoại tuyến</small>}
                </div>
                <Meter value={summary.completion} />
              </Link>
            ))}
          </div>
        </section>
        {!!history.length && (
          <section className="s-stack">
            <h2 className="s-headline-md">Kết quả gần đây</h2>
            <History attempts={history.slice(0, 5)} decks={decks} />
          </section>
        )}
      </div>
      <aside className="s-history">
        {!mobile && layout !== 'portrait' && shortcuts}
        <article className="s-card s-stack">
          <div className="s-between">
            <h2 className="s-title-lg">7 ngày gần nhất</h2>
            <span className="s-badge s-mint">Chuỗi {streak} ngày</span>
          </div>
          <div className="s-week s-label-md">
            {days.map(({ label, total }, i) => (
              <div key={label}>
                {label}
                <b className={i === 6 ? 's-primary' : total ? 's-mint' : ''}>{total}</b>
              </div>
            ))}
          </div>
          {!mobile && (
            <Link to="/statistics" className="text-primary font-bold">
              Xem tiến độ chi tiết
            </Link>
          )}
        </article>
      </aside>
    </div>
  )
}
function Meter({ value }: { value: number }) {
  return (
    <div className="s-meter">
      <span style={{ width: percent(value) }} />
    </div>
  )
}

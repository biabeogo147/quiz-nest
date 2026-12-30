import { useState } from 'react'
import { Link } from 'react-router'
import { useLocal, percent, time } from '@/app/local'
import { History, Pending } from '@/components/Study'
import { StudyFilters } from '@/components/StudyFilters'
import { useStudyDay } from '@/hooks/use-study-day'
import { accuracy, all, statistics, type Scope, type Counts } from '@/core/progress/learning'
import { Input } from '@/components/ui/input'

function score(c: Counts) {
  return accuracy(c) === null ? 'Chưa có dữ liệu' : percent(accuracy(c))
}
function Metrics({ c }: { c: Counts }) {
  return (
    <div className="panel metrics">
      <div>
        Độ chính xác<h3>{score(c)}</h3>
      </div>
      <div>
        Lượt đúng<h3>{c.correct}</h3>
      </div>
      <div>
        Lượt sai<h3>{c.wrong}</h3>
      </div>
      <div>
        Bài đã nộp<h3>{c.attempts}</h3>
      </div>
      <div>
        Thời gian làm bài<h3>{time(c.elapsedMs)}</h3>
      </div>
    </div>
  )
}
function Activity({ rows }: { rows: [string, Counts][] }) {
  const recent = rows.slice(-30)
  const max = Math.max(...recent.map(([, c]) => c.attempts + c.ratings))
  const x = (i: number) => (recent.length === 1 ? 160 : 12 + (i * 296) / (recent.length - 1))
  const points = recent.flatMap(([, c], i) => {
    const v = accuracy(c)
    return v === null ? [] : [{ x: x(i), y: 102 - v * 90 }]
  })
  return (
    <section className="stack panel paper">
      <h2>Hoạt động theo ngày</h2>
      <p>Cột là số bài nộp và lượt tự đánh giá. Đường là tỉ lệ đúng từ 0 đến 100%.</p>
      <svg
        viewBox="0 0 320 112"
        className="trend"
        role="img"
        aria-label="Hoạt động và độ chính xác. Xem số liệu từng ngày bên dưới."
      >
        {[12, 57, 102].map((y) => (
          <path
            key={y}
            d={'M 0 ' + y + ' H 320'}
            stroke="currentColor"
            opacity=".25"
            strokeDasharray="3 3"
          />
        ))}
        {recent.map(([day, c], i) => {
          const height = ((c.attempts + c.ratings) * 90) / max,
            width = Math.min(16, 210 / recent.length)
          return (
            <rect
              key={day}
              x={x(i) - width / 2}
              y={102 - height}
              height={height}
              width={width}
              rx="3"
              fill="var(--accent)"
              stroke="currentColor"
            >
              <title>
                {day} · {c.attempts} bài · {c.ratings} lượt ôn · {score(c)}
              </title>
            </rect>
          )
        })}
        <polyline
          points={points.map((p) => p.x + ',' + p.y).join(' ')}
          stroke="var(--primary)"
          strokeWidth="2.5"
          fill="none"
        />
        {points.map((p) => (
          <circle key={p.x} cx={p.x} cy={p.y} r="3.5" fill="var(--primary)" stroke="var(--card)" />
        ))}
      </svg>
      <div className="row spread">
        <small>{date(recent[0]![0])}</small>
        <small>{recent.length} ngày hoạt động gần nhất</small>
        {recent.length > 1 && <small>{date(recent.at(-1)![0])}</small>}
      </div>
      <details>
        <summary>Số liệu từng ngày</summary>
        {rows.map(([d, c]) => (
          <p key={d}>
            {date(d)} · {c.attempts} bài · {c.ratings} lượt ôn · {score(c)}
          </p>
        ))}
      </details>
    </section>
  )
}
function date(key: string) {
  return key.split('-').reverse().join('/')
}
export default function Statistics() {
  const [scope, filter] = useState<Scope>(all)
  const [from, start] = useState(''),
    [to, end] = useState('')
  const day = useStudyDay()
  const { value, error } = useLocal(async (repo) => {
    const data = await repo.progress.studyData()
    const deleted = (await repo.library.all()).filter((d) => d.deleted)
    const history = (await Promise.all(deleted.map((d) => repo.progress.history(d.deckId))))
      .flat()
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    return { ...data, deleted, history }
  }, day)
  if (!value) return <Pending error={error} />
  const archived = value.history.length > 0 && (
    <details>
      <summary>Lịch sử đề đã xóa · {value.history.length} bài</summary>
      <p>Các bài này được giữ riêng và không tính vào thống kê.</p>
      <History attempts={value.history} decks={value.deleted} />
    </details>
  )
  if (!value.items.length)
    return (
      <section className="panel paper stack">
        <h2>Chưa có bộ đề</h2>
        {archived}
        <Link className="text-link" to="/library">
          Mở thư viện
        </Link>
      </section>
    )
  const report = statistics(value, scope, from, to, new Date().toISOString())
  const { total, daily, subjects, decks, missed, load, attempts } = report
  return (
    <div className="stack">
      <div className="study-filters">
        <StudyFilters data={value} scope={scope} change={filter} />
        <label>
          Từ ngày
          <Input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => start(e.target.value)}
          />
        </label>
        <label>
          Đến ngày
          <Input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => end(e.target.value)}
          />
        </label>
      </div>
      {from && to && from > to ? (
        <p role="alert">Ngày bắt đầu phải trước hoặc trùng ngày kết thúc.</p>
      ) : (
        <>
          <Metrics c={total} />
          {!daily.length && <p>Chưa có hoạt động trong khoảng này.</p>}
          <div className="learning-grid">
            {!!daily.length && <Activity rows={daily} />}
            <section className="panel paper stack">
              <h2>Lịch ôn sắp tới</h2>
              <small>
                Tính từ hôm nay, gồm cả câu quá hạn. Không phụ thuộc khoảng ngày đã chọn.
              </small>
              {load.length ? (
                load.slice(0, 7).map(([d, n]) => (
                  <div key={d}>
                    <div className="row spread">
                      <strong>{d === report.today ? 'Hôm nay' : date(d)}</strong>
                      <span>{n} câu</span>
                    </div>
                    <progress
                      value={n}
                      max={Math.max(...load.map((r) => r[1]))}
                      aria-label={'Số câu cần ôn ngày ' + date(d)}
                    />
                  </div>
                ))
              ) : (
                <p>Chọn mức ghi nhớ khi ôn để tạo lịch.</p>
              )}
              <Link className="text-link" to="/review">
                Mở ôn tập
              </Link>
            </section>
          </div>
          <div className="learning-grid">
            <section className="stack panel paper">
              <h2>Theo môn học</h2>
              {subjects.map(([name, c]) => (
                <div key={name}>
                  <div className="row spread">
                    <strong>{name}</strong>
                    <span>{score(c)}</span>
                  </div>
                  <small>
                    {c.correct} đúng · {c.wrong} sai · {c.attempts} bài
                  </small>
                  {accuracy(c) !== null && (
                    <progress
                      aria-label={'Độ chính xác môn ' + name}
                      value={accuracy(c) ?? 0}
                      max={1}
                    />
                  )}
                </div>
              ))}
            </section>
            <section className="panel paper stack">
              <h2>Câu hay làm sai</h2>
              {missed.length ? (
                missed.map((m) => (
                  <Link
                    key={m.deckId + '/' + m.questionId}
                    className="row spread text-link"
                    to={'/deck/' + m.deckId}
                  >
                    <span>
                      {m.title} · {m.questionId}
                    </span>
                    <strong>{m.wrong} lần sai</strong>
                  </Link>
                ))
              ) : (
                <p>Chưa có câu sai trong khoảng này.</p>
              )}
            </section>
          </div>
          <h2>Tiến độ theo đề</h2>
          <p>
            Số câu đã học tính theo nội dung hiện tại. Độ chính xác tính trên các lượt trả lời đã
            nộp, kể cả bản đề cũ.
          </p>
          {decks.map(({ deck, count, seen, unseen, completion, metrics }) => (
            <section className="panel paper stack" key={deck.deckId}>
              <div className="row spread">
                <Link className="text-link" to={'/deck/' + deck.deckId}>
                  {deck.title}
                </Link>
                <strong>{percent(completion)}</strong>
              </div>
              <progress value={completion} max="1" aria-label={'Tiến độ ' + deck.title} />
              <p>
                {count} câu · {seen} đã học · {unseen} chưa học
              </p>
              <Metrics c={metrics} />
            </section>
          ))}
          <section>
            <h2>Lịch sử làm bài</h2>
            {attempts.length ? (
              <History attempts={attempts} decks={value.items.map((i) => i.deck)} />
            ) : (
              <p>Chưa có kết quả.</p>
            )}
          </section>
          {archived}
        </>
      )}
    </div>
  )
}

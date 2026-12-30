import { Link } from 'react-router'
import { ArrowRight, BookOpen } from 'lucide-react'
import { answered, overview, percent, time } from '@/app/local'
import { Loading } from './States'
import type { Attempt, DeckRow } from '@/data/db/model'
import type { QuizSession } from '@/core/quiz/engine'
import { renderMarkdown } from '@/core/markdown/render'
import type { Assets } from '@/core/markdown/assets'
import { useMemo } from 'react'
export function Pending({ error }: { error?: string }) {
  return error ? <p role="alert">{error}</p> : <Loading />
}
export function Markdown({ md, files }: { md: string; files: Assets }) {
  const html = useMemo(() => renderMarkdown(md, files), [md, files])
  return <div className="markdown" dangerouslySetInnerHTML={{ __html: html }} />
}
export function DeckCards({ items }: { items: Awaited<ReturnType<typeof overview>>['items'] }) {
  return (
    <div className="deck-grid">
      {items.map(({ deck, summary, total, offline }) => (
        <Link className="panel paper deck-link press" key={deck.deckId} to={'/deck/' + deck.deckId}>
          <div className="row">
            <BookOpen size={20} />
            {[deck.folder, deck.subject].filter(Boolean).join(' / ') || 'Bộ đề'}
            <ArrowRight size={18} className="ml-auto" />
          </div>
          <h3>{deck.title}</h3>
          <p>
            Đã nộp đáp án cho {summary.studied}/{total} câu ·{' '}
            {summary.accuracy === null ? 'Chưa có điểm' : percent(summary.accuracy) + ' đúng'}
          </p>
          <progress value={summary.completion} max="1" aria-label="Tiến độ" />
          <small>
            {offline.ready ? 'Đã lưu trên máy' : 'Thiếu dữ liệu ngoại tuyến'}
            {offline.total ? ' · ' + offline.downloaded + '/' + offline.total + ' ảnh' : ''}
          </small>
          {deck.tags.length > 0 && <small>{deck.tags.map((t) => '#' + t).join(' ')}</small>}
        </Link>
      ))}
    </div>
  )
}
export function History({ attempts, decks }: { attempts: Attempt[]; decks: DeckRow[] }) {
  return (
    <div className="panel rows">
      {attempts.map((a) => (
        <Link key={a.attemptId} to={'/result/' + a.attemptId}>
          <span>
            {decks.find((d) => d.deckId === a.deckId)?.title ?? a.deckId}
            <small>
              {new Date(a.submittedAt).toLocaleString('vi-VN')} · {time(a.elapsedMs)}
            </small>
          </span>
          <strong>
            {a.totalEarned}/{a.totalMax} điểm
          </strong>
        </Link>
      ))}
    </div>
  )
}
export function Sessions({ sessions, decks }: { sessions: QuizSession[]; decks: DeckRow[] }) {
  return (
    <div className="panel rows">
      {sessions.map((s) => (
        <Link key={s.sessionId} to={'/quiz/' + s.sessionId}>
          <span>
            {decks.find((d) => d.deckId === s.deckId)?.title ?? s.deckId}
            <small>
              {s.mode === 'exam' ? 'Thi thử' : 'Luyện tập'} · Câu{' '}
              {s.questionOrder.indexOf(s.currentQuestionId) + 1}/{s.questionOrder.length} · Đã trả
              lời {answered(s)} câu · {time(s.elapsedMs)} ·{' '}
              {new Date(s.createdAt).toLocaleString('vi-VN')}
            </small>
          </span>
          <strong>Học tiếp →</strong>
        </Link>
      ))}
    </div>
  )
}

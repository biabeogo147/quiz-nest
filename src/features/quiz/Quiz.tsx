import { overview, useLocal, answered, time } from '@/app/local'
import { Pending } from '@/components/Study'
import { SymbolIcon as Icon } from '@/components/stitch/SymbolIcon'
import { Link } from 'react-router'
export default function Quiz() {
  const { value, error } = useLocal(overview)
  if (!value) return <Pending error={error} />
  return (
    <section className="s-stack">
      <div className="s-between">
        <h2 className="s-headline-md">
          {value.sessions.length ? 'Chọn bài để học tiếp' : 'Chưa có bài đang làm'}
        </h2>
        {!!value.sessions.length && (
          <span className="s-mono-md">{value.sessions.length} phiên</span>
        )}
      </div>
      {value.sessions.length ? (
        <div className="s-sessions">
          {value.sessions.map((s, i) => {
            const length = s.questionOrder.length
            const name = value.decks.find((d) => d.deckId === s.deckId)?.title ?? s.deckId
            return (
              <article key={s.sessionId} className="s-card s-stack">
                <div className="s-between">
                  <span className={'s-badge ' + (s.mode === 'exam' ? 's-gold' : 's-soft')}>
                    {s.mode === 'exam' ? 'Thi thử' : 'Luyện tập'}
                  </span>
                  <span className="s-mono-md">{time(s.elapsedMs)}</span>
                </div>
                <h3 className="s-title-lg">{name}</h3>
                <p className="s-body-md">
                  Đang ở câu {s.questionOrder.indexOf(s.currentQuestionId) + 1}/{length} · Đã trả
                  lời {answered(s)}/{length} câu
                </p>
                <div className="s-wrap justify-between mt-auto">
                  <time className="s-mono-md">
                    {new Date(s.createdAt).toLocaleString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      day: '2-digit',
                      month: '2-digit',
                    })}
                  </time>
                  <Link
                    className={'s-btn ' + (i ? 's-soft' : 's-primary')}
                    aria-label={'Học tiếp ' + name}
                    to={'/quiz/' + s.sessionId}
                  >
                    Học tiếp <Icon name="arrow_forward" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <Link className="text-link" to="/library">
          Mở thư viện
        </Link>
      )}
    </section>
  )
}

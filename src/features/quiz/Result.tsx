import { QuestionWindow } from '@/components/QuestionWindow'
import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router'
import { useLocal, time, register, message, workspace } from '@/app/local'
import { Markdown, Pending } from '@/components/Study'
import { Button } from '@/components/ui/button'
export default function Result() {
  const id = useParams().id!
  const nav = useNavigate()
  const { value, error } = useLocal(async (repo) => {
    const { attempt, revision } = await repo.progress.inspect(id)
    return {
      attempt,
      revision,
      files: await repo.library.files(revision),
      available: (await repo.library.list()).some((d) => d.deckId === attempt.deckId),
    }
  })
  const [busy, wait] = useState(false),
    [problem, fail] = useState('')
  if (!value) return <Pending error={error} />
  const { attempt: a, revision: r, files } = value
  const qs = r.deck.blocks.flatMap((b) => (b.type === 'group' ? b.questions : [b]))
  const empty = a.questionOrder.filter((q) => !a.answers[q]?.length)
  const wrong = a.questionOrder.filter((q) => a.answers[q]?.length && a.grading[q]?.earned === 0)
  return (
    <div className="home-grid result">
      <section className="stack">
        <h2>{r.deck.title}</h2>
        <div className="panel paper bg-accent text-center">
          <img alt="" src="/bird.svg" width={80} className="mx-auto" />
          <h2>
            {a.totalEarned}/{a.totalMax} điểm
          </h2>
          <p>
            {Math.round((a.totalEarned * 1000) / a.totalMax) / 10}% · {time(a.elapsedMs)}
          </p>
        </div>
        <div className="panel metrics">
          <div>
            Đúng<h2>{a.questionOrder.length - empty.length - wrong.length}</h2>
          </div>
          <div>
            Sai<h2>{wrong.length}</h2>
          </div>
          <div>
            Bỏ trống<h2>{empty.length}</h2>
          </div>
        </div>
        {problem && <p role="alert">{problem}</p>}
        {wrong.length > 0 && value.available && (
          <Button
            disabled={busy}
            onClick={async () => {
              wait(true)
              try {
                nav(
                  register(
                    await (
                      await workspace()
                    ).sessions.start(
                      a.deckId,
                      { includedIds: wrong, mode: 'practice' },
                      a.deckRevisionId,
                    ),
                  ),
                )
              } catch (e) {
                fail(message(e))
                wait(false)
              }
            }}
          >
            Làm lại {wrong.length} câu sai
          </Button>
        )}
        <Link className="text-link" to="/library">
          Về thư viện
        </Link>
      </section>
      <section className="stack">
        <h2>Xem lại bài làm</h2>
        <QuestionWindow items={a.questionOrder} size={12}>
          {(qid, i) => {
            const q = qs.find((q) => q.id === qid)!
            const group = r.deck.blocks.find((b) => b.id === q.groupId)
            return (
              <article key={qid} className="panel paper stack">
                <strong>
                  Câu {i + 1} ·{' '}
                  {empty.includes(qid) ? 'Bỏ trống' : wrong.includes(qid) ? 'Sai' : 'Đúng'}
                </strong>
                {group?.type === 'group' && (
                  <details>
                    <summary>Dữ kiện</summary>
                    <Markdown md={group.passageMd} files={files} />
                  </details>
                )}
                <Markdown md={q.promptMd} files={files} />
                {a.optionOrder[qid]!.map((oid, j) => {
                  const o = q.options.find((o) => o.id === oid)!
                  const selected = a.answers[qid]?.includes(oid)
                  return (
                    <div
                      key={oid}
                      className={'choice ' + (o.correct ? 'good' : selected ? 'bad' : '')}
                    >
                      <b>{String.fromCharCode(65 + j)}.</b>
                      <Markdown md={o.bodyMd} files={files} />
                      <small>
                        {[selected ? 'Bạn chọn' : '', o.correct ? 'Đáp án đúng' : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </small>
                    </div>
                  )
                })}
                {q.explanationMd && (
                  <div>
                    <strong>Giải thích</strong>
                    <Markdown md={q.explanationMd} files={files} />
                  </div>
                )}
              </article>
            )
          }}
        </QuestionWindow>
      </section>
    </div>
  )
}

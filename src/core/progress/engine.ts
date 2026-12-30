type Key = { deckId: string; questionId: string; contentHash: string }
export type Progress = Key & {
  attemptedCount: number
  answeredCount: number
  correctCount: number
  wrongCount: number
  lastAttemptId: string
  lastAnsweredAt?: string
  lastReviewedAt: string
  lastResult: 'correct' | 'wrong' | 'blank'
}
export type Review = Key & {
  algorithmVersion: 1
  rating: 'correct' | 'incorrect'
  streak: number
  intervalDays: number
  dueAt: string
  lastReviewEventId: string
  lastReviewedAt: string
}
type History = {
  deckId: string
  attemptId: string
  submittedAt: string
  answers: Record<string, string[]>
  grading: Record<string, { contentHash: string; earned: number; max: number }>
}
export function projectHistory(history: History[]): Progress[] {
  const result = new Map<string, Progress>()
  const attempts = [...new Map(history.map((a) => [a.attemptId, a])).values()]
  attempts.sort(
    (a, b) => a.submittedAt.localeCompare(b.submittedAt) || a.attemptId.localeCompare(b.attemptId),
  )
  for (const a of attempts) {
    for (const [questionId, g] of Object.entries(a.grading)) {
      const key = JSON.stringify([a.deckId, questionId, g.contentHash])
      const old = result.get(key)
      const answered = Boolean(a.answers[questionId]?.length)
      const correct = answered && g.earned === g.max
      result.set(key, {
        deckId: a.deckId,
        questionId,
        contentHash: g.contentHash,
        attemptedCount: (old?.attemptedCount ?? 0) + 1,
        answeredCount: (old?.answeredCount ?? 0) + Number(answered),
        correctCount: (old?.correctCount ?? 0) + Number(correct),
        wrongCount: (old?.wrongCount ?? 0) + Number(answered && !correct),
        lastAttemptId: a.attemptId,
        lastAnsweredAt: answered ? a.submittedAt : old?.lastAnsweredAt,
        lastReviewedAt: a.submittedAt,
        lastResult: !answered ? 'blank' : correct ? 'correct' : 'wrong',
      })
    }
  }
  return [...result.values()]
}
export function rate(
  key: Key,
  previous: Review | undefined,
  correct: boolean,
  reviewedAt: string,
  eventId: string,
): Review {
  const streak = correct ? (previous?.streak ?? 0) + 1 : 0
  const intervalDays =
    streak < 2 ? 1 : streak === 2 ? 3 : Math.min(180, (previous?.intervalDays ?? 1) * 2)
  const at = Math.max(Date.parse(reviewedAt), previous ? Date.parse(previous.lastReviewedAt) : 0)
  return {
    ...key,
    algorithmVersion: 1,
    rating: correct ? 'correct' : 'incorrect',
    streak,
    intervalDays,
    lastReviewedAt: new Date(at).toISOString(),
    dueAt: new Date(at + intervalDays * 86400000).toISOString(),
    lastReviewEventId: eventId,
  }
}
export function summarize(hashes: Record<string, string>, progress: Progress[], reviews: Review[]) {
  const current = (row: Key) => hashes[row.questionId] === row.contentHash
  const rows = progress.filter(current)
  const answered = rows.reduce((n, r) => n + r.answeredCount, 0)
  const correct = rows.reduce((n, r) => n + r.correctCount, 0)
  const seen = new Set(rows.filter((r) => r.answeredCount).map((r) => r.questionId))
  const ids = Object.keys(hashes)
  const lastReviewed = [...rows, ...reviews.filter(current)]
    .map((r) => r.lastReviewedAt)
    .sort()
    .at(-1)
  return {
    studied: seen.size,
    answered,
    correct,
    wrong: answered - correct,
    accuracy: answered ? correct / answered : null,
    lastReviewed,
    unseen: ids.filter((id) => !seen.has(id)),
    needsReview: ids.filter(
      (id) =>
        !seen.has(id) &&
        !reviews.some((r) => r.questionId === id && current(r)) &&
        [...progress, ...reviews].some((r) => r.questionId === id && !current(r)),
    ),
    wrongQuestions: rows.filter((r) => r.lastResult === 'wrong').map((r) => r.questionId),
    completion: ids.length ? seen.size / ids.length : 0,
    questions: rows,
  }
}

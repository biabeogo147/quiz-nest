import { projectHistory, type Review } from './engine'
import type { Attempt, DeckRow } from '@/data/db/model'

export type Course = {
  deck: Pick<DeckRow, 'deckId' | 'title' | 'subject' | 'tags' | 'activeRevisionId' | 'deleted'>
  questions: {
    questionId: string
    hash: string
    tags: string[]
    marked: boolean
    review?: Review
  }[]
  attempts: Attempt[]
}
type Rating = { eventId: string; deckId: string; at: string }
export type StudyData = { items: Course[]; ratings: Rating[] }
export type Scope = { deck: string; subject: string; tag?: string }
export const all = { deck: '', subject: '' }
export const modes = {
  due: 'Đến hạn hôm nay',
  wrong: 'Câu sai',
  marked: 'Đã đánh dấu',
  unseen: 'Chưa học',
  low: 'Tỉ lệ đúng thấp',
  all: 'Tất cả câu hỏi',
}
export type Mode = keyof typeof modes

export function calendar(zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: zone,
  })
  return (iso: string) => formatter.format(new Date(iso))
}
export function scopeItems(items: Course[], scope: Scope) {
  return items.filter(
    ({ deck: d }) =>
      !d.deleted &&
      (!scope.deck || scope.deck === d.deckId) &&
      (!scope.subject || scope.subject === subject(d)),
  )
}
export const subject = (d: Course['deck']) => d.subject || 'Chưa phân môn'
export function queues(data: StudyData, scope: Scope, now: string, zone?: string) {
  const day = calendar(zone),
    today = day(now)
  const entries = scopeItems(data.items, scope).map(({ deck, questions, attempts }) => {
    const byContent = new Map(
      projectHistory(attempts)
        .filter((p) => p.deckId === deck.deckId)
        .map((p) => [JSON.stringify([p.questionId, p.contentHash]), p]),
    )
    return questions
      .filter((q) => !scope.tag || deck.tags.includes(scope.tag) || q.tags.includes(scope.tag))
      .map((q) => {
        const current = byContent.get(JSON.stringify([q.questionId, q.hash]))
        const accuracy = current?.answeredCount
          ? current.correctCount / current.answeredCount
          : null
        const due = q.review?.contentHash === q.hash ? day(q.review.dueAt) : undefined
        return {
          deck,
          questionId: q.questionId,
          hash: q.hash,
          accuracy,
          due,
          marked: q.marked,
          wrong: current?.lastResult === 'wrong',
        }
      })
  })
  // Interleave decks without losing the source revision of any question.
  const list: (typeof entries)[number][number][] = []
  for (let i = 0; entries.some((group) => i < group.length); i++) {
    for (const group of entries) {
      const item = group[i]
      if (item) list.push(item)
    }
  }
  return {
    all: list,
    wrong: list.filter((q) => q.wrong),
    marked: list.filter((q) => q.marked),
    unseen: list.filter((q) => q.accuracy === null),
    low: list.filter((q) => q.accuracy !== null && q.accuracy < 0.7),
    due: list.filter((q) => q.due && q.due <= today).sort((a, b) => a.due!.localeCompare(b.due!)),
  }
}
export type Card = ReturnType<typeof queues>['all'][number]

function counts() {
  return { correct: 0, wrong: 0, attempts: 0, elapsedMs: 0, ratings: 0 }
}
export type Counts = ReturnType<typeof counts>
export function accuracy(c: Counts) {
  return c.correct + c.wrong ? c.correct / (c.correct + c.wrong) : null
}
function get(map: Map<string, Counts>, name: string) {
  const row = map.get(name) ?? counts()
  map.set(name, row)
  return row
}
export function statistics(
  data: StudyData,
  scope: Scope,
  from: string,
  to: string,
  now: string,
  zone?: string,
) {
  const day = calendar(zone),
    today = day(now)
  const within = (key: string) => (!from || key >= from) && (!to || key <= to)
  const daily = new Map<string, Counts>(),
    subjects = new Map<string, Counts>()
  const load = new Map<string, number>()
  const missed: { deckId: string; title: string; questionId: string; wrong: number }[] = []
  const items = scopeItems(data.items, scope)
  const ids = new Set(items.map((i) => i.deck.deckId))
  const total = counts()
  const attempts: Attempt[] = []
  const used = new Set<string>()
  const decks = items.map(({ deck, questions, attempts: history }) => {
    const rows = history.filter((a) => {
      if (a.deckId !== deck.deckId || used.has(a.attemptId) || !within(day(a.submittedAt)))
        return false
      used.add(a.attemptId)
      return true
    })
    const metrics = counts()
    const summary = get(subjects, subject(deck))
    for (const a of rows) {
      attempts.push(a)
      const targets = [get(daily, day(a.submittedAt)), summary, metrics, total]
      for (const c of targets) {
        c.attempts++
        c.elapsedMs += a.elapsedMs
      }
      for (const [id, g] of Object.entries(a.grading)) {
        if (!a.answers[id]?.length) continue
        for (const c of targets)
          if (g.earned === g.max) c.correct++
          else c.wrong++
      }
    }
    const current = new Map(questions.map((q) => [q.questionId, q.hash]))
    let seen = 0
    for (const p of projectHistory(rows)) {
      if (current.get(p.questionId) !== p.contentHash) continue
      if (p.answeredCount) seen++
      if (p.wrongCount)
        missed.push({
          deckId: deck.deckId,
          title: deck.title,
          questionId: p.questionId,
          wrong: p.wrongCount,
        })
    }
    for (const q of questions) {
      if (!q.review || q.review.contentHash !== q.hash) continue
      const due = day(q.review.dueAt)
      const bucket = due < today ? today : due
      load.set(bucket, (load.get(bucket) ?? 0) + 1)
    }
    const count = questions.length
    return {
      deck,
      metrics,
      seen,
      count,
      unseen: count - seen,
      completion: count ? seen / count : 0,
    }
  })
  for (const r of new Map(data.ratings.map((r) => [r.eventId, r])).values()) {
    const date = day(r.at)
    if (ids.has(r.deckId) && within(date)) {
      get(daily, date).ratings++
      total.ratings++
    }
  }
  return {
    decks,
    total,
    daily: [...daily].sort(([a], [b]) => a.localeCompare(b)),
    subjects: [...subjects],
    load: [...load].sort(([a], [b]) => a.localeCompare(b)),
    today,
    missed: missed
      .sort((a, b) => b.wrong - a.wrong || a.questionId.localeCompare(b.questionId))
      .slice(0, 10),
    attempts: attempts.sort(
      (a, b) =>
        b.submittedAt.localeCompare(a.submittedAt) || a.attemptId.localeCompare(b.attemptId),
    ),
  }
}

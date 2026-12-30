import { z } from 'zod'
import { QuizEngine, type QuizSession } from '@/core/quiz/engine'
import type { EventRow, Revision, Attempt } from '@/data/db/model'
import { attemptFor } from '@/data/repositories/sessions'
import { canonical, required } from '@/data/repositories/store'
import { ensure, compare, heads, checkpoint } from './protocol'

type Branch = { state: QuizSession; writes: Map<string, string[]> }
export function replaySession(events: EventRow[], revision: Revision) {
  const engine = new QuizEngine(revision.deck, revision.deckRevisionId)
  const byId = new Map(events.map((e) => [e.eventId, e]))
  const branches = new Map<string, Branch>(),
    attempts: Attempt[] = []
  const branch = (id: string) => required(branches.get(id))
  function merge(ids: string[]) {
    const tips = ids.map((id) => required(byId.get(id))).sort(compare)
    const main =
      tips.find((e) => branch(e.eventId).state.status === 'submitted') ?? required(tips.at(-1))
    const base = branch(main.eventId)
    if (ids.length === 1) return { ...base, conflict: false, main }
    if (tips.some((e) => branch(e.eventId).state.status === 'submitted'))
      return { ...base, conflict: true, main }
    const state = {
      ...base.state,
      answers: { ...base.state.answers },
      checked: { ...base.state.checked },
    }
    const writes = new Map<string, string[]>()
    let conflict = false
    for (const id of state.questionOrder) {
      const sources = [...new Set(ids.flatMap((t) => branch(t).writes.get(id) ?? []))]
      if (!sources.length) continue
      const visited = new Set<string>(),
        stack = sources.flatMap((s) => required(byId.get(s)).parents)
      while (stack.length) {
        const p = stack.pop()!
        if (visited.has(p)) continue
        visited.add(p)
        stack.push(...required(byId.get(p)).parents)
      }
      const latest = sources.filter((s) => !visited.has(s))
      writes.set(id, latest)
      const values = latest.map((s) => branch(s).state.answers[id] ?? [])
      if (new Set(values.map((v) => canonical([...v].sort()))).size > 1) conflict = true
      state.answers[id] = required(values[0])
      state.checked[id] = ids.some((s) => {
        const q = branch(s).state
        return q.checked?.[id] && canonical(q.answers[id]) === canonical(values[0])
      })
    }
    state.elapsedMs = Math.max(...ids.map((id) => branch(id).state.elapsedMs))
    return { state, writes, conflict, main }
  }
  for (const e of events.sort(compare)) {
    ensure(e.requires[0] === revision.publishedBy)
    if (e.op === 'start') {
      ensure(!branches.size && !e.parents.length)
      const { forkFromEventId, ...data } = e.payload
      const state = engine.restore(data)
      ensure(state.sessionId === e.entityId[0] && state.status !== 'submitted')
      if (forkFromEventId) ensure(e.requires[1] === forkFromEventId)
      else ensure(!state.elapsedMs && !Object.keys(state.answers).length)
      branches.set(e.eventId, { state, writes: new Map() })
      continue
    }
    if (e.op === 'resolve') {
      const chosen = branch(z.uuid().parse(e.payload.chosenHeadId))
      ensure(
        chosen.state.status === 'submitted' ||
          !e.parents.some((p) => branch(p).state.status === 'submitted'),
      )
      branches.set(e.eventId, {
        state: chosen.state,
        writes: new Map(chosen.state.questionOrder.map((q) => [q, [e.eventId]])),
      })
      continue
    }
    ensure(e.op === 'checkpoint' || e.op === 'submit')
    const prior = merge(e.parents)
    ensure(!prior.conflict && prior.state.status !== 'submitted')
    const p = checkpoint.parse(e.payload)
    ensure(
      (e.op === 'submit') === (p.status === 'submitted') &&
        (p.attempt !== undefined) === (e.op === 'submit'),
    )
    const state = engine.restore({
      ...prior.state,
      answers: { ...prior.state.answers, ...p.answers },
      checked: p.checked,
      currentQuestionId: p.currentQuestionId,
      status: p.status,
      elapsedMs: prior.state.elapsedMs + p.elapsedDeltaMs,
    })
    ensure(!state.limitMs || state.elapsedMs <= state.limitMs)
    const writes = new Map(prior.writes)
    for (const q of Object.keys(p.answers)) writes.set(q, [e.eventId])
    branches.set(e.eventId, { state, writes })
    if (e.op === 'submit') {
      const attempt = attemptFor(engine, state, revision, e.eventId, e.occurredAt)
      ensure(canonical(attempt) === canonical(p.attempt))
      attempts.push(attempt)
    }
  }
  const tips = heads(events)
  const result = merge(tips.map((e) => e.eventId))
  return { ...result, attempts, branch, tips }
}

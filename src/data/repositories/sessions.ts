import { QuizEngine, type QuizSession } from '@/core/quiz/engine'
import type { Attempt, Session, Revision, EventRow } from '../db/model'
import { Store, required } from './store'
import { LibraryRepository } from './library'
import { ProgressRepository } from './progress'

type Config = Parameters<QuizEngine['create']>[0]
type Action =
  | { kind: 'select'; ids: string[] }
  | { kind: 'toggle'; id: string }
  | { kind: 'go'; id: string }
  | { kind: 'move'; step: 1 | -1 }
  | { kind: 'bookmark'; present: boolean }
  | { kind: 'pause' | 'tick' | 'submit' | 'check' }
export type Clock = { now: () => number; wall: () => number }
const CHECKPOINT_MS = 5000
const LEASE_MS = 15000
const realClock: Clock = { now: () => performance.now(), wall: () => Date.now() }

function snapshot(row: Session): QuizSession {
  const { headEventIds, ...session } = row
  if (headEventIds.length !== 1) throw new Error('Phiên có nhiều bản cần giải quyết.')
  return session
}

export function attemptFor(
  engine: QuizEngine,
  session: QuizSession,
  revision: Revision,
  eventId: string,
  submittedAt: string,
): Attempt {
  const { grading, totalEarned, totalMax } = engine.score(session)
  const { sessionId, deckId, deckRevisionId, questionOrder, optionOrder, elapsedMs } = session
  const answers = Object.fromEntries(grading.map((q) => [q.questionId, q.selectedOptionIds]))
  return {
    schemaVersion: 1,
    attemptId: eventId,
    submittedEventId: eventId,
    submittedAt,
    sessionId,
    deckId,
    deckRevisionId,
    questionOrder,
    optionOrder,
    elapsedMs,
    totalEarned,
    totalMax,
    answers,
    grading: Object.fromEntries(
      grading.map(({ questionId, correctOptionIds, earned, max }) => [
        questionId,
        {
          correctOptionIds,
          earned,
          max,
          contentHash: required(revision.contentHashes[questionId]),
        },
      ]),
    ),
  }
}

export class SessionRepository {
  constructor(
    private readonly store: Store,
    private readonly library: LibraryRepository,
    private readonly progress: ProgressRepository,
    private readonly clock: Clock = realClock,
    private readonly onError: (error: unknown) => void = () =>
      console.error('Không thể lưu phiên làm bài trên máy.'),
  ) {}
  async get(id: string) {
    const row = required(await this.store.db.sessions.get(id))
    const revision = await this.library.revision(row.deckId, row.deckRevisionId)
    const engine = new QuizEngine(revision.deck, row.deckRevisionId)
    return engine.restore(snapshot(row))
  }
  async resultId(id: string) {
    const db = this.store.db
    let head = (await db.sessions.get(id))?.headEventIds[0]
    while (head) {
      const e = await db.syncEvents.get(head)
      if (e?.op === 'submit') return head
      if (e?.op !== 'resolve' || typeof e.payload.chosenHeadId !== 'string') break
      head = e.payload.chosenHeadId
    }
    return (await this.store.db.attempts.where({ sessionId: id }).first())?.attemptId
  }
  active() {
    return this.store.db.sessions.where('status').anyOf('paused', 'active').toArray()
  }
  private claim(sessionId: string, token: string) {
    return this.store.db.leases.put({
      schemaVersion: 1,
      sessionId,
      token,
      expiresAt: this.clock.wall() + LEASE_MS,
    })
  }
  async start(deckId: string, config: Config = {}, revisionId?: string) {
    const token = crypto.randomUUID()
    const session = await this.store.write(async () => {
      const db = this.store.db
      const rev = await this.library.revision(deckId, revisionId)
      if (required(await db.decks.get(deckId)).deleted) throw new Error('Đề đã bị xóa.')
      const settings = await db.userSettings.get('study')
      const engine = new QuizEngine(rev.deck, rev.deckRevisionId)
      const state = engine.create({ ...settings, ...config })
      const event = await this.store.append({
        entityKind: 'session',
        entityId: [state.sessionId],
        op: 'start',
        payload: { ...state },
        requires: [rev.publishedBy],
      })
      await db.sessions.add({ ...state, headEventIds: [event.eventId] })
      await this.claim(state.sessionId, token)
      return state
    })
    return this.handle(session.sessionId, token)
  }
  async resume(id: string, takeOver = false) {
    const token = crypto.randomUUID()
    await this.store.write(async () => {
      const db = this.store.db
      const lease = await db.leases.get(id)
      if (lease && lease.expiresAt > this.clock.wall() && !takeOver)
        throw new Error('Tab khác đang giữ đồng hồ.')
      const state = await this.get(id)
      if (state.status === 'submitted') throw new Error('Bài đã nộp.')
      const rev = await this.library.revision(state.deckId, state.deckRevisionId)
      const updated = { ...state, status: 'active' as const }
      await this.checkpoint(updated, rev, 0, {}, undefined)
      await this.claim(id, token)
    })
    return this.handle(id, token)
  }
  private handle(id: string, token: string) {
    const db = this.store.db
    const onClose = () => handle.dispose()
    const handle: ActiveSession = new ActiveSession(
      id,
      this.clock,
      (action, delta) => this.commit(id, token, action, delta),
      this.onError,
      () => db.on('close').unsubscribe(onClose),
    )
    db.on('close', onClose)
    return handle
  }
  private async checkpoint(
    state: QuizSession,
    rev: Revision,
    delta: number,
    answers: QuizSession['answers'],
    attempt: Attempt | undefined,
    evaluation?: { questionId: string; selected: string[]; correct: boolean },
  ) {
    const db = this.store.db
    const event = await this.store.append({
      entityKind: 'session',
      entityId: [state.sessionId],
      op: attempt ? 'submit' : 'checkpoint',
      ...(attempt ? { eventId: attempt.attemptId, occurredAt: attempt.submittedAt } : {}),
      requires: [rev.publishedBy],
      payload: {
        answers,
        currentQuestionId: state.currentQuestionId,
        status: state.status,
        elapsedDeltaMs: delta,
        ...(state.checked ? { checked: state.checked } : {}),
        ...(evaluation ? { evaluation } : {}),
        ...(attempt ? { attempt } : {}),
      },
    })
    await db.sessions.put({ ...state, headEventIds: [event.eventId] })
    for (const [questionId, selectedOptionIds] of Object.entries(answers)) {
      await db.sessionAnswers.put({
        schemaVersion: 1,
        sessionId: state.sessionId,
        questionId,
        selectedOptionIds,
        updatedAt: event.occurredAt,
        sourceEventId: event.eventId,
      })
    }
  }
  async applyBookmark(event: EventRow) {
    const [deckId, questionId] = event.entityId
    await this.store.db.bookmarks.put({
      schemaVersion: 1,
      deckId: required(deckId),
      questionId: required(questionId),
      present: event.op === 'set',
      headEventIds: [event.eventId],
      changedAt: event.occurredAt,
    })
  }
  bookmarks(deckId: string) {
    return this.store.db.bookmarks
      .where({ deckId })
      .filter((b) => b.present)
      .toArray()
  }
  private commit(id: string, token: string, action: Action, delta: number) {
    return this.store.write(async () => {
      const db = this.store.db
      const row = required(await db.sessions.get(id))
      if (row.status === 'submitted' && action.kind === 'submit') {
        return {
          session: snapshot(row),
          attempt: required(await db.attempts.get(required(await this.resultId(id)))),
        }
      }
      const lease = await db.leases.get(id)
      if (
        !lease ||
        lease.token !== token ||
        lease.expiresAt <= this.clock.wall() ||
        row.status !== 'active'
      )
        throw new Error('Phiên đã dừng hoặc được tiếp quản. Mở lại để tiếp tục.')
      const rev = await this.library.revision(row.deckId, row.deckRevisionId)
      const engine = new QuizEngine(rev.deck, row.deckRevisionId)
      let session = engine.restore(snapshot(row))
      const { currentQuestionId: qid, deckId } = session
      if (session.limitMs) {
        const left = Math.max(0, session.limitMs - session.elapsedMs)
        delta = Math.min(left, delta)
        if (delta === left) action = { kind: 'submit' }
      }
      let evaluation
      switch (action.kind) {
        case 'check': {
          if (session.mode !== 'practice' || !session.answers[qid]?.length)
            throw new Error('Chưa thể kiểm tra.')
          if (session.checked?.[qid]) return { session, attempt: undefined }
          const grade = required(engine.score(session).grading.find((q) => q.questionId === qid))
          evaluation = {
            questionId: qid,
            selected: grade.selectedOptionIds,
            correct: grade.correct,
          }
          session = { ...session, checked: { ...session.checked, [qid]: true } }
          break
        }
        case 'go':
          session = engine.goTo(session, action.id)
          break
        case 'move':
          session = engine.move(session, action.step)
          break
        case 'toggle':
          session = engine.toggle(session, action.id)
          break
        case 'select':
          session = engine.select(session, action.ids)
          break
        case 'bookmark': {
          const time = new Date().toISOString()
          const event = await this.store.append({
            entityKind: 'bookmark',
            entityId: [deckId, qid],
            op: action.present ? 'set' : 'delete',
            occurredAt: time,
            payload: action.present ? { present: true } : { deletedAt: time },
            requires: [rev.publishedBy],
          })
          await this.applyBookmark(event)
          break
        }
      }
      const elapsedMs = session.elapsedMs + delta
      if (!Number.isSafeInteger(elapsedMs) || delta < 0) throw new Error('Thời gian không hợp lệ.')
      session = {
        ...session,
        elapsedMs,
        status:
          action.kind === 'pause' ? 'paused' : action.kind === 'submit' ? 'submitted' : 'active',
      }
      const attempt =
        action.kind === 'submit'
          ? attemptFor(engine, session, rev, crypto.randomUUID(), new Date().toISOString())
          : undefined
      const changed =
        action.kind === 'select' || action.kind === 'toggle'
          ? { [qid]: required(session.answers[qid]) }
          : {}
      await this.checkpoint(session, rev, delta, changed, attempt, evaluation)
      if (attempt) {
        await db.attempts.add(attempt)
        await this.progress.rebuild(deckId)
      }
      if (session.status === 'active') await this.claim(id, token)
      else await db.leases.delete(id)
      return { session, attempt }
    })
  }
}

type Commit = (
  action: Action,
  delta: number,
) => Promise<{ session: QuizSession; attempt: Attempt | undefined }>
export class ActiveSession {
  private last: number
  private queue: Promise<void> = Promise.resolve()
  private stopped = false
  private failure?: unknown
  private timer?: ReturnType<typeof setInterval>
  private readonly hide = () => {
    if (!this.stopped) this.pause().catch(this.onError)
  }
  private readonly visibility = () => {
    if (document.hidden) this.hide()
  }
  constructor(
    readonly sessionId: string,
    private readonly clock: Clock,
    private readonly commit: Commit,
    private readonly onError: (error: unknown) => void,
    private readonly onDispose: () => void,
  ) {
    this.last = Math.floor(clock.now())
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.visibility)
      window.addEventListener('pagehide', this.hide)
      document.addEventListener('freeze', this.hide)
      this.timer = setInterval(() => {
        if (document.hidden) this.hide()
        else this.checkpoint().catch(this.onError)
      }, CHECKPOINT_MS)
      this.visibility()
    }
  }
  dispose() {
    if (this.stopped) return
    this.stopped = true
    this.onDispose()
    clearInterval(this.timer)
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.visibility)
      window.removeEventListener('pagehide', this.hide)
      document.removeEventListener('freeze', this.hide)
    }
  }
  private dispatch(action: Action) {
    if (this.stopped && action.kind !== 'submit')
      return Promise.reject(new Error('Cần mở lại phiên.'))
    const at = Math.floor(this.clock.now())
    if (action.kind === 'submit' || action.kind === 'pause') this.dispose()
    const pending = this.queue.then(async () => {
      const result = await this.commit(action, at - this.last)
      if (result.attempt) this.dispose()
      this.last = at
      return result
    })
    this.queue = pending.then(
      () => {},
      (error: unknown) => {
        this.failure = error
        this.dispose()
      },
    )
    return pending
  }
  async saved() {
    await this.queue
    if (this.failure) throw this.failure
  }
  get inactive() {
    return this.stopped
  }
  async check() {
    return (await this.dispatch({ kind: 'check' })).session
  }
  async select(ids: string[]) {
    return (await this.dispatch({ kind: 'select', ids: [...ids] })).session
  }
  async toggle(id: string) {
    return (await this.dispatch({ kind: 'toggle', id })).session
  }
  async goTo(id: string) {
    return (await this.dispatch({ kind: 'go', id })).session
  }
  async move(step: 1 | -1) {
    return (await this.dispatch({ kind: 'move', step })).session
  }
  async bookmark(present: boolean) {
    return (await this.dispatch({ kind: 'bookmark', present })).session
  }
  async checkpoint() {
    return (await this.dispatch({ kind: 'tick' })).session
  }
  async pause() {
    return (await this.dispatch({ kind: 'pause' })).session
  }
  async submit() {
    return required((await this.dispatch({ kind: 'submit' })).attempt)
  }
}

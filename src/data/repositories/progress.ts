import { heads, compare } from '@/core/sync/protocol'
import { projectHistory, rate, summarize } from '@/core/progress/engine'
import { required, Store } from './store'
import type { EventRow, ReviewState } from '../db/model'
import { LibraryRepository } from './library'

export class ProgressRepository {
  constructor(
    private readonly store: Store,
    private readonly library: LibraryRepository,
  ) {}
  async history(deckId: string) {
    const db = this.store.db
    return db.transaction('r', db.attempts, db.attemptVisibility, async () => {
      const deleted = new Set(
        (await db.attemptVisibility.where({ deckId }).toArray())
          .filter((r) => r.deleted)
          .map((r) => r.attemptId),
      )
      return (await db.attempts.where({ deckId }).toArray()).filter(
        (a) => !deleted.has(a.attemptId),
      )
    })
  }
  async inspect(attemptId: string) {
    const attempt = required(await this.store.db.attempts.get(attemptId))
    return {
      attempt,
      revision: await this.library.revision(attempt.deckId, attempt.deckRevisionId),
    }
  }
  setDeleted(attemptId: string, deleted: boolean) {
    return this.store.write(async () => {
      const db = this.store.db
      const attempt = required(await db.attempts.get(attemptId))
      if (((await db.attemptVisibility.get(attemptId))?.deleted ?? false) === deleted) return
      const head = await db.heads.get(['attempt', [attemptId]])
      await this.store.append({
        entityKind: 'attempt',
        entityId: [attemptId],
        op: deleted ? 'delete' : 'restore',
        requires: [attempt.submittedEventId],
        payload: deleted
          ? { deletedAt: new Date().toISOString() }
          : {
              tombstone: (await db.syncEvents.bulkGet(head?.headEventIds ?? [])).find(
                (e) => e?.op === 'delete',
              )?.eventId,
              submittedEventId: attemptId,
            },
      })
      await this.rebuild(attempt.deckId)
    })
  }
  async summary(deckId: string) {
    const db = this.store.db
    return db.transaction(
      'r',
      db.decks,
      db.deckRevisions,
      db.questionProgress,
      db.reviewStates,
      async () => {
        const rev = await this.library.revision(deckId)
        return summarize(
          rev.contentHashes,
          await db.questionProgress.where({ deckId }).toArray(),
          await db.reviewStates.where({ deckId }).toArray(),
        )
      },
    )
  }
  async studyData() {
    const db = this.store.db
    return db.transaction('r', db.tables, async () => {
      const decks = await this.library.list()
      const items = await Promise.all(
        decks.map(async (deck) => {
          const rev = await this.library.revision(deck.deckId)
          const marks = await db.bookmarks
            .where({ deckId: deck.deckId })
            .filter((b) => b.present)
            .toArray()
          const states = await db.reviewStates.where({ deckId: deck.deckId }).toArray()
          const reviews = new Map(
            states
              .filter((r) => rev.contentHashes[r.questionId] === r.contentHash)
              .map((r) => [r.questionId, r]),
          )
          const marked = new Set(marks.map((m) => m.questionId))
          const questions = rev.deck.blocks
            .flatMap((b) => (b.type === 'group' ? b.questions : [b]))
            .map((q) => ({
              questionId: q.id,
              hash: required(rev.contentHashes[q.id]),
              tags: q.tags,
              marked: marked.has(q.id),
              review: reviews.get(q.id),
            }))
          return { deck, questions, attempts: await this.history(deck.deckId) }
        }),
      )
      const ratings = (await db.syncEvents.where({ entityKind: 'review' }).toArray()).map((e) => ({
        eventId: e.eventId,
        deckId: required(e.entityId[0]),
        at: e.occurredAt,
      }))
      return { items, ratings }
    })
  }
  async applyRate(event: EventRow) {
    if (event.payload.algorithmVersion !== undefined && event.payload.algorithmVersion !== 1)
      throw new Error('Phiên bản lịch ôn chưa được hỗ trợ.')
    const deckId = required(event.entityId[0]),
      questionId = required(event.entityId[1]),
      contentHash = required(event.entityId[2])
    const db = this.store.db
    const previous = await db.reviewStates.get([deckId, questionId, contentHash])
    const state: ReviewState = {
      schemaVersion: 1,
      ...rate(
        { deckId, questionId, contentHash },
        previous,
        event.payload.grade === 'correct',
        event.occurredAt,
        event.eventId,
      ),
      headEventIds: [event.eventId],
    }
    await db.reviewStates.put(state)
    return state
  }
  rate(deckId: string, questionId: string, correct: boolean, expectedHash?: string) {
    return this.store.write(async () => {
      const rev = await this.library.revision(deckId)
      if (
        required(await this.store.db.decks.get(deckId)).deleted ||
        (expectedHash !== undefined && rev.contentHashes[questionId] !== expectedHash)
      )
        throw new Error('Câu hỏi đã thay đổi hoặc bị xóa. Hãy chọn lại danh sách ôn.')
      const reviewedAt = new Date().toISOString()
      const event = await this.store.append({
        entityKind: 'review',
        entityId: [deckId, questionId, required(rev.contentHashes[questionId])],
        op: 'rate',
        payload: { algorithmVersion: 1, grade: correct ? 'correct' : 'incorrect', reviewedAt },
        occurredAt: reviewedAt,
        requires: [rev.publishedBy],
      })
      return this.applyRate(event)
    })
  }
  rebuild(deckId: string) {
    return this.store.write(async () => {
      const db = this.store.db
      const attempts = await db.attempts.where({ deckId }).toArray()
      const ids = new Set(attempts.map((a) => a.attemptId))
      const changes = await db.syncEvents
        .where({ entityKind: 'attempt' })
        .filter((e) => ids.has(e.entityId[0] ?? ''))
        .sortBy('revision')
      const visibility = new Map<string, boolean>()
      for (const event of heads(changes)) {
        const id = required(event.entityId[0])
        visibility.set(id, visibility.get(id) === true || event.op === 'delete')
      }
      await db.attemptVisibility.where({ deckId }).delete()
      await db.attemptVisibility.bulkPut(
        [...visibility].map(([attemptId, deleted]) => ({
          schemaVersion: 1 as const,
          deckId,
          attemptId,
          deleted,
        })),
      )
      const rows = projectHistory(attempts.filter((a) => !visibility.get(a.attemptId)))
      await db.questionProgress.where({ deckId }).delete()
      await db.questionProgress.bulkAdd(rows.map((row) => ({ ...row, schemaVersion: 1 as const })))
      const events = await db.syncEvents
        .where({ entityKind: 'review' })
        .filter((e) => e.entityId[0] === deckId)
        .sortBy('revision')
      await db.reviewStates.where({ deckId }).delete()
      for (const event of events.sort(compare)) await this.applyRate(event)
    })
  }
}

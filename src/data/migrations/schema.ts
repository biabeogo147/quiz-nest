import type { Transaction } from 'dexie'
import type { Outbox, EventRow } from '../db/model'
export const v1 = {
  decks: 'deckId,title,*tags',
  deckRevisions: '[deckId+deckRevisionId],deckId,markdownHash',
  questions: '[deckId+deckRevisionId+questionId],[deckId+deckRevisionId],contentHash',
  questionGroups: '[deckId+deckRevisionId+groupId],[deckId+deckRevisionId]',
  answerOptions: '[deckId+deckRevisionId+questionId+optionId],[deckId+deckRevisionId+questionId]',
  assets: 'hash',
  sessions: 'sessionId,[deckId+status],status,deckId',
  sessionAnswers: '[sessionId+questionId],sessionId',
  attempts: 'attemptId,sessionId,deckId,[deckId+submittedAt]',
  questionProgress: '[deckId+questionId+contentHash],deckId',
  bookmarks: '[deckId+questionId],deckId',
  reviewStates: '[deckId+questionId+contentHash],deckId,dueAt',
  userSettings: 'id',
  deviceSettings: 'deviceId',
  syncEvents: 'eventId,[entityKind+entityId],entityKind',
  syncOutbox: 'eventId',
  syncState: '[deviceId+remoteSpace]',
  conflicts: '[entityKind+entityId+headsKey],state',
  heads: '[entityKind+entityId]',
  attemptVisibility: 'attemptId,deckId',
}
export const v2 = { syncOutbox: 'eventId,[state+nextTryAt]', leases: 'sessionId,expiresAt' }
export async function upgradeRetryQueue(tx: Transaction) {
  const queue = tx.table<Outbox, string>('syncOutbox')
  const log = tx.table<EventRow, string>('syncEvents')
  for (const row of await queue.toArray()) {
    const event = await log.get(row.eventId)
    if (!event) throw new Error('Không thể nâng cấp hàng đợi thiếu sự kiện nguồn.')
    await queue.update(row.eventId, {
      state: row.state ?? 'pending',
      tries: row.tries ?? 0,
      nextTryAt: row.nextTryAt ?? event.occurredAt,
    })
  }
}

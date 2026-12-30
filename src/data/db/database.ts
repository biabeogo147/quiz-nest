import Dexie, { type Table } from 'dexie'
import { v1, v2, upgradeRetryQueue } from '../migrations/schema'
import type * as M from './model'

type Pair = [string, string]
type Triple = [string, string, string]
export function databaseName(scope: M.Scope) {
  if (scope.kind === 'guest') return 'quiz-studio:guest'
  if (!scope.accountId.trim()) throw new Error('Thiếu định danh tài khoản.')
  return 'quiz-studio:account:' + encodeURIComponent(scope.accountId)
}
export class LocalDatabase extends Dexie {
  declare decks: Table<M.DeckRow, string>
  declare deckRevisions: Table<M.Revision, Pair>
  declare questions: Table<M.QuestionRow, Triple>
  declare questionGroups: Table<M.GroupRow, Triple>
  declare answerOptions: Table<M.OptionRow, [...Triple, string]>
  declare assets: Table<M.Asset, string>
  declare sessions: Table<M.Session, string>
  declare sessionAnswers: Table<M.Answer, Pair>
  declare attempts: Table<M.Attempt, string>
  declare questionProgress: Table<M.QuestionProgress, Triple>
  declare bookmarks: Table<M.Bookmark, Pair>
  declare reviewStates: Table<M.ReviewState, Triple>
  declare userSettings: Table<M.Settings, string>
  declare deviceSettings: Table<M.Device, string>
  declare syncEvents: Table<M.EventRow, string>
  declare syncOutbox: Table<M.Outbox, string>
  declare syncState: Table<M.SyncState, Pair>
  declare conflicts: Table<M.Conflict, [string, string[], string]>
  declare heads: Table<
    M.Head & Pick<M.EventRow, 'entityKind' | 'entityId' | 'revision'>,
    [string, string[]]
  >
  declare leases: Table<M.Lease, string>
  declare attemptVisibility: Table<
    M.Row & { attemptId: string; deckId: string; deleted: boolean },
    string
  >
  constructor(scope: M.Scope) {
    super(databaseName(scope))
    this.version(1).stores(v1)
    this.version(2).stores(v2).upgrade(upgradeRetryQueue)
    this.version(3)
      .stores({})
      .upgrade((tx) =>
        tx
          .table<M.ReviewState, string[]>('reviewStates')
          .toCollection()
          .modify((row) => {
            row.algorithmVersion = 1
            row.rating = row.streak > 0 ? 'correct' : 'incorrect'
          }),
      )
    this.on('versionchange', () => this.close())
  }
}
export async function initialize(db: LocalDatabase) {
  await db.open()
  return db.transaction('rw', db.deviceSettings, async () => {
    const existing = await db.deviceSettings.toCollection().first()
    if (existing) return existing.deviceId
    const deviceId = crypto.randomUUID()
    await db.deviceSettings.add({
      schemaVersion: 1,
      deviceId,
      theme: 'system',
      fontScale: 1,
      syncEnabled: false,
    })
    return deviceId
  })
}

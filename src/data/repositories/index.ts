import { backupService } from './backup'
import { LocalStore } from './sync'
import { z } from 'zod'
import { LocalDatabase, initialize } from '../db/database'
import type { Scope } from '../db/model'
import { LibraryRepository } from './library'
import { SessionRepository, type Clock } from './sessions'
import { SettingsRepository } from './settings'
import { ProgressRepository } from './progress'
import { Store, required } from './store'

export async function openWorkspace(
  scope: Scope = { kind: 'guest' },
  options: { clock?: Clock; onTimerError?: (error: unknown) => void } = {},
) {
  const db = new LocalDatabase(scope)
  const deviceId = await initialize(db).catch((error: unknown) => {
    db.close()
    throw error
  })
  const store = new Store(db, deviceId)
  const library = new LibraryRepository(store)
  const progress = new ProgressRepository(store, library)
  const sessions = new SessionRepository(
    store,
    library,
    progress,
    options.clock,
    options.onTimerError,
  )
  const settings = new SettingsRepository(store)
  const local = scope.kind === 'account' ? new LocalStore(store, scope.accountId) : undefined
  const sync = {
    local,
    resolve: (...args: Parameters<LocalStore['resolve']>) =>
      (local ?? new LocalStore(store, '')).resolve(...args),
    async mergeGuest(signal: AbortSignal) {
      const target = required(local)
      const guest = new LocalDatabase({ kind: 'guest' })
      try {
        return await target.importGuest(new Store(guest, await initialize(guest)), signal)
      } finally {
        guest.close()
      }
    },
    pendingCount: () => db.syncOutbox.count(),
    pending: () => db.syncOutbox.orderBy('[state+nextTryAt]').toArray(),
    events: () => db.syncEvents.toArray(),
    conflicts: () => db.conflicts.where({ state: 'open' }).toArray(),
    state: (remoteSpace: string) => db.syncState.get([deviceId, remoteSpace]),
    // Only linear, dependency-complete events with a known projector can enter the log.
    applyRemote: (input: unknown) =>
      store.receive(input, async (event) => {
        const { entityKind, entityId, op } = event
        if (
          entityKind === 'settings' &&
          op === 'patch' &&
          entityId.length === 1 &&
          entityId[0] === 'study'
        )
          return settings.apply(event)
        if (entityKind === 'bookmark' || entityKind === 'review') {
          const parent = required(await db.syncEvents.get(required(event.requires[0])))
          if (parent.op !== 'publish' || parent.entityId[0] !== entityId[0])
            throw new Error('Thiếu bản đề nguồn.')
          const revision = await library.revision(
            required(entityId[0]),
            z.uuid().parse(parent.payload.deckRevisionId),
          )
          const contentHash = required(revision.contentHashes[required(entityId[1])])
          if (
            entityKind === 'bookmark' &&
            entityId.length === 2 &&
            (op === 'set' || op === 'delete')
          ) {
            if (op === 'set') z.literal(true).parse(event.payload.present)
            else z.iso.datetime().parse(event.payload.deletedAt)
            return sessions.applyBookmark(event)
          }
          if (
            entityKind === 'review' &&
            op === 'rate' &&
            entityId.length === 3 &&
            entityId[2] === contentHash
          ) {
            z.enum(['correct', 'incorrect']).parse(event.payload.grade)
            z.literal(event.occurredAt).parse(event.payload.reviewedAt)
            await progress.applyRate(event)
            return
          }
        }
        throw new Error('Loại sự kiện này cần Sync Engine.')
      }),
  }
  // The UI only receives local commands. Incoming projections require the verified sync path.
  const progressApi: Omit<ProgressRepository, 'applyRate'> = progress
  const sessionApi: Omit<SessionRepository, 'applyBookmark'> = sessions
  const settingsApi: Omit<SettingsRepository, 'apply'> = settings
  return {
    deviceId,
    library,
    progress: progressApi,
    sessions: sessionApi,
    settings: settingsApi,
    sync,
    backup: backupService(store, scope),
    exportBackup: () =>
      db.transaction('r', db.tables, async () => ({
        schemaVersion: 1 as const,
        createdAt: new Date().toISOString(),
        revisions: await db.deckRevisions.toArray(),
        assets: await db.assets.toArray(),
        events: await db.syncEvents.toArray(),
        attempts: await db.attempts.toArray(),
        sessions: await db.sessions.toArray(),
        outbox: await db.syncOutbox.toArray(),
        conflicts: await db.conflicts.toArray(),
        deviceSettings: await settings.device(),
      })),
    close: () => db.close(),
  }
}

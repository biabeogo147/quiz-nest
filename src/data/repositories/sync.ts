import { canonical, hash, required, Store } from './store'
import { type EventRow, type Conflict, type SyncState } from '../db/model'
import {
  type RemoteStore,
  ResetDeferred,
  validateEdges,
  ordered,
  verify,
  ensure,
  publication,
  compare,
} from '@/core/sync/protocol'
import { prepareRevision, LibraryRepository } from './library'
import { reduce } from './reduce'
import { replaySession } from '@/core/sync/session'
import { databaseName } from '../db/database'
import Dexie, { liveQuery } from 'dexie'
import { createBackup, pendingBackup, unpack } from './archive'

export class LocalStore {
  constructor(
    private readonly store: Store,
    readonly accountId: string,
  ) {}
  private get db() {
    return this.store.db
  }
  state() {
    return this.db.syncState.get([this.store.deviceId, 'drive'])
  }
  async save(changes: Partial<SyncState>) {
    await this.db.syncState.put({
      schemaVersion: 1,
      deviceId: this.store.deviceId,
      remoteSpace: 'drive',
      phase: 'idle',
      pendingFileIds: [],
      ...(await this.state()),
      ...changes,
    })
  }
  status() {
    return this.store.write(async () => {
      if (
        !(await this.db.syncOutbox.count()) &&
        !(await this.db.conflicts.where({ state: 'open' }).count())
      )
        await this.save({ phase: 'idle', lastSuccessAt: new Date().toISOString() })
    })
  }
  async archiveFile(key: string, pendingOnly: boolean) {
    const entry = required((await this.db.syncState.get([this.store.deviceId, key]))?.archive)
    return pendingOnly
      ? pendingBackup({ kind: 'account', accountId: this.accountId }, entry.file, entry.pendingIds)
      : entry.file
  }
  async resetAfterDeletion(expected: Record<string, string>, signal: AbortSignal) {
    ensure(
      this.accountId &&
        this.db.name === databaseName({ kind: 'account', accountId: this.accountId }),
    )
    await this.store.write(async () => {
      signal.throwIfAborted()
      const current = await this.state()
      ensure(canonical(current?.batches ?? {}) === canonical(expected))
      if (await this.db.leases.where('expiresAt').above(Date.now()).count())
        throw new ResetDeferred()
      const archives = current?.archives ?? []
      if (await this.db.syncEvents.count()) {
        const pendingIds = await this.db.syncOutbox.toCollection().primaryKeys()
        const file = await createBackup(this.store, { kind: 'account', accountId: this.accountId })
        const checked = await Dexie.waitFor(
          unpack({ kind: 'account', accountId: this.accountId }, file),
        )
        const saved = new Set(checked.meta.events.map((e) => e.eventId))
        ensure(pendingIds.every((id) => saved.has(id)))
        const key = 'archive/' + crypto.randomUUID()
        await this.db.syncState.add({
          schemaVersion: 1,
          deviceId: this.store.deviceId,
          remoteSpace: key,
          phase: 'archived',
          pendingFileIds: [],
          archive: { file, pendingIds },
        })
        archives.push({ key, createdAt: new Date().toISOString(), pending: pendingIds.length })
      }
      // Keep the installation ID and all earlier local recovery copies.
      for (const table of this.db.tables) {
        if (table.name !== 'deviceSettings' && table.name !== 'syncState') await table.clear()
      }
      signal.throwIfAborted()
      await this.db.syncState.delete([this.store.deviceId, 'drive'])
      await this.save({ archives })
    })
  }
  async info() {
    const pending = await this.db.syncOutbox.count()
    const submitted = await this.db.syncOutbox.filter((e) => e.operation === 'submit').count()
    return {
      pending,
      submitted,
      conflicts: await this.db.conflicts.where({ state: 'open' }).toArray(),
      state: await this.state(),
    }
  }
  watch(
    next: (v: Awaited<ReturnType<LocalStore['info']>>) => void,
    error: (error: unknown) => void,
  ) {
    const sub = liveQuery(() => this.info()).subscribe({ next, error })
    return () => sub.unsubscribe()
  }
  async stage(inputs: EventRow[], load: RemoteStore['get']) {
    const fresh = new Map<string, EventRow>()
    const prepared = new Map<string, Awaited<ReturnType<typeof prepareRevision>>>()
    const known = await this.db.syncEvents.bulkGet(inputs.map((e) => e.eventId))
    for (const [i, raw] of inputs.entries()) {
      const e = await verify(raw)
      const seen = known[i] ?? fresh.get(e.eventId)
      if (seen) {
        ensure(seen.digest === e.digest)
        continue
      }
      fresh.set(e.eventId, e)
      if (e.op === 'publish') {
        ensure(e.entityKind === 'deck')
        const p = publication.parse(e.payload)
        const files = new Map<string, Uint8Array>()
        for (const [path, a] of Object.entries(p.assets))
          files.set(path, await load('asset', a.hash))
        const result = await prepareRevision(await load('deck', p.markdownHash), files)
        ensure(
          result.deckId === e.entityId[0] &&
            result.markdownHash === p.markdownHash &&
            canonical(result.manifest) === canonical(p.assets),
        )
        prepared.set(e.eventId, result)
      }
    }
    return { events: ordered([...fresh.values()]), prepared }
  }
  async apply(
    stage: Awaited<ReturnType<LocalStore['stage']>>,
    batches: Record<string, string>,
    signal: AbortSignal,
    guest = false,
    objects: string[] = [],
  ) {
    return this.store.write(async () => {
      signal.throwIfAborted()
      const added: EventRow[] = []
      const dependencies = [
        ...new Set(stage.events.flatMap((e) => [e.eventId, ...e.parents, ...e.requires])),
      ]
      const all = new Map(
        (await this.db.syncEvents.bulkGet(dependencies))
          .filter((e) => e !== undefined)
          .map((e) => [e.eventId, e]),
      )
      for (const e of stage.events) {
        const seen = all.get(e.eventId)
        if (seen) {
          ensure(seen.digest === e.digest)
          continue
        }
        validateEdges(e, all)
        if (e.op === 'publish') {
          const p = publication.parse(e.payload)
          await required(stage.prepared.get(e.eventId)).save(this.db, p, e.eventId)
        }
        if (e.entityKind === 'session' && e.op === 'start' && e.payload.forkFromEventId) {
          const from = required(all.get(required(e.requires[1])))
          ensure(from.entityKind === 'session' && from.requires[0] === e.requires[0])
        }
        await this.db.syncEvents.add(e)
        added.push(e)
        all.set(e.eventId, e)
        if (guest)
          await this.db.syncOutbox.add({
            ...e,
            entityType: e.entityKind,
            operation: e.op,
            createdAt: e.occurredAt,
            state: 'pending',
            tries: 0,
            nextTryAt: e.occurredAt,
          })
      }
      await reduce(this.store, added)
      if (!guest) {
        const current = await this.state()
        const prior = current?.batches ?? {}
        for (const [id, digest] of Object.entries(batches))
          ensure(!prior[id] || prior[id] === digest)
        await this.save({
          batches: { ...prior, ...batches },
          objects: [...new Set([...(current?.objects ?? []), ...objects])],
          lastCompleteScanAt: new Date().toISOString(),
        })
      }
      signal.throwIfAborted()
      return added.length
    })
  }
  async importGuest(guest: Store, signal: AbortSignal) {
    ensure(guest.db.name === databaseName({ kind: 'guest' }))
    const stage = await this.stage(await guest.db.syncEvents.toArray(), async (kind, id) => {
      if (kind === 'asset')
        return new Uint8Array(await required(await guest.db.assets.get(id)).bytes.arrayBuffer())
      return required(await guest.db.deckRevisions.where('markdownHash').equals(id).first()).deck
        .markdownBytes
    })
    return this.apply(stage, {}, signal, true)
  }
  async resolve(c: Conflict, choice: string, keep = false) {
    return this.store.write(async () => {
      const current = required(await this.db.conflicts.get([c.entityKind, c.entityId, c.headsKey]))
      ensure(current.state === 'open' && current.headEventIds.includes(choice))
      const chosen = required(await this.db.syncEvents.get(choice))
      const events: EventRow[] = []
      if (keep) {
        ensure(chosen.entityKind === 'session')
        const revEvent = required(await this.db.syncEvents.get(required(chosen.requires[0])))
        const rev = await new LibraryRepository(this.store).revision(
          required(revEvent.entityId[0]),
          publication.parse(revEvent.payload).deckRevisionId,
        )
        const result = replaySession(
          await this.db.syncEvents
            .where({ entityKind: 'session', entityId: chosen.entityId })
            .toArray(),
          rev,
        )
        for (const other of result.tips) {
          const s = result.branch(other.eventId).state
          if (other.eventId === choice || s.status === 'submitted') continue
          const id = crypto.randomUUID()
          events.push(
            await this.store.append({
              entityKind: 'session',
              entityId: [id],
              op: 'start',
              payload: { ...s, status: 'paused', sessionId: id, forkFromEventId: other.eventId },
              requires: [rev.publishedBy, other.eventId],
            }),
          )
        }
      }
      events.push(
        await this.store.append({
          entityKind: chosen.entityKind,
          entityId: chosen.entityId,
          op: 'resolve',
          payload: { chosenHeadId: choice },
          requires: chosen.requires,
        }),
      )
      await reduce(this.store, events)
    })
  }
  async reserve() {
    return this.store.write(async () => {
      const queue = await this.db.syncOutbox.toArray()
      if (!queue.length) return
      const records = ordered(
        (await this.db.syncEvents.bulkGet(queue.map((e) => e.eventId))).map(required),
      )
      const ids = new Map(queue.map((e) => [e.eventId, e.batchId]))
      const existing = ids.get(required(records[0]).eventId)
      const batchId = existing ?? crypto.randomUUID()
      let size = 0
      const events: EventRow[] = []
      for (const e of records) {
        if (ids.get(e.eventId) !== existing) {
          if (existing) continue
          break
        }
        size += new TextEncoder().encode(canonical(e)).length
        if (!existing && events.length && (size > 1048576 || events.length >= 100)) break
        events.push(e)
        if (!existing) await this.db.syncOutbox.update(e.eventId, { batchId })
      }
      return { batchId, events: events.sort(compare) }
    })
  }
  async finish(batchId: string, retry?: { delay: number; code: string }) {
    return this.store.write(async () => {
      const rows = this.db.syncOutbox.filter((r) => r.batchId === batchId)
      if (!retry) {
        await rows.delete()
        return
      }
      await rows.modify((r) => {
        r.state = 'retry'
        r.tries++
        r.lastErrorCode = retry.code
        r.nextTryAt = new Date(Date.now() + retry.delay).toISOString()
      })
    })
  }
  async content(e: EventRow) {
    const p = publication.parse(e.payload)
    const rev = required(
      await this.db.deckRevisions.get([required(e.entityId[0]), p.deckRevisionId]),
    )
    ensure(rev.publishedBy === e.eventId && (await hash(rev.deck.markdownBytes)) === p.markdownHash)
    const data = new Blob([new Uint8Array(rev.deck.markdownBytes)], { type: 'text/markdown' })
    const assets = await this.db.assets.bulkGet(Object.values(p.assets).map((a) => a.hash))
    return { data, assets: assets.map(required), id: p.markdownHash }
  }
}

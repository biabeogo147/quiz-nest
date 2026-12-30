import { z } from 'zod'
import { digest, ensure, publication } from '@/core/sync/protocol'
import { eventSchema, type Scope } from '../db/model'
import { Store, hash, required } from './store'
import Dexie from 'dexie'

const header = z.strictObject({
  format: z.literal('quiz-studio'),
  version: z.literal(1),
  owner: digest,
  createdAt: z.iso.datetime(),
  events: z.array(eventSchema),
  objects: z.array(z.strictObject({ key: digest, size: z.int().nonnegative() })),
})
async function owner(scope: Scope) {
  return hash(scope.kind === 'guest' ? ['guest'] : ['account', scope.accountId])
}

export async function createBackup(store: Store, scope: Scope) {
  const db = store.db
  const { events, objects } = await db.transaction(
    'r',
    db.syncEvents,
    db.deckRevisions,
    db.assets,
    async () => {
      const events = await db.syncEvents.toArray()
      const objects = new Map<string, Blob>()
      for (const e of events) {
        if (e.op !== 'publish') continue
        const p = publication.parse(e.payload)
        if (!objects.has(p.markdownHash)) {
          const rev = required(
            await db.deckRevisions.get([required(e.entityId[0]), p.deckRevisionId]),
          )
          objects.set(p.markdownHash, new Blob([new Uint8Array(rev.deck.markdownBytes)]))
        }
        for (const asset of Object.values(p.assets))
          if (!objects.has(asset.hash))
            objects.set(asset.hash, required(await db.assets.get(asset.hash)).bytes)
      }
      return { events, objects }
    },
  )

  return Dexie.currentTransaction
    ? Dexie.waitFor(pack(scope, events, objects))
    : pack(scope, events, objects)
}
async function pack(
  scope: Scope,
  events: z.infer<typeof eventSchema>[],
  objects: Map<string, Blob>,
) {
  const meta = header.parse({
    format: 'quiz-studio',
    version: 1,
    owner: await owner(scope),
    createdAt: new Date().toISOString(),
    events,
    objects: [...objects].map(([key, blob]) => ({ key, size: blob.size })),
  })
  const bytes = new TextEncoder().encode(JSON.stringify(meta))
  const prefix = new DataView(new ArrayBuffer(4))
  prefix.setUint32(0, bytes.length)
  return new Blob([prefix.buffer, await hash(bytes), bytes, ...objects.values()], {
    type: 'application/octet-stream',
  })
}
export async function unpack(scope: Scope, file: Blob) {
  if (file.size < 68) throw new Error('Tệp sao lưu không đầy đủ.')
  const length = new DataView(await file.slice(0, 4).arrayBuffer()).getUint32(0)
  let cursor = 68 + length
  ensure(cursor <= file.size)
  const bytes = new Uint8Array(await file.slice(68, cursor).arrayBuffer())
  ensure((await hash(bytes)) === (await file.slice(4, 68).text()))
  const meta = header.parse(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)))
  if (meta.owner !== (await owner(scope)))
    throw new Error('Bản sao lưu thuộc hồ sơ khác. Hãy mở đúng tài khoản hoặc chế độ khách.')
  const objects = new Map<string, Blob>()
  for (const { key, size } of meta.objects) {
    ensure(!objects.has(key) && cursor + size <= file.size)
    const blob = file.slice(cursor, cursor + size)
    ensure((await hash(new Uint8Array(await blob.arrayBuffer()))) === key)
    objects.set(key, blob)
    cursor += size
  }
  ensure(cursor === file.size)
  for (const e of meta.events)
    if (e.op === 'publish') {
      const p = publication.parse(e.payload)
      ensure(
        objects.has(p.markdownHash) && Object.values(p.assets).every((a) => objects.has(a.hash)),
      )
    }

  return { meta, objects }
}
export async function pendingBackup(scope: Scope, file: Blob, ids: string[]) {
  const { meta, objects } = await unpack(scope, file)
  const index = new Map(meta.events.map((e) => [e.eventId, e]))
  const needed = new Set(ids)
  const files = new Map<string, Blob>()
  for (const id of needed) {
    const e = required(index.get(id))
    for (const dep of [...e.parents, ...e.requires]) needed.add(dep)
    if (e.op === 'publish') {
      const p = publication.parse(e.payload)
      for (const k of [p.markdownHash, ...Object.values(p.assets).map((a) => a.hash)])
        files.set(k, required(objects.get(k)))
    }
  }
  return pack(
    scope,
    meta.events.filter((e) => needed.has(e.eventId)),
    files,
  )
}

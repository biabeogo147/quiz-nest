import {
  type RemoteStore,
  MissingRemoteData,
  verify,
  ensure,
  decode,
  encode,
  digest,
  publication,
} from './protocol'
import { type LocalStore } from '@/data/repositories/sync'
import type { EventRow } from '@/data/db/model'
import { hash } from '@/data/repositories/store'
import { z } from 'zod'

export class ChangePuller {
  constructor(
    private local: LocalStore,
    private remote: RemoteStore,
  ) {}
  async pull(signal: AbortSignal) {
    const known = (await this.local.state())?.batches ?? {}
    const seen: Record<string, string> = {}
    const changes: EventRow[] = []
    const listings = await this.remote.list()
    const available = new Set(listings.map((f) => f.id))
    if (Object.keys(known).some((id) => !available.has(id))) throw new MissingRemoteData('batch')
    for (const item of listings) {
      signal.throwIfAborted()
      const id = z.uuid().parse(item.id)
      const prior = known[id] ?? seen[id]
      if (prior) {
        ensure(prior === item.digest)
        continue
      }
      const bytes = await this.remote.get('batch', id)
      ensure((await hash(bytes)) === digest.parse(item.digest))
      changes.push(...(await decode(id, bytes)))
      seen[id] = item.digest
    }
    if (!changes.length) return 0
    const stage = await this.local.stage(changes, (kind, id) => this.remote.get(kind, id))
    const objects = changes
      .filter((e) => e.op === 'publish')
      .flatMap((e) => {
        const p = publication.parse(e.payload)
        return ['deck/' + p.markdownHash, ...Object.values(p.assets).map((a) => 'asset/' + a.hash)]
      })
    return this.local.apply(stage, seen, signal, false, objects)
  }
}
export function retryDelay(tries: number, error: unknown) {
  const after =
    error instanceof Error && 'retryAfterMs' in error ? Number(error.retryAfterMs) || 0 : 0
  return Math.max(after, Math.min(300000, 1000 * 2 ** Math.min(9, tries) + Math.random() * 1000))
}
export class OutboxProcessor {
  constructor(
    private local: LocalStore,
    private remote: RemoteStore,
  ) {}
  async push(signal: AbortSignal, tries: number, count: number) {
    let processed = 0
    while (processed < count) {
      signal.throwIfAborted()
      const batch = await this.local.reserve()
      if (!batch) return
      const { batchId, events } = batch
      try {
        for (const e of events) {
          await verify(e)
          if (e.op !== 'publish') continue
          const { assets, data, id } = await this.local.content(e)
          for (const asset of assets) {
            ensure((await hash(new Uint8Array(await asset.bytes.arrayBuffer()))) === asset.hash)
            await this.remote.put('asset', asset.hash, asset.bytes)
            ensure((await hash(await this.remote.get('asset', asset.hash))) === asset.hash)
          }
          await this.remote.put('deck', id, data)
          ensure((await hash(await this.remote.get('deck', id))) === id)
        }
        const body = await encode(batchId, events)
        await this.remote.put('batch', batchId, body)
        const bytes = await this.remote.get('batch', batchId)
        ensure((await hash(bytes)) === (await hash(new Uint8Array(await body.arrayBuffer()))))
        signal.throwIfAborted()
        await this.local.finish(batchId)
        processed += events.length
      } catch (error) {
        if (!signal.aborted)
          await this.local.finish(batchId, { delay: retryDelay(tries, error), code: 'upload' })
        throw error
      }
    }
  }
}
export class SyncEngine {
  private active?: Promise<number>
  private tries = 0
  constructor(
    private local: LocalStore,
    private remote: RemoteStore & { accountId: string },
    private signal: AbortSignal,
  ) {
    ensure(local.accountId === remote.accountId && local.accountId)
  }
  sync() {
    return (this.active ??= this.run().finally(() => {
      this.active = undefined
    }))
  }
  private async run() {
    const { local, remote, signal } = this
    signal.throwIfAborted()
    const puller = new ChangePuller(local, remote)
    const outbox = new OutboxProcessor(local, remote)
    let changed: number, pending: number
    try {
      changed = await puller.pull(signal)
      pending = (await local.info()).pending
      await remote.audit?.((await local.state())?.objects ?? [])
    } catch (error) {
      if (!(error instanceof MissingRemoteData) || !remote.confirmReset) throw error
      const state = await local.state()
      const known = state?.batches ?? {}
      if (!(await remote.confirmReset(error.kind, known, state?.objects ?? []))) throw error
      await local.resetAfterDeletion(known, signal)
      changed = await puller.pull(signal)
      pending = 0
    }
    if (pending) {
      await outbox.push(signal, this.tries, pending).catch((e: unknown) => {
        this.tries++
        throw e
      })
    }
    const extra = pending ? await puller.pull(signal) : 0
    if (pending || changed) await remote.audit?.((await local.state())?.objects ?? [])
    signal.throwIfAborted()
    await local.status()
    this.tries = 0
    return changed + extra
  }
}

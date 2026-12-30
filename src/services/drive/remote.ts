import { z } from 'zod'
import { hash, canonical } from '@/data/repositories/store'
import { DriveClient, DriveError } from './client'
import { DriveStorage } from './storage'
import { type Kind, type RemoteStore, MissingRemoteData, ensure } from '@/core/sync/protocol'
export class DriveRemote implements RemoteStore {
  private storage: DriveStorage
  constructor(
    readonly accountId: string,
    private client: DriveClient,
    private signal: AbortSignal,
  ) {
    this.storage = new DriveStorage(client)
  }
  private readonly markers = new Map<string, string[]>()
  private async inventory() {
    const files = await this.client.list(
      'appDataFolder',
      "trashed = false and appProperties has { key='application' and value='quiz-studio' }",
      this.signal,
    )
    const retired = new Set<string>()
    const batches = []
    for (const f of files) {
      const p = f.appProperties
      if (p?.kind === 'metadata' && p.logicalId?.startsWith('reset-')) {
        ensure(p.schemaVersion === '1' && p.logicalId === 'reset-' + p.digest)
        let ids = this.markers.get(p.logicalId)
        if (!ids) {
          const bytes = await this.client.download(f.id, this.signal)
          ensure((await hash(bytes)) === p.digest)
          ids = z
            .strictObject({ version: z.literal(1), retired: z.array(z.uuid()).min(1) })
            .parse(JSON.parse(new TextDecoder().decode(bytes))).retired
          this.markers.set(p.logicalId, ids)
        }
        for (const id of ids) retired.add(id)
        continue
      }
      if (p?.kind === 'metadata') continue
      ensure(p?.kind === 'batch' && p.schemaVersion === '1' && p.logicalId && p.digest)
      ensure(!f.sha256Checksum || f.sha256Checksum.toLowerCase() === p.digest)
      batches.push({ id: p.logicalId, digest: p.digest })
    }
    return { retired, active: batches.filter((b) => !retired.has(b.id)) }
  }
  async list() {
    return (await this.inventory()).active
  }
  async confirmReset(kind: Kind, known: Record<string, string>, objects: string[]) {
    const prior = Object.keys(known)
    const scan = async () => {
      const { retired, active } = await this.inventory()
      if (prior.length && prior.every((id) => retired.has(id))) return 'observed'
      const visible = await this.client.list(
        'drive',
        "trashed = false and appProperties has { key='application' and value='quiz-studio' }",
        this.signal,
      )
      const content = visible.filter(
        (f) => !['library', 'decks', 'assets'].includes(f.appProperties?.kind ?? ''),
      )
      const ids = active.map((b) => z.uuid().parse(b.id))
      if (kind === 'batch') {
        if (!prior.length || ids.some((id) => Object.hasOwn(known, id))) return
        if (content.length) {
          if (
            !ids.length ||
            !objects.length ||
            content.some((f) =>
              objects.includes(f.appProperties?.kind + '/' + f.appProperties?.logicalId),
            )
          )
            return
        }
        return prior.sort()
      }
      if (content.length || !ids.length || prior.some((id) => !ids.includes(id))) return
      return [...new Set(ids)].sort()
    }
    const first = await scan()
    if (!first) return false
    if (first === 'observed') return true
    await new Promise((resolve) => setTimeout(resolve, 800))
    this.signal.throwIfAborted()
    if (
      (await this.client.about(this.signal)).permissionId !== this.accountId ||
      canonical(await scan()) !== canonical(first)
    )
      return false
    const data = canonical({ version: 1, retired: first })
    const key = 'reset-' + (await hash(new TextEncoder().encode(data)))
    await this.storage.put(
      'metadata',
      key,
      key + '.json',
      new Blob([data], { type: 'application/json' }),
      this.signal,
    )
    const after = await this.inventory()
    return first.every((id) => after.retired.has(id))
  }
  async audit(expected: string[]) {
    if (!expected.length) return
    const files = await this.client.list(
      'drive',
      "trashed = false and appProperties has { key='application' and value='quiz-studio' }",
      this.signal,
    )
    const missing = new Set(expected)
    for (const f of files) {
      const p = f.appProperties
      if (p?.kind !== 'deck' && p?.kind !== 'asset') continue
      ensure(p.logicalId && p.logicalId === p.digest && p.schemaVersion === '1')
      ensure(!f.sha256Checksum || f.sha256Checksum.toLowerCase() === p.digest)
      missing.delete(p.kind + '/' + p.logicalId)
    }
    const first = missing.values().next().value
    if (first) throw new MissingRemoteData(first.startsWith('deck/') ? 'deck' : 'asset')
  }
  async get(kind: Kind, id: string) {
    // Re-list once if a just-written file is not indexed yet or its Drive ID changed.
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.storage.read(kind, id, this.signal)
      } catch (e) {
        if (!(e instanceof DriveError) || e.code !== 'missing') throw e
        this.signal.throwIfAborted()
        if (attempt) throw new MissingRemoteData(kind)
        await new Promise((resolve) => setTimeout(resolve, 350))
      }
    }
  }
  async put(kind: Kind, id: string, data: Blob) {
    const suffix = kind === 'deck' ? '.md' : kind === 'batch' ? '.json' : ''
    await this.storage.put(kind, id, kind + '-' + id + suffix, data, this.signal)
  }
}

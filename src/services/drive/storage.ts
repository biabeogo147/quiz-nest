import { DriveClient, DriveError, type DriveFile, type Space } from './client'
import { hash } from '@/data/repositories/store'
const folder = 'application/vnd.google-apps.folder'
type Kind = 'library' | 'decks' | 'assets' | 'deck' | 'asset' | 'batch' | 'metadata'
function props(kind: Kind, logicalId: string) {
  if (!/^[\w-]{1,100}$/.test(logicalId)) throw new DriveError('invalid')
  return { application: 'quiz-studio', schemaVersion: '1', kind, logicalId }
}
export class DriveStorage {
  constructor(private readonly drive: DriveClient) {}
  private async find(space: Space, kind: Kind, key: string, signal?: AbortSignal, parent?: string) {
    const tags = props(kind, key)
    const filter = Object.entries(tags)
      .map(([k, v]) => "appProperties has { key='" + k + "' and value='" + v + "' }")
      .join(' and ')
    const matches = await this.drive.list(space, 'trashed = false and ' + filter, signal)
    const unique = new Map(matches.map((item) => [item.id, item]))
    // Simultaneous first uploads may create multiple application folders.
    if (['library', 'decks', 'assets'].includes(kind)) {
      if (matches.some((f) => f.mimeType !== folder)) throw new DriveError('conflict')
      return matches
        .filter((f) => !parent || f.parents?.includes(parent))
        .sort((a, b) => (a.id < b.id ? -1 : 1))[0]
    }
    if (unique.size > 1) {
      const matches = [...unique.values()]
      const hashes = new Set(matches.map((f) => f.appProperties?.digest))
      if (
        !['batch', 'deck', 'asset', 'metadata'].includes(kind) ||
        hashes.size !== 1 ||
        hashes.has(undefined)
      )
        throw new DriveError('conflict')
      for (const f of matches)
        if ((await hash(await this.drive.download(f.id, signal))) !== f.appProperties?.digest)
          throw new DriveError('conflict')
    }
    return unique.values().next().value
  }
  private async directory(
    kind: 'library' | 'decks' | 'assets',
    parent?: string,
    signal?: AbortSignal,
  ) {
    const existing = await this.find('drive', kind, kind, signal, parent)
    if (existing) {
      if (existing.mimeType !== folder || (parent && !existing.parents?.includes(parent)))
        throw new DriveError('conflict')
      return existing
    }
    return this.drive.create(
      {
        name: kind === 'library' ? 'Quiz Studio' : kind,
        mimeType: folder,
        parents: [parent ?? 'root'],
        appProperties: props(kind, kind),
      },
      undefined,
      signal,
    )
  }
  async library(signal?: AbortSignal) {
    const root = await this.directory('library', undefined, signal)
    const decks = await this.directory('decks', root.id, signal)
    const assets = await this.directory('assets', root.id, signal)
    return { root, decks, assets }
  }
  async put(
    kind: 'deck' | 'asset' | 'batch' | 'metadata',
    key: string,
    name: string,
    body: Blob,
    signal?: AbortSignal,
  ): Promise<DriveFile> {
    const hidden = kind === 'batch' || kind === 'metadata'
    const prior = await this.find(hidden ? 'appDataFolder' : 'drive', kind, key, signal)
    const digest = await hash(new Uint8Array(await body.arrayBuffer()))
    if (prior) {
      if (
        prior.appProperties?.digest !== digest ||
        (await hash(await this.drive.download(prior.id, signal))) !== digest
      )
        throw new DriveError('conflict')
      return prior
    }
    const parent = hidden
      ? 'appDataFolder'
      : (await this.library(signal))[kind === 'deck' ? 'decks' : 'assets'].id
    const mimeType = kind === 'deck' ? 'text/markdown' : hidden ? 'application/json' : body.type
    return this.drive.create(
      { name, mimeType, parents: [parent], appProperties: { ...props(kind, key), digest } },
      body,
      signal,
    )
  }
  async read(kind: 'deck' | 'asset' | 'batch' | 'metadata', key: string, signal?: AbortSignal) {
    const item = await this.find(
      kind === 'asset' || kind === 'deck' ? 'drive' : 'appDataFolder',
      kind,
      key,
      signal,
    )
    if (!item) throw new DriveError('missing')
    const bytes = await this.drive.download(item.id, signal)
    if ((await hash(bytes)) !== item.appProperties?.digest) throw new DriveError('conflict')
    return bytes
  }
}

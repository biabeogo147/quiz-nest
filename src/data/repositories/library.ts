import { visit } from 'unist-util-visit'
import { z } from 'zod'
import { parseDeck } from '@/core/markdown/parser'
import { markdown } from '@/core/markdown/content'
import { assetPath, indexAssets, imageMime, type Assets } from '@/core/markdown/assets'
import type { Question } from '@/core/markdown/model'
import type { Asset, Revision } from '../db/model'
import { Store, canonical, hash, required } from './store'

async function contentHash(
  question: Question,
  passage: string | null,
  assets: Record<string, string>,
) {
  const images = new Set<string>()
  const options = [...question.options].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  for (const md of [question.promptMd, passage, ...options.map((o) => o.bodyMd)]) {
    if (md && md.includes('!['))
      visit(markdown.parse(md), 'image', (node) => {
        images.add(required(assets[required(assetPath(node.url))]))
      })
  }
  return hash({
    type: question.type,
    prompt: question.promptMd,
    passage,
    options,
    points: question.points,
    images: [...images].sort(),
  })
}

export class LibraryRepository {
  constructor(private readonly store: Store) {}
  all() {
    return this.store.db.decks.toArray()
  }
  list() {
    return this.store.db.decks.filter((d) => !d.deleted).toArray()
  }
  async revision(deckId: string, id?: string) {
    const db = this.store.db
    const revisionId = id ?? required(await db.decks.get(deckId)).activeRevisionId
    return required(await db.deckRevisions.get([deckId, revisionId]))
  }
  async availability(revision: Revision) {
    const ids = Object.values(revision.assets)
    const found = await this.store.db.assets.bulkGet(ids)
    const downloaded = found.filter((a) => a && a.bytes.size === a.sizeBytes).length
    return {
      total: ids.length,
      downloaded,
      ready: revision.deck.markdownBytes.length > 0 && downloaded === ids.length,
    }
  }
  async files(revision: Revision) {
    const files = new Map<string, Uint8Array>()
    for (const [path, id] of Object.entries(revision.assets)) {
      const asset = required(await this.store.db.assets.get(id))
      files.set(path, new Uint8Array(await asset.bytes.arrayBuffer()))
    }
    return files
  }
  async publish(input: string | Uint8Array, files: Assets = new Map(), baseRevisionId?: string) {
    const prepared = await prepareRevision(input, files)
    const { deckId, markdownHash, assets, manifest, deck } = prepared
    const deckRevisionId = crypto.randomUUID()
    return this.store.write(async () => {
      const db = this.store.db
      const previous = await db.decks.get(deckId)
      if (previous?.deleted) throw new Error('Khôi phục đề trước khi cập nhật.')
      if (previous) {
        const old = await this.revision(deckId, previous.activeRevisionId)
        if (old.markdownHash === markdownHash && canonical(old.assets) === canonical(assets))
          return old
      }
      if (previous?.activeRevisionId !== baseRevisionId)
        throw new Error('Bộ đề đã thay đổi. Kiểm tra lại trước khi cập nhật.')
      const createdAt = new Date().toISOString()
      const parentRevisionIds = baseRevisionId ? [baseRevisionId] : []
      const payload = {
        deckRevisionId,
        parentRevisionIds,
        markdownHash,
        assets: manifest,
        createdAt,
        formatVersion: deck.schema_version,
      }
      const event = await this.store.append({
        entityKind: 'deck',
        entityId: [deckId],
        op: 'publish',
        payload,
        occurredAt: createdAt,
      })
      const revision = await prepared.save(db, payload, event.eventId)
      await db.decks.put({
        archived: false,
        deleted: false,
        ...previous,
        schemaVersion: 1,
        deckId,
        title: deck.title,
        subject: deck.subject,
        tags: deck.tags,
        activeRevisionId: deckRevisionId,
        headEventIds: [event.eventId],
      })
      return revision
    })
  }
  setDeleted(deckId: string, deleted: boolean) {
    return this.store.write(async () => {
      const db = this.store.db
      const deck = required(await db.decks.get(deckId))
      if (deck.deleted === deleted) return
      const rev = await this.revision(deckId)
      const event = await this.store.append({
        entityKind: 'deck',
        entityId: [deckId],
        op: deleted ? 'delete' : 'restore',
        payload: deleted
          ? { deletedAt: new Date().toISOString() }
          : { tombstone: required(deck.headEventIds[0]), chosenHeadId: rev.publishedBy },
      })
      await db.decks.put({ ...deck, deleted, headEventIds: [event.eventId] })
    })
  }
  patch(
    deckId: string,
    changes: { folder?: string; archived?: boolean; libraryNote?: string | null },
  ) {
    const patch = z
      .strictObject({
        folder: z.string().trim().max(120).optional(),
        archived: z.boolean().optional(),
        libraryNote: z.string().nullable().optional(),
      })
      .parse(changes)
    return this.store.write(async () => {
      const db = this.store.db
      const deck = required(await db.decks.get(deckId))
      const rev = await this.revision(deckId)
      await this.store.append({
        entityKind: 'library',
        entityId: [deckId],
        op: 'patch',
        payload: patch,
        requires: [rev.publishedBy],
      })
      await db.decks.put({
        ...deck,
        folder: patch.folder ?? deck.folder,
        archived: patch.archived ?? deck.archived,
        libraryNote:
          patch.libraryNote === undefined ? deck.libraryNote : (patch.libraryNote ?? undefined),
      })
    })
  }
}

export async function prepareRevision(input: string | Uint8Array, files: Assets) {
  const result = parseDeck(input, files)
  if (!result.ok) throw new Error(result.diagnostics.map((d) => d.message).join(' '))
  const deck = result.deck
  const index = required(indexAssets(files))
  const deckId = deck.id
  const assets: Record<string, string> = {}
  const manifest: Record<string, { hash: string; mime: string; sizeBytes: number }> = {}
  const objects: Asset[] = []
  for (const path of deck.assetPaths) {
    const bytes = new Uint8Array(required(index.get(path)))
    const mime = required(imageMime(path, bytes))
    const info = { hash: await hash(bytes), mime, sizeBytes: bytes.length }
    manifest[path] = info
    assets[path] = info.hash
    objects.push({ ...info, schemaVersion: 1, bytes: new Blob([bytes], { type: mime }) })
  }
  const markdownHash = await hash(deck.markdownBytes)
  const questions = deck.blocks.flatMap((b) => (b.type === 'group' ? b.questions : [b]))
  const contentHashes: Record<string, string> = {}
  const passages = new Map(
    deck.blocks.flatMap((b) => (b.type === 'group' ? [[b.id, b.passageMd] as const] : [])),
  )
  // Bound concurrent digests and preserve source order.
  for (let i = 0; i < questions.length; i += 32) {
    const batch = questions.slice(i, i + 32)
    const hashes = await Promise.all(
      batch.map((q) =>
        contentHash(q, q.groupId ? required(passages.get(q.groupId)) : null, assets),
      ),
    )
    batch.forEach((q, n) => {
      contentHashes[q.id] = required(hashes[n])
    })
  }

  return {
    deckId,
    markdownHash,
    assets,
    manifest,
    deck,
    async save(
      db: Store['db'],
      payload: Pick<
        Revision,
        'deckRevisionId' | 'parentRevisionIds' | 'createdAt' | 'formatVersion'
      >,
      publishedBy: string,
    ) {
      const key = { schemaVersion: 1 as const, deckId, deckRevisionId: payload.deckRevisionId }
      const revision: Revision = {
        ...key,
        ...payload,
        assets,
        deck,
        contentHashes,
        blockOrder: deck.blocks.map((b) => b.id),
        publishedBy,
        markdownHash,
        ...(questions.length > 250 ? { questionStorage: 'embedded' as const } : {}),
      }
      await db.assets.bulkPut(objects)
      await db.deckRevisions.add(revision)
      // The complete parsed tree is canonical. Avoid thousands of duplicate
      // IndexedDB writes for large decks on engines that serialize requests.
      if (revision.questionStorage === 'embedded') return revision
      await db.questionGroups.bulkAdd(
        deck.blocks.flatMap((b) =>
          b.type === 'group'
            ? [
                {
                  ...key,
                  groupId: b.id,
                  passageMd: b.passageMd,
                  questionIds: b.questions.map((q) => q.id),
                },
              ]
            : [],
        ),
      )
      await db.questions.bulkAdd(
        questions.map(({ id, options, ...q }) => ({
          ...key,
          ...q,
          questionId: id,
          optionIds: options.map((o) => o.id),
          contentHash: required(contentHashes[id]),
        })),
      )
      await db.answerOptions.bulkAdd(
        questions.flatMap((q) =>
          q.options.map((o) => ({ ...key, ...o, questionId: q.id, optionId: o.id })),
        ),
      )
      return revision
    },
  }
}

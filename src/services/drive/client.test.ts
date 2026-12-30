import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { databaseName } from '@/data/db/database'
import { readFileSync } from 'node:fs'
import { SyncEngine } from '@/core/sync/engine'
import { openWorkspace } from '@/data/repositories'
import { required } from '@/data/repositories/store'
import { unpack } from '@/data/repositories/archive'
import { DriveRemote } from './remote'
import { expect, it, vi } from 'vitest'
import { DriveClient, type DriveFile } from './client'
import { DriveStorage } from './storage'
function setup(fetcher: typeof fetch) {
  const controller = new AbortController()
  const invalidate = vi.fn()
  const wait = vi.fn(async () => {})
  const client = new DriveClient(
    { token: () => 'test-only', signal: controller.signal, invalidate },
    fetcher,
    wait,
  )
  return { client, wait, invalidate, controller }
}
it.each([
  [401, 'authorization'],
  [403, 'forbidden'],
  [404, 'missing'],
  [429, 'limited'],
  [503, 'server'],
] as const)('normalizes %s and retries only transient reads', async (status, code) => {
  const fetcher = vi.fn(
    async () => new Response(null, { status, headers: { 'Retry-After': '10' } }),
  )
  const { client, wait, invalidate } = setup(fetcher)
  await expect(client.metadata('abc')).rejects.toMatchObject({ status, code })
  expect(fetcher).toHaveBeenCalledTimes(status >= 429 ? 4 : 1)
  if (status >= 429) expect(wait).toHaveBeenCalledWith(10000, expect.any(AbortSignal))
  expect(invalidate).toHaveBeenCalledTimes(status === 401 ? 1 : 0)
})
it('retries network and quota throttling, follows even an empty first page, allows cancellation', async () => {
  let i = 0
  const { client, wait } = setup(async (url) => {
    if (i++ === 0) throw new TypeError()
    if (i === 2)
      return Response.json(
        { error: { errors: [{ reason: 'userRateLimitExceeded' }] } },
        { status: 403 },
      )
    if (i === 3) return Response.json({ nextPageToken: 'next', files: [] })
    expect(String(url)).toContain('pageToken=next')
    return Response.json({ files: [{ name: 'f', id: '1', mimeType: 'text/plain' }] })
  })
  expect(await client.list('drive')).toHaveLength(1)
  expect(wait).toHaveBeenCalledTimes(2)
  const stop = new AbortController()
  stop.abort()
  await expect(client.list('drive', undefined, stop.signal)).rejects.toMatchObject({
    code: 'cancelled',
  })
})
it('does not retry ambiguous creation or delete a visible file without trash capability', async () => {
  const fetcher = vi.fn(async () => {
    throw new TypeError()
  })
  await expect(
    setup(fetcher).client.create({ name: 'f', mimeType: 'text/plain' }),
  ).rejects.toMatchObject({ code: 'network' })
  expect(fetcher).toHaveBeenCalledTimes(1)
  await expect(
    setup(async () => Response.json({ name: 'x', id: 'x', mimeType: 'text/plain' })).client.remove(
      'x',
    ),
  ).rejects.toMatchObject({ code: 'forbidden' })
})

function service() {
  const files = new Map<string, DriveFile>()
  const bytes = new Map<string, Uint8Array>()
  let n = 0
  const { client } = setup(async (url, init) => {
    const u = new URL(String(url))
    expect(u.origin).toBe('https://www.googleapis.com')
    expect(u.search).not.toContain('test-only')
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer test-only')
    const id = u.pathname.split('/').at(-1)!
    if (id === 'about') return Response.json({ user: { permissionId: 'account' } })
    if (!init?.method) {
      if (id === 'files') {
        const query = u.searchParams.get('q')!
        const result = [...files.values()].filter(
          (f) =>
            !f.trashed &&
            f.spaces?.includes(u.searchParams.get('spaces')!) &&
            [...query.matchAll(/key='([^']+)' and value='([^']+)'/g)].every(
              (m) => f.appProperties?.[m[1]!] === m[2],
            ),
        )
        return Response.json({ files: result })
      }
      if (!files.has(id)) return new Response(null, { status: 404 })
      if (u.searchParams.get('alt') === 'media') return new Response(new Uint8Array(bytes.get(id)!))
      return Response.json(files.get(id))
    }
    if (init.method === 'DELETE') {
      files.delete(id)
      return new Response(null, { status: 204 })
    }
    const key = init.method === 'POST' ? String(++n) : id
    let meta: Partial<DriveFile>
    if (init.body instanceof Blob) {
      const boundary = new Headers(init.headers).get('content-type')!.split('boundary=')[1]!
      const parts = (await init.body.text()).split('--' + boundary)
      meta = JSON.parse(parts[1]!.split('\r\n\r\n')[1]!)
      bytes.set(key, new TextEncoder().encode(parts[2]!.split('\r\n\r\n')[1]!.slice(0, -2)))
    } else meta = JSON.parse(String(init.body))
    const hidden = meta.parents?.includes('appDataFolder')
    const entry: DriveFile = {
      id: key,
      name: '',
      mimeType: '',
      spaces: [hidden ? 'appDataFolder' : 'drive'],
      capabilities: { canTrash: !hidden, canDelete: true },
      ...files.get(key),
      ...meta,
    }
    files.set(key, entry)
    return Response.json(entry)
  })
  return { files, client, store: new DriveStorage(client) }
}
it('mock CRUD and immutable layout distinguish duplicate names and both Drive spaces', async () => {
  const { files, client, store } = service()
  await client.create({ name: 'Quiz Studio', mimeType: 'application/vnd.google-apps.folder' })
  const layout = await store.library()
  expect((await store.library()).root.id).toBe(layout.root.id)
  expect(files.size).toBe(4)
  const body = new Blob(['Đề số 1'])
  const deck = await store.put('deck', 'q1', 'same.md', body)
  expect(deck.parents).toEqual([layout.decks.id])
  expect((await store.put('deck', 'q1', 'same.md', body)).id).toBe(deck.id)
  expect((await store.put('deck', 'q2', 'same.md', body)).id).not.toBe(deck.id)
  await expect(store.put('deck', 'q1', 'same.md', new Blob(['different']))).rejects.toMatchObject({
    code: 'conflict',
  })
  const asset = await store.put('asset', 'a', 'a.png', new Blob(['pixels'], { type: 'image/png' }))
  expect(asset.parents).toEqual([layout.assets.id])
  expect(new TextDecoder().decode(await store.read('asset', 'a'))).toBe('pixels')
  const batch = await store.put('batch', 'b', 'batch-b.json', new Blob(['{}']))
  expect(batch.spaces).toEqual(['appDataFolder'])
  expect(new TextDecoder().decode(await store.read('batch', 'b'))).toBe('{}')
  await client.remove(batch.id)
  await expect(client.metadata(batch.id)).rejects.toMatchObject({ code: 'missing' })
  const scratch = await client.create({ name: 'scratch', mimeType: 'text/plain' }, body)
  await client.update(
    scratch.id,
    { name: 'renamed' },
    new Blob(['updated'], { type: 'text/plain' }),
  )
  expect((await client.metadata(scratch.id)).name).toBe('renamed')
  expect(new TextDecoder().decode(await client.download(scratch.id))).toBe('updated')
  await client.remove(scratch.id)
  expect(files.get(scratch.id)?.trashed).toBe(true)
  files.set('duplicate', { ...deck, id: 'duplicate' })
  await expect(store.read('deck', 'q1')).rejects.toMatchObject({ code: 'conflict' })
})

it('discovers immutable batch ids through paginated Drive metadata and reads their bytes', async () => {
  const { client, files } = service()
  const remote = new DriveRemote('account', client, new AbortController().signal)
  const id = crypto.randomUUID()
  const body = new Blob(['{"schemaVersion":1}'])
  await remote.put('batch', id, body)
  await remote.put('batch', id, body)
  expect(await remote.list()).toMatchObject([{ id }])
  expect(files.size).toBe(1)
  expect(await remote.get('batch', id)).toEqual(new Uint8Array(await body.arrayBuffer()))
  await expect(remote.audit(['deck/missing'])).rejects.toThrow()
  const batch = [...files.values()][0]!
  files.set(batch.id, { ...batch, sha256Checksum: 'corrupt' })
  await expect(remote.list()).rejects.toThrow()
})

it.each(['batch', 'deck', 'asset'] as const)(
  'identifies missing %s without creating replacement files',
  async (kind) => {
    const { client, files } = service()
    const remote = new DriveRemote('account', client, new AbortController().signal)
    await expect(remote.get(kind, 'gone')).rejects.toMatchObject({ kind })
    if (kind !== 'batch')
      await expect(remote.audit([kind + '/gone'])).rejects.toMatchObject({ kind })
    expect(files.size).toBe(0)
  },
)

it('rechecks a transient empty listing and never retries a permission denial as missing data', async () => {
  const { client, store } = service()
  const remote = new DriveRemote('account', client, new AbortController().signal)
  await store.put('deck', 'd', 'd.md', new Blob(['text']))
  const listing = vi.spyOn(client, 'list').mockResolvedValueOnce([])
  expect(new TextDecoder().decode(await remote.get('deck', 'd'))).toBe('text')
  expect(listing).toHaveBeenCalledTimes(2)
  const denied = setup(async () => new Response(null, { status: 403 }))
  await expect(
    new DriveRemote('account', denied.client, denied.controller.signal).get('deck', 'd'),
  ).rejects.toMatchObject({ code: 'forbidden' })
})

const markdown = readFileSync('fixtures/single-choice.md', 'utf8')
async function installation(client: DriveClient) {
  const accountId = crypto.randomUUID()
  const scope = { kind: 'account' as const, accountId }
  const repo = await openWorkspace(scope)
  const local = required(repo.sync.local)
  const signal = new AbortController().signal
  const remote = new DriveRemote(accountId, client, signal)
  const engine = new SyncEngine(local, remote, signal)
  return { repo, local, scope, remote, run: () => engine.sync() }
}
it.each([true, false])(
  'resets two replicas, isolates offline edits and permits new work (hidden deleted %s)',
  async (full) => {
    const { client, files } = service()
    const a = await installation(client),
      b = await installation(client)
    const owner = vi.spyOn(client, 'about')
    owner.mockResolvedValue({ permissionId: a.scope.accountId })
    await a.repo.library.publish(markdown)
    await a.run()
    await b.run()
    await b.repo.settings.patch({ shuffleQuestions: true })
    const play = await b.repo.sessions.start('clock-01')
    await play.select(['B'])
    await play.pause()
    const pending = (await b.repo.sync.pending()).length
    for (const [id, file] of files) if (full || file.spaces?.includes('drive')) files.delete(id)
    await a.run()
    expect(await a.repo.library.list()).toHaveLength(0)
    expect(await a.remote.list()).toHaveLength(0)
    expect((await a.local.state())?.archives?.length).toBe(1)
    await a.run()
    await a.repo.library.publish(markdown.replace('clock-01', 'new-clock'))
    await a.run()
    owner.mockResolvedValue({ permissionId: b.scope.accountId })
    await b.run()
    await b.run()
    expect((await b.repo.library.list()).map((d) => d.deckId)).toEqual(['new-clock'])
    expect(await b.repo.sync.pendingCount()).toBe(0)
    const copies = required((await b.local.state())?.archives)
    expect(copies).toHaveLength(1)
    const entry = required(copies[0])
    expect(entry.pending).toBe(pending)
    const file = await b.local.archiveFile(entry.key, true)
    const { meta } = await unpack(b.scope, file)
    expect(meta.events.some((e) => e.op === 'checkpoint')).toBe(true)
    expect(meta.events.some((e) => e.op === 'publish')).toBe(true)
    await expect(unpack(a.scope, file)).rejects.toThrow()
    expect(await b.remote.list()).toHaveLength(1)
    a.repo.close()
    b.repo.close()
    // Simulate a clean installation in the same account and import the detached work.
    await Dexie.delete(databaseName(b.scope))
    const restored = await openWorkspace(b.scope)
    expect(await restored.backup.importFile(file)).toBe(meta.events.length)
    expect(await restored.backup.importFile(file)).toBe(0)
    const start = required(meta.events.find((e) => e.op === 'start'))
    expect((await restored.sessions.get(required(start.entityId[0]))).answers).toMatchObject({
      Q001: ['B'],
    })
    restored.close()
  },
)
it('does not reset after partial file loss, failed authorization or a failed archive', async () => {
  const { files, client } = service()
  const a = await installation(client)
  await a.repo.library.publish(markdown)
  await a.repo.library.publish(markdown.replace('clock-01', 'second'))
  await a.run()
  const decks = [...files].filter(([, f]) => f.appProperties?.kind === 'deck')
  files.delete(required(decks[0])[0])
  await expect(a.run()).rejects.toMatchObject({ kind: 'deck' })
  expect(await a.repo.library.list()).toHaveLength(2)
  files.delete(required(decks[1])[0])
  await expect(a.run()).rejects.toMatchObject({ kind: 'deck' })
  expect(await a.repo.library.list()).toHaveLength(2)
  const state = required(await a.local.state())
  const fail = vi
    .spyOn(a.local, 'save')
    .mockRejectedValueOnce(new DOMException('quota', 'QuotaExceededError'))
  const stop = new AbortController()
  await expect(
    a.local.resetAfterDeletion(required(state.batches), stop.signal),
  ).rejects.toMatchObject({ name: 'QuotaExceededError' })
  fail.mockRestore()
  expect(await a.local.state()).toEqual(state)
  expect(await a.repo.library.list()).toHaveLength(2)
  stop.abort()
  await expect(a.local.resetAfterDeletion(required(state.batches), stop.signal)).rejects.toThrow()
  expect(await a.repo.library.list()).toHaveLength(2)
  a.repo.close()
})

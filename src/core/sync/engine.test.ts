import 'fake-indexeddb/auto'
import { expect, it, afterEach, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { SyncEngine } from './engine'
import { statistics, all } from '@/core/progress/learning'
import { type Kind, encode } from './protocol'
import { hash, required } from '@/data/repositories/store'
import { openWorkspace } from '@/data/repositories'
import { ProgressRepository } from '@/data/repositories/progress'
import { DriveError } from '@/services/drive/client'
const md = readFileSync('fixtures/mixed-quiz.md', 'utf8'),
  deck = 'shop-math'
class Fake {
  files = new Map<string, Uint8Array>()
  audit?: (expected: string[]) => Promise<void>
  lost = false
  failure?: DriveError
  async list() {
    if (this.failure) throw this.failure
    return Promise.all(
      [...this.files]
        .reverse()
        .filter(([k]) => k.startsWith('batch/'))
        .map(async ([k, data]) => ({ id: k.slice(6), digest: await hash(data) })),
    )
  }
  async get(kind: Kind, id: string) {
    return required(this.files.get(kind + '/' + id))
  }
  async put(kind: Kind, id: string, data: Blob) {
    const key = kind + '/' + id,
      bytes = new Uint8Array(await data.arrayBuffer())
    const old = this.files.get(key)
    if (old) expect(bytes).toEqual(old)
    this.files.set(key, bytes)
    if (this.lost && kind === 'batch') {
      this.lost = false
      throw new DriveError('network')
    }
  }
}
let now = 0
const close: Array<() => void> = []
afterEach(() => {
  close.splice(0).forEach((f) => f())
  vi.restoreAllMocks()
  now = 0
})
async function device(remote: Fake, accountId = crypto.randomUUID()) {
  const repo = await openWorkspace(
    { kind: 'account', accountId },
    { clock: { now: () => now, wall: () => now } },
  )
  close.push(repo.close)
  const signal = new AbortController()
  const local = required(repo.sync.local)
  const engine = new SyncEngine(
    local,
    {
      accountId,
      list: () => remote.list(),
      audit: async (expected) => {
        await remote.audit?.(expected)
      },
      get: remote.get.bind(remote),
      put: (kind, id, bytes) => remote.put(kind, id, bytes),
    },
    signal.signal,
  )
  return { ...repo, accountId, local, signal, run: () => engine.sync() }
}
it('hands a shuffled revision across three installations and restores canonical history on a fourth', async () => {
  const cloud = new Fake(),
    win = await device(cloud),
    android = await device(cloud),
    ios = await device(cloud)
  const png = new Uint8Array(readFileSync('public/icon-192.png'))
  const input = md.replace('Một tá', '![Hình](a.png) Một tá')
  const original = await win.library.publish(input, new Map([['a.png', png]]))
  await win.settings.patch({ mode: 'practice', shuffleQuestions: true, shuffleOptions: true })
  const start = await win.sessions.start(deck, {
    seed: 54,
    shuffleOptions: true,
    shuffleQuestions: true,
    limitMs: 60000,
  })
  await start.goTo('Q009')
  await start.select(['B'])
  await start.bookmark(true)
  await start.check()
  now = 8100
  await start.goTo('Q002')
  await start.toggle('wed')
  const first = await start.pause()
  await win.run()
  now += 90000
  await android.run()
  expect(await android.sessions.get(first.sessionId)).toEqual(first)
  const middle = await android.sessions.resume(first.sessionId)
  await middle.toggle('tue')
  await middle.check()
  await middle.goTo('Q007')
  now += 2300
  const second = await middle.pause()
  expect(second.elapsedMs).toBe(10400)
  await android.progress.rate(deck, 'Q009', false)
  await android.run()
  const revision = await win.library.publish(
    input.replace('Sổ bán hàng', 'Cửa hàng'),
    new Map([['a.png', png]]),
    original.deckRevisionId,
  )
  await win.run()
  await ios.run()
  expect(await ios.sessions.get(first.sessionId)).toEqual(second)
  const end = await ios.sessions.resume(first.sessionId)
  await end.select(['A'])
  now += 1000
  const result = await end.submit()
  expect(result).toMatchObject({
    elapsedMs: 11400,
    totalEarned: 3,
    totalMax: 5,
    deckRevisionId: original.deckRevisionId,
    questionOrder: first.questionOrder,
    optionOrder: first.optionOrder,
  })
  await ios.run()
  const fresh = await device(cloud)
  const report = async (d: typeof win) =>
    statistics(await d.progress.studyData(), all, '', '', '2026-01-01T00:00:00Z', 'UTC')
  const baseline = await report(ios)
  for (const d of [win, android, ios, fresh]) {
    await d.run()
    await d.run()
    expect(await d.progress.history(deck)).toEqual([result])
    expect((await d.library.revision(deck)).deckRevisionId).toBe(revision.deckRevisionId)
    const old = await d.library.revision(deck, original.deckRevisionId)
    expect(new TextDecoder().decode(old.deck.markdownBytes)).toBe(input)
    expect(await hash(required((await d.library.files(old)).get('a.png')))).toBe(await hash(png))
    expect(await d.sessions.bookmarks(deck)).toMatchObject([{ questionId: 'Q009' }])
    expect(await d.settings.study()).toEqual(await win.settings.study())
    await d.progress.rebuild(deck)
    expect((await d.progress.summary(deck)).wrongQuestions).toEqual(['Q009'])
    expect(await report(d)).toEqual(baseline)
    expect((await d.progress.studyData()).ratings).toHaveLength(1)
    expect(await d.sync.pending()).toEqual([])
    expect((await d.sync.events()).map((e) => e.eventId).sort()).toEqual(
      (await ios.sync.events()).map((e) => e.eventId).sort(),
    )
  }
})
it('keeps a submitted attempt and the same batch across an auth outage and a process restart after upload', async () => {
  const cloud = new Fake(),
    a = await device(cloud)
  await a.library.publish(md)
  await a.run()
  cloud.failure = new DriveError('authorization')
  await expect(a.run()).rejects.toMatchObject({ code: 'authorization' })
  const h = await a.sessions.start(deck)
  await h.select(['A'])
  const attempt = await h.submit()
  await expect(a.run()).rejects.toMatchObject({ code: 'authorization' })
  expect((await a.local.info()).pending).toBeGreaterThan(0)
  cloud.failure = undefined
  const put = cloud.put.bind(cloud)
  cloud.put = async (k, id, bytes) => {
    await put(k, id, bytes)
    if (k === 'batch') a.signal.abort()
  }
  await expect(a.run()).rejects.toThrow()
  const pending = await a.sync.pending()
  expect(pending.length).toBeGreaterThan(0)
  expect(cloud.files.has('batch/' + pending[0]!.batchId)).toBe(true)
  a.close()
  cloud.put = put
  const same = await device(cloud, a.accountId)
  expect(await same.sync.pending()).toEqual(pending)
  const other = await device(new Fake())
  expect(await other.library.list()).toEqual([])
  expect(await other.sync.pending()).toEqual([])
  await same.run()
  const restored = await device(cloud)
  for (const d of [same, restored]) {
    await d.run()
    expect(await d.progress.history(deck)).toEqual([attempt])
    expect((await d.progress.summary(deck)).correct).toBe(1)
    expect(await d.sync.pending()).toEqual([])
  }
  expect(await cloud.list()).toHaveLength(2)
})
async function pair() {
  const remote = new Fake(),
    a = await device(remote),
    b = await device(remote)
  const revision = await a.library.publish(md)
  const h = await a.sessions.start(deck)
  await h.pause()
  await a.run()
  await b.run()
  return { remote, a, b, revision, id: h.sessionId }
}
it('restores shuffled order, cursor, flags and elapsed, completes remotely and applies duplicate submissions exactly once', async () => {
  const remote = new Fake(),
    a = await device(remote),
    b = await device(remote)
  await a.library.publish(md)
  const start = await a.sessions.start(deck, {
    shuffleOptions: true,
    shuffleQuestions: true,
    seed: 12,
  })
  await start.goTo('Q009')
  await start.toggle('A')
  await start.bookmark(true)
  await start.check()
  now = 8123
  await start.goTo('Q002')
  const saved = await start.pause()
  await a.settings.patch({ mode: 'exam' })
  await a.progress.rate(deck, 'Q009', true)
  await a.library.patch(deck, { folder: 'shop' })
  await a.run()
  expect(await remote.list()).toHaveLength(1)
  await b.run()
  expect(await b.sessions.get(saved.sessionId)).toEqual(saved)
  expect(await b.sessions.bookmarks(deck)).toHaveLength(1)
  expect(await b.settings.study()).toEqual(await a.settings.study())
  expect((await b.library.list())[0]?.folder).toBe('shop')
  const h = await b.sessions.resume(saved.sessionId)
  await h.select(['tue', 'wed'])
  const attempt = await h.submit()
  await b.run()
  const dup = crypto.randomUUID()
  await remote.put('batch', dup, await encode(dup, await b.sync.events()))
  await a.run()
  await a.run()
  const c = await device(remote)
  await c.run()
  for (const d of [a, b, c]) {
    expect(await d.progress.history(deck)).toEqual([attempt])
    expect(await d.progress.summary(deck)).toEqual(await b.progress.summary(deck))
    expect(await d.sync.pending()).toHaveLength(0)
    expect((await d.sessions.get(saved.sessionId)).status).toBe('submitted')
  }
})
it('unions two offline decks and attempts', async () => {
  const remote = new Fake(),
    a = await device(remote),
    b = await device(remote)
  for (const [d, id] of [
    [a, deck],
    [b, 'second'],
  ] as const) {
    await d.library.publish(md.replace(deck, id))
    const run = await d.sessions.start(id)
    await run.select([id === deck ? 'A' : 'B'])
    await run.submit()
  }
  await Promise.all([a.run(), b.run()])
  await a.run()
  await b.run()
  for (const d of [a, b]) {
    expect(await d.library.list()).toHaveLength(2)
    expect(await d.progress.history(deck)).toHaveLength(1)
    expect(await d.progress.history('second')).toHaveLength(1)
    expect((await d.progress.summary(deck)).correct).toBe(1)
    expect((await d.progress.summary('second')).wrongQuestions).toEqual(['Q009'])
    expect(await d.sync.pending()).toEqual([])
  }
})
it('preserves conflicting answers, forks both branches, rejects stale resolutions', async () => {
  const { a, b, id } = await pair()
  const left = await a.sessions.resume(id),
    right = await b.sessions.resume(id)
  now = 8
  await left.select(['A'])
  await left.pause()
  now = 12
  await right.select(['B'])
  await right.pause()
  await a.run()
  await b.run()
  await a.run()
  const conflict = required((await a.sync.conflicts())[0])
  expect(await b.sync.conflicts()).toEqual([conflict])
  expect(conflict.reason).toContain('Sổ bán hàng')
  expect(conflict.choices?.map((c) => c.label)).toEqual(
    expect.arrayContaining([
      expect.stringContaining('Câu 1 → A'),
      expect.stringContaining('Câu 1 → B'),
    ]),
  )
  await a.local.resolve(conflict, conflict.headEventIds[0]!, true)
  await expect(a.local.resolve(conflict, conflict.headEventIds[0]!)).rejects.toThrow()
  await a.run()
  await b.run()
  for (const d of [a, b]) {
    const sessions = await d.sessions.active()
    expect(sessions.map((s) => s.elapsedMs).sort((x, y) => x - y)).toEqual([8, 12])
    expect(sessions.map((s) => s.answers.Q009?.[0]).sort()).toEqual(['A', 'B'])
    expect(await d.sync.conflicts()).toEqual([])
  }
})
it('merges independent answers, keeps max elapsed and replays multi-parent checkpoints', async () => {
  const { a, b, id, remote } = await pair()
  const x = await a.sessions.resume(id),
    y = await b.sessions.resume(id)
  now = 8
  await x.select(['A'])
  await x.pause()
  now = 12
  await y.goTo('Q007')
  await y.select(['A'])
  await y.pause()
  await a.run()
  await b.run()
  await a.run()
  expect(await a.sessions.get(id)).toMatchObject({
    answers: { Q009: ['A'], Q007: ['A'] },
    elapsedMs: 12,
  })
  await (await b.sessions.resume(id)).submit()
  await b.run()
  const c = await device(remote)
  await c.run()
  expect((await c.progress.summary(deck)).correct).toBe(2)
})
it('preserves both deck revisions, pins old sessions and masks stale edits after deletion', async () => {
  const { a, b, id, revision, remote } = await pair()
  for (const [d, n] of [
    [a, 13],
    [b, 14],
  ] as const)
    await d.library.publish(md.replace('12', String(n)), new Map(), revision.deckRevisionId)
  await a.run()
  await b.run()
  await a.run()
  const conflict = required((await b.sync.conflicts())[0])
  expect(conflict.choices).toHaveLength(2)
  await b.local.resolve(conflict, conflict.headEventIds[0]!)
  await b.run()
  await a.run()
  expect((await a.sessions.get(id)).deckRevisionId).toBe(revision.deckRevisionId)
  const current = await a.library.revision(deck)
  expect(current.contentHashes.Q009).not.toBe(revision.contentHashes.Q009)
  await a.library.setDeleted(deck, true)
  await b.library.publish(md.replace('12', '15'), new Map(), current.deckRevisionId)
  await a.run()
  await b.run()
  await a.run()
  const c = await device(remote)
  await c.run()
  expect(await c.library.list()).toEqual([])
  expect(await c.sync.conflicts()).toHaveLength(1)
  expect((await c.sessions.get(id)).deckRevisionId).toBe(revision.deckRevisionId)
})
it('keeps durable batch id on lost response, expired auth and outage; isolates accounts', async () => {
  const remote = new Fake(),
    a = await device(remote)
  await a.library.publish(md)
  remote.lost = true
  await expect(a.run()).rejects.toThrow()
  const row = required((await a.sync.pending())[0])
  expect(row.batchId).toBe((await remote.list())[0]?.id)
  for (const code of ['authorization', 'network'] as const) {
    remote.failure = new DriveError(code)
    await expect(a.run()).rejects.toMatchObject({ code })
    expect(await a.sync.pending()).toEqual([row])
  }
  remote.failure = undefined
  expect(
    () => new SyncEngine(a.local, Object.assign(remote, { accountId: 'wrong' }), a.signal.signal),
  ).toThrow()
  await a.run()
  expect(await a.sync.pending()).toEqual([])
  expect(await remote.list()).toHaveLength(1)
})
it('rolls back failed projection and cursor, retries safely and refuses unsupported schemas', async () => {
  const { a, b, id, remote } = await pair()
  await (await a.sessions.resume(id)).submit()
  await a.run()
  const before = await b.local.state()
  vi.spyOn(ProgressRepository.prototype, 'rebuild').mockRejectedValueOnce(new Error('disk'))
  await expect(b.run()).rejects.toThrow('disk')
  expect(await b.local.state()).toEqual(before)
  expect(await b.progress.history(deck)).toEqual([])
  await b.run()
  expect(await b.progress.history(deck)).toHaveLength(1)
  await remote.put('batch', crypto.randomUUID(), new Blob(['{"schemaVersion":2}']))
  await expect(b.run()).rejects.toThrow()
  expect(await b.progress.history(deck)).toHaveLength(1)
})
it('rejects broken downloads without acknowledging them and recovers on retry', async () => {
  const remote = new Fake(),
    a = await device(remote)
  await a.library.publish(md)
  await a.run()
  const key = required([...remote.files.keys()].find((k) => k.startsWith('deck/')))
  const bytes = required(remote.files.get(key))
  const interrupted = vi.spyOn(remote, 'get').mockRejectedValueOnce(new DriveError('network'))
  const b = await device(remote)
  const prior = await b.local.state()
  await expect(b.run()).rejects.toMatchObject({ code: 'network' })
  expect(await b.local.state()).toEqual(prior)
  expect(interrupted).toHaveBeenCalledOnce()
  remote.files.delete(key)
  await expect(b.run()).rejects.toThrow()
  remote.files.set(key, bytes.slice(0, 10))
  await expect(b.run()).rejects.toThrow()
  expect(await b.local.state()).toEqual(prior)
  expect(await b.library.list()).toEqual([])
  remote.files.set(key, bytes)
  await b.run()
  const state = await b.local.state()
  const batch = required([...remote.files.keys()].find((k) => k.startsWith('batch/')))
  remote.files.delete(batch)
  await expect(b.run()).rejects.toThrow()
  expect(await b.local.state()).toEqual(state)
  expect(await b.library.list()).toHaveLength(1)
})
it('rejects invalid JSON and correctly hashed events with invalid payloads before applying a valid batch', async () => {
  const remote = new Fake(),
    a = await device(remote),
    b = await device(remote)
  await a.library.publish(md)
  await a.run()
  const id = crypto.randomUUID()
  await remote.put('batch', id, new Blob(['{']))
  await expect(b.run()).rejects.toThrow()
  remote.files.delete('batch/' + id)
  const original = required((await a.sync.events())[0])
  const fields = {
    ...original,
    digest: undefined,
    eventId: crypto.randomUUID(),
    entityKind: 'bookmark' as const,
    entityId: [deck, 'Q001'],
    op: 'set' as const,
    payload: { present: true, unexpected: 'invalid' },
    requires: [original.eventId],
  }
  await remote.put('batch', id, await encode(id, [{ ...fields, digest: await hash(fields) }]))
  await expect(b.run()).rejects.toThrow()
  expect(await b.sync.events()).toEqual([])
  remote.files.delete('batch/' + id)
  await b.run()
  expect(await b.sync.events()).toHaveLength(1)
})
it('never reopens submitted sessions and unions simultaneous submissions', async () => {
  const { a, b, id } = await pair()
  for (const d of [a, b]) await (await d.sessions.resume(id)).submit()
  await a.run()
  await b.run()
  await a.run()
  const conflict = required((await a.sync.conflicts())[0])
  await a.local.resolve(conflict, conflict.headEventIds[0]!)
  await a.run()
  await b.run()
  expect(await b.progress.history(deck)).toHaveLength(2)
  await expect(b.sessions.resume(id)).rejects.toThrow()
})

it('imports guest assets and history only after consent, dedupes repeated imports and restores images', async () => {
  const guest = await openWorkspace()
  close.push(guest.close)
  const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
  await guest.library.publish(
    md.replace('Một tá', '![ảnh](a.png)\n\nMột tá'),
    new Map([['a.png', png]]),
  )
  await (await guest.sessions.start(deck)).submit()
  const remote = new Fake(),
    a = await device(remote),
    b = await device(remote)
  await a.run()
  expect(remote.files.size).toBe(0)
  expect(await a.sync.mergeGuest(a.signal.signal)).toBeGreaterThan(0)
  expect(await a.sync.mergeGuest(a.signal.signal)).toBe(0)
  await a.run()
  const asset = [...remote.files.keys()].find((k) => k.startsWith('asset/'))!
  remote.files.delete(asset)
  await expect(b.run()).rejects.toThrow()
  expect(await b.library.list()).toEqual([])
  remote.files.set(asset, png)
  await b.run()
  expect((await b.library.files(await b.library.revision(deck))).get('a.png')).toEqual(png)
  expect(await b.progress.history(deck)).toEqual(await guest.progress.history(deck))
  expect(await guest.sync.pending()).not.toHaveLength(0)
})
it('preserves submission and allows a concurrent unfinished branch to continue separately', async () => {
  const { a, b, id } = await pair()
  await (await a.sessions.resume(id)).submit()
  const handle = await b.sessions.resume(id)
  await handle.select(['B'])
  await handle.pause()
  await b.run()
  await a.run()
  const conflict = required((await a.sync.conflicts())[0])
  const complete = required(conflict.choices?.find((o) => o.submitted))
  await a.local.resolve(conflict, complete.id, true)
  await a.run()
  await b.run()
  expect((await b.sessions.get(id)).status).toBe('submitted')
  expect(await b.sessions.active()).toMatchObject([{ answers: { Q009: ['B'] } }])
  expect(await b.progress.history(deck)).toHaveLength(1)
})
it('converges on bookmark tombstones, review history, attempt visibility and independent settings', async () => {
  const { a, b, id, remote } = await pair()
  const x = await a.sessions.resume(id),
    y = await b.sessions.resume(id)
  await x.bookmark(true)
  await y.bookmark(false)
  await x.pause()
  await y.pause()
  await a.settings.patch({ mode: 'exam' })
  await b.settings.patch({ shuffleOptions: true })
  await a.progress.rate(deck, 'Q009', true)
  await b.progress.rate(deck, 'Q009', false)
  await a.run()
  await b.run()
  await a.run()
  const result = await (await b.sessions.resume(id)).submit()
  await b.run()
  await a.run()
  await a.progress.setDeleted(result.attemptId, true)
  await a.run()
  const c = await device(remote)
  await c.run()
  await b.run()
  for (const d of [a, b, c]) {
    expect(await d.sessions.bookmarks(deck)).toEqual([])
    expect(await d.settings.study()).toMatchObject({ mode: 'exam', shuffleOptions: true })
    expect(await d.progress.history(deck)).toEqual([])
    expect(await d.progress.summary(deck)).toEqual(await a.progress.summary(deck))
  }
  await b.progress.setDeleted(result.attemptId, false)
  await b.run()
  await c.run()
  expect(await c.progress.history(deck)).toEqual([result])
})
it('rejects incomplete dependency sets, recovers reversed batches and limits batch sizes', async () => {
  const remote = new Fake(),
    a = await device(remote),
    b = await device(remote)
  await a.library.publish(md)
  const s = await a.sessions.start(deck)
  for (let i = 0; i < 102; i++) await s.checkpoint()
  await s.submit()
  await a.run()
  const list = await remote.list()
  expect(list.length).toBe(2)
  const first = 'batch/' + list[1]!.id,
    bytes = remote.files.get(first)!
  remote.files.delete(first)
  await expect(b.run()).rejects.toThrow()
  expect(await b.local.state()).toBeUndefined()
  remote.files.set(first, bytes)
  await b.run()
  expect(await b.progress.history(deck)).toHaveLength(1)
})

it('resumes question 25 after a new revision, retains the old grading and marks edited questions for review', async () => {
  const remote = new Fake(),
    a = await device(remote),
    b = await device(remote)
  const source =
    md.split('## Q009')[0] +
    Array.from(
      { length: 30 },
      (_, i) =>
        '## Q' +
        (i + 1) +
        '\ntype: single\n\nCâu ' +
        (i + 1) +
        '?\n\n- [x] A. Có\n- [ ] B. Không\n\n',
    ).join('')
  const rev = await a.library.publish(source)
  const handle = await a.sessions.start(deck, { shuffleOptions: true, shuffleQuestions: true })
  const current = (await a.sessions.get(handle.sessionId)).questionOrder[24]!
  await handle.goTo(current)
  await handle.select(['A'])
  await handle.bookmark(true)
  const saved = await handle.pause()
  await a.run()
  const next = await a.library.publish(
    source.replaceAll('[x] A', '[ ] A').replaceAll('[ ] B', '[x] B'),
    new Map(),
    rev.deckRevisionId,
  )
  await a.run()
  await b.run()
  expect(await b.sessions.get(handle.sessionId)).toEqual(saved)
  const attempt = await (await b.sessions.resume(handle.sessionId)).submit()
  expect(attempt.totalEarned).toBe(1)
  await b.run()
  await a.run()
  expect((await a.progress.summary(deck)).needsReview).toContain(current)
  const fresh = await a.sessions.start(deck)
  expect((await a.sessions.get(fresh.sessionId)).deckRevisionId).toBe(next.deckRevisionId)
  fresh.dispose()
})
it('replays concurrent ratings, retains both grades and produces stable statistics on three devices', async () => {
  const { a, b, id, remote } = await pair()
  const run = await a.sessions.resume(id)
  await run.select(['A'])
  await run.submit()
  await a.progress.rate(deck, 'Q009', true)
  await b.progress.rate(deck, 'Q009', false)
  await a.run()
  await b.run()
  await a.run()
  const c = await device(remote)
  const report = async (d: typeof a) => {
    const data = await d.progress.studyData()
    expect(data.ratings).toHaveLength(2)
    expect(data.items[0]?.questions[0]?.review).toMatchObject({
      algorithmVersion: 1,
      intervalDays: 1,
    })
    return {
      schedule: data.items[0]?.questions[0]?.review,
      report: statistics(data, all, '', '', '2026-01-01T00:00:00Z', 'UTC'),
    }
  }
  const baseline = await report(a)
  expect(baseline.report.total).toMatchObject({ attempts: 1, correct: 1, ratings: 2 })
  for (const d of [a, b, c]) {
    await d.run()
    await d.run()
    await d.progress.rebuild(deck)
    expect(await report(d)).toEqual(baseline)
    expect(await d.sync.pending()).toEqual([])
  }
})
it('restores a deleted deck explicitly after resolving the competing offline revision', async () => {
  const { a, b, revision, remote } = await pair()
  await a.library.setDeleted(deck, true)
  await b.library.publish(md.replace('12', '13'), new Map(), revision.deckRevisionId)
  await a.run()
  await b.run()
  const conflict = required((await b.sync.conflicts())[0])
  await b.local.resolve(
    conflict,
    required(conflict.choices?.find((c) => c.label.startsWith('Đã xóa'))).id,
  )
  await b.library.setDeleted(deck, false)
  await b.run()
  const c = await device(remote)
  await c.run()
  expect(await c.library.list()).toHaveLength(1)
  expect((await c.library.revision(deck)).deckRevisionId).toBe(revision.deckRevisionId)
})

it('allows an empty first sync but blocks stale writers after Drive history disappears', async () => {
  const cloud = new Fake(),
    a = await device(cloud)
  await a.run()
  expect((await a.local.state())?.lastSuccessAt).toBeTruthy()
  await a.library.publish(md)
  await a.run()
  await a.settings.patch({ shuffleOptions: true })
  const pending = await a.sync.pending()
  expect(pending.length).toBeGreaterThan(0)
  cloud.files.clear()
  await expect(a.run()).rejects.toMatchObject({ kind: 'batch' })
  expect(cloud.files.size).toBe(0)
  expect(await a.sync.pending()).toEqual(pending)
})
it('checks old files before publishing pending writes, then resumes after recovery', async () => {
  const cloud = new Fake(),
    a = await device(cloud)
  await a.library.publish(md)
  await a.run()
  await a.settings.patch({ shuffleQuestions: true })
  const pending = await a.sync.pending(),
    size = cloud.files.size
  cloud.audit = async (ids) => {
    if (ids.length) throw new Error('missing asset')
  }
  await expect(a.run()).rejects.toThrow('missing asset')
  expect(await a.sync.pending()).toEqual(pending)
  expect(cloud.files.size).toBe(size)
  cloud.audit = async () => {}
  await a.run()
  expect(await a.sync.pending()).toEqual([])
})

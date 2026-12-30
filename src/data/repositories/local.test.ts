import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { readFileSync } from 'node:fs'
import { afterEach, expect, it } from 'vitest'
import { Store } from './store'
import { openWorkspace } from './index'
import { LocalDatabase, databaseName } from '../db/database'
import { v1 } from '../migrations/schema'
import type { Scope } from '../db/model'
import { projectHistory } from '@/core/progress/engine'
import { QuizEngine } from '@/core/quiz/engine'

const md = readFileSync('fixtures/mixed-quiz.md', 'utf8')
const deckId = 'shop-math'
const scope: Scope = { kind: 'guest' }
const account: Scope = { kind: 'account', accountId: 'account-a' }
const other: Scope = { kind: 'account', accountId: 'account-b' }
let now = 0
const clock = { now: () => now, wall: () => now }
const close: (() => void)[] = []
async function open(profile: Scope = scope) {
  const workspace = await openWorkspace(profile, { clock })
  close.push(workspace.close)
  return workspace
}
async function seed() {
  const repo = await open()
  const revision = await repo.library.publish(md)
  return { repo, revision }
}
afterEach(async () => {
  for (const fn of close.splice(0)) fn()
  for (const profile of [scope, account, other]) await Dexie.delete(databaseName(profile))
  now = 0
})
it('persists selections, removal, cursor, shuffle, markers and time across reopen', async () => {
  const { repo } = await seed()
  const run = await repo.sessions.start(deckId, {
    shuffleQuestions: true,
    shuffleOptions: true,
    seed: 9,
  })
  await run.goTo('Q002')
  await run.toggle('tue')
  await run.toggle('tue')
  expect((await repo.sessions.get(run.sessionId)).answers.Q002).toEqual([])
  await run.select(['wed', 'tue'])
  await run.bookmark(true)
  await run.move(1)
  now = 3750
  const saved = await run.pause()
  repo.close()
  now += 60000
  const reopened = await open()
  expect(reopened.deviceId).toBe(repo.deviceId)
  expect(await reopened.sessions.get(run.sessionId)).toEqual(saved)
  expect(await reopened.sessions.bookmarks(deckId)).toMatchObject([{ questionId: 'Q002' }])
  const resumed = await reopened.sessions.resume(run.sessionId)
  now += 250
  expect((await resumed.checkpoint()).elapsedMs).toBe(4000)
  expect((await resumed.pause()).answers.Q002).toEqual(['tue', 'wed'])
  const events = await reopened.sync.events()
  const outbox = await reopened.sync.pending()
  expect(events).toHaveLength(13)
  expect(events.filter((e) => e.entityKind === 'bookmark')).toHaveLength(1)
  expect(events.filter((e) => e.op === 'checkpoint')).toHaveLength(10)
  expect(outbox.map((e) => e.eventId).sort()).toEqual(events.map((e) => e.eventId).sort())
  expect(
    outbox.every(
      (e) => e.state === 'pending' && e.deviceId === repo.deviceId && e.schemaVersion === 1,
    ),
  ).toBe(true)
})
it('submits once under concurrent calls, rebuilds and respects deletion', async () => {
  const { repo } = await seed()
  const run = await repo.sessions.start(deckId)
  await run.toggle('A')
  await run.move(1)
  await run.toggle('tue')
  now = 900
  const [first, second] = await Promise.all([run.submit(), run.submit()])
  expect(first).toEqual(second)
  expect(first).toMatchObject({ totalEarned: 1, totalMax: 5, elapsedMs: 900 })
  expect(await repo.progress.history(deckId)).toHaveLength(1)
  expect((await repo.sync.pending()).filter((e) => e.operation === 'submit')).toHaveLength(1)
  expect(projectHistory([first, second])).toEqual(projectHistory([first]))
  const summary = await repo.progress.summary(deckId)
  expect(summary).toMatchObject({
    studied: 2,
    answered: 2,
    correct: 1,
    wrong: 1,
    accuracy: 0.5,
    completion: 0.5,
    unseen: ['Q007', 'Q001'],
    wrongQuestions: ['Q002'],
    lastReviewed: first.submittedAt,
  })
  const raw = new LocalDatabase(scope)
  await raw.questionProgress.clear()
  raw.close()
  await repo.progress.rebuild(deckId)
  expect(await repo.progress.summary(deckId)).toEqual(summary)
  await repo.progress.setDeleted(first.attemptId, true)
  const projection = new LocalDatabase(scope)
  await projection.attemptVisibility.clear()
  projection.close()
  await repo.progress.rebuild(deckId)
  expect(await repo.progress.history(deckId)).toEqual([])
  expect((await repo.progress.summary(deckId)).accuracy).toBeNull()
  await repo.progress.setDeleted(first.attemptId, false)
  expect(await repo.progress.summary(deckId)).toEqual(summary)
  await expect(repo.sessions.resume(run.sessionId)).rejects.toThrow()
})
it('pins the original Markdown and keeps old progress separate after a change', async () => {
  const { repo, revision } = await seed()
  const s = await repo.sessions.start(deckId)
  await s.select(['A'])
  const changed = md.replace('Một tá', 'Hai tá')
  await expect(repo.library.publish(changed)).rejects.toThrow()
  const next = await repo.library.publish(changed, new Map(), revision.deckRevisionId)
  expect(next.contentHashes.Q009).not.toBe(revision.contentHashes.Q009)
  expect(next.contentHashes.Q007).toBe(revision.contentHashes.Q007)
  const a = await s.submit()
  const old = await repo.progress.inspect(a.attemptId)
  expect(old.revision.deck.markdownBytes).toEqual(revision.deck.markdownBytes)
  expect(
    new QuizEngine(old.revision.deck, a.deckRevisionId).score(await repo.sessions.get(s.sessionId))
      .totalEarned,
  ).toBe(1)
  expect((await repo.progress.summary(deckId)).studied).toBe(0)
  expect((await repo.library.publish(changed)).deckRevisionId).toBe(next.deckRevisionId)
})
it('rolls back the entire transaction if the outbox cannot be written', async () => {
  const { repo } = await seed()
  const s = await repo.sessions.start(deckId)
  const before = await repo.sync.events()
  const raw = new LocalDatabase(scope)
  await raw.open()
  const store = new Store(raw, repo.deviceId)
  raw.syncOutbox.hook('creating', () => {
    throw new Error('quota')
  })
  await expect(
    store.write(async () => {
      await raw.sessions.update(s.sessionId, { answers: { Q009: ['A'] } })
      await store.append({
        entityKind: 'session',
        entityId: [s.sessionId],
        op: 'checkpoint',
        payload: { answers: { Q009: ['A'] } },
      })
    }),
  ).rejects.toThrow('quota')
  expect((await repo.sessions.get(s.sessionId)).answers).toEqual({})
  expect(await repo.sync.events()).toEqual(before)
  raw.close()
})
it('fences stale tabs and ignores time away after lease expiry', async () => {
  const { repo } = await seed()
  const a = await repo.sessions.start(deckId)
  const second = await open()
  await expect(second.sessions.resume(a.sessionId)).rejects.toThrow()
  now = 700
  await a.checkpoint()
  const b = await second.sessions.resume(a.sessionId, true)
  await expect(a.toggle('B')).rejects.toThrow()
  now += 800
  expect((await b.checkpoint()).elapsedMs).toBe(1500)
  now += 20000
  await expect(b.checkpoint()).rejects.toThrow()
  const c = await repo.sessions.resume(a.sessionId)
  expect((await c.pause()).elapsedMs).toBe(1500)
})
it('does not merge two sessions on the same deck', async () => {
  const { repo } = await seed()
  const otherTab = await open()
  const a = await repo.sessions.start(deckId)
  const b = await otherTab.sessions.start(deckId)
  await a.select(['A'])
  await b.select(['B'])
  const [one, two] = await Promise.all([a.submit(), b.submit()])
  expect(one.attemptId).not.toBe(two.attemptId)
  expect(await repo.progress.history(deckId)).toHaveLength(2)
  expect(await repo.progress.summary(deckId)).toMatchObject({
    studied: 1,
    answered: 2,
    correct: 1,
    wrong: 1,
    accuracy: 0.5,
  })
})
it('keeps tombstones and the original deck for work in progress', async () => {
  const { repo, revision } = await seed()
  const session = await repo.sessions.start(deckId)
  await session.bookmark(true)
  await session.bookmark(false)
  expect(await repo.sessions.bookmarks(deckId)).toHaveLength(0)
  await repo.library.setDeleted(deckId, true)
  expect(await repo.library.list()).toHaveLength(0)
  await expect(repo.sessions.start(deckId)).rejects.toThrow()
  const attempt = await session.submit()
  expect((await repo.progress.inspect(attempt.attemptId)).revision.deckRevisionId).toBe(
    revision.deckRevisionId,
  )
  await repo.library.setDeleted(deckId, false)
  expect(await repo.library.list()).toHaveLength(1)
  expect((await repo.sync.pending()).filter((e) => e.operation === 'delete')).toHaveLength(2)
})
it('rejects a missing parent and never overwrites a concurrent change', async () => {
  const first = await open()
  const second = await open(account)
  await first.settings.patch({ mode: 'exam' })
  await first.settings.patch({ mode: 'practice' })
  const [a, b] = (await first.sync.events()).sort((x, y) => x.revision - y.revision)
  await expect(second.sync.applyRemote(b)).rejects.toThrow()
  await second.settings.patch({ shuffleQuestions: true })
  await expect(second.sync.applyRemote(a)).rejects.toThrow()
  expect((await second.settings.study()).shuffleQuestions).toBe(true)
  expect(await second.sync.events()).toHaveLength(1)
  expect(await second.sync.pending()).toHaveLength(1)
})
it('isolates profiles, applies remote settings once and never echoes to outbox', async () => {
  const { repo } = await seed()
  const a = await open(account),
    b = await open(other)
  expect(await a.library.list()).toHaveLength(0)
  expect(a.deviceId).not.toBe(b.deviceId)
  await a.settings.updateDevice({ theme: 'dark' })
  expect(await a.sync.pending()).toHaveLength(0)
  await a.settings.patch({ mode: 'exam' })
  const event = (await a.sync.events())[0]!
  expect(await b.sync.applyRemote(event)).toBe(true)
  expect(await b.sync.applyRemote(event)).toBe(false)
  await expect(b.sync.applyRemote({ ...event, payload: { mode: 'practice' } })).rejects.toThrow()
  expect((await b.settings.study()).mode).toBe('exam')
  expect((await repo.settings.study()).mode).toBe('practice')
  expect((await b.settings.device()).theme).toBe('system')
  expect(await b.sync.pending()).toHaveLength(0)
  expect(await b.sync.events()).toHaveLength(1)
})
it('rebuilds spaced repetition from rate events and exports original assets', async () => {
  const repo = await open()
  const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
  const rev = await repo.library.publish(
    md.replace('Một tá', '![a](x.png) Một tá'),
    new Map([['x.png', png]]),
  )
  expect((await repo.library.files(rev)).get('x.png')).toEqual(png)
  await repo.library.patch(deckId, { archived: true })
  for (const correct of [true, true, true]) await repo.progress.rate(deckId, 'Q009', correct)
  const raw = new LocalDatabase(scope)
  await raw.reviewStates.clear()
  await repo.progress.rebuild(deckId)
  expect(await raw.reviewStates.toArray()).toMatchObject([{ streak: 3, intervalDays: 6 }])
  raw.close()
  const backup = await repo.exportBackup()
  expect(backup.events).toHaveLength(5)
  expect(backup.assets).toHaveLength(1)
  expect(backup.outbox).toHaveLength(5)
})
it('upgrades a populated v1 profile with unfinished answers, history and queued events intact', async () => {
  const repo = await open(account)
  await repo.library.publish(md)
  const done = await repo.sessions.start(deckId)
  await done.select(['B'])
  const attempt = await done.submit()
  const run = await repo.sessions.start(deckId, { shuffleOptions: true, seed: 101 })
  await run.select(['A'])
  await run.bookmark(true)
  now = 1325
  const saved = await run.pause()
  const events = await repo.sync.events()
  const ids = (await repo.sync.pending()).map((r) => r.eventId).sort()
  const summary = await repo.progress.summary(deckId)
  repo.close()
  const source = new Dexie(databaseName(account))
  await source.open()
  const legacy = new Dexie(databaseName(other))
  legacy.version(1).stores(v1)
  try {
    for (const name of Object.keys(v1)) {
      if (name === 'syncOutbox')
        await legacy.table(name).bulkAdd(ids.map((eventId) => ({ eventId })))
      else await legacy.table(name).bulkAdd(await source.table(name).toArray())
    }
  } finally {
    source.close()
    legacy.close()
  }
  const upgraded = await open(other)
  expect(await upgraded.sessions.get(saved.sessionId)).toEqual(saved)
  expect(await upgraded.progress.history(deckId)).toEqual([attempt])
  expect(await upgraded.progress.summary(deckId)).toEqual(summary)
  expect(await upgraded.sync.events()).toEqual(events)
  expect((await upgraded.sync.pending()).map((r) => r.eventId).sort()).toEqual(ids)
  expect(await upgraded.sessions.bookmarks(deckId)).toHaveLength(1)
})
it.each([true, false])(
  'migrates the retry queue or preserves v1 on failure, valid=%s',
  async (valid) => {
    const name = databaseName(scope)
    const legacy = new Dexie(name)
    legacy.version(1).stores(v1)
    const eventId = crypto.randomUUID()
    if (valid)
      await legacy.table('syncEvents').add({ eventId, occurredAt: '2026-01-01T00:00:00.000Z' })
    await legacy.table('syncOutbox').add({ eventId })
    legacy.close()
    if (valid) {
      const repo = await open()
      expect(await repo.sync.pending()).toMatchObject([
        { eventId, tries: 0, state: 'pending', nextTryAt: '2026-01-01T00:00:00.000Z' },
      ])
    } else {
      await expect(open()).rejects.toThrow()
      await legacy.open()
      expect(legacy.verno).toBe(1)
      expect(await legacy.table('syncOutbox').get(eventId)).toEqual({ eventId })
      legacy.close()
    }
  },
)

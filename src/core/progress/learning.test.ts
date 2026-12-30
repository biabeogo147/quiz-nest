import 'fake-indexeddb/auto'
import { it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { all, calendar, queues, statistics } from './learning'
import { rate } from './engine'
import { openWorkspace } from '@/data/repositories'
import { LocalDatabase, databaseName } from '@/data/db/database'
import Dexie from 'dexie'
import { v1, v2 } from '@/data/migrations/schema'
const at = '2026-02-01T17:30:00.000Z'
const key = { deckId: 'shop-math', questionId: 'Q009', contentHash: 'x' }
const md = readFileSync('fixtures/mixed-quiz.md', 'utf8')
async function setup() {
  let ms = 0
  const repo = await openWorkspace(
    { kind: 'account', accountId: crypto.randomUUID() },
    { clock: { now: () => ms, wall: () => ms } },
  )
  const rev = await repo.library.publish(
    md
      .replace('id: shop-math', 'id: shop-math\nsubject: Toán\ntags: [shop]')
      .replace('type: single', 'type: single\ntags: [tá]'),
  )
  const run = await repo.sessions.start(rev.deckId)
  await run.select(['B'])
  await run.bookmark(true)
  await run.goTo('Q002')
  await run.select(['tue', 'wed'])
  for (ms = 5000; ms <= 60000; ms += 5000) await run.checkpoint()
  ms = 61500
  const attempt = await run.submit()
  await repo.progress.rate(rev.deckId, 'Q009', true)
  return { repo, rev, attempt }
}
it('uses exact intervals, caps and resets, clamping older wall clocks', () => {
  let state = rate(key, undefined, true, at, 'first')
  expect(state).toMatchObject({
    intervalDays: 1,
    algorithmVersion: 1,
    rating: 'correct',
    dueAt: '2026-02-02T17:30:00.000Z',
  })
  for (const days of [3, 6, 12, 24, 48, 96, 180, 180]) {
    state = rate(key, state, true, state.dueAt, 'e' + days)
    expect(state.intervalDays).toBe(days)
  }
  const reset = rate(key, state, false, at, 'last')
  expect(reset).toMatchObject({
    intervalDays: 1,
    streak: 0,
    rating: 'incorrect',
    lastReviewedAt: state.lastReviewedAt,
  })
})
it('uses local calendar boundaries even during daylight saving changes', () => {
  expect(calendar('Asia/Ho_Chi_Minh')(at)).toBe('2026-02-02')
  expect(calendar('America/New_York')(at)).toBe('2026-02-01')
  const local = calendar('America/New_York')
  expect(local('2026-03-08T04:59:59Z')).toBe('2026-03-07')
  expect(local('2026-03-09T04:00:00Z')).toBe('2026-03-09')
})
it('counts each id once, excludes blanks and weights from accuracy and filters days inclusively', async () => {
  const { repo, attempt } = await setup()
  const data = await repo.progress.studyData()
  data.items[0]!.attempts = [
    { ...attempt, submittedAt: at },
    { ...attempt, submittedAt: at },
  ]
  data.ratings = [
    { ...data.ratings[0]!, at },
    { ...data.ratings[0]!, at },
  ]
  const s = statistics(data, all, '2026-02-02', '2026-02-02', at, 'Asia/Ho_Chi_Minh')
  expect(s.total).toEqual({ correct: 1, wrong: 1, attempts: 1, elapsedMs: 61500, ratings: 1 })
  expect(s.decks[0]).toMatchObject({ seen: 2, unseen: 2, count: 4, completion: 0.5 })
  expect(s.missed).toMatchObject([{ questionId: 'Q009', wrong: 1 }])
  expect(s.subjects[0]?.[0]).toBe('Toán')
  expect(s.daily).toHaveLength(1)
  expect(statistics(data, all, '2026-02-02', '', at, 'UTC').daily).toEqual([])
  repo.close()
})
it('filters six queues by content, tags, deck, subject and local due day', async () => {
  const { repo } = await setup()
  await repo.library.publish(md.replace('shop-math', 'other'))
  const data = await repo.progress.studyData()
  const q = queues(data, all, at)
  expect(q.all).toHaveLength(8)
  expect(q.all[0]?.deck.deckId).not.toBe(q.all[1]?.deck.deckId)
  for (const set of [q.wrong, q.low, q.marked])
    expect(set).toMatchObject([{ questionId: 'Q009', deck: { deckId: 'shop-math' } }])
  expect(q.unseen).toHaveLength(6)
  expect(queues(data, { ...all, tag: 'tá' }, at).all).toHaveLength(1)
  expect(queues(data, { ...all, tag: 'shop' }, at).all).toHaveLength(4)
  expect(queues(data, { ...all, subject: 'Toán' }, at).all).toHaveLength(4)
  expect(queues(data, { ...all, deck: 'other' }, at).wrong).toHaveLength(0)
  const due = data.items.find((i) => i.deck.deckId === 'shop-math')!.questions[0]!.review!.dueAt
  expect(queues(data, all, due, 'UTC').due).toHaveLength(1)
  expect(
    queues(data, all, new Date(Date.parse(due) - 86400000).toISOString(), 'UTC').due,
  ).toHaveLength(0)
  const again = await repo.sessions.start('shop-math', { includedIds: ['Q009'] })
  await again.select(['A'])
  await again.submit()
  const after = queues(await repo.progress.studyData(), all, at)
  expect(after.wrong).toHaveLength(0)
  expect(after.low).toHaveLength(1)
  repo.close()
})
it('rebuilds history, rejects stale ratings, drops removed questions and masks deleted attempts and decks', async () => {
  const { repo, rev, attempt } = await setup()
  const report = async () => statistics(await repo.progress.studyData(), all, '', '', at)
  const first = await report()
  await repo.progress.rebuild(rev.deckId)
  expect(await report()).toEqual(first)
  const changed = await repo.library.publish(md.replace('12', '14'), new Map(), rev.deckRevisionId)
  await expect(
    repo.progress.rate(rev.deckId, 'Q009', true, rev.contentHashes.Q009),
  ).rejects.toThrow()
  expect((await report()).load).toEqual([])
  expect((await report()).missed).toEqual([])
  expect((await report()).total.wrong).toBe(1)
  await repo.library.publish(
    md.replace(/## Q009[^]*?## GSales/, '## GSales'),
    new Map(),
    changed.deckRevisionId,
  )
  expect(queues(await repo.progress.studyData(), all, at).marked).toHaveLength(0)
  await repo.progress.setDeleted(attempt.attemptId, true)
  expect((await report()).total.attempts).toBe(0)
  await repo.library.setDeleted(rev.deckId, true)
  expect((await report()).decks).toEqual([])
  repo.close()
})
it('upgrades legacy v2 review states without altering the due date', async () => {
  const scope = { kind: 'account' as const, accountId: crypto.randomUUID() }
  const legacy = new Dexie(databaseName(scope))
  legacy.version(1).stores(v1)
  legacy.version(2).stores(v2)
  await legacy.table('reviewStates').add({
    ...key,
    schemaVersion: 1,
    streak: 0,
    intervalDays: 1,
    lastReviewedAt: at,
    dueAt: at,
    lastReviewEventId: 'old',
    headEventIds: ['old'],
  })
  legacy.close()
  const upgraded = new LocalDatabase(scope)
  expect(await upgraded.reviewStates.toArray()).toMatchObject([
    { rating: 'incorrect', algorithmVersion: 1, dueAt: at },
  ])
  upgraded.close()
})

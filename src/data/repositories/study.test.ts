import 'fake-indexeddb/auto'
import { it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { openWorkspace } from './index'
import { editHeader, preview } from '@/features/library/import'
it('preserves group subsets, grades once per evaluation and expires at the limit', async () => {
  let at = 0
  const db = await openWorkspace(
    { kind: 'account', accountId: crypto.randomUUID() },
    { clock: { now: () => at, wall: () => at } },
  )
  const rev = await db.library.publish(readFileSync('fixtures/mixed-quiz.md'))
  const run = await db.sessions.start(rev.deckId, { includedIds: ['Q002'], limitMs: 1000 })
  await run.toggle('wed')
  await run.check()
  await run.check()
  expect((await db.sync.events()).filter((e) => e.payload.evaluation)).toHaveLength(1)
  await run.toggle('tue')
  expect((await run.check()).checked?.Q002).toBe(true)
  const saved = await run.pause()
  expect(await db.sessions.get(run.sessionId)).toEqual(saved)
  const again = await db.sessions.resume(run.sessionId)
  at = 1100
  const result = await again.toggle('mon')
  expect(result.status).toBe('submitted')
  expect((await db.progress.history(rev.deckId))[0]).toMatchObject({
    totalEarned: 2,
    totalMax: 2,
    elapsedMs: 1000,
  })
  db.close()
})
it('imports a relative image, detects duplicates and retains history when metadata changes', async () => {
  const db = await openWorkspace({ kind: 'account', accountId: crypto.randomUUID() })
  const bytes = new TextEncoder().encode(
    readFileSync('fixtures/single-choice.md', 'utf8').replace(
      'Đồng hồ',
      '![Giờ](img/a.png) Đồng hồ',
    ),
  )
  const files = new Map([['a.png', new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])]])
  const item = await preview(db, bytes, files)
  const rev = await db.library.publish(bytes, item.files)
  expect((await preview(db, bytes, files)).identical).toBe(true)
  const run = await db.sessions.start(rev.deckId)
  await run.select(['B'])
  await run.submit()
  await db.library.publish(
    editHeader(bytes, { title: 'Tên mới', tags: ['abc'] }),
    item.files,
    rev.deckRevisionId,
  )
  expect((await db.progress.summary(rev.deckId)).studied).toBe(1)
  db.close()
})

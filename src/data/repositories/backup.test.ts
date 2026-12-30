import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { openWorkspace } from './index'
import { databaseName } from '../db/database'
const markdown = readFileSync('fixtures/single-choice.md', 'utf8')
it('restores guest images, history, ratings and active sessions without replacing local data or identity', async () => {
  const guest = await openWorkspace()
  const image = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
  const rev = await guest.library.publish(
    markdown.replace('Đồng hồ', '![clock](clock.png) Đồng hồ'),
    new Map([['clock.png', image]]),
  )
  const run = await guest.sessions.start(rev.deckId)
  await run.select(['B'])
  await run.bookmark(true)
  const result = await run.submit()
  await guest.progress.rate(rev.deckId, 'Q001', true)
  const s = await guest.sessions.start(rev.deckId)
  await s.select(['A'])
  const state = await s.pause()
  const file = await guest.backup.exportFile()
  const count = (await guest.sync.events()).length
  const original = guest.deviceId
  guest.close()
  await Dexie.delete(databaseName({ kind: 'guest' }))
  const restored = await openWorkspace()
  const device = restored.deviceId
  expect(device).not.toBe(original)
  await restored.library.publish(markdown.replace('clock-01', 'existing'))
  const broken = new Blob([file.slice(0, -1)])
  await expect(restored.backup.importFile(broken)).rejects.toThrow()
  expect(await restored.library.list()).toHaveLength(1)
  expect(await restored.backup.importFile(file)).toBe(count)
  expect(await restored.backup.importFile(file)).toBe(0)
  expect(await restored.sync.pendingCount()).toBe(count + 1)
  expect((await restored.settings.device()).deviceId).toBe(device)
  expect(await restored.progress.history(rev.deckId)).toEqual([result])
  expect(await restored.sessions.get(s.sessionId)).toEqual(state)
  expect(await restored.sessions.bookmarks(rev.deckId)).toHaveLength(1)
  expect(
    (await restored.library.files(await restored.library.revision(rev.deckId))).get('clock.png'),
  ).toEqual(image)
  expect((await restored.progress.studyData()).ratings).toHaveLength(1)
  restored.close()
  const other = await openWorkspace({ kind: 'account', accountId: 'other' })
  await expect(other.backup.importFile(file)).rejects.toThrow('hồ sơ khác')
  expect(await other.sync.pendingCount()).toBe(0)
  other.close()
})
it('keeps the original deck and answer mapping for large embedded revisions after reopening', async () => {
  const scope = { kind: 'account' as const, accountId: crypto.randomUUID() }
  const db = await openWorkspace(scope)
  const text =
    markdown.split('## Q001')[0] +
    Array.from(
      { length: 251 },
      (_, n) => '## Q' + n + '\ntype: single\n\n' + n + '?\n\n- [x] A. Yes\n- [ ] B. No\n\n',
    ).join('')
  const rev = await db.library.publish(text)
  expect(rev.questionStorage).toBe('embedded')
  const run = await db.sessions.start(rev.deckId, { shuffleOptions: true })
  await run.goTo('Q250')
  await run.select(['A'])
  await run.pause()
  const count = await db.sync.pendingCount()
  db.close()
  const reopened = await openWorkspace(scope)
  expect(await reopened.sync.pendingCount()).toBe(count)
  const attempt = await (await reopened.sessions.resume(run.sessionId)).submit()
  expect(attempt.totalEarned).toBe(1)
  expect(attempt.totalMax).toBe(251)
  expect((await reopened.progress.summary(rev.deckId)).studied).toBe(1)
  reopened.close()
})

import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import type { openWorkspace } from '../src/data/repositories'
type Workspace = Awaited<ReturnType<typeof openWorkspace>>
declare global {
  interface Window {
    localQuiz: Workspace
    runQuiz: Awaited<ReturnType<Workspace['sessions']['start']>>
  }
}
async function load(page: Page) {
  await page.goto('/')
  await page.evaluate(async () => {
    const path = '/src/data/repositories/index.ts'
    const core: typeof import('../src/data/repositories') = await import(path)
    window.localQuiz = await core.openWorkspace()
  })
}

if (process.env.TEST_DEV === '1') {
  test('real IndexedDB: offline checkpoints survive reload and tab closure, submit once', async ({
    page,
    context,
  }) => {
    await load(page)
    await context.setOffline(true)
    const saved = await page.evaluate(
      async (source) => {
        const repo = window.localQuiz
        const rev = await repo.library.publish(source)
        const run = (window.runQuiz = await repo.sessions.start(rev.deckId, {
          shuffleQuestions: true,
          shuffleOptions: true,
          seed: 21,
        }))
        await run.goTo('Q002')
        await run.select(['wed', 'tue'])
        await run.bookmark(true)
        return repo.sessions.get(run.sessionId)
      },
      readFileSync('fixtures/mixed-quiz.md', 'utf8'),
    )
    await expect
      .poll(
        () =>
          page.evaluate(
            async () => (await window.localQuiz.sessions.get(window.runQuiz.sessionId)).elapsedMs,
          ),
        { timeout: 9000 },
      )
      .toBeGreaterThanOrEqual(4900)
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
    await expect
      .poll(() =>
        page.evaluate(
          async () => (await window.localQuiz.sessions.get(window.runQuiz.sessionId)).status,
        ),
      )
      .toBe('paused')
    await context.setOffline(false)
    await page.reload()
    await load(page)
    const state = await page.evaluate((id) => window.localQuiz.sessions.get(id), saved.sessionId)
    expect(state).toMatchObject({ ...saved, status: 'paused', elapsedMs: expect.any(Number) })
    const tab = await context.newPage()
    await load(tab)
    const run = await tab.evaluate(async (id) => {
      window.runQuiz = await window.localQuiz.sessions.resume(id)
      return window.runQuiz.move(1)
    }, saved.sessionId)
    await expect(
      page.evaluate((id) => window.localQuiz.sessions.resume(id), saved.sessionId),
    ).rejects.toThrow(/Tab khác/)
    await tab.close()
    await context.setOffline(true)
    const outcome = await page.evaluate(async (id) => {
      const repo = window.localQuiz
      const restored = await repo.sessions.get(id)
      const resumed = await repo.sessions.resume(id, true)
      const [a, b] = await Promise.all([resumed.submit(), resumed.submit()])
      return {
        restored,
        ids: [a.attemptId, b.attemptId],
        summary: await repo.progress.summary(a.deckId),
        count: (await repo.sync.pending()).filter((e) => e.operation === 'submit').length,
      }
    }, saved.sessionId)
    expect(outcome.restored.currentQuestionId).toBe(run.currentQuestionId)
    expect(outcome.restored.answers).toEqual(run.answers)
    expect(outcome.ids[0]).toBe(outcome.ids[1])
    expect(outcome.summary).toMatchObject({ answered: 1, correct: 1 })
    expect(outcome.count).toBe(1)
  })
}

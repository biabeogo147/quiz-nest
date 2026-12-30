import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

// The shell does not expose an import screen in Phase 02. Load the modules
// directly through Vite's dev server, without introducing a production route.
if (process.env.TEST_DEV === '1') {
  test('Markdown and engine run together in the browser without loading external assets', async ({
    page,
  }) => {
    const requests: string[] = []
    page.on('request', (request) => {
      if (request.url().startsWith('https://')) requests.push(request.url())
    })
    await page.goto('/')
    const result = await page.evaluate(
      async (source) => {
        const load = (path: string) => import(path)
        const { parseDeck }: typeof import('../src/core/markdown/parser') = await load(
          '/src/core/markdown/parser.ts',
        )
        const { QuizEngine }: typeof import('../src/core/quiz/engine') = await load(
          '/src/core/quiz/engine.ts',
        )
        const { renderMarkdown }: typeof import('../src/core/markdown/render') = await load(
          '/src/core/markdown/render.ts',
        )
        const result = parseDeck(source)
        if (!result.ok) throw new Error(JSON.stringify(result.diagnostics))
        const engine = new QuizEngine(result.deck, 'r1')
        const session = engine.goTo(
          engine.create({ seed: 8, shuffleQuestions: true, shuffleOptions: true }),
          'Q002',
        )
        const { passageMd } = engine.current(session)
        const view = document.createElement('section')
        view.innerHTML = renderMarkdown(
          [
            passageMd,
            '$a^2$',
            '<img onerror="alert(1)" src=x>',
            '![remote](https://example.invalid/a.png)',
            '[x](javascript:alert%281%29)',
          ].join('\n\n'),
        )
        document.body.append(view)
        const restored = engine.restore(
          JSON.parse(JSON.stringify(engine.select(session, ['wed', 'tue']))),
        )
        return {
          tables: view.querySelectorAll('table').length,
          unsafe: view.querySelectorAll('script,[onerror],img[src],a[href]').length,
          math: !!view.querySelector('.katex'),
          score: engine.score(restored).totalEarned,
        }
      },
      readFileSync('fixtures/mixed-quiz.md', 'utf8'),
    )
    expect(result).toEqual({ tables: 1, unsafe: 0, math: true, score: 2 })
    expect(requests).toEqual([])
  })
}

import { test, expect } from '@playwright/test'

if (process.env.TEST_LOAD === '1' && process.env.TEST_DEV === '1') {
  test('release load profile with real IndexedDB and memory transport', async ({
    page,
    browser,
  }) => {
    test.setTimeout(900000)
    console.log(browser.version())
    page.on('console', (m) => {
      if (m.text().startsWith('PROFILE')) console.log(m.text())
    })
    await page.goto('/')
    const result = await page.evaluate(async () => {
      const modules = [
        '/src/data/repositories/index.ts',
        '/src/core/sync/engine.ts',
        '/src/data/repositories/store.ts',
      ]
      const { openWorkspace }: typeof import('../src/data/repositories') = await import(modules[0]!)
      const { SyncEngine }: typeof import('../src/core/sync/engine') = await import(modules[1]!)
      const { hash }: typeof import('../src/data/repositories/store') = await import(modules[2]!)
      const scope = { kind: 'account' as const, accountId: crypto.randomUUID() }
      let repo = await openWorkspace(scope)
      let start = performance.now()
      function sample(label: string) {
        const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory
        console.log('PROFILE', label, Math.round(performance.now() - start), memory?.usedJSHeapSize)
        start = performance.now()
      }
      const header = (id: string) =>
        '---\nschema_version: "1.0"\nid: ' + id + '\ntitle: Load\n---\n\n'
      const question = (i: number) =>
        '## Q' + i + '\ntype: single\n\nTest ' + i + '?\n\n- [x] A. Yes\n- [ ] B. No\n\n'
      for (let i = 0; i < 100; i++) {
        await repo.library.publish(header('small' + i) + question(0))
        if (i === 9) sample('first10')
      }
      sample('next90')
      for (const count of [1000, 10000]) {
        await repo.library.publish(
          header('large' + count) + Array.from({ length: count }, (_, i) => question(i)).join(''),
        )
        sample('questions' + count)
      }
      const img = new Uint8Array(await (await fetch('/icon-192.png')).arrayBuffer())
      const big =
        '## G001\ntype: group\n\n### Passage\n\n' +
        'Study the text. '.repeat(6250) +
        '\n\n![One](one.png)\n\n![Two](two.png)\n\n#' +
        question(0)
      const second = new Uint8Array(await (await fetch('/icon-512.png')).arrayBuffer())
      await repo.library.publish(
        header('reading') + big,
        new Map([
          ['one.png', img],
          ['two.png', second],
        ]),
      )
      sample('reading')
      repo.close()
      repo = await openWorkspace(scope)
      const decks = await repo.library.all()
      sample('reopen-list')
      const run = await repo.sessions.start('large10000')
      sample('start10k')
      await run.toggle('A')
      sample('answer10k')
      await run.move(1)
      sample('move10k')
      await run.pause()
      sample('pause')
      for (let i = 0; i < 1000; i++) {
        const h = await repo.sessions.start('small0')
        await h.submit()
        if (i % 200 === 199) sample('attempts' + (i + 1))
      }
      const events = (await repo.sync.pending()).length
      const files = new Map<string, Uint8Array>()
      const remote: import('../src/core/sync/protocol').RemoteStore = {
        async put(kind, id, data) {
          files.set(kind + '/' + id, new Uint8Array(await data.arrayBuffer()))
        },
        async get(kind, id) {
          return files.get(kind + '/' + id)!
        },
        async list() {
          return Promise.all(
            [...files]
              .filter(([key]) => key.startsWith('batch/'))
              .map(async ([key, bytes]) => ({ id: key.slice(6), digest: await hash(bytes) })),
          )
        },
      }
      const sync = (r: typeof repo) =>
        new SyncEngine(
          r.sync.local!,
          { ...remote, accountId: r.sync.local!.accountId },
          new AbortController().signal,
        ).sync()
      await sync(repo)
      sample('push')
      const b = await openWorkspace({ ...scope, accountId: crypto.randomUUID() })
      await sync(b)
      sample('restore')
      await sync(b)
      sample('repeat')
      return {
        count: decks.length,
        events,
        attempts: (await b.progress.history('small0')).length,
        restored: (await b.library.all()).length,
      }
    })
    console.log(result)
    expect(result).toMatchObject({ count: 103, attempts: 1000, restored: 103 })
    expect(result.events).toBeGreaterThanOrEqual(2000)
  })
}

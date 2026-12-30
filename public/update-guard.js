globalThis.addEventListener('message', (event) => {
  if (event.data?.type !== 'QUIZ_APPLY') return
  event.waitUntil(
    (async () => {
      const windows = await globalThis.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      })
      const only = windows.length === 1 && windows[0].id === event.source?.id
      if (!only) {
        event.ports[0]?.postMessage('busy')
        return
      }
      await globalThis.skipWaiting()
    })(),
  )
})

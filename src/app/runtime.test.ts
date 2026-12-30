import { expect, it, vi } from 'vitest'
import { runtimeFor } from './runtime'
import { loadScript } from '@/services/auth/google'

it.each([
  ['native', 'android'],
  ['native', 'ios'],
  ['native', 'web'],
  ['production', 'android'],
])('blocks web OAuth and service workers for %s/%s', (mode, platform) => {
  expect(runtimeFor(mode, platform)).toMatchObject({
    bundled: true,
    webAuth: false,
    webUpdates: false,
  })
})
it('keeps web capabilities for localhost', () => {
  expect(runtimeFor('production', 'web')).toMatchObject({
    bundled: false,
    webAuth: true,
    webUpdates: true,
  })
})
it('rejects Google script loading before accessing DOM on native', async () => {
  const { runtime } = await import('./runtime')
  const original = runtime.webAuth
  try {
    runtime.webAuth = false
    await expect(loadScript('https://accounts.google.com/gsi/client')).rejects.toMatchObject({
      code: 'forbidden',
    })
  } finally {
    runtime.webAuth = original
  }
})
it('shares the exact bytes across native bridge chunks and rejects traversal', async () => {
  const parts: Buffer[] = []
  const write = async ({ data }: { data: string }) => {
    parts.push(Buffer.from(data, 'base64'))
  }
  const share = vi.fn()
  vi.doMock('@capacitor/filesystem', () => ({
    Directory: { Cache: 'CACHE' },
    Filesystem: {
      writeFile: write,
      appendFile: write,
      getUri: async () => ({ uri: 'file:///cache/export' }),
    },
  }))
  vi.doMock('@capacitor/share', () => ({ Share: { share } }))
  const { shareFile } = await import('./share-file')
  const bytes = Buffer.alloc(400001, 167)
  const file = new Blob([new Uint8Array(bytes)])
  await expect(shareFile('../bad', file)).rejects.toThrow()
  expect(share).not.toHaveBeenCalled()
  await shareFile('test.quizbackup', file)
  expect(parts).toHaveLength(3)
  expect(Buffer.concat(parts).equals(bytes)).toBe(true)
  expect(share).toHaveBeenCalledWith({ files: ['file:///cache/export'], title: 'test.quizbackup' })
})

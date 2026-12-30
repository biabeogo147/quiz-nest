import { describe, expect, it } from 'vitest'
import { parseEnv } from './env'
describe('public configuration', () => {
  it('works offline without credentials', () =>
    expect(parseEnv({})).toEqual({ VITE_APP_NAME: 'Quiz Studio' }))
  it('trims names and discards unrelated values', () =>
    expect(parseEnv({ VITE_APP_NAME: '  Học  ', OTHER: 'ignored' })).toEqual({
      VITE_APP_NAME: 'Học',
    }))
  it.each([' ', 12, 'x'.repeat(41)])('rejects invalid names (%s)', (value) =>
    expect(() => parseEnv({ VITE_APP_NAME: value })).toThrow(),
  )
})

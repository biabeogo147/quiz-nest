import { it, vi, expect, afterEach } from 'vitest'
import { SyncScheduler } from './scheduler'
import { DriveError } from '@/services/drive/client'
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
it('debounces, retries with backoff, respects inactivity and wakes on foreground, reconnect and interval', async () => {
  vi.useFakeTimers()
  const page = new EventTarget(),
    browser = new EventTarget()
  vi.stubGlobal('window', browser)
  vi.stubGlobal('document', page)
  let active = true
  const task = vi.fn(async () => {}).mockRejectedValueOnce(new DriveError('limited', 429, 8000))
  const failure = vi.fn()
  const scheduler = new SyncScheduler(task, () => active, failure)
  scheduler.start()
  await vi.advanceTimersByTimeAsync(1)
  expect(failure).toHaveBeenCalledOnce()
  scheduler.schedule()
  scheduler.schedule()
  await vi.advanceTimersByTimeAsync(7998)
  expect(task).toHaveBeenCalledOnce()
  await vi.advanceTimersByTimeAsync(2)
  expect(task).toHaveBeenCalledTimes(2)
  active = false
  await vi.advanceTimersByTimeAsync(120000)
  expect(task).toHaveBeenCalledTimes(2)
  active = true
  page.dispatchEvent(new Event('visibilitychange'))
  await vi.advanceTimersByTimeAsync(5)
  browser.dispatchEvent(new Event('online'))
  await vi.advanceTimersByTimeAsync(5)
  expect(task).toHaveBeenCalledTimes(4)
  await vi.advanceTimersByTimeAsync(120000)
  expect(task).toHaveBeenCalledTimes(5)
  scheduler.schedule()
  scheduler.schedule()
  await vi.advanceTimersByTimeAsync(2600)
  expect(task).toHaveBeenCalledTimes(6)
  scheduler.stop()
  browser.dispatchEvent(new Event('online'))
  await vi.advanceTimersByTimeAsync(120000)
  expect(task).toHaveBeenCalledTimes(6)
})

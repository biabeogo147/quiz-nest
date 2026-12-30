import { retryDelay } from './engine'
export class SyncScheduler {
  private timer?: ReturnType<typeof setTimeout>
  private interval?: ReturnType<typeof setInterval>
  private retryAt = 0
  private tries = 0
  private busy = false
  private queued = false
  private stopped = false
  constructor(
    private readonly task: () => Promise<void>,
    private readonly available: () => boolean,
    private readonly failure: (e: unknown) => void,
  ) {}
  schedule(delay = 2500) {
    if (this.stopped) return
    clearTimeout(this.timer)
    this.timer = setTimeout(() => void this.run(), Math.max(delay, this.retryAt - Date.now()))
  }
  async run(manual = false) {
    if (this.stopped || !this.available()) return
    if (this.busy) {
      this.queued = true
      return
    }
    if (!manual && this.retryAt > Date.now()) {
      this.schedule(0)
      return
    }
    clearTimeout(this.timer)
    this.busy = true
    try {
      await this.task()
      this.tries = this.retryAt = 0
    } catch (e) {
      if (this.stopped) return
      this.failure(e)
      this.retryAt = Date.now() + retryDelay(this.tries++, e)
      if (!(e instanceof Error && 'retryable' in e && !e.retryable)) this.schedule(0)
    } finally {
      this.busy = false
      if (this.queued) {
        this.queued = false
        this.schedule()
      }
    }
  }
  private wake = () => {
    if (this.available()) this.schedule(0)
  }
  start() {
    this.interval = setInterval(this.wake, 120000)
    window.addEventListener('online', this.wake)
    window.addEventListener('pageshow', this.wake)
    document.addEventListener('visibilitychange', this.wake)
    this.wake()
  }
  stop() {
    this.stopped = true
    clearTimeout(this.timer)
    clearInterval(this.interval)
    window.removeEventListener('online', this.wake)
    window.removeEventListener('pageshow', this.wake)
    document.removeEventListener('visibilitychange', this.wake)
  }
}

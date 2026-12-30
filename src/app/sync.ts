import { combinedSignal, quotaFailure, quotaMessage } from '@/utils/browser'
import { useEffect, useSyncExternalStore } from 'react'
import { googleAuth, useAccount } from './google'
import { workspace } from './local'
import { DriveRemote } from '@/services/drive/remote'
import { DriveError } from '@/services/drive/client'
import { MissingRemoteData, ResetDeferred } from '@/core/sync/protocol'
import { SyncEngine } from '@/core/sync/engine'
import { SyncScheduler } from '@/core/sync/scheduler'
import type { LocalStore } from '@/data/repositories/sync'

type Status = {
  owner?: string
  online: boolean
  busy?: boolean
  error?: string
  checked?: boolean
  info?: Awaited<ReturnType<LocalStore['info']>>
  scheduler?: SyncScheduler
}
let status: Status = { online: navigator.onLine }
const listeners = new Set<() => void>()
function change(update: Partial<Status>) {
  status = { ...status, ...update }
  for (const listener of listeners) listener()
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export function useSync() {
  const auth = useAccount()
  const snapshot = useSyncExternalStore(subscribe, () => status)
  const current: Status =
    snapshot.owner === auth.account?.permissionId ? snapshot : { online: navigator.onLine }
  const { online, busy, error, checked, info } = current
  const label =
    auth.status === 'guest'
      ? 'Chưa kết nối'
      : !online
        ? 'Ngoại tuyến'
        : auth.status === 'required'
          ? 'Cần cấp lại quyền'
          : busy
            ? 'Đang đồng bộ…'
            : error
              ? 'Lỗi đồng bộ'
              : info?.conflicts.length
                ? 'Có xung đột'
                : info?.pending
                  ? 'Chờ đồng bộ'
                  : checked && info?.state?.lastSuccessAt
                    ? 'Đã đồng bộ'
                    : 'Đang kiểm tra…'
  return { ...current, label }
}
export function useSyncRuntime() {
  const auth = useAccount()
  useEffect(() => {
    const owner = auth.account?.permissionId
    const control = new AbortController()
    const signal = combinedSignal(control.signal, googleAuth.signal)
    const network = () => change({ online: navigator.onLine })
    window.addEventListener('online', network)
    window.addEventListener('offline', network)
    status = { owner, online: navigator.onLine }
    change({})
    let scheduler: SyncScheduler | undefined, unsubscribe: (() => void) | undefined
    const fail = (error: unknown) => {
      if (!signal.aborted)
        change({
          busy: false,
          checked: false,
          error: quotaFailure(error)
            ? quotaMessage
            : error instanceof DriveError ||
                error instanceof MissingRemoteData ||
                error instanceof ResetDeferred
              ? error.message
              : 'Không thể kiểm tra dữ liệu. Thử lại hoặc cập nhật ứng dụng. Dữ liệu trên máy vẫn được giữ.',
        })
    }
    if (owner)
      void workspace()
        .then((repo) => {
          const local = repo.sync.local
          if (!local || local.accountId !== owner || signal.aborted) return
          if (auth.status === 'connected') {
            const engine = new SyncEngine(
              local,
              new DriveRemote(owner, googleAuth.client(), signal),
              signal,
            )
            scheduler = new SyncScheduler(
              async () => {
                change({ busy: true, error: undefined, checked: false })
                try {
                  if (navigator.locks) {
                    await navigator.locks.request(
                      'quiz-studio-sync:' + owner,
                      { signal },
                      async () => {
                        if (document.hidden || !navigator.onLine) throw new DriveError('cancelled')
                        await engine.sync()
                      },
                    )
                  } else await engine.sync()
                  const info = await local.info()
                  if (!signal.aborted) {
                    change({ info, busy: false, checked: true })
                    if (info.pending) scheduler?.schedule()
                  }
                } finally {
                  if (!signal.aborted) window.dispatchEvent(new Event('quiz-refresh'))
                }
              },
              () => !signal.aborted && navigator.onLine && !document.hidden,
              fail,
            )
            change({ scheduler })
            scheduler.start()
          }
          let pending = 0,
            submitted = 0
          unsubscribe = local.watch((info) => {
            if (signal.aborted) return
            change({ info })
            if (info.pending > pending) scheduler?.schedule(info.submitted > submitted ? 0 : 2500)
            pending = info.pending
            submitted = info.submitted
          }, fail)
        })
        .catch(fail)
    return () => {
      control.abort()
      unsubscribe?.()
      scheduler?.stop()
      window.removeEventListener('online', network)
      window.removeEventListener('offline', network)
    }
  }, [auth])
}

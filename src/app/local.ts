import { quotaFailure, quotaMessage } from '@/utils/browser'
import { openWorkspace } from '@/data/repositories'
import type { ActiveSession } from '@/data/repositories/sessions'
import type { QuizSession } from '@/core/quiz/engine'
import { useEffect, useEffectEvent, useState } from 'react'
export type Workspace = Awaited<ReturnType<typeof openWorkspace>>
import { googleAuth } from './google'
let db: Promise<Workspace> | undefined
let current: string | undefined
googleAuth.subscribe(() => {
  const next = googleAuth.snapshot().account?.permissionId
  if (current !== next) {
    const old = db
    db = undefined
    current = next
    void old?.then(
      (repo) => repo.close(),
      () => {},
    )
    running.clear()
    failedSaves.clear()
  }
})
export function workspace() {
  current = googleAuth.snapshot().account?.permissionId
  return (db ??= openWorkspace(
    current ? { kind: 'account', accountId: current } : { kind: 'guest' },
  ))
}
export const running = new Map<string, ActiveSession>()
export function register(handle: ActiveSession) {
  running.set(handle.sessionId, handle)
  return '/quiz/' + handle.sessionId
}
const saving = new Set<Promise<unknown>>()
const failedSaves = new Set<string>()
export async function saveBeforeUpdate() {
  await Promise.all([...running.keys()].map(leave))
  await Promise.all(saving)
  if (failedSaves.size)
    throw new Error('Bài vừa rồi chưa lưu được. Hãy mở lại và lưu bài trước khi cập nhật.')
}
export async function leave(id: string) {
  const handle = running.get(id)
  running.delete(id)
  if (handle) {
    const pending = handle.inactive ? handle.saved() : handle.pause()
    saving.add(pending)
    try {
      await pending
      failedSaves.delete(id)
    } catch (e) {
      failedSaves.add(id)
      throw e
    } finally {
      saving.delete(pending)
    }
  }
}
export function message(e: unknown) {
  if (quotaFailure(e)) return quotaMessage
  return e instanceof Error ? e.message : 'Không thể lưu. Vui lòng thử lại.'
}
export function useLocal<T>(read: (repo: Workspace) => Promise<T>, key = '') {
  const [state, set] = useState<{ value?: T; error?: string; key: string }>()
  const load = useEffectEvent(() => workspace().then(read))
  useEffect(() => {
    let active = true
    let seq = 0
    const refresh = () => {
      const version = ++seq
      load().then(
        (value) => {
          if (active && seq === version) set({ value, key })
        },
        (e) => {
          if (active && seq === version) set({ error: message(e), key })
        },
      )
    }
    refresh()
    window.addEventListener('quiz-refresh', refresh)
    return () => {
      window.removeEventListener('quiz-refresh', refresh)
      active = false
    }
  }, [key])
  return state?.key === key ? state : { value: undefined, error: undefined }
}
export function time(ms: number) {
  const seconds = Math.ceil(ms / 1000)
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}
export function percent(value: number | null) {
  return value === null ? '—' : Math.round(value * 1000) / 10 + '%'
}
export function answered(s: QuizSession) {
  return Object.values(s.answers).filter((a) => a.length).length
}
export async function overview(repo: Workspace) {
  const decks = await repo.library.all()
  const sessions = await repo.sessions.active()
  const items = await Promise.all(
    decks.map(async (deck) => {
      const [history, summary, revision] = await Promise.all([
        repo.progress.history(deck.deckId),
        repo.progress.summary(deck.deckId),
        repo.library.revision(deck.deckId),
      ])
      return {
        deck,
        summary,
        history,
        offline: await repo.library.availability(revision),
        total: revision.blockOrder.length ? Object.keys(revision.contentHashes).length : 0,
        at: [
          revision.createdAt,
          ...history.map((a) => a.submittedAt),
          ...sessions.filter((s) => s.deckId === deck.deckId).map((s) => s.createdAt),
        ]
          .sort()
          .at(-1)!,
      }
    }),
  )
  const history = items
    .flatMap((i) => i.history)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
  return {
    items: items.filter((i) => !i.deck.deleted).sort((a, b) => b.at.localeCompare(a.at)),
    decks,
    sessions: sessions.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    history,
  }
}

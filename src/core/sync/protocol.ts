import { z } from 'zod'
import { snapshot } from '@/core/quiz/engine'
import { studySchema, eventSchema, type EventRow } from '@/data/db/model'
import { hash, canonical, required } from '@/data/repositories/store'

export type Kind = 'batch' | 'deck' | 'asset'
export class ResetDeferred extends Error {
  readonly retryable = false
  constructor() {
    super('Hãy tạm dừng bài trên máy này rồi đồng bộ lại để đặt lại theo Drive.')
  }
}
export class MissingRemoteData extends Error {
  readonly retryable = false
  constructor(readonly kind: Kind) {
    super(
      {
        batch:
          'Không đọc được lịch sử trên Drive. Kiểm tra tài khoản và quyền truy cập. Dữ liệu trên máy vẫn được giữ.',
        deck: 'Không đọc được bộ đề trên Drive. Kiểm tra quyền hoặc khôi phục tệp đề từ Thùng rác rồi đồng bộ lại.',
        asset:
          'Không đọc được ảnh trên Drive. Kiểm tra quyền hoặc khôi phục ảnh từ Thùng rác rồi đồng bộ lại.',
      }[kind],
    )
  }
}
export interface RemoteStore {
  confirmReset?(kind: Kind, known: Record<string, string>, objects: string[]): Promise<boolean>
  audit?(expected: string[]): Promise<void>
  list(): Promise<{ id: string; digest: string }[]>
  get(kind: Kind, id: string): Promise<Uint8Array>
  put(kind: Kind, id: string, data: Blob): Promise<void>
}
export const digest = z.string().regex(/^[0-9a-f]{64}$/)
export const publication = z.strictObject({
  deckRevisionId: z.uuid(),
  parentRevisionIds: z.array(z.uuid()),
  markdownHash: digest,
  assets: z.record(
    z.string(),
    z.strictObject({ hash: digest, mime: z.string(), sizeBytes: z.int().nonnegative() }),
  ),
  createdAt: z.iso.datetime(),
  formatVersion: z.literal('1.0'),
})
export function ensure(ok: unknown): asserts ok {
  if (!ok) throw new Error('Dữ liệu đồng bộ không hợp lệ hoặc thiếu phụ thuộc.')
}
export function compare(a: EventRow, b: EventRow) {
  return a.revision - b.revision || (a.eventId < b.eventId ? -1 : a.eventId === b.eventId ? 0 : 1)
}
export const key = (e: EventRow) => canonical([e.entityKind, e.entityId])
export function heads(events: EventRow[]) {
  const parents = new Set(events.flatMap((e) => e.parents))
  return events.filter((e) => !parents.has(e.eventId)).sort(compare)
}
export const checkpoint = z.strictObject({
  answers: z.record(z.string(), z.array(z.string())),
  currentQuestionId: z.string(),
  status: z.enum(['active', 'paused', 'submitted']),
  elapsedDeltaMs: z.int().nonnegative(),
  checked: z.record(z.string(), z.boolean()).optional(),
  evaluation: z
    .strictObject({ questionId: z.string(), selected: z.array(z.string()), correct: z.boolean() })
    .optional(),
  attempt: z.unknown().optional(),
})

function validatePayload(e: EventRow) {
  const { op, payload: p, entityKind: k, entityId: ids } = e
  ensure(ids.length === (k === 'bookmark' ? 2 : k === 'review' ? 3 : 1))
  if (op === 'resolve') {
    z.strictObject({ chosenHeadId: z.uuid() }).parse(p)
    ensure(
      (k === 'session' || k === 'deck') &&
        e.parents.length > 1 &&
        e.parents.includes(z.uuid().parse(p.chosenHeadId)),
    )
  } else if (op === 'delete') {
    ensure(['deck', 'bookmark', 'attempt'].includes(k))
    z.strictObject({ deletedAt: z.iso.datetime() }).parse(p)
  } else if (op === 'restore') {
    if (k === 'deck') z.strictObject({ tombstone: z.uuid(), chosenHeadId: z.uuid() }).parse(p)
    else
      z.strictObject({ tombstone: z.uuid(), submittedEventId: z.literal(required(ids[0])) }).parse(
        p,
      )
    ensure((k === 'deck' || k === 'attempt') && e.parents.includes(z.uuid().parse(p.tombstone)))
  } else if (k === 'deck') {
    ensure(op === 'publish' && publication.parse(p).createdAt === e.occurredAt)
  } else if (k === 'session') {
    if (op === 'start') {
      const state = snapshot.extend({ forkFromEventId: z.uuid().optional() }).parse(p)
      ensure(state.sessionId === ids[0] && !e.parents.length)
    } else {
      ensure(op === 'checkpoint' || op === 'submit')
      const data = checkpoint.parse(p)
      ensure((op === 'submit') === (data.status === 'submitted'))
      if (op === 'submit')
        z.object({ attemptId: z.literal(e.eventId), sessionId: z.literal(required(ids[0])) }).parse(
          p.attempt,
        )
      else ensure(!data.attempt)
    }
  } else if (k === 'settings') {
    ensure(op === 'patch' && ids[0] === 'study')
    studySchema.partial().parse(p)
  } else if (k === 'library') {
    ensure(op === 'patch')
    z.strictObject({
      folder: z.string().max(120).optional(),
      archived: z.boolean().optional(),
      libraryNote: z.string().nullable().optional(),
    }).parse(p)
  } else if (k === 'review') {
    z.strictObject({
      algorithmVersion: z.literal(1).optional(),
      grade: z.enum(['correct', 'incorrect']),
      reviewedAt: z.iso.datetime(),
    }).parse(p)
    ensure(op === 'rate' && p.reviewedAt === e.occurredAt)
  } else {
    ensure(k === 'bookmark' && op === 'set')
    z.strictObject({ present: z.literal(true) }).parse(p)
  }
}
export async function verify(input: unknown) {
  const event = eventSchema.parse(input)
  const { digest, ...fields } = event
  ensure((await hash(fields)) === digest)
  validatePayload(event)
  return event
}
export function ordered(events: EventRow[]) {
  const index = new Map(events.map((e) => [e.eventId, e]))
  const done = new Set<string>(),
    visiting = new Set<string>(),
    result: EventRow[] = []
  function walk(e: EventRow) {
    if (done.has(e.eventId)) return
    ensure(!visiting.has(e.eventId))
    visiting.add(e.eventId)
    for (const id of [...e.parents, ...e.requires]) {
      const dep = index.get(id)
      if (dep) walk(dep)
    }
    done.add(e.eventId)
    result.push(e)
  }
  for (const e of events.sort(compare)) walk(e)
  return result
}
export async function encode(batchId: string, events: EventRow[]) {
  const fields = { schemaVersion: 1, batchId, events: events.slice().sort(compare) }
  return new Blob([canonical({ ...fields, digest: await hash(fields) })], {
    type: 'application/json',
  })
}
export async function decode(id: string, bytes: Uint8Array) {
  const raw: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  const { digest: expected, ...body } = z
    .strictObject({
      schemaVersion: z.literal(1),
      batchId: z.uuid(),
      events: z.array(eventSchema).min(1).max(100),
      digest,
    })
    .parse(raw)
  ensure(body.batchId === id && (await hash(body)) === expected)
  return body.events
}
export function validateEdges(e: EventRow, all: Map<string, EventRow>) {
  let max = 0
  for (const id of e.parents) {
    const p = required(all.get(id))
    ensure(key(p) === key(e))
    max = Math.max(max, p.revision)
  }
  ensure(new Set(e.parents).size === e.parents.length && e.revision === max + 1)
  for (const id of e.requires) ensure(all.has(id))
  if (e.op === 'resolve')
    ensure(e.parents.length > 1 && e.parents.includes(z.uuid().parse(e.payload.chosenHeadId)))
}

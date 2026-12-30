import Dexie from 'dexie'
import { eventSchema, type EventRow } from '../db/model'
import type { LocalDatabase } from '../db/database'

export function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('Không tìm thấy dữ liệu tham chiếu.')
  return value
}
export function canonical(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']'
  if (value && typeof value === 'object') {
    const entries = Object.entries(value)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    return '{' + entries.map(([k, v]) => JSON.stringify(k) + ':' + canonical(v)).join(',') + '}'
  }
  return JSON.stringify(value)
}
export async function hash(data: unknown) {
  const bytes =
    data instanceof Uint8Array ? new Uint8Array(data) : new TextEncoder().encode(canonical(data))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
export type Draft = Pick<EventRow, 'entityKind' | 'entityId' | 'op' | 'payload'> &
  Partial<Pick<EventRow, 'eventId' | 'occurredAt' | 'requires'>>
export class Store {
  constructor(
    readonly db: LocalDatabase,
    readonly deviceId: string,
  ) {}
  write<T>(callback: () => Promise<T>) {
    return this.db.transaction('rw', this.db.tables, callback)
  }
  async append(draft: Draft) {
    if (Dexie.currentTransaction?.db !== this.db)
      throw new Error('Ghi sự kiện cần transaction của workspace.')
    const { entityKind, entityId } = draft
    const head = await this.db.heads.get([entityKind, entityId])
    if (
      draft.op !== 'resolve' &&
      (await this.db.conflicts
        .where('state')
        .equals('open')
        .filter((c) => c.entityKind === entityKind && canonical(c.entityId) === canonical(entityId))
        .first())
    )
      throw new Error('Có hai bản khác nhau. Mở Cài đặt để chọn bản cần giữ.')
    const fields = {
      schemaVersion: 1 as const,
      deviceId: this.deviceId,
      eventId: crypto.randomUUID(),
      occurredAt: new Date().toISOString(),
      requires: [],
      ...draft,
      parents: head?.headEventIds ?? [],
      revision: (head?.revision ?? 0) + 1,
    }
    const event = eventSchema.parse({ ...fields, digest: await Dexie.waitFor(hash(fields)) })
    await this.record(event)
    const { eventId, deviceId, op, payload, revision, parents, requires, occurredAt } = event
    await this.db.syncOutbox.add({
      schemaVersion: 1,
      eventId,
      deviceId,
      entityId,
      entityType: entityKind,
      operation: op,
      payload,
      revision,
      parents,
      requires,
      createdAt: occurredAt,
      state: 'pending',
      tries: 0,
      nextTryAt: occurredAt,
    })
    return event
  }
  private async record(event: EventRow) {
    const { eventId, entityKind, entityId, revision } = event
    for (const id of event.requires) required(await this.db.syncEvents.get(id))
    await this.db.syncEvents.add(event)
    await this.db.heads.put({
      schemaVersion: 1,
      entityKind,
      entityId,
      revision,
      headEventIds: [eventId],
    })
  }
  async receive(input: unknown, project: (event: EventRow) => Promise<void>) {
    const event = eventSchema.parse(input)
    const { digest, ...fields } = event
    if ((await hash(fields)) !== digest) throw new Error('Sai mã kiểm tra sự kiện.')
    return this.write(async () => {
      const seen = await this.db.syncEvents.get(event.eventId)
      if (seen) {
        if (seen.digest !== digest) throw new Error('Trùng mã sự kiện khác nội dung.')
        return false
      }
      const head = await this.db.heads.get([event.entityKind, event.entityId])
      if (
        event.revision !== (head?.revision ?? 0) + 1 ||
        canonical(event.parents) !== canonical(head?.headEventIds ?? [])
      )
        throw new Error('Thiếu sự kiện cha hoặc có nhánh khác.')
      await this.record(event)
      await project(event)
      return true
    })
  }
}

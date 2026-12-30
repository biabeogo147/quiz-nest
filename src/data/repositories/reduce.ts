import { z } from 'zod'
import { studySchema, type Conflict, type EventRow } from '../db/model'
import { canonical, required, Store } from './store'
import { LibraryRepository } from './library'
import { ProgressRepository } from './progress'
import { replaySession } from '@/core/sync/session'
import { heads, key, ensure, compare } from '@/core/sync/protocol'

export function selected(e: EventRow, all: Map<string, EventRow>) {
  while (e.op === 'resolve') e = required(all.get(z.uuid().parse(e.payload.chosenHeadId)))
  return e
}
export function published(e: EventRow, all: Map<string, EventRow>) {
  let item = selected(e, all)
  while (item.op !== 'publish') {
    ensure(item.op === 'delete' || item.op === 'restore')
    const parent =
      item.op === 'restore' ? z.uuid().parse(item.payload.chosenHeadId) : required(item.parents[0])
    const next = required(all.get(parent))
    ensure(key(next) === key(item) && next.revision < item.revision)
    item = selected(next, all)
  }
  return item
}
export async function project(
  store: Store,
  events: EventRow[],
  all: Map<string, EventRow>,
  dirty: Set<string>,
) {
  const db = store.db,
    library = new LibraryRepository(store)
  events.sort(compare)
  const tips = heads(events),
    last = required(tips.at(-1))
  const { entityKind, entityId } = last,
    id = required(entityId[0])
  const headEventIds = tips.map((e) => e.eventId)
  const head = {
    schemaVersion: 1 as const,
    entityKind,
    entityId,
    revision: last.revision,
    headEventIds,
  }
  await db.heads.put(head)
  const open = await db.conflicts
    .where('state')
    .equals('open')
    .filter((c) => canonical([c.entityKind, c.entityId]) === key(last))
    .toArray()
  for (const c of open)
    await db.conflicts.put({ ...c, state: 'resolved', resolutionEventId: last.eventId })
  const choices: NonNullable<Conflict['choices']> = []
  let reason = ''
  const winner = tips.find((e) => selected(e, all).op === 'delete') ?? last
  for (const e of events) {
    ensure(entityId.length === (entityKind === 'bookmark' ? 2 : entityKind === 'review' ? 3 : 1))
    if (e.op === 'delete') z.iso.datetime().parse(e.payload.deletedAt)
    if (e.op === 'restore')
      ensure(
        e.parents.includes(z.uuid().parse(e.payload.tombstone)) &&
          selected(required(all.get(String(e.payload.tombstone))), all).op === 'delete',
      )
  }
  switch (entityKind) {
    case 'deck': {
      const values = new Set<string>()
      for (const e of tips) {
        const p = published(e, all),
          rev = await library.revision(id, z.uuid().parse(p.payload.deckRevisionId))
        const deleted = selected(e, all).op === 'delete'
        values.add(canonical([deleted, rev.markdownHash, rev.assets]))
        choices.push({
          id: e.eventId,
          label:
            (deleted ? 'Đã xóa · ' : '') +
            rev.deck.title +
            ' · ' +
            Object.keys(rev.contentHashes).length +
            ' câu · ' +
            new Date(rev.createdAt).toLocaleString('vi-VN'),
          revisionId: rev.deckRevisionId,
        })
      }
      if (values.size > 1) reason = 'Các bản đề khác nhau'
      const p = published(winner, all),
        rev = await library.revision(id, z.uuid().parse(p.payload.deckRevisionId))
      await db.decks.put({
        archived: false,
        ...(await db.decks.get(id)),
        schemaVersion: 1,
        deckId: id,
        deleted: selected(winner, all).op === 'delete',
        activeRevisionId: rev.deckRevisionId,
        title: rev.deck.title,
        tags: rev.deck.tags,
        subject: rev.deck.subject,
        headEventIds: [winner.eventId],
      })
      break
    }
    case 'session': {
      const p = required(all.get(required(events[0]?.requires[0])))
      ensure(p.op === 'publish')
      const rev = await library.revision(
        required(p.entityId[0]),
        z.uuid().parse(p.payload.deckRevisionId),
      )
      const result = replaySession(events, rev)
      for (const attempt of result.attempts) {
        const old = await db.attempts.get(attempt.attemptId)
        if (!old) {
          await db.attempts.add(attempt)
          dirty.add(attempt.deckId)
        } else ensure(canonical(old) === canonical(attempt))
      }
      if (result.conflict) {
        reason = rev.deck.title + ' · Có nhiều bản làm bài'
        for (const tip of tips) {
          const s = result.branch(tip.eventId).state
          choices.push({
            id: tip.eventId,
            submitted: s.status === 'submitted',
            label:
              (s.status === 'submitted' ? 'Đã nộp' : 'Đang làm') +
              ' · câu ' +
              (s.questionOrder.indexOf(s.currentQuestionId) + 1) +
              ' · ' +
              Math.floor(s.elapsedMs / 1000) +
              ' giây · ' +
              (s.questionOrder
                .flatMap((q, i) => {
                  const answers = s.answers[q] ?? []
                  if (!answers.length) return []
                  const labels = required(s.optionOrder[q]).flatMap((option, index) =>
                    answers.includes(option) ? [String.fromCharCode(65 + index)] : [],
                  )
                  return ['Câu ' + (i + 1) + ' → ' + labels.join(', ')]
                })
                .join(' / ') || 'Chưa trả lời'),
          })
        }
      }
      const s = result.conflict ? result.branch(result.main.eventId).state : result.state
      await db.leases.delete(id)
      await db.sessions.put({
        ...s,
        headEventIds: result.conflict ? headEventIds : [result.main.eventId],
      })
      await db.sessionAnswers.where({ sessionId: id }).delete()
      for (const [questionId, selectedOptionIds] of Object.entries(s.answers)) {
        const source = required(all.get(result.writes.get(questionId)?.[0] ?? result.main.eventId))
        await db.sessionAnswers.put({
          schemaVersion: 1,
          sessionId: id,
          questionId,
          selectedOptionIds,
          updatedAt: source.occurredAt,
          sourceEventId: source.eventId,
        })
      }
      break
    }
    case 'attempt': {
      const attempt = required(await db.attempts.get(id))
      for (const e of events) ensure(['delete', 'restore'].includes(e.op) && e.requires[0] === id)
      dirty.add(attempt.deckId)
      break
    }
    case 'review':
    case 'bookmark':
    case 'library': {
      for (const e of events) {
        const source = required(all.get(required(e.requires[0])))
        ensure(source.op === 'publish' && source.entityId[0] === id)
        if (entityKind === 'library') {
          ensure(e.op === 'patch')
          continue
        }
        const rev = await library.revision(id, z.uuid().parse(source.payload.deckRevisionId))
        const content = required(rev.contentHashes[required(entityId[1])])
        if (entityKind === 'review') {
          ensure(
            e.op === 'rate' && entityId[2] === content && e.payload.reviewedAt === e.occurredAt,
          )
          z.enum(['correct', 'incorrect']).parse(e.payload.grade)
        } else ensure((e.op === 'set' && e.payload.present === true) || e.op === 'delete')
      }
      if (entityKind === 'review') dirty.add(id)
      else if (entityKind === 'bookmark')
        await db.bookmarks.put({
          schemaVersion: 1,
          deckId: id,
          questionId: required(entityId[1]),
          present: winner.op === 'set',
          changedAt: winner.occurredAt,
          headEventIds,
        })
      else {
        const patch = z.strictObject({
          folder: z.string().max(120).optional(),
          archived: z.boolean().optional(),
          libraryNote: z.string().nullable().optional(),
        })
        const deck = required(await db.decks.get(id))
        for (const e of events) {
          const change = patch.parse(e.payload)
          if (change.folder !== undefined) deck.folder = change.folder
          if (change.archived !== undefined) deck.archived = change.archived
          if (change.libraryNote !== undefined) deck.libraryNote = change.libraryNote ?? undefined
        }
        await db.decks.put(deck)
      }
      break
    }
    case 'settings': {
      ensure(id === 'study')
      let settings = { mode: 'practice', shuffleOptions: false, shuffleQuestions: false }
      for (const e of events) {
        ensure(e.op === 'patch')
        settings = { ...settings, ...studySchema.partial().parse(e.payload) }
      }
      await db.userSettings.put({
        ...studySchema.parse(settings),
        schemaVersion: 1,
        id: 'study',
        headEventIds,
      })
    }
  }
  if (reason)
    await db.conflicts.put({
      ...head,
      headsKey: canonical(headEventIds),
      reason,
      state: 'open',
      createdAt: last.occurredAt,
      choices,
    })
}
export async function reduce(store: Store, changed: EventRow[]) {
  if (!changed.length) return
  const dirty = new Set<string>()
  const groups = new Map<string, EventRow[]>()
  const all = new Map<string, EventRow>()
  const requiredIds = new Set<string>()
  for (const e of changed) {
    if (groups.has(key(e))) continue
    const group = await store.db.syncEvents
      .where({ entityKind: e.entityKind, entityId: e.entityId })
      .toArray()
    groups.set(key(e), group)
    for (const item of group) {
      all.set(item.eventId, item)
      for (const dep of item.requires) requiredIds.add(dep)
    }
  }
  for (const dep of await store.db.syncEvents.bulkGet([...requiredIds]))
    if (dep) all.set(dep.eventId, dep)
  const order = ['deck', 'library', 'session', 'attempt', 'settings', 'bookmark', 'review']
  const rank = (group: EventRow[]) => order.indexOf(required(group[0]).entityKind)
  for (const group of [...groups.values()].sort((a, b) => rank(a) - rank(b)))
    await project(store, group, all, dirty)
  const progress = new ProgressRepository(store, new LibraryRepository(store))
  for (const id of dirty) await progress.rebuild(id)
}

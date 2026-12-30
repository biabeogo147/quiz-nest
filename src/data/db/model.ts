import type { Deck, Question, AnswerOption } from '@/core/markdown/model'
import type { QuizSession } from '@/core/quiz/engine'
import type { Progress, Review } from '@/core/progress/engine'
import { z } from 'zod'

export type Row = { schemaVersion: 1 }
export type Scope = { kind: 'guest' } | { kind: 'account'; accountId: string }
export type Head = Row & { headEventIds: string[] }
export type DeckRow = Head & {
  deckId: string
  title: string
  subject?: string
  tags: string[]
  activeRevisionId: string
  archived: boolean
  deleted: boolean
  folder?: string
  libraryNote?: string
}
export type RevisionKey = { deckId: string; deckRevisionId: string }
export type Revision = Row &
  RevisionKey & {
    parentRevisionIds: string[]
    markdownHash: string
    assets: Record<string, string>
    blockOrder: string[]
    createdAt: string
    formatVersion: '1.0'
    publishedBy: string
    questionStorage?: 'embedded'
    deck: Deck
    contentHashes: Record<string, string>
  }
export type QuestionRow = Row &
  RevisionKey & { questionId: string; optionIds: string[]; contentHash: string } & Pick<
    Question,
    'groupId' | 'type' | 'promptMd' | 'points' | 'tags' | 'difficulty' | 'explanationMd'
  >
export type GroupRow = Row &
  RevisionKey & { groupId: string; passageMd: string; questionIds: string[] }
export type OptionRow = Row & RevisionKey & AnswerOption & { questionId: string; optionId: string }
export type Asset = Row & { hash: string; mime: string; sizeBytes: number; bytes: Blob }
export type Session = Head & QuizSession
export type Answer = Row & {
  sessionId: string
  questionId: string
  selectedOptionIds: string[]
  updatedAt: string
  sourceEventId: string
}
export type Attempt = Row &
  Pick<
    QuizSession,
    | 'sessionId'
    | 'deckId'
    | 'deckRevisionId'
    | 'elapsedMs'
    | 'questionOrder'
    | 'optionOrder'
    | 'answers'
  > & {
    attemptId: string
    submittedEventId: string
    submittedAt: string
    totalEarned: number
    totalMax: number
    grading: Record<
      string,
      { correctOptionIds: string[]; earned: number; max: number; contentHash: string }
    >
  }
export type Bookmark = Head & {
  deckId: string
  questionId: string
  present: boolean
  changedAt: string
}
export const studySchema = z.strictObject({
  mode: z.enum(['practice', 'exam']),
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
})
export type Study = z.infer<typeof studySchema>
export type Settings = Head & Study & { id: 'study' }
export const deviceSchema = z.strictObject({
  theme: z.enum(['system', 'light', 'dark']),
  fontScale: z.number().positive(),
  lastOpenSessionId: z.string().optional(),
  syncEnabled: z.boolean(),
})
export type Device = Row & z.infer<typeof deviceSchema> & { deviceId: string }
export const eventSchema = z.strictObject({
  schemaVersion: z.literal(1),
  eventId: z.uuid(),
  deviceId: z.uuid(),
  entityKind: z.enum(['deck', 'library', 'session', 'attempt', 'bookmark', 'review', 'settings']),
  entityId: z.array(z.string().min(1)).min(1),
  op: z.enum([
    'resolve',
    'publish',
    'patch',
    'start',
    'checkpoint',
    'submit',
    'set',
    'delete',
    'restore',
    'rate',
  ]),
  payload: z.record(z.string(), z.unknown()),
  parents: z.array(z.uuid()),
  requires: z.array(z.uuid()),
  revision: z.number().int().positive(),
  occurredAt: z.iso.datetime(),
  digest: z.string().regex(/^[a-f0-9]{64}$/),
})
export type EventRow = z.infer<typeof eventSchema>
export type Outbox = Row &
  Pick<
    EventRow,
    'eventId' | 'deviceId' | 'entityId' | 'payload' | 'revision' | 'parents' | 'requires'
  > & {
    entityType: EventRow['entityKind']
    operation: EventRow['op']
    createdAt: string
    state: 'pending' | 'sending' | 'retry' | 'blocked'
    tries: number
    nextTryAt: string
    leaseUntil?: string
    lastErrorCode?: string
    batchId?: string
  }
export type SyncState = Row & {
  deviceId: string
  remoteSpace: string
  phase: string
  lastSuccessAt?: string
  lastCompleteScanAt?: string
  batches?: Record<string, string>
  objects?: string[]
  archives?: { key: string; createdAt: string; pending: number }[]
  archive?: { file: Blob; pendingIds: string[] }
  pendingFileIds: string[]
  lastErrorCode?: string
}
export type Conflict = Head & {
  entityKind: string
  entityId: string[]
  headsKey: string
  reason: string
  state: 'open' | 'resolved'
  createdAt: string
  choices?: { id: string; label: string; revisionId?: string; submitted?: boolean }[]
  resolutionEventId?: string
}
export type Lease = Row & { sessionId: string; token: string; expiresAt: number }
export type QuestionProgress = Row & Progress
export type ReviewState = Head & Review

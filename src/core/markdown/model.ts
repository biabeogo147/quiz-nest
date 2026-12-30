import { z } from 'zod'
import { isAlias, isMap, isScalar, isNode, parseDocument, visit } from 'yaml'

const text = z.string().trim().min(1)
const tags = z
  .array(text)
  .default([])
  .transform((items) => [...new Set(items)])
export const headerSchema = z
  .object({
    schema_version: z.literal('1.0'),
    id: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/),
    title: text,
    subject: text.optional(),
    tags,
  })
  .catchall(z.unknown())
export const questionSchema = z
  .object({
    type: z.enum(['single', 'multiple']),
    tags,
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    points: z.number().int().min(1).max(1000).default(1),
  })
  .catchall(z.unknown())
export const groupSchema = z.object({ type: z.literal('group') }).catchall(z.unknown())
export function readMapping(source: string, keys: string[]): Record<string, unknown> | undefined {
  const doc = parseDocument(source, { version: '1.2', schema: 'core', uniqueKeys: true })
  if (doc.errors.length || doc.warnings.length || !isMap(doc.contents)) return
  let invalid = false
  visit(doc, (_, node) => {
    if (isAlias(node) || (isNode(node) && (node.tag || node.anchor))) invalid = true
    if (
      isMap(node) &&
      node.items.some(
        (pair) =>
          !isScalar(pair.key) || typeof pair.key.value !== 'string' || pair.key.value === '<<',
      )
    )
      invalid = true
  })
  if (invalid) return
  const fields: Record<string, unknown> = doc.toJS({ maxAliasCount: 0 })
  if (Object.keys(fields).some((key) => !keys.includes(key) && !key.startsWith('x-'))) return
  return fields
}
export type AnswerOption = { id: string; bodyMd: string; correct: boolean }
export type Question = z.infer<typeof questionSchema> & {
  id: string
  groupId?: string
  promptMd: string
  options: AnswerOption[]
  explanationMd?: string
}
export type QuestionGroup = z.infer<typeof groupSchema> & {
  id: string
  passageMd: string
  questions: Question[]
}
export type Deck = z.infer<typeof headerSchema> & {
  blocks: (Question | QuestionGroup)[]
  markdownBytes: Uint8Array
  assetPaths: string[]
}
export type Code =
  | 'E_HEADER'
  | 'E_VERSION'
  | 'E_ID'
  | 'E_DUP_ID'
  | 'E_STRUCTURE'
  | 'E_OPTIONS'
  | 'E_NO_CORRECT'
  | 'E_SINGLE_MANY'
  | 'E_EMPTY_GROUP'
  | 'E_UNSAFE'
  | 'E_ASSET_MISSING'
  | 'W_DUP_TAG'
export type Diagnostic = {
  severity: 'error' | 'warning'
  code: Code
  line: number
  column: number
  id?: string
  message: string
  hint: string
  originalLine?: number
}
export type ParseResult = ({ ok: true; deck: Deck } | { ok: false }) & { diagnostics: Diagnostic[] }

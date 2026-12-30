import { z } from 'zod'
const optional = (pattern: RegExp) =>
  z.preprocess((v) => (v === '' ? undefined : v), z.string().trim().regex(pattern).optional())
const schema = z
  .object({
    VITE_APP_NAME: z.string().trim().min(1).max(40).default('Quiz Studio'),
    VITE_GOOGLE_CLIENT_ID: optional(/^\d+[-\w]*\.apps\.googleusercontent\.com$/),
    VITE_GOOGLE_PICKER_API_KEY: optional(/^[\w-]+$/),
    VITE_GOOGLE_PROJECT_NUMBER: optional(/^\d+$/),
  })
  .refine(
    (v) => Boolean(v.VITE_GOOGLE_PICKER_API_KEY) === Boolean(v.VITE_GOOGLE_PROJECT_NUMBER),
    'Cần cả API key và số dự án cho Google Picker.',
  )
export function parseEnv(input: unknown) {
  return schema.parse(input)
}

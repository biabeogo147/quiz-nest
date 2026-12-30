import { combinedSignal } from '@/utils/browser'
import { z } from 'zod'
export type Space = 'drive' | 'appDataFolder'
export type TokenProvider = { token: () => string; invalidate: () => void; signal: AbortSignal }
export type DriveCode =
  | 'authorization'
  | 'forbidden'
  | 'missing'
  | 'quota'
  | 'limited'
  | 'server'
  | 'network'
  | 'cancelled'
  | 'invalid'
  | 'conflict'
const messages: Record<DriveCode, string> = {
  authorization: 'Cần kết nối lại Google Drive.',
  forbidden: 'Không có quyền thực hiện thao tác này.',
  missing: 'Không tìm thấy tệp hoặc bạn chưa cấp quyền truy cập.',
  quota: 'Google Drive đã hết dung lượng.',
  limited: 'Đã đạt giới hạn yêu cầu. Hãy thử lại sau.',
  server: 'Google Drive tạm thời không phản hồi.',
  network: 'Không thể kết nối Google Drive. Kiểm tra mạng và thử lại.',
  cancelled: 'Đã hủy yêu cầu.',
  invalid: 'Dữ liệu Google Drive không hợp lệ.',
  conflict: 'Có nhiều mục cùng mã trên Drive. Cần kiểm tra trước khi ghi.',
}
export class DriveError extends Error {
  constructor(
    readonly code: DriveCode,
    readonly status?: number,
    readonly retryAfterMs?: number,
  ) {
    super(messages[code])
  }
  get retryable() {
    return ['limited', 'server', 'network'].includes(this.code)
  }
}
async function normalize(response: Response) {
  const status = response.status
  const body: unknown = await response.json().catch(() => null)
  const parsed = z
    .object({ error: z.object({ errors: z.array(z.object({ reason: z.string() })) }) })
    .safeParse(body)
  const reason = parsed.success ? parsed.data.error.errors[0]?.reason : ''
  const after = response.headers.get('Retry-After')
  const delay = after
    ? Number.isFinite(+after)
      ? Number(after) * 1000
      : Date.parse(after) - Date.now()
    : 0
  const code =
    status === 401 || reason === 'authError'
      ? 'authorization'
      : status === 429 || reason === 'userRateLimitExceeded' || reason === 'rateLimitExceeded'
        ? 'limited'
        : reason === 'storageQuotaExceeded'
          ? 'quota'
          : status === 403
            ? 'forbidden'
            : status === 404
              ? 'missing'
              : status === 409
                ? 'conflict'
                : status >= 500
                  ? 'server'
                  : 'invalid'
  return new DriveError(code, status, Math.max(0, delay || 0))
}
const fields =
  'id,name,mimeType,parents,spaces,appProperties,trashed,modifiedTime,version,sha256Checksum,capabilities(canTrash,canDelete,canEdit)'
const file = z.object({
  id: z.string().min(1),
  name: z.string(),
  mimeType: z.string(),
  parents: z.array(z.string()).optional(),
  spaces: z.array(z.string()).optional(),
  appProperties: z.record(z.string(), z.string()).optional(),
  trashed: z.boolean().optional(),
  version: z.string().optional(),
  sha256Checksum: z.string().optional(),
  modifiedTime: z.string().optional(),
  capabilities: z
    .object({
      canTrash: z.boolean().optional(),
      canDelete: z.boolean().optional(),
      canEdit: z.boolean().optional(),
    })
    .optional(),
})
export type DriveFile = z.infer<typeof file>
export type Metadata = {
  name: string
  mimeType: string
  parents?: string[]
  appProperties?: Record<string, string>
}
const root = 'https://www.googleapis.com'
const base = '/drive/v3/'
const path = (id: string) => {
  if (!/^[\w-]+$/.test(id)) throw new DriveError('invalid')
  return 'files/' + id
}
const pause = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DriveError('cancelled'))
      return
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', cancel)
      resolve()
    }, ms)
    function cancel() {
      clearTimeout(timer)
      reject(new DriveError('cancelled'))
    }
    signal.addEventListener('abort', cancel, { once: true })
  })

export class DriveClient {
  constructor(
    private readonly auth: TokenProvider,
    private readonly fetcher: typeof fetch = fetch,
    private readonly wait = pause,
  ) {}
  private async request<T>(
    endpoint: string,
    params: Record<string, string>,
    init: RequestInit,
    read: (r: Response) => Promise<T>,
    signal?: AbortSignal,
    upload = false,
  ) {
    const combined = signal ? combinedSignal(signal, this.auth.signal) : this.auth.signal
    const url =
      root + (upload ? '/upload' : '') + base + endpoint + '?' + new URLSearchParams(params)
    for (let i = 0; ; i++) {
      try {
        if (combined.aborted) throw new DriveError('cancelled')
        const headers = new Headers(init.headers)
        headers.set('Authorization', 'Bearer ' + this.auth.token())
        const fetcher = this.fetcher
        const response = await fetcher(url, {
          ...init,
          headers,
          signal: combined,
          credentials: 'omit',
          redirect: 'error',
        })
        if (!response.ok) throw await normalize(response)
        const value = await read(response)
        if (combined.aborted) throw new DriveError('cancelled')
        return value
      } catch (e) {
        if (combined.aborted && !(e instanceof DriveError && e.code === 'authorization'))
          throw new DriveError('cancelled')
        const error =
          e instanceof DriveError
            ? e
            : e instanceof z.ZodError || e instanceof SyntaxError
              ? new DriveError('invalid')
              : new DriveError('network')
        if (error.code === 'authorization') this.auth.invalidate()
        // Do not repeat a write with an unknown outcome.
        if (init.method || !error.retryable || i >= 3) throw error
        await this.wait(
          Math.max(error.retryAfterMs ?? 0, 1000 * 2 ** i + Math.floor(Math.random() * 1000)),
          combined,
        )
      }
    }
  }
  private json<T>(schema: z.ZodType<T>) {
    return async (r: Response) => schema.parse(await r.json())
  }
  about(signal?: AbortSignal) {
    return this.request(
      'about',
      { fields: 'user(permissionId,displayName,emailAddress)' },
      {},
      this.json(
        z.object({
          user: z.object({
            permissionId: z.string().min(1),
            displayName: z.string().optional(),
            emailAddress: z.string().optional(),
          }),
        }),
      ),
      signal,
    ).then((data) => data.user)
  }
  async list(space: Space, q = 'trashed = false', signal?: AbortSignal) {
    const seen = new Set<string>(),
      result: DriveFile[] = []
    let pageToken: string | undefined
    do {
      const params: Record<string, string> = {
        spaces: space,
        fields: 'nextPageToken,incompleteSearch,files(' + fields + ')',
        pageSize: '100',
        q,
      }
      if (pageToken) params.pageToken = pageToken
      const page = await this.request(
        'files',
        params,
        {},
        this.json(
          z.object({
            files: z.array(file),
            nextPageToken: z.string().optional(),
            incompleteSearch: z.boolean().optional(),
          }),
        ),
        signal,
      )
      if (page.incompleteSearch || (page.nextPageToken && seen.has(page.nextPageToken)))
        throw new DriveError('invalid')
      result.push(...page.files)
      pageToken = page.nextPageToken
      if (pageToken) seen.add(pageToken)
    } while (pageToken)
    return result
  }
  metadata(id: string, signal?: AbortSignal) {
    return this.request(path(id), { fields }, {}, this.json(file), signal)
  }
  download(id: string, signal?: AbortSignal) {
    return this.request(
      path(id),
      { alt: 'media' },
      {},
      async (r) => new Uint8Array(await r.arrayBuffer()),
      signal,
    )
  }
  private write(
    id: string | undefined,
    meta: Partial<Metadata> & { trashed?: boolean },
    content?: Blob,
    signal?: AbortSignal,
  ) {
    const endpoint = id ? path(id) : 'files',
      method = id ? 'PATCH' : 'POST'
    if (!content)
      return this.request(
        endpoint,
        { fields },
        { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(meta) },
        this.json(file),
        signal,
      )
    const boundary = 'quiz_' + crypto.randomUUID()
    const mime = meta.mimeType || content.type || 'application/octet-stream'
    if (!/^[\w.+-]+\/[\w.+-]+$/.test(mime)) throw new DriveError('invalid')
    const body = new Blob([
      '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',
      JSON.stringify(meta),
      '\r\n--' + boundary + '\r\nContent-Type: ' + mime + '\r\n\r\n',
      content,
      '\r\n--' + boundary + '--\r\n',
    ])
    return this.request(
      endpoint,
      { uploadType: 'multipart', fields },
      { method, headers: { 'Content-Type': 'multipart/related; boundary=' + boundary }, body },
      this.json(file),
      signal,
      true,
    )
  }
  create(metadata: Metadata, content?: Blob, signal?: AbortSignal) {
    return this.write(undefined, metadata, content, signal)
  }
  update(
    id: string,
    metadata: Partial<Omit<Metadata, 'parents'>>,
    content?: Blob,
    signal?: AbortSignal,
  ) {
    return this.write(id, metadata, content, signal)
  }
  async remove(id: string, signal?: AbortSignal) {
    const info = await this.metadata(id, signal)
    if (info.spaces?.includes('appDataFolder')) {
      if (!info.capabilities?.canDelete) throw new DriveError('forbidden')
      await this.request(path(id), {}, { method: 'DELETE' }, async () => undefined, signal)
    } else {
      if (!info.capabilities?.canTrash) throw new DriveError('forbidden')
      await this.write(id, { trashed: true }, undefined, signal)
    }
  }
}

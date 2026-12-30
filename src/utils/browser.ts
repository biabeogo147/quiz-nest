// Older WebKit versions may support AbortController without AbortSignal.any.
export function combinedSignal(first: AbortSignal, second: AbortSignal) {
  if (typeof AbortSignal.any === 'function') return AbortSignal.any([first, second])
  if (first.aborted) return first
  if (second.aborted) return second
  const controller = new AbortController()
  const cancel = () => {
    controller.abort()
    first.removeEventListener('abort', cancel)
    second.removeEventListener('abort', cancel)
  }
  first.addEventListener('abort', cancel)
  second.addEventListener('abort', cancel)
  return controller.signal
}
export function quotaFailure(error: unknown) {
  return (
    error instanceof Error &&
    (error.name === 'QuotaExceededError' ||
      error.name === 'QuotaExceeded' ||
      /quota exceeded/i.test(error.message))
  )
}
export const quotaMessage =
  'Máy không đủ dung lượng để lưu. Hãy giải phóng dung lượng rồi thử lại. Đừng xóa dữ liệu Quiz Studio khi chưa sao lưu.'

import { runtime } from './runtime'

export function download(name: string, bytes: Uint8Array) {
  return exportFile(name, new Blob([new Uint8Array(bytes)]))
}
export async function exportFile(name: string, file: Blob) {
  if (!runtime.bundled) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    return
  }
  try {
    const { shareFile } = await import('./share-file')
    await shareFile(name, file)
  } catch {
    throw new Error('Chưa chia sẻ được tệp. Hãy thử lại và kiểm tra nơi lưu.')
  }
}

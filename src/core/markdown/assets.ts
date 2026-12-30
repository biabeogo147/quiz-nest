export type Assets = ReadonlyMap<string, Uint8Array>
export function assetPath(url: string) {
  let path: string
  try {
    path = decodeURIComponent(url).normalize('NFC')
  } catch {
    return
  }
  if (
    /[\\?#:%\p{Cc}]/u.test(path) ||
    path.split('/').some((segment) => !segment || segment === '.' || segment === '..')
  )
    return
  if (/\.(?:png|jpe?g|webp)$/i.test(path)) return path
}
export function imageMime(path: string, bytes: Uint8Array) {
  const starts = (values: number[], at = 0) => values.every((value, i) => bytes[at + i] === value)
  if (/\.png$/i.test(path) && starts([137, 80, 78, 71, 13, 10, 26, 10])) return 'image/png'
  if (/\.jpe?g$/i.test(path) && starts([255, 216, 255])) return 'image/jpeg'
  if (/\.webp$/i.test(path) && starts([82, 73, 70, 70]) && starts([87, 69, 66, 80], 8))
    return 'image/webp'
}
export function indexAssets(files: Assets) {
  const index = new Map<string, Uint8Array>()
  for (const [raw, bytes] of files) {
    const path = assetPath(raw)
    if (!path || index.has(path) || !imageMime(path, bytes)) return
    index.set(path, bytes)
  }
  return index
}

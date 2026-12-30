import { parseDocument } from 'yaml'
import { parseDeck } from '@/core/markdown/parser'
import type { Assets } from '@/core/markdown/assets'
import { assetPath } from '@/core/markdown/assets'
import { markdown } from '@/core/markdown/content'
import { visit } from 'unist-util-visit'
import { canonical, hash } from '@/data/repositories/store'
import type { Workspace } from '@/app/local'

export function editHeader(
  bytes: Uint8Array,
  patch: Record<string, string | string[] | undefined>,
) {
  const source = new TextDecoder().decode(bytes)
  const end = source.search(/(?:\r\n?|\n)---(?:\r\n?|\n)/)
  if (end < 0) throw new Error('Thiếu phần đầu YAML.')
  const doc = parseDocument(source.slice(3, end))
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) doc.delete(key)
    else doc.set(key, value)
  }
  return '---\n' + doc.toString().trimEnd() + source.slice(end)
}
export async function preview(repo: Workspace, input: Uint8Array, images: Assets) {
  const files = new Map(images)
  // Flat file pickers drop parent directories. Match only unambiguous basenames.
  const refs = new Set<string>()
  if (images.size)
    visit(markdown.parse(new TextDecoder().decode(input)), 'image', (node) => {
      const path = assetPath(node.url)
      if (path) refs.add(path)
    })
  const counts = new Map<string, number>()
  for (const ref of refs) {
    const name = ref.split('/').at(-1)!
    counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  for (const path of refs) {
    const name = path.split('/').at(-1)!
    const bytes = images.get(name)
    if (!files.has(path) && bytes && counts.get(name) === 1) files.set(path, bytes)
  }
  const parsed = parseDeck(input, files)
  if (!parsed.ok) return { parsed, files }
  const deck = parsed.deck
  const existing = (await repo.library.all()).find((d) => d.deckId === deck.id)
  const old = existing ? await repo.library.revision(deck.id) : undefined
  const manifest = Object.fromEntries(
    await Promise.all(deck.assetPaths.map(async (p) => [p, await hash(files.get(p))])),
  )
  const identical =
    old && old.markdownHash === (await hash(input)) && canonical(old.assets) === canonical(manifest)
  return { parsed, files, old, identical, deleted: existing?.deleted }
}

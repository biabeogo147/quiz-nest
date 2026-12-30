import type { Root } from 'hast'
import { visit } from 'unist-util-visit'
import remarkRehype from 'remark-rehype'
import sanitize, { defaultSchema } from 'rehype-sanitize'
import stringify from 'rehype-stringify'
import { markdown, renderMath, safeLink } from './content'
import { assetPath, imageMime, indexAssets, type Assets } from './assets'
import 'katex/dist/katex.min.css'

const pipeline = markdown()
  .use(remarkRehype)
  .use(sanitize, {
    ...defaultSchema,
    attributes: {
      ...defaultSchema.attributes,
      code: [['className', /^language-/, 'math-inline', 'math-display']],
    },
  })
  .use(stringify, { allowDangerousHtml: true })

function encodeImage(bytes: Uint8Array) {
  let data = ''
  for (let start = 0; start < bytes.length; start += 8192)
    data += String.fromCharCode(...bytes.subarray(start, start + 8192))
  return btoa(data)
}

export function renderMarkdown(source: string, assets: Assets = new Map()) {
  let files: ReturnType<typeof indexAssets>
  const tree: Root = pipeline.runSync(pipeline.parse(source))
  // Raw Markdown HTML is dropped by remark-rehype. Only trusted KaTeX output
  // may create raw nodes, after the entire untrusted tree has been sanitized.
  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName === 'a' && !safeLink(String(node.properties.href))) delete node.properties.href
    if (node.tagName === 'img') {
      files ??= indexAssets(assets)
      node.properties.decoding = 'async'
      const path = assetPath(String(node.properties.src))
      const bytes = path && files?.get(path)
      const mime = path && bytes && imageMime(path, bytes)
      delete node.properties.src
      if (mime && bytes && String(node.properties.alt ?? '').trim())
        node.properties.src = 'data:' + mime + ';base64,' + encodeImage(bytes)
    }
    const classes = node.properties.className
    if (node.tagName !== 'code' || !Array.isArray(classes) || !parent || index === undefined) return
    const display = classes.includes('math-display')
    if (!display && !classes.includes('math-inline')) return
    const first = node.children[0]
    if (first?.type !== 'text') return
    try {
      parent.children[index] = { type: 'raw', value: renderMath(first.value, display) }
    } catch {
      // Preserve invalid formula as escaped text when previewing an invalid deck.
      node.properties = {}
    }
  })
  return pipeline.stringify(tree)
}

import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import katex from 'katex'
import type { Nodes, Root } from 'mdast'
import { visit } from 'unist-util-visit'
import { assetPath, type Assets } from './assets'
import type { Code } from './model'

export const markdown = unified().use(remarkParse).use(remarkGfm).use(remarkMath)
export const documentParser = markdown().use(remarkFrontmatter, ['yaml'])
export function raw(source: string, node: Nodes) {
  return source.slice(node.position?.start.offset, node.position?.end.offset)
}
export function renderMath(value: string, displayMode: boolean) {
  return katex.renderToString(value, {
    displayMode,
    trust: false,
    throwOnError: true,
    maxExpand: 1000,
    maxSize: 20,
    strict: 'error',
  })
}
export function safeLink(url: string) {
  return !/[\p{Cc}\\]/u.test(url) && /^(?:https?:\/\/|mailto:|#)/i.test(url)
}

export function inspectContent(
  tree: Root,
  source: string,
  files: Assets,
  report: (node: Nodes, code: Code, message: string, hint: string) => void,
) {
  const paths = new Set<string>()
  visit(tree, (node) => {
    const unsafe = (why: string) =>
      report(node, 'E_UNSAFE', why, 'Chỉ dùng Markdown và hình cục bộ hợp lệ.')
    const structure = (why: string) =>
      report(node, 'E_STRUCTURE', why, 'Kiểm tra cú pháp và dấu đóng.')
    switch (node.type) {
      case 'html':
      case 'imageReference':
        unsafe('Không hỗ trợ HTML thô hoặc ảnh dạng tham chiếu.')
        break
      case 'link':
      case 'definition':
        if (!safeLink(node.url)) unsafe('Liên kết không an toàn.')
        break
      case 'image': {
        const path = assetPath(node.url)
        if (!node.alt?.trim() || !path) unsafe('Ảnh cần mô tả và đường dẫn tương đối an toàn.')
        else if (!files.has(path))
          report(node, 'E_ASSET_MISSING', 'Không tìm thấy ' + path + '.', 'Chọn ảnh đi kèm bộ đề.')
        else paths.add(path)
        break
      }
      case 'code': {
        const lines = raw(source, node).split('\n')
        const fence = lines[0]?.match(/^(\x60{3,}|~{3,})/)?.[1]
        const closing = lines
          .at(-1)
          ?.replace(/^(?:[ \t]*>[ \t]?)*[ \t]{0,3}/, '')
          .trimEnd()
        if (
          fence &&
          (lines.length < 2 ||
            !closing ||
            closing.length < fence.length ||
            ![...closing].every((char) => char === fence[0]))
        )
          structure('Khối mã chưa đóng.')
        break
      }
      case 'math':
      case 'inlineMath': {
        const md = raw(source, node)
        if (
          !node.value.trim() ||
          (node.type === 'math' ? !/^\$\$\n[\s\S]*\n\s*\$\$$/.test(md) : md.startsWith('$$'))
        ) {
          structure('Dùng $…$ trong dòng hoặc $$ trên hai dòng riêng.')
          break
        }
        try {
          renderMath(node.value, node.type === 'math')
        } catch {
          structure('Công thức toán không hợp lệ.')
        }
        break
      }
      case 'text':
        if (/(?<!\\)(?:\\\\)*\$/.test(raw(source, node)))
          structure('Dấu $ chưa ghép cặp. Viết \\$ nếu là tiền tệ.')
        break
    }
  })
  return [...paths]
}

import type { Heading, List, Nodes, RootContent } from 'mdast'
import { indexAssets, type Assets } from './assets'
import { documentParser, inspectContent, raw } from './content'
import {
  groupSchema,
  headerSchema,
  questionSchema,
  readMapping,
  type AnswerOption,
  type Code,
  type Deck,
  type Diagnostic,
  type ParseResult,
  type Question,
  type QuestionGroup,
} from './model'

type Block = RootContent[]
function isTask(node: RootContent): node is List {
  return node.type === 'list' && node.children.some((item) => item.checked != null)
}
function sections(nodes: Block, depth: number) {
  const indices = nodes.flatMap((node, i) =>
    node.type === 'heading' && node.depth === depth ? [i] : [],
  )
  return {
    before: nodes.slice(0, indices[0]),
    parts: indices.map((start, i) => nodes.slice(start, indices[i + 1])),
  }
}

export function parseDeck(input: string | Uint8Array, assets: Assets = new Map()): ParseResult {
  const diagnostics: Diagnostic[] = []
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input)
  let current: string | undefined
  function issue(
    node: Nodes | undefined,
    code: Code,
    message: string,
    hint: string,
    originalLine?: number,
  ) {
    const start = node?.position?.start
    diagnostics.push({
      severity: code === 'W_DUP_TAG' ? 'warning' : 'error',
      code,
      message,
      hint,
      id: current,
      line: start?.line ?? 1,
      column: start?.column ?? 1,
      originalLine,
    })
  }
  function fail(code: Code, message: string, hint: string): ParseResult {
    issue(undefined, code, message, hint)
    return { ok: false, diagnostics }
  }
  let source: string
  try {
    source = new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/\r\n?/g, '\n')
  } catch {
    return fail('E_HEADER', 'Tệp không phải UTF-8.', 'Lưu lại tệp ở dạng UTF-8.')
  }
  const lines = source.split('\n')
  const tree = documentParser.parse(source)
  const header = tree.children[0]
  if (
    header?.type !== 'yaml' ||
    lines[0] !== '---' ||
    lines[(header.position?.end.line ?? 0) - 1] !== '---'
  )
    return fail('E_HEADER', 'Thiếu phần đầu YAML.', 'Đặt --- trên dòng riêng trước và sau YAML.')
  function headerError(code: Code, key: string, message: string, hint: string): ParseResult {
    const row =
      header?.type === 'yaml'
        ? header.value.split('\n').findIndex((line) => line.startsWith(key + ':'))
        : -1
    diagnostics.push({
      code,
      severity: 'error',
      line: row < 0 ? 1 : row + 2,
      column: 1,
      message,
      hint,
    })
    return { ok: false, diagnostics }
  }
  const mapping = readMapping(header.value, Object.keys(headerSchema.shape))
  if (mapping?.schema_version !== undefined && mapping.schema_version !== '1.0')
    return headerError(
      'E_VERSION',
      'schema_version',
      'Phiên bản bộ đề chưa được hỗ trợ.',
      'Dùng schema_version: "1.0".',
    )
  const parsed = headerSchema.safeParse(mapping)
  if (!parsed.success) {
    const key = String(parsed.error.issues[0]?.path[0] ?? '')
    if (key === 'id' && mapping?.id !== undefined)
      return headerError(
        'E_ID',
        key,
        'Mã bộ đề không hợp lệ.',
        'Dùng chữ, số, dấu gạch ngang hoặc gạch dưới.',
      )
    return headerError(
      'E_HEADER',
      key,
      key ? 'Thiếu hoặc sai trường ' + key + '.' : 'YAML không hợp lệ.',
      'Kiểm tra schema_version, id, title, tags và các khóa trùng.',
    )
  }
  const files = indexAssets(assets)
  if (!files)
    return fail(
      'E_UNSAFE',
      'Ảnh bị trùng đường dẫn hoặc sai định dạng.',
      'Kiểm tra tên và nội dung PNG, JPEG, WebP.',
    )
  const seen = new Map<string, number>()
  const blocks: Deck['blocks'] = []
  const structure = (node: Nodes | undefined, message: string) =>
    issue(node, 'E_STRUCTURE', message, 'Kiểm tra cấp tiêu đề, dòng trống và thứ tự các phần.')
  function warnTags(node: Nodes, original: unknown, values: string[]) {
    if (Array.isArray(original) && original.length !== values.length)
      issue(node, 'W_DUP_TAG', 'Thẻ trùng đã được gộp.', 'Có thể bỏ các thẻ lặp.')
  }
  warnTags(header, mapping?.tags, parsed.data.tags)
  function duplicate(id: string, node: Nodes, ids: Map<string, number>) {
    const line = ids.get(id)
    if (line) {
      issue(
        node,
        'E_DUP_ID',
        'Mã ' + id + ' đã dùng ở dòng ' + line + '.',
        'Dùng một mã khác.',
        line,
      )
      return true
    }
    ids.set(id, node.position?.start.line ?? 1)
    return false
  }
  function name(node: Heading) {
    const value = raw(source, node).slice(node.depth + 1)
    if (
      node.position?.start.column !== 1 ||
      lines[(node.position?.start.line ?? 0) - 1] !== '#'.repeat(node.depth) + ' ' + value
    )
      return ''
    return value
  }
  function content(nodes: Block, parent: Nodes, label: string) {
    const first = nodes[0],
      last = nodes.at(-1)
    if (!first || !last) {
      structure(parent, 'Thiếu ' + label + '.')
      return ''
    }
    for (const node of nodes)
      if ((node.type === 'heading' && node.depth <= 4) || isTask(node))
        structure(node, 'Tiêu đề hoặc danh sách lựa chọn sai vị trí.')
    const start = first.position?.start
    // Include indentation on the first line, notably for indented code.
    return source.slice(
      (start?.offset ?? 0) - ((start?.column ?? 1) - 1),
      last.position?.end.offset,
    )
  }
  function options(list: List) {
    const items: AnswerOption[] = []
    const ids = new Map<string, number>()
    for (const item of list.children) {
      const paragraph = item.children[0]
      const prefix = raw(source, item).match(/^- \[[ xX]\] ([^. \t\n]+)\. (?=\S)/)
      const id = prefix?.[1]
      if (
        item.position?.start.column !== 1 ||
        list.ordered ||
        item.checked == null ||
        !prefix ||
        !id ||
        paragraph?.type !== 'paragraph' ||
        item.children.length !== 1
      ) {
        structure(item, 'Mỗi lựa chọn cần có dạng - [x] A. Nội dung.')
        continue
      }
      if (!/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(id)) {
        issue(item, 'E_ID', 'Mã lựa chọn không hợp lệ.', 'Bắt đầu bằng chữ cái.')
        continue
      }
      if (duplicate(id, item, ids)) continue
      const bodyMd = source.slice(
        (item.position?.start.offset ?? 0) + prefix[0].length,
        paragraph.position?.end.offset,
      )
      items.push({ id, bodyMd, correct: item.checked })
    }
    return items
  }
  function parseBlock(nodes: Block, groupId?: string): Question | QuestionGroup | undefined {
    const [heading, meta, ...rest] = nodes
    if (heading?.type !== 'heading') return
    const id = name(heading)
    current = id || groupId
    const group = id.startsWith('G')
    if (groupId && group) {
      structure(heading, 'Không được lồng nhóm.')
      return
    }
    if (!/^[QG][a-zA-Z0-9_-]{1,127}$/.test(id)) {
      issue(
        heading,
        'E_ID',
        'Tiêu đề không có mã hợp lệ.',
        'Dùng tiêu đề dạng ## Q001 hoặc ## G001.',
      )
      return
    }
    duplicate(id, heading, seen)
    if (
      meta?.type !== 'paragraph' ||
      meta.position?.start.column !== 1 ||
      meta.position.start.line !== (heading.position?.end.line ?? 0) + 1 ||
      lines[meta.position.end.line]?.trim() !== ''
    ) {
      structure(heading, 'Cần metadata ngay dưới mã và một dòng trống sau đó.')
      return
    }
    const yaml = raw(source, meta)
    const rows = yaml.split('\n')
    if (
      !/^type: (single|multiple|group)$/.test(rows[0] ?? '') ||
      rows.some((row) => !/^[\w-]+: .+/.test(row))
    ) {
      structure(meta, 'Metadata cần bắt đầu bằng type, mỗi khóa một dòng.')
      return
    }
    const fields = readMapping(yaml, Object.keys(group ? groupSchema.shape : questionSchema.shape))
    if (group) {
      const data = groupSchema.safeParse(fields)
      if (!data.success) {
        structure(meta, 'Nhóm cần type: group.')
        return
      }
      const { before, parts } = sections(rest, 3)
      const passage = parts.shift()
      const title = passage?.[0]
      let passageMd = ''
      if (before.length || title?.type !== 'heading' || name(title) !== 'Passage') {
        structure(rest[0] ?? meta, 'Nhóm cần bắt đầu bằng ### Passage.')
        if (passage) parts.unshift(passage)
      } else passageMd = content(passage?.slice(1) ?? [], title, 'dữ kiện chung')
      if (!parts.length)
        issue(heading, 'E_EMPTY_GROUP', 'Nhóm chưa có câu hỏi.', 'Thêm câu dạng ### Q001.')
      const questions: Question[] = []
      for (const part of parts) {
        const question = parseBlock(part, id)
        if (question && question.type !== 'group') questions.push(question)
      }
      return { ...data.data, id, passageMd, questions }
    }
    const data = questionSchema.safeParse(fields)
    if (!data.success) {
      structure(meta, 'Kiểm tra type, tags, difficulty và points từ 1 đến 1000.')
      return
    }
    warnTags(meta, fields?.tags, data.data.tags)
    const index = rest.findIndex(isTask)
    const list = rest[index]
    if (!list || !isTask(list) || list.children.length < 2) {
      issue(
        heading,
        'E_OPTIONS',
        'Câu cần ít nhất hai lựa chọn.',
        'Thêm danh sách dạng - [ ] A. Nội dung.',
      )
      return
    }
    const promptMd = content(rest.slice(0, index), heading, 'nội dung câu hỏi')
    if (list.position && lines[list.position.start.line - 2]?.trim()) {
      structure(list, 'Thêm dòng trống trước các lựa chọn.')
    }
    const choices = options(list)
    if (choices.length === list.children.length) {
      const count = choices.filter((o) => o.correct).length
      if (!count)
        issue(heading, 'E_NO_CORRECT', 'Chưa có đáp án đúng.', 'Đánh dấu [x] cho đáp án đúng.')
      if (data.data.type === 'single' && count > 1)
        issue(
          heading,
          'E_SINGLE_MANY',
          'Câu single chỉ có một đáp án đúng.',
          'Giữ lại một dấu [x].',
        )
    }
    const explanation = rest[index + 1]
    let explanationMd: string | undefined
    if (explanation) {
      if (explanation.position && lines[explanation.position.start.line - 2]?.trim()) {
        structure(explanation, 'Thêm dòng trống trước lời giải.')
      }
      if (
        explanation.type !== 'heading' ||
        explanation.depth !== heading.depth + 1 ||
        name(explanation) !== 'Explanation'
      )
        structure(explanation, 'Sau lựa chọn chỉ được đặt phần Explanation đúng cấp.')
      else explanationMd = content(rest.slice(index + 2), explanation, 'lời giải')
    }
    return { ...data.data, id, groupId, promptMd, options: choices, explanationMd }
  }
  const { before, parts } = sections(tree.children.slice(1), 2)
  if (before.length || !parts.length)
    structure(before[0] ?? header, 'Sau YAML cần một câu hoặc nhóm cấp 2.')
  for (const part of parts) {
    const block = parseBlock(part)
    if (block) blocks.push(block)
  }
  current = undefined
  const assetPaths = inspectContent(tree, source, files, (node, code, message, hint) => {
    const line = node.position?.start.line ?? 0
    current = undefined
    for (const [id, start] of seen) if (start <= line) current = id
    issue(node, code, message, hint)
  })
  diagnostics.sort((a, b) => a.line - b.line || a.column - b.column)
  if (diagnostics.some((d) => d.severity === 'error')) return { ok: false, diagnostics }
  return {
    ok: true,
    diagnostics,
    deck: { ...parsed.data, blocks, markdownBytes: bytes, assetPaths },
  }
}

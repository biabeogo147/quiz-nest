import { readFileSync } from 'node:fs'
import { expect, it, describe } from 'vitest'
import { parseDeck } from './parser'
import { renderMarkdown } from './render'
const fixture = (name: string) => readFileSync('fixtures/' + name + '.md', 'utf8')
const base = fixture('single-choice')
const png = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  ),
  (c) => c.charCodeAt(0),
)
function valid(source: string, files?: Map<string, Uint8Array>) {
  const result = parseDeck(source, files)
  if (!result.ok) throw new Error(JSON.stringify(result.diagnostics))
  return result.deck
}
describe('Phase 00', () => {
  it('stops on unsupported version before inspecting invalid questions', () => {
    const result = parseDeck(fixture('invalid-quiz').replace('"1.0"', '"9.0"'))
    expect(result.diagnostics).toEqual([
      expect.objectContaining({ code: 'E_VERSION', line: 2, column: 1 }),
    ])
  })
  it('keeps explanation Markdown within the group and accepts uppercase check marks', () => {
    const group = valid(fixture('reading-group').replaceAll('[x]', '[X]')).blocks[0]
    if (group?.type !== 'group') throw new Error('Missing group')
    expect(group.questions[0]?.explanationMd).toBe('The second sentence gives the meeting time.')
    expect(group.questions[1]?.explanationMd).toBeUndefined()
    expect(group.questions.every((q) => q.groupId === group.id)).toBe(true)
  })
  it('keeps escaped currency, code and heading-like text literal', () => {
    const example = '    ## QShouldNotSplit\n\nGiá \\$5 và `$`'
    const deck = valid(base.replace('Đồng hồ', () => example + '\n\nĐồng hồ'))
    expect(deck.blocks[0]?.promptMd).toContain(example)
  })
  it('rejects a task list joined to the prompt', () => {
    const joined = base.replace(/\r?\n\r?\n- \[ \]/, '\n- [ ]')
    expect(parseDeck(joined).diagnostics[0]?.code).toBe('E_STRUCTURE')
  })
  it.each([
    ['single-choice', ['Q001:B'], 1],
    ['multiple-choice', ['QFilter:zero,two,four'], 2],
    ['reading-group', ['Q003:B', 'Q004:A,B'], 2],
    ['mixed-quiz', ['Q009:A', 'Q002:tue,wed', 'Q007:A', 'Q001:A,C'], 5],
    ['vietnamese-quiz', ['QVuon:dung'], 3],
  ] as const)('%s', (name, answers, total) => {
    const deck = valid(fixture(name))
    const qs = deck.blocks.flatMap((b) => (b.type === 'group' ? b.questions : [b]))
    expect(
      qs.map(
        (q) =>
          q.id +
          ':' +
          q.options
            .filter((o) => o.correct)
            .map((o) => o.id)
            .join(','),
      ),
    ).toEqual(answers)
    expect(qs.reduce((n, q) => n + q.points, 0)).toBe(total)
  })
  it('reports all six issues and never returns a partial deck', () => {
    const result = parseDeck(fixture('invalid-quiz'))
    expect(result).not.toHaveProperty('deck')
    expect(result.diagnostics.map((d) => [d.code, d.id, d.line, d.column])).toEqual([
      ['E_SINGLE_MANY', 'Q001', 7, 1],
      ['E_NO_CORRECT', 'Q002', 15, 1],
      ['E_OPTIONS', 'Q003', 23, 1],
      ['E_ASSET_MISSING', 'Q004', 33, 1],
      ['E_DUP_ID', 'Q004', 36, 1],
      ['E_EMPTY_GROUP', 'G001', 38, 1],
    ])
    expect(result.diagnostics[4]?.originalLine).toBe(35)
  })
})
it('keeps Vietnamese, Markdown and exact source bytes including BOM and CRLF', () => {
  const source = '\uFEFF' + fixture('vietnamese-quiz').replace(/\r?\n/g, '\r\n')
  const deck = valid(source)
  expect(deck.markdownBytes).toEqual(new TextEncoder().encode(source))
  expect(deck.title).toBe('Khu vườn nhỏ: tính diện tích')
  expect(deck.blocks[0]).toMatchObject({
    explanationMd: expect.stringContaining('\\times'),
    options: [{ bodyMd: '$7\\,m^2$' }, { bodyMd: '$10\\,m^2$' }, { bodyMd: '$14\\,m^2$' }],
  })
})
it('keeps nested headings, lists, inline formatting and extension fields', () => {
  const md = '> ## Qnested\n>\n> - **text**\n> - [x] A. nested'
  const result = parseDeck(
    base
      .replace('difficulty: easy', 'difficulty: easy\nx-a: hi\ntags: [ test, test ]')
      .replace('Đồng hồ', md + '\n\nĐồng hồ')
      .replace('B. 08:45', 'B. **08:45**'),
  )
  expect(result.diagnostics.map((d) => d.code)).toEqual(['W_DUP_TAG'])
  expect(result.ok && result.deck.blocks[0]).toMatchObject({
    promptMd: expect.stringContaining(md),
    tags: ['test'],
    'x-a': 'hi',
    options: expect.arrayContaining([{ id: 'B', correct: true, bodyMd: '**08:45**' }]),
  })
})
it.each([
  ['schema_version: "1.0"', 'schema_version: "2.0"', 'E_VERSION'],
  ['id: clock-01', 'id: a\nid: b', 'E_HEADER'],
  ['id: clock-01', 'id: &a clock\nx-a: *a', 'E_HEADER'],
  ['id: clock-01', 'id: !custom a', 'E_HEADER'],
  ['## Q001', '## Q!', 'E_ID'],
  ['type: single', 'type: group', 'E_STRUCTURE'],
  ['difficulty: easy', 'points: 0', 'E_STRUCTURE'],
  ['difficulty: easy', 'points: 1.1', 'E_STRUCTURE'],
  ['[x] B', '[ ] B', 'E_NO_CORRECT'],
  ['[x] B', '[x] A', 'E_DUP_ID'],
  ['- [ ] A. 08:30', '- [ ] A. ', 'E_STRUCTURE'],
  ['### Explanation', '#### Explanation', 'E_STRUCTURE'],
  ['Đồng hồ', '$unclosed Đồng hồ', 'E_STRUCTURE'],
  ['Đồng hồ', '$\\badcommand$ Đồng hồ', 'E_STRUCTURE'],
  ['Cộng', '~~~js\nCộng', 'E_STRUCTURE'],
  ['Cộng', '~~~js\ntext~~~', 'E_STRUCTURE'],
])('rejects %s -> %s', (a, b, code) => {
  expect(base).toContain(a)
  const result = parseDeck(base.replace(a, b))
  expect(result.ok).toBe(false)
  expect(result.diagnostics.map((d) => d.code)).toContain(code)
})
it('blocks duplicate question and group ids across groups', () => {
  const source = fixture('reading-group')
  const duplicate = source + '\n\n' + source.slice(source.indexOf('## G001'))
  expect(parseDeck(duplicate).diagnostics.filter((d) => d.code === 'E_DUP_ID')).toHaveLength(3)
})
it('rejects invalid UTF-8', () =>
  expect(parseDeck(new Uint8Array([255])).diagnostics[0]?.code).toBe('E_HEADER'))
it('resolves NFC images and rejects collisions and false MIME', () => {
  const image = '![Ảnh](images/%C3%A9.png)'
  const source = base.replace('Đồng hồ', image)
  const files = new Map([['images/e\u0301.png', png]])
  expect(valid(source, files).assetPaths).toEqual(['images/é.png'])
  expect(renderMarkdown(image, files)).toContain('data:image/png;base64,')
  files.set('images/é.png', png)
  expect(parseDeck(source, files).ok).toBe(false)
  expect(parseDeck(source, new Map([['images/é.png', new Uint8Array([1])]])).ok).toBe(false)
})
it.each([
  '../a.png',
  '%2e%2e/a.png',
  'folder%2f..%2fa.png',
  '%5cfoo.png',
  '/foo.png',
  'a.png?x',
  'a.png#id',
  'http://example.org/t.png',
  'x.svg',
  'a%00.png',
  '%zz.png',
])('unsafe path %s', (path) => {
  expect(parseDeck(base.replace('Đồng hồ', '![x](' + path + ')')).diagnostics[0]?.code).toBe(
    'E_UNSAFE',
  )
})
it.each([
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '[x](java&#x73;cript:alert%281%29)',
  '![x](data:text/html,evil)',
  '<svg onload=alert(1)>',
  '[link](vbscript:x)',
  '[link](jav&#x61;script:alert%281%29)',
  '![x](%252e%252e/secret.png)',
  '![x](//example.org/image.png)',
])('blocks unsafe Markdown %s', (payload) => {
  expect(parseDeck(base.replace('Đồng hồ', payload)).ok).toBe(false)
  expect(renderMarkdown(payload)).not.toMatch(/<script|<svg|onerror=|onload=|(?:href|src)=/i)
})
it('renders GFM, math, code and no executable math link', () => {
  const html = renderMarkdown(
    '| A | B |\n|---|---|\n| *x* | $a^2$ |\n\n~~~js\n<script>\n~~~\n\n$$\ny^2\n$$',
  )
  expect(html).toContain('<table>')
  expect(html).toContain('<em>x</em>')
  expect(html).toContain('class="katex"')
  expect(html).toContain('katex-display')
  expect(html).toContain('language-js')
  expect(html).not.toContain('<script>')
  expect(renderMarkdown('$\\href{javascript:evil}{x}$')).not.toContain('href=')
})

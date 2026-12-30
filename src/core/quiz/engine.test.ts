import { readFileSync } from 'node:fs'
import { it, expect } from 'vitest'
import { parseDeck } from '../markdown/parser'
import { QuizEngine } from './engine'

const parsed = parseDeck(readFileSync('fixtures/mixed-quiz.md'))
if (!parsed.ok) throw new Error(JSON.stringify(parsed.diagnostics))
const deck = parsed.deck
const engine = new QuizEngine(deck, 'v1')
const config = { shuffleQuestions: true, shuffleOptions: true, seed: 42 }
it('pauses and resumes after a JSON round trip without counting time away', () => {
  const started = engine.create(config)
  const paused = engine.pause(started, 1250)
  expect(() => engine.toggle(paused, 'A')).toThrow()
  expect(() => engine.pause(started, -1)).toThrow()
  const active = engine.resume(engine.restore(JSON.parse(JSON.stringify(paused))))
  expect(active).toEqual({ ...started, elapsedMs: 1250 })
  expect(engine.pause(active, 750).elapsedMs).toBe(2000)
})

it('creates unique sessions with the original IDs and no implicit answers', () => {
  const s = engine.create()
  expect(s.sessionId).not.toBe(engine.create().sessionId)
  expect(s).toMatchObject({
    deckId: 'shop-math',
    deckRevisionId: 'v1',
    currentQuestionId: 'Q009',
    questionOrder: ['Q009', 'Q002', 'Q007', 'Q001'],
    answers: {},
  })
  expect(s.optionOrder.Q007).toEqual(['B', 'A'])
  expect(engine.score(s)).toMatchObject({
    totalEarned: 0,
    totalMax: 5,
    unanswered: s.questionOrder,
  })
})
it('single replaces, deselects and does not mutate previous state', () => {
  const start = engine.create()
  const wrong = engine.toggle(start, 'B')
  const right = engine.toggle(wrong, 'A')
  expect(wrong.answers.Q009).toEqual(['B'])
  expect(right.answers.Q009).toEqual(['A'])
  expect(engine.score(right).totalEarned).toBe(1)
  expect(engine.toggle(right, 'A').answers.Q009).toEqual([])
  expect(() => engine.select(start, ['A', 'B'])).toThrow()
  expect(() => engine.toggle(start, 'mon')).toThrow()
})
it('multiple is an exact set, all or nothing and weighted', () => {
  const s = engine.move(engine.create(), 1)
  const first = engine.toggle(s, 'wed')
  const complete = engine.toggle(first, 'tue')
  expect(engine.score(first).totalEarned).toBe(0)
  expect(engine.score(complete)).toMatchObject({ totalEarned: 2, percent: 40 })
  expect(engine.score(engine.toggle(complete, 'mon')).totalEarned).toBe(0)
  expect(engine.toggle(complete, 'wed').answers.Q002).toEqual(['tue'])
  expect(() => engine.select(first, ['wed', 'wed'])).toThrow()
})
it('handles both endpoints, invalid IDs, and passage transitions', () => {
  const start = engine.create()
  expect(engine.move(start, -1)).toEqual(start)
  const middle = engine.move(start, 1)
  const next = engine.move(middle, 1)
  expect(engine.current(next).passageMd).toContain('Số bút bán')
  expect(engine.current(next).passageMd).toBe(engine.current(middle).passageMd)
  const last = engine.move(next, 1)
  expect(engine.current(last).passageMd).toBeUndefined()
  expect(engine.move(last, 1)).toEqual(last)
  expect(() => engine.goTo(start, 'Q999')).toThrow()
})
it('reproduces orders, keeps groups contiguous and scores by option ID across seeds', () => {
  const original = JSON.stringify(deck.blocks)
  const orders = new Set<string>()
  for (let seed = 0; seed < 32; seed++) {
    let s = engine.create({ ...config, seed })
    const other = engine.create({ ...config, seed })
    expect(s.questionOrder).toEqual(other.questionOrder)
    expect(s.optionOrder).toEqual(other.optionOrder)
    expect(s.questionOrder.indexOf('Q007')).toBe(s.questionOrder.indexOf('Q002') + 1)
    orders.add(s.questionOrder.join())
    for (const id of s.questionOrder) {
      s = engine.goTo(s, id)
      const { options } = engine.current(s)
      expect(options.map((o) => o.id)).toEqual(s.optionOrder[id])
      s = engine.select(
        s,
        options.filter((o) => o.correct).map((o) => o.id),
      )
    }
    expect(engine.score(s)).toMatchObject({ totalEarned: 5, percent: 100, unanswered: [] })
  }
  expect(orders.size).toBeGreaterThan(1)
  expect(JSON.stringify(deck.blocks)).toBe(original)
})
it('restores serialized session from stored order, independent of seed', () => {
  const session = engine.select(engine.goTo(engine.create(config), 'Q002'), ['wed'])
  const saved = { ...session, elapsedMs: 8012, seed: 999, mode: 'exam' }
  const restored = engine.restore(JSON.parse(JSON.stringify(saved)))
  expect(restored).toEqual(saved)
  expect(engine.current(restored).question.groupId).toBe('GSales')
  expect(() => new QuizEngine(deck, 'v2').restore(saved)).toThrow()
})
it('rejects wrong revision, duplicate and unknown IDs and split groups', () => {
  const s = engine.create(config)
  for (const change of [
    { deckId: 'other' },
    { schemaVersion: 2 },
    { currentQuestionId: 'Q0' },
    { elapsedMs: -1 },
    { questionOrder: ['Q002', 'Q009', 'Q007', 'Q001'] },
    { questionOrder: ['Q002', 'Q007', 'Q007', 'Q001'] },
    { optionOrder: { ...s.optionOrder, Q009: ['A', 'A'] } },
    { optionOrder: {} },
    { answers: { Q002: ['A'] } },
    { answers: { Q007: ['A', 'B'] } },
    { answers: { Q404: [] } },
  ]) {
    expect(() => engine.restore({ ...s, ...change })).toThrow()
  }
  expect(() => engine.toggle({ ...s, status: 'submitted' }, 'A')).toThrow()
})

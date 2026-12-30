import { z } from 'zod'
import type { Deck, Question } from '../markdown/model'

const ids = z.array(z.string())
export const snapshot = z.strictObject({
  schemaVersion: z.literal(1),
  sessionId: z.uuid(),
  deckId: z.string(),
  deckRevisionId: z.string().min(1),
  createdAt: z.iso.datetime(),
  mode: z.enum(['practice', 'exam']),
  status: z.enum(['active', 'paused', 'submitted']),
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
  includedIds: ids.min(1).optional(),
  limitMs: z.number().int().positive().optional(),
  checked: z.record(z.string(), z.boolean()).optional(),
  seed: z.number().int().min(0).max(0xffffffff),
  questionOrder: ids,
  optionOrder: z.record(z.string(), ids),
  currentQuestionId: z.string(),
  answers: z.record(z.string(), ids),
  elapsedMs: z.number().int().nonnegative(),
})
export type QuizSession = z.infer<typeof snapshot>
type Config = Partial<
  Pick<
    QuizSession,
    'mode' | 'shuffleQuestions' | 'shuffleOptions' | 'seed' | 'includedIds' | 'limitMs'
  >
>

function randomSource(seed: number) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}
function order<T>(values: T[], shuffle: boolean, random: () => number) {
  const result = values.slice()
  if (shuffle) {
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      const last = result[i]!
      result[i] = result[j]!
      result[j] = last
    }
  }
  return result
}
function questionList(block: Deck['blocks'][number]): Question[] {
  return block.type === 'group' ? block.questions : [block]
}
function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
function permutation(actual: string[], expected: string[]) {
  const unique = new Set(actual)
  return (
    actual.length === expected.length &&
    unique.size === actual.length &&
    expected.every((id) => unique.has(id))
  )
}
function validateSelection(question: Question, selected: string[]) {
  check(question.type === 'multiple' || selected.length <= 1, 'Chỉ được chọn một đáp án.')
  const options = new Set(question.options.map((option) => option.id))
  check(
    new Set(selected).size === selected.length && selected.every((id) => options.has(id)),
    'Mã lựa chọn sai hoặc trùng.',
  )
}

export class QuizEngine {
  private readonly questions: Map<string, Question>
  constructor(
    private readonly deck: Deck,
    private readonly deckRevisionId: string,
  ) {
    check(deckRevisionId.trim(), 'Thiếu phiên bản đề.')
    const all = deck.blocks.flatMap(questionList)
    this.questions = new Map(all.map((q) => [q.id, q]))
    check(all.length && this.questions.size === all.length, 'Đề trống hoặc trùng mã câu.')
  }
  create(config: Config = {}): QuizSession {
    const {
      shuffleQuestions = false,
      shuffleOptions = false,
      mode = 'practice',
      seed = crypto.getRandomValues(new Uint32Array(1))[0]!,
    } = config
    const random = randomSource(seed)
    const include = new Set(config.includedIds ?? this.questions.keys())
    check(
      include.size > 0 &&
        include.size === (config.includedIds?.length ?? this.questions.size) &&
        [...include].every((id) => this.questions.has(id)),
      'Phạm vi câu hỏi không hợp lệ.',
    )
    const questions = order(this.deck.blocks, shuffleQuestions, random)
      .flatMap(questionList)
      .filter((q) => include.has(q.id))
    const questionOrder = questions.map((q) => q.id)
    const optionOrder = Object.fromEntries(
      questions.map((q) => [
        q.id,
        order(
          q.options.map((o) => o.id),
          shuffleOptions,
          random,
        ),
      ]),
    )
    return snapshot.parse({
      schemaVersion: 1,
      sessionId: crypto.randomUUID(),
      deckId: this.deck.id,
      deckRevisionId: this.deckRevisionId,
      createdAt: new Date().toISOString(),
      status: 'active',
      mode,
      shuffleQuestions,
      shuffleOptions,
      seed,
      ...(config.includedIds ? { includedIds: config.includedIds } : {}),
      ...(config.limitMs !== undefined ? { limitMs: config.limitMs } : {}),
      questionOrder,
      optionOrder,
      currentQuestionId: questionOrder[0],
      answers: {},
      elapsedMs: 0,
    })
  }
  restore(input: unknown): QuizSession {
    const session = snapshot.parse(input)
    this.assertDeck(session)
    const { questionOrder, optionOrder, answers } = session
    const included = session.includedIds && new Set(session.includedIds)
    const expected = [...this.questions.keys()].filter((id) => !included || included.has(id))
    check(
      !session.includedIds || permutation(session.includedIds, expected),
      'Phạm vi không hợp lệ.',
    )
    check(
      permutation(questionOrder, expected) && permutation(Object.keys(optionOrder), expected),
      'Thiếu hoặc trùng mã câu.',
    )
    check(this.questions.has(session.currentQuestionId), 'Vị trí câu không hợp lệ.')
    for (const [id, q] of this.questions) {
      if (included && !included.has(id)) continue
      const options = optionOrder[id]!
      check(
        permutation(
          options,
          q.options.map((o) => o.id),
        ),
        'Thứ tự lựa chọn không hợp lệ.',
      )
      check(
        session.shuffleOptions || options.every((value, i) => value === q.options[i]?.id),
        'Lựa chọn không đúng thứ tự gốc.',
      )
    }
    check(
      session.shuffleQuestions || questionOrder.every((value, i) => value === expected[i]),
      'Câu không đúng thứ tự gốc.',
    )
    const indices = new Map(questionOrder.map((id, i) => [id, i]))
    for (const block of this.deck.blocks) {
      if (block.type !== 'group') continue
      const members = block.questions.filter((q) => indices.has(q.id))
      if (!members.length) continue
      const first = indices.get(members[0]!.id)!
      check(
        members.every((q, i) => questionOrder[first + i] === q.id),
        'Nhóm câu hỏi bị tách hoặc đảo thứ tự.',
      )
    }
    check(
      [
        ...Object.keys(answers),
        ...Object.keys(session.checked ?? {}),
        session.currentQuestionId,
      ].every((id) => indices.has(id)),
      'Câu ngoài phạm vi.',
    )
    for (const [id, selection] of Object.entries(answers))
      validateSelection(this.question(id), selection)
    return session
  }
  private assertDeck(session: QuizSession) {
    check(
      session.deckId === this.deck.id && session.deckRevisionId === this.deckRevisionId,
      'Phiên thuộc bộ đề hoặc phiên bản khác.',
    )
  }
  private question(id: string) {
    const question = this.questions.get(id)
    check(question, 'Không tìm thấy câu hỏi.')
    return question
  }
  current(session: QuizSession) {
    this.assertDeck(session)
    const question = this.question(session.currentQuestionId)
    const group = this.deck.blocks.find(
      (block) => block.type === 'group' && block.id === question.groupId,
    )
    return {
      question,
      passageMd: group?.type === 'group' ? group.passageMd : undefined,
      options: session.optionOrder[question.id]!.map((id) =>
        question.options.find((o) => o.id === id)!,
      ),
    }
  }
  private editable(session: QuizSession) {
    this.assertDeck(session)
    check(session.status === 'active', 'Phiên không ở trạng thái đang làm.')
  }
  pause(session: QuizSession, elapsedDeltaMs: number): QuizSession {
    this.editable(session)
    check(Number.isSafeInteger(elapsedDeltaMs) && elapsedDeltaMs >= 0, 'Thời gian không hợp lệ.')
    return snapshot.parse({
      ...session,
      status: 'paused',
      elapsedMs: session.elapsedMs + elapsedDeltaMs,
    })
  }
  resume(session: QuizSession): QuizSession {
    this.assertDeck(session)
    check(session.status === 'paused', 'Phiên chưa tạm dừng.')
    return { ...session, status: 'active' }
  }
  goTo(session: QuizSession, id: string): QuizSession {
    this.editable(session)
    check(session.questionOrder.includes(id), 'Không tìm thấy câu hỏi.')
    return { ...session, currentQuestionId: id }
  }
  move(session: QuizSession, step: 1 | -1) {
    const next =
      session.questionOrder[session.questionOrder.indexOf(session.currentQuestionId) + step]
    return this.goTo(session, next ?? session.currentQuestionId)
  }
  select(session: QuizSession, selected: string[]): QuizSession {
    this.editable(session)
    const id = session.currentQuestionId
    validateSelection(this.question(id), selected)
    const checked = session.checked ? { ...session.checked, [id]: false } : undefined
    return {
      ...session,
      ...(checked ? { checked } : {}),
      answers: { ...session.answers, [id]: [...selected].sort() },
    }
  }
  toggle(session: QuizSession, optionId: string) {
    const id = session.currentQuestionId
    const selected = session.answers[id] ?? []
    const updated = selected.includes(optionId)
      ? selected.filter((value) => value !== optionId)
      : this.question(id).type === 'single'
        ? [optionId]
        : [...selected, optionId]
    return this.select(session, updated)
  }
  score(session: QuizSession) {
    this.assertDeck(session)
    const grading = session.questionOrder.map((id) => {
      const q = this.question(id)
      const selectedOptionIds = session.answers[id] ?? []
      validateSelection(q, selectedOptionIds)
      const correctOptionIds = q.options.filter((o) => o.correct).map((o) => o.id)
      const correct = permutation(selectedOptionIds, correctOptionIds)
      return {
        questionId: id,
        selectedOptionIds: [...selectedOptionIds],
        correctOptionIds,
        unanswered: !selectedOptionIds.length,
        correct,
        earned: correct ? q.points : 0,
        max: q.points,
      }
    })
    const totalEarned = grading.reduce((sum, q) => sum + q.earned, 0)
    const totalMax = grading.reduce((sum, q) => sum + q.max, 0)
    return {
      grading,
      totalEarned,
      totalMax,
      percent: Math.round((1000 * totalEarned) / totalMax) / 10,
      unanswered: grading.filter((q) => q.unanswered).map((q) => q.questionId),
    }
  }
}

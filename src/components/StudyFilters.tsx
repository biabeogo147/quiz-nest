import { subject, type Scope, type StudyData } from '@/core/progress/learning'
export function StudyFilters({
  data,
  scope,
  change,
  tags = false,
}: {
  data: StudyData
  scope: Scope
  change: (s: Scope) => void
  tags?: boolean
}) {
  const subjects = [...new Set(data.items.map((i) => subject(i.deck)))].sort()
  const visible = data.items.filter((i) => !scope.subject || scope.subject === subject(i.deck))
  const labels = tags
    ? [
        ...new Set(
          visible
            .filter((i) => !scope.deck || i.deck.deckId === scope.deck)
            .flatMap((i) => [...i.deck.tags, ...i.questions.flatMap((q) => q.tags)]),
        ),
      ].sort()
    : []
  return (
    <>
      <label>
        Môn học
        <select
          value={scope.subject}
          onChange={(e) => change({ subject: e.target.value, deck: '' })}
        >
          <option value="">Tất cả môn</option>
          {subjects.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <label>
        Bộ đề
        <select
          value={scope.deck}
          onChange={(e) => change({ subject: scope.subject, deck: e.target.value })}
        >
          <option value="">Tất cả bộ đề</option>
          {visible.map(({ deck }) => (
            <option value={deck.deckId} key={deck.deckId}>
              {deck.title}
            </option>
          ))}
        </select>
      </label>
      {tags && (
        <label>
          Thẻ
          <select
            value={scope.tag ?? ''}
            onChange={(e) => change({ ...scope, tag: e.target.value })}
          >
            <option value="">Tất cả thẻ</option>
            {labels.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      )}
    </>
  )
}

import { useState, type ReactNode } from 'react'

export function QuestionWindow<T>({
  items,
  size = 50,
  children,
  focus = 0,
}: {
  items: readonly T[]
  size?: number
  focus?: number
  children: (item: T, index: number) => ReactNode
}) {
  const [page, select] = useState(Math.floor(focus / size))
  const start = page * size < items.length ? page * size : 0
  return (
    <>
      {items.length > size && (
        <label className="row">
          Khoảng câu
          <select value={start / size} onChange={(e) => select(Number(e.target.value))}>
            {Array.from({ length: Math.ceil(items.length / size) }, (_, i) => (
              <option key={i} value={i}>
                {i * size + 1} – {Math.min(items.length, (i + 1) * size)}
              </option>
            ))}
          </select>
        </label>
      )}
      {items.slice(start, start + size).map((item, i) => children(item, start + i))}
    </>
  )
}

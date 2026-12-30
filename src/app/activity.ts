import type { Counts } from '@/core/progress/learning'
export function weekActivity(daily: [string, Counts][], today: string) {
  const counts = new Map(daily.map(([key, c]) => [key, c.attempts + c.ratings]))
  // Calendar keys already represent local study dates. Walk dates without DST offsets.
  const date = (offset: number) => new Date(Date.parse(today) - offset * 86400000)
  const count = (offset: number) => counts.get(date(offset).toISOString().slice(0, 10)) ?? 0
  const end = count(0) ? 0 : 1
  let streak = 0
  while (count(end + streak) > 0) streak++
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = date(6 - i).getUTCDay()
    return { label: day ? 'T' + (day + 1) : 'CN', total: count(6 - i) }
  })
  return { streak, days }
}

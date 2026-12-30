import { expect, it } from 'vitest'
import { weekActivity } from './activity'
const day = { attempts: 1, ratings: 0, correct: 1, wrong: 0, elapsedMs: 50 }
it('counts submissions and ratings, continuing through yesterday and stopping at a gap', () => {
  const result = weekActivity(
    [
      ['2026-12-31', day],
      ['2027-01-01', { ...day, attempts: 0, ratings: 2 }],
      ['2026-12-29', day],
    ],
    '2027-01-02',
  )
  expect(result.streak).toBe(2)
  expect(result.days.map((d) => d.total)).toEqual([0, 0, 1, 0, 1, 2, 0])
  expect(weekActivity([], '2027-01-02').streak).toBe(0)
  expect(weekActivity([['2027-01-01', day]], '2027-01-01').streak).toBe(1)
})

import type { Dish } from './data/types'
import { dishById } from './data/dishes'
import { dishStatus, getActivePath, itemDishes } from './progress'

/** Options for "I have this long". */
export const TIME_OPTIONS = [15, 30, 45, 60]

/**
 * What you could cook in the time you have: recipes you can open now (not locked), that you haven't
 * cooked, that take that long or less, and that don't need soaking or fermenting the day before.
 * In path order, so the earliest step comes first.
 */
export function suggestForTime(minutes: number, cooked: Set<string>, max = 3): Dish[] {
  const out: Dish[] = []
  for (const stage of getActivePath()) {
    for (const item of stage.dishes) {
      for (const id of itemDishes(item)) {
        const d = dishById[id]
        if (!d || cooked.has(d.id)) continue
        const st = dishStatus(d, cooked)
        if (st !== 'next' && st !== 'open') continue
        if (d.time.total > minutes || d.time.ahead) continue
        out.push(d)
        break // one variant per item (e.g. one rice), the first that fits
      }
      if (out.length >= max) return out
    }
  }
  return out
}

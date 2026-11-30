import { dishById } from './data/dishes'
import { perServing, type Nutrients } from './data/nutrition'
import { dietAllows, itemDishes } from './progress'

// A meal is a few recipes eaten together: a dal with rice, a thoran with moru curry…
// Nutrition adds up per person. Time is "side by side": the longest recipe sets when you can eat,
// and hands-on time adds up, because you're the one doing it all.

export interface MealSummary {
  ids: string[]
  /** Minutes until you can eat if you cook them side by side. */
  totalMinutes: number
  /** Minutes of your own time, added up. */
  handsOnMinutes: number
  /** Day-before steps (soaking, fermenting) any of them needs. */
  planAhead: string[]
  /** Per person, for the meal. */
  nutrition: Nutrients
}

const ZERO: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, iron: 0, calcium: 0 }

export function summarizeMeal(ids: string[]): MealSummary {
  const dishes = ids.map((id) => dishById[id]).filter(Boolean)
  const nutrition = { ...ZERO }
  for (const d of dishes) {
    const n = perServing(d.id)
    if (!n) continue
    for (const k of Object.keys(nutrition) as (keyof Nutrients)[]) nutrition[k] = Math.round((nutrition[k] + n[k]) * 10) / 10
  }
  return {
    ids: dishes.map((d) => d.id),
    totalMinutes: Math.max(0, ...dishes.map((d) => d.time.total)),
    handsOnMinutes: dishes.reduce((sum, d) => sum + d.time.active, 0),
    planAhead: [...new Set(dishes.flatMap((d) => (d.time.ahead ? [d.time.ahead] : [])))],
    nutrition,
  }
}

/** What to eat it with: the recipe's "serve with" items your diet allows, as real recipes (a group like rice gives the one you've cooked, else the first). */
export function suggestedSides(dishId: string, cooked: Set<string>): string[] {
  const dish = dishById[dishId]
  if (!dish?.serveWith) return []
  const out: string[] = []
  for (const item of dish.serveWith) {
    const variants = itemDishes(item).filter((v) => dietAllows(v))
    const pick = variants.find((v) => cooked.has(v)) ?? variants[0]
    if (pick && pick !== dishId && !out.includes(pick)) out.push(pick)
  }
  return out
}

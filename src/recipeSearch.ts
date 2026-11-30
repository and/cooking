import { glossary } from './data/glossary'
import { matchesGoal, perServing } from './data/nutrition'
import type { Dish } from './data/types'
import { patternById } from './data/patterns'

// Finding a recipe: by name, by ingredient, by a Malayalam or Hindi word's meaning, and by quick
// filters (time, protein, fiber, no overnight soak). Pure functions, so they're easy to test.

export interface Filters {
  text: string
  /** Ready in this many minutes or less. */
  maxMinutes?: number
  /** At least this many grams of protein per person. */
  minProtein?: number
  /** At least this many grams of fiber per person. */
  minFiber?: number
  /** Leave out recipes that need soaking or fermenting the day before. */
  noOvernight?: boolean
}

export const QUICK_FILTERS: { id: string; label: string; apply: (f: Filters) => Filters; active: (f: Filters) => boolean }[] = [
  { id: 'quick', label: '≤ 30 min', apply: (f) => ({ ...f, maxMinutes: f.maxMinutes === 30 ? undefined : 30 }), active: (f) => f.maxMinutes === 30 },
  { id: 'protein', label: '≥ 10 g protein', apply: (f) => ({ ...f, minProtein: f.minProtein === 10 ? undefined : 10 }), active: (f) => f.minProtein === 10 },
  { id: 'fiber', label: '≥ 8 g fiber', apply: (f) => ({ ...f, minFiber: f.minFiber === 8 ? undefined : 8 }), active: (f) => f.minFiber === 8 },
  { id: 'noSoak', label: 'No overnight soak', apply: (f) => ({ ...f, noOvernight: !f.noOvernight || undefined }), active: (f) => !!f.noOvernight },
]

export const isFiltering = (f: Filters) => f.text.trim() !== '' || f.maxMinutes !== undefined || f.minProtein !== undefined || f.minFiber !== undefined || !!f.noOvernight

const wordIn = (term: string, text: string) => new RegExp(`(^|[^a-z])${term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z])`).test(text.toLowerCase())

/** Everything searchable about a recipe, lower-case. Includes the meaning of any glossary word in its name. */
export function haystack(d: Dish): string {
  const base = [d.name, d.region, patternById[d.pattern]?.name ?? '', d.portion, ...d.ingredients, ...Object.values(d.fills), ...d.amounts.map((a) => a.replace(/[{}]/g, ''))].join(' ')
  const lower = base.toLowerCase()
  // A word like "moru" or "parippu" in the name also matches what it means ("buttermilk", "dal").
  const meanings = glossary
    .filter((g) => [g.term, ...(g.match ?? [])].some((w) => wordIn(w, d.name) || d.ingredients.some((i) => wordIn(w, i))))
    .map((g) => g.meaning)
  return `${lower} ${meanings.join(' ').toLowerCase()}`
}

export function searchRecipes(dishes: Dish[], f: Filters): Dish[] {
  const tokens = f.text.toLowerCase().split(/[\s,]+/).filter(Boolean)
  return dishes.filter((d) => {
    if (tokens.length) {
      const h = haystack(d)
      if (!tokens.every((t) => h.includes(t))) return false
    }
    if (f.noOvernight && d.time.ahead) return false
    const n = perServing(d.id)
    if (!n) return f.maxMinutes === undefined && f.minProtein === undefined && f.minFiber === undefined
    return matchesGoal(n, d.time.total, { maxMinutes: f.maxMinutes, minProtein: f.minProtein, minFiber: f.minFiber })
  })
}

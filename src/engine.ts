import { dishById, dishes } from './data/dishes'
import { patternById, patterns } from './data/patterns'
import { techniqueById } from './data/techniques'
import type { Dish, Pattern } from './data/types'

export type ResolvedStep =
  | { kind: 'inherited'; technique: string; note?: string }
  | { kind: 'swapped'; technique: string; replaced: string; note?: string }
  | { kind: 'slot'; slot: string; label: string; fill: string; does: string }
  | { kind: 'prep'; technique: string; note?: string }

/** Expand a dish into concrete steps: the pattern's pipeline plus the dish's swaps, fills and prep. */
export function resolve(dish: Dish): ResolvedStep[] {
  const pattern = patternById[dish.pattern]
  if (!pattern) throw new Error(`Unknown pattern ${dish.pattern} for ${dish.id}`)
  const out: ResolvedStep[] = []
  for (const step of pattern.pipeline) {
    if ('slot' in step) {
      for (const p of dish.prep ?? []) out.push({ kind: 'prep', technique: p, note: dish.overrides?.[p] })
      const fill = dish.fills[step.slot] ?? '—'
      out.push({ kind: 'slot', slot: step.slot, label: step.label, fill, does: (step.does ?? 'Add the {fill}').replace('{fill}', fill) })
      continue
    }
    const swap = dish.swaps?.[step.technique]
    if (swap) out.push({ kind: 'swapped', technique: swap, replaced: step.technique, note: dish.overrides?.[swap] })
    else out.push({ kind: 'inherited', technique: step.technique, note: dish.overrides?.[step.technique] })
  }
  return out
}

/** Unique technique ids a dish needs. */
/** The steps for a technique in this dish: the dish's own steps if it has them, else the technique's. */
export function stepsFor(dish: Dish, techniqueId: string): string[] {
  return dish.steps?.[techniqueId] ?? techniqueById[techniqueId].steps
}

export interface CookStep {
  text: string
  /** The technique's name, on its first step. */
  head: string
  /** A note under the last step of a technique (the recipe's own note, or "Done when"). */
  note: string
}

/** Every step of a recipe in cooking order: what the Cook screen lists and what a printed recipe prints. */
export function cookSteps(dish: Dish): CookStep[] {
  return resolve(dish).flatMap((s) => {
    if (s.kind === 'slot') return [{ text: s.does, note: '', head: '' }]
    const t = techniqueById[s.technique]
    const own = stepsFor(dish, s.technique)
    return own.map((text, i) => ({
      text,
      head: i === 0 ? t.name : '',
      note: i === own.length - 1 ? (s.note ?? `Done when: ${t.doneWhen}`) : '',
    }))
  })
}

export function techniquesFor(dish: Dish): string[] {
  const ids = resolve(dish).flatMap((s) => (s.kind === 'slot' ? [] : [s.technique]))
  return [...new Set(ids)]
}

export function progress(dish: Dish, learned: Set<string>) {
  const need = techniquesFor(dish)
  const known = need.filter((t) => learned.has(t))
  const missing = need.filter((t) => !learned.has(t))
  return { need, known, missing, unlocked: missing.length === 0 }
}

/** Which dishes use a technique: shows how far one skill transfers. */
export function usedBy(techniqueId: string): Dish[] {
  return dishes.filter((d) => techniquesFor(d).includes(techniqueId))
}

export function patternTechniques(p: Pattern): string[] {
  return p.pipeline.flatMap((s) => ('technique' in s ? [s.technique] : []))
}

// Fridge: staples everyone is assumed to have.
export const STAPLES = ['onion', 'tomato']
const VEG = ['cabbage', 'beans', 'beetroot', 'potato', 'cauliflower', 'carrot', 'okra', 'peas', 'ash gourd']

export const fridgeItems = [
  ...new Set([...dishes.flatMap((d) => d.ingredients), ...VEG].filter((i) => !STAPLES.includes(i))),
].sort()

export function fridgeMatch(have: Set<string>) {
  const ok = (i: string) => have.has(i) || STAPLES.includes(i)
  const ready: Dish[] = []
  const almost: { dish: Dish; missing: string[] }[] = []
  for (const d of dishes) {
    const missing = d.ingredients.filter((i) => !ok(i))
    if (missing.length === 0) ready.push(d)
    else if (missing.length === 1 && d.ingredients.length > 1) almost.push({ dish: d, missing })
  }
  // Improvise: any vegetable fits a veg slot, so offer new dishes nobody wrote down.
  const invented: { pattern: Pattern; veg: string }[] = []
  for (const veg of VEG.filter((v) => have.has(v))) {
    for (const p of patterns.filter((p) => p.slots.veg && p.id !== 'moru')) { // moru's veg slot is optional and narrow
      const exists = dishes.some((d) => d.pattern === p.id && d.ingredients.includes(veg))
      if (!exists && (p.id !== 'thoran' || have.has('coconut'))) invented.push({ pattern: p, veg })
    }
  }
  return { ready, almost, invented }
}

export { dishById }

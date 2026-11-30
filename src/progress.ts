import { dishById, groupById, stages } from './data/dishes'
import { techniqueById } from './data/techniques'
import type { Dish, Question, Stage } from './data/types'
import { cuisines, isEggDish } from './data/cuisines'
import { techniquesFor } from './engine'

export interface CookLog {
  dishId: string
  date: string
  taste: number
  texture: number
  signs: number
  fixNext: string
}

/** Dishes cooked at least once. */
export function cookedSet(logs: CookLog[]): Set<string> {
  return new Set(logs.map((l) => l.dishId))
}

/**
 * A technique counts as learned once you have cooked a dish that uses it, or you said you
 * already know the technique, or you said you already know a dish that uses it.
 */
export function learnedSet(logs: CookLog[], known: string[], knownDishes: string[] = []): Set<string> {
  const s = new Set(known)
  for (const id of [...cookedSet(logs), ...knownDishes]) if (dishById[id]) techniquesFor(dishById[id]).forEach((t) => s.add(t))
  return s
}

/** Dishes that count as done on the path: cooked at least once, or marked "I already know this". */
export function doneSet(logs: CookLog[], knownDishes: string[]): Set<string> {
  return new Set([...cookedSet(logs), ...knownDishes])
}

// The path you follow depends on the cuisines you chose. Foundations ("Everyday") are always in it.
let activePath: Stage[] = stages

/** Stages for the chosen cuisines: other cuisines' dishes are left out, empty stages dropped, then renumbered. */
export function pathFor(cuisineIds: string[], diet = 'egg'): Stage[] {
  const regions = new Set(['Everyday', ...cuisines.filter((c) => cuisineIds.includes(c.id)).flatMap((c) => c.regions)])
  const keep = (item: string) => itemDishes(item).some((d) => regions.has(dishById[d].region) && dietAllows(d, diet))
  const out = stages
    .map((s) => ({ ...s, dishes: s.dishes.filter(keep) }))
    .filter((s) => s.dishes.length > 0 || s.n === stages[stages.length - 1].n)
  return out.map((s, i) => ({ ...s, n: i + 1 }))
}

let activeDiet = 'egg'

/** Does the diet allow this dish? Vegetarian leaves out egg dishes. */
export function dietAllows(dishId: string, diet = activeDiet): boolean {
  return diet !== 'veg' || !isEggDish(dishById[dishId]?.ingredients ?? [])
}

/** Set by the app from the user's chosen cuisines and diet. Everything below reads the active path. */
export function setActivePath(path: Stage[], diet = 'egg') {
  activePath = path
  activeDiet = diet
}
export const getActivePath = () => activePath

// A stage item is either a dish id or a group id (e.g. "rice": cook any one variant).
export const itemOf = (dishId: string) => dishById[dishId]?.group ?? dishId
export const itemDishes = (item: string): string[] => groupById[item]?.variants ?? [item]
export const itemName = (item: string) => groupById[item]?.name ?? dishById[item]?.name ?? item
export const itemDone = (item: string, cooked: Set<string>) => itemDishes(item).some((d) => cooked.has(d))

/** How many recipes of a stage must be cooked to open the next one: half, rounded up, and at least 1. */
export function neededToOpenNext(itemCount: number): number {
  return itemCount === 0 ? 0 : Math.max(1, Math.ceil(itemCount / 2))
}

/** Progress through a stage: how many of its recipes are done, and how many are needed to open the next stage. */
export function stageProgress(n: number, cooked: Set<string>) {
  const stage = activePath.find((s) => s.n === n)
  const total = stage?.dishes.length ?? 0
  const done = stage ? stage.dishes.filter((d) => itemDone(d, cooked)).length : 0
  return { done, total, needed: neededToOpenNext(total), enough: done >= neededToOpenNext(total) }
}

/** Stage 1 is always open. A later stage opens once about half of the stage before it is cooked (and that one is open). */
export function stageOpen(n: number, cooked: Set<string>): boolean {
  if (n <= 1) return true
  const prev = activePath.find((s) => s.n === n - 1)
  return !!prev && stageOpen(n - 1, cooked) && stageProgress(n - 1, cooked).enough
}

/**
 * Why a stage is closed, in plain terms: the stage you need to cook from, how many more recipes it takes,
 * and which ones you could pick. Null when the stage is open.
 */
export function gate(n: number, cooked: Set<string>): { stageTitle: string; more: number; options: { id: string; name: string }[] } | null {
  for (const s of activePath) {
    if (s.n >= n) break
    const p = stageProgress(s.n, cooked)
    if (!p.enough) {
      return {
        stageTitle: s.title,
        more: p.needed - p.done,
        options: s.dishes.filter((d) => !itemDone(d, cooked)).map((id) => ({ id, name: itemName(id) })),
      }
    }
  }
  return null
}

export function stageOf(dishId: string): Stage | undefined {
  return activePath.find((s) => s.dishes.includes(itemOf(dishId)))
}

export type DishStatus = 'cooked' | 'next' | 'open' | 'locked'

/** The first uncooked item, in path order, inside an open stage. A group gives its default variant. */
export function upNext(cooked: Set<string>): Dish | null {
  for (const s of activePath) {
    if (!stageOpen(s.n, cooked)) return null
    const item = s.dishes.find((id) => !itemDone(id, cooked))
    if (item) return dishById[itemDishes(item)[0]]
  }
  return null
}

export function dishStatus(dish: Dish, cooked: Set<string>): DishStatus {
  if (cooked.has(dish.id)) return 'cooked'
  const next = upNext(cooked)
  if (next && itemOf(next.id) === itemOf(dish.id)) return 'next'
  const st = stageOf(dish.id)
  return !st || stageOpen(st.n, cooked) ? 'open' : 'locked'
}

/** What stands between you and this recipe: the recipes you could cook to open its stage. */
export function blockers(dish: Dish, cooked: Set<string>): { id: string; name: string }[] {
  const st = stageOf(dish.id)
  return (st && gate(st.n, cooked)?.options) || []
}

/** Up to 3 check questions: techniques new to you come first. Never a question on a technique the lesson didn't cover. */
export function lessonQuestions(dish: Dish, learned: Set<string>, max = 3): { technique: string; question: Question }[] {
  const ids = techniquesFor(dish)
  const ordered = [...ids.filter((t) => !learned.has(t)), ...ids.filter((t) => learned.has(t))]
  // One question per technique first, so a single technique never crowds out the others.
  const out: { technique: string; question: Question }[] = []
  for (let round = 0; out.length < max; round++) {
    const batch = ordered.filter((t) => techniqueById[t].questions[round]).map((t) => ({ technique: t, question: techniqueById[t].questions[round] }))
    if (!batch.length) break
    out.push(...batch)
  }
  return out.slice(0, max)
}

/** Latest log per dish that has a "fix next time" note, newest first. */
export function cookAgain(logs: CookLog[]): CookLog[] {
  const latest = new Map<string, CookLog>()
  for (const l of logs) {
    const cur = latest.get(l.dishId)
    if (!cur || l.date > cur.date) latest.set(l.dishId, l)
  }
  return [...latest.values()].filter((l) => l.fixNext.trim()).sort((a, b) => b.date.localeCompare(a.date))
}

export function lastLog(logs: CookLog[], dishId: string): CookLog | undefined {
  return logs.filter((l) => l.dishId === dishId).sort((a, b) => b.date.localeCompare(a.date))[0]
}

/** One-time move of logs saved by the first prototype (one storage key per dish). */
export function migrateOldLogs(storage: Storage): CookLog[] {
  const out: CookLog[] = []
  for (const key of Object.keys(storage)) {
    const m = key.match(/^cft:logs:(.+)$/)
    if (!m) continue
    try {
      for (const l of JSON.parse(storage.getItem(key) ?? '[]')) out.push({ ...l, dishId: m[1] })
    } catch {
      /* ignore broken entries */
    }
    storage.removeItem(key)
  }
  return out
}

/**
 * The learning sequence: every technique, pattern and dish, tagged with the stage
 * where it first appears, in the order you meet them on the path.
 */
export function learningOrder() {
  const t = new Map<string, number>()
  const p = new Map<string, number>()
  const d = new Map<string, number>()
  for (const s of activePath)
    for (const item of s.dishes)
      for (const id of itemDishes(item)) {
        const dish = dishById[id]
        if (!d.has(id)) d.set(id, s.n)
        if (!p.has(dish.pattern)) p.set(dish.pattern, s.n)
        for (const tech of techniquesFor(dish)) if (!t.has(tech)) t.set(tech, s.n)
      }
  const list = (m: Map<string, number>) => [...m].map(([id, stage]) => ({ id, stage }))
  return { techniques: list(t), patterns: list(p), dishes: list(d) }
}

/**
 * Progress on your path only (your cuisines and diet). Rice counts once, whichever kind you cook.
 * Techniques count only those your path teaches.
 */
export function pathTotals(cooked: Set<string>, learned: Set<string>) {
  const items = activePath.flatMap((s) => s.dishes)
  const techs = learningOrder().techniques.map((t) => t.id)
  return {
    recipesDone: items.filter((i) => itemDone(i, cooked)).length,
    recipesTotal: items.length,
    techniquesDone: techs.filter((t) => learned.has(t)).length,
    techniquesTotal: techs.length,
  }
}

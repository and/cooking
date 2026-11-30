import { dishById, groupById, stages } from './data/dishes'
import { techniqueById } from './data/techniques'
import type { Dish, Question } from './data/types'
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
 * A technique counts as learned only after you have cooked a dish that uses it,
 * or if you said you already know it.
 */
export function learnedSet(logs: CookLog[], known: string[]): Set<string> {
  const s = new Set(known)
  for (const id of cookedSet(logs)) if (dishById[id]) techniquesFor(dishById[id]).forEach((t) => s.add(t))
  return s
}

// A stage item is either a dish id or a group id (e.g. "rice": cook any one variant).
export const itemOf = (dishId: string) => dishById[dishId]?.group ?? dishId
export const itemDishes = (item: string): string[] => groupById[item]?.variants ?? [item]
export const itemName = (item: string) => groupById[item]?.name ?? dishById[item]?.name ?? item
export const itemDone = (item: string, cooked: Set<string>) => itemDishes(item).some((d) => cooked.has(d))

/** Stage 1 is always open. A later stage opens once every item in the stage before it has been cooked. */
export function stageOpen(n: number, cooked: Set<string>): boolean {
  if (n <= 1) return true
  const prev = stages.find((s) => s.n === n - 1)
  return !!prev && stageOpen(n - 1, cooked) && prev.dishes.every((d) => itemDone(d, cooked))
}

export function stageOf(dishId: string) {
  return stages.find((s) => s.dishes.includes(itemOf(dishId)))!
}

export type DishStatus = 'cooked' | 'next' | 'open' | 'locked'

/** The first uncooked item, in path order, inside an open stage. A group gives its default variant. */
export function upNext(cooked: Set<string>): Dish | null {
  for (const s of stages) {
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
  return stageOpen(stageOf(dish.id).n, cooked) ? 'open' : 'locked'
}

/** Uncooked items in earlier stages: what stands between you and this dish. */
export function blockers(dish: Dish, cooked: Set<string>): { id: string; name: string }[] {
  const n = stageOf(dish.id).n
  return stages
    .filter((s) => s.n < n)
    .flatMap((s) => s.dishes.filter((d) => !itemDone(d, cooked)))
    .map((id) => ({ id, name: itemName(id) }))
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
  for (const s of stages)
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

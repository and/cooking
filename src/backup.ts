import { cuisineById, dietById } from './data/cuisines'
import { dishById } from './data/dishes'

// Backup and restore of everything the app keeps in this browser (localStorage keys that start
// with "cft:"). Pure functions: storage is passed in, so they're easy to test.
//
// Not backed up: running timers (they only matter on this device, right now) and this file's own
// bookkeeping (when you last backed up).

export const BACKUP_VERSION = 1
export const APP_ID = 'cooking-for-techies'
const PREFIX = 'cft:'
export const NOT_BACKED_UP = ['timers', 'backupState', 'seenVersion']

export interface Backup {
  app: typeof APP_ID
  version: number
  exportedAt: string
  data: Record<string, unknown>
}

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>

const keysOf = (s: StorageLike) => Array.from({ length: s.length }, (_, i) => s.key(i)).filter((k): k is string => !!k && k.startsWith(PREFIX))

/** Every saved value, as a backup object. */
export function buildBackup(storage: StorageLike, now = new Date()): Backup {
  const data: Record<string, unknown> = {}
  for (const k of keysOf(storage)) {
    const name = k.slice(PREFIX.length)
    if (NOT_BACKED_UP.includes(name)) continue
    try {
      data[name] = JSON.parse(storage.getItem(k) ?? 'null')
    } catch {
      /* skip a value that isn't valid JSON */
    }
  }
  return { app: APP_ID, version: BACKUP_VERSION, exportedAt: now.toISOString(), data }
}

export const backupFilename = (now = new Date()) => `cooking-for-techies-backup-${now.toISOString().slice(0, 10)}.json`

// --- checking a backup file -------------------------------------------------

const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')
const isScore = (v: unknown) => typeof v === 'number' && v >= 1 && v <= 5
const isLog = (v: unknown): boolean => {
  if (!v || typeof v !== 'object') return false
  const x = v as Record<string, unknown>
  return typeof x.dishId === 'string' && typeof x.date === 'string' && !Number.isNaN(Date.parse(x.date)) && isScore(x.taste) && isScore(x.texture) && isScore(x.signs) && typeof x.fixNext === 'string'
}

/** What a valid value looks like for each key we store. */
const CHECKS: Record<string, (v: unknown) => boolean> = {
  cooklogs: (v) => Array.isArray(v) && v.every(isLog),
  known: isStrings,
  knownDishes: isStrings,
  visual: (v) => v === null || typeof v === 'boolean',
  cuisines: (v) => v === null || (isStrings(v) && v.every((id) => id in cuisineById)),
  diet: (v) => typeof v === 'string' && v in dietById,
  servings: (v) => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 12,
}

export type ParseResult = { ok: true; backup: Backup; skipped: number } | { ok: false; error: string }

/** Check a backup file's text. Unknown recipes (renamed or removed since) are dropped and counted, not fatal. */
export function parseBackup(text: string): ParseResult {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'This file isn’t a backup: it couldn’t be read as JSON.' }
  }
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'This file isn’t a backup from this app.' }
  const b = raw as Record<string, unknown>
  if (b.app !== APP_ID) return { ok: false, error: 'This file isn’t a Cooking for Techies backup.' }
  if (b.version !== BACKUP_VERSION) return { ok: false, error: `This backup is from a different version of the app (version ${String(b.version)}). Open it in that version, or ask for help.` }
  if (!b.data || typeof b.data !== 'object' || Array.isArray(b.data)) return { ok: false, error: 'The backup has no saved data in it.' }

  const data: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(b.data as Record<string, unknown>)) {
    const check = CHECKS[key]
    if (!check) continue // ignore keys we don't know
    if (!check(value)) return { ok: false, error: `The saved “${key}” in this backup looks damaged, so it wasn’t imported.` }
    data[key] = value
  }
  if (!Object.keys(data).length) return { ok: false, error: 'The backup has nothing this app can use.' }

  let skipped = 0
  if (Array.isArray(data.cooklogs)) {
    const kept = (data.cooklogs as { dishId: string }[]).filter((l) => l.dishId in dishById)
    skipped += (data.cooklogs as unknown[]).length - kept.length
    data.cooklogs = kept
  }
  if (Array.isArray(data.knownDishes)) {
    const kept = (data.knownDishes as string[]).filter((id) => id in dishById)
    skipped += (data.knownDishes as string[]).length - kept.length
    data.knownDishes = kept
  }
  return { ok: true, backup: { app: APP_ID, version: BACKUP_VERSION, exportedAt: typeof b.exportedAt === 'string' ? b.exportedAt : '', data }, skipped }
}

/** A short, plain-English description of what's in a backup, for the confirmation step. */
export function summarize(b: Backup): string[] {
  const d = b.data
  const lines: string[] = []
  if (Array.isArray(d.cooklogs)) lines.push(`${d.cooklogs.length} dish${d.cooklogs.length === 1 ? '' : 'es'} you’ve made, with your notes`)
  if (Array.isArray(d.knownDishes) && d.knownDishes.length) lines.push(`${d.knownDishes.length} recipe${d.knownDishes.length === 1 ? '' : 's'} marked “I can already cook this”`)
  if (isStrings(d.cuisines)) lines.push(`Cuisines: ${d.cuisines.map((id) => cuisineById[id]?.name).join(', ') || 'none'}`)
  if (typeof d.diet === 'string') lines.push(`Diet: ${dietById[d.diet]?.name ?? d.diet}`)
  if (typeof d.visual === 'boolean') lines.push(`Pictures of cups and spoons: ${d.visual ? 'on' : 'off'}`)
  return lines
}

/** Replace what's saved in this browser with the backup. Returns how many values were written. */
export function applyBackup(storage: StorageLike, b: Backup): number {
  for (const k of keysOf(storage)) if (!NOT_BACKED_UP.includes(k.slice(PREFIX.length))) storage.removeItem(k)
  let n = 0
  for (const [name, value] of Object.entries(b.data)) {
    storage.setItem(PREFIX + name, JSON.stringify(value))
    n++
  }
  return n
}

// --- the "back up your progress" reminder ------------------------------------

export interface BackupState {
  lastExportAt?: string
  /** How many dishes you'd made when you dismissed the reminder. */
  dismissedAtCount?: number
}

/** Remind after the 3rd dish, if you've never backed up; if dismissed, again after 5 more dishes. */
export function shouldNudge(dishesMade: number, state: BackupState): boolean {
  if (dishesMade < 3) return false
  if (state.lastExportAt) return false
  if (state.dismissedAtCount !== undefined) return dishesMade >= state.dismissedAtCount + 5
  return true
}

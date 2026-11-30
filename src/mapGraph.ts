import { dishById, dishes } from './data/dishes'
import { patterns } from './data/patterns'
import { patternTechniques } from './engine'
import { getActivePath, learningOrder } from './progress'

// Skill map geometry, kept apart from the view so it can be tested for every cuisine and diet.
export const ROW = 36
export const TOP = 40
export const BAND_HEAD = 26
export const BAND_GAP = 12
export const COL = { t: { x: 16, w: 210 }, p: { x: 300, w: 170 }, d: { x: 548, w: 200 } }

export type Pos = Record<string, { x: number; y: number; w: number }>

/**
 * Lay the map out by learning sequence: one horizontal band per stage, and inside a band
 * each column lists what is new in that stage, in the order you meet it. Only what's on
 * your path (cuisines and diet) gets a position.
 */
export function mapLayout() {
  const order = learningOrder()
  const m: Pos = {}
  const bands: { n: number; title: string; y: number; h: number }[] = []
  let y = TOP
  for (const st of getActivePath()) {
    const ts = order.techniques.filter((x) => x.stage === st.n)
    const ps = order.patterns.filter((x) => x.stage === st.n)
    const ds = order.dishes.filter((x) => x.stage === st.n)
    const rows = Math.max(ts.length, ps.length, ds.length)
    if (!rows) continue
    const top = y
    y += BAND_HEAD
    ts.forEach((x, i) => (m['t:' + x.id] = { ...COL.t, y: y + i * ROW }))
    ps.forEach((x, i) => (m['p:' + x.id] = { ...COL.p, y: y + i * ROW }))
    ds.forEach((x, i) => (m['d:' + x.id] = { ...COL.d, y: y + i * ROW }))
    y += rows * ROW + BAND_GAP
    bands.push({ n: st.n, title: st.title, y: top, h: y - top - BAND_GAP / 2 })
  }
  return { pos: m, bands, height: y + 4, dishOrder: order.dishes.map((x) => dishById[x.id]) }
}

/** Lines technique → pattern → recipe (plus swapped-in and prep techniques), only between nodes on the map. */
export function mapEdges(pos: Pos) {
  const e: { from: string; to: string }[] = []
  for (const p of patterns) for (const t of new Set(patternTechniques(p))) e.push({ from: 't:' + t, to: 'p:' + p.id })
  for (const d of dishes) {
    e.push({ from: 'p:' + d.pattern, to: 'd:' + d.id })
    for (const t of [...Object.values(d.swaps ?? {}), ...(d.prep ?? [])]) e.push({ from: 't:' + t, to: 'd:' + d.id })
  }
  return e.filter((x) => pos[x.from] && pos[x.to])
}

/**
 * Arrow-key movement inside one column of the map: Up/Down to the neighbour, Home/End to the ends.
 * `ids` are the nodes of that column, top to bottom. Returns where focus should go, or null for other keys.
 */
export function moveInColumn(ids: string[], current: string, key: string): string | null {
  const i = ids.indexOf(current)
  if (i < 0 || !ids.length) return null
  if (key === 'ArrowDown') return ids[Math.min(ids.length - 1, i + 1)]
  if (key === 'ArrowUp') return ids[Math.max(0, i - 1)]
  if (key === 'Home') return ids[0]
  if (key === 'End') return ids[ids.length - 1]
  return null
}

/** The nodes of one column ("t", "p" or "d"), top to bottom. */
export function columnIds(pos: Pos, col: string): string[] {
  return Object.keys(pos).filter((k) => k[0] === col).sort((a, b) => pos[a].y - pos[b].y)
}

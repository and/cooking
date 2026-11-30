import { parseQty } from './scale'

// Pure helpers for the measure pictures (kept apart from the components).
export type Unit = 'cup' | 'tsp' | 'tbsp'
const FRACTIONS: [number, number][] = [[1, 8], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4]]

/** 1.5 -> [{k:1,d:1},{k:1,d:2}] : one full, one half */
export function toParts(value: number): { k: number; d: number }[] {
  const whole = Math.floor(value + 0.02)
  const frac = value - whole
  const out = Array.from({ length: whole }, () => ({ k: 1, d: 1 }))
  if (frac > 0.02) {
    const best = FRACTIONS.reduce((a, b) => (Math.abs(b[0] / b[1] - frac) < Math.abs(a[0] / a[1] - frac) ? b : a))
    out.push({ k: best[0], d: best[1] })
  }
  return out
}

/** Find the leading measure in an amount line: "¼ cup toor dal" -> { value: 0.25, unit: 'cup' } */
export function findMeasure(line: string): { value: number; unit: Unit } | null {
  const m = line.match(/^(?:About )?([\d½¼¾⅓⅔⅛]+(?:\.\d+)?)(?:–[\d½¼¾⅓⅔⅛]+)?\s+(cups?|tsp|tbsp)\b/)
  if (!m) return null
  const unit = (m[2].startsWith('cup') ? 'cup' : m[2]) as Unit
  return { value: parseQty(m[1]), unit }
}

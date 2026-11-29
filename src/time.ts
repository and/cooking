import type { Dish } from './data/types'

/** 25 -> "25 min", 70 -> "1 h 10 min", 60 -> "1 h" */
export function formatMinutes(min: number): string {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

/** Short label for cards: "30 min", "1 h + overnight". */
export function shortTime(d: Dish): string {
  return d.time.ahead ? `${formatMinutes(d.time.total)} + overnight` : formatMinutes(d.time.total)
}

/** Longer label: "45 min · 35 min hands-on". */
export function longTime(d: Dish): string {
  const { total, active } = d.time
  return active < total ? `${formatMinutes(total)} · ${formatMinutes(active)} hands-on` : `${formatMinutes(total)}, all hands-on`
}

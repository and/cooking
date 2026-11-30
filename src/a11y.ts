import { liveCuisines } from './data/cuisines'

/** Tab / Shift+Tab inside a dialog: where focus goes next, wrapping around at both ends. */
export function nextFocusIndex(current: number, count: number, shift: boolean): number {
  if (count <= 0) return -1
  if (current < 0) return shift ? count - 1 : 0
  return shift ? (current - 1 + count) % count : (current + 1) % count
}

/** What the welcome screen picks if you press Escape instead of answering. */
export function welcomeDefaults() {
  return { cuisines: liveCuisines.map((c) => c.id), diet: 'egg', visual: false }
}

export const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

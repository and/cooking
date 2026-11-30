// Cooking timers that survive leaving the screen, switching tabs and reloading.
// A running timer stores the moment it ends (`endsAt`), not the seconds left, so the
// remaining time is always worked out from the clock. These are pure functions: the
// clock is passed in, which keeps them easy to test.

export interface TimerState {
  /** `${dishId}:${label}`: one timer per label per recipe. */
  id: string
  dishId: string
  dishName: string
  label: string
  /** Full length in seconds. */
  seconds: number
  /** When it ends (ms since epoch) while running; null when paused or finished. */
  endsAt: number | null
  /** Seconds left while paused (also 0 once finished). */
  left: number
  /** The ring (sound, notification) has already been delivered. */
  rung: boolean
}

export type TimerStatus = 'running' | 'paused' | 'done'

export const timerId = (dishId: string, label: string) => `${dishId}:${label}`

export function remaining(t: TimerState, now: number): number {
  return t.endsAt === null ? t.left : Math.max(0, Math.ceil((t.endsAt - now) / 1000))
}

export function status(t: TimerState, now: number): TimerStatus {
  if (t.endsAt !== null) return remaining(t, now) > 0 ? 'running' : 'done'
  return t.left > 0 ? 'paused' : 'done'
}

export interface TimerSpec {
  dishId: string
  dishName: string
  label: string
  seconds: number
}

/** Start a timer, resume a paused one, or restart a finished one. A running timer is left alone. */
export function startTimer(list: TimerState[], spec: TimerSpec, now: number): TimerState[] {
  const id = timerId(spec.dishId, spec.label)
  const existing = list.find((t) => t.id === id)
  if (existing && status(existing, now) === 'running') return list
  const left = existing && status(existing, now) === 'paused' ? existing.left : spec.seconds
  const next: TimerState = { id, dishId: spec.dishId, dishName: spec.dishName, label: spec.label, seconds: spec.seconds, endsAt: now + left * 1000, left, rung: false }
  return existing ? list.map((t) => (t.id === id ? next : t)) : [...list, next]
}

export function pauseTimer(list: TimerState[], id: string, now: number): TimerState[] {
  return list.map((t) => (t.id === id && status(t, now) === 'running' ? { ...t, left: remaining(t, now), endsAt: null } : t))
}

/** Remove a timer (reset it, or dismiss it once it has rung). */
export const removeTimer = (list: TimerState[], id: string) => list.filter((t) => t.id !== id)

/** Timers that have just finished and haven't rung yet. */
export function dueToRing(list: TimerState[], now: number): TimerState[] {
  return list.filter((t) => t.endsAt !== null && remaining(t, now) === 0 && !t.rung)
}

/** Record that a timer has rung, and move it to the finished state. */
export function markRung(list: TimerState[], ids: string[]): TimerState[] {
  return list.map((t) => (ids.includes(t.id) ? { ...t, rung: true, endsAt: null, left: 0 } : t))
}

export const anyRunning = (list: TimerState[], now: number) => list.some((t) => status(t, now) === 'running')

/** 65 -> "01:05", 3600 -> "60:00" */
export function formatClock(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** Read timers back from storage, dropping anything that isn't a well-formed timer. */
export function sanitize(raw: unknown): TimerState[] {
  if (!Array.isArray(raw)) return []
  const out: TimerState[] = []
  for (const t of raw) {
    if (!t || typeof t !== 'object') continue
    const x = t as Record<string, unknown>
    const ok =
      typeof x.id === 'string' && typeof x.dishId === 'string' && typeof x.dishName === 'string' && typeof x.label === 'string' &&
      typeof x.seconds === 'number' && x.seconds > 0 && typeof x.left === 'number' && x.left >= 0 && typeof x.rung === 'boolean' &&
      (x.endsAt === null || typeof x.endsAt === 'number')
    if (ok) out.push(x as unknown as TimerState)
  }
  return out
}

import { createContext, useContext } from 'react'
import type { TimerSpec, TimerState } from './timers'

interface Ctx {
  timers: TimerState[]
  /** The current time, updated about 4 times a second while a timer runs. */
  now: number
  start: (spec: TimerSpec) => void
  pause: (id: string) => void
  remove: (id: string) => void
}

export const TimersContext = createContext<Ctx | null>(null)

export function useTimers(): Ctx {
  const c = useContext(TimersContext)
  if (!c) throw new Error('useTimers must be used inside <TimersProvider>')
  return c
}

export function beep() {
  try {
    const ctx = new AudioContext()
    for (let i = 0; i < 3; i++) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = 880
      o.connect(g).connect(ctx.destination)
      g.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.4)
      o.start(ctx.currentTime + i * 0.4)
      o.stop(ctx.currentTime + i * 0.4 + 0.25)
    }
    navigator.vibrate?.([300, 150, 300])
  } catch {
    /* sound not available */
  }
}


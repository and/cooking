import { describe, expect, it } from 'vitest'
import { anyRunning, dueToRing, formatClock, markRung, pauseTimer, remaining, removeTimer, sanitize, startTimer, status, timerId, type TimerSpec } from './timers'

const spec: TimerSpec = { dishId: 'beansThoran', dishName: 'Beans thoran', label: 'Cook beans', seconds: 600 }
const T0 = 1_000_000

describe('timers survive leaving the screen', () => {
  it('counts down from the clock, not from component state', () => {
    const [t] = startTimer([], spec, T0)
    expect(remaining(t, T0)).toBe(600)
    expect(remaining(t, T0 + 60_000)).toBe(540)
    // as if the page was reloaded 7 minutes later
    expect(remaining(t, T0 + 7 * 60_000)).toBe(180)
    expect(status(t, T0 + 7 * 60_000)).toBe('running')
  })
  it('finishes at zero and never goes negative', () => {
    const [t] = startTimer([], spec, T0)
    expect(remaining(t, T0 + 700_000)).toBe(0)
    expect(status(t, T0 + 700_000)).toBe('done')
  })
  it('rounds partial seconds up, so it never rings early', () => {
    const [t] = startTimer([], spec, T0)
    expect(remaining(t, T0 + 599_100)).toBe(1)
  })
})

describe('start, pause, resume, restart', () => {
  it('pausing keeps the seconds left; resuming continues from there', () => {
    let list = startTimer([], spec, T0)
    list = pauseTimer(list, timerId(spec.dishId, spec.label), T0 + 100_000)
    expect(status(list[0], T0 + 999_000)).toBe('paused')
    expect(remaining(list[0], T0 + 999_000)).toBe(500)
    list = startTimer(list, spec, T0 + 200_000)
    expect(remaining(list[0], T0 + 200_000)).toBe(500)
    expect(remaining(list[0], T0 + 260_000)).toBe(440)
  })
  it('starting a running timer changes nothing', () => {
    const a = startTimer([], spec, T0)
    expect(startTimer(a, spec, T0 + 5_000)).toBe(a)
  })
  it('a finished timer restarts from full length', () => {
    let list = startTimer([], spec, T0)
    list = markRung(list, [list[0].id])
    expect(status(list[0], T0 + 1)).toBe('done')
    list = startTimer(list, spec, T0 + 800_000)
    expect(remaining(list[0], T0 + 800_000)).toBe(600)
    expect(list[0].rung).toBe(false)
  })
  it('two timers can run at once, one per label', () => {
    let list = startTimer([], spec, T0)
    list = startTimer(list, { ...spec, label: 'Coconut toss', seconds: 120 }, T0)
    expect(list).toHaveLength(2)
    expect(anyRunning(list, T0 + 1000)).toBe(true)
  })
  it('removing resets a timer', () => {
    const list = startTimer([], spec, T0)
    expect(removeTimer(list, list[0].id)).toEqual([])
  })
})

describe('ringing', () => {
  it('rings once when a timer finishes', () => {
    let list = startTimer([], spec, T0)
    expect(dueToRing(list, T0 + 599_000)).toHaveLength(0)
    expect(dueToRing(list, T0 + 600_000)).toHaveLength(1)
    list = markRung(list, [list[0].id])
    expect(dueToRing(list, T0 + 900_000)).toHaveLength(0)
  })
  it('a timer that ended while the page was closed rings when it reopens', () => {
    const list = startTimer([], spec, T0)
    expect(dueToRing(list, T0 + 3_600_000)).toHaveLength(1)
  })
})

describe('storage', () => {
  it('keeps good timers and drops broken ones', () => {
    const good = startTimer([], spec, T0)[0]
    expect(sanitize([good, { id: 5 }, null, 'x', { ...good, seconds: -1 }])).toEqual([good])
    expect(sanitize('nope')).toEqual([])
    expect(sanitize(undefined)).toEqual([])
  })
  it('formats the clock', () => {
    expect(formatClock(65)).toBe('01:05')
    expect(formatClock(3600)).toBe('60:00')
    expect(formatClock(0)).toBe('00:00')
  })
})

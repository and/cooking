import { describe, expect, it } from 'vitest'
import { MORE, PRIMARY, TABS } from './tabs'

describe('phone navigation', () => {
  it('keeps Today, Path and Fridge in the bar', () => {
    expect(PRIMARY).toEqual(['today', 'path', 'fridge'])
  })
  it('every destination is reachable in at most 2 taps: in the bar, or under More', () => {
    const reachable = new Set<string>([...PRIMARY, ...MORE.map((m) => m.id)])
    for (const t of TABS) expect(reachable.has(t.id), t.id).toBe(true)
    expect(reachable.has('data')).toBe(true)
  })
  it('More holds exactly what the bar leaves out, and nothing twice', () => {
    const ids = MORE.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of PRIMARY) expect(ids).not.toContain(id)
  })
})

import { describe, expect, it } from 'vitest'
import { stages } from './data/dishes'
import { suggestForTime } from './quick'
import { pathFor, setActivePath } from './progress'

describe('"I have 30 minutes"', () => {
  it('suggests unlocked recipes that fit, earliest first', () => {
    setActivePath(pathFor(['kerala', 'north'], 'egg'))
    const r = suggestForTime(30, new Set()).map((d) => d.id)
    expect(r[0]).toBe('plainDal')
    expect(r).toContain('whiteRice')
    setActivePath(stages)
  })
  it('leaves out recipes that take longer', () => {
    setActivePath(pathFor(['kerala'], 'egg'))
    const r = suggestForTime(15, new Set(), 10).map((d) => d.id)
    expect(r).toEqual([]) // nothing on the Kerala path opens at under 20 minutes at the start
    setActivePath(stages)
  })
  it('leaves out recipes you need to plan ahead for', () => {
    setActivePath(pathFor(['kerala', 'north'], 'egg'))
    const done = new Set(stages.flatMap((s) => s.dishes).flatMap((i) => (i === 'rice' ? ['whiteRice'] : [i])))
    const r = suggestForTime(120, done, 50).map((d) => d.id)
    expect(r).not.toContain('rajma')
    expect(r).not.toContain('appam')
    setActivePath(stages)
  })
  it('leaves out recipes you have cooked and ones that are still locked', () => {
    setActivePath(pathFor(['kerala', 'north'], 'egg'))
    const r = suggestForTime(60, new Set(['plainDal']), 20).map((d) => d.id)
    expect(r).not.toContain('plainDal')
    expect(r).not.toContain('eggRoast') // locked
    setActivePath(stages)
  })
  it('shows at most three by default', () => {
    setActivePath(pathFor(['kerala', 'north'], 'egg'))
    expect(suggestForTime(120, new Set()).length).toBeLessThanOrEqual(3)
    setActivePath(stages)
  })
})

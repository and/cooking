import { describe, expect, it } from 'vitest'
import { creditById } from './data/credits'
import { dishById, dishes, groupById, stages } from './data/dishes'
import { patternById, patterns } from './data/patterns'
import { techniqueById, techniques } from './data/techniques'
import { fridgeMatch, progress, resolve, techniquesFor, usedBy } from './engine'

describe('data integrity', () => {
  it('every pattern step points at a real technique', () => {
    for (const p of patterns)
      for (const s of p.pipeline) if ('technique' in s) expect(techniqueById[s.technique], `${p.id}:${s.technique}`).toBeTruthy()
  })
  it('every dish points at a real pattern, swaps, prep and filled slots', () => {
    for (const d of dishes) {
      const p = patternById[d.pattern]
      expect(p, d.id).toBeTruthy()
      for (const [from, to] of Object.entries(d.swaps ?? {})) {
        expect(techniqueById[to], `${d.id} swap ${to}`).toBeTruthy()
        expect(p.pipeline.some((s) => 'technique' in s && s.technique === from), `${d.id} swap from ${from}`).toBe(true)
      }
      for (const t of d.prep ?? []) expect(techniqueById[t], `${d.id} prep ${t}`).toBeTruthy()
      for (const s of p.pipeline) if ('slot' in s) expect(d.fills[s.slot], `${d.id} fill ${s.slot}`).toBeTruthy()
    }
  })
  it('every credit reference resolves', () => {
    const refs = [...techniques, ...patterns].flatMap((x) => x.credits ?? [])
    for (const r of refs) expect(creditById[r], r).toBeTruthy()
  })
  it('every stage item is a dish or a group of real dishes', () => {
    for (const s of stages) for (const id of s.dishes) {
      const g = groupById[id]
      if (g) for (const v of g.variants) expect(dishById[v]?.group, v).toBe(id)
      else expect(dishById[id], id).toBeTruthy()
    }
  })
})

describe('resolve', () => {
  it('egg roast swaps the North tadka for Kerala tempering (composition, not inheritance)', () => {
    const steps = resolve(dishById.eggRoast)
    expect(steps.find((s) => s.kind === 'swapped')).toMatchObject({ technique: 'keralaTadka', replaced: 'northTadka' })
    expect(techniquesFor(dishById.eggRoast)).toContain('bhuna')
    expect(techniquesFor(dishById.eggRoast)).not.toContain('northTadka')
  })
  it('prep techniques sit right before the slot', () => {
    const steps = resolve(dishById.tofuMatar)
    const slotAt = steps.findIndex((s) => s.kind === 'slot')
    expect(steps[slotAt - 1]).toMatchObject({ kind: 'prep', technique: 'tofuPrep' })
  })
  it('attaches dish overrides to the right step', () => {
    const steps = resolve(dishById.cabbageThoran)
    const step = steps.find((s) => s.kind === 'inherited' && s.technique === 'dryFinish')
    expect(step && step.kind === 'inherited' ? step.note : '').toMatch(/5–6/)
  })
})

describe('progress and transfer', () => {
  it('a dish unlocks only when all its techniques are learned', () => {
    const need = techniquesFor(dishById.cabbageThoran)
    expect(progress(dishById.cabbageThoran, new Set(need.slice(1))).unlocked).toBe(false)
    expect(progress(dishById.cabbageThoran, new Set(need)).unlocked).toBe(true)
  })
  it('egg roast shares its masala base with North curries', () => {
    const users = usedBy('bhuna').map((d) => d.id)
    expect(users).toEqual(expect.arrayContaining(['eggRoast', 'tofuMatar', 'rajma']))
  })
  it('learning thoran gets you most of the way to mezhukkupuratti', () => {
    const p = progress(dishById.beansMezhukku, new Set(techniquesFor(dishById.cabbageThoran)))
    expect(p.missing).toEqual(['slowFry'])
  })
})

describe('fridge', () => {
  it('finds ready dishes and invents new ones from slots', () => {
    const r = fridgeMatch(new Set(['cabbage', 'coconut', 'carrot']))
    expect(r.ready.map((d) => d.id)).toContain('cabbageThoran')
    expect(r.invented.some((i) => i.pattern.id === 'thoran' && i.veg === 'carrot')).toBe(true)
  })
  it('does not invent a thoran without coconut', () => {
    const r = fridgeMatch(new Set(['carrot']))
    expect(r.invented.some((i) => i.pattern.id === 'thoran')).toBe(false)
  })
})

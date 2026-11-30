import { describe, expect, it } from 'vitest'
import { dishes } from './data/dishes'
import { haystack, isFiltering, QUICK_FILTERS, searchRecipes, type Filters } from './recipeSearch'

const ids = (f: Partial<Filters>) => searchRecipes(dishes, { text: '', ...f }).map((d) => d.id)

describe('recipe search', () => {
  it('finds by name', () => {
    expect(ids({ text: 'sambar' })).toEqual(['sambar'])
  })
  it('finds by ingredient', () => {
    expect(ids({ text: 'tofu' })).toEqual(expect.arrayContaining(['tofuMatar', 'tofuBhurji']))
  })
  it('finds by what a Malayalam word means (through the glossary)', () => {
    expect(ids({ text: 'buttermilk' })).toContain('moruCurry')
    expect(ids({ text: 'lentil' })).toContain('parippuCurry')
  })
  it('every word you type has to match', () => {
    expect(ids({ text: 'coconut tamarind' })).toEqual(expect.arrayContaining(['ulliTheeyal']))
    expect(ids({ text: 'coconut tofu' })).toEqual([])
  })
  it('ignores capitals and commas', () => {
    expect(ids({ text: 'Sambar, ' })).toEqual(['sambar'])
  })
  it('finds nothing for nonsense', () => {
    expect(ids({ text: 'zzzz' })).toEqual([])
  })
  it('searches the glossary meaning without making a recipe match random words', () => {
    expect(haystack(dishes.find((d) => d.id === 'rasam')!)).toContain('tamarind')
  })
})

describe('quick filters', () => {
  it('"≤ 30 min" plus "≥ 10 g protein" lists plain dal and parippu curry, not rajma', () => {
    const r = ids({ maxMinutes: 30, minProtein: 10 })
    expect(r).toContain('plainDal')
    expect(r).toContain('parippuCurry')
    expect(r).not.toContain('rajma')
    expect(r).not.toContain('cherupayarCurry') // 40 min
  })
  it('fiber filter keeps high-fiber recipes only', () => {
    const r = ids({ minFiber: 8 })
    expect(r).toContain('plainDal')
    expect(r).toContain('rajma')
    expect(r).not.toContain('eggBhurji')
  })
  it('"No overnight soak" leaves out recipes that need a soak or ferment', () => {
    const r = ids({ noOvernight: true })
    expect(r).not.toContain('rajma')
    expect(r).not.toContain('appam')
    expect(r).toContain('plainDal')
  })
  it('combines text with filters', () => {
    expect(ids({ text: 'dal', maxMinutes: 30, minProtein: 10 })).toEqual(expect.arrayContaining(['plainDal']))
  })
  it('chips switch on and off', () => {
    const quick = QUICK_FILTERS.find((q) => q.id === 'quick')!
    const on = quick.apply({ text: '' })
    expect(quick.active(on)).toBe(true)
    expect(quick.active(quick.apply(on))).toBe(false)
  })
  it('knows when nothing is being filtered', () => {
    expect(isFiltering({ text: '  ' })).toBe(false)
    expect(isFiltering({ text: '', minFiber: 8 })).toBe(true)
  })
})

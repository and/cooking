import { describe, expect, it } from 'vitest'
import { perServing } from './data/nutrition'
import { suggestedSides, summarizeMeal } from './meal'

describe('a meal adds up per person', () => {
  it('dal + white rice: calories, protein and fiber are the sums', () => {
    const dal = perServing('plainDal')!
    const rice = perServing('whiteRice')!
    const m = summarizeMeal(['plainDal', 'whiteRice'])
    expect(m.nutrition.kcal).toBe(dal.kcal + rice.kcal)
    expect(m.nutrition.protein).toBe(dal.protein + rice.protein)
    expect(m.nutrition.fiber).toBe(dal.fiber + rice.fiber)
  })
  it('an empty meal is all zeros', () => {
    expect(summarizeMeal([]).nutrition.kcal).toBe(0)
    expect(summarizeMeal([]).totalMinutes).toBe(0)
  })
  it('ignores recipe ids that don’t exist', () => {
    expect(summarizeMeal(['plainDal', 'nope']).ids).toEqual(['plainDal'])
  })
})

describe('meal time', () => {
  it('can eat when the slowest recipe is ready (side by side), not after adding them up', () => {
    // plain dal 30 min, matta rice 70 min
    expect(summarizeMeal(['plainDal', 'mattaRice']).totalMinutes).toBe(70)
  })
  it('hands-on time adds up, because you do all of it', () => {
    // plain dal 5 + white rice 5
    expect(summarizeMeal(['plainDal', 'whiteRice']).handsOnMinutes).toBe(10)
    expect(summarizeMeal(['eggRoast', 'chapati']).handsOnMinutes).toBe(35 + 30)
  })
  it('collects day-before steps once each', () => {
    const m = summarizeMeal(['rajma', 'basmatiRice', 'rajma'])
    expect(m.planAhead).toEqual(['Soak the beans overnight'])
  })
})

describe('what to serve with', () => {
  it('dal is suggested with a rice (the default one if you haven’t cooked any)', () => {
    expect(suggestedSides('plainDal', new Set())).toEqual(['whiteRice'])
  })
  it('suggests the rice you have cooked', () => {
    expect(suggestedSides('plainDal', new Set(['basmatiRice']))).toEqual(['basmatiRice'])
  })
  it('never suggests the recipe itself', () => {
    expect(suggestedSides('mattaRice', new Set())).not.toContain('mattaRice')
  })
})

import { describe, expect, it } from 'vitest'
import { dishes } from './data/dishes'
import { recipeText } from './recipeText'

describe('a recipe as text', () => {
  const d = dishes.find((x) => x.id === 'cabbageThoran')!
  it('has the name, time, ingredients, cookware and numbered steps', () => {
    const t = recipeText(d, 2)
    expect(t.startsWith('Cabbage thoran')).toBe(true)
    expect(t).toContain('for 2 people')
    expect(t).toContain('Ingredients')
    expect(t).toContain('Cookware')
    expect(t).toContain('Steps')
    expect(t).toMatch(/\n1\. /)
  })
  it('scales the ingredients to the number of people', () => {
    expect(recipeText(d, 2)).toContain('- 250 g cabbage')
    expect(recipeText(d, 1)).toContain('- 125 g cabbage')
    expect(recipeText(d, 1)).toContain('for 1 person')
  })
  it('works for every recipe and leaves no scaling marks behind', () => {
    for (const x of dishes) {
      const t = recipeText(x, 3)
      expect(t, x.id).not.toMatch(/[{}]/)
      expect(t.split('\n').length, x.id).toBeGreaterThan(15)
    }
  })
  it('says what to plan ahead', () => {
    expect(recipeText(dishes.find((x) => x.id === 'rajma')!, 2)).toContain('Plan ahead: Soak the beans overnight')
  })
})

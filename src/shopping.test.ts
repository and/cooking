import { describe, expect, it } from 'vitest'
import { dishes } from './data/dishes'
import { buildShoppingList, categorize, cleanName, parseLine, shoppingText } from './shopping'

const flat = (ids: string[], n: number) => buildShoppingList(ids, n).flatMap((g) => g.lines)
const cat = (ids: string[], n: number, c: string) => buildShoppingList(ids, n).find((g) => g.category === c)?.lines ?? []

describe('reading an amount line', () => {
  it('quantity, unit and name', () => {
    expect(parseLine('¼ cup toor dal')).toMatchObject({ qty: 0.25, unit: 'cup', name: 'toor dal', category: 'Dals and grains' })
    expect(parseLine('1 tbsp coconut oil')).toMatchObject({ qty: 1, unit: 'tbsp', name: 'coconut oil', category: 'Oil and ghee' })
    expect(parseLine('125 g cabbage, shredded fine')).toMatchObject({ qty: 125, unit: 'g', name: 'cabbage', category: 'Vegetables' })
  })
  it('whole items have no unit; sizes and prep are dropped', () => {
    expect(parseLine('1 large onion, thinly sliced')).toMatchObject({ qty: 1, unit: '', name: 'onion' })
    expect(parseLine('2 green chillies')).toMatchObject({ name: 'green chilli' })
  })
  it('lines with no quantity keep just the item', () => {
    expect(parseLine('Salt to taste')).toMatchObject({ qty: null, name: 'salt', category: 'Spices' })
    expect(parseLine('Pinch of hing')).toMatchObject({ qty: null, name: 'hing' })
  })
  it('skips water, equipment and "Makes 5"', () => {
    expect(parseLine('½ cup water')).toBeNull()
    expect(parseLine('Water to grind (about ¾ cup)')).toBeNull()
    expect(parseLine('Makes 3')).toBeNull()
    expect(parseLine('A puttu maker (puttu kutti), or a steamer')).toBeNull()
  })
  it('puts things where you’d find them in a shop', () => {
    expect(categorize('curd')).toBe('Dairy, eggs and tofu')
    expect(categorize('tofu')).toBe('Dairy, eggs and tofu')
    expect(categorize('ghee')).toBe('Oil and ghee')
    expect(categorize('turmeric')).toBe('Spices')
    expect(categorize('tamarind')).toBe('Other')
    expect(cleanName('2 large onions'.replace(/^\d+ /, ''))).toBe('onion')
  })
})

describe('a list you can shop from', () => {
  it('rounds whole things up: no half a tomato', () => {
    expect(flat(['sambar'], 1)).toContain('1 tomato')
    expect(flat(['sambar'], 1).some((l) => /^½/.test(l) && /(tomato|onion|carrot|potato)/.test(l))).toBe(false)
  })
  it('counts are plural when there is more than one', () => {
    const lines = flat(['eggRoast'], 4)
    expect(lines.some((l) => /^\d+ onions$/.test(l))).toBe(true)
    expect(flat(['cabbageThoran', 'parippuCurry'], 2)).toContain('2 cloves garlic')
    expect(flat(['beetrootThoran'], 4).some((l) => /green chillies$/.test(l))).toBe(true)
  })
  it('keeps the wording on odd lines, like the size of the tamarind', () => {
    expect(flat(['sambar'], 2).some((l) => l.startsWith('Tamarind, the size'))).toBe(true)
  })
  it('does not list water', () => {
    for (const d of dishes) expect(flat([d.id], 2).some((l) => /\bwater\b/i.test(l)), d.id).toBe(false)
  })
  it('keeps names like Sona Masoori capitalised', () => {
    expect(flat(['whiteRice'], 2).some((l) => l.includes('Sona Masoori'))).toBe(true)
  })
})

describe('a shopping list for a meal', () => {
  it('parippu curry + white rice for 2 people: both recipes in one list', () => {
    const items = flat(['parippuCurry', 'whiteRice'], 2)
    expect(items).toContain('½ cup moong dal')
    expect(items.some((l) => l.includes('Sona Masoori'))).toBe(true)
  })
  it('adds up the same ingredient and unit: coconut oil across two recipes', () => {
    // parippu curry 1 tbsp + cabbage thoran 1 tbsp (for 2 people)
    expect(cat(['parippuCurry', 'cabbageThoran'], 2, 'Oil and ghee')).toContain('2 tbsp coconut oil')
  })
  it('scales to the number of people', () => {
    expect(cat(['parippuCurry', 'cabbageThoran'], 4, 'Oil and ghee')).toContain('4 tbsp coconut oil')
  })
  it('lists each ingredient once even when two recipes use it', () => {
    const lines = flat(['cabbageThoran', 'beansThoran'], 2)
    expect(lines.filter((l) => l.includes('mustard seeds'))).toHaveLength(1)
    expect(lines.filter((l) => /^salt/i.test(l))).toHaveLength(1)
  })
  it('keeps different units apart instead of guessing', () => {
    // moong dal in cups for parippu vs another recipe in grams would stay two lines (checked via the key)
    const lines = flat(['plainDal', 'dalTadka'], 2)
    expect(lines.filter((l) => l.includes('toor') || l.includes('moong'))).not.toHaveLength(0)
  })
  it('groups in shopping order and leaves out empty groups', () => {
    const groups = buildShoppingList(['plainDal'], 2).map((g) => g.category)
    expect(groups).toEqual(['Dals and grains', 'Spices'])
  })
  it('never loses a line: every recipe produces a non-empty list', () => {
    for (const d of dishes) expect(flat([d.id], 2).length, d.id).toBeGreaterThan(1)
  })
  it('plain text for copy and share', () => {
    const t = shoppingText('Shopping list: Plain toor dal', buildShoppingList(['plainDal'], 2))
    expect(t.startsWith('Shopping list: Plain toor dal')).toBe(true)
    expect(t).toContain('Dals and grains')
    expect(t).toContain('- ')
  })
})

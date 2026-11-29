import { describe, expect, it } from 'vitest'
import { dishes } from './data/dishes'
import { formatQty, parseQty, scaleAmount } from './scale'

describe('scaling amounts', () => {
  it('parses kitchen fractions', () => {
    expect(parseQty('1½')).toBe(1.5)
    expect(parseQty('¾')).toBe(0.75)
    expect(parseQty('250')).toBe(250)
  })
  it('formats to kitchen fractions', () => {
    expect(formatQty(0.25)).toBe('¼')
    expect(formatQty(0.75)).toBe('¾')
    expect(formatQty(1.5)).toBe('1½')
    expect(formatQty(2)).toBe('2')
    expect(formatQty(0.33)).toBe('⅓')
  })
  it('scales from 2 servings to 1', () => {
    expect(scaleAmount('{½} cup toor dal', 1)).toBe('¼ cup toor dal')
    expect(scaleAmount('{1½} cups water', 1)).toBe('¾ cup water')
    expect(scaleAmount('{250} g cabbage, shredded fine', 1)).toBe('125 g cabbage, shredded fine')
    expect(scaleAmount('{4} eggs', 1)).toBe('2 eggs')
  })
  it('scales up and fixes cup/cups', () => {
    expect(scaleAmount('{½} cup toor dal', 6)).toBe('1½ cups toor dal')
    expect(scaleAmount('About {⅓–½} cup water', 4)).toBe('About ⅔–1 cup water')
  })
  it('keeps nouns agreeing with the number', () => {
    expect(scaleAmount('{2} large onions, thinly sliced', 1)).toBe('1 large onion, thinly sliced')
    expect(scaleAmount('{1} tomato, chopped', 4)).toBe('2 tomatoes, chopped')
    expect(scaleAmount('{1} green chilli, slit', 6)).toBe('3 green chillies, slit')
    expect(scaleAmount('{2} cloves garlic, sliced', 1)).toBe('1 clove garlic, sliced')
    expect(scaleAmount('{1} sprig curry leaves', 4)).toBe('2 sprigs curry leaves')
  })
  it('rounds piece counts to whole numbers', () => {
    expect(scaleAmount('Makes {5–6}', 1)).toBe('Makes 3')
    expect(scaleAmount('Makes {8–10}', 1)).toBe('Makes 4–5')
  })
  it('leaves unmarked numbers (sizes, times) alone', () => {
    expect(scaleAmount('{250} g green beans, cut into 1–2 cm pieces', 1)).toBe('125 g green beans, cut into 1–2 cm pieces')
    expect(scaleAmount('{1} cup raw rice, soaked 4–6 hours', 4)).toBe('2 cups raw rice, soaked 4–6 hours')
    expect(scaleAmount('Salt to taste', 4)).toBe('Salt to taste')
  })
  it('every amount line that starts with a number has it marked', () => {
    for (const d of dishes)
      for (const a of d.amounts) expect(/^(About |Makes )?[\d½¼¾⅓⅔]/.test(a) ? a.includes('{') : true, `${d.id}: ${a}`).toBe(true)
  })
})

import { formatMinutes } from './time'
describe('time labels', () => {
  it('formats minutes', () => {
    expect(formatMinutes(25)).toBe('25 min')
    expect(formatMinutes(60)).toBe('1 h')
    expect(formatMinutes(70)).toBe('1 h 10 min')
  })
})

import { describe, expect, it } from 'vitest'
import { findMeasure, toParts } from './measure-parse'

describe('measure pictures', () => {
  it('finds the leading cup or spoon measure', () => {
    expect(findMeasure('¼ cup toor dal')).toEqual({ value: 0.25, unit: 'cup' })
    expect(findMeasure('1½ cups water')).toEqual({ value: 1.5, unit: 'cup' })
    expect(findMeasure('⅛ tsp turmeric')).toEqual({ value: 0.125, unit: 'tsp' })
    expect(findMeasure('2 tbsp oil')).toEqual({ value: 2, unit: 'tbsp' })
    expect(findMeasure('About ⅔–1 cup water')).toEqual({ value: 2 / 3, unit: 'cup' })
  })
  it('ignores lines without a cup or spoon', () => {
    expect(findMeasure('Salt to taste')).toBeNull()
    expect(findMeasure('125 g cabbage')).toBeNull()
    expect(findMeasure('2 eggs')).toBeNull()
  })
  it('splits into full measures plus one partly filled', () => {
    expect(toParts(0.25)).toEqual([{ k: 1, d: 4 }])
    expect(toParts(1.5)).toEqual([{ k: 1, d: 1 }, { k: 1, d: 2 }])
    expect(toParts(0.75)).toEqual([{ k: 3, d: 4 }])
    expect(toParts(1 / 3)).toEqual([{ k: 1, d: 3 }])
    expect(toParts(0.125)).toEqual([{ k: 1, d: 8 }])
    expect(toParts(2)).toEqual([{ k: 1, d: 1 }, { k: 1, d: 1 }])
  })
})

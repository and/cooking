import { describe, expect, it } from 'vitest'
import { nextFocusIndex, welcomeDefaults } from './a11y'

describe('focus stays inside a dialog', () => {
  it('Tab moves forward and wraps from the last to the first', () => {
    expect(nextFocusIndex(0, 4, false)).toBe(1)
    expect(nextFocusIndex(3, 4, false)).toBe(0)
  })
  it('Shift+Tab moves back and wraps from the first to the last', () => {
    expect(nextFocusIndex(2, 4, true)).toBe(1)
    expect(nextFocusIndex(0, 4, true)).toBe(3)
  })
  it('starts at the first (or last) item when focus is outside', () => {
    expect(nextFocusIndex(-1, 4, false)).toBe(0)
    expect(nextFocusIndex(-1, 4, true)).toBe(3)
  })
  it('handles a dialog with nothing to focus', () => {
    expect(nextFocusIndex(-1, 0, false)).toBe(-1)
  })
})

describe('Escape on the welcome screen', () => {
  it('picks both live cuisines, vegetarian + egg, and no pictures', () => {
    expect(welcomeDefaults()).toEqual({ cuisines: ['north', 'kerala'], diet: 'egg', visual: false })
  })
})

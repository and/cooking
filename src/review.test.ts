import { describe, expect, it } from 'vitest'
import { dishes } from './data/dishes'
import { isUnreviewed, reviewText } from './review'

describe('review checklist', () => {
  it('every recipe produces a complete text to check', () => {
    for (const d of dishes) {
      const t = reviewText(d)
      expect(t, d.id).toContain(d.name)
      expect(t, d.id).toContain('Amounts (for 2):')
      expect(t, d.id).toContain('Timers:')
      expect(t, d.id).toContain('Cookware:')
      expect(t, d.id).toContain('Nutrition per person')
      expect(t, d.id).not.toMatch(/[{}]/) // no leftover scaling marks
    }
  })
  it('says DRAFT until someone reviews it, then names the reviewer', () => {
    const d = dishes[0]
    expect(reviewText(d)).toContain('DRAFT')
    const reviewed = { ...d, reviewed: { by: 'Amma', date: '2026-12-01' } }
    expect(reviewText(reviewed)).toContain('reviewed by Amma, 2026-12-01')
    expect(isUnreviewed(reviewed)).toBe(false)
  })
})

describe('reviewed badge data', () => {
  it('a review date, when set, is a real calendar date', () => {
    for (const d of dishes)
      if (d.reviewed) {
        expect(d.reviewed.date, d.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect(Number.isNaN(Date.parse(d.reviewed.date)), d.id).toBe(false)
        expect(d.reviewed.by.trim().length, d.id).toBeGreaterThan(0)
      }
  })
})

import { describe, expect, it } from 'vitest'
import { CHANGELOG, compareVersions, whatsNew, type Release } from './changelog'

const log: Release[] = [
  { version: '0.3.0', date: '2026-12-10', items: ['c'] },
  { version: '0.2.1', date: '2026-12-05', items: ['b'] },
  { version: '0.2.0', date: '2026-12-01', items: ['a'] },
]

describe('versions', () => {
  it('compares numbers, not text', () => {
    expect(compareVersions('0.10.0', '0.9.0')).toBeGreaterThan(0)
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0)
    expect(compareVersions('0.2.0', '0.2.1')).toBeLessThan(0)
  })
})

describe('what’s new', () => {
  it('first-time visitors see nothing', () => {
    expect(whatsNew(null, '0.3.0', log)).toEqual([])
  })
  it('shows only what you haven’t seen, up to your version', () => {
    expect(whatsNew('0.2.0', '0.3.0', log).map((r) => r.version)).toEqual(['0.3.0', '0.2.1'])
    expect(whatsNew('0.2.0', '0.2.1', log).map((r) => r.version)).toEqual(['0.2.1'])
  })
  it('shows nothing when you are up to date', () => {
    expect(whatsNew('0.3.0', '0.3.0', log)).toEqual([])
  })
  it('every release has a version, a date and at least one item, newest first', () => {
    for (const r of CHANGELOG) {
      expect(r.version).toMatch(/^\d+\.\d+\.\d+$/)
      expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(r.items.length).toBeGreaterThan(0)
    }
    for (let i = 1; i < CHANGELOG.length; i++) expect(compareVersions(CHANGELOG[i - 1].version, CHANGELOG[i].version)).toBeGreaterThan(0)
  })
})

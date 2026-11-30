import { describe, expect, it } from 'vitest'
import { CHECK_EVERY_MS, MIN_BETWEEN_CHECKS_MS, shouldCheckOnFocus, versionLabel } from './update'

describe('checking for a new version', () => {
  it('checks when you come back to the tab, but not too often', () => {
    const t = 1_000_000
    expect(shouldCheckOnFocus(t, t + 60_000)).toBe(false)
    expect(shouldCheckOnFocus(t, t + MIN_BETWEEN_CHECKS_MS)).toBe(true)
  })
  it('also checks on a timer while the tab stays open', () => {
    expect(CHECK_EVERY_MS).toBe(30 * 60 * 1000)
  })
  it('the version is shown as number · commit · date', () => {
    expect(versionLabel()).toMatch(/^\d+\.\d+\.\d+ · .+ · \d{4}-\d{2}-\d{2}$/)
  })
})

import { describe, expect, it } from 'vitest'
import { asText, buildFeedback, githubLink, mailtoLink } from './feedback'

const ctx = { recipeId: 'beansThoran', recipeName: 'Beans thoran', step: 'Cook', version: '0.2.0 · abc1234 · 2026-11-30', note: 'The timer for the beans was too short' }

describe('feedback message', () => {
  it('says which recipe, step and version', () => {
    const m = buildFeedback(ctx)
    expect(m.subject).toBe('Feedback: Beans thoran (Cook step)')
    expect(m.body).toContain('The timer for the beans was too short')
    expect(m.body).toContain('Recipe: Beans thoran [beansThoran]')
    expect(m.body).toContain('Step: Cook')
    expect(m.body).toContain('App version: 0.2.0 · abc1234 · 2026-11-30')
  })
  it('works without a recipe (from the footer)', () => {
    const m = buildFeedback({ version: '0.2.0 · x · 2026-11-30', note: 'Love it' })
    expect(m.subject).toBe('Feedback: Cooking for Techies')
    expect(m.body).not.toContain('Recipe:')
  })
  it('asks for a note when the box is empty', () => {
    expect(buildFeedback({ ...ctx, note: '  ' }).body).toMatch(/write what was wrong/)
  })
  it('does not include anything about the person', () => {
    const text = asText(buildFeedback(ctx))
    expect(text).not.toMatch(/@|userAgent|Mozilla/)
  })
})

describe('links', () => {
  const m = buildFeedback(ctx)
  it('has no email link while no address is configured (nothing is hard-coded)', () => {
    expect(mailtoLink(m, '')).toBeNull()
    expect(mailtoLink(m, '   ')).toBeNull()
  })
  it('builds a mailto link when an address is given, with everything encoded', () => {
    const link = mailtoLink(m, 'hello@example.com')!
    expect(link.startsWith('mailto:hello@example.com?subject=')).toBe(true)
    expect(link).toContain(encodeURIComponent('Beans thoran'))
    expect(link).not.toContain('\n')
  })
  it('builds a GitHub issue link', () => {
    const link = githubLink(m, 'https://github.com/x/y/issues/new')
    expect(link.startsWith('https://github.com/x/y/issues/new?title=')).toBe(true)
    expect(link).toContain('&body=')
    expect(link).toContain(encodeURIComponent('beansThoran'))
  })
})

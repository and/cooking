import { describe, expect, it } from 'vitest'
import { questionsOptional, startPhase, stepsDoneAtStart } from './lessonStart'

describe('where a lesson opens', () => {
  it('first-timers start at Learn', () => {
    expect(startPhase(undefined, false)).toBe('learn')
    expect(questionsOptional(false)).toBe(false)
    expect(stepsDoneAtStart('learn', false)).toEqual([])
  })
  it('a recipe you have cooked opens on Cook, with Learn and Check shown as done', () => {
    expect(startPhase(undefined, true)).toBe('cook')
    expect(stepsDoneAtStart('cook', true)).toEqual(['learn', 'check'])
  })
  it('the questions become optional after the first cook', () => {
    expect(questionsOptional(true)).toBe(true)
  })
  it('a step in the link (like from a timer) always wins', () => {
    expect(startPhase('cook', false)).toBe('cook')
    expect(startPhase('learn', true)).toBe('learn')
    expect(stepsDoneAtStart('learn', true)).toEqual([])
  })
})

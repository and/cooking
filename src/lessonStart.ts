import type { Phase } from './phases'

/**
 * Which step a lesson opens on. First-timers start at Learn. If you've cooked the recipe before (or
 * marked it "I can already cook this"), it opens on Cook and the questions become optional.
 * A step asked for in the link (for example from a timer) always wins.
 */
export function startPhase(requested: Phase | undefined, alreadyCooked: boolean): Phase {
  if (requested) return requested
  return alreadyCooked ? 'cook' : 'learn'
}

/** Steps shown as already done when the lesson opens on `phase`. */
export function stepsDoneAtStart(phase: Phase, alreadyCooked: boolean): Phase[] {
  return alreadyCooked && phase === 'cook' ? ['learn', 'check'] : []
}

/** The questions are required the first time, optional after that. */
export const questionsOptional = (alreadyCooked: boolean) => alreadyCooked

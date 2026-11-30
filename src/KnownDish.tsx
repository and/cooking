import type { KnownDishProps } from './App'
import type { CookLog } from './progress'

/**
 * "I can already cook this": for people who already know a recipe on the path.
 * Counts the recipe as done and its techniques as learned, without notes from a real cook. Can be undone.
 * Hidden once you've cooked it in the app and saved how it went.
 */
export function KnownToggle({ dishId, logs, knownDishes, toggleKnownDish, small }: KnownDishProps & { dishId: string; logs: CookLog[]; small?: boolean }) {
  if (logs.some((l) => l.dishId === dishId)) return null
  const known = knownDishes.includes(dishId)
  return known ? (
    <span className={`known-tag ${small ? 'small' : ''}`}>
      {small ? 'Marked as known' : '✓ You can already cook this'}{' '}
      <button className="credit-chip" onClick={(e) => { e.stopPropagation(); toggleKnownDish(dishId) }}>undo</button>
    </span>
  ) : (
    <button className={`btn ghost known-btn ${small ? 'small' : ''}`} onClick={(e) => { e.stopPropagation(); toggleKnownDish(dishId) }}
      title="Counts as done and unlocks the next steps. You can still open the lesson any time.">
      I can already cook this
    </button>
  )
}

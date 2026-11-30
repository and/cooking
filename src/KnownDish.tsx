import type { KnownDishProps } from './App'
import type { CookLog } from './progress'

/**
 * "I already know this dish": for people who can already cook something on the path.
 * Counts the dish as done and its techniques as learned, without a cook log. Can be undone.
 * Hidden once the dish has a real cook log.
 */
export function KnownToggle({ dishId, logs, knownDishes, toggleKnownDish, small }: KnownDishProps & { dishId: string; logs: CookLog[]; small?: boolean }) {
  if (logs.some((l) => l.dishId === dishId)) return null
  const known = knownDishes.includes(dishId)
  return known ? (
    <span className={`known-tag ${small ? 'small' : ''}`}>
      {small ? 'Marked as known' : '✓ You already know this'}{' '}
      <button className="credit-chip" onClick={(e) => { e.stopPropagation(); toggleKnownDish(dishId) }}>undo</button>
    </span>
  ) : (
    <button className={`btn ghost known-btn ${small ? 'small' : ''}`} onClick={(e) => { e.stopPropagation(); toggleKnownDish(dishId) }}
      title="Counts as done and unlocks the next steps. You can still open the lesson any time.">
      I already know this dish
    </button>
  )
}

import { useMemo, useState } from 'react'
import type { Nav } from './App'
import { dishById } from './data/dishes'
import type { Dish } from './data/types'
import { suggestedSides, summarizeMeal } from './meal'
import { buildShoppingList, shoppingText } from './shopping'
import { dietAllows, getActivePath, itemDishes } from './progress'
import { formatMinutes } from './time'

/**
 * "Make it a meal": this recipe plus what you'd eat it with. Pick the sides, add or remove recipes,
 * and see the time and nutrition for the whole plate. Per person; multiplied when you cook for more.
 */
export function MealBuilder({ dish, cooked, servings, nav }: { dish: Dish; cooked: Set<string>; servings: number; nav: Nav }) {
  const suggestions = useMemo(() => suggestedSides(dish.id, cooked), [dish.id, cooked])
  const [sides, setSides] = useState<string[]>(suggestions)
  const [adding, setAdding] = useState('')

  const ids = [dish.id, ...sides]
  const m = summarizeMeal(ids)
  const n = m.nutrition
  const onPath = getActivePath().flatMap((s) => s.dishes).flatMap(itemDishes).filter((id) => dietAllows(id) && !ids.includes(id))

  return (
    <details className="meal">
      <summary>Make it a meal</summary>
      <div className="meal-body">
        <p className="kv">Pick what goes on the plate. Nutrition is per person; the time assumes you cook them side by side.</p>
        <ul className="meal-items">
          <li><label><input type="checkbox" checked disabled /> <b>{dish.name}</b></label></li>
          {sides.map((id) => (
            <li key={id}>
              <label><input type="checkbox" checked onChange={() => setSides(sides.filter((x) => x !== id))} /> {dishById[id].name}</label>{' '}
              <button className="credit-chip" onClick={() => nav('cook', id)}>open</button>
            </li>
          ))}
          {suggestions.filter((id) => !sides.includes(id)).map((id) => (
            <li key={id}><label><input type="checkbox" checked={false} onChange={() => setSides([...sides, id])} /> {dishById[id].name} <span className="kv">(suggested)</span></label></li>
          ))}
        </ul>
        <label className="meal-add">
          <span className="kv">Add another recipe: </span>
          <select value={adding} onChange={(e) => { if (e.target.value) setSides([...sides, e.target.value]); setAdding('') }}>
            <option value="">Choose…</option>
            {onPath.map((id) => <option key={id} value={id}>{dishById[id].name}</option>)}
          </select>
        </label>
        <p className="meal-total" aria-live="polite">
          <b>{n.kcal} kcal</b> · <b>{n.protein} g</b> protein · {n.carbs} g carbs · {n.fat} g fat · <b>{n.fiber} g</b> fiber <span className="kv">per person</span>
          {servings > 1 && <><br /><span className="kv">For {servings} people: {n.kcal * servings} kcal and {Math.round(n.protein * servings)} g protein in total.</span></>}
          <br />
          <span className="kv">
            Ready in about {formatMinutes(m.totalMinutes)} · {formatMinutes(m.handsOnMinutes)} of your own time
            {m.planAhead.length ? ` · plan ahead: ${m.planAhead.join('; ')}` : ''}
          </span>
        </p>
        <ShoppingList ids={ids} servings={servings} title={`Shopping list: ${ids.map((id) => dishById[id].name).join(' + ')} (${servings} ${servings === 1 ? 'person' : 'people'})`} />
      </div>
    </details>
  )
}

/** The ingredients for the meal, grouped by where you'd find them. Tick things off as you shop; copy or share the list. */
function ShoppingList({ ids, servings, title }: { ids: string[]; servings: number; title: string }) {
  const [open, setOpen] = useState(false)
  const [got, setGot] = useState<Set<string>>(new Set())
  const [note, setNote] = useState('')
  const groups = useMemo(() => buildShoppingList(ids, servings), [ids, servings])
  const text = shoppingText(title, groups)

  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(''), 2000) }
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); flash('Copied ✓') } catch { flash('Couldn’t copy: select the text instead') }
  }
  const share = async () => {
    // The Web Share API opens the phone's share sheet; where it isn't available, copy instead.
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ title, text }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
    }
    await copy()
  }

  return (
    <div className="shopping">
      <button className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide shopping list' : 'Shopping list'}</button>
      {open && (
        <div className="shopping-list">
          <p className="kv">For {servings} {servings === 1 ? 'person' : 'people'}. Same ingredients are added up. Salt and spices you may already have.</p>
          {groups.map((g) => (
            <section key={g.category}>
              <h4>{g.category}</h4>
              <ul>
                {g.lines.map((l) => {
                  const k = g.category + l
                  return (
                    <li key={k} className={got.has(k) ? 'got' : ''}>
                      <label><input type="checkbox" checked={got.has(k)} onChange={() => { const n = new Set(got); if (n.has(k)) n.delete(k); else n.add(k); setGot(n) }} /> <span>{l}</span></label>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
          <div className="shopping-actions">
            <button className="btn primary" onClick={() => void share()}>Share</button>
            <button className="btn" onClick={() => void copy()}>Copy</button>
            <span role="status" className="kv">{note}</span>
          </div>
        </div>
      )}
    </div>
  )
}

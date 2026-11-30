import { useState } from 'react'
import { equipmentById } from './data/equipment'
import type { Dish } from './data/types'
import { cookSteps } from './engine'
import { recipeText } from './recipeText'
import { reminderFilename, reminderIcs } from './reminder'
import { scaleAmount } from './scale'
import { formatMinutes } from './time'

/** Print the recipe (or save it as a PDF), or share it as text. */
export function RecipeActions({ dish, servings }: { dish: Dish; servings: number }) {
  const [note, setNote] = useState('')
  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(''), 2000) }
  const text = recipeText(dish, servings)

  const share = async () => {
    // The Web Share API opens the phone's share sheet; elsewhere, copy the text.
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ title: dish.name, text }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
    }
    try { await navigator.clipboard.writeText(text); flash('Recipe copied ✓') } catch { flash('Couldn’t copy') }
  }

  return (
    <div className="recipe-actions">
      <button className="credit-chip" onClick={() => window.print()}>Print or save as PDF</button>
      <button className="credit-chip" onClick={() => void share()}>Share recipe</button>
      {dish.time.ahead && <button className="credit-chip" onClick={() => remind(dish)}>Remind me tonight (calendar)</button>}
      <span role="status" className="kv">{note}</span>
    </div>
  )
}

/** Hand the "soak tonight" reminder to the calendar as a downloaded .ics file. */
function remind(dish: Dish) {
  const ics = reminderIcs(dish)
  if (!ics) return
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = reminderFilename(dish)
  a.click()
  URL.revokeObjectURL(url)
}

/** A clean copy of the recipe that only shows when printing: no menus, timers or buttons. */
export function PrintableRecipe({ dish, servings }: { dish: Dish; servings: number }) {
  return (
    <article className="print-only" aria-hidden="true">
      <h1>{dish.name}</h1>
      <p>
        {dish.region} · {formatMinutes(dish.time.total)} ({formatMinutes(dish.time.active)} hands-on) · for {servings} {servings === 1 ? 'person' : 'people'}
        {dish.time.ahead ? ` · Plan ahead: ${dish.time.ahead}` : ''}
      </p>
      <h2>Ingredients</h2>
      <ul>{dish.amounts.map((a) => <li key={a}>{scaleAmount(a, servings)}</li>)}</ul>
      <h2>Cookware</h2>
      <ul>{dish.equipment.map((id) => <li key={id}>{equipmentById[id]?.name ?? id}</li>)}</ul>
      <h2>Steps</h2>
      <ol>
        {cookSteps(dish).map((s, i) => (
          <li key={i}>{s.head && <strong>{s.head}. </strong>}{s.text}{s.note ? <em> ({s.note})</em> : null}</li>
        ))}
      </ol>
      <p className="print-foot">From Cooking for Techies · and.github.io/cooking</p>
    </article>
  )
}

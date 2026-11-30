import { useState } from 'react'
import { dishes } from '../data/dishes'
import { perServing } from '../data/nutrition'
import { equipmentById } from '../data/equipment'
import { isUnreviewed, reviewText } from '../review'
import { formatMinutes } from '../time'

const plain = (s: string) => s.replace(/[{}]/g, '')

/**
 * For the owner, not in the tab bar: open it at #review. One card per recipe with everything to check
 * (amounts, times, portion, timers, cookware, nutrition). To mark a recipe as checked, add
 * `reviewed: { by: 'Name', date: 'YYYY-MM-DD' }` to it in src/data/dishes.ts.
 */
export function ReviewView() {
  const [onlyDraft, setOnlyDraft] = useState(true)
  const [copied, setCopied] = useState('')
  const shown = dishes.filter((d) => !onlyDraft || isUnreviewed(d))

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      setTimeout(() => setCopied(''), 1500)
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <>
      <div className="lede">
        <div>
          <h2>Review checklist</h2>
          <p>
            For checking every recipe before testers rely on it. {dishes.filter(isUnreviewed).length} of {dishes.length} are still drafts. When you’ve
            checked one, add a “reviewed” entry (your name and the date, like 2026-12-01) to it in the file src/data/dishes.ts.
          </p>
        </div>
      </div>
      <p className="review-tools">
        <label><input type="checkbox" checked={onlyDraft} onChange={(e) => setOnlyDraft(e.target.checked)} /> Show only drafts</label>{' '}
        <button className="btn" onClick={() => void copy('all', shown.map(reviewText).join('\n\n=====\n\n'))}>{copied === 'all' ? 'Copied ✓' : `Copy these ${shown.length} as text`}</button>
      </p>
      <div className="review-list">
        {shown.map((d) => {
          const n = perServing(d.id)
          return (
            <article key={d.id} className="card review-card">
              <header>
                <h3>{d.name} <span className="kv">{d.region}</span></h3>
                <button className="btn small" onClick={() => void copy(d.id, reviewText(d))}>{copied === d.id ? 'Copied ✓' : 'Copy as text'}</button>
              </header>
              <p>
                <b>For 2:</b> {formatMinutes(d.time.total)} total · {formatMinutes(d.time.active)} hands-on{d.time.ahead ? ` · plan ahead: ${d.time.ahead}` : ''}
                <br /><b>One person:</b> {d.portion}
              </p>
              <div className="review-cols">
                <div>
                  <b>Amounts</b>
                  <ul>{d.amounts.map((a) => <li key={a}>{plain(a)}</li>)}</ul>
                </div>
                <div>
                  <b>Timers</b>
                  <ul>{d.timers.map((t) => <li key={t.label}>{t.label}: {t.min} min</li>)}</ul>
                  <b>Cookware</b>
                  <ul>{d.equipment.map((id) => <li key={id}>{equipmentById[id]?.name ?? id}</li>)}</ul>
                  {n && (
                    <>
                      <b>Nutrition per person</b>
                      <p className="kv">{n.kcal} kcal · {n.protein} g protein · {n.carbs} g carbs · {n.fat} g fat · {n.fiber} g fiber</p>
                    </>
                  )}
                </div>
              </div>
            </article>
          )
        })}
        {!shown.length && <p className="kv">Every recipe is reviewed. 🎉</p>}
      </div>
    </>
  )
}

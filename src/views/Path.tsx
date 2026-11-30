import { useState } from 'react'
import type { KnownDishProps, Nav } from '../App'
import { perServing } from '../data/nutrition'
import { isFiltering, QUICK_FILTERS, searchRecipes, type Filters } from '../recipeSearch'
import { KnownToggle } from '../KnownDish'
import { dishById, groupById } from '../data/dishes'
import { patternById } from '../data/patterns'
import { progress } from '../engine'
import { Gloss } from '../Gloss'
import { shortTime } from '../time'
import { gate, getActivePath, stageOf, dishStatus, itemDishes, itemDone, stageOpen, stageProgress, type CookLog } from '../progress'

/** "2 of 4 cooked", and what it takes to open the next stage. */
function StageCount({ n, cooked, open }: { n: number; cooked: Set<string>; open: boolean }) {
  const p = stageProgress(n, cooked)
  if (!p.total) return null
  const g = !open ? gate(n, cooked) : null
  return (
    <p className="stage-count">
      <b>{p.done} of {p.total} cooked</b>
      {open && (p.enough ? ' · next stage open' : ` · cook ${p.needed - p.done} more to open the next stage`)}
      {g && ` · cook ${g.more} more from ${g.stageTitle} to open this`}
    </p>
  )
}

const LABEL = { cooked: 'cooked', next: 'up next', open: 'open', locked: '🔒 locked', known: 'already known' }

export function PathView({ logs, cooked, learned, nav, knownDishes, toggleKnownDish }: { logs: CookLog[]; cooked: Set<string>; learned: Set<string>; nav: Nav } & KnownDishProps) {
  const path = getActivePath()
  const [filters, setFilters] = useState<Filters>({ text: '' })
  const finding = isFiltering(filters)
  const onPath = path.flatMap((s) => s.dishes).flatMap(itemDishes).map((id) => dishById[id])
  const results = finding ? searchRecipes(onPath, filters) : []
  return (
    <>
      <div className="lede">
        <div>
          <h2>The path, beginner to confident.</h2>
          <p>
            {path.length} stages. A stage opens once you have cooked about half of the recipes in the stage before it. You can still open a locked
            lesson to read ahead.
          </p>
        </div>
      </div>
      <div className="finder" role="search">
        <input className="search" type="search" value={filters.text} onChange={(e) => { const text = e.target.value; setFilters((f) => ({ ...f, text })) }}
          placeholder="Search recipes: sambar, buttermilk, tofu, coconut…" aria-label="Search recipes" />
        <div className="chips" role="group" aria-label="Quick filters">
          {QUICK_FILTERS.map((q) => (
            <button key={q.id} className={`chip ${q.active(filters) ? 'on' : ''}`} aria-pressed={q.active(filters)} onClick={() => setFilters((f) => q.apply(f))}>{q.label}</button>
          ))}
          {finding && <button className="chip clear" onClick={() => setFilters({ text: '' })}>Clear</button>}
        </div>
        {finding && <p className="kv" aria-live="polite">{results.length} recipe{results.length === 1 ? '' : 's'} on your path{filters.minProtein || filters.minFiber ? ' (nutrition is per person, for the recipe alone)' : ''}</p>}
      </div>
      {finding && (
        <ul className="found">
          {results.map((d) => {
            const n = perServing(d.id)
            return (
              <li key={d.id}>
                <button className="card found-card" onClick={() => nav('cook', d.id)}>
                  <b>{d.name}</b>
                  <span className="kv">{d.region} · {shortTime(d)}{d.time.ahead ? ' (plan ahead)' : ''}</span>
                  {n && <span className="kv">{n.kcal} kcal · {n.protein} g protein · {n.fiber} g fiber</span>}
                  <span className="kv">{cooked.has(d.id) ? '✓ cooked' : stageOf(d.id) ? `Stage ${stageOf(d.id)!.n}: ${stageOf(d.id)!.title}` : ''}</span>
                </button>
              </li>
            )
          })}
          {!results.length && <li className="kv">Nothing matches. Try fewer filters or a simpler word.</li>}
        </ul>
      )}
      <ol className="path" hidden={finding}>
        {path.map((s) => {
          const open = stageOpen(s.n, cooked)
          return (
            <li key={s.n} className={`path-stage ${open ? 'open' : 'locked'}`}>
              <div className="path-head">
                <span className="mono n">STAGE {s.n}</span>
                <h3>{s.title} {!open && <span className="lock" aria-label="locked">🔒</span>}</h3>
                <p><Gloss>{s.idea}</Gloss></p>
                <StageCount n={s.n} cooked={cooked} open={open} />
              </div>
              <div className="path-dishes">
                {s.dishes.map((id) => {
                  // A group (e.g. Rice) shows as one card; it opens the variant you cooked, or the default.
                  const group = groupById[id]
                  const variants = itemDishes(id)
                  const d = dishById[variants.find((v) => cooked.has(v)) ?? variants[0]]
                  const times = logs.filter((l) => variants.includes(l.dishId)).length
                  const st = itemDone(id, cooked) ? (times === 0 && variants.some((v) => knownDishes.includes(v)) ? 'known' : 'cooked') : dishStatus(d, cooked)
                  const pr = progress(d, learned)
                  const g = st === 'locked' ? gate(stageOf(d.id)?.n ?? 0, cooked) : null
                  return (
                    <div key={id} className={`dish-card ${st === 'known' ? 'cooked known' : st}`}>
                    <button className="dish-card-main" onClick={() => nav('cook', d.id)}>
                      <span className="status mono">{st === 'cooked' || st === 'known' ? '✓ ' : ''}{LABEL[st]}{times > 0 ? ` ×${times}` : ''}</span>
                      <b>{group ? group.name : d.name}</b>
                      {group ? (
                        <small>Choose: {variants.map((v) => `${dishById[v].name.replace(/ rice$/i, '')} (${shortTime(dishById[v])})`).join(' · ')}</small>
                      ) : (
                        <small><i>{patternById[d.pattern].name}</i> · {d.region} · {shortTime(d)}</small>
                      )}
                      <small>{pr.missing.length ? `${pr.missing.length} new technique${pr.missing.length === 1 ? '' : 's'}` : 'all techniques known'}</small>
                      {g && <small className="blocked">Cook {g.more} more from {g.stageTitle} first</small>}
                    </button>
                    {times === 0 && (
                      <div className="dish-card-foot">
                        <KnownToggle dishId={d.id} logs={logs} knownDishes={knownDishes} toggleKnownDish={toggleKnownDish} small />
                      </div>
                    )}
                    </div>
                  )
                })}
                {s.dishes.length === 0 && (
                  <button className={`dish-card ${open ? 'open' : 'locked'}`} onClick={() => nav('troubleshooting')}>
                    <span className="status mono">guide</span>
                    <b>Troubleshooting guide</b>
                    <small>Every “what went wrong” in one place.</small>
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </>
  )
}

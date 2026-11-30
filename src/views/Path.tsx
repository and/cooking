import { useState } from 'react'
import type { KnownDishProps, Nav } from '../App'
import { CuisinePicker } from '../CuisinePicker'
import { cuisineById } from '../data/cuisines'
import { KnownToggle } from '../KnownDish'
import { dishById, groupById } from '../data/dishes'
import { patternById } from '../data/patterns'
import { progress } from '../engine'
import { Gloss } from '../Gloss'
import { shortTime } from '../time'
import { getActivePath, blockers, dishStatus, itemDishes, itemDone, stageOpen, type CookLog } from '../progress'

const LABEL = { cooked: 'cooked', next: 'up next', open: 'open', locked: 'locked', known: 'already known' }

export function PathView({ logs, cooked, learned, nav, knownDishes, toggleKnownDish, cuisineIds, setCuisineIds }: { logs: CookLog[]; cooked: Set<string>; learned: Set<string>; nav: Nav; cuisineIds: string[]; setCuisineIds: (ids: string[]) => void } & KnownDishProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(cuisineIds)
  const path = getActivePath()
  return (
    <>
      <div className="lede">
        <div>
          <h2>The path, beginner to confident.</h2>
          <p>
            {path.length} stages. A stage opens once you have cooked every dish in the stage before it. You can still open a locked
            lesson to read ahead.
          </p>
          <p className="your-cuisines">
            Your cuisines: <b>{cuisineIds.map((id) => cuisineById[id]?.name).filter(Boolean).join(', ') || 'none'}</b>{' '}
            <button className="credit-chip" onClick={() => { setDraft(cuisineIds); setEditing(!editing) }}>{editing ? 'close' : 'change'}</button>
          </p>
          {editing && (
            <div className="card cuisine-edit">
              <CuisinePicker value={draft} onChange={setDraft} />
              <button className="btn primary" disabled={!draft.length} onClick={() => { setCuisineIds(draft); setEditing(false) }}>Save</button>
              <span className="kv"> Your cooked dishes and progress are kept.</span>
            </div>
          )}
        </div>
      </div>
      <ol className="path">
        {path.map((s) => {
          const open = stageOpen(s.n, cooked)
          return (
            <li key={s.n} className={`path-stage ${open ? 'open' : 'locked'}`}>
              <div className="path-head">
                <span className="mono n">STAGE {s.n}</span>
                <h3>{s.title} {!open && <span className="lock" aria-label="locked">🔒</span>}</h3>
                <p><Gloss>{s.idea}</Gloss></p>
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
                  const block = st === 'locked' ? blockers(d, cooked) : []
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
                      {block.length > 0 && <small className="blocked">first cook: {block.slice(0, 2).map((b) => b.name).join(', ')}{block.length > 2 ? '…' : ''}</small>}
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
                  <button className={`dish-card ${open ? 'open' : 'locked'}`} onClick={() => nav('fix')}>
                    <span className="status mono">guide</span>
                    <b>Fix it guide</b>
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

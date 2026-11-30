import { useState } from 'react'
import type { Nav } from '../App'
import { shortTime } from '../time'
import { fridgeItems, fridgeMatch, STAPLES } from '../engine'
import { dietAllows } from '../progress'

export function FridgeView({ nav }: { nav: Nav }) {
  const [have, setHave] = useState<Set<string>>(new Set(['cabbage', 'coconut', 'egg', 'carrot']))
  const all = fridgeMatch(have)
  // Leave out dishes your diet excludes (e.g. egg dishes for vegetarians).
  const r = { ...all, ready: all.ready.filter((d) => dietAllows(d.id)), almost: all.almost.filter((a) => dietAllows(a.dish.id)) }
  const toggle = (i: string) => { const n = new Set(have); if (n.has(i)) n.delete(i); else n.add(i); setHave(n) }

  return (
    <>
      <div className="lede">
        <div>
          <h2>Open the fridge. Fill the slots.</h2>
          <p>
            Pro means you don’t need a recipe. Patterns have open slots, so any vegetable that fits a slot becomes a recipe,
            even one nobody wrote down. (Assumed always in stock: {STAPLES.join(', ')}, spices, oil.)
          </p>
        </div>
      </div>
      <div className="fridge-items" role="group" aria-label="What's in your fridge">
        {fridgeItems.map((i) => <button key={i} aria-pressed={have.has(i)} onClick={() => toggle(i)}>{i}</button>)}
      </div>
      {have.size === 0 && (
        <div className="card empty-state">
          <b>Nothing ticked yet.</b> Tick the vegetables, eggs, tofu or dals you have, and this page will show what you can cook now,
          what’s one ingredient away, and new ideas from the same patterns.
        </div>
      )}
      <div className="results" hidden={have.size === 0}>
        <div className="card">
          <h3>Cook now</h3>
          {r.ready.length ? <ul>{r.ready.map((d) => <li key={d.id}><button className="link" onClick={() => nav('cook', d.id)}>{d.name} →</button><small>{d.region} · {shortTime(d)}</small></li>)}</ul> : <p className="empty">Nothing complete yet.</p>}
        </div>
        <div className="card">
          <h3>One item away</h3>
          {r.almost.length ? <ul>{r.almost.map(({ dish, missing }) => <li key={dish.id}><button className="link" onClick={() => nav('cook', dish.id)}>{dish.name} →</button><small>needs {missing.join(', ')}</small></li>)}</ul> : <p className="empty">—</p>}
        </div>
        <div className="card" style={{ background: 'var(--turmeric-soft)' }}>
          <h3>Improvise (new instances)</h3>
          {r.invented.length ? (
            <ul>{r.invented.map(({ pattern, veg }) => <li key={pattern.id + veg}><b>{veg[0].toUpperCase() + veg.slice(1)} {pattern.name.toLowerCase()}</b><small>{pattern.summary}</small></li>)}</ul>
          ) : <p className="empty">Pick a vegetable.</p>}
        </div>
      </div>
    </>
  )
}

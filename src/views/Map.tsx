import { useMemo, useState } from 'react'
import { CreditChip, type GoCredit, type Nav } from '../App'
import { Gloss } from '../Gloss'
import { dishById, dishes } from '../data/dishes'
import { patternById, patterns } from '../data/patterns'
import { techniqueById, techniques } from '../data/techniques'
import { patternTechniques, progress, techniquesFor, usedBy } from '../engine'
import { getActivePath, learningOrder } from '../progress'
import { COL, columnIds, mapEdges, mapLayout, moveInColumn } from '../mapGraph'


type Sel = { kind: 't' | 'p' | 'd'; id: string } | null

const regionClass = (r: string) => (r === 'Kerala' ? 'kerala' : r === 'North India' ? 'north' : 'everyday')

export function MapView({ learned, known, toggle, goCredit, nav }: { learned: Set<string>; known: string[]; toggle: (id: string) => void; goCredit: GoCredit; nav: Nav }) {
  // Start on onion browning if your path teaches it (it shows reuse best), else the first technique.
  const [sel, setSel] = useState<Sel>(() => {
    const order = learningOrder().techniques.map((t) => t.id)
    return { kind: 't', id: order.includes('bhuna') ? 'bhuna' : order[0] }
  })

  const layout = useMemo(() => mapLayout(), [])
  const { pos, bands } = layout
  // Roving tab stop: one stop per column, so Tab doesn't walk through 60 nodes; arrow keys move inside a column.
  const [tabStop, setTabStop] = useState<Record<string, string>>({})
  const ti = (key: string) => ((tabStop[key[0]] ?? columnIds(pos, key[0])[0]) === key ? 0 : -1)
  const onSvgKey = (e: React.KeyboardEvent<SVGSVGElement>) => {
    const key = (e.target as Element).closest('[data-node]')?.getAttribute('data-node')
    if (!key) return
    const next = moveInColumn(columnIds(pos, key[0]), key, e.key)
    if (!next) return
    e.preventDefault()
    setTabStop((s) => ({ ...s, [key[0]]: next }))
    ;(e.currentTarget.querySelector(`[data-node="${next}"]`) as SVGGElement | null)?.focus()
  }
  const onSvgFocus = (e: React.FocusEvent<SVGSVGElement>) => {
    const key = (e.target as Element).closest('[data-node]')?.getAttribute('data-node')
    if (key) setTabStop((s) => (s[key[0]] === key ? s : { ...s, [key[0]]: key }))
  }
  const orderedDishes = layout.dishOrder

  const edges = useMemo(() => mapEdges(pos), [pos])

  // What's connected to the selection
  const hot = useMemo(() => {
    const s = new Set<string>()
    if (!sel) return s
    const key = `${sel.kind}:${sel.id}`
    s.add(key)
    if (sel.kind === 't') {
      usedBy(sel.id).forEach((d) => s.add('d:' + d.id))
      patterns.filter((p) => patternTechniques(p).includes(sel.id)).forEach((p) => s.add('p:' + p.id))
    } else if (sel.kind === 'p') {
      patternTechniques(patternById[sel.id]).forEach((t) => s.add('t:' + t))
      dishes.filter((d) => d.pattern === sel.id).forEach((d) => s.add('d:' + d.id))
    } else {
      const d = dishById[sel.id]
      s.add('p:' + d.pattern)
      techniquesFor(d).forEach((t) => s.add('t:' + t))
    }
    return s
  }, [sel])

  const height = layout.height
  const curve = (a: string, b: string) => {
    const A = pos[a], B = pos[b]
    const x1 = A.x + A.w, y1 = A.y + 14, x2 = B.x, y2 = B.y + 14
    const mx = (x1 + x2) / 2
    return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`
  }
  // Count only recipes on your path (your cuisines and diet).
  const unlockedCount = orderedDishes.filter((d) => progress(d, learned).unlocked).length

  return (
    <>
      <div className="lede">
        <div>
          <h2>Learn a technique once. Watch it unlock recipes.</h2>
          <p>
            Read it top to bottom: each band is a stage, and each column shows what’s new in that stage, in the order you
            learn it. Techniques turn yellow once you cook a recipe that uses them; a recipe turns green when you know every
            technique it needs. Tap <b>Browning onions slowly</b>: one skill feeds Kerala egg roast <i>and</i> North Indian curries.
          </p>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '10px 18px' }}>
          <div className="mono" style={{ fontSize: '2rem', fontWeight: 600 }}>
            {unlockedCount}/{orderedDishes.length}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-2)' }}>recipes unlocked</div>
        </div>
      </div>

      <div className="map-layout">
        <div className="graph-wrap">
          <svg viewBox={`0 0 764 ${height}`} role="group" aria-label="Techniques, patterns and recipes. Use the up and down arrow keys to move within a column, and Enter to select." onKeyDown={onSvgKey} onFocus={onSvgFocus}>
            <text className="col-label" x={COL.t.x} y={26}>Techniques · functions</text>
            <text className="col-label" x={COL.p.x} y={26}>Patterns · classes</text>
            <text className="col-label" x={COL.d.x} y={26}>Recipes · subclasses</text>
            {bands.map((b, i) => (
              <g key={b.n} className="band">
                <rect x={4} y={b.y} width={756} height={b.h} rx={8} className={i % 2 ? 'band-odd' : 'band-even'} />
                <text x={14} y={b.y + 17} className="band-label">STAGE {b.n} · {b.title}</text>
              </g>
            ))}
            {edges.map((e, i) => {
              const isHot = hot.has(e.from) && hot.has(e.to) && (e.from === `${sel?.kind}:${sel?.id}` || e.to === `${sel?.kind}:${sel?.id}` || sel?.kind === 'd')
              return <path key={i} d={curve(e.from, e.to)} className={`edge ${isHot ? 'hot' : sel ? 'dim' : ''}`} />
            })}
            {techniques.filter((t) => pos['t:' + t.id]).map((t) => {
              const p = pos['t:' + t.id]
              const cls = ['node', learned.has(t.id) && 'learned', sel?.kind === 't' && sel.id === t.id && 'sel', sel && !hot.has('t:' + t.id) && 'dim']
              return (
                <g key={t.id} className={cls.filter(Boolean).join(' ')} transform={`translate(${p.x},${p.y})`}
                  onClick={() => setSel({ kind: 't', id: t.id })} tabIndex={ti('t:' + t.id)} data-node={'t:' + t.id}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel({ kind: 't', id: t.id }) } }}
                  role="button" aria-label={`${t.name}${learned.has(t.id) ? ', learned' : ''}`}>
                  <rect width={p.w} height={28} rx={6} />
                  <text x={10} y={18.5}>{learned.has(t.id) ? '✓ ' : ''}{t.name}</text>
                </g>
              )
            })}
            {patterns.filter((pt) => pos['p:' + pt.id]).map((pt) => {
              const p = pos['p:' + pt.id]
              const cls = ['node', sel?.kind === 'p' && sel.id === pt.id && 'sel', sel && !hot.has('p:' + pt.id) && 'dim']
              return (
                <g key={pt.id} className={cls.filter(Boolean).join(' ')} transform={`translate(${p.x},${p.y})`}
                  onClick={() => setSel({ kind: 'p', id: pt.id })} role="button" tabIndex={ti('p:' + pt.id)} data-node={'p:' + pt.id} aria-label={`Pattern ${pt.name}`}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel({ kind: 'p', id: pt.id }) } }}>
                  <rect width={p.w} height={28} rx={14} style={{ strokeDasharray: '4 3' }} />
                  <text x={12} y={18.5} style={{ fontStyle: 'italic' }}>{pt.name}</text>
                </g>
              )
            })}
            {orderedDishes.map((d) => {
              const p = pos['d:' + d.id]
              const pr = progress(d, learned)
              const cls = ['node', pr.unlocked && 'unlocked full', !pr.unlocked && pr.known.length / pr.need.length >= 0.75 && 'unlocked',
                sel?.kind === 'd' && sel.id === d.id && 'sel', sel && !hot.has('d:' + d.id) && 'dim']
              return (
                <g key={d.id} className={cls.filter(Boolean).join(' ')} transform={`translate(${p.x},${p.y})`}
                  onClick={() => setSel({ kind: 'd', id: d.id })} role="button" tabIndex={ti('d:' + d.id)} data-node={'d:' + d.id}
                  aria-label={`${d.name}: ${pr.known.length} of ${pr.need.length} techniques known`}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel({ kind: 'd', id: d.id }) } }}>
                  <rect width={p.w} height={28} rx={6} />
                  <text x={10} y={18.5}>{d.name}</text>
                  <text x={p.w - 10} y={18.5} textAnchor="end" className="meter">{pr.known.length}/{pr.need.length}</text>
                </g>
              )
            })}
          </svg>
        </div>

        <aside className="side">
          <Detail sel={sel} learned={learned} known={known} toggle={toggle} goCredit={goCredit} select={setSel} nav={nav} />
          <div className="legend card" style={{ marginTop: 0 }}>
            <span><i style={{ background: 'var(--turmeric)' }} />learned</span>
            <span><i style={{ background: 'var(--leaf-soft)', borderColor: 'var(--leaf)' }} />almost</span>
            <span><i style={{ background: 'var(--leaf)' }} />unlocked</span>
            <span><i style={{ borderStyle: 'dashed', borderRadius: 8 }} />pattern</span>
          </div>
        </aside>
      </div>

      <h3 style={{ marginTop: 36, fontSize: '1.4rem' }}>The path</h3>
      <div className="stages">
        {getActivePath().map((s) => (
          <div className="stage" key={s.n}>
            <div className="n">STAGE {s.n}</div>
            <h4>{s.title}</h4>
            <p>{s.idea}</p>
          </div>
        ))}
      </div>
    </>
  )
}

function Detail({ sel, learned, known, toggle, goCredit, select, nav }: { sel: Sel; learned: Set<string>; known: string[]; toggle: (id: string) => void; goCredit: GoCredit; select: (s: Sel) => void; nav: Nav }) {
  if (!sel) return <div className="card">Tap any node.</div>
  if (sel.kind === 't') {
    const t = techniqueById[sel.id]
    const users = usedBy(t.id)
    return (
      <div className="card">
        <span className="mono" style={{ color: 'var(--ink-2)', fontSize: '0.75rem' }}>TECHNIQUE · {t.family}</span>
        <h3>{t.name}</h3>
        {t.aka && <div className="aka" style={{ marginTop: -4, marginBottom: 6 }}><Gloss>{t.aka}</Gloss></div>}
        <p style={{ margin: 0 }}><Gloss>{t.why}</Gloss></p>
        <div className="donewhen"><b>Done when</b><Gloss>{t.doneWhen}</Gloss></div>
        <p className="kv" style={{ marginTop: 12 }}>
          Used by <b>{users.length}</b> recipe{users.length === 1 ? '' : 's'}: {users.map((d) => d.name).join(', ') || '—'}
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {learned.has(t.id) && !known.includes(t.id) ? (
            <span style={{ color: 'var(--leaf)', fontWeight: 700 }}>✓ Learned by cooking</span>
          ) : (
            <button className="btn" onClick={() => toggle(t.id)} title="For things you could already cook before using this app">
              {known.includes(t.id) ? 'Undo “I know this”' : 'I already know this'}
            </button>
          )}
          <CreditChip ids={t.credits} go={goCredit} />
        </div>
      </div>
    )
  }
  if (sel.kind === 'p') {
    const p = patternById[sel.id]
    return (
      <div className="card">
        <span className="mono" style={{ color: 'var(--ink-2)', fontSize: '0.75rem' }}>PATTERN · class</span>
        <h3>{p.name}</h3>
        <p style={{ margin: 0 }}><Gloss>{p.summary}</Gloss></p>
        <ul>{p.rules.map((r) => <li key={r}>{r}</li>)}</ul>
        <p className="kv">Instances: {dishes.filter((d) => d.pattern === p.id).map((d) => d.name).join(', ')}</p>
        <CreditChip ids={p.credits} go={goCredit} />
      </div>
    )
  }
  const d = dishById[sel.id]
  const pr = progress(d, learned)
  return (
    <div className="card">
      <span className={`pill ${regionClass(d.region)}`}>{d.region}</span> {d.draft && <span className="draft">draft</span>}
      <h3 style={{ marginTop: 10 }}>{d.name}</h3>
      <p className="kv" style={{ margin: 0 }}>
        <i>{patternById[d.pattern].name}</i> with {Object.values(d.fills).join(', ')}
      </p>
      <p style={{ marginBottom: 4 }}>
        You know <b>{pr.known.length} of {pr.need.length}</b> techniques.
      </p>
      {pr.missing.length > 0 ? (
        <>
          <span className="kv">Still to learn:</span>
          <ul>
            {pr.missing.map((m) => (
              <li key={m}>
                <button className="credit-chip" style={{ fontSize: '0.95rem', fontFamily: 'var(--body)' }} onClick={() => select({ kind: 't', id: m })}>
                  {techniqueById[m].name}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p style={{ color: 'var(--leaf)', fontWeight: 700 }}>You know every technique here.</p>
      )}
      <button className="btn primary" onClick={() => nav('cook', d.id)}>Open lesson →</button>
    </div>
  )
}

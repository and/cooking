import { useState, type ReactNode } from 'react'
import { CreditChip, type GoCredit, type Nav } from '../App'
import { dishById, dishes } from '../data/dishes'
import { patternById } from '../data/patterns'
import { techniqueById } from '../data/techniques'
import type { Dish } from '../data/types'
import { resolve, type ResolvedStep } from '../engine'

const KIND_LABEL: Record<ResolvedStep['kind'], string> = { inherited: 'inherited', swapped: 'swapped in', slot: 'slot', prep: 'prep' }

export function ClassesView({ goCredit, nav }: { goCredit: GoCredit; nav: Nav }) {
  const initial = location.hash.split(':')[1]
  const [id, setId] = useState(initial && dishById[initial] ? initial : 'eggRoast')
  const [code, setCode] = useState(false)
  const dish = dishById[id]
  const pattern = patternById[dish.pattern]
  const steps = resolve(dish)
  const siblings = dishes.filter((d) => d.pattern === dish.pattern && d.id !== dish.id)

  return (
    <>
      <div className="lede">
        <div>
          <h2>Every recipe is a subclass of a pattern.</h2>
          <p>
            Pick a dish. Plain blocks are inherited from its pattern, green blocks are slots it fills, yellow blocks are
            techniques swapped in, and red notes are overrides. Try <b>egg roast</b>: a North Indian masala-curry pattern
            with Kerala tempering swapped in. That is composition, not a family tree.{' '}
            <CreditChip ids={['gof']} go={goCredit} />
          </p>
        </div>
      </div>

      <div className="dish-picker" role="group" aria-label="Choose a dish">
        {dishes.map((d) => (
          <button key={d.id} aria-pressed={d.id === id} onClick={() => setId(d.id)}>{d.name}</button>
        ))}
      </div>

      <div className="class-layout">
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
            <h3 style={{ fontSize: '1.5rem' }}>
              {dish.name} <span style={{ color: 'var(--ink-2)', fontSize: '1rem' }}>extends <i>{pattern.name}</i></span>
            </h3>
            <span style={{ display: 'flex', gap: 8 }}>
              <button className="btn ghost" onClick={() => setCode(!code)} aria-pressed={code}>{code ? 'Show blocks' : '</> Show code'}</button>
              <button className="btn primary" onClick={() => nav('cook', dish.id)}>Cook it →</button>
            </span>
          </div>
          {code ? <CodeView dish={dish} /> : (
            <ol className="pipeline" key={id}>
              {steps.map((s, i) => (
                <li key={i} className={s.kind} style={{ animationDelay: `${i * 40}ms` }}>
                  <span className="kind">{KIND_LABEL[s.kind]}{s.kind === 'swapped' ? ` ← ${techniqueById[s.replaced].name}` : ''}</span>
                  {s.kind === 'slot' ? (
                    <><b>{s.fill}</b> <span style={{ color: 'var(--ink-2)' }}>→ fills “{s.label}”</span></>
                  ) : (
                    <b>{techniqueById[s.technique].name}</b>
                  )}
                  {s.kind !== 'slot' && s.note && <span className="note">{s.note}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
        <div>
          <div className="card">
            <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-2)' }}>THE PATTERN</span>
            <h3 style={{ fontSize: '1.3rem', margin: '4px 0 6px' }}>{pattern.name}</h3>
            <p style={{ margin: 0 }}>{pattern.summary}</p>
            <ul style={{ margin: '10px 0' }}>{pattern.rules.map((r) => <li key={r}>{r}</li>)}</ul>
            {siblings.length > 0 && (
              <p className="why">
                <b>Other subclasses of {pattern.name}:</b>{' '}
                {siblings.map((s, i) => (
                  <span key={s.id}>{i > 0 && ', '}<button className="credit-chip" style={{ fontSize: '0.95rem', fontFamily: 'var(--body)' }} onClick={() => setId(s.id)}>{s.name}</button></span>
                ))}
              </p>
            )}
            <CreditChip ids={pattern.credits} go={goCredit} />
          </div>
          <div className="card" style={{ marginTop: 14, background: 'var(--paper-2)' }}>
            <b>Why this matters for learning.</b> Once you have cooked one {pattern.name.toLowerCase()}, the next one is a
            small diff, not a new recipe. The app can say “you already know {steps.filter((s) => s.kind === 'inherited').length} of
            these {steps.length} steps.”
          </div>
        </div>
      </div>
    </>
  )
}

function CodeView({ dish }: { dish: Dish }) {
  const p = patternById[dish.pattern]
  const K = (s: string) => <span className="k">{s}</span>
  const S = (s: string) => <span className="s">'{s}'</span>
  const C = (s: string) => <span className="c">// {s}</span>
  const lines: ReactNode[] = []
  const pascal = (s: string) => s.replace(/[^A-Za-z ]/g, '').split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join('')
  const base = pascal(p.name)
  const sub = pascal(dish.name)
  lines.push(<>{C(`pattern = class with open slots: ${p.summary}`)}</>)
  lines.push(<>{K('abstract class')} {base} {K('extends')} Pattern {'{'}</>)
  lines.push(<>  pipeline = [{p.pipeline.map((s, i) => <span key={i}>{i > 0 && ', '}{'technique' in s ? s.technique : <span className="n">slot({S(s.slot)})</span>}</span>)}]</>)
  lines.push(<>{'}'}</>)
  lines.push(<> </>)
  lines.push(<>{C('recipe = subclass: fills the slots, swaps or overrides steps')}</>)
  lines.push(<>{K('class')} {sub} {K('extends')} {base} {'{'}</>)
  for (const [k, v] of Object.entries(dish.fills)) lines.push(<>  {k} = {S(v)}</>)
  if (dish.prep?.length) lines.push(<>  prep = [{dish.prep.map((x) => S(x)).reduce<ReactNode[]>((a, b, i) => (i ? [...a, ', ', b] : [b]), [])}]</>)
  for (const [k, v] of Object.entries(dish.swaps ?? {})) lines.push(<>  {C(`swap: ${k} → ${v}`)}{'\n'}  {k} = {v}</>)
  for (const [k, v] of Object.entries(dish.overrides ?? {})) lines.push(<>  {C('override')}{'\n'}  {k} = {S(v)}</>)
  lines.push(<>{'}'}</>)
  lines.push(<> </>)
  lines.push(<>{C('the dish you make each time = a new instance, with your notes on how it went')}</>)
  lines.push(<>{K('const')} tuesday = {K('new')} {sub}({'{'} servings: <span className="n">2</span> {'}'})</>)
  lines.push(<>tuesday.score = {'{'} taste: <span className="n">4</span>, texture: <span className="n">3</span> {'}'}</>)
  lines.push(<>tuesday.fixNext = {S('…')}</>)
  return <pre className="code">{lines.map((l, i) => <div key={i}>{l}</div>)}</pre>
}

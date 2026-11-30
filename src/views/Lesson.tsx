import { useState } from 'react'
import { CreditChip, type GoCredit, type KnownDishProps, type Nav } from '../App'
import { KnownToggle } from '../KnownDish'
import { dishById, groupById } from '../data/dishes'
import { equipmentById } from '../data/equipment'
import { MEASURES_NOTE } from '../data/measures'
import { patternById } from '../data/patterns'
import { techniqueById } from '../data/techniques'
import type { Dish } from '../data/types'
import { cookSteps, stepsFor, techniquesFor } from '../engine'
import { FeedbackLink } from '../FeedbackLink'
import { MealBuilder } from '../MealBuilder'
import { PhotoFigure } from '../PhotoFigure'
import { PrintableRecipe, RecipeActions } from '../RecipeActions'
import { MeasureVisual } from '../Measure'
import { perServing } from '../data/nutrition'
import { scaleAmount } from '../scale'
import { questionsOptional, startPhase as pickStart, stepsDoneAtStart } from '../lessonStart'
import { PHASES, type Phase } from '../phases'
import { useStored } from '../store'
import { useTimers } from '../timersContext'
import { formatClock, remaining, status, timerId } from '../timers'
import { Gloss } from '../Gloss'
import { formatMinutes, longTime, shortTime } from '../time'
import { dietAllows, itemDishes, itemDone, itemName, blockers, cookedSet, dishStatus, lastLog, learnedSet, lessonQuestions, stageOf, upNext, type CookLog } from '../progress'


const regionClass = (r: string) => (r === 'Kerala' ? 'kerala' : r === 'North India' ? 'north' : 'everyday')

interface Props extends KnownDishProps {
  dish: Dish
  logs: CookLog[]
  learned: Set<string>
  cooked: Set<string>
  goCredit: GoCredit
  nav: Nav
  onSave: (l: CookLog) => void
  visual: boolean
  setVisual: (v: boolean) => void
  /** Open on this step instead of Learn (e.g. from a timer). */
  startPhase?: Phase
}

export function LessonView({ dish, logs, learned, cooked, goCredit, nav, onSave, visual, setVisual, knownDishes, toggleKnownDish, startPhase }: Props) {
  // Freeze what you knew when the lesson started, so the lesson doesn't reshuffle after you save.
  const [knewBefore] = useState(() => new Set(learned))
  // How many people you're cooking for. Remembered across lessons; starts at 1. Drives amounts and nutrition totals.
  const [servings, setServings] = useStored<number>('servings', 1)
  // Cooked it before (or marked it known)? Open on Cook, with the questions optional.
  const [seen] = useState(() => cooked.has(dish.id))
  const [phase, setPhase] = useState<Phase>(() => pickStart(startPhase, seen))
  const [done, setDone] = useState<Set<Phase>>(() => new Set(stepsDoneAtStart(pickStart(startPhase, seen), seen)))
  const last = lastLog(logs, dish.id)
  const status = dishStatus(dish, cooked)
  const stage = stageOf(dish.id)

  const next = (from: Phase, to: Phase) => {
    setDone(new Set([...done, from]))
    setPhase(to)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <div className="lede">
        <div>
          <span className={`pill ${regionClass(dish.region)}`}>{dish.region}{stage ? ` · stage ${stage.n}` : ' · not on your path'}</span>{' '}
          {dish.reviewed ? (
            <span className="reviewed" title={dish.reviewed.notes}>✓ Reviewed by {dish.reviewed.by} · {dish.reviewed.date}</span>
          ) : (
            dish.draft && <span className="draft">Draft: not yet checked by a cook</span>
          )}
          <h2 style={{ marginTop: 10 }}>{dish.name}{dish.localName && <span className="local-name" lang={dish.localName.lang}> · {dish.localName.text}</span>}</h2>
          <p>
            <i>{patternById[dish.pattern].name}</i> pattern, filled with {Object.values(dish.fills).join(', ')}.{' '}
            <button className="credit-chip" onClick={() => nav('recipes', dish.id)}>see it as a class</button>
          </p>
          <div className="lesson-known"><KnownToggle dishId={dish.id} logs={logs} knownDishes={knownDishes} toggleKnownDish={toggleKnownDish} /></div>
          <FeedbackLink dish={dish} phase={phase} />
          <RecipeActions dish={dish} servings={servings} />
          <PhotoFigure photo={dish.photo} />
          <NutritionLine dish={dish} servings={servings} goCredit={goCredit} />
          <p className="dish-time">
            <span>{longTime(dish)}</span>
            {dish.time.ahead && <span className="ahead">Plan ahead: {dish.time.ahead}</span>}
          </p>
          <ServeWith dish={dish} cooked={cooked} nav={nav} />
          <MealBuilder key={dish.id} dish={dish} cooked={cooked} servings={servings} nav={nav} />
          <VariantPicker dish={dish} cooked={cooked} nav={nav} />
        </div>
        <button className="btn ghost" onClick={() => nav('path')}>← Path</button>
      </div>

      {status === 'locked' && (
        <div className="lasttime" role="note" style={{ borderColor: 'var(--ink-2)', background: 'var(--paper-2)' }}>
          <b>Reading ahead.</b> This lesson builds on recipes you haven’t cooked yet:{' '}
          {blockers(dish, cooked).slice(0, 3).map((b) => b.name).join(', ')}. Go ahead if you like.
        </div>
      )}
      {last && (
        <div className="lasttime" role="note">
          <b>Last time ({new Date(last.date).toLocaleDateString()}):</b> {last.fixNext || 'no note'} · taste {last.taste}/5
        </div>
      )}

      <PrintableRecipe dish={dish} servings={servings} />

      <div className="lesson-steps">
        {PHASES.map((p, i) => (
          <button key={p.id} aria-current={phase === p.id ? 'step' : undefined} className={done.has(p.id) ? 'done' : ''} onClick={() => setPhase(p.id)}>
            {i + 1}. {p.label}
            <small>{p.hint}</small>
          </button>
        ))}
      </div>

      {phase === 'learn' && <Learn dish={dish} servings={servings} setServings={setServings} knew={knewBefore} visual={visual} setVisual={setVisual} goCredit={goCredit} onNext={() => next('learn', 'check')} />}
      {phase === 'check' && <Check dish={dish} knew={knewBefore} optional={questionsOptional(seen)} onNext={() => next('check', 'cook')} />}
      {phase === 'cook' && <Cook dish={dish} onNext={() => next('cook', 'log')} />}
      {phase === 'log' && (
        <LogForm dish={dish} logs={logs} knew={knewBefore} nav={nav} goCredit={goCredit}
          onSave={(l) => { onSave(l); setDone(new Set([...done, 'log'])) }} />
      )}
    </>
  )
}

function Learn({ dish, servings, setServings, knew, onNext, goCredit, visual, setVisual }: { dish: Dish; servings: number; setServings: (n: number | ((prev: number) => number)) => void; knew: Set<string>; onNext: () => void; goCredit: GoCredit; visual: boolean; setVisual: (v: boolean) => void }) {
  const ids = techniquesFor(dish)
  const fresh = ids.filter((t) => !knew.has(t))
  const old = ids.filter((t) => knew.has(t))
  const card = (id: string) => {
    const t = techniqueById[id]
    const note = dish.overrides?.[id]
    return (
      <div className="card" key={id}>
        <h3>{t.name}</h3>
        {t.aka && <div className="aka"><Gloss>{t.aka}</Gloss></div>}
        <p style={{ margin: '6px 0 0' }}><Gloss>{t.why}</Gloss></p>
        <ol className="mini-steps">{stepsFor(dish, id).map((s) => <li key={s}><Gloss>{s}</Gloss></li>)}</ol>
        {note && <p className="for-dish">For {dish.name.toLowerCase()}: <Gloss>{note}</Gloss></p>}
        <div className="donewhen"><b>Done when</b><Gloss>{t.doneWhen}</Gloss></div>
        <PhotoFigure photo={t.photos?.done} caption="What done looks like" />
        <div style={{ marginTop: 8 }}><CreditChip ids={t.credits} go={goCredit} /></div>
      </div>
    )
  }
  return (
    <>
      <div className="lesson-layout">
        <aside className="card ingredients">
          <h3>You’ll need</h3>
          <div className="servings" role="group" aria-label="Number of people">
            <span>for</span>
            <button className="step-btn" onClick={() => setServings((n) => Math.max(1, n - 1))} disabled={servings <= 1} aria-label="Fewer people">−</button>
            <b aria-live="polite">{servings}</b>
            <button className="step-btn" onClick={() => setServings((n) => Math.min(12, n + 1))} disabled={servings >= 12} aria-label="More people">+</button>
            <span>{servings === 1 ? 'person' : 'people'}</span>
          </div>
          <label className="switch">
            <input type="checkbox" checked={visual} onChange={(e) => setVisual(e.target.checked)} />
            <span>Pictures of cups and spoons</span>
          </label>
          <p className="measures-note"><Gloss>{MEASURES_NOTE}</Gloss></p>
          <ul className={visual ? 'with-pictures' : ''}>
            {dish.amounts.map((a) => {
              const line = scaleAmount(a, servings)
              return <li key={a}><span><Gloss>{line}</Gloss></span>{visual && <MeasureVisual line={line} />}</li>
            })}
          </ul>
          <h4 className="equip-head">Cookware</h4>
          <ul className="equipment">
            {dish.equipment.map((id) => {
              const e = equipmentById[id]
              return (
                <li key={id}>
                  <details>
                    <summary><Gloss>{e.name}</Gloss></summary>
                    <p><b>Why:</b> <Gloss>{e.why}</Gloss></p>
                    <p><b>Don’t have one?</b> <Gloss>{e.without}</Gloss></p>
                    {dish.equipmentNotes?.[id] && <p><b>For {dish.name.toLowerCase()}:</b> <Gloss>{dish.equipmentNotes[id]}</Gloss></p>}
                  </details>
                </li>
              )
            })}
          </ul>
        </aside>
        <div>
          {fresh.length > 0 && (
            <>
              <h3 className="section-title" style={{ marginTop: 0 }}>New for you ({fresh.length})</h3>
              <div className="learn-grid">{fresh.map(card)}</div>
            </>
          )}
          {old.length > 0 && (
            <details className="known-techniques" open={fresh.length === 0}>
              <summary>You already know {old.length} of these techniques: {old.map((t) => techniqueById[t].name).join(', ')}</summary>
              <div className="learn-grid" style={{ marginTop: 12 }}>{old.map(card)}</div>
            </details>
          )}
        </div>
      </div>
      <div style={{ marginTop: 20 }}><button className="btn primary big" onClick={onNext}>I’ve read it → Check</button></div>
    </>
  )
}

function Check({ dish, knew, optional, onNext }: { dish: Dish; knew: Set<string>; optional: boolean; onNext: () => void }) {
  const [qs] = useState(() => lessonQuestions(dish, knew))
  const [picked, setPicked] = useState<(number | null)[]>(qs.map(() => null))
  const allRight = picked.every((p, i) => p === qs[i].question.right)
  return (
    <div className="quiz card" style={{ maxWidth: 720 }}>
      <p className="kv" style={{ marginTop: 0 }}>Only on what this lesson just taught. Pick again if you miss; the answer is explained either way.</p>
      {qs.map(({ technique, question: q }, qi) => (
        <div key={qi}>
          <span className="mono kicker">{techniqueById[technique].name}</span>
          <h3 style={{ fontSize: '1.2rem', margin: '2px 0 0' }}><Gloss>{q.q}</Gloss></h3>
          {q.options.map((o, oi) => {
            const chosen = picked[qi] === oi
            const cls = chosen ? (oi === q.right ? 'right' : 'wrong') : ''
            return (
              <button key={oi} className={`opt ${cls}`} onClick={() => setPicked(picked.map((p, i) => (i === qi ? oi : p)))}>{o}</button>
            )
          })}
          {picked[qi] !== null && <p className="explain">{picked[qi] === q.right ? '✓ ' : '✗ '}<Gloss>{q.explain}</Gloss></p>}
        </div>
      ))}
      <button className="btn primary big" disabled={!allRight} onClick={onNext}>Go cook →</button>
      {optional && <button className="btn ghost" onClick={onNext}>Skip questions</button>}
    </div>
  )
}

function Cook({ dish, onNext }: { dish: Dish; onNext: () => void }) {
  const steps = cookSteps(dish)
  const [checked, setChecked] = useState<Set<number>>(new Set())
  return (
    <div className="cook-layout">
      <div>
      <div className="get-out">
        <b>Get these out first:</b>
        <ul>{dish.equipment.map((id) => <li key={id}><Gloss>{equipmentById[id].name}</Gloss></li>)}</ul>
      </div>
      <ol className="cook-list">
        {steps.map((s, i) => (
          <li key={i} className={checked.has(i) ? 'checked' : ''}>
            <input type="checkbox" id={`st${i}`} checked={checked.has(i)}
              onChange={() => { const n = new Set(checked); if (n.has(i)) n.delete(i); else n.add(i); setChecked(n) }} />
            <label htmlFor={`st${i}`}>
              {s.head && <em className="step-head">{s.head}</em>}
              <span><Gloss>{s.text}</Gloss></span>
              {s.note && <small><Gloss>{s.note}</Gloss></small>}
            </label>
          </li>
        ))}
      </ol>
      </div>
      <div>
        <TimerCard dish={dish} />
        <p className="kv">{checked.size}/{steps.length} steps done</p>
        <button className="btn primary big" style={{ width: '100%' }} onClick={onNext}>Cooked it → How did it go?</button>
        <FeedbackLink dish={dish} phase="cook" label="Something unclear in these steps?" />
      </div>
    </div>
  )
}

/** This recipe's timers. They live in the shared provider, so they keep running if you leave this step. */
function TimerCard({ dish }: { dish: Dish }) {
  const { timers, now, start, pause, remove } = useTimers()
  const rows = [...dish.timers, { label: '1 minute', min: 1 }]
  return (
    <div className="card timer">
      <div className="kicker">TIMERS</div>
      <ul className="timer-list">
        {rows.map((p) => {
          const spec = { dishId: dish.id, dishName: dish.name, label: p.label, seconds: p.min * 60 }
          const t = timers.find((x) => x.id === timerId(dish.id, p.label))
          const st = t ? status(t, now) : null
          return (
            <li key={p.label} className={st ?? 'idle'}>
              <span className="timer-label">{p.label}</span>
              <span className={`timer-time ${st === 'done' ? 'ring' : ''}`} aria-live="off">
                {t ? (st === 'done' ? 'Done!' : formatClock(remaining(t, now))) : formatClock(p.min * 60)}
              </span>
              {st === 'running' ? (
                <button className="btn small" onClick={() => pause(t!.id)}>Pause</button>
              ) : (
                <button className="btn small primary" onClick={() => start(spec)}>{st === 'paused' ? 'Resume' : st === 'done' ? 'Again' : 'Start'}</button>
              )}
              {t && <button className="timer-x" onClick={() => remove(t.id)} aria-label={`Reset ${p.label}`}>✕</button>}
            </li>
          )
        })}
      </ul>
      <p style={{ fontSize: '0.8rem', color: 'var(--ink-2)', margin: '10px 0 0' }}>
        Timers keep running if you leave this step, and beep when done. Screen stays on while one runs.
      </p>
    </div>
  )
}

function LogForm({ dish, logs, knew, nav, goCredit, onSave }: { dish: Dish; logs: CookLog[]; knew: Set<string>; nav: Nav; goCredit: GoCredit; onSave: (l: CookLog) => void }) {
  const [v, setV] = useState({ taste: 3, texture: 3, signs: 3, fixNext: '' })
  const [saved, setSaved] = useState<CookLog | null>(null)
  const mine = logs.filter((l) => l.dishId === dish.id)
  const row = (k: 'taste' | 'texture' | 'signs', label: string) => (
    <label className="slider">
      <span>{label}</span>
      <input type="range" min={1} max={5} value={v[k]} onChange={(e) => setV({ ...v, [k]: +e.target.value })} />
      <b className="mono">{v[k]}</b>
    </label>
  )

  if (saved) {
    const after = [...logs, saved]
    const nowLearned = learnedSet(after, [...knew])
    const gained = techniquesFor(dish).filter((t) => !knew.has(t) && nowLearned.has(t))
    const nextDish = upNext(cookedSet(after))
    return (
      <div className="card done-card" style={{ maxWidth: 720 }}>
        <span className="mono kicker">SAVED</span>
        <h3>Nice. {dish.name} cooked.</h3>
        {gained.length > 0 && <p>Learned: <b>{gained.map((t) => techniqueById[t].name).join(', ')}</b>.</p>}
        {saved.fixNext && <p>Next time you open this lesson, it will remind you: “{saved.fixNext}”.</p>}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {nextDish && nextDish.id !== dish.id && <button className="btn primary big" onClick={() => nav('cook', nextDish.id)}>Next: {nextDish.name} →</button>}
          <button className="btn" onClick={() => nav('today')}>Back to Today</button>
        </div>
        <FeedbackLink dish={dish} phase="log" label="Tell us what was confusing" />
      </div>
    )
  }

  return (
    <div className="card" style={{ maxWidth: 720 }}>
      <h3 style={{ fontSize: '1.3rem' }}>How did it go?</h3>
      <p className="kv" style={{ marginTop: 4 }}>
        Score it, then pick <b>one</b> thing to change next time. <CreditChip ids={['currymap', 'ericsson']} go={goCredit} />
      </p>
      {row('taste', 'Taste')}
      {row('texture', 'Texture')}
      {row('signs', 'Hit the “done” signs?')}
      <label htmlFor="fix" style={{ display: 'block', margin: '14px 0 6px', fontWeight: 700 }}>One thing to fix next time</label>
      <textarea id="fix" placeholder="e.g. salt went in too early, it got watery" value={v.fixNext} onChange={(e) => setV({ ...v, fixNext: e.target.value })} />
      <p className="kv">Not sure what went wrong? The <button className="credit-chip" onClick={() => nav('troubleshooting')}>Troubleshooting guide</button> lists symptoms and causes.</p>
      <button className="btn primary big" onClick={() => {
        const l = { ...v, dishId: dish.id, date: new Date().toISOString() }
        onSave(l)
        setSaved(l)
      }}>Save</button>
      {mine.length > 0 && (
        <div className="history">
          <b>Dishes you’ve made from this recipe</b>
          <ul>{[...mine].reverse().map((l, i) => <li key={i}>{new Date(l.date).toLocaleDateString()}: taste {l.taste}, texture {l.texture}. {l.fixNext}</li>)}</ul>
        </div>
      )}
    </div>
  )
}

/** Turn a dish into a meal: what to eat it with. */
export function ServeWith({ dish, cooked, nav }: { dish: Dish; cooked: Set<string>; nav: Nav }) {
  if (!dish.serveWith?.length) return null
  return (
    <p className="serve-with">
      <span>Serve with</span>
      {dish.serveWith.filter((id) => itemDishes(id).some((v) => dietAllows(v))).map((id) => {
        // An entry can be a group ("rice"): open the variant you've cooked, or the default.
        const variants = itemDishes(id)
        const target = variants.find((v) => cooked.has(v)) ?? variants[0]
        const done = itemDone(id, cooked)
        return (
          <button key={id} className={`serve-chip ${done ? 'cooked' : ''}`} onClick={() => nav('cook', target)} title={done ? 'You have cooked this' : 'Not cooked yet: opens its lesson'}>
            {done ? '✓ ' : ''}{itemName(id)}
          </button>
        )
      })}
    </p>
  )
}

/** For dishes with variants (rice): switch between them. */
function VariantPicker({ dish, cooked, nav }: { dish: Dish; cooked: Set<string>; nav: Nav }) {
  const group = dish.group ? groupById[dish.group] : undefined
  if (!group) return null
  return (
    <div className="variants">
      <p className="kv" style={{ margin: '0 0 8px' }}><Gloss>{group.blurb}</Gloss></p>
      <div className="variant-row" role="radiogroup" aria-label={`Choose ${group.name.toLowerCase()}`}>
        {group.variants.map((v) => {
          const d = dishById[v]
          return (
            <button key={v} role="radio" aria-checked={v === dish.id} className={`variant ${v === dish.id ? 'on' : ''}`} onClick={() => v !== dish.id && nav('cook', v, { keepScroll: true })}>
              <b>{d.name}</b>
              <span className="variant-time">{shortTime(d)}</span>
              <small>{d.time.active < d.time.total ? `${formatMinutes(d.time.active)} hands-on · ` : ''}{d.region}{cooked.has(v) ? ' · ✓ cooked' : ''}</small>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Approximate nutrition per serving, worked out from the ingredients. */
function NutritionLine({ dish, servings, goCredit }: { dish: Dish; servings: number; goCredit: GoCredit }) {
  const n = perServing(dish.id)
  if (!n) return null
  return (
    <details className="nutrition">
      <summary>
        <span className="kv">Per person · {dish.portion}:</span>{' '}
        <span className="n-kcal">{n.kcal} kcal</span> · <b>{n.protein} g</b> protein · {n.carbs} g carbs · {n.fat} g fat · <b>{n.fiber} g</b> fiber
        {servings > 1 && <span className="kv"> · cooking for {servings}: {n.kcal * servings} kcal, {n.protein * servings} g protein in total</span>}
      </summary>
      <p>
        Also iron {n.iron} mg and calcium {n.calcium} mg per person. Approximate: worked out from typical values for the
        ingredients (spices and salt left out), for this recipe alone, so add the rice or chapati you serve it with. Real
        values vary with brands and how much you serve.{' '}
        <CreditChip ids={['usda', 'ifct']} go={goCredit} />
      </p>
    </details>
  )
}

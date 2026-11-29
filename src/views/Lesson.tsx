import { useEffect, useRef, useState } from 'react'
import { CreditChip, type GoCredit } from '../App'
import { dishById } from '../data/dishes'
import { techniqueById } from '../data/techniques'
import { resolve, techniquesFor } from '../engine'
import { useStored } from '../store'

const DISH = dishById.cabbageThoran

const QUESTIONS = [
  {
    q: 'When does the salt go into a thoran?',
    options: ['With the oil, at the very start', 'Right after the cabbage, then lid on', 'Late, with the lid off'],
    right: 2,
    explain: 'Salt pulls water out of vegetables. Early salt with a lid on steams the cabbage and makes it watery.',
  },
  {
    q: 'The mustard seeds are in the hot oil. When do the curry leaves go in?',
    options: ['Straight away, together', 'After the mustard has popped', 'At the end, with the coconut'],
    right: 1,
    explain: 'The popping tells you the oil is hot and the mustard is cooked. Leaves go in after, for a few seconds.',
  },
]

type Log = { date: string; taste: number; texture: number; signs: number; fixNext: string }
const PHASES = [
  { id: 'learn', label: 'Learn', hint: 'why + how' },
  { id: 'check', label: 'Check', hint: '2 questions' },
  { id: 'cook', label: 'Cook', hint: 'steps + timer' },
  { id: 'log', label: 'Log', hint: 'score, fix one thing' },
] as const
type Phase = (typeof PHASES)[number]['id']

export function LessonView({ goCredit, onLearned }: { goCredit: GoCredit; onLearned: (ids: string[]) => void }) {
  const [phase, setPhase] = useState<Phase>('learn')
  const [done, setDone] = useState<Set<Phase>>(new Set())
  const [logs, setLogs] = useStored<Log[]>('logs:' + DISH.id, [])
  const last = logs[logs.length - 1]

  const next = (from: Phase, to: Phase) => {
    setDone(new Set([...done, from]))
    setPhase(to)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <div className="lede">
        <div>
          <span className="pill kerala">Kerala · stage 2</span> <span className="draft">draft content</span>
          <h2 style={{ marginTop: 10 }}>Lesson: {DISH.name}</h2>
          <p>
            Teach first, then check, then cook for real, then log one thing to fix. Never a quiz on something you have
            not been taught. <CreditChip ids={['reviewers', 'currymap', 'ericsson']} go={goCredit} />
          </p>
        </div>
      </div>

      {last && (
        <div className="lasttime" role="note">
          <b>Last time ({new Date(last.date).toLocaleDateString()}):</b> {last.fixNext || 'no note'} · taste {last.taste}/5
        </div>
      )}

      <div className="lesson-steps">
        {PHASES.map((p, i) => (
          <button key={p.id} aria-current={phase === p.id ? 'step' : undefined} className={done.has(p.id) ? 'done' : ''} onClick={() => setPhase(p.id)}>
            {i + 1}. {p.label}
            <small>{p.hint}</small>
          </button>
        ))}
      </div>

      {phase === 'learn' && <Learn goCredit={goCredit} onNext={() => next('learn', 'check')} />}
      {phase === 'check' && <Check onNext={() => next('check', 'cook')} />}
      {phase === 'cook' && <Cook onNext={() => next('cook', 'log')} />}
      {phase === 'log' && (
        <LogForm
          logs={logs}
          onSave={(l) => {
            setLogs([...logs, l])
            onLearned(techniquesFor(DISH))
            setDone(new Set([...done, 'log']))
          }}
        />
      )}
    </>
  )
}

function Learn({ onNext, goCredit }: { onNext: () => void; goCredit: GoCredit }) {
  const ids = techniquesFor(DISH)
  return (
    <>
      <div className="learn-grid">
        {ids.map((id) => {
          const t = techniqueById[id]
          const note = DISH.overrides?.[id]
          return (
            <div className="card" key={id}>
              <h3>{t.name}</h3>
              <p style={{ margin: 0 }}>{t.why}</p>
              {note && <p style={{ color: 'var(--chilli)', margin: '8px 0 0' }}>For cabbage: {note}</p>}
              <div className="donewhen"><b>Done when</b>{t.doneWhen}</div>
              <div style={{ marginTop: 8 }}><CreditChip ids={t.credits} go={goCredit} /></div>
            </div>
          )
        })}
      </div>
      <div style={{ marginTop: 20 }}><button className="btn primary" onClick={onNext}>I’ve read it → Check</button></div>
    </>
  )
}

function Check({ onNext }: { onNext: () => void }) {
  const [picked, setPicked] = useState<(number | null)[]>(QUESTIONS.map(() => null))
  const allRight = picked.every((p, i) => p === QUESTIONS[i].right)
  return (
    <div className="quiz card" style={{ maxWidth: 680 }}>
      {QUESTIONS.map((q, qi) => (
        <div key={qi}>
          <h3 style={{ fontSize: '1.2rem', marginTop: qi ? 6 : 0 }}>{q.q}</h3>
          {q.options.map((o, oi) => {
            const chosen = picked[qi] === oi
            const cls = chosen ? (oi === q.right ? 'right' : 'wrong') : ''
            return (
              <button key={oi} className={`opt ${cls}`} onClick={() => setPicked(picked.map((p, i) => (i === qi ? oi : p)))}>
                {o}
              </button>
            )
          })}
          {/* The explanation is always visible once you answer: you never have to get it wrong to learn why. */}
          {picked[qi] !== null && <p className="explain">{picked[qi] === q.right ? '✓ ' : '✗ '}{q.explain}</p>}
        </div>
      ))}
      <button className="btn primary" disabled={!allRight} onClick={onNext}>Go cook →</button>
    </div>
  )
}

function Cook({ onNext }: { onNext: () => void }) {
  const steps = resolve(DISH).flatMap((s) => {
    if (s.kind === 'slot') return [{ text: `Add the ${s.fill}`, note: '' }]
    const t = techniqueById[s.technique]
    return t.steps.map((text, i) => ({ text, note: i === t.steps.length - 1 ? (s.note ?? `Done when: ${t.doneWhen}`) : '' }))
  })
  const [checked, setChecked] = useState<Set<number>>(new Set())
  return (
    <div className="cook-layout">
      <ol className="cook-list">
        {steps.map((s, i) => (
          <li key={i} className={checked.has(i) ? 'checked' : ''}>
            <input type="checkbox" id={`st${i}`} checked={checked.has(i)}
              onChange={() => { const n = new Set(checked); if (n.has(i)) n.delete(i); else n.add(i); setChecked(n) }} />
            <label htmlFor={`st${i}`}><span>{s.text}</span>{s.note && <small>{s.note}</small>}</label>
          </li>
        ))}
      </ol>
      <div>
        <Timer />
        <button className="btn primary" style={{ width: '100%', marginTop: 14 }} onClick={onNext}>Cooked it → Log</button>
      </div>
    </div>
  )
}

function Timer() {
  const [left, setLeft] = useState(360)
  const [running, setRunning] = useState(false)
  const lock = useRef<WakeLockSentinel | null>(null)

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) setRunning(false)
        return Math.max(0, l - 1)
      })
    }, 1000)
    return () => clearInterval(t)
  }, [running])

  // Keep the screen on while cooking, where the browser allows it.
  useEffect(() => {
    if (running && 'wakeLock' in navigator) navigator.wakeLock.request('screen').then((l) => (lock.current = l)).catch(() => {})
    return () => { lock.current?.release().catch(() => {}); lock.current = null }
  }, [running])

  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')
  return (
    <div className="card timer">
      <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-2)' }}>TIMER</div>
      <div className={`face ${left === 0 ? 'ring' : ''}`} aria-live="polite">{mm}:{ss}</div>
      <div className="row">
        <button className="btn primary" onClick={() => setRunning(!running)} disabled={left === 0}>{running ? 'Pause' : 'Start'}</button>
        <button className="btn" onClick={() => { setRunning(false); setLeft(60) }}>1 min</button>
        <button className="btn" onClick={() => { setRunning(false); setLeft(360) }}>6 min</button>
      </div>
      <p style={{ fontSize: '0.8rem', color: 'var(--ink-2)', margin: '10px 0 0' }}>Screen stays on while it runs.</p>
    </div>
  )
}

function LogForm({ logs, onSave }: { logs: Log[]; onSave: (l: Log) => void }) {
  const [v, setV] = useState({ taste: 3, texture: 3, signs: 3, fixNext: '' })
  const [saved, setSaved] = useState(false)
  const row = (k: 'taste' | 'texture' | 'signs', label: string) => (
    <label className="slider">
      <span>{label}</span>
      <input type="range" min={1} max={5} value={v[k]} onChange={(e) => setV({ ...v, [k]: +e.target.value })} />
      <b className="mono">{v[k]}</b>
    </label>
  )
  return (
    <div className="card" style={{ maxWidth: 680 }}>
      <h3 style={{ fontSize: '1.3rem' }}>How did it go?</h3>
      {row('taste', 'Taste')}
      {row('texture', 'Texture (dry, not soggy)')}
      {row('signs', 'Hit the “done” signs?')}
      <label htmlFor="fix" style={{ display: 'block', margin: '14px 0 6px', fontWeight: 700 }}>One thing to fix next time</label>
      <textarea id="fix" placeholder="e.g. salt went in too early, it got watery" value={v.fixNext} onChange={(e) => setV({ ...v, fixNext: e.target.value })} />
      <div style={{ marginTop: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
        <button className="btn primary" disabled={saved} onClick={() => { onSave({ ...v, date: new Date().toISOString() }); setSaved(true) }}>
          Save log
        </button>
        {saved && <span style={{ color: 'var(--leaf)', fontWeight: 700 }}>Saved. Techniques marked learned on the skill map.</span>}
      </div>
      {logs.length > 0 && (
        <div className="history">
          <b>Your cook history (this device only)</b>
          <ul>{[...logs].reverse().map((l, i) => <li key={i}>{new Date(l.date).toLocaleDateString()}: taste {l.taste}, texture {l.texture}. {l.fixNext}</li>)}</ul>
        </div>
      )}
    </div>
  )
}

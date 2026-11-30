import type { KnownDishProps, Nav } from '../App'
import { useEffect, useState } from 'react'
import { whatsNew } from '../changelog'
import { KnownToggle } from '../KnownDish'
import { suggestForTime, TIME_OPTIONS } from '../quick'
import { shouldNudge, type BackupState } from '../backup'
import { useStored } from '../store'
import { dishById, groupById } from '../data/dishes'
import { progress } from '../engine'
import { Gloss } from '../Gloss'
import { ServeWith } from './Lesson'
import { longTime, shortTime } from '../time'
import { getActivePath, pathTotals, itemName, itemOf, cookAgain, stageOf, stageOpen, upNext, type CookLog } from '../progress'

export function TodayView({ logs, cooked, learned, nav, knownDishes, toggleKnownDish }: { logs: CookLog[]; cooked: Set<string>; learned: Set<string>; nav: Nav } & KnownDishProps) {
  const [backupState, setBackupState] = useStored<BackupState>('backupState', {})
  const next = upNext(cooked)
  const again = cookAgain(logs).slice(0, 3)
  // Remember the version you've seen; on a first visit, just record it (it's all new anyway).
  const [seen, setSeen] = useStored<string | null>('seenVersion', null)
  useEffect(() => { if (seen === null) setSeen(__APP_VERSION__) }, [seen, setSeen])
  const news = whatsNew(seen, __APP_VERSION__)
  const [minutes, setMinutes] = useState<number | null>(null)
  const quick = minutes === null ? [] : suggestForTime(minutes, cooked)
  const path = getActivePath()
  const totals = pathTotals(cooked, learned)
  const openStages = path.filter((s) => stageOpen(s.n, cooked)).length
  const recent = [...logs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)

  return (
    <>
      <div className="lede">
        <div>
          <h2>{logs.length === 0 ? 'Start here.' : 'What to cook today.'}</h2>
          <p>
            One recipe at a time. Each lesson teaches a few techniques, checks you understood them, walks you through cooking,
            then asks for one thing to fix next time. A technique counts as learned once you have actually cooked it.
          </p>
        </div>
      </div>

      {news.length > 0 && (
        <div className="card nudge" role="note">
          <b>What’s new</b>
          <ul>{news.flatMap((r) => r.items).map((i) => <li key={i}>{i}</li>)}</ul>
          <button className="btn primary" onClick={() => setSeen(__APP_VERSION__)}>Got it</button>
        </div>
      )}

      {shouldNudge(logs.length, backupState) && (
        <div className="card nudge" role="note">
          <b>Back up your progress.</b> You’ve made {logs.length} dishes. They’re saved only in this browser, so clearing your browser data
          would lose them.{' '}
          <button className="btn primary" onClick={() => nav('data')}>Back up now</button>{' '}
          <button className="btn ghost" onClick={() => setBackupState({ ...backupState, dismissedAtCount: logs.length })}>Not now</button>
        </div>
      )}

      <div className="today-grid">
        {next ? (
          <div className="card next-card">
            <span className="mono kicker">UP NEXT · STAGE {stageOf(next.id)?.n}: {stageOf(next.id)?.title.toUpperCase()}</span>
            <h3>{itemName(itemOf(next.id))}</h3>
            {next.group ? (
              <p className="kv" style={{ margin: 0 }}>Choose your rice in the lesson: {groupById[next.group].variants.map((v) => `${dishById[v].name} (${shortTime(dishById[v])})`).join(', ')}.</p>
            ) : (
              <p className="kv" style={{ margin: 0 }}>{longTime(next)}{next.time.ahead ? `. Plan ahead: ${next.time.ahead}.` : ''}</p>
            )}
            <p><Gloss>{stageOf(next.id)?.idea ?? ''}</Gloss></p>
            <NewTechniques dishId={next.id} learned={learned} />
            <ServeWith dish={next} cooked={cooked} nav={nav} />
            <div className="next-actions">
              <button className="btn primary big" onClick={() => nav('cook', next.id)}>Start lesson →</button>
              <KnownToggle dishId={next.id} logs={logs} knownDishes={knownDishes} toggleKnownDish={toggleKnownDish} />
            </div>
          </div>
        ) : (
          <div className="card next-card">
            <span className="mono kicker">PATH COMPLETE</span>
            <h3>You’ve cooked every recipe.</h3>
            <p>Now cook them again, fix one thing each time, and try improvising in the Fridge.</p>
            <button className="btn primary big" onClick={() => nav('fridge')}>Open the fridge →</button>
          </div>
        )}

        <div className="card">
          <span className="mono kicker">PROGRESS</span>
          <Meter label="Recipes cooked" value={totals.recipesDone} total={totals.recipesTotal} />
          <Meter label="Techniques learned" value={totals.techniquesDone} total={totals.techniquesTotal} />
          <Meter label="Stages open" value={openStages} total={path.length} />
          <p className="kv" style={{ marginBottom: 0 }}>{logs.length} dish{logs.length === 1 ? '' : 'es'} made so far.</p>
        </div>
      </div>

      <h3 className="section-title">How much time do you have?</h3>
      <div className="chips" role="group" aria-label="Time you have">
        {TIME_OPTIONS.map((m) => (
          <button key={m} className={`chip ${minutes === m ? 'on' : ''}`} aria-pressed={minutes === m} onClick={() => setMinutes(minutes === m ? null : m)}>{m} min</button>
        ))}
      </div>
      {minutes !== null && (
        <ul className="found" aria-live="polite">
          {quick.map((d) => (
            <li key={d.id}>
              <button className="card found-card" onClick={() => nav('cook', d.id)}>
                <b>{d.name}</b>
                <span className="kv">{d.region} · {shortTime(d)}</span>
                <span className="kv">{stageOf(d.id) ? `Stage ${stageOf(d.id)!.n}: ${stageOf(d.id)!.title}` : ''}</span>
              </button>
            </li>
          ))}
          {!quick.length && <li className="kv">Nothing you can start now fits in {minutes} minutes without planning ahead. Try a little longer, or open the Path to see what’s next.</li>}
        </ul>
      )}

      {again.length > 0 && (
        <>
          <h3 className="section-title">Cook again, fix one thing</h3>
          <div className="again">
            {again.map((l) => (
              <button key={l.dishId} className="card again-card" onClick={() => nav('cook', l.dishId)}>
                <b>{dishById[l.dishId]?.name}</b>
                <span className="lasttime-inline">Last time: {l.fixNext}</span>
                <small>{new Date(l.date).toLocaleDateString()} · taste {l.taste}/5</small>
              </button>
            ))}
          </div>
        </>
      )}

      {recent.length === 0 && (
        <p className="kv empty-note">The dishes you make will appear here, with your notes, so you can see how you’re improving.</p>
      )}

      {recent.length > 0 && (
        <>
          <h3 className="section-title">Dishes you’ve made</h3>
          <ul className="recent">
            {recent.map((l, i) => (
              <li key={i}>
                <span className="mono">{new Date(l.date).toLocaleDateString()}</span> <b>{dishById[l.dishId]?.name}</b> · taste {l.taste}, texture {l.texture}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

function NewTechniques({ dishId, learned }: { dishId: string; learned: Set<string> }) {
  const p = progress(dishById[dishId], learned)
  if (!p.missing.length) return <p className="kv">You know every technique in this dish. Practice run.</p>
  return (
    <p className="kv">
      New in this lesson: <b>{p.missing.length}</b> technique{p.missing.length === 1 ? '' : 's'}. You already know {p.known.length}.
    </p>
  )
}

function Meter({ label, value, total }: { label: string; value: number; total: number }) {
  return (
    <div className="meter-row">
      <div className="meter-head"><span>{label}</span><b className="mono">{value}/{total}</b></div>
      <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemax={total} aria-label={label}>
        <i style={{ width: `${(100 * value) / total}%` }} />
      </div>
    </div>
  )
}

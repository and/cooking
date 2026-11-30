import type { KnownDishProps, Nav } from '../App'
import { KnownToggle } from '../KnownDish'
import { dishById, groupById } from '../data/dishes'
import { progress } from '../engine'
import { Gloss } from '../Gloss'
import { ServeWith } from './Lesson'
import { longTime, shortTime } from '../time'
import { getActivePath, pathTotals, itemName, itemOf, cookAgain, stageOf, stageOpen, upNext, type CookLog } from '../progress'

export function TodayView({ logs, cooked, learned, nav, knownDishes, toggleKnownDish }: { logs: CookLog[]; cooked: Set<string>; learned: Set<string>; nav: Nav } & KnownDishProps) {
  const next = upNext(cooked)
  const again = cookAgain(logs).slice(0, 3)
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

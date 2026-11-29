import type { Nav } from '../App'
import { dishById, groupById, stages } from '../data/dishes'
import { patternById } from '../data/patterns'
import { progress } from '../engine'
import { Gloss } from '../Gloss'
import { shortTime } from '../time'
import { blockers, dishStatus, itemDishes, itemDone, stageOpen, type CookLog } from '../progress'

const LABEL = { cooked: 'cooked', next: 'up next', open: 'open', locked: 'locked' }

export function PathView({ logs, cooked, learned, nav }: { logs: CookLog[]; cooked: Set<string>; learned: Set<string>; nav: Nav }) {
  return (
    <>
      <div className="lede">
        <div>
          <h2>The path, beginner to confident.</h2>
          <p>
            {stages.length} stages. A stage opens once you have cooked every dish in the stage before it. You can still open a locked
            lesson to read ahead.
          </p>
        </div>
      </div>
      <ol className="path">
        {stages.map((s) => {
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
                  const st = itemDone(id, cooked) ? 'cooked' : dishStatus(d, cooked)
                  const pr = progress(d, learned)
                  const times = logs.filter((l) => variants.includes(l.dishId)).length
                  const block = st === 'locked' ? blockers(d, cooked) : []
                  return (
                    <button key={id} className={`dish-card ${st}`} onClick={() => nav('cook', d.id)}>
                      <span className="status mono">{LABEL[st]}{times > 0 ? ` ×${times}` : ''}</span>
                      <b>{group ? group.name : d.name}</b>
                      {group ? (
                        <small>Choose: {variants.map((v) => `${dishById[v].name.replace(/ rice$/i, '')} (${shortTime(dishById[v])})`).join(' · ')}</small>
                      ) : (
                        <small><i>{patternById[d.pattern].name}</i> · {d.region} · {shortTime(d)}</small>
                      )}
                      <small>{pr.missing.length ? `${pr.missing.length} new technique${pr.missing.length === 1 ? '' : 's'}` : 'all techniques known'}</small>
                      {block.length > 0 && <small className="blocked">first cook: {block.slice(0, 2).map((b) => b.name).join(', ')}{block.length > 2 ? '…' : ''}</small>}
                    </button>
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

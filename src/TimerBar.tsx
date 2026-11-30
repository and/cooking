import type { Nav } from './App'
import { useTimers } from './timersContext'
import { formatClock, remaining, status } from './timers'

/** A small bar at the bottom of every screen while timers are running or have just finished. */
export function TimerBar({ nav }: { nav: Nav }) {
  const { timers, now, pause, start, remove } = useTimers()
  if (!timers.length) return null
  return (
    <aside className="timer-bar" aria-label="Running timers">
      {timers.map((t) => {
        const st = status(t, now)
        return (
          <div key={t.id} className={`timer-chip ${st}`} role={st === 'done' ? 'alert' : undefined}>
            <button className="timer-open" onClick={() => nav('cook', t.dishId, { phase: 'cook' })} title={`Open ${t.dishName}`}>
              <b>{t.label}</b>
              <span>{t.dishName}</span>
            </button>
            <span className="timer-clock" aria-live={st === 'done' ? 'assertive' : 'off'}>{st === 'done' ? 'Done!' : formatClock(remaining(t, now))}</span>
            {st === 'running' && <button className="timer-act" onClick={() => pause(t.id)} aria-label={`Pause ${t.label}`}>Pause</button>}
            {st === 'paused' && <button className="timer-act" onClick={() => start({ dishId: t.dishId, dishName: t.dishName, label: t.label, seconds: t.seconds })} aria-label={`Resume ${t.label}`}>Resume</button>}
            <button className="timer-act" onClick={() => remove(t.id)} aria-label={st === 'done' ? `Dismiss ${t.label}` : `Cancel ${t.label}`}>{st === 'done' ? 'Dismiss' : '✕'}</button>
          </div>
        )
      })}
    </aside>
  )
}

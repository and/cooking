import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { beep, TimersContext } from './timersContext'
import { useStored } from './store'
import { anyRunning, dueToRing, markRung, pauseTimer, removeTimer, sanitize, startTimer, type TimerSpec, type TimerState } from './timers'

/** Ask once, politely, the first time a timer starts. Everything works without it. */
function askNotificationPermission() {
  try {
    if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission()
  } catch {
    /* not supported */
  }
}

function notify(t: TimerState) {
  try {
    if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState === 'hidden') {
      new Notification(`${t.label}: done`, { body: t.dishName })
    }
  } catch {
    /* not supported */
  }
}

/**
 * Keeps every timer in one place, so they carry on when you leave the Cook step, switch
 * screens or reload. Time is always worked out from `endsAt`, never counted down in state.
 */
export function TimersProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useStored<unknown>('timers', [])
  const timers = useMemo(() => sanitize(raw), [raw])
  const [now, setNow] = useState(() => Date.now())
  const handled = useRef(new Set<string>())

  const running = anyRunning(timers, now)

  // Tick while something is running; also catch up straight away when the tab comes back.
  useEffect(() => {
    const sync = () => setNow(Date.now())
    document.addEventListener('visibilitychange', sync)
    if (!running) return () => document.removeEventListener('visibilitychange', sync)
    const t = setInterval(sync, 250)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', sync) }
  }, [running])

  // Ring each timer once when it finishes (or when you reopen the app after it finished).
  useEffect(() => {
    const due = dueToRing(timers, now).filter((t) => !handled.current.has(t.id + ':' + t.endsAt))
    if (!due.length) return
    due.forEach((t) => handled.current.add(t.id + ':' + t.endsAt))
    beep()
    due.forEach(notify)
    setRaw((cur: unknown) => markRung(sanitize(cur), due.map((t) => t.id)))
  }, [timers, now, setRaw])

  // Keep the screen on while any timer runs (the browser releases the lock when the page is hidden).
  useEffect(() => {
    if (!running) return
    let lock: WakeLockSentinel | null = null
    let cancelled = false
    const acquire = () => {
      if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return
      navigator.wakeLock.request('screen').then((l) => { if (cancelled) void l.release(); else lock = l }).catch(() => {})
    }
    acquire()
    document.addEventListener('visibilitychange', acquire)
    return () => { cancelled = true; document.removeEventListener('visibilitychange', acquire); void lock?.release().catch(() => {}) }
  }, [running])

  const start = useCallback((spec: TimerSpec) => {
    askNotificationPermission()
    setNow(Date.now())
    setRaw((cur: unknown) => startTimer(sanitize(cur), spec, Date.now()))
  }, [setRaw])
  const pause = useCallback((id: string) => setRaw((cur: unknown) => pauseTimer(sanitize(cur), id, Date.now())), [setRaw])
  const remove = useCallback((id: string) => setRaw((cur: unknown) => removeTimer(sanitize(cur), id)), [setRaw])

  const value = useMemo(() => ({ timers, now, start, pause, remove }), [timers, now, start, pause, remove])
  return <TimersContext.Provider value={value}>{children}</TimersContext.Provider>
}

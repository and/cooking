import { useCallback, useEffect, useMemo, useState } from 'react'
import { creditById } from './data/credits'
import { dishById } from './data/dishes'
import { cookedSet, learnedSet, migrateOldLogs, type CookLog } from './progress'
import { useStored } from './store'
import { ClassesView } from './views/Classes'
import { CreditsView } from './views/Credits'
import { FixView } from './views/Fix'
import { FridgeView } from './views/Fridge'
import { LessonView } from './views/Lesson'
import { MapView } from './views/Map'
import { PathView } from './views/Path'
import { TodayView } from './views/Today'
import { WordsView } from './views/Words'

const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'path', label: 'Path' },
  { id: 'map', label: 'Skill map' },
  { id: 'classes', label: 'Dish classes' },
  { id: 'fridge', label: 'Fridge' },
  { id: 'fix', label: 'Fix it' },
  { id: 'words', label: 'Words' },
  { id: 'credits', label: 'Credits' },
] as const
type Tab = (typeof TABS)[number]['id'] | 'cook'

export type GoCredit = (id: string) => void
export type Nav = (tab: string, arg?: string) => void

/** Small inline link to the person or tradition an idea comes from. */
export function CreditChip({ ids, go }: { ids?: string[]; go: GoCredit }) {
  if (!ids?.length) return null
  return (
    <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
      {ids.map((id) => (
        <button key={id} className="credit-chip" onClick={() => go(id)} title={creditById[id]?.concept}>
          ⓘ {creditById[id]?.who.split(' (')[0] ?? id}
        </button>
      ))}
    </span>
  )
}

function readHash(): { tab: Tab; arg?: string } {
  const [h, arg] = location.hash.slice(1).split(':')
  if (h === 'cook' && arg && dishById[arg]) return { tab: 'cook', arg }
  // Old prototype link: the lesson tab became a full lesson for cabbage thoran.
  if (h === 'lesson') return { tab: 'cook', arg: 'cabbageThoran' }
  const t = TABS.find((x) => x.id === h)?.id
  return { tab: t ?? 'today', arg }
}

export default function App() {
  const [route, setRoute] = useState(readHash)
  const [flash, setFlash] = useState<string | null>(null)
  const [logs, setLogs] = useStored<CookLog[]>('cooklogs', () => migrateOldLogs(localStorage))
  const [known, setKnown] = useStored<string[]>('known', [])

  const cooked = useMemo(() => cookedSet(logs), [logs])
  const learned = useMemo(() => learnedSet(logs, known), [logs, known])
  const toggleKnown = (id: string) => setKnown(known.includes(id) ? known.filter((x) => x !== id) : [...known, id])

  const nav: Nav = useCallback((tab, arg) => {
    const hash = arg ? `${tab}:${arg}` : tab
    history.pushState(null, '', `#${hash}`)
    setRoute(readHash())
    window.scrollTo({ top: 0 })
  }, [])

  const goCredit = useCallback((id: string) => {
    nav('credits', id)
    setFlash(id)
  }, [nav])

  useEffect(() => {
    const onHash = () => setRoute(readHash())
    window.addEventListener('popstate', onHash)
    window.addEventListener('hashchange', onHash)
    return () => { window.removeEventListener('popstate', onHash); window.removeEventListener('hashchange', onHash) }
  }, [])

  useEffect(() => {
    const id = route.tab === 'credits' ? (flash ?? route.arg) : null
    if (!id) return
    requestAnimationFrame(() => document.getElementById(`credit-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    const t = setTimeout(() => setFlash(null), 1800)
    return () => clearTimeout(t)
  }, [route, flash])

  const { tab, arg } = route

  return (
    <div className="shell">
      <header className="masthead">
        <div>
          <h1>
            <button className="home" onClick={() => nav('today')}>Cooking for <em>Techies</em></button>
          </h1>
          <p>
            Kerala and North Indian home cooking, taught the way you learned to code: small reusable techniques, patterns,
            then dishes. Veg + egg. Tofu, not paneer.
          </p>
        </div>
        <div className="stamp" aria-hidden="true">
          <span>technique</span><b>function</b>
          <span>pattern</span><b>class</b>
          <span>dish</span><b>instance</b>
          <span>cook log</span><i>a run of .cook()</i>
        </div>
      </header>

      <nav className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => nav(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      <main key={tab + (arg ?? '')} className="view">
        {tab === 'today' && <TodayView logs={logs} cooked={cooked} learned={learned} nav={nav} />}
        {tab === 'path' && <PathView logs={logs} cooked={cooked} learned={learned} nav={nav} />}
        {tab === 'cook' && arg && (
          <LessonView dish={dishById[arg]} logs={logs} learned={learned} cooked={cooked} goCredit={goCredit} nav={nav}
            onSave={(l) => setLogs([...logs, l])} />
        )}
        {tab === 'map' && <MapView learned={learned} known={known} toggle={toggleKnown} goCredit={goCredit} nav={nav} />}
        {tab === 'classes' && <ClassesView goCredit={goCredit} nav={nav} />}
        {tab === 'fridge' && <FridgeView nav={nav} />}
        {tab === 'fix' && <FixView />}
        {tab === 'words' && <WordsView />}
        {tab === 'credits' && <CreditsView flash={flash ?? arg ?? null} />}
      </main>

      <footer className="foot">
        <span>
          All recipes are drafts, to be corrected by people who cook them. Your progress stays in this browser. Name inspired
          by Michael Chu’s <a href="https://www.cookingforengineers.com/">Cooking For Engineers</a>.
        </span>
        <span>
          <a href="https://github.com/and/cooking">Source on GitHub</a> · <button className="credit-chip" onClick={() => nav('credits')}>All credits</button>
        </span>
      </footer>
    </div>
  )
}

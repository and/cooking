import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { creditById } from './data/credits'
import { dishById } from './data/dishes'
import { liveCuisines } from './data/cuisines'
import { doneSet, learnedSet, migrateOldLogs, pathFor, setActivePath, type CookLog } from './progress'
import { useStored } from './store'
import { Welcome } from './Welcome'
import { CuisineSwitcher } from './CuisinePicker'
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
  { id: 'recipes', label: 'Recipes' },
  { id: 'fridge', label: 'Fridge' },
  { id: 'troubleshooting', label: 'Troubleshooting' },
  { id: 'appendix', label: 'Appendix' },
  { id: 'credits', label: 'Credits' },
] as const
type Tab = (typeof TABS)[number]['id'] | 'cook'

export type GoCredit = (id: string) => void
/** keepScroll: stay where you are (e.g. switching rice type), instead of jumping to the top. */
export type Nav = (tab: string, arg?: string, opts?: { keepScroll?: boolean }) => void

/** Recipes marked "I can already cook this". */
export interface KnownDishProps {
  knownDishes: string[]
  toggleKnownDish: (id: string) => void
}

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
  // Old link: the Words tab was renamed Appendix.
  if (h === 'words') return { tab: 'appendix' }
  // Old link: the Recipe classes tab was renamed Recipes.
  if (h === 'classes') return { tab: 'recipes', arg }
  // Old link: the Fix it tab was renamed Troubleshooting.
  if (h === 'fix') return { tab: 'troubleshooting' }
  const t = TABS.find((x) => x.id === h)?.id
  return { tab: t ?? 'today', arg }
}

export default function App() {
  const [route, setRoute] = useState(readHash)
  const [flash, setFlash] = useState<string | null>(null)
  const [logs, setLogs] = useStored<CookLog[]>('cooklogs', () => migrateOldLogs(localStorage))
  const [known, setKnown] = useStored<string[]>('known', [])
  // Asked on first visit: show pictures of cups and spoons? null = not asked yet.
  const [visual, setVisual] = useStored<boolean | null>('visual', null)
  // Cuisines to learn: null = not asked yet. Sets which dishes are on your path.
  const [cuisineIds, setCuisineIds] = useStored<string[] | null>('cuisines', null)
  // Diet: 'veg' or 'egg' (vegetarian + egg). Defaults to egg so nothing is hidden before you choose.
  const [diet, setDiet] = useStored<string>('diet', 'egg')
  const path = useMemo(() => pathFor(cuisineIds ?? liveCuisines.map((c) => c.id), diet), [cuisineIds, diet])
  setActivePath(path, diet)

  // Recipes you could already cook before using the app: count as done, no notes needed.
  const [knownDishes, setKnownDishes] = useStored<string[]>('knownDishes', [])
  const toggleKnownDish = (id: string) => setKnownDishes(knownDishes.includes(id) ? knownDishes.filter((x) => x !== id) : [...knownDishes, id])
  const cooked = useMemo(() => doneSet(logs, knownDishes), [logs, knownDishes])
  const learned = useMemo(() => learnedSet(logs, known, knownDishes), [logs, known, knownDishes])
  const knownProps = { knownDishes, toggleKnownDish }
  const toggleKnown = (id: string) => setKnown(known.includes(id) ? known.filter((x) => x !== id) : [...known, id])

  // Where to scroll after the next page renders: a saved position, or the top.
  const scrollAfter = useRef<number | null>(null)
  const nav: Nav = useCallback((tab, arg, opts) => {
    const hash = arg ? `${tab}:${arg}` : tab
    history.pushState(null, '', `#${hash}`)
    scrollAfter.current = opts?.keepScroll ? window.scrollY : 0
    setRoute(readHash())
  }, [])
  // Runs after React has rendered the new page, before the browser paints it.
  useLayoutEffect(() => {
    if (scrollAfter.current === null) return
    window.scrollTo({ top: scrollAfter.current })
    scrollAfter.current = null
  }, [route])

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
      {(visual === null || cuisineIds === null) && (
        <Welcome askCuisines={cuisineIds === null} askVisual={visual === null} onCuisines={(ids, d) => { setCuisineIds(ids); setDiet(d) }} onVisual={setVisual} />
      )}
      <header className="masthead">
        <div>
          <h1>
            <button className="home" onClick={() => nav('today')}>Cooking for <em>Techies</em></button>
          </h1>
          <p>
            Indian home cooking, taught the way you learned to code: small reusable techniques, combined into patterns,
            then recipes.
          </p>
          {cuisineIds !== null && <CuisineSwitcher value={cuisineIds} diet={diet} onChange={(ids, d) => { setCuisineIds(ids); setDiet(d) }} label="Learning" />}
        </div>
        <div className="stamp" aria-hidden="true">
          <span>technique</span><b>function</b>
          <span>pattern</span><b>class</b>
          <span>recipe</span><b>subclass</b>
          <span>dish you made</span><i>instance</i>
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
        {tab === 'today' && <TodayView logs={logs} cooked={cooked} learned={learned} nav={nav} {...knownProps} />}
        {tab === 'path' && <PathView logs={logs} cooked={cooked} learned={learned} nav={nav} {...knownProps} />}
        {tab === 'cook' && arg && (
          <LessonView dish={dishById[arg]} {...knownProps} visual={!!visual} setVisual={setVisual} logs={logs} learned={learned} cooked={cooked} goCredit={goCredit} nav={nav}
            onSave={(l) => setLogs([...logs, l])} />
        )}
        {tab === 'map' && <MapView learned={learned} known={known} toggle={toggleKnown} goCredit={goCredit} nav={nav} />}
        {tab === 'recipes' && <ClassesView goCredit={goCredit} nav={nav} />}
        {tab === 'fridge' && <FridgeView nav={nav} />}
        {tab === 'troubleshooting' && <FixView />}
        {tab === 'appendix' && <WordsView />}
        {tab === 'credits' && <CreditsView flash={flash ?? arg ?? null} />}
      </main>

      <footer className="foot">
        <span>
          All recipes are drafts, to be corrected by people who cook them. Your progress stays in this browser.
        </span>
        <span>
          <a href="https://github.com/and/cooking">Source on GitHub</a> · <button className="credit-chip" onClick={() => nav('credits')}>All credits</button>
        </span>
      </footer>
    </div>
  )
}

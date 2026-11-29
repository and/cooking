import { useCallback, useEffect, useState } from 'react'
import { creditById } from './data/credits'
import { useStored } from './store'
import { ClassesView } from './views/Classes'
import { CreditsView } from './views/Credits'
import { FridgeView } from './views/Fridge'
import { LessonView } from './views/Lesson'
import { MapView } from './views/Map'

const TABS = [
  { id: 'map', label: 'Skill map' },
  { id: 'classes', label: 'Dish classes' },
  { id: 'lesson', label: 'Try a lesson' },
  { id: 'fridge', label: 'Fridge' },
  { id: 'credits', label: 'Credits' },
] as const
type Tab = (typeof TABS)[number]['id']

export type GoCredit = (id: string) => void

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

function initialTab(): Tab {
  const h = location.hash.slice(1).split(':')[0]
  return (TABS.find((t) => t.id === h)?.id ?? 'map') as Tab
}

export default function App() {
  const [tab, setTab] = useState<Tab>(initialTab)
  const [flash, setFlash] = useState<string | null>(null)
  const [learnedList, setLearnedList] = useStored<string[]>('learned', ['miseenplace', 'heat', 'salt'])
  const learned = new Set(learnedList)

  const toggleLearned = (id: string) =>
    setLearnedList(learned.has(id) ? learnedList.filter((x) => x !== id) : [...learnedList, id])

  const go = (t: Tab) => {
    setTab(t)
    history.replaceState(null, '', `#${t}`)
    window.scrollTo({ top: 0 })
  }

  const goCredit = useCallback((id: string) => {
    setTab('credits')
    history.replaceState(null, '', `#credits:${id}`)
    setFlash(id)
  }, [])

  useEffect(() => {
    const onHash = () => setTab(initialTab())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (tab !== 'credits' || !flash) return
    requestAnimationFrame(() => document.getElementById(`credit-${flash}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    const t = setTimeout(() => setFlash(null), 1800)
    return () => clearTimeout(t)
  }, [tab, flash])

  return (
    <div className="shell">
      <header className="masthead">
        <div>
          <h1>
            Cooking for <em>Techies</em>
          </h1>
          <p>
            Kerala and North Indian home cooking, taught the way you learned to code: small reusable techniques, patterns,
            then dishes. Veg + egg. Tofu, not paneer.
          </p>
        </div>
        <div className="stamp" aria-hidden="true">
          {'technique = '}<b>function</b>{'\npattern   = '}<b>class</b>{'\ndish      = '}<b>config</b>{'\ncook log  = '}<i>instance</i>
        </div>
      </header>

      <nav className="tabs" role="tablist">
        {TABS.map((t, i) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => go(t.id)}>
            <span>0{i + 1}</span>
            {t.label}
          </button>
        ))}
      </nav>

      <main key={tab} className="view">
        {tab === 'map' && <MapView learned={learned} toggle={toggleLearned} goCredit={goCredit} />}
        {tab === 'classes' && <ClassesView goCredit={goCredit} />}
        {tab === 'lesson' && <LessonView goCredit={goCredit} onLearned={(ids) => setLearnedList([...new Set([...learnedList, ...ids])])} />}
        {tab === 'fridge' && <FridgeView />}
        {tab === 'credits' && <CreditsView flash={flash} />}
      </main>

      <footer className="foot">
        <span>
          A concept prototype. All recipes are drafts, to be corrected by people who cook them. Name inspired by Michael Chu’s{' '}
          <a href="https://www.cookingforengineers.com/">Cooking For Engineers</a>.
        </span>
        <span>
          <a href="https://github.com/and/cooking">Source on GitHub</a> · <button className="credit-chip" onClick={() => go('credits')}>All credits</button>
        </span>
      </footer>
    </div>
  )
}

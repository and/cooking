import { useEffect, useRef, useState, type ReactNode } from 'react'
import { glossary } from './data/glossary'

const lookup = new Map<string, string>()
for (const g of glossary) for (const w of [g.term, ...(g.match ?? [])]) lookup.set(w.toLowerCase(), g.meaning)

const words = [...lookup.keys()].sort((a, b) => b.length - a.length)
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const RE = new RegExp(`\\b(${words.map(escape).join('|')})\\b`, 'gi')

/** A jargon word with a dotted underline. Tap or focus it to see the plain meaning. */
export function Term({ word, meaning }: { word: string; meaning: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])
  return (
    <span className="term-wrap" ref={ref}>
      <button type="button" className="term" aria-expanded={open} onClick={(e) => { e.stopPropagation(); setOpen(!open) }}>
        {word}
      </button>
      {open && <span className="term-pop" role="tooltip"><b>{word}</b>: {meaning}</span>}
    </span>
  )
}

/** Render text, underlining the first use of each glossary word. */
export function Gloss({ children }: { children: string }) {
  const seen = new Set<string>()
  const out: ReactNode[] = []
  let last = 0
  for (const m of children.matchAll(RE)) {
    const key = m[0].toLowerCase()
    const meaning = lookup.get(key)
    if (!meaning || seen.has(meaning)) continue
    seen.add(meaning)
    out.push(children.slice(last, m.index), <Term key={m.index} word={m[0]} meaning={meaning} />)
    last = m.index! + m[0].length
  }
  out.push(children.slice(last))
  return <>{out}</>
}

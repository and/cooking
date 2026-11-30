import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { glossary } from './data/glossary'

const lookup = new Map<string, string>()
for (const g of glossary) for (const w of [g.term, ...(g.match ?? [])]) lookup.set(w.toLowerCase(), g.meaning)

const words = [...lookup.keys()].sort((a, b) => b.length - a.length)
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const RE = new RegExp(`\\b(${words.map(escape).join('|')})\\b`, 'gi')

/** A jargon word with a dotted underline. Tap or focus it to see the plain meaning. */
export function Term({ word, meaning }: { word: string; meaning: string }) {
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number } | null>(null)
  const ref = useRef<HTMLButtonElement>(null)
  const popId = useId()
  useEffect(() => {
    if (!pos) return
    const close = (e: Event) => { if (e.target !== ref.current) setPos(null) }
    // Escape closes the explanation and puts focus back on the word.
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setPos(null); ref.current?.focus() } }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', close)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', close)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [pos])
  const toggle = () => {
    if (pos) return setPos(null)
    const r = ref.current!.getBoundingClientRect()
    const width = Math.min(280, window.innerWidth - 24)
    const left = Math.max(12, Math.min(r.left, window.innerWidth - width - 12))
    // Flip above the word when there isn't room below.
    setPos(r.bottom + 160 > window.innerHeight ? { left, bottom: window.innerHeight - r.top + 6 } : { left, top: r.bottom + 6 })
  }
  return (
    <>
      <button type="button" ref={ref} className="term" aria-expanded={!!pos} aria-describedby={pos ? popId : undefined} onClick={(e) => { e.stopPropagation(); e.preventDefault(); toggle() }}>
        {word}
      </button>
      {/* Rendered at the top of the page so no card or panel can cover it. */}
      {pos && createPortal(
        <span className="term-pop" id={popId} role="tooltip" style={pos}><b>{word}</b>: {meaning}</span>,
        document.body,
      )}
    </>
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

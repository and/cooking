import { useMemo, useState, type ReactNode } from 'react'
import { glossary } from '../data/glossary'
import { MEASURES } from '../data/measures'

/** Bold the part of the text that matches the search. */
function mark(text: string, q: string): ReactNode {
  if (!q) return text
  const i = text.toLowerCase().indexOf(q)
  if (i < 0) return text
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>
}

export function WordsView() {
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const sorted = useMemo(() => [...glossary].sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' })), [])
  // Term matches first, then words whose meaning mentions the search.
  const shown = needle
    ? [
        ...sorted.filter((g) => [g.term, ...(g.match ?? [])].some((w) => w.toLowerCase().includes(needle))),
        ...sorted.filter((g) => ![g.term, ...(g.match ?? [])].some((w) => w.toLowerCase().includes(needle)) && g.meaning.toLowerCase().includes(needle)),
      ]
    : sorted
  const letters = [...new Set(sorted.map((g) => g.term[0].toUpperCase()))]
  const groups = needle
    ? [{ letter: '', items: shown }]
    : letters.map((letter) => ({ letter, items: sorted.filter((g) => g.term[0].toUpperCase() === letter) }))

  return (
    <>
      <div className="lede">
        <div>
          <h2>Appendix: words</h2>
          <p>Every kitchen or non-English word in the app, in plain English. In lessons these words have a dotted underline: tap one for its meaning.</p>
        </div>
      </div>

      <div className="appendix-tools">
        <input className="search" type="search" placeholder="Search a word or meaning: hing, rice, sour…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search words" />
        {!needle && (
          <nav className="az" aria-label="Jump to letter">
            {letters.map((l) => <a key={l} href={`#appendix`} onClick={(e) => { e.preventDefault(); document.getElementById(`letter-${l}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>{l}</a>)}
          </nav>
        )}
        <p className="kv" aria-live="polite">{needle ? `${shown.length} match${shown.length === 1 ? '' : 'es'}` : `${sorted.length} words`}</p>
      </div>

      {!needle && (
        <section className="card measures-card" aria-labelledby="measures-title">
          <h3 id="measures-title">Measures used in this app</h3>
          <p className="kv">Indian kitchen cups vary, so recipes use these sizes.</p>
          <dl className="measures">
            {MEASURES.map((m) => (
              <div key={m.name}><dt>{m.name}</dt><dd>{m.value} <span className="kv">· {m.note}</span></dd></div>
            ))}
          </dl>
        </section>
      )}

      <div className="appendix">
        {groups.map((g) => (
          <section key={g.letter || 'results'} id={g.letter ? `letter-${g.letter}` : undefined}>
            {g.letter && <h3 className="az-letter">{g.letter}</h3>}
            <dl>
              {g.items.map((w) => (
                <div key={w.term} className="entry">
                  <dt>{mark(w.term, needle)}{w.match?.length ? <span className="also"> (also {w.match.join(', ')})</span> : null}</dt>
                  <dd>{mark(w.meaning, needle)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        {needle && shown.length === 0 && <p className="kv">No word matches “{q}”. Try a shorter search.</p>}
      </div>
    </>
  )
}

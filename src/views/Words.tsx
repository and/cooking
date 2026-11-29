import { glossary } from '../data/glossary'

export function WordsView() {
  const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term))
  return (
    <>
      <div className="lede">
        <div>
          <h2>Words, in plain English.</h2>
          <p>Every kitchen or non-English word used in the app. Throughout the app these words have a dotted underline: tap one to see its meaning.</p>
        </div>
      </div>
      <dl className="words">
        {sorted.map((g) => (
          <div key={g.term} className="word">
            <dt>{g.term}</dt>
            <dd>{g.meaning}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

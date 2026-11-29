import { credits } from '../data/credits'

export function CreditsView({ flash }: { flash: string | null }) {
  return (
    <>
      <div className="lede">
        <div>
          <h2>Credits: whose ideas these are.</h2>
          <p>
            Nothing here is invented from scratch. Each idea is credited to the people or traditions it comes from. Where
            a technique is a collective tradition with no single inventor, we say so instead of guessing a name. Spot a
            missing or wrong credit? <a href="https://github.com/and/cooking/issues">Open an issue</a>.
          </p>
        </div>
      </div>
      <div className="credits">
        {credits.map((c) => (
          <article key={c.id} id={`credit-${c.id}`} className={`card ${flash === c.id ? 'flash' : ''}`}>
            <div className="concept">{c.concept}</div>
            <h3>{c.who}</h3>
            <p className="work">{c.work}</p>
            {c.note && <p>{c.note}</p>}
            {c.url && <a href={c.url} target="_blank" rel="noreferrer">{new URL(c.url).hostname.replace('www.', '')} ↗</a>}
          </article>
        ))}
      </div>
    </>
  )
}

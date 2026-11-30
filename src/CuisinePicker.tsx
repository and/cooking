import { cuisines } from './data/cuisines'

const REQUEST_URL = 'https://github.com/and/cooking/issues/new?title='

/** Choose which cuisines to learn. Live ones can be picked; planned ones show what's coming. */
export function CuisinePicker({ value, onChange }: { value: string[]; onChange: (ids: string[]) => void }) {
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id])
  return (
    <div className="cuisines">
      {cuisines.map((c) =>
        c.status === 'live' ? (
          <label key={c.id} className={`cuisine ${value.includes(c.id) ? 'on' : ''}`}>
            <input type="checkbox" checked={value.includes(c.id)} onChange={() => toggle(c.id)} />
            <span>
              <b>{c.name}</b>
              <small>{c.examples}</small>
            </span>
          </label>
        ) : (
          <div key={c.id} className="cuisine soon">
            <span>
              <b>{c.name}</b> <em>coming soon</em>
              <small>{c.examples}</small>
              <a href={REQUEST_URL + encodeURIComponent(`Add ${c.name} lessons`)} target="_blank" rel="noreferrer">Ask for this</a>
            </span>
          </div>
        ),
      )}
    </div>
  )
}

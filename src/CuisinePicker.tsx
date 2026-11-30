import { useRef, useState } from 'react'
import { cuisineById, cuisines, dietById, diets } from './data/cuisines'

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

/** Vegetarian or vegetarian + egg; other diets shown as coming soon. */
export function DietPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <fieldset className="diets">
      <legend>What do you eat?</legend>
      {diets.map((d) => (
        <label key={d.id} className={`diet ${d.status === 'soon' ? 'soon' : ''} ${value === d.id ? 'on' : ''}`}>
          <input type="radio" name="diet" value={d.id} checked={value === d.id} disabled={d.status === 'soon'} onChange={() => onChange(d.id)} />
          <span>
            <b>{d.name}</b>{d.status === 'soon' && <em> coming soon</em>}
            <small>{d.note}</small>
          </span>
        </label>
      ))}
    </fieldset>
  )
}

/** "Learning: Kerala · Vegetarian + egg · change", with the picker opening in place. Shown in the header on every page. */
export function CuisineSwitcher({ value, diet, onChange, label = 'Your cuisines', onData }: { value: string[]; diet: string; onChange: (ids: string[], diet: string) => void; label?: string; onData?: () => void }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [draftDiet, setDraftDiet] = useState(diet)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const names = value.map((id) => cuisineById[id]?.name).filter(Boolean).join(', ') || 'none'
  return (
    <div className="cuisine-switcher" onKeyDown={(e) => { if (e.key === 'Escape' && editing) { setEditing(false); toggleRef.current?.focus() } }}>
      <p className="your-cuisines">
        {label}: <b>{names}</b> · <b>{dietById[diet]?.name ?? diet}</b>{' '}
        <button ref={toggleRef} className="credit-chip" aria-expanded={editing} onClick={() => { setDraft(value); setDraftDiet(diet); setEditing(!editing) }}>{editing ? 'close' : 'change'}</button>
        {onData && <> · <button className="credit-chip" onClick={onData}>your data</button></>}
      </p>
      {editing && (
        <div className="card cuisine-edit">
          <CuisinePicker value={draft} onChange={setDraft} />
          <DietPicker value={draftDiet} onChange={setDraftDiet} />
          <button className="btn primary" disabled={!draft.length} onClick={() => { onChange(draft, draftDiet); setEditing(false) }}>Save</button>
          <span className="kv"> The dishes you’ve made and your progress are kept.</span>
        </div>
      )}
    </div>
  )
}

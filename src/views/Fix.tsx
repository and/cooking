import { useState } from 'react'
import { techniques } from '../data/techniques'
import { Gloss } from '../Gloss'

const rows = techniques.flatMap((t) => Object.entries(t.failures).map(([symptom, fix]) => ({ symptom, fix, technique: t.name })))

export function FixView() {
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const shown = needle ? rows.filter((r) => `${r.symptom} ${r.fix} ${r.technique}`.toLowerCase().includes(needle)) : rows
  return (
    <>
      <div className="lede">
        <div>
          <h2>Troubleshooting: symptom → cause → fix.</h2>
          <p>Debugging for the kitchen. Describe what went wrong (“bitter”, “watery”, “flat”) and find the likely cause.</p>
        </div>
      </div>
      <input className="search" type="search" placeholder="Search: bitter, watery, flat, rubbery…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search symptoms" />
      <table className="fix-table">
        <thead><tr><th>Symptom</th><th>Cause and fix</th><th>Technique</th></tr></thead>
        <tbody>
          {shown.map((r, i) => (
            <tr key={i}>
              <td><b>{r.symptom}</b></td>
              <td><Gloss>{r.fix}</Gloss></td>
              <td className="kv">{r.technique}</td>
            </tr>
          ))}
          {shown.length === 0 && <tr><td colSpan={3} className="kv">No match. Try a simpler word.</td></tr>}
        </tbody>
      </table>
    </>
  )
}

import { useId } from 'react'
import { findMeasure, toParts, type Unit } from './measure-parse'

// Pictures of measuring cups and spoons, for people who think visually.
// A cup or spoon is split into equal parts and the right number is filled:
// ¼ cup = a cup in 4 parts with 1 filled; 1½ tsp = one full spoon + a spoon in 2 parts with 1 filled.

function Cup({ k, d }: { k: number; d: number }) {
  // Measuring cup: tapered body, handle on the right. Body spans y 4..36.
  const top = 4, bottom = 36, h = bottom - top
  const id = `cup${useId()}`
  return (
    <svg viewBox="0 0 44 40" width="46" height="42" aria-hidden="true">
      <defs><clipPath id={id}><path d="M4 4 H30 L27 36 H7 Z" /></clipPath></defs>
      <rect x="0" y={bottom - (h * k) / d} width="34" height={(h * k) / d} fill="var(--turmeric)" clipPath={`url(#${id})`} />
      {Array.from({ length: d - 1 }, (_, i) => {
        const y = bottom - (h * (i + 1)) / d
        return <line key={i} x1="4" x2="30" y1={y} y2={y} stroke="var(--ink)" strokeWidth="1" strokeDasharray="2 2" clipPath={`url(#${id})`} />
      })}
      <path d="M4 4 H30 L27 36 H7 Z" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M29 10 h6 a4 4 0 0 1 4 4 v6 a4 4 0 0 1 -4 4 h-7" fill="none" stroke="var(--ink)" strokeWidth="1.6" />
    </svg>
  )
}

function Spoon({ k, d, big }: { k: number; d: number; big: boolean }) {
  // Spoon seen from above: a large oval bowl and a short tapered handle. The bowl fills left to right.
  const rx = big ? 21 : 16, ry = big ? 15 : 12, cx = 2 + rx, cy = ry + 2
  const W = 2 * rx + 30, H = 2 * ry + 4
  const id = `sp${useId()}`
  const hx = cx + rx - 1
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W * 1.25} height={H * 1.25} aria-hidden="true">
      <defs><clipPath id={id}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath></defs>
      <path d={`M${hx} ${cy - 3} L${W - 4} ${cy - 4.5} Q${W - 1} ${cy} ${W - 4} ${cy + 4.5} L${hx} ${cy + 3} Z`} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="var(--coconut)" />
      <rect x={cx - rx} y="0" width={(2 * rx * k) / d} height={H} fill="var(--turmeric)" clipPath={`url(#${id})`} />
      {Array.from({ length: d - 1 }, (_, i) => {
        const x = cx - rx + (2 * rx * (i + 1)) / d
        return <line key={i} x1={x} x2={x} y1="0" y2={H} stroke="var(--ink)" strokeWidth="1" strokeDasharray="2 2" clipPath={`url(#${id})`} />
      })}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="var(--ink)" strokeWidth="1.6" />
    </svg>
  )
}

const NAMES: Record<Unit, string> = { cup: 'cup', tsp: 'teaspoon', tbsp: 'tablespoon' }

/** Pictures for the measure at the start of an amount line. Renders nothing for "Salt to taste", grams, etc. */
export function MeasureVisual({ line }: { line: string }) {
  const m = findMeasure(line)
  if (!m) return null
  const parts = toParts(m.value)
  if (!parts.length) return null
  const many = parts.length > 5
  const shown = many ? [parts[0]] : parts
  const label = `${line.split(' ').slice(0, 2).join(' ')}: ${parts.map((p) => (p.d === 1 ? `1 full ${NAMES[m.unit]}` : `${p.k} of ${p.d} parts of a ${NAMES[m.unit]}`)).join(', ')}`
  return (
    <span className="measure" role="img" aria-label={label} title={label}>
      {many && <b className="measure-times">{Math.round(m.value)} ×</b>}
      {shown.map((p, i) => (m.unit === 'cup' ? <Cup key={i} {...p} /> : <Spoon key={i} {...p} big={m.unit === 'tbsp'} />))}
      <small>{m.unit === 'tbsp' ? 'tablespoon' : m.unit === 'tsp' ? 'teaspoon' : 'cup'}</small>
    </span>
  )
}

/** A small preview used on the welcome screen. */
export function MeasurePreview() {
  return (
    <div className="measure-preview">
      <div><MeasureVisual line="¼ cup toor dal" /><span>¼ cup</span></div>
      <div><MeasureVisual line="1½ cups water" /><span>1½ cups</span></div>
      <div><MeasureVisual line="½ tsp mustard seeds" /><span>½ teaspoon</span></div>
      <div><MeasureVisual line="1 tbsp coconut oil" /><span>1 tablespoon</span></div>
    </div>
  )
}

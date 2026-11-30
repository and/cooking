import { useEffect, useRef, useState } from 'react'
import { MORE, PHONE_MAX_WIDTH, PRIMARY, TABS } from './tabs'
import { useMediaQuery } from './useMediaQuery'

/**
 * The main navigation. On a big screen: every tab in one row. On a phone: Today, Path, Fridge and
 * "More", so nothing is hidden off the edge; any screen is at most two taps away.
 */
export function MainNav({ tab, go }: { tab: string; go: (id: string) => void }) {
  const phone = useMediaQuery(`(max-width: ${PHONE_MAX_WIDTH}px)`)
  const [open, setOpen] = useState(false)
  const moreRef = useRef<HTMLButtonElement>(null)
  const inMore = MORE.some((m) => m.id === tab)

  // Close the list with Escape or when you tap elsewhere.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); moreRef.current?.focus() } }
    const onDown = (e: PointerEvent) => { if (!(e.target as Element).closest('.main-nav')) setOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown) }
  }, [open])

  const choose = (id: string) => { setOpen(false); go(id) }

  if (!phone) {
    return (
      <nav className="tabs main-nav" aria-label="Main">
        {TABS.map((t) => (
          <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>{t.label}</button>
        ))}
      </nav>
    )
  }

  return (
    <nav className="tabs main-nav phone" aria-label="Main">
      {TABS.filter((t) => PRIMARY.includes(t.id)).map((t) => (
        <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => choose(t.id)}>{t.label}</button>
      ))}
      <button ref={moreRef} className="more-btn" aria-expanded={open} aria-controls="more-list" aria-current={inMore ? 'page' : undefined} onClick={() => setOpen(!open)}>
        More <span aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <ul id="more-list" className="more-list">
          {MORE.map((m) => (
            <li key={m.id}><button aria-current={tab === m.id ? 'page' : undefined} onClick={() => choose(m.id)}>{m.label}</button></li>
          ))}
        </ul>
      )}
    </nav>
  )
}

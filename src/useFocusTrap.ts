import { useEffect, type RefObject } from 'react'
import { FOCUSABLE, nextFocusIndex } from './a11y'

/**
 * Keeps Tab inside a dialog while it's open, calls onEscape for the Escape key, and hands focus
 * back to whatever had it before when the dialog goes away.
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, onEscape?: () => void) {
  useEffect(() => {
    const box = ref.current
    if (!box) return
    const before = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onEscape?.(); return }
      if (e.key !== 'Tab') return
      const items = [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (!items.length) { e.preventDefault(); return }
      const next = nextFocusIndex(items.indexOf(document.activeElement as HTMLElement), items.length, e.shiftKey)
      e.preventDefault()
      items[next].focus()
    }
    box.addEventListener('keydown', onKey)
    return () => { box.removeEventListener('keydown', onKey); before?.focus?.() }
    // onEscape is read fresh each time the dialog opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref])
}

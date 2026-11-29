import { useEffect, useState } from 'react'

const PREFIX = 'cft:'

/** useState that persists to localStorage. Progress stays on this device only. */
export function useStored<T>(key: string, initial: T | (() => T)) {
  const init = () => (typeof initial === 'function' ? (initial as () => T)() : initial)
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw ? (JSON.parse(raw) as T) : init()
    } catch {
      return init()
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }, [key, value])
  return [value, setValue] as const
}

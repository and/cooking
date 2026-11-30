import { useEffect, useRef, useState } from 'react'
import { registerSW } from 'virtual:pwa-register'
import { CHECK_EVERY_MS, shouldCheckOnFocus } from './update'

/** Tells you when a new version is ready, and reloads into it on request. Does nothing in development. */
export function useAppUpdate() {
  const [needRefresh, setNeedRefresh] = useState(false)
  const apply = useRef<((reload?: boolean) => Promise<void>) | null>(null)

  useEffect(() => {
    if (!import.meta.env.PROD) return
    let timer: ReturnType<typeof setInterval> | undefined
    let onVisible: (() => void) | undefined
    apply.current = registerSW({
      onNeedRefresh() {
        setNeedRefresh(true)
      },
      onRegisteredSW(_url, reg) {
        if (!reg) return
        let last = Date.now()
        const check = () => { last = Date.now(); void reg.update().catch(() => {}) }
        timer = setInterval(check, CHECK_EVERY_MS)
        onVisible = () => { if (document.visibilityState === 'visible' && shouldCheckOnFocus(last, Date.now())) check() }
        document.addEventListener('visibilitychange', onVisible)
      },
    })
    return () => {
      if (timer) clearInterval(timer)
      if (onVisible) document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return { needRefresh, reload: () => void apply.current?.(true) }
}

// Getting new versions to people. The app is cached so it works offline, which also means an
// open tab can keep running an old version. We check for a new one whenever the tab comes back
// into view (at most every 10 minutes) and every 30 minutes while it stays open.

export const CHECK_EVERY_MS = 30 * 60 * 1000
export const MIN_BETWEEN_CHECKS_MS = 10 * 60 * 1000

/** Check on return to the tab, but not more than once per MIN_BETWEEN_CHECKS_MS. */
export function shouldCheckOnFocus(lastCheck: number, now: number): boolean {
  return now - lastCheck >= MIN_BETWEEN_CHECKS_MS
}

/** "0.2.0 · abc1234 · 2026-11-30" */
export const versionLabel = (): string => `${__APP_VERSION__} · ${__APP_BUILD__}`

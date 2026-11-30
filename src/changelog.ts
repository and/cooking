// What changed, in plain words for people using the app. Newest first. After an update, anyone who
// had used an older version sees the entries they haven't seen on the Today screen, once.
export interface Release {
  version: string
  date: string
  items: string[]
}

export const CHANGELOG: Release[] = [
  {
    version: '0.2.0',
    date: '2026-11-30',
    items: [
      'Timers keep running when you leave the Cook step, and a small bar shows them on every screen.',
      'Back up your progress, and restore it on another device (footer or “your data”).',
      'The next stage now opens when you’ve cooked about half the recipes in the one before.',
      'Search recipes and filter by time, protein and fiber on the Path page.',
      '“Make it a meal”: combine recipes, see the nutrition for the plate, and get a shopping list.',
      'Recipes you’ve cooked before open on the Cook step, with the questions optional.',
      'On phones, the menu is now Today, Path, Fridge and More.',
      'Something wrong or unclear? Every lesson has a link to tell us.',
    ],
  },
]

const parse = (v: string) => v.split('.').map((n) => parseInt(n, 10) || 0)

/** Negative if a < b, zero if equal, positive if a > b. */
export function compareVersions(a: string, b: string): number {
  const x = parse(a), y = parse(b)
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0)
  return 0
}

/**
 * The releases to show: newer than the version you last saw, up to the version you have now.
 * First-time visitors (nothing seen yet) get none: it's all new to them.
 */
export function whatsNew(lastSeen: string | null, current: string, log: Release[] = CHANGELOG): Release[] {
  if (lastSeen === null) return []
  return log.filter((r) => compareVersions(r.version, lastSeen) > 0 && compareVersions(r.version, current) <= 0)
}

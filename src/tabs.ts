// The destinations in the main navigation.
export const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'path', label: 'Path' },
  { id: 'map', label: 'Skill map' },
  { id: 'recipes', label: 'Recipes' },
  { id: 'fridge', label: 'Fridge' },
  { id: 'troubleshooting', label: 'Troubleshooting' },
  { id: 'appendix', label: 'Appendix' },
  { id: 'credits', label: 'Credits' },
] as const

export type TabId = (typeof TABS)[number]['id']

/** On a phone only these stay in the bar; everything else is under "More". */
export const PRIMARY: TabId[] = ['today', 'path', 'fridge']

/** The phone's "More" list: the other tabs, then Your data (which has no tab on a big screen). */
export const MORE = [...TABS.filter((t) => !PRIMARY.includes(t.id)), { id: 'data', label: 'Your data' }] as const

/** Phones: up to this width (px). */
export const PHONE_MAX_WIDTH = 600

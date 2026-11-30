import { dishById } from './data/dishes'
import { formatQty, parseQty, scaleAmount } from './scale'

// A shopping list from the recipes in a meal: amounts are scaled to the number of people, the same
// ingredient is added up where the unit matches (2 tbsp + 1 tbsp coconut oil = 3 tbsp), and the
// result is grouped by where you'd find it in the shop. Anything we can't read as a quantity is kept
// as written, so nothing is silently dropped.

export const CATEGORIES = ['Vegetables', 'Dals and grains', 'Dairy, eggs and tofu', 'Spices', 'Oil and ghee', 'Other'] as const
export type Category = (typeof CATEGORIES)[number]

export interface Line {
  category: Category
  /** What to buy: "coconut oil", "toor dal". */
  name: string
  qty: number | null
  /** "cup", "tbsp", "tsp", "g", "ml", or "" for whole items (onions, eggs). */
  unit: string
  /** The line as the recipe wrote it, used when it can't be added up. */
  raw: string
  /** A range like ⅓–½ can't be added up. */
  range: boolean
}

const RULES: [Category, RegExp][] = [
  ['Oil and ghee', /\b(oil|ghee)\b/],
  ['Dals and grains', /\b(dal|gram|chickpeas?|rajma|kidney beans|cowpeas?|rice|atta|flour|wheat|lentils?)\b/],
  ['Dairy, eggs and tofu', /\b(curd|egg|eggs|tofu|butter)\b/],
  ['Vegetables', /\b(cabbage|beans|beetroot|onions?|tomato(es)?|potato(es)?|carrot|cauliflower|peas|pumpkin|gourd|cucumber|shallots?|green chill(i|ies)|ginger|garlic|coriander leaves|curry leaves|drumstick|okra|brinjal|banana|yam|mixed vegetables?|vegetables?)\b/],
  ['Spices', /\b(turmeric|powder|seeds?|masala|hing|pepper|salt|namak|amchur|cumin|mustard|fenugreek|cardamom|cloves?|cinnamon|kasuri|bay leaf|dried red chill(i|ies)|chill(i|ies) flakes|crushed dried chilli)\b/],
]

export function categorize(name: string): Category {
  const n = name.toLowerCase()
  for (const [cat, re] of RULES) if (re.test(n)) return cat
  return 'Other'
}

const PLURALS: Record<string, string> = { chillies: 'chilli', tomatoes: 'tomato', potatoes: 'potato', onions: 'onion', eggs: 'egg', shallots: 'shallot', beans: 'beans' }

/** "2 large onions, thinly sliced" -> "onion". Strips sizes, prep after a comma or bracket, and plurals. */
export function cleanName(text: string): string {
  let n = text.split(/[,(]/)[0].trim().toLowerCase()
  n = n.replace(/^(large|small|medium|big|ripe|fresh|grated|green|raw)\s+(?=\w)/, (m, w) => (w === 'green' || w === 'raw' ? m : '')).trim()
  return n.split(' ').map((w) => PLURALS[w] ?? w).join(' ')
}

const QTY = /^(?:about\s+)?([\d½¼¾⅓⅔⅛]+(?:\.\d+)?)(–[\d½¼¾⅓⅔⅛]+(?:\.\d+)?)?\s*(cups?|tbsp|tsp|g|ml)?\s+(.+)$/i

/** One scaled amount line -> a shopping line, or null if it isn't something to buy (water, equipment, "Makes 5"). */
export function parseLine(scaled: string): Line | null {
  const text = scaled.trim()
  if (/^makes\b/i.test(text) || /^water\b/i.test(text) || /^an? /i.test(text)) return null
  const m = text.match(QTY)
  if (m) {
    const unit = (m[3] ?? '').toLowerCase().replace(/^cups$/, 'cup')
    const name = cleanName(m[4])
    if (!name || name.startsWith('water')) return null
    return { category: categorize(name), name, qty: parseQty(m[1]), unit, raw: text, range: !!m[2] }
  }
  // No quantity: "Salt to taste", "Pinch of hing", "Coriander leaves", "Tamarind, the size of a small lime"
  const name = cleanName(text.replace(/^pinch of\s+/i, '').replace(/\s+to taste$/i, '').replace(/\s*\(optional\)/i, ''))
  if (!name) return null
  return { category: categorize(name), name, qty: null, unit: '', raw: text, range: false }
}

const PLURAL_LAST: Record<string, string> = { chilli: 'chillies', tomato: 'tomatoes', potato: 'potatoes' }
const MEASURE_FIRST = new Set(['clove', 'sprig', 'inch', 'pod', 'stick'])
const PROPER = new Set(['sona', 'masoori', 'kashmiri', 'matta', 'basmati'])

/** "clove garlic" -> "cloves garlic", "green chilli" -> "green chillies", "onion" -> "onions". */
function pluralize(name: string): string {
  const words = name.split(' ')
  if (MEASURE_FIRST.has(words[0])) return [words[0] + 's', ...words.slice(1)].join(' ')
  const last = words[words.length - 1]
  if (/s$/.test(last) || ['leaves', 'rice', 'dal', 'oil', 'ghee', 'curd', 'tofu', 'ginger', 'garlic', 'coconut', 'cabbage', 'beetroot', 'cauliflower', 'pumpkin', 'cucumber'].includes(last)) return name
  words[words.length - 1] = PLURAL_LAST[last] ?? last + 's'
  return words.join(' ')
}

const properCase = (name: string) => name.split(' ').map((w) => (PROPER.has(w) ? w[0].toUpperCase() + w.slice(1) : w)).join(' ')

function show(l: { qty: number; unit: string; name: string }): string {
  const q = l.unit === 'g' ? formatQty(l.qty, l.qty >= 50) : formatQty(l.qty)
  const unit = l.unit === 'cup' && l.qty > 1 ? 'cups' : l.unit
  // whole things you count (onions, chillies) are plural when there's more than one
  const name = !l.unit && l.qty > 1 ? pluralize(l.name) : l.name
  return `${q}${unit ? ' ' + unit : ''} ${properCase(name)}`.trim()
}

export interface ShoppingGroup {
  category: Category
  lines: string[]
}

/** The shopping list for these recipes, for this many people. */
export function buildShoppingList(dishIds: string[], servings: number): ShoppingGroup[] {
  const sums = new Map<string, { line: Line; qty: number }>()
  const loose = new Map<string, Line>()
  for (const id of dishIds) {
    for (const amount of dishById[id]?.amounts ?? []) {
      const line = parseLine(scaleAmount(amount, servings))
      if (!line) continue
      if (line.qty !== null && !line.range) {
        const key = `${line.name}|${line.unit}`
        const cur = sums.get(key)
        sums.set(key, { line: cur?.line ?? line, qty: (cur?.qty ?? 0) + line.qty })
      } else {
        // can't be added up: keep it once, as written (a quantity-less line is merged by name)
        loose.set(line.qty === null ? `name|${line.name}` : `raw|${line.raw}`, line)
      }
    }
  }
  const byCat = new Map<Category, string[]>()
  const add = (cat: Category, text: string) => byCat.set(cat, [...(byCat.get(cat) ?? []), text])
  for (const { line, qty } of sums.values()) {
    // you can't buy half an onion: round whole things up
    const buy = line.unit === '' ? Math.max(1, Math.ceil(qty - 0.01)) : qty
    add(line.category, show({ qty: buy, unit: line.unit, name: line.name }))
  }
  for (const line of loose.values()) {
    // a plain name is already clear ("salt"); a range or odd line keeps its wording
    // keep the wording when it says something ("Tamarind, the size of a small lime")
    add(line.category, line.qty === null && !line.raw.includes(',') ? properCase(line.name).replace(/^./, (c) => c.toUpperCase()) : line.raw)
  }
  return CATEGORIES.filter((c) => byCat.has(c)).map((category) => ({ category, lines: byCat.get(category)!.sort((a, b) => a.localeCompare(b)) }))
}

/** Plain text for "Copy" and "Share". */
export function shoppingText(title: string, groups: ShoppingGroup[]): string {
  return [title, '', ...groups.flatMap((g) => [g.category, ...g.lines.map((l) => `- ${l}`), ''])].join('\n').trim()
}

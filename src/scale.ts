// Amounts are written for BASE_SERVINGS people. Quantities that scale are marked
// with braces in the data, e.g. "{½} cup toor dal" or "{250} g cabbage". Numbers
// without braces (sizes, times) never scale.
export const BASE_SERVINGS = 2

const FRACTIONS: [number, string][] = [
  [0, ''], [1 / 8, '⅛'], [1 / 4, '¼'], [1 / 3, '⅓'], [1 / 2, '½'], [2 / 3, '⅔'], [3 / 4, '¾'], [1, ''],
]
const GLYPH: Record<string, number> = { '½': 1 / 2, '¼': 1 / 4, '¾': 3 / 4, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 1 / 8 }

/** "1½" -> 1.5, "250" -> 250, "¾" -> 0.75 */
export function parseQty(s: string): number {
  let n = 0
  let digits = ''
  for (const ch of s) {
    if (ch in GLYPH) n += GLYPH[ch]
    else digits += ch
  }
  return n + (digits ? parseFloat(digits) : 0)
}

/** Kitchen-friendly: grams rounded to 5, small amounts as ¼ ½ ¾ ⅓ ⅔ ⅛. */
export function formatQty(n: number, big = false): string {
  if (big) return String(Math.max(5, Math.round(n / 5) * 5))
  if (n >= 10) return String(Math.round(n))
  let whole = Math.floor(n)
  let best = FRACTIONS[0]
  for (const f of FRACTIONS) if (Math.abs(n - whole - f[0]) < Math.abs(n - whole - best[0])) best = f
  if (best[0] === 1) { whole += 1; best = FRACTIONS[0] }
  if (whole === 0 && !best[1]) return '⅛'
  return `${whole || ''}${best[1]}`
}

// Count nouns that change with the number. Only the noun right after the leading quantity is adjusted.
const NOUNS: [string, string][] = [
  ['onion', 'onions'], ['egg', 'eggs'], ['clove', 'cloves'], ['chilli', 'chillies'], ['shallot', 'shallots'],
  ['tomato', 'tomatoes'], ['potato', 'potatoes'], ['beetroot', 'beetroot'], ['sprig', 'sprigs'], ['bay leaf', 'bay leaves'],
]

function agree(line: string, value: number): string {
  // Check up to 3 words after the first number: "1 large onions" -> "1 large onion".
  const m = line.match(/^(\D*?[\d½¼¾⅓⅔⅛][\d½¼¾⅓⅔⅛–]*\s+)(.*)$/)
  if (!m) return line
  const [, head, rest] = m
  const words = rest.split(' ')
  for (let i = 0; i < Math.min(3, words.length); i++) {
    const two = `${words[i]} ${words[i + 1] ?? ''}`.replace(/[,.]$/, '')
    const one = words[i].replace(/[,.]$/, '')
    for (const [single, many] of NOUNS) {
      const want = value > 1 ? many : single
      if (two === single || two === many) return head + [...words.slice(0, i), want + (words[i + 1]?.match(/[,.]$/)?.[0] ?? ''), ...words.slice(i + 2)].join(' ')
      if (one === single || one === many) return head + [...words.slice(0, i), want + (words[i].match(/[,.]$/)?.[0] ?? ''), ...words.slice(i + 1)].join(' ')
    }
  }
  return line
}

/** Scale every {quantity} or {a–b} range in an amount line. */
export function scaleAmount(text: string, servings: number): string {
  const f = servings / BASE_SERVINGS
  // "Makes 5–6" counts whole pieces: round to whole numbers.
  if (text.startsWith('Makes'))
    return text.replace(/\{([^}]+)\}/g, (_, q: string) => [...new Set(q.split('–').map((p) => String(Math.max(1, Math.round(parseQty(p) * f)))))].join('–'))
  const lead = text.match(/\{([^}]+)\}/)
  const leadValue = lead ? parseQty(lead[1].split('–').pop()!) * f : 0
  const scaled = text
    .replace(/\{([^}]+)\}(\s*)(\w*)/g, (_, q: string, sp: string, unit: string) => {
      const big = /^(g|ml)$/.test(unit)
      const out = q.split('–').map((p) => formatQty(parseQty(p) * f, big && parseQty(p) >= 50)).join('–')
      // Keep "cup"/"cups" agreeing with the new number.
      const value = parseQty(q.split('–').pop()!) * f
      if (unit === 'cups' && value <= 1) unit = 'cup'
      else if (unit === 'cup' && value > 1) unit = 'cups'
      return out + sp + unit
    })
  return lead && !/^(About|Makes)/.test(text) ? agree(scaled, leadValue) : scaled
}


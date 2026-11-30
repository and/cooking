/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// WCAG 2.x contrast check for the colour pairs the app uses for text.
// AA for normal-size text needs at least 4.5:1.
const css = readFileSync(new URL('./index.css', import.meta.url), 'utf8')
const v = (name: string) => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!m) throw new Error(`missing --${name}`)
  return m[1]
}
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const PAIRS: [string, string, string][] = [
  ['ink', 'turmeric', 'text on the yellow "up next" card'],
  ['ink', 'coconut', 'body text on cards'],
  ['ink-2', 'coconut', 'secondary text on cards'],
  ['ink-2', 'paper', 'secondary text on the page and locked cards'],
  ['leaf', 'leaf-soft', 'green text on done cards'],
  ['leaf', 'coconut', 'green links'],
  ['chilli', 'paper', 'red labels on the page'],
  ['chilli', 'coconut', 'red notes on cards'],
  ['chilli', 'chilli-soft', 'red text on the "last time" note'],
  ['paper', 'ink', 'light text on dark buttons and tabs'],
  ['ink', 'turmeric-soft', 'text on pale yellow boxes'],
  ['leaf', 'leaf-soft', 'the “Reviewed by” badge'],
]

describe('colour contrast (WCAG AA, 4.5:1)', () => {
  for (const [fg, bg, where] of PAIRS)
    it(`${where}: --${fg} on --${bg}`, () => {
      expect(ratio(v(fg), v(bg))).toBeGreaterThanOrEqual(4.5)
    })
  it('no text is faded with opacity on locked or coming-soon items', () => {
    expect(css).not.toMatch(/\.dish-card\.locked\s*\{[^}]*opacity/)
    expect(css).not.toMatch(/\.cuisine\.soon\s*\{[^}]*opacity/)
    expect(css).not.toMatch(/\.path-stage\.locked[^{]*\{[^}]*opacity/)
  })
})

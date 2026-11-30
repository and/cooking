import { equipmentById } from './data/equipment'
import type { Dish } from './data/types'
import { cookSteps } from './engine'
import { scaleAmount } from './scale'
import { formatMinutes } from './time'

/** A whole recipe as plain text, for sharing or pasting: ingredients scaled to the people, cookware, steps. */
export function recipeText(d: Dish, servings: number): string {
  const lines = [
    d.name,
    `${d.region} · ${formatMinutes(d.time.total)} (${formatMinutes(d.time.active)} hands-on) · for ${servings} ${servings === 1 ? 'person' : 'people'}`,
    ...(d.time.ahead ? [`Plan ahead: ${d.time.ahead}`] : []),
    '',
    'Ingredients',
    ...d.amounts.map((a) => `- ${scaleAmount(a, servings)}`),
    '',
    'Cookware',
    ...d.equipment.map((id) => `- ${equipmentById[id]?.name ?? id}`),
    '',
    'Steps',
  ]
  let n = 0
  for (const s of cookSteps(d)) {
    if (s.head) lines.push(`${s.head}:`)
    lines.push(`${++n}. ${s.text}`)
    if (s.note) lines.push(`   (${s.note})`)
  }
  lines.push('', 'One person’s share: ' + d.portion, '', 'From Cooking for Techies: https://and.github.io/cooking/')
  return lines.join('\n')
}

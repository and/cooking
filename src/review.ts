import { dishById } from './data/dishes'
import { equipmentById } from './data/equipment'
import { foods, perServing, recipeGrams } from './data/nutrition'
import type { Dish } from './data/types'
import { formatMinutes } from './time'

// Everything a reviewer needs to check one recipe, as plain text (for "copy").

const plain = (s: string) => s.replace(/[{}]/g, '')

export function reviewText(d: Dish): string {
  const n = perServing(d.id)
  const grams = (recipeGrams[d.id] ?? []).map(([f, g]) => `${foods[f]?.name ?? f} ${g} g`).join(', ')
  return [
    `${d.name} (${d.region})${d.reviewed ? ` — reviewed by ${d.reviewed.by}, ${d.reviewed.date}` : ' — DRAFT, not yet checked'}`,
    `For 2 people. Total ${formatMinutes(d.time.total)}, hands-on ${formatMinutes(d.time.active)}${d.time.ahead ? `. Plan ahead: ${d.time.ahead}` : ''}.`,
    `One person’s portion: ${d.portion}`,
    '',
    'Amounts (for 2):',
    ...d.amounts.map((a) => `- ${plain(a)}`),
    '',
    `Timers: ${d.timers.map((t) => `${t.label} ${t.min} min`).join(', ')}`,
    `Cookware: ${d.equipment.map((id) => equipmentById[id]?.name ?? id).join('; ')}`,
    n ? `Nutrition per person (approx.): ${n.kcal} kcal, ${n.protein} g protein, ${n.carbs} g carbs, ${n.fat} g fat, ${n.fiber} g fiber` : '',
    grams ? `Worked out from (for 2): ${grams}` : '',
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n')
}

export const isUnreviewed = (d: Dish) => !d.reviewed

/** Recipes in the order they appear on the path is nicer to review; fall back to file order. */
export const allRecipes = (dishes: Dish[]) => dishes.filter((d) => dishById[d.id])

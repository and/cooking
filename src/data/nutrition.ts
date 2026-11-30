// Approximate nutrition, calculated from ingredients — not measured.
// Food values are rounded, typical per-100 g figures for the raw ingredient, in line with
// USDA FoodData Central and the Indian Food Composition Tables (ICMR-NIN, IFCT 2017).
// Spices, salt, chillies, garlic and curry leaves are left out: their amounts are too small to matter.
// Draft values: cross-check before relying on them for health decisions.

export interface Nutrients {
  kcal: number
  protein: number // g
  carbs: number // g
  fat: number // g
  fiber: number // g
  iron: number // mg
  calcium: number // mg
}

type Food = { name: string } & Nutrients

const f = (name: string, kcal: number, protein: number, carbs: number, fat: number, fiber: number, iron: number, calcium: number): Food => ({ name, kcal, protein, carbs, fat, fiber, iron, calcium })

/** Per 100 g, raw / as bought. */
export const foods: Record<string, Food> = {
  toorDal: f('Toor dal (dry)', 343, 21.7, 62.8, 1.5, 15, 5.2, 130),
  moongDal: f('Moong dal, split (dry)', 348, 24.5, 60, 1.2, 8, 4.4, 75),
  greenGram: f('Whole green gram (dry)', 347, 23.9, 62.6, 1.2, 16.3, 6.7, 132),
  cowpeas: f('Red cowpeas (dry)', 336, 23.5, 60, 1.3, 10.6, 8.3, 110),
  kidneyBeans: f('Kidney beans (dry)', 337, 22.5, 61, 1.1, 15.2, 6.7, 83),
  blackChickpeas: f('Black chickpeas (dry)', 378, 20.5, 63, 6, 12.2, 4.3, 57),
  whiteRice: f('White rice (raw)', 365, 7.1, 80, 0.7, 1.3, 0.8, 28),
  basmati: f('Basmati rice (raw)', 360, 8, 78, 0.6, 1, 0.8, 10),
  mattaRice: f('Kerala matta rice (raw)', 360, 7.5, 77, 2, 3, 1.5, 15),
  riceFlour: f('Roasted rice flour', 366, 6, 80, 1.4, 2.4, 0.4, 10),
  atta: f('Whole wheat flour (atta)', 340, 13, 72, 2.5, 10.7, 3.6, 34),
  coconut: f('Fresh grated coconut', 354, 3.3, 15.2, 33.5, 9, 2.4, 14),
  coconutMilkThick: f('Coconut milk, thick', 230, 2.3, 6, 24, 2.2, 1.6, 16),
  coconutMilkThin: f('Coconut milk, thin', 75, 0.8, 2, 8, 0.7, 0.5, 5),
  coconutOil: f('Coconut oil', 884, 0, 0, 100, 0, 0, 0),
  oil: f('Cooking oil', 884, 0, 0, 100, 0, 0, 0),
  ghee: f('Ghee', 900, 0, 0, 100, 0, 0, 0),
  curd: f('Curd (whole-milk yogurt)', 61, 3.5, 4.7, 3.3, 0, 0.1, 121),
  egg: f('Egg', 143, 12.6, 0.7, 9.5, 0, 1.8, 56),
  tofu: f('Firm tofu', 144, 17.3, 2.8, 8.7, 2.3, 2.7, 200),
  sugar: f('Sugar', 387, 0, 100, 0, 0, 0, 1),
  tamarind: f('Tamarind pulp', 239, 2.8, 62.5, 0.6, 5.1, 2.8, 74),
  cabbage: f('Cabbage', 25, 1.3, 5.8, 0.1, 2.5, 0.5, 40),
  beans: f('Green beans', 31, 1.8, 7, 0.2, 2.7, 1, 37),
  beetroot: f('Beetroot', 43, 1.6, 9.6, 0.2, 2.8, 0.8, 16),
  onion: f('Onion', 40, 1.1, 9.3, 0.1, 1.7, 0.2, 23),
  shallots: f('Shallots', 72, 2.5, 16.8, 0.1, 3.2, 1.2, 37),
  tomato: f('Tomato', 18, 0.9, 3.9, 0.2, 1.2, 0.3, 10),
  peas: f('Green peas', 81, 5.4, 14.5, 0.4, 5.7, 1.5, 25),
  potato: f('Potato', 77, 2, 17, 0.1, 2.2, 0.8, 12),
  cauliflower: f('Cauliflower', 25, 1.9, 5, 0.3, 2, 0.4, 22),
  carrot: f('Carrot', 41, 0.9, 9.6, 0.2, 2.8, 0.3, 33),
  pumpkin: f('Pumpkin', 26, 1, 6.5, 0.1, 0.5, 0.8, 21),
  ashGourd: f('Ash gourd', 13, 0.4, 3, 0.2, 2.9, 0.4, 19),
  mixedVeg: f('Mixed vegetables', 40, 1.5, 8, 0.2, 2.8, 0.6, 30),
}

/** Grams of each ingredient in a recipe, for the 2 servings the amounts are written for. */
export const recipeGrams: Record<string, [food: string, grams: number][]> = {
  plainDal: [['toorDal', 100]],
  whiteRice: [['whiteRice', 95]],
  basmatiRice: [['basmati', 95], ['ghee', 2.5]],
  mattaRice: [['mattaRice', 95]],
  dalTadka: [['toorDal', 100], ['ghee', 14]],
  cabbageThoran: [['cabbage', 250], ['coconut', 27], ['coconutOil', 14]],
  beansThoran: [['beans', 250], ['coconut', 27], ['coconutOil', 14]],
  beetrootThoran: [['beetroot', 250], ['coconut', 27], ['coconutOil', 14]],
  beansMezhukku: [['beans', 250], ['shallots', 20], ['coconutOil', 14]],
  eggRoast: [['egg', 200], ['onion', 300], ['tomato', 100], ['coconutOil', 28]],
  moruCurry: [['curd', 245], ['ashGourd', 100], ['shallots', 20], ['coconutOil', 14]],
  tofuMatar: [['tofu', 200], ['peas', 110], ['onion', 110], ['tomato', 200], ['oil', 28]],
  eggBhurji: [['egg', 200], ['onion', 110], ['tomato', 100], ['oil', 14]],
  tofuBhurji: [['tofu', 200], ['onion', 110], ['tomato', 100], ['oil', 14]],
  alooGobi: [['potato', 300], ['cauliflower', 250], ['oil', 28]],
  rajma: [['kidneyBeans', 135], ['onion', 110], ['tomato', 200], ['oil', 28]],
  chapati: [['atta', 120], ['oil', 5], ['ghee', 10]],
  appam: [['whiteRice', 192], ['coconut', 40], ['sugar', 12.5]],
  puttu: [['riceFlour', 120], ['coconut', 40]],
  parippuCurry: [['moongDal', 100], ['coconut', 27], ['shallots', 20], ['coconutOil', 14], ['ghee', 5]],
  cherupayarCurry: [['greenGram', 100], ['coconut', 27], ['shallots', 30], ['coconutOil', 14]],
  erissery: [['pumpkin', 250], ['cowpeas', 45], ['coconut', 37], ['coconutOil', 14]],
  avial: [['mixedVeg', 300], ['coconut', 40], ['curd', 45], ['coconutOil', 14]],
  olan: [['ashGourd', 250], ['cowpeas', 45], ['coconutMilkThin', 120], ['coconutMilkThick', 60], ['coconutOil', 14]],
  vegStew: [['potato', 150], ['carrot', 60], ['beans', 40], ['peas', 35], ['onion', 70], ['coconutMilkThin', 240], ['coconutMilkThick', 120], ['coconutOil', 14]],
  sambar: [['toorDal', 50], ['mixedVeg', 200], ['tomato', 100], ['tamarind', 10], ['coconutOil', 14]],
  rasam: [['tomato', 100], ['tamarind', 6], ['coconutOil', 14]],
  ulliTheeyal: [['shallots', 150], ['coconut', 40], ['tamarind', 10], ['coconutOil', 28]],
  kadalaCurry: [['blackChickpeas', 100], ['coconut', 40], ['onion', 110], ['tomato', 70], ['coconutOil', 28]],
}

/** The servings the amounts and grams are written for. */
const RECIPE_SERVINGS = 2

/** Approximate nutrition for one serving of a recipe, rounded for display. */
export function perServing(recipeId: string): Nutrients | null {
  const parts = recipeGrams[recipeId]
  if (!parts) return null
  const sum: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, iron: 0, calcium: 0 }
  for (const [food, grams] of parts) {
    const fd = foods[food]
    for (const k of Object.keys(sum) as (keyof Nutrients)[]) sum[k] += (fd[k] * grams) / 100
  }
  const r = (n: number, step = 1) => Math.round(n / RECIPE_SERVINGS / step) * step
  return { kcal: r(sum.kcal, 5), protein: r(sum.protein), carbs: r(sum.carbs), fat: r(sum.fat), fiber: r(sum.fiber), iron: Math.round((sum.iron / RECIPE_SERVINGS) * 10) / 10, calcium: r(sum.calcium, 5) }
}

/**
 * For a future filter, e.g. "ready in 30 min with at least 20 g protein and 8 g fiber per serving".
 * A full meal adds the rice or chapati you serve it with.
 */
export function matchesGoal(n: Nutrients, minutes: number, goal: { maxMinutes?: number; minProtein?: number; minFiber?: number; maxKcal?: number }): boolean {
  return (
    (goal.maxMinutes === undefined || minutes <= goal.maxMinutes) &&
    (goal.minProtein === undefined || n.protein >= goal.minProtein) &&
    (goal.minFiber === undefined || n.fiber >= goal.minFiber) &&
    (goal.maxKcal === undefined || n.kcal <= goal.maxKcal)
  )
}

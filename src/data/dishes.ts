import type { Dish, Stage } from './types'

// All dishes are drafts: general versions, not any one family's or district's recipe.
export const dishes: Dish[] = [
  {
    id: 'plainDal', name: 'Plain toor dal', pattern: 'dal', region: 'Everyday',
    fills: { lentil: 'toor dal' }, ingredients: ['toor dal'], draft: true,
  },
  {
    id: 'dalTadka', name: 'Dal tadka', pattern: 'dalTadka', region: 'North India',
    fills: { lentil: 'toor or moong dal' }, ingredients: ['toor dal'], draft: true,
    overrides: { northTadka: 'Add garlic and dried red chilli to the tadka.' },
  },
  {
    id: 'cabbageThoran', name: 'Cabbage thoran', pattern: 'thoran', region: 'Kerala',
    fills: { veg: 'cabbage, shredded fine' }, ingredients: ['cabbage', 'coconut'], draft: true,
    overrides: { dryFinish: 'Cabbage cooks fast: about 5–6 minutes.' },
  },
  {
    id: 'beansThoran', name: 'Beans thoran', pattern: 'thoran', region: 'Kerala',
    fills: { veg: 'green beans, chopped small' }, ingredients: ['beans', 'coconut'], draft: true,
    overrides: { dryFinish: 'Beans need longer: sprinkle a little water, cover briefly, then finish lid off.' },
  },
  {
    id: 'beetrootThoran', name: 'Beetroot thoran', pattern: 'thoran', region: 'Kerala',
    fills: { veg: 'beetroot, grated' }, ingredients: ['beetroot', 'coconut'], draft: true,
    overrides: { coconut: 'Beetroot is sweet: a little more green chilli balances it.' },
  },
  {
    id: 'beansMezhukku', name: 'Beans mezhukkupuratti', pattern: 'mezhukkupuratti', region: 'Kerala',
    fills: { veg: 'green beans, cut into 1–2 cm pieces' }, ingredients: ['beans'], draft: true,
  },
  {
    id: 'eggRoast', name: 'Egg roast', pattern: 'masalaCurry', region: 'Kerala',
    fills: { main: 'boiled eggs' }, prep: ['egg'], ingredients: ['egg', 'onion', 'tomato'], draft: true,
    swaps: { northTadka: 'keralaTadka' },
    overrides: {
      bhuna: 'Lots of onion, cooked slowly. This is the heart of the dish.',
      liquid: 'Very little water: a thick masala that clings to the eggs.',
      finishing: 'Black pepper or garam masala, and fresh curry leaves.',
    },
  },
  {
    id: 'moruCurry', name: 'Moru curry', pattern: 'moru', region: 'Kerala',
    fills: { veg: 'ash gourd or cucumber (optional)' }, ingredients: ['curd'], draft: true,
    overrides: { keralaTadka: 'Add fenugreek seeds and shallots to the tempering.' },
  },
  {
    id: 'tofuMatar', name: 'Tofu matar', pattern: 'masalaCurry', region: 'North India',
    fills: { main: 'seared tofu and peas' }, prep: ['tofuPrep'], ingredients: ['tofu', 'peas', 'onion', 'tomato'], draft: true,
    overrides: { finishing: 'Kasuri methi crushed between the palms, and garam masala.' },
  },
  {
    id: 'eggBhurji', name: 'Egg bhurji', pattern: 'bhurji', region: 'North India',
    fills: { main: 'beaten eggs' }, prep: ['scramble'], ingredients: ['egg', 'onion', 'tomato'], draft: true,
  },
  {
    id: 'tofuBhurji', name: 'Tofu bhurji', pattern: 'bhurji', region: 'North India',
    fills: { main: 'crumbled tofu' }, prep: ['tofuPrep', 'scramble'], ingredients: ['tofu', 'onion', 'tomato'], draft: true,
    overrides: { scramble: 'A pinch of turmeric and kala namak gives an egg-like taste.' },
  },
  {
    id: 'alooGobi', name: 'Aloo gobi', pattern: 'sabzi', region: 'North India',
    fills: { veg: 'potato and cauliflower' }, ingredients: ['potato', 'cauliflower'], draft: true,
    overrides: { dryFinish: 'Potato goes in first: it takes longer than cauliflower.' },
  },
  {
    id: 'rajma', name: 'Rajma', pattern: 'masalaCurry', region: 'North India',
    fills: { main: 'soaked, pressure-cooked kidney beans' }, prep: ['pressure'], ingredients: ['kidney beans', 'onion', 'tomato'], draft: true,
    overrides: { liquid: 'Use the bean cooking water; mash a few beans to thicken.' },
  },
]

export const dishById = Object.fromEntries(dishes.map((d) => [d.id, d]))

export const stages: Stage[] = [
  { n: 1, title: 'Foundations', idea: 'Heat, salt, prep, pressure cooker, through one real dish.', dishes: ['plainDal'] },
  { n: 2, title: 'Tempering', idea: 'Two tadkas, two first wins.', dishes: ['dalTadka', 'cabbageThoran'] },
  { n: 3, title: 'Kerala dry', idea: 'A dish is a template: swap the vegetable, keep the method.', dishes: ['beansThoran', 'beetrootThoran', 'beansMezhukku'] },
  { n: 4, title: 'The bridge', idea: 'Egg roast teaches onion bhuna, the same base North curries need.', dishes: ['eggRoast'] },
  { n: 5, title: 'Kerala wet', idea: 'Gentle heat: curd that doesn’t split.', dishes: ['moruCurry'] },
  { n: 6, title: 'North masala', idea: 'Reuse the base you already own.', dishes: ['tofuMatar', 'eggBhurji', 'tofuBhurji', 'alooGobi', 'rajma'] },
  { n: 7, title: 'Finishing and fixing', idea: 'Taste, diagnose, adjust. Then write your own dishes.', dishes: [] },
]

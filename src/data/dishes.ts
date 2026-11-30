import type { Dish, DishGroup, Stage } from './types'

// All dishes are drafts: general versions, not any one family's or district's recipe.
// Amounts are for 2 servings. Taste and adjust: spice levels vary.
const KERALA_TEMPER = ['{1} tbsp coconut oil', '{½} tsp mustard seeds', '{1} dried red chilli', '{1} sprig curry leaves']
const THORAN_COCONUT = ['{⅓} cup grated coconut', '{1} green chilli', '{1} small clove garlic', '{¼} tsp turmeric', '{¼} tsp cumin seeds (optional)', 'Salt to taste']

export const dishes: Dish[] = [
  {
    id: 'whiteRice', name: 'Everyday white rice', pattern: 'rice', region: 'Everyday', group: 'rice',
    fills: { grain: 'Sona Masoori (everyday white rice)' }, ingredients: ['white rice'], draft: true,
    amounts: ['{½} cup Sona Masoori rice', '{1} cup water', 'Pinch of salt (optional)'],
    time: { total: 30, active: 5 },
    timers: [{ label: 'Soak (optional)', min: 10 }, { label: 'Cook, lid on', min: 15 }, { label: 'Rest', min: 5 }],
    steps: {
      rinseSoak: ['Rinse in a bowl of water, swirl, pour off; repeat 2–3 times', 'Soak in fresh water for 10 minutes (optional: you can skip it)', 'Drain well'],
      absorption: ['Boil the water (2 parts water to 1 part rice) with a pinch of salt', 'Add the drained rice, lid on, lowest heat', 'Cook about 15 minutes without stirring or lifting the lid', 'Turn off the heat and rest 5 minutes, lid on', 'Fluff gently with a fork'],
    },
    overrides: { absorption: 'In a pressure cooker instead: 1 part rice to 2½ parts water, 2–3 whistles.' },
    serveWith: ['plainDal', 'dalTadka', 'moruCurry'],
  },
  {
    id: 'basmatiRice', name: 'Basmati rice', pattern: 'rice', region: 'Everyday', group: 'rice',
    fills: { grain: 'basmati rice' }, ingredients: ['basmati rice'], draft: true,
    amounts: ['{½} cup basmati rice', '{¾} cup water (for soaked rice)', 'Pinch of salt', '{½} tsp ghee or oil (optional)'],
    time: { total: 45, active: 5 },
    timers: [{ label: 'Soak', min: 20 }, { label: 'Cook, lid on', min: 12 }, { label: 'Rest', min: 5 }],
    steps: {
      rinseSoak: ['Rinse in a bowl of water, swirl, pour off; repeat 3–4 times', 'Soak in fresh water for 20–30 minutes', 'Drain well'],
      absorption: ['Boil the water (1½ parts water to 1 part soaked rice) with a pinch of salt', 'Add the drained rice, lid on, lowest heat', 'Cook about 12 minutes without stirring or lifting the lid', 'Turn off the heat and rest 5–10 minutes, lid on', 'Fluff gently with a fork'],
    },
    serveWith: ['plainDal', 'dalTadka', 'rajma'],
  },
  {
    id: 'mattaRice', name: 'Kerala matta rice', pattern: 'rice', region: 'Kerala', group: 'rice',
    fills: { grain: 'Kerala matta (red) rice' }, ingredients: ['matta rice'], draft: true,
    swaps: { absorption: 'boilDrain' },
    amounts: ['{½} cup matta rice', 'About {4} cups water', 'Pinch of salt'],
    time: { total: 70, active: 10 },
    timers: [{ label: 'Soak', min: 30 }, { label: 'Boil, then test', min: 30 }, { label: 'Rest, lid on', min: 5 }],
    steps: {
      rinseSoak: ['Rinse in a bowl of water, swirl, pour off; repeat 3–4 times', 'Soak in fresh water for at least 30 minutes (longer is fine, and it cooks faster)', 'Drain well'],
    },
    overrides: { boilDrain: 'Many Kerala homes pressure-cook matta rice to save time; boiling first teaches you what “done” looks like.' },
    serveWith: ['plainDal', 'moruCurry', 'cabbageThoran'],
  },
  {
    id: 'plainDal', name: 'Plain toor dal', pattern: 'dal', region: 'Everyday',
    fills: { lentil: 'toor dal' }, ingredients: ['toor dal'], draft: true, serveWith: ['rice'],
    amounts: ['{½} cup toor dal', '{1½} cups water', '{¼} tsp turmeric', 'Salt to taste'],
    time: { total: 30, active: 5 },
    timers: [{ label: 'Pressure cook', min: 15 }],
    overrides: { pressure: 'Roughly 3–4 whistles, then let the pressure drop on its own.' },
  },
  {
    id: 'dalTadka', name: 'Dal tadka', pattern: 'dalTadka', region: 'North India',
    fills: { lentil: 'toor or moong dal' }, ingredients: ['toor dal'], draft: true, serveWith: ['rice', 'chapati'],
    amounts: ['{½} cup toor or moong dal', '{1½} cups water', '{¼} tsp turmeric', '{1} tbsp ghee', '{1} tsp cumin seeds', 'Pinch of hing', '{2} cloves garlic, sliced', '{1} dried red chilli', '{¼} tsp chilli powder (optional)', 'Coriander leaves', 'Salt to taste'],
    time: { total: 35, active: 10 },
    timers: [{ label: 'Pressure cook', min: 15 }, { label: 'Tadka', min: 1 }],
    overrides: { northTadka: 'Add garlic and dried red chilli to the tadka. Pour it over the dal right away.' },
  },
  {
    id: 'cabbageThoran', name: 'Cabbage thoran', pattern: 'thoran', region: 'Kerala',
    fills: { veg: 'cabbage, shredded fine' }, ingredients: ['cabbage', 'coconut'], draft: true, serveWith: ['mattaRice', 'moruCurry'],
    amounts: ['{250} g cabbage, shredded fine', ...KERALA_TEMPER, ...THORAN_COCONUT],
    time: { total: 20, active: 20 },
    timers: [{ label: 'Cook cabbage', min: 6 }, { label: 'Coconut toss', min: 2 }],
    overrides: { dryFinish: 'Cabbage cooks fast: about 5–6 minutes.' },
  },
  {
    id: 'beansThoran', name: 'Beans thoran', pattern: 'thoran', region: 'Kerala',
    fills: { veg: 'green beans, chopped small' }, ingredients: ['beans', 'coconut'], draft: true, serveWith: ['mattaRice', 'moruCurry'],
    amounts: ['{250} g green beans, chopped small', ...KERALA_TEMPER, ...THORAN_COCONUT],
    time: { total: 30, active: 30 },
    timers: [{ label: 'Cook beans', min: 10 }, { label: 'Coconut toss', min: 2 }],
    overrides: { dryFinish: 'Beans need longer: sprinkle a little water, cover briefly, then finish lid off.' },
  },
  {
    id: 'beetrootThoran', name: 'Beetroot thoran', pattern: 'thoran', region: 'Kerala',
    fills: { veg: 'beetroot, grated' }, ingredients: ['beetroot', 'coconut'], draft: true, serveWith: ['mattaRice', 'moruCurry'],
    amounts: ['{2} medium beetroot (about {250} g), grated', ...KERALA_TEMPER, ...THORAN_COCONUT.map((a) => (a === '{1} green chilli' ? '{2} green chillies' : a))],
    time: { total: 25, active: 25 },
    timers: [{ label: 'Cook beetroot', min: 8 }, { label: 'Coconut toss', min: 2 }],
    overrides: { coconut: 'Beetroot is sweet: a little more green chilli balances it.' },
  },
  {
    id: 'beansMezhukku', name: 'Beans mezhukkupuratti', pattern: 'mezhukkupuratti', region: 'Kerala',
    fills: { veg: 'green beans, cut into 1–2 cm pieces' }, ingredients: ['beans'], draft: true, serveWith: ['mattaRice', 'moruCurry'],
    amounts: ['{250} g green beans, cut into 1–2 cm pieces', ...KERALA_TEMPER, '{2} shallots, sliced (optional)', '{¼} tsp turmeric', '{½} tsp crushed dried chilli', 'Salt to taste'],
    time: { total: 30, active: 25 },
    timers: [{ label: 'Slow roast', min: 15 }],
  },
  {
    id: 'eggRoast', name: 'Egg roast', pattern: 'masalaCurry', region: 'Kerala',
    fills: { main: 'boiled eggs' }, prep: ['egg'], ingredients: ['egg', 'onion', 'tomato'], draft: true, serveWith: ['appam', 'chapati', 'mattaRice'],
    swaps: { northTadka: 'keralaTadka' },
    amounts: ['{4} eggs', '{2} large onions, thinly sliced', '{1} tomato, chopped', '{1} tsp ginger-garlic paste', '{1} green chilli, slit', '{1} tsp Kashmiri chilli powder', '{1} tsp coriander powder', '{¼} tsp turmeric', '{½} tsp garam masala or black pepper', '{2} tbsp coconut oil', '{½} tsp mustard seeds', '{1} sprig curry leaves', 'Salt to taste'],
    time: { total: 45, active: 35 },
    timers: [{ label: 'Boil eggs', min: 10 }, { label: 'Brown onions', min: 15 }, { label: 'Simmer with eggs', min: 5 }],
    overrides: {
      bhuna: 'Lots of onion, cooked slowly. This is the heart of the dish.',
      liquid: 'Very little water: a thick masala that clings to the eggs.',
      finishing: 'Black pepper or garam masala, and fresh curry leaves.',
    },
  },
  {
    id: 'moruCurry', name: 'Moru curry', pattern: 'moru', region: 'Kerala',
    fills: { veg: 'ash gourd or cucumber (optional)' }, ingredients: ['curd'], draft: true, serveWith: ['mattaRice', 'cabbageThoran'],
    amounts: ['{1} cup curd, whisked with {½} cup water', '{¼} tsp turmeric', '{1} green chilli, slit', '{½} inch ginger, crushed', '{100} g ash gourd or cucumber, cubed (optional)', '{1} tbsp coconut oil', '{½} tsp mustard seeds', '{¼} tsp fenugreek seeds', '{2} shallots, sliced', '{1} dried red chilli', '{1} sprig curry leaves', 'Salt to taste'],
    time: { total: 20, active: 15 },
    timers: [{ label: 'Cook vegetable', min: 6 }, { label: 'Warm curd gently', min: 4 }],
    overrides: { keralaTadka: 'Add fenugreek seeds and shallots to the tempering. Pour it over the curry at the end.' },
  },
  {
    id: 'tofuMatar', name: 'Tofu matar', pattern: 'masalaCurry', region: 'North India',
    fills: { main: 'seared tofu and peas' }, prep: ['tofuPrep'], ingredients: ['tofu', 'peas', 'onion', 'tomato'], draft: true, serveWith: ['chapati', 'basmatiRice'],
    amounts: ['{200} g firm tofu', '{¾} cup peas', '{1} onion, finely chopped', '{2} tomatoes, puréed or chopped', '{1} tsp ginger-garlic paste', '{1} tsp cumin seeds', '{¼} tsp turmeric', '{1} tsp coriander powder', '{1} tsp Kashmiri chilli powder', '{½} tsp garam masala', '{1} tsp kasuri methi', '{2} tbsp oil', 'Salt to taste'],
    time: { total: 45, active: 30 },
    timers: [{ label: 'Press tofu', min: 15 }, { label: 'Brown onions', min: 10 }, { label: 'Simmer', min: 10 }],
    overrides: { finishing: 'Kasuri methi crushed between the palms, and garam masala.' },
  },
  {
    id: 'eggBhurji', name: 'Egg bhurji', pattern: 'bhurji', region: 'North India',
    fills: { main: 'beaten eggs' }, prep: ['scramble'], ingredients: ['egg', 'onion', 'tomato'], draft: true, serveWith: ['chapati'],
    amounts: ['{4} eggs, beaten', '{1} onion, finely chopped', '{1} tomato, finely chopped', '{1} green chilli, chopped', '{½} tsp cumin seeds', '{¼} tsp turmeric', '{½} tsp chilli powder', '{1} tbsp oil or butter', 'Coriander leaves', 'Salt to taste'],
    time: { total: 20, active: 20 },
    timers: [{ label: 'Onion + tomato', min: 8 }, { label: 'Scramble', min: 2 }],
  },
  {
    id: 'tofuBhurji', name: 'Tofu bhurji', pattern: 'bhurji', region: 'North India',
    fills: { main: 'crumbled tofu' }, prep: ['tofuPrep', 'scramble'], ingredients: ['tofu', 'onion', 'tomato'], draft: true, serveWith: ['chapati'],
    amounts: ['{200} g firm tofu, pressed and crumbled', '{1} onion, finely chopped', '{1} tomato, finely chopped', '{1} green chilli, chopped', '{½} tsp cumin seeds', '{¼} tsp turmeric', '{½} tsp chilli powder', 'Pinch of kala namak', '{1} tbsp oil', 'Coriander leaves', 'Salt to taste'],
    time: { total: 30, active: 15 },
    timers: [{ label: 'Press tofu', min: 15 }, { label: 'Onion + tomato', min: 8 }, { label: 'Scramble', min: 3 }],
    overrides: { scramble: 'A pinch of turmeric and kala namak gives an egg-like taste.' },
  },
  {
    id: 'alooGobi', name: 'Aloo gobi', pattern: 'sabzi', region: 'North India',
    fills: { veg: 'potato and cauliflower' }, ingredients: ['potato', 'cauliflower'], draft: true, serveWith: ['chapati', 'dalTadka'],
    amounts: ['{2} potatoes, cubed', '{½} small cauliflower (about {250} g), in florets', '{1} tsp cumin seeds', '{½} inch ginger, grated', '{¼} tsp turmeric', '{1} tsp coriander powder', '{½} tsp chilli powder', '{½} tsp amchur or a squeeze of lemon', '{½} tsp garam masala', '{2} tbsp oil', 'Salt to taste'],
    time: { total: 35, active: 25 },
    timers: [{ label: 'Potatoes', min: 8 }, { label: 'With cauliflower', min: 12 }],
    overrides: { dryFinish: 'Potato goes in first: it takes longer than cauliflower.' },
  },
  {
    id: 'rajma', name: 'Rajma', pattern: 'masalaCurry', region: 'North India',
    fills: { main: 'soaked, pressure-cooked kidney beans' }, prep: ['pressure'], ingredients: ['kidney beans', 'onion', 'tomato'], draft: true, serveWith: ['basmatiRice'],
    amounts: ['{¾} cup dried rajma, soaked overnight', '{1} bay leaf', '{1} onion, finely chopped', '{2} tomatoes, puréed', '{1} tsp ginger-garlic paste', '{1} tsp cumin seeds', '{¼} tsp turmeric', '{1} tsp coriander powder', '{1} tsp Kashmiri chilli powder', '{½} tsp garam masala', '{2} tbsp oil', 'Salt to taste'],
    time: { total: 60, active: 30, ahead: 'Soak the beans overnight' },
    timers: [{ label: 'Pressure cook beans', min: 25 }, { label: 'Brown onions', min: 10 }, { label: 'Simmer', min: 15 }],
    overrides: {
      pressure: 'Beans must be completely soft. Undercooked kidney beans are not safe to eat.',
      liquid: 'Use the bean cooking water; mash a few beans to thicken.',
    },
  },
  {
    id: 'chapati', name: 'Chapati', pattern: 'flatbread', region: 'North India',
    fills: { flour: 'atta (whole wheat flour)' }, ingredients: ['atta'], draft: true,
    amounts: ['{1} cup atta, plus extra for dusting', 'About {⅓–½} cup water, added slowly', 'Pinch of salt', '{1} tsp oil (optional, for softer dough)', 'Ghee to brush (optional)', 'Makes {5–6}'],
    time: { total: 50, active: 30 },
    timers: [{ label: 'Rest dough', min: 20 }, { label: 'Each chapati', min: 1 }],
    serveWith: ['dalTadka', 'tofuMatar', 'eggBhurji'],
  },
  {
    id: 'appam', name: 'Appam', pattern: 'fermentedPancake', region: 'Kerala',
    fills: { batter: 'rice and coconut batter' }, ingredients: ['raw rice', 'coconut'], draft: true,
    amounts: ['{1} cup raw rice, soaked 4–6 hours', '{½} cup grated coconut', '{2} tbsp cooked rice', '{½} tsp instant yeast', '{1} tbsp sugar', 'Salt to taste', 'Water to grind (about {¾} cup)', 'Makes {8–10}'],
    time: { total: 30, active: 25, ahead: 'Soak rice 4–6 h, then ferment the batter overnight' },
    timers: [{ label: 'Soak rice', min: 240 }, { label: 'Ferment', min: 480 }, { label: 'Each appam', min: 2 }],
    overrides: { ferment: 'Traditionally made with toddy (palm wine) or homemade starter; yeast is the easy modern route.' },
    serveWith: ['eggRoast'],
  },
  {
    id: 'puttu', name: 'Puttu', pattern: 'steamed', region: 'Kerala',
    fills: { flour: 'roasted rice flour (puttu podi)' }, ingredients: ['rice flour', 'coconut'], draft: true,
    amounts: ['{1} cup puttu podi (roasted rice flour)', 'About {⅓} cup water with {¼} tsp salt, added slowly', '{½} cup grated coconut', 'A puttu maker (puttu kutti), or a steamer with a small cup'],
    time: { total: 25, active: 15 },
    timers: [{ label: 'Rest flour', min: 10 }, { label: 'Steam', min: 7 }],
    serveWith: ['eggRoast'],
  },
]

export const dishById = Object.fromEntries(dishes.map((d) => [d.id, d]))

export const groups: DishGroup[] = [
  {
    id: 'rice',
    name: 'Rice',
    blurb: 'Pick the rice you eat: everyday white (Sona Masoori), Kerala matta, or basmati. Cook any one to move on.',
    variants: ['whiteRice', 'mattaRice', 'basmatiRice'],
  },
]
export const groupById = Object.fromEntries(groups.map((g) => [g.id, g]))

export const stages: Stage[] = [
  { n: 1, title: 'Foundations', idea: 'Heat, salt, prep, pressure cooker, rice. Your first full meal: dal and rice.', dishes: ['plainDal', 'rice'] },
  { n: 2, title: 'Tempering', idea: 'Two tadkas, two first wins.', dishes: ['dalTadka', 'cabbageThoran'] },
  { n: 3, title: 'Kerala dry', idea: 'A dish is a template: swap the vegetable, keep the method.', dishes: ['beansThoran', 'beetrootThoran', 'beansMezhukku'] },
  { n: 4, title: 'The bridge', idea: 'Egg roast teaches onion browning, the same base North curries need.', dishes: ['eggRoast'] },
  { n: 5, title: 'Kerala curries', idea: 'Gentle heat: curd that doesn’t split. Rice, thoran and moru curry make a Kerala meal.', dishes: ['moruCurry'] },
  { n: 6, title: 'Chapati', idea: 'Dough, rolling, a hot tawa. Practice makes them round; even thickness makes them puff.', dishes: ['chapati'] },
  { n: 7, title: 'North masala', idea: 'Reuse the base you already own. Eat it with chapati.', dishes: ['tofuMatar', 'eggBhurji', 'tofuBhurji', 'alooGobi', 'rajma'] },
  { n: 8, title: 'Kerala breakfasts', idea: 'Planning ahead: batter that ferments overnight, flour that steams.', dishes: ['appam', 'puttu'] },
  { n: 9, title: 'Finishing and fixing', idea: 'Taste, diagnose, adjust. Use the Fix it guide, then write your own dishes.', dishes: [] },
]

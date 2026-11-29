import type { Pattern } from './types'

const t = (technique: string) => ({ technique })
const slot = (slot: string, label: string) => ({ slot, label })

export const patterns: Pattern[] = [
  {
    id: 'dal',
    name: 'Plain Dal',
    summary: 'Lentils, water, turmeric, salt. The first thing to cook.',
    pipeline: [t('miseenplace'), slot('lentil', 'lentil'), t('pressure'), t('salt')],
    rules: ['Ratio first: measure the water', 'Salt after cooking'],
    slots: { lentil: ['lentil'] },
    credits: ['north', 'kerala'],
  },
  {
    id: 'dalTadka',
    name: 'Dal Tadka',
    summary: 'Plain dal with a tadka poured over it. Your first “wow” dish.',
    pipeline: [t('miseenplace'), slot('lentil', 'lentil'), t('pressure'), t('northTadka'), t('finishing')],
    rules: ['The tadka goes in last, so it stays loud'],
    slots: { lentil: ['lentil'] },
    credits: ['north'],
  },
  {
    id: 'thoran',
    name: 'Thoran',
    summary: 'Kerala dry stir-fry: tempering, any finely cut vegetable, coconut.',
    pipeline: [t('miseenplace'), t('keralaTadka'), slot('veg', 'vegetable, cut fine'), t('salt'), t('coconut'), t('dryFinish')],
    rules: ['Cut the vegetable fine and even', 'Salt late, lid off'],
    slots: { veg: ['veg'] },
    credits: ['kerala'],
  },
  {
    id: 'mezhukkupuratti',
    name: 'Mezhukkupuratti',
    summary: 'Kerala slow dry fry: vegetables roasted in a little oil.',
    pipeline: [t('miseenplace'), t('keralaTadka'), slot('veg', 'vegetable, even pieces'), t('salt'), t('slowFry')],
    rules: ['Low heat, patience', 'Even pieces cook evenly'],
    slots: { veg: ['veg'] },
    credits: ['kerala'],
  },
  {
    id: 'moru',
    name: 'Moru Curry',
    summary: 'Seasoned buttermilk curry, warmed gently and tempered on top.',
    pipeline: [t('miseenplace'), slot('veg', 'vegetable (optional)'), t('curd'), t('keralaTadka'), t('salt')],
    rules: ['Never boil the curd'],
    slots: { veg: ['veg'] },
    credits: ['kerala'],
  },
  {
    id: 'sabzi',
    name: 'Dry Sabzi',
    summary: 'North Indian dry vegetable: tadka, vegetable, spices, dry finish.',
    pipeline: [t('miseenplace'), t('northTadka'), slot('veg', 'vegetable'), t('salt'), t('dryFinish'), t('finishing')],
    rules: ['Don’t crowd the pan'],
    slots: { veg: ['veg'] },
    credits: ['north'],
  },
  {
    id: 'masalaCurry',
    name: 'Masala Curry',
    summary: 'Tadka, onion bhuna, tomato and spices, then the main ingredient and liquid.',
    pipeline: [
      t('miseenplace'),
      t('northTadka'),
      t('bhuna'),
      t('tomato'),
      slot('main', 'main ingredient'),
      t('liquid'),
      t('finishing'),
    ],
    rules: ['The base must be ready (oil separates) before water goes in'],
    slots: { main: ['protein', 'legume', 'veg'] },
    credits: ['north', 'currymap'],
  },
  {
    id: 'bhurji',
    name: 'Bhurji',
    summary: 'A short masala base with a soft scramble folded in.',
    pipeline: [t('miseenplace'), t('northTadka'), t('bhuna'), t('tomato'), slot('main', 'egg or tofu'), t('finishing')],
    rules: ['Base first, scramble last, gentle heat'],
    slots: { main: ['protein'] },
    credits: ['north'],
  },
]

export const patternById = Object.fromEntries(patterns.map((p) => [p.id, p]))

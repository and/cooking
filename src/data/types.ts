// The model, in engineering terms:
//   Technique  = a reusable function. Learn it once, use it everywhere.
//   Pattern    = an abstract class: a pipeline of techniques with open slots.
//   Dish       = a subclass of a pattern: slots filled, some steps swapped or overridden.
//   CookLog    = an instance: one real time you cooked the dish, with its own score and note.
// Patterns are built by composition (a pipeline of techniques), not by deep
// inheritance, because real dishes belong to several families at once.

export type CreditId = string

/** A photo in public/photos/. Always with alt text and a credit. */
export interface Photo {
  /** File name inside public/photos/, e.g. "avial.webp". */
  src: string
  alt: string
  credit: string
  width: number
  height: number
}

export interface Question {
  q: string
  options: string[]
  right: number
  explain: string
}

export interface Technique {
  id: string
  /** Plain English, no jargon. */
  name: string
  /** The traditional or technical term, shown under the plain name. */
  aka?: string
  family: 'foundation' | 'tempering' | 'base' | 'finish' | 'prep' | 'staple'
  why: string
  steps: string[]
  doneWhen: string
  failures: Record<string, string> // symptom -> fix
  /** What "done" looks like. Keys: `done` (and any other label you like). */
  photos?: Record<string, Photo>
  /** Asked only after the technique has been taught in the lesson. */
  questions: Question[]
  credits?: CreditId[]
}

/** A pipeline step: either a technique, or an open slot the dish fills. */
/** `does`: the cook-mode instruction for this slot; {fill} is replaced with what the dish puts in. */
export type Step = { technique: string } | { slot: string; label: string; does?: string }

export interface Pattern {
  id: string
  name: string
  summary: string
  pipeline: Step[]
  rules: string[]
  /** Which ingredient tags each slot accepts (used by the Fridge view). */
  slots: Record<string, string[]>
  credits?: CreditId[]
}

export interface Dish {
  id: string
  name: string
  pattern: string
  region: 'Kerala' | 'North India' | 'Everyday'
  fills: Record<string, string>
  /** Prep techniques the slot ingredients need, run where the slot sits. */
  prep?: string[]
  /** Replace a technique in the pattern's pipeline: original id -> new id. */
  swaps?: Record<string, string>
  /** Pots, pans and tools to get out before starting: ids from data/equipment.ts. */
  equipment: string[]
  /** Extra, recipe-specific advice for a cookware item (equipment id -> note), e.g. stovetop times without a pressure cooker. */
  equipmentNotes?: Record<string, string>
  /** Replace a technique's steps with this dish's exact steps (e.g. its own soak time). */
  steps?: Record<string, string[]>
  /** Extra notes that change how a step is done for this dish. */
  overrides?: Record<string, string>
  /** Fridge matching keys. */
  ingredients: string[]
  /** Quantities for 2 servings. */
  amounts: string[]
  timers: { label: string; min: number }[]
  /** What one person's share looks like, in everyday terms ("1 katori", "3 chapatis"). */
  portion: string
  /** Minutes on the day: total from start to plate, and hands-on. `ahead` = waiting done the day before (soak, ferment). */
  time: { total: number; active: number; ahead?: string }
  /** Variants of one thing (e.g. rice) share a group and show as one card on the path. */
  group?: string
  /** Dishes to eat it with, to make a meal. */
  serveWith?: string[]
  draft: boolean
  /** Set once a person who cooks this has checked it. Shown as a badge in the lesson. */
  reviewed?: { by: string; date: string; notes?: string }
  /** The finished dish. */
  photo?: Photo
  /** The name in another language, shown beside the title. Supplied by someone who speaks it. */
  localName?: { text: string; lang: 'ml' | 'hi' | 'ta' | 'kn' | 'te' }
}

export interface Stage {
  n: number
  title: string
  idea: string
  dishes: string[]
}

export interface Credit {
  id: string
  concept: string
  who: string
  work: string
  url?: string
  note?: string
}

export interface GlossaryEntry {
  term: string
  /** Other spellings or forms to match in text. */
  match?: string[]
  meaning: string
}

export interface DishGroup {
  id: string
  name: string
  blurb: string
  /** First is the default. */
  variants: string[]
}

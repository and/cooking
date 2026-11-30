import { describe, expect, it } from 'vitest'
import { dishById, dishes, groupById, stages } from './data/dishes'
import { equipmentById } from './data/equipment'
import { foods, matchesGoal, perServing, recipeGrams } from './data/nutrition'
import { glossary } from './data/glossary'
import { MEASURES_NOTE } from './data/measures'
import { techniques } from './data/techniques'
import { resolve, stepsFor, techniquesFor } from './engine'
import { gate, getActivePath, neededToOpenNext, stageProgress, dietAllows, doneSet, pathFor, pathTotals, setActivePath, learningOrder, cookAgain, cookedSet, dishStatus, learnedSet, lessonQuestions, migrateOldLogs, stageOpen, upNext, type CookLog } from './progress'

const log = (dishId: string, date = '2026-11-29T10:00:00Z', fixNext = ''): CookLog => ({ dishId, date, taste: 3, texture: 3, signs: 3, fixNext })

describe('content completeness', () => {
  it('every dish has amounts and at least one timer', () => {
    for (const d of dishes) {
      expect(d.amounts.length, d.id).toBeGreaterThan(2)
      expect(d.timers.length, d.id).toBeGreaterThan(0)
    }
  })
  it('every dish lists its cookware', () => {
    for (const d of dishes) {
      expect(d.equipment.length, d.id).toBeGreaterThan(0)
      for (const id of d.equipment) expect(equipmentById[id], `${d.id}: ${id}`).toBeTruthy()
    }
  })
  it('no cook step says a bare "Add the …" without saying where', () => {
    for (const d of dishes) for (const s of resolve(d)) if (s.kind === 'slot') expect(s.does, `${d.id}`).not.toBe(`Add the ${s.fill}`)
  })
  it('every dish has a sensible time', () => {
    for (const d of dishes) {
      expect(d.time.total, d.id).toBeGreaterThan(0)
      expect(d.time.active, d.id).toBeLessThanOrEqual(d.time.total)
    }
  })
  it('every technique has a valid question', () => {
    for (const t of techniques) {
      expect(t.questions.length, t.id).toBeGreaterThan(0)
      for (const q of t.questions) expect(q.options[q.right], `${t.id}: ${q.q}`).toBeTruthy()
    }
  })
  it('every dish lesson has at least 2 check questions', () => {
    for (const d of dishes) expect(lessonQuestions(d, new Set()).length, d.id).toBeGreaterThanOrEqual(2)
  })
  it('glossary terms are unique', () => {
    const all = glossary.flatMap((g) => [g.term, ...(g.match ?? [])].map((w) => w.toLowerCase()))
    expect(new Set(all).size).toBe(all.length)
  })
  it('technique names are plain English (jargon goes in aka)', () => {
    for (const t of techniques) expect(t.name.toLowerCase(), t.id).not.toMatch(/mise en place|tadka|bhuna/)
  })
})

describe('real progress', () => {
  it('nothing is learned before you cook', () => {
    expect(learnedSet([], []).size).toBe(0)
  })
  it('cooking a dish teaches all its techniques', () => {
    const l = learnedSet([log('cabbageThoran')], [])
    for (const t of techniquesFor(dishById.cabbageThoran)) expect(l.has(t)).toBe(true)
  })
  it('a dish marked "I already know this" counts as done and teaches its techniques', () => {
    const done = doneSet([], ['plainDal', 'whiteRice'])
    expect(stageOpen(2, done)).toBe(true)
    expect(upNext(done)?.id).toBe('dalTadka')
    expect(learnedSet([], [], ['plainDal']).has('pressure')).toBe(true)
  })
  it('"I already know this" counts too', () => {
    expect(learnedSet([], ['heat']).has('heat')).toBe(true)
  })
})

describe('path', () => {
  it('starts with stage 1 open and plain dal up next', () => {
    expect(stageOpen(1, new Set())).toBe(true)
    expect(stageOpen(2, new Set())).toBe(false)
    expect(upNext(new Set())?.id).toBe('plainDal')
  })
  it('status: cooked, next, open, locked', () => {
    const c = cookedSet([log('plainDal')])
    expect(dishStatus(dishById.plainDal, c)).toBe('cooked')
    expect(dishStatus(dishById.whiteRice, c)).toBe('next')
    expect(dishStatus(dishById.mattaRice, c)).toBe('next')
    expect(dishStatus(dishById.dalTadka, c)).toBe('open') // half of stage 1 is done
    expect(dishStatus(dishById.eggRoast, c)).toBe('locked')
  })
  it('nothing is up next once every dish is cooked', () => {
    expect(upNext(new Set(dishes.map((d) => d.id)))).toBeNull()
  })
  it('rice is one item: cooking any variant counts', () => {
    expect(stageProgress(1, new Set(['basmatiRice']))).toMatchObject({ done: 1, total: 2 })
    expect(stageProgress(1, new Set(['basmatiRice', 'mattaRice']))).toMatchObject({ done: 1, total: 2 })
    expect(upNext(new Set(['plainDal']))?.id).toBe('whiteRice')
  })
})

describe('unlocking at half', () => {
  it('needs half the stage rounded up, and at least one', () => {
    expect([0, 1, 2, 3, 4, 5].map(neededToOpenNext)).toEqual([0, 1, 1, 2, 2, 3])
  })
  it('a 2-item stage opens the next after 1 recipe', () => {
    // Stage 1 = plain dal + rice
    expect(stageOpen(2, new Set(['plainDal']))).toBe(true)
    expect(stageOpen(2, new Set(['mattaRice']))).toBe(true)
    expect(stageOpen(2, new Set())).toBe(false)
  })
  it('a 1-item stage needs that 1 recipe', () => {
    // Kerala-only: stage 2 (Tempering) has just cabbage thoran
    setActivePath(pathFor(['kerala'], 'egg'))
    const tempering = getActivePath()[1]
    expect(tempering.dishes).toEqual(['cabbageThoran'])
    expect(stageOpen(3, new Set(['plainDal']))).toBe(false)
    expect(stageOpen(3, new Set(['plainDal', 'cabbageThoran']))).toBe(true)
    setActivePath(stages)
  })
  it('a 4-item stage needs 2', () => {
    const coconut = stages.find((s) => s.title === 'Coconut curries')!
    expect(coconut.dishes).toHaveLength(4)
    const opens = (cooked: string[]) => stageOpen(coconut.n + 1, new Set(['plainDal', 'dalTadka', 'beansThoran', 'beetrootThoran', ...cooked]))
    expect(opens(['parippuCurry'])).toBe(false)
    expect(opens(['parippuCurry', 'avial'])).toBe(true)
  })
  it('a stage only opens if the one before it was open', () => {
    // Even with everything in stage 3 cooked, stage 4 stays shut until stage 2 and 3 are open
    const onlyStage3 = new Set(stages[2].dishes)
    expect(stageOpen(4, onlyStage3)).toBe(false)
  })
  it('says why a stage is locked, in terms of what to cook', () => {
    const g = gate(3, new Set(['plainDal']))
    expect(g).toMatchObject({ stageTitle: 'Tempering', more: 1 })
    expect(g!.options.map((o) => o.name)).toContain('Dal tadka')
    expect(gate(2, new Set(['plainDal']))).toBeNull()
  })
  it('up next stays on the earliest uncooked recipe, even when the next stage is open', () => {
    expect(upNext(new Set(['plainDal']))?.id).toBe('whiteRice')
    expect(upNext(new Set(['plainDal', 'whiteRice']))?.id).toBe('dalTadka')
  })
  it('works on a single-cuisine path', () => {
    setActivePath(pathFor(['north'], 'egg'))
    expect(upNext(new Set(['plainDal', 'whiteRice']))?.id).toBe('dalTadka')
    expect(upNext(new Set(['plainDal', 'whiteRice', 'dalTadka']))?.id).toBe('chapati')
    setActivePath(stages)
  })
})

describe('lessons', () => {
  it('asks about new techniques first', () => {
    const learned = learnedSet([log('cabbageThoran')], [])
    const qs = lessonQuestions(dishById.beansMezhukku, learned)
    expect(qs[0].technique).toBe('slowFry')
  })
  it('asks one question per technique before repeating a technique', () => {
    const qs = lessonQuestions(dishById.cabbageThoran, new Set())
    expect(new Set(qs.map((q) => q.technique)).size).toBe(qs.length)
  })
  it('only asks about techniques in the dish', () => {
    const ids = techniquesFor(dishById.eggRoast)
    for (const q of lessonQuestions(dishById.eggRoast, new Set())) expect(ids).toContain(q.technique)
  })
})

describe('meals', () => {
  it('every dish says what to serve it with, and those dishes exist', () => {
    for (const d of dishes) {
      expect(d.serveWith?.length, d.id).toBeGreaterThan(0)
      for (const id of d.serveWith ?? []) expect(dishById[id] ?? groupById[id], `${d.id} -> ${id}`).toBeTruthy()
    }
  })
  it('stage 1 gives a full meal: dal plus rice (white, matta or basmati)', () => {
    expect(stages[0].dishes).toEqual(['plainDal', 'rice'])
    expect(groupById.rice.variants).toEqual(['whiteRice', 'mattaRice', 'basmatiRice'])
  })
  it('matta rice swaps absorption for boil-and-drain', () => {
    expect(techniquesFor(dishById.mattaRice)).toContain('boilDrain')
    expect(techniquesFor(dishById.mattaRice)).not.toContain('absorption')
  })
})

describe('dish-specific steps', () => {
  it('each rice says its own soak time in the steps', () => {
    expect(stepsFor(dishById.whiteRice, 'rinseSoak').join(' ')).toMatch(/10 minutes/)
    expect(stepsFor(dishById.basmatiRice, 'rinseSoak').join(' ')).toMatch(/20–30 minutes/)
    expect(stepsFor(dishById.mattaRice, 'rinseSoak').join(' ')).toMatch(/30 minutes/)
  })
  it('dish steps only replace techniques the dish actually uses', () => {
    for (const d of dishes) for (const t of Object.keys(d.steps ?? {})) expect(techniquesFor(d), `${d.id}:${t}`).toContain(t)
  })
})

describe('cuisines', () => {
  it('only Kerala: no North Indian dishes; foundations stay', () => {
    const p = pathFor(['kerala'])
    const items = p.flatMap((s) => s.dishes)
    expect(items).toContain('plainDal')
    expect(items).toContain('rice')
    expect(items).toContain('cabbageThoran')
    expect(items).not.toContain('dalTadka')
    expect(items).not.toContain('rajma')
    expect(p.map((s) => s.n)).toEqual(p.map((_, i) => i + 1))
  })
  it('only North Indian: no Kerala dishes', () => {
    const items = pathFor(['north']).flatMap((s) => s.dishes)
    expect(items).toContain('dalTadka')
    expect(items).not.toContain('eggRoast')
    expect(items).not.toContain('appam')
  })
  it('both live cuisines give the full path', () => {
    expect(pathFor(['north', 'kerala']).flatMap((s) => s.dishes)).toEqual(stages.flatMap((s) => s.dishes))
  })
  it('gating follows the chosen path', () => {
    setActivePath(pathFor(['north']))
    expect(upNext(new Set(['plainDal', 'whiteRice']))?.id).toBe('dalTadka')
    expect(upNext(new Set(['plainDal', 'whiteRice', 'dalTadka']))?.id).toBe('chapati')
    setActivePath(stages)
  })
})

describe('diet', () => {
  it('vegetarian leaves out egg dishes; foundations and the rest stay', () => {
    const veg = pathFor(['kerala', 'north'], 'veg').flatMap((s) => s.dishes)
    expect(veg).not.toContain('eggRoast')
    expect(veg).not.toContain('eggBhurji')
    expect(veg).toContain('tofuBhurji')
    expect(veg).toContain('plainDal')
  })
  it('vegetarian + egg keeps egg dishes', () => {
    expect(pathFor(['kerala', 'north'], 'egg').flatMap((s) => s.dishes)).toContain('eggRoast')
  })
  it('dietAllows checks ingredients', () => {
    expect(dietAllows('eggRoast', 'veg')).toBe(false)
    expect(dietAllows('eggRoast', 'egg')).toBe(true)
    expect(dietAllows('avial', 'veg')).toBe(true)
  })
})

describe('nutrition', () => {
  it('every recipe has ingredient weights, and every food exists', () => {
    for (const d of dishes) {
      expect(recipeGrams[d.id], d.id).toBeTruthy()
      for (const [food] of recipeGrams[d.id]) expect(foods[food], `${d.id}: ${food}`).toBeTruthy()
    }
  })
  it('every recipe says what one person’s portion looks like', () => {
    for (const d of dishes) expect(d.portion?.length, d.id).toBeGreaterThan(3)
  })
  it('per-serving numbers are in a sane range', () => {
    for (const d of dishes) {
      const n = perServing(d.id)!
      expect(n.kcal, d.id).toBeGreaterThan(20)
      expect(n.kcal, d.id).toBeLessThan(900)
      // calories roughly match the macros (4/4/9 kcal per g)
      const fromMacros = n.protein * 4 + n.carbs * 4 + n.fat * 9
      expect(Math.abs(fromMacros - n.kcal) / n.kcal, d.id).toBeLessThan(0.2)
    }
  })
  it('dal is a protein source; plain rice is not', () => {
    expect(perServing('plainDal')!.protein).toBeGreaterThanOrEqual(10)
    expect(perServing('whiteRice')!.protein).toBeLessThan(5)
  })
  it('can filter by time, protein and fiber', () => {
    const hits = dishes.filter((d) => matchesGoal(perServing(d.id)!, d.time.total, { maxMinutes: 30, minProtein: 10, minFiber: 5 })).map((d) => d.id)
    expect(hits).toContain('plainDal')
    expect(hits).not.toContain('rajma')
  })
})

describe('path totals', () => {
  it('counts only recipes and techniques on your path; rice counts once', () => {
    setActivePath(pathFor(['kerala'], 'egg'))
    const t = pathTotals(new Set(['plainDal', 'basmatiRice', 'mattaRice']), new Set(['heat', 'tadkaThatIsNotReal']))
    const items = pathFor(['kerala'], 'egg').flatMap((s) => s.dishes)
    expect(t.recipesTotal).toBe(items.length)
    expect(t.recipesDone).toBe(2)
    expect(t.techniquesDone).toBe(1)
    expect(t.techniquesTotal).toBeLessThan(techniques.length)
    setActivePath(stages)
  })
})

describe('cookware notes', () => {
  it('the shared cookware text never names a specific recipe', () => {
    const names = [...dishes.map((d) => d.name.toLowerCase()), 'rajma', 'toor dal', 'moong dal', 'kidney bean', 'chickpea']
    for (const e of Object.values(equipmentById))
      for (const n of names) expect(e.without.toLowerCase(), `${e.id} mentions ${n}`).not.toContain(n)
  })
  it('recipe-specific notes point at cookware the recipe really uses', () => {
    for (const d of dishes) for (const id of Object.keys(d.equipmentNotes ?? {})) expect(d.equipment, `${d.id}: ${id}`).toContain(id)
  })
  it('the plain dal lesson doesn’t mention rajma', () => {
    const d = dishes.find((x) => x.id === 'plainDal')!
    const text = [...d.equipment.map((id) => equipmentById[id].without), ...Object.values(d.equipmentNotes ?? {})].join(' ').toLowerCase()
    expect(text).not.toContain('rajma')
  })
})

describe('local names', () => {
  it('when a recipe has one, it has text and a language', () => {
    for (const d of dishes) if (d.localName) {
      expect(d.localName.text.trim().length, d.id).toBeGreaterThan(0)
      expect(d.localName.lang, d.id).toMatch(/^(ml|hi|ta|kn|te)$/)
    }
  })
})

describe('measures', () => {
  it('say what a cup, spoon and katori are', () => {
    expect(MEASURES_NOTE).toContain('240 ml')
    expect(MEASURES_NOTE).toContain('15 ml')
    expect(MEASURES_NOTE).toContain('5 ml')
    expect(MEASURES_NOTE).toContain('katori')
  })
})

describe('words used in the app are explained', () => {
  it('katori is in the glossary', () => {
    expect(glossary.some((g) => g.term === 'katori')).toBe(true)
  })
})

describe('learning order', () => {
  it('every technique and pattern is reached by some dish on the path', () => {
    const o = learningOrder()
    expect(o.techniques.map((x) => x.id).sort()).toEqual(techniques.map((t) => t.id).sort())
    expect(o.patterns.length).toBe(new Set(dishes.map((d) => d.pattern)).size)
  })
  it('heat control is taught in stage 1', () => {
    expect(learningOrder().techniques.find((x) => x.id === 'heat')?.stage).toBe(1)
  })
  it('stages never go backwards in the order', () => {
    const o = learningOrder()
    for (const list of [o.techniques, o.patterns, o.dishes])
      for (let i = 1; i < list.length; i++) expect(list[i].stage).toBeGreaterThanOrEqual(list[i - 1].stage)
  })
})

describe('cook again', () => {
  it('shows the latest note per dish, newest first, skipping empty notes', () => {
    const r = cookAgain([
      log('cabbageThoran', '2026-11-01T00:00:00Z', 'old note'),
      log('cabbageThoran', '2026-11-05T00:00:00Z', 'salt later'),
      log('plainDal', '2026-11-03T00:00:00Z', ''),
      log('dalTadka', '2026-11-04T00:00:00Z', 'less ghee'),
    ])
    expect(r.map((l) => l.fixNext)).toEqual(['salt later', 'less ghee'])
  })
})

describe('migration', () => {
  it('moves prototype logs into the new format and removes old keys', () => {
    const store = new Map<string, string>([['cft:logs:cabbageThoran', JSON.stringify([{ date: 'd', taste: 4, texture: 3, signs: 3, fixNext: 'x' }])], ['other', '1']])
    const fake = {
      getItem: (k: string) => store.get(k) ?? null,
      removeItem: (k: string) => void store.delete(k),
    } as unknown as Storage
    // Object.keys on a Storage lists its stored keys; emulate that.
    for (const k of store.keys()) Object.defineProperty(fake, k, { value: store.get(k), enumerable: true, configurable: true })
    const out = migrateOldLogs(fake)
    expect(out).toEqual([{ date: 'd', taste: 4, texture: 3, signs: 3, fixNext: 'x', dishId: 'cabbageThoran' }])
    expect(store.has('cft:logs:cabbageThoran')).toBe(false)
  })
})

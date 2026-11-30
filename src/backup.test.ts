import { describe, expect, it } from 'vitest'
import { applyBackup, backupFilename, buildBackup, parseBackup, shouldNudge, summarize, type StorageLike } from './backup'

function fakeStorage(init: Record<string, string> = {}): StorageLike & { dump: () => Record<string, string> } {
  const m = new Map(Object.entries(init))
  return {
    get length() { return m.size },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
    dump: () => Object.fromEntries(m),
  }
}

const log = { dishId: 'cabbageThoran', date: '2026-11-30T10:00:00.000Z', taste: 4, texture: 3, signs: 3, fixNext: 'salt later' }
const sample = () =>
  fakeStorage({
    'cft:cooklogs': JSON.stringify([log]),
    'cft:known': JSON.stringify(['heat']),
    'cft:knownDishes': JSON.stringify(['plainDal']),
    'cft:visual': 'true',
    'cft:cuisines': JSON.stringify(['kerala']),
    'cft:diet': '"veg"',
    'cft:servings': '3',
    'cft:timers': '[{"id":"x"}]',
    'cft:backupState': '{}',
    'other-app': 'keep me',
  })

describe('export', () => {
  it('collects every saved value except timers and its own bookkeeping, and other apps’ keys', () => {
    const b = buildBackup(sample(), new Date('2026-11-30T12:00:00Z'))
    expect(b.app).toBe('cooking-for-techies')
    expect(b.version).toBe(1)
    expect(Object.keys(b.data).sort()).toEqual(['cooklogs', 'cuisines', 'diet', 'known', 'knownDishes', 'servings', 'visual'])
    expect(b.data.servings).toBe(3)
  })
  it('names the file with the date', () => {
    expect(backupFilename(new Date('2026-11-30T12:00:00Z'))).toBe('cooking-for-techies-backup-2026-11-30.json')
  })
})

describe('import checks', () => {
  const good = () => JSON.stringify(buildBackup(sample()))
  it('accepts a real backup', () => {
    const r = parseBackup(good())
    expect(r.ok).toBe(true)
  })
  it('rejects text that isn’t JSON, and other kinds of JSON', () => {
    expect(parseBackup('hello').ok).toBe(false)
    expect(parseBackup('[1,2]').ok).toBe(false)
    expect(parseBackup('{"app":"something-else","version":1,"data":{}}').ok).toBe(false)
  })
  it('rejects another version, with a clear message', () => {
    const r = parseBackup(JSON.stringify({ ...JSON.parse(good()), version: 99 }))
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/different version/)
  })
  it('rejects a missing or empty data section', () => {
    expect(parseBackup(JSON.stringify({ app: 'cooking-for-techies', version: 1 })).ok).toBe(false)
    expect(parseBackup(JSON.stringify({ app: 'cooking-for-techies', version: 1, data: {} })).ok).toBe(false)
  })
  it('rejects damaged values: bad score, bad diet, bad servings, unknown cuisine', () => {
    const base = JSON.parse(good())
    for (const bad of [
      { cooklogs: [{ ...log, taste: 9 }] },
      { cooklogs: [{ ...log, date: 'nope' }] },
      { diet: 'carnivore' },
      { servings: 0 },
      { cuisines: ['atlantis'] },
      { knownDishes: 'plainDal' },
    ])
      expect(parseBackup(JSON.stringify({ ...base, data: { ...base.data, ...bad } })).ok, JSON.stringify(bad)).toBe(false)
  })
  it('ignores keys it doesn’t know', () => {
    const base = JSON.parse(good())
    const r = parseBackup(JSON.stringify({ ...base, data: { ...base.data, somethingNew: 1 } }))
    expect(r.ok && 'somethingNew' in r.backup.data).toBe(false)
  })
  it('drops entries for recipes that no longer exist, and says how many', () => {
    const base = JSON.parse(good())
    const r = parseBackup(JSON.stringify({ ...base, data: { ...base.data, cooklogs: [log, { ...log, dishId: 'removedDish' }], knownDishes: ['plainDal', 'gone'] } }))
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.skipped).toBe(2)
      expect(r.backup.data.cooklogs).toEqual([log])
      expect(r.backup.data.knownDishes).toEqual(['plainDal'])
    }
  })
})

describe('restore', () => {
  it('round trip: export, wipe, import gives back the same data', () => {
    const from = sample()
    const text = JSON.stringify(buildBackup(from))
    const fresh = fakeStorage({ 'cft:cooklogs': '[]', 'cft:diet': '"egg"', 'cft:timers': '[{"id":"keep"}]', 'other-app': 'keep me' })
    const r = parseBackup(text)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    applyBackup(fresh, r.backup)
    expect(buildBackup(fresh).data).toEqual(buildBackup(from).data)
    expect(fresh.getItem('cft:timers')).toBe('[{"id":"keep"}]') // running timers aren't touched
    expect(fresh.getItem('other-app')).toBe('keep me')
  })
  it('removes values that aren’t in the backup, so you don’t end up with a mix', () => {
    const s = fakeStorage({ 'cft:servings': '5', 'cft:diet': '"egg"' })
    const r = parseBackup(JSON.stringify({ app: 'cooking-for-techies', version: 1, exportedAt: '', data: { diet: 'veg' } }))
    if (r.ok) applyBackup(s, r.backup)
    expect(s.getItem('cft:servings')).toBeNull()
    expect(s.getItem('cft:diet')).toBe('"veg"')
  })
  it('summarises in plain English', () => {
    const r = parseBackup(JSON.stringify(buildBackup(sample())))
    if (!r.ok) throw new Error('should parse')
    const lines = summarize(r.backup)
    expect(lines).toContain('1 dish you’ve made, with your notes')
    expect(lines).toContain('Cuisines: Kerala')
    expect(lines).toContain('Diet: Vegetarian')
  })
})

describe('the backup reminder', () => {
  it('waits until the 3rd dish', () => {
    expect(shouldNudge(2, {})).toBe(false)
    expect(shouldNudge(3, {})).toBe(true)
  })
  it('stops once you’ve backed up', () => {
    expect(shouldNudge(10, { lastExportAt: '2026-11-30' })).toBe(false)
  })
  it('after dismissing, comes back 5 dishes later', () => {
    expect(shouldNudge(4, { dismissedAtCount: 3 })).toBe(false)
    expect(shouldNudge(8, { dismissedAtCount: 3 })).toBe(true)
  })
})

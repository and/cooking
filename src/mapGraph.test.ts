import { describe, expect, it } from 'vitest'
import { cuisines, diets } from './data/cuisines'
import { stages } from './data/dishes'
import { mapEdges, mapLayout } from './mapGraph'
import { pathFor, setActivePath } from './progress'

// Regression: the skill map crashed for a Kerala-only path, because lines pointed at
// recipes that weren't on the map. Every line must connect two nodes that have a position.
describe('skill map', () => {
  const live = cuisines.filter((c) => c.status === 'live').map((c) => c.id)
  const combos = [...live.map((c) => [c]), live]
  for (const ids of combos)
    for (const diet of diets.filter((d) => d.status === 'live').map((d) => d.id))
      it(`every line has both ends on the map: ${ids.join('+')} · ${diet}`, () => {
        setActivePath(pathFor(ids, diet), diet)
        const { pos, dishOrder } = mapLayout()
        for (const e of mapEdges(pos)) {
          expect(pos[e.from], e.from).toBeTruthy()
          expect(pos[e.to], e.to).toBeTruthy()
        }
        for (const d of dishOrder) expect(pos['d:' + d.id], d.id).toBeTruthy()
        setActivePath(stages)
      })
})

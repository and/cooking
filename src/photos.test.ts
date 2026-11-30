/// <reference types="node" />
import { existsSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { dishes } from './data/dishes'
import { techniques } from './data/techniques'
import type { Photo } from './data/types'

// Every photo must say what it shows, credit who took it, exist on disk, and be small enough for a phone.
const all: { where: string; photo: Photo }[] = [
  ...dishes.flatMap((d) => (d.photo ? [{ where: d.id, photo: d.photo }] : [])),
  ...techniques.flatMap((t) => Object.entries(t.photos ?? {}).map(([k, photo]) => ({ where: `${t.id}.${k}`, photo }))),
]
const file = (p: Photo) => new URL(`../public/photos/${p.src}`, import.meta.url)

describe('photos', () => {
  it('has the rules written down for whoever adds the first photo', () => {
    expect(existsSync(new URL('../public/photos/README.md', import.meta.url))).toBe(true)
  })
  for (const { where, photo } of all) {
    it(`${where}: alt text, credit, size, format and file`, () => {
      expect(photo.alt.trim().length, 'alt text').toBeGreaterThan(10)
      expect(photo.credit.trim().length, 'credit').toBeGreaterThan(2)
      expect(photo.width, 'width').toBeGreaterThan(0)
      expect(photo.height, 'height').toBeGreaterThan(0)
      expect(photo.src, 'webp').toMatch(/\.webp$/)
      expect(existsSync(file(photo)), 'file exists in public/photos').toBe(true)
      expect(statSync(file(photo)).size, 'at most 150 KB').toBeLessThanOrEqual(150 * 1024)
    })
  }
})

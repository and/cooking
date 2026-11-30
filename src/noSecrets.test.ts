/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// No email address in the source code: it belongs in the FEEDBACK_EMAIL repository variable.
const root = new URL('.', import.meta.url).pathname
const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
const sources = walk(root).filter((f) => /\.(ts|tsx|css)$/.test(f) && !/\.test\.tsx?$/.test(f))

describe('no email addresses in the source', () => {
  it('finds source files to check', () => {
    expect(sources.length).toBeGreaterThan(20)
  })
  it('none contains an email address', () => {
    for (const f of sources) expect(readFileSync(f, 'utf8'), f).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.-]+/)
  })
  it('the feedback email comes from the environment', () => {
    expect(readFileSync(join(root, 'config.ts'), 'utf8')).toContain('import.meta.env.VITE_FEEDBACK_EMAIL')
  })
})

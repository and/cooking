import { describe, expect, it } from 'vitest'
import { moveInColumn } from './mapGraph'

const col = ['t:a', 't:b', 't:c']
describe('arrow keys inside a map column', () => {
  it('moves down and up one node', () => {
    expect(moveInColumn(col, 't:a', 'ArrowDown')).toBe('t:b')
    expect(moveInColumn(col, 't:c', 'ArrowUp')).toBe('t:b')
  })
  it('stops at the ends instead of wrapping', () => {
    expect(moveInColumn(col, 't:c', 'ArrowDown')).toBe('t:c')
    expect(moveInColumn(col, 't:a', 'ArrowUp')).toBe('t:a')
  })
  it('Home and End jump to the first and last', () => {
    expect(moveInColumn(col, 't:b', 'Home')).toBe('t:a')
    expect(moveInColumn(col, 't:b', 'End')).toBe('t:c')
  })
  it('ignores other keys and unknown nodes', () => {
    expect(moveInColumn(col, 't:a', 'x')).toBeNull()
    expect(moveInColumn(col, 'nope', 'ArrowDown')).toBeNull()
    expect(moveInColumn([], 't:a', 'ArrowDown')).toBeNull()
  })
})

import { describe, expect, it } from 'vitest'
import { dishes } from './data/dishes'
import { nextEvening, reminderIcs } from './reminder'

const rajma = dishes.find((d) => d.id === 'rajma')!
const plainDal = dishes.find((d) => d.id === 'plainDal')!

describe('soak reminder', () => {
  it('only exists for recipes you plan ahead for', () => {
    expect(reminderIcs(plainDal)).toBeNull()
    expect(reminderIcs(rajma)).not.toBeNull()
  })
  it('is tonight at 8 pm if that is still ahead, otherwise tomorrow at 8 pm', () => {
    expect(nextEvening(new Date(2026, 11, 1, 15, 0)).getDate()).toBe(1)
    expect(nextEvening(new Date(2026, 11, 1, 15, 0)).getHours()).toBe(20)
    expect(nextEvening(new Date(2026, 11, 1, 21, 0)).getDate()).toBe(2)
  })
  it('is a valid calendar file with an alarm, CRLF line endings, and says what to do', () => {
    const ics = reminderIcs(rajma, new Date(2026, 11, 1, 15, 0))!
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true)
    expect(ics).toContain('BEGIN:VALARM')
    expect(ics).toContain('TRIGGER:PT0M')
    expect(ics).toContain('DTSTART:20261201T200000')
    expect(ics).toContain('SUMMARY:Soak the beans overnight (for Rajma)')
    expect(ics).toMatch(/UID:rajma-\d+@cooking-for-techies/)
    expect(ics.split('\r\n').every((l) => !l.includes('\n'))).toBe(true)
  })
  it('escapes commas and semicolons', () => {
    const ics = reminderIcs({ ...rajma, name: 'A, B; C' }, new Date(2026, 11, 1, 15, 0))!
    expect(ics).toContain(String.raw`A\, B\; C`) // a backslash before the comma and the semicolon
  })
})

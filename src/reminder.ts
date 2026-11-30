import type { Dish } from './data/types'

// "Remind me tonight to soak": a calendar file (.ics) with an alarm. A web page can't reliably ring
// later when it's closed (that needs a server), but every phone and computer calendar can, so we hand
// the reminder to the calendar instead. Times are "floating": 8 pm wherever you are.

const pad = (n: number) => String(n).padStart(2, '0')
const stamp = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
const local = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')

/** The next 8 pm: tonight if it isn't past, otherwise tomorrow. */
export function nextEvening(now: Date, hour = 20): Date {
  const d = new Date(now)
  d.setHours(hour, 0, 0, 0)
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1)
  return d
}

export function reminderIcs(dish: Dish, now = new Date()): string | null {
  if (!dish.time.ahead) return null
  const start = nextEvening(now)
  const end = new Date(start.getTime() + 15 * 60_000)
  const what = `${dish.time.ahead} (for ${dish.name})`
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cooking for Techies//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${dish.id}-${start.getTime()}@cooking-for-techies`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${local(start)}`,
    `DTEND:${local(end)}`,
    `SUMMARY:${esc(what)}`,
    `DESCRIPTION:${esc(`Plan ahead for ${dish.name}: ${dish.time.ahead}. Open the recipe: https://and.github.io/cooking/#cook:${dish.id}`)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(what)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

export const reminderFilename = (dish: Dish) => `reminder-${dish.id}.ics`

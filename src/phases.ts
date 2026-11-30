// The four steps of a lesson.
export const PHASES = [
  { id: 'learn', label: 'Learn', hint: 'why + how' },
  { id: 'check', label: 'Check', hint: 'quick questions' },
  { id: 'cook', label: 'Cook', hint: 'steps + timers' },
  { id: 'log', label: 'How did it go?', hint: 'score, fix one thing' },
] as const
export type Phase = (typeof PHASES)[number]['id']

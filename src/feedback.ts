import { FEEDBACK_EMAIL, GITHUB_ISSUES_URL } from './config'

// "Something wrong or unclear?": builds a ready-to-send message that says which recipe and step
// the person was on and which version of the app, so a report is useful without back-and-forth.

export interface FeedbackContext {
  recipeId?: string
  recipeName?: string
  /** Plain label of the lesson step: "Learn", "Cook"… */
  step?: string
  version: string
  note: string
}

export interface FeedbackMessage {
  subject: string
  body: string
}

export function buildFeedback(ctx: FeedbackContext): FeedbackMessage {
  const where = ctx.recipeName ? `${ctx.recipeName}${ctx.step ? ` (${ctx.step} step)` : ''}` : 'Cooking for Techies'
  const lines = [ctx.note.trim() || '(write what was wrong or unclear here)', '', '---']
  if (ctx.recipeName) lines.push(`Recipe: ${ctx.recipeName} [${ctx.recipeId ?? ''}]`)
  if (ctx.step) lines.push(`Step: ${ctx.step}`)
  lines.push(`App version: ${ctx.version}`)
  return { subject: `Feedback: ${where}`, body: lines.join('\n') }
}

/** A mailto: link, or null while no address is configured. */
export function mailtoLink(msg: FeedbackMessage, email = FEEDBACK_EMAIL): string | null {
  if (!email.trim()) return null
  return `mailto:${email.trim()}?subject=${encodeURIComponent(msg.subject)}&body=${encodeURIComponent(msg.body)}`
}

export function githubLink(msg: FeedbackMessage, base = GITHUB_ISSUES_URL): string {
  return `${base}?title=${encodeURIComponent(msg.subject)}&body=${encodeURIComponent(msg.body)}`
}

/** The whole message as plain text, for "Copy text". */
export const asText = (msg: FeedbackMessage) => `${msg.subject}\n\n${msg.body}`

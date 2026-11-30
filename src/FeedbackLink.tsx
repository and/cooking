import { useState } from 'react'
import { FEEDBACK_EMAIL } from './config'
import type { Dish } from './data/types'
import { asText, buildFeedback, githubLink, mailtoLink } from './feedback'
import { PHASES, type Phase } from './phases'
import { versionLabel } from './update'

/**
 * "Something wrong or unclear?": opens a small box. The message already says which recipe and step
 * you were on and which version you're using. Send by email (if an address is set), report on GitHub,
 * or copy the text and send it however you like.
 */
export function FeedbackLink({ dish, phase, label = 'Something wrong or unclear?' }: { dish?: Dish; phase?: Phase; label?: string }) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState(false)
  const msg = buildFeedback({
    recipeId: dish?.id,
    recipeName: dish?.name,
    step: phase ? PHASES.find((p) => p.id === phase)?.label : undefined,
    version: versionLabel(),
    note,
  })
  const mail = mailtoLink(msg, FEEDBACK_EMAIL)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(asText(msg))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked: the text is still on screen to copy by hand */
    }
  }

  return (
    <div className="feedback">
      <button className="credit-chip feedback-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>{label}</button>
      {open && (
        <div className="feedback-box card">
          <label htmlFor={`fb-${dish?.id ?? 'general'}`}><b>What was wrong or unclear?</b></label>
          <textarea id={`fb-${dish?.id ?? 'general'}`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: the amount of water didn’t look right, or I didn’t understand step 3." />
          <p className="kv">
            Your message will say it’s about {dish ? <b>{dish.name}</b> : 'the app'}
            {phase ? <> ({PHASES.find((p) => p.id === phase)?.label} step)</> : null} and which version you’re using. Nothing else about you.
          </p>
          <div className="feedback-actions">
            {mail && <a className="btn primary" href={mail}>Send by email</a>}
            <a className={`btn ${mail ? '' : 'primary'}`} href={githubLink(msg)} target="_blank" rel="noreferrer">Report on GitHub</a>
            <button className="btn" onClick={() => void copy()}>{copied ? 'Copied ✓' : 'Copy text'}</button>
          </div>
          {!mail && <p className="kv">No GitHub account? Choose “Copy text” and send it to whoever shared this app with you.</p>}
        </div>
      )}
    </div>
  )
}

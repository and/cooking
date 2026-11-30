// Settings the owner can change without touching the code.

/**
 * Where "Something wrong or unclear?" messages are sent by email. Not stored in the source code:
 * it comes from the GitHub repository variable FEEDBACK_EMAIL at build time (see the deploy workflow),
 * or from a local .env.local file while developing (a line VITE_FEEDBACK_EMAIL=your address; never committed).
 * While it's empty, the feedback panel offers GitHub and "Copy text" only.
 *
 * Note: a web page can't keep an address secret. Once built, it's in the page's code like any link.
 */
export const FEEDBACK_EMAIL: string = (import.meta.env.VITE_FEEDBACK_EMAIL ?? '').trim()

/** Where GitHub issues are opened. */
export const GITHUB_ISSUES_URL = 'https://github.com/and/cooking/issues/new'

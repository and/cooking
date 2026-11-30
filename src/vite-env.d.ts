/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Feedback email, from the FEEDBACK_EMAIL repository variable or .env.local. */
  readonly VITE_FEEDBACK_EMAIL?: string
}

// Set in vite.config.ts at build time.
declare const __APP_VERSION__: string
declare const __APP_BUILD__: string

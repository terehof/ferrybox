import type { FieldErrors, FormValues } from './schema'

// What the Server Action returns, shared by the client form and submit.ts. Kept apart from
// submit.ts so the form's bundle doesn't pull in the email templates.

export const MIN_FILL_MS = 3000

export const MESSAGES = {
  invalid: 'Please check the highlighted fields.',
  noScript: 'Please enable JavaScript to pass the spam check, then send the form again.',
  // Bots learn nothing from it: the same text for the honeypot, timing and Turnstile.
  spam: "We couldn't verify you're not a bot. Please try again in a moment.",
  send: "We couldn't send your request right now. Please try again in a few minutes.",
} as const

export type DemoFormState =
  | { status: 'idle' }
  | {
      status: 'error'
      message: string
      fieldErrors: FieldErrors
      /** Echoed back so a no-JS visitor, whose page re-renders, keeps what they typed. */
      values: FormValues
    }
  | { status: 'success'; firstName: string; email: string }

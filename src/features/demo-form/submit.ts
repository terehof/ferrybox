import type { ReactElement } from 'react'

import { DemoConfirmationEmail } from '@/emails/DemoConfirmationEmail'
import { DemoRequestEmail } from '@/emails/DemoRequestEmail'

import {
  createDemoRequestSchema,
  formDataToValues,
  toFieldErrors,
  type FieldErrors,
} from './schema'
import { MESSAGES, MIN_FILL_MS, type DemoFormState } from './state'

export { MESSAGES, MIN_FILL_MS, type DemoFormState }

// What the Server Action does, with the outside world passed in so the tests can mock
// Turnstile and Resend. actions.ts wires the real ones.

export interface OutgoingEmail {
  to: string
  subject: string
  replyTo?: string
  react: ReactElement
}

export interface SubmitDeps {
  allowFreeEmail: boolean
  /** The owner's inbox (DEMO_INBOX). */
  inbox: string | undefined
  verifyTurnstile: (token: string) => Promise<boolean>
  sendEmail: (email: OutgoingEmail) => Promise<void>
  now?: () => number
  log?: (event: Record<string, unknown>) => void
}

const TURNSTILE_FIELD = 'cf-turnstile-response'
const BOT_FIELDS = ['company_url', 'startedAt', TURNSTILE_FIELD]

export async function submitDemoRequestWith(
  formData: FormData,
  deps: SubmitDeps,
): Promise<DemoFormState> {
  const {
    now = Date.now,
    log = (event) => {
      console.error(JSON.stringify(event))
    },
  } = deps
  const all = formDataToValues(formData)
  const values = Object.fromEntries(
    Object.entries(all).filter(([key]) => !BOT_FIELDS.includes(key)),
  )
  const fail = (message: string, fieldErrors: FieldErrors = {}): DemoFormState => ({
    status: 'error',
    message,
    fieldErrors,
    values,
  })

  const parsed = createDemoRequestSchema({ allowFreeEmail: deps.allowFreeEmail }).safeParse(values)
  if (!parsed.success) return fail(MESSAGES.invalid, toFieldErrors(parsed.error))

  const token = typeof all[TURNSTILE_FIELD] === 'string' ? all[TURNSTILE_FIELD] : ''
  const startedAt = Number(all.startedAt)
  if (all.company_url) return fail(MESSAGES.spam)
  // No token means the widget never ran: almost always a visitor without JavaScript.
  if (!token) return fail(MESSAGES.noScript)
  if (!Number.isFinite(startedAt) || now() - startedAt < MIN_FILL_MS) return fail(MESSAGES.spam)
  if (!(await deps.verifyTurnstile(token))) return fail(MESSAGES.spam)

  const request = parsed.data
  if (!deps.inbox) {
    log({ event: 'demo_request_failed', reason: 'DEMO_INBOX is not set' })
    return fail(MESSAGES.send)
  }

  const [owner, confirmation] = await Promise.allSettled([
    deps.sendEmail({
      to: deps.inbox,
      subject: `New demo request – ${request.company} (${request.teamSize})`,
      replyTo: request.email,
      react: DemoRequestEmail({ request }),
    }),
    deps.sendEmail({
      to: request.email,
      subject: `Thanks, ${request.firstName} – about your Ferrybox demo`,
      replyTo: deps.inbox,
      react: DemoConfirmationEmail({ firstName: request.firstName }),
    }),
  ])

  if (owner.status === 'rejected') {
    log({ event: 'demo_request_failed', reason: String(owner.reason) })
    return fail(MESSAGES.send)
  }
  // The request reached us, so the lead still gets the success state.
  if (confirmation.status === 'rejected') {
    log({ event: 'demo_confirmation_failed', reason: String(confirmation.reason) })
  }
  return { status: 'success', firstName: request.firstName, email: request.email }
}

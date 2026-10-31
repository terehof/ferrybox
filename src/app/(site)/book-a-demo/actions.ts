'use server'

import { render } from '@react-email/components'
import { headers } from 'next/headers'
import { Resend } from 'resend'

import type { DemoFormState } from '@/features/demo-form/state'
import type { OutgoingEmail } from '@/features/demo-form/submit'
import { submitDemoRequestWith } from '@/features/demo-form/submit'
import { verifyTurnstile } from '@/features/demo-form/turnstile'
import { TURNSTILE_TEST_SECRET_KEY } from '@/lib/env'
import { serverEnv } from '@/lib/env.server'

// Production must have its own secret: the test secret accepts a dummy token anyone can send.
const turnstileSecret =
  serverEnv.TURNSTILE_SECRET_KEY ??
  (serverEnv.VERCEL_ENV === 'production' ? undefined : TURNSTILE_TEST_SECRET_KEY)

async function sendEmail({ react, ...email }: OutgoingEmail) {
  const { RESEND_API_KEY, DEMO_FROM, VERCEL_ENV } = serverEnv
  const [html, text] = await Promise.all([render(react), render(react, { plainText: true })])
  // Running locally without a key: print the email instead, so the form works end to end.
  if (!RESEND_API_KEY && !VERCEL_ENV) {
    console.info(JSON.stringify({ event: 'demo_email_skipped', ...email }), `\n${text}`)
    return
  }
  if (!RESEND_API_KEY || !DEMO_FROM) throw new Error('RESEND_API_KEY or DEMO_FROM is not set')
  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    ...email,
    from: DEMO_FROM,
    html,
    text,
  })
  if (error) throw new Error(`Resend: ${error.name} – ${error.message}`)
}

export async function submitDemoRequest(
  _previous: DemoFormState,
  formData: FormData,
): Promise<DemoFormState> {
  const requestHeaders = await headers()
  const ip =
    requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    requestHeaders.get('x-real-ip') ??
    undefined

  return submitDemoRequestWith(formData, {
    allowFreeEmail: serverEnv.DEMO_ALLOW_FREE_EMAIL,
    inbox: serverEnv.DEMO_INBOX,
    verifyTurnstile: (token) => verifyTurnstile({ token, secret: turnstileSecret, ip }),
    sendEmail,
  })
}

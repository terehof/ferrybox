import 'server-only'

import { z } from 'zod'

// Server secrets. Optional so builds and visitors work without them; the code that
// needs one checks for it and fails with a clear message.

const optional = z
  .string()
  .optional()
  .transform((value) => (value === '' ? undefined : value))

const serverEnvSchema = z.object({
  /** Viewer token: reads drafts in draft mode and validates the Presentation preview secret. */
  SANITY_API_READ_TOKEN: optional,
  /** Signs the Sanity webhook that calls /api/revalidate. */
  SANITY_REVALIDATE_SECRET: optional,
  /** Vercel Deploy Hook: a redirect publish rebuilds the site, since redirects compile at build. */
  VERCEL_DEPLOY_HOOK_URL: optional.pipe(z.url().optional()),
  /** Sends the Book a demo emails. */
  RESEND_API_KEY: optional,
  /** Where demo requests go. */
  DEMO_INBOX: optional.pipe(z.email().optional()),
  /** Sender on the verified Resend domain, e.g. `Ferrybox Demo <demo@mail.example.com>`. */
  DEMO_FROM: optional,
  /** Lets personal addresses (gmail.com…) through with a warning: reviewers use them. */
  DEMO_ALLOW_FREE_EMAIL: z
    .enum(['true', 'false', ''])
    .default('true')
    .transform((value) => value !== 'false'),
  /** Turnstile siteverify secret. Outside production it falls back to Cloudflare's always-pass test key. */
  TURNSTILE_SECRET_KEY: optional,
  VERCEL_ENV: optional,
})

export const serverEnv = serverEnvSchema.parse({
  SANITY_API_READ_TOKEN: process.env.SANITY_API_READ_TOKEN,
  SANITY_REVALIDATE_SECRET: process.env.SANITY_REVALIDATE_SECRET,
  VERCEL_DEPLOY_HOOK_URL: process.env.VERCEL_DEPLOY_HOOK_URL,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  DEMO_INBOX: process.env.DEMO_INBOX,
  DEMO_FROM: process.env.DEMO_FROM,
  DEMO_ALLOW_FREE_EMAIL: process.env.DEMO_ALLOW_FREE_EMAIL,
  TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
  VERCEL_ENV: process.env.VERCEL_ENV,
})

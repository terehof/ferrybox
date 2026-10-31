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
})

export const serverEnv = serverEnvSchema.parse({
  SANITY_API_READ_TOKEN: process.env.SANITY_API_READ_TOKEN,
  SANITY_REVALIDATE_SECRET: process.env.SANITY_REVALIDATE_SECRET,
  VERCEL_DEPLOY_HOOK_URL: process.env.VERCEL_DEPLOY_HOOK_URL,
})

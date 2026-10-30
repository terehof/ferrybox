import { z } from 'zod'

// Public (NEXT_PUBLIC_*) and build-time vars only. Server secrets go in env.server.ts,
// which imports 'server-only' so they can never end up in a client bundle.

const booleanString = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true')

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z
    .url()
    .default('http://localhost:3000')
    .transform((url) => url.replace(/\/+$/, '')),
  ALLOW_INDEXING: booleanString,
  NEXT_PUBLIC_SANITY_PROJECT_ID: z
    .string({ error: 'NEXT_PUBLIC_SANITY_PROJECT_ID is required – see .env.example' })
    .regex(/^[a-z0-9]+$/, 'Sanity project IDs are lowercase letters and digits'),
  NEXT_PUBLIC_SANITY_DATASET: z.string().default('production'),
  NEXT_PUBLIC_SANITY_API_VERSION: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date, e.g. 2026-10-01')
    .default('2026-10-01'),
  NEXT_PUBLIC_SANITY_STUDIO_URL: z.string().default('/studio'),
})

export type PublicEnv = z.infer<typeof publicEnvSchema>

export function parsePublicEnv(source: Record<string, string | undefined>): PublicEnv {
  const result = publicEnvSchema.safeParse(source)
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`)
  }
  return result.data
}

// NEXT_PUBLIC_* vars are inlined at build time only when referenced literally,
// so they're listed one by one instead of passing process.env.
export const env = parsePublicEnv({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  ALLOW_INDEXING: process.env.ALLOW_INDEXING,
  NEXT_PUBLIC_SANITY_PROJECT_ID: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET,
  NEXT_PUBLIC_SANITY_API_VERSION: process.env.NEXT_PUBLIC_SANITY_API_VERSION,
  NEXT_PUBLIC_SANITY_STUDIO_URL: process.env.NEXT_PUBLIC_SANITY_STUDIO_URL,
})

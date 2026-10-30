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
})

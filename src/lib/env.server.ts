import 'server-only'

import { z } from 'zod'

// Server secrets. Optional so builds and visitors work without them; the code that
// needs one checks for it and fails with a clear message.

const serverEnvSchema = z.object({
  /** Viewer token: reads drafts in draft mode and validates the Presentation preview secret. */
  SANITY_API_READ_TOKEN: z
    .string()
    .optional()
    .transform((value) => (value === '' ? undefined : value)),
})

export const serverEnv = serverEnvSchema.parse({
  SANITY_API_READ_TOKEN: process.env.SANITY_API_READ_TOKEN,
})

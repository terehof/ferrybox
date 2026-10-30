import { loadEnvConfig } from '@next/env'
import { defineCliConfig } from 'sanity/cli'

// The Sanity CLI only reads SANITY_STUDIO_* vars; load .env.local the way Next does.
loadEnvConfig(process.cwd())

export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '',
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  },
})

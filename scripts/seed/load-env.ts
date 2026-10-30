// Imported first by seed.ts: src/lib/env.ts reads process.env as soon as it's imported.
import { loadEnvConfig } from '@next/env'

loadEnvConfig(process.cwd())

import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
    environment: 'node',
    // env.ts validates on import, so modules that read it need the required vars.
    env: { NEXT_PUBLIC_SANITY_PROJECT_ID: 'test' },
  },
})

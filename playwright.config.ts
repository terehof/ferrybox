import { defineConfig, devices } from '@playwright/test'

/*
 * Smoke tests against a production build (docs/10-build-plan.md, task 21).
 * PLAYWRIGHT_BASE_URL points them at a deployed site instead; then no server is started.
 * CI has already run `pnpm build`, so there the server only starts.
 */

const PORT = 3100
const externalBaseUrl = process.env.PLAYWRIGHT_BASE_URL
const ci = Boolean(process.env.CI)

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: externalBaseUrl ?? `http://localhost:${String(PORT)}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  ...(externalBaseUrl
    ? {}
    : {
        webServer: {
          command: `${ci ? '' : 'pnpm build && '}pnpm start --port ${String(PORT)}`,
          port: PORT,
          timeout: 300_000,
          reuseExistingServer: false,
        },
      }),
})

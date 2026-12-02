import { defineConfig, devices } from '@playwright/test'

const baseURL = 'http://localhost:3000'
const isCI = !!process.env.CI

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  // Reveal animations would make axe measure half-faded text: test the reduced-motion version.
  use: { baseURL, trace: 'on-first-retry', contextOptions: { reducedMotion: 'reduce' } },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Always the production build: run `pnpm build` first.
  webServer: {
    command: 'pnpm start',
    url: `${baseURL}/es`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
})

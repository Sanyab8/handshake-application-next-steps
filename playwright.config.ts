import { defineConfig, devices } from '@playwright/test'

// Set BASE_URL to run the same tests against the deployed site.
const live = process.env.BASE_URL

export default defineConfig({
  testDir: './tests',
  // PW_CHANNEL=chrome uses an installed Chrome instead of Playwright's own download.
  use: { baseURL: live ?? 'http://localhost:4173/', channel: process.env.PW_CHANNEL },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: live ? undefined : { command: 'npm run build && npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173/' },
})

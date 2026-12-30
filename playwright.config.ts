import { defineConfig } from '@playwright/test'
const size = (width: number, height: number) => ({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })
export default defineConfig({
  testDir: 'tests/e2e', fullyParallel: true, reporter: 'line', timeout: 40_000,
  use: { baseURL: 'http://localhost:4173/level-31/', locale: 'pt-PT', timezoneId: 'America/New_York', launchOptions: { executablePath: process.env.CHROME } },
  projects: [{ name: '360x800', use: size(360, 800) }, { name: '390x844', use: size(390, 844) }],
  webServer: { command: 'node scripts/serve.mjs', url: 'http://localhost:4173/level-31/', reuseExistingServer: true },
})

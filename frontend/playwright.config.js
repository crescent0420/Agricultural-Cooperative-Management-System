import { defineConfig, devices } from '@playwright/test'

// E2E_BASE_URL set = test an already running deployment (docs/deployment.md, "Test the deployed build"): no local
// build and no preview server; its HTTPS certificate comes from a test-only local authority, so it is not checked.
const deployedUrl = process.env.E2E_BASE_URL

// Safari's engine is WebKit: E2E_BROWSER=webkit tests that one instead. One browser per run, because the tests change
// the database and expect a fresh one.
const BROWSERS = { chromium: devices['Desktop Chrome'], webkit: devices['Desktop Safari'] }
const browser = process.env.E2E_BROWSER ?? 'chromium'

// End-to-end tests (Phase 6, T1-T4): a real browser drives the frontend, which talks to the REAL backend
// (Docker, database acms_e2e with the demo data). How to start everything: e2e/README.md.
export default defineConfig({
  testDir: './e2e',
  // One test at a time: the tests share one database, and some change it (a window opened, a payment confirmed).
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'e2e-report' }]],
  outputDir: 'e2e-results',
  globalSetup: './e2e/support/globalSetup.js',
  use: {
    baseURL: deployedUrl ?? 'http://localhost:4173',
    ignoreHTTPSErrors: Boolean(deployedUrl),
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: browser, use: { ...BROWSERS[browser] } }],
  // Tests the production build (what will be deployed), served by "vite preview" on port 4173 with the same
  // /api proxy as "npm run dev". Built fresh for every run, so the tests always see the current code; and
  // no page has to be compiled on first use, which made the dev server too slow for the time limits.
  webServer: deployedUrl
    ? undefined
    : {
        command: 'npm run build && npx vite preview --port 4173 --strictPort',
        url: 'http://localhost:4173',
        reuseExistingServer: false,
        timeout: 120_000,
        // Show the server's own messages in the test output (lines start with [WebServer]), so that if it stops
        // during a run, the reason is visible.
        stdout: 'pipe',
        stderr: 'pipe',
      },
})

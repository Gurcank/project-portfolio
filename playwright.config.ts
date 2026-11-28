import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

// Runs against the production build so tests see exactly what Vercel serves.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  // Every worker drives a Chromium against one shared `next start`; on an animation-heavy page six of them
  // starved each other's main threads and scroll-linked checks missed their 5 s window (v5 finding:
  // d3, d6, d7, d10 passed alone, failed only in full runs). Four keeps the run fast and the timing honest
  workers: process.env.CI ? undefined : 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});

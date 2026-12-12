import { defineConfig, devices } from "@playwright/test";

// Browser tests for the main user flows. They need a running app with a database:
//   BASE_URL=http://localhost:3000 npm run test:e2e      (against a running server)
//   npm run test:e2e                                     (starts `npm run start` on port 3100)
const baseURL = process.env.BASE_URL ?? "http://localhost:3100";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL,
    trace: "retain-on-failure",
    // Optional: use an already installed Chrome instead of `npx playwright install chromium`.
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "npm run start -- -p 3100", url: `${baseURL}/login`, reuseExistingServer: true, timeout: 60_000 },
});

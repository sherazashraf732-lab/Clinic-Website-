import { defineConfig, devices } from "@playwright/test";

/**
 * One end-to-end flow: front desk logs in → opens approvals → approves a
 * reminder → sees it in the outbox. Uses the installed Chrome channel so no
 * extra browser download is needed.
 */
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3200";
const externalServer = Boolean(process.env.PLAYWRIGHT_BASE_URL);

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  fullyParallel: false,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL,
    channel: "chrome",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  webServer: externalServer
    ? undefined
    : {
        command: "npm run dev -- -p 3200",
        url: "http://127.0.0.1:3200/login",
        reuseExistingServer: true,
        timeout: 180_000,
      },
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
  ],
});

import { expect, test, type Page } from "@playwright/test";

test.setTimeout(300_000);

/**
 * Part C guardrail: every public page and every staff page, at desktop and
 * mobile. No console errors, no horizontal page scroll, and a real desktop h1.
 */

const PUBLIC_PAGES = [
  "/",
  "/services",
  "/services/annual-physicals",
  "/doctors",
  "/doctors/anita-rao",
  "/about",
  "/book",
  "/contact",
  "/new-patients",
  "/insurance-billing",
  "/patient-portal",
  "/resources",
  "/resources/blood-pressure-basics",
  "/telehealth",
  "/careers",
  "/faq",
  "/accessibility",
  "/privacy",
  "/terms",
  "/hipaa-notice",
  "/nondiscrimination",
  "/platform",
  "/platform/agents",
  "/platform/agents/smart-scheduler",
  "/platform/security",
  "/platform/book-demo",
];

const DASHBOARD_PAGES = [
  "/dashboard",
  "/dashboard/approvals",
  "/dashboard/journeys",
  "/dashboard/patients",
  "/dashboard/appointments",
  "/dashboard/no-shows",
  "/dashboard/revenue",
  "/dashboard/summary",
  "/dashboard/outbox",
  "/dashboard/agents",
  "/dashboard/templates",
  "/dashboard/rules",
  "/dashboard/audit",
  "/dashboard/settings",
];

async function signIn(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: /Owner/i }).click();
  await page.waitForURL(/\/dashboard/, { timeout: 60_000 });
}

function watchConsole(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

for (const [label, viewport] of [
  ["desktop", { width: 1440, height: 950 }],
  ["mobile", { width: 390, height: 844 }],
] as const) {
  test(`${label}: public and staff pages have no errors or overflow`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors = watchConsole(page);

    for (const path of PUBLIC_PAGES) {
      await page.goto(path);
      await page.waitForTimeout(650);
      const result = await page.evaluate(() => {
        const heading = document.querySelector("h1");
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          h1Size: heading ? parseFloat(getComputedStyle(heading).fontSize) : 0,
        };
      });
      expect(result.scrollWidth, `${label} overflow on ${path}`).toBeLessThanOrEqual(
        result.innerWidth,
      );
      if (label === "desktop") {
        expect(result.h1Size, `${label} h1 too small on ${path}`).toBeGreaterThanOrEqual(32);
      }
    }

    await signIn(page);
    for (const path of DASHBOARD_PAGES) {
      await page.goto(path);
      await page.waitForTimeout(450);
      const result = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(result.scrollWidth, `${label} dashboard overflow on ${path}`).toBeLessThanOrEqual(
        result.innerWidth,
      );
    }

    expect(errors, `console errors at ${label}`).toEqual([]);
  });
}

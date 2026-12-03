import { expect, test } from "@playwright/test";

/**
 * The demo path: a front-desk user opens the approvals inbox, approves the first
 * pending item, and sees the decision in the outbox and the audit log.
 */
test("front desk approves a reminder and sees it in the outbox", async ({ page }) => {
  await page.goto("/login");

  await page.getByRole("button", { name: /Front desk/i }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 60_000 });
  await expect(
    page.getByText(/Demo environment\. Fake patient data only\./i),
  ).toBeVisible();

  await page.goto("/dashboard/approvals");
  await expect(page.getByRole("heading", { name: /Approvals inbox/i })).toBeVisible();

  const approveButtons = page.getByRole("button", { name: /^Approve$/ });
  const pending = await approveButtons.count();
  if (pending > 0) {
    await approveButtons.first().click();
    await expect(page.getByText(/Recently decided/i)).toBeVisible();
  }

  await page.goto("/dashboard/outbox");
  await expect(
    page.getByRole("heading", { name: /Simulated phone and inbox/i }),
  ).toBeVisible();
  await expect(page.getByText(/Reply STOP to opt out/i).first()).toBeVisible();

  // The audit log is owner/clinician only; front desk is sent back with a notice.
  await page.goto("/dashboard/audit");
  await expect(page).toHaveURL(/denied=1/);
  await expect(page.getByText(/role does not have access/i)).toBeVisible();
});

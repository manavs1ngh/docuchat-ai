import { test, expect } from "@playwright/test";

test.describe("Dashboard Navigation", () => {
  test("unauthenticated access redirects to login", async ({ page }) => {
    await page.goto("/dashboard/documents");
    await expect(page).toHaveURL(/\/login/);
  });

  test("unauthenticated access to chat redirects to login", async ({ page }) => {
    await page.goto("/dashboard/chat");
    await expect(page).toHaveURL(/\/login/);
  });

  test("unauthenticated access to settings redirects to login", async ({ page }) => {
    await page.goto("/dashboard/settings");
    await expect(page).toHaveURL(/\/login/);
  });
});

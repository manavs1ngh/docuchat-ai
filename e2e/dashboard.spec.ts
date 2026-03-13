import { test, expect } from "@playwright/test";

test.describe("Dashboard & Conversations", () => {
  test("dashboard redirects unauthenticated users", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("conversations page redirects unauthenticated users", async ({ page }) => {
    await page.goto("/dashboard/conversations");
    await expect(page).toHaveURL(/\/login/);
  });

  test("usage API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.get("/api/usage");
    expect(response.status()).toBe(401);
  });

  test("conversations list API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.get("/api/conversations");
    expect(response.status()).toBe(401);
  });
});

import { test, expect } from "@playwright/test";

test.describe("Settings", () => {
  test("settings page redirects unauthenticated users", async ({ page }) => {
    await page.goto("/dashboard/settings");
    await expect(page).toHaveURL(/\/login/);
  });

  test("settings API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.get("/api/settings");
    expect(response.status()).toBe(401);
  });

  test("provider API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.fetch("/api/settings/provider", {
      method: "PUT",
      data: { provider: "claude" },
    });
    expect(response.status()).toBe(401);
  });

  test("api-key API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.fetch("/api/settings/api-key", {
      method: "PUT",
      data: { provider: "claude", key: "test" },
    });
    expect(response.status()).toBe(401);
  });
});

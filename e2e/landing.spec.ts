import { test, expect } from "@playwright/test";

test.describe("Landing Page", () => {
  test("landing page loads with hero section", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /chat with your documents/i })).toBeVisible();
  });

  test("landing page has CTA buttons", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /get started/i }).first()).toBeVisible();
  });

  test("features section is visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/everything you need/i)).toBeVisible();
  });

  test("tech stack section is visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/built with modern technology/i)).toBeVisible();
  });

  test("CTA links to signup", async ({ page }) => {
    await page.goto("/");
    const cta = page.getByRole("link", { name: /get started/i }).first();
    await cta.click();
    await expect(page).toHaveURL(/\/signup/);
  });

  test("login link works", async ({ page }) => {
    await page.goto("/");
    const login = page.getByRole("link", { name: /login/i }).first();
    await login.click();
    await expect(page).toHaveURL(/\/login/);
  });
});

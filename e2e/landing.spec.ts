import { test, expect } from "@playwright/test";

test.describe("Landing Page", () => {
  test("landing page loads with hero section", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /chat with your documents using ai/i })).toBeVisible();
  });

  test("landing page has CTA buttons", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /get started/i }).first()).toBeVisible();
  });

  test("features section is visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/everything you need/i)).toBeVisible();
  });

  test("tech stack section is visible on the about page", async ({ page }) => {
    await page.goto("/about");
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
    const login = page.getByRole("link", { name: /log in/i }).first();
    await login.click();
    await expect(page).toHaveURL(/\/login/);
  });

  for (const path of ["/", "/about", "/privacy"]) {
    test(`every link on ${path} leads somewhere`, async ({ page, request }) => {
      await page.goto(path);
      const hrefs = await page.locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
      for (const href of new Set(hrefs)) {
        expect(href, "placeholder link").not.toMatch(/^#?$/);
        if (!href.startsWith("/")) continue;
        const response = await request.get(href);
        expect(response.status(), href).toBe(200);
        const anchor = href.split("#")[1];
        if (anchor) expect(await response.text(), href).toContain(`id="${anchor}"`);
      }
    });
  }
});

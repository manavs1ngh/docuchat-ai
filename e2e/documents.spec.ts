import { test, expect } from "@playwright/test";
import path from "path";

test.describe("Document Management", () => {
  test("documents page loads and shows upload zone", async ({ page }) => {
    await page.goto("/dashboard/documents");
    // Should redirect to login if not authenticated, or show documents page
    const url = page.url();
    if (url.includes("/login")) {
      // Expected: unauthenticated users get redirected
      await expect(page).toHaveURL(/\/login/);
    } else {
      // If somehow authenticated, upload zone should be visible
      await expect(page.getByText(/upload|drag/i)).toBeVisible();
    }
  });

  test("documents page redirects unauthenticated users", async ({ page }) => {
    await page.goto("/dashboard/documents");
    await expect(page).toHaveURL(/\/login/);
  });

  test("upload API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.post("/api/documents/upload", {
      multipart: {
        file: {
          name: "test.txt",
          mimeType: "text/plain",
          buffer: Buffer.from("test content"),
        },
      },
    });
    expect(response.status()).toBe(401);
  });

  test("documents list API rejects unauthenticated requests", async ({
    request,
  }) => {
    const response = await request.get("/api/documents");
    expect(response.status()).toBe(401);
  });

  test("document status API rejects unauthenticated requests", async ({
    request,
  }) => {
    const response = await request.get("/api/documents/fake-id/status");
    expect(response.status()).toBe(401);
  });

  test("document delete API rejects unauthenticated requests", async ({
    request,
  }) => {
    const response = await request.delete("/api/documents/fake-id");
    expect(response.status()).toBe(401);
  });
});

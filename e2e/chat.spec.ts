import { test, expect } from "@playwright/test";

test.describe("Chat Interface", () => {
  test("new chat page redirects unauthenticated users", async ({ page }) => {
    await page.goto("/dashboard/chat");
    await expect(page).toHaveURL(/\/login/);
  });

  test("chat page with ID redirects unauthenticated users", async ({ page }) => {
    await page.goto("/dashboard/chat/some-fake-id");
    await expect(page).toHaveURL(/\/login/);
  });

  test("chat API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.post("/api/chat", {
      data: { message: "test", document_ids: [] },
    });
    expect(response.status()).toBe(401);
  });

  test("conversations API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.get("/api/conversations");
    expect(response.status()).toBe(401);
  });

  test("conversation detail API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.get("/api/conversations/fake-id");
    expect(response.status()).toBe(401);
  });

  test("conversation messages API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.get("/api/conversations/fake-id/messages");
    expect(response.status()).toBe(401);
  });

  test("conversation delete API rejects unauthenticated requests", async ({ request }) => {
    const response = await request.delete("/api/conversations/fake-id");
    expect(response.status()).toBe(401);
  });
});

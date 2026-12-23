import { test, expect } from "@playwright/test";

test("confirmation links retain their fragment token until explicit POST", async ({
  page,
}) => {
  const token = "a".repeat(64);
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  for (const path of ["verify", "unsubscribe"]) {
    await page.goto(`/newsletter/${path}#token=${token}`);
    await expect(page.locator('input[name="token"]')).toHaveValue(token);
    await expect(page).toHaveURL(new RegExp(`/newsletter/${path}$`));
    await expect(
      page.getByRole("button", {
        name:
          path === "verify" ? "Confirm my subscription" : "Confirm unsubscribe",
        exact: true,
      }),
    ).toBeVisible();
  }
  expect(posts).toEqual([]);
});

test("email preview routes are unavailable in production", async ({
  request,
}) => {
  for (const kind of ["confirmation", "welcome", "editorial", "unsubscribe"]) {
    expect((await request.get(`/dev/emails/${kind}`)).status()).toBe(404);
  }
});

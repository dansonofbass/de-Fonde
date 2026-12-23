import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { servicePaths } from "../../content/redesign";
const routes = [
  "/",
  "/what-we-do",
  "/partners",
  "/newsletter",
  "/about",
  "/cashbacks",
  "/competitions",
  "/market-analysis",
  "/community",
  "/utilities",
  "/partners/fxpro",
  "/privacy",
  "/terms",
  "/affiliate-disclosure",
  "/risk-disclosure",
];
test("all public routes render without overflow or broken actions", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(response?.headers()["content-security-policy"]).not.toContain(
      "'unsafe-eval'",
    );
    await expect(page).toHaveTitle(/de Føndes/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /.+/,
    );
    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    expect(canonical).not.toBeNull();
    expect(new URL(canonical!).href).toBe(
      new URL(route, "http://localhost:3100").href,
    );
    await expect(page.locator("h1")).toHaveCount(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(await page.locator('a[href="#"]').count()).toBe(0);
    if (["/", "/partners", "/community", "/about"].includes(route))
      await page.locator("img").evaluateAll((images) =>
        Promise.all(
          images.map((img) => {
            const image = img as HTMLImageElement;
            image.loading = "eager";
            return image.decode();
          }),
        ),
      );
    await page.screenshot({
      path: `test-results/screenshots/${info.project.name}-${route === "/" ? "home" : route.replaceAll("/", "-")}.png`,
      fullPage: true,
      scale: "css",
    });
  }
  expect(errors).toEqual([]);
});
test("navigation, services and mobile menu work", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore Our Benefits" }).click();
  await expect(page).toHaveURL(/\/#services$/);
  await page
    .getByRole("link", { name: /Market analysis/i })
    .first()
    .click();
  await expect(page).toHaveURL("/market-analysis");
  if (await page.getByRole("button", { name: "Open navigation" }).isVisible())
    await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "About", exact: true })
    .click();
  await expect(page.locator("h1")).toHaveText("About Us");
});
test("legacy services redirect and partner discovery stays internal", async ({
  page,
  request,
}) => {
  for (const [slug, path] of Object.entries(servicePaths)) {
    const response = await request.get(`/services/${slug}`, {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe(path);
  }
  await page.goto("/");
  await page.getByRole("link", { name: "View partner", exact: false }).click();
  await expect(page).toHaveURL("/partners/fxpro");
  await expect(
    page.getByRole("button", { name: /Visit FxPro/ }),
  ).toBeDisabled();
  if (await page.getByRole("button", { name: "Open navigation" }).isVisible())
    await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page
      .getByRole("navigation")
      .getByRole("link", { name: "Partners", exact: true }),
  ).toHaveAttribute("aria-current", "page");
});
test("missing configuration fails closed", async ({ page, request }) => {
  await page.goto("/newsletter");
  await expect(
    page.getByRole("button", { name: "Subscribe", exact: true }),
  ).toBeDisabled();
  await expect(page.getByRole("checkbox").first()).not.toBeChecked();
  await expect(page.getByRole("checkbox").nth(1)).not.toBeChecked();
  await page.goto("/partners");
  expect(await page.getByRole("link", { name: /Open an/ }).count()).toBe(0);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto("/admin/preview");
  await expect(page).toHaveURL(/\/admin\/login/);
  expect(
    (
      await request.post("/admin/export", {
        headers: { origin: "http://localhost:3100" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/newsletter", {
        headers: { origin: "http://evil.test" },
        data: { email: "test@example.com", consent: true, token: "x" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/newsletter", {
        headers: { origin: "http://localhost:3100" },
        data: { email: "test@example.com", consent: true, token: "x" },
      })
    ).status(),
  ).toBe(503);
});
test("token pages require confirmation and handle invalid tokens", async ({
  page,
}) => {
  await page.goto("/newsletter/verify#token=invalid");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await page.getByRole("button", { name: "Confirm my subscription" }).click();
  await expect(page.getByRole("status")).toContainText("invalid or expired");
  await page.goto("/newsletter/unsubscribe#token=invalid");
  await page.getByRole("button", { name: "Confirm unsubscribe" }).click();
  await expect(page.getByRole("status")).toContainText("invalid");
});
test("privacy choice persists and is reversible", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Decline", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Privacy choices" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Privacy choices" }).click();
  await page.getByRole("button", { name: "Allow", exact: true }).click();
  expect(
    await page.evaluate(() => localStorage.getItem("referral-consent")),
  ).toBe("yes");
});
test("public page accessibility has no serious violations", async ({
  page,
}) => {
  await page.goto("/");
  // Audit the settled UI rather than transient text opacity during entrance effects.
  await expect(page.locator(".artwork")).toHaveAttribute(
    "data-enhanced",
    "true",
  );
  await page.evaluate(async () => {
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    await Promise.all(
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.effect?.getTiming().iterations !== Infinity &&
            animation.playState !== "paused",
        )
        .map((animation) => animation.finished.catch(() => {})),
    );
  });
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});

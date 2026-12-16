import { test, expect } from "@playwright/test";

test("illustrative chart responds to desktop pointers and pauses offscreen", async ({
  page,
}) => {
  await page.goto("/");
  const chart = page.locator(".artwork");
  await expect(chart).toHaveAttribute("data-running", "true");
  if (
    await page.evaluate(
      () => matchMedia("(hover: hover) and (pointer: fine)").matches,
    )
  ) {
    const box = (await chart.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.4);
    await expect(chart).toHaveAttribute("data-interacting", "true");
    await expect(chart.locator(".chart-highlight")).toHaveAttribute(
      "transform",
      /translate\(/,
    );
    await page.mouse.move(0, 0);
    await expect(chart).toHaveAttribute("data-interacting", "false");
  }
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(chart).toHaveAttribute("data-running", "false");
});

test("reduced motion shows a static complete chart and readable content", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".artwork")).toHaveAttribute(
    "data-running",
    "false",
  );
  const style = await page.locator(".chart-line").evaluate((element) => ({
    animation: getComputedStyle(element).animationName,
    offset: getComputedStyle(element).strokeDashoffset,
  }));
  expect(style.animation).toBe("none");
  expect(parseFloat(style.offset)).toBe(0);
  await page.locator("#services").scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("link", { name: /Trading cashbacks/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.getAnimations().filter((a) => a.playState === "running")
          .length,
    ),
  ).toBe(0);
});

test("Telegram CTAs use one official destination and footer uses dark original", async ({
  page,
}) => {
  await page.goto("/");
  const links = page.locator("a.telegram-link");
  expect(await links.count()).toBe(1);
  await expect(page.locator("footer a.telegram-link")).toHaveCount(1);
  await expect(
    page.locator("main a.telegram-link,header a.telegram-link"),
  ).toHaveCount(0);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("href", "https://t.me/deFondes");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  }
  await expect(page.locator("footer .logo img")).toHaveAttribute(
    "src",
    /footerlogo\.png/,
  );
  await page.goto("/community");
  await expect(page.locator("footer a.telegram-link")).toHaveAttribute(
    "href",
    "https://t.me/deFondes",
  );
  await expect(page.locator("main a.telegram-link")).toHaveCount(0);
});

test("content stays readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3100/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".service-card").first()).toBeVisible();
  expect(
    await page
      .locator(".service-card")
      .first()
      .evaluate((element) => getComputedStyle(element).opacity),
  ).toBe("1");
  await context.close();
});

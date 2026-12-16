import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("partner layouts, viewport sizing and footer communication links", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of ["/", "/partners", "/partners/fxpro"]) {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.locator("video")).toHaveCount(1);
    await expect(page.locator("footer a.telegram-link")).toHaveCount(1);
    await expect(
      page.locator("header a.telegram-link,main a.telegram-link"),
    ).toHaveCount(0);
    await expect(page.locator('footer a[href^="tel:"]')).toHaveCount(0);
    await expect(
      page.locator("footer .communication-unconfigured").last(),
    ).toContainText("Number pending");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (path === "/") {
      await expect(page.locator(".artwork")).toHaveAttribute(
        "data-enhanced",
        "true",
      );
      const layout = await page.evaluate(() => ({
        width: innerWidth,
        height: innerHeight,
        bottom: document.querySelector(".home-hero")!.getBoundingClientRect()
          .bottom,
        partner: document
          .querySelector(".home-partner-section")!
          .getBoundingClientRect().height,
      }));
      if (layout.width >= 1024) {
        expect(Math.abs(layout.bottom - layout.height)).toBeLessThanOrEqual(2);
        expect(layout.partner).toBeGreaterThanOrEqual(400);
        expect(layout.partner).toBeLessThanOrEqual(650);
      }
      await expect(
        page.getByRole("link", { name: "View partner", exact: false }),
      ).toHaveAttribute("href", "/partners/fxpro");
    }
    if (path === "/partners/fxpro") {
      await expect(
        page.locator(".page-hero .partner-hero-logo img"),
      ).toHaveAttribute("alt", "FxPro Partner");
      await expect(page.locator(".partner-main-grid img")).toHaveCount(0);
      await expect(
        page.getByRole("link", { name: /Cashback eligibility/ }),
      ).toHaveAttribute("href", "/cashbacks");
    }
    await page.screenshot({
      path: `test-results/partner-update/${info.project.name}-${path === "/" ? "home" : path.replaceAll("/", "-")}.png`,
      fullPage: true,
    });
  }
  expect(errors).toEqual([]);
});

test("native video autoplays muted, pauses, resumes and loops", async ({
  page,
}) => {
  await page.goto("/");
  const video = page.locator("video");
  await video.scrollIntoViewIfNeeded();
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).paused))
    .toBe(false);
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).videoWidth))
    .toBe(1920);
  const props = await video.evaluate((element) => {
    const v = element as HTMLVideoElement;
    return {
      muted: v.muted,
      loop: v.loop,
      inline: v.playsInline,
      controls: v.controls,
      pip: v.disablePictureInPicture,
      width: v.videoWidth,
      height: v.videoHeight,
      fit: getComputedStyle(v).objectFit,
    };
  });
  expect(props).toEqual({
    muted: true,
    loop: true,
    inline: true,
    controls: false,
    pip: true,
    width: 1920,
    height: 1080,
    fit: "contain",
  });
  await page.getByRole("button", { name: "Pause FxPro video" }).click();
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).paused))
    .toBe(true);
  await page.locator("footer").scrollIntoViewIfNeeded();
  await video.scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("button", { name: "Play FxPro video" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Play FxPro video" }).click();
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).paused))
    .toBe(false);
  await video.evaluate((v) => {
    (v as HTMLVideoElement).currentTime =
      (v as HTMLVideoElement).duration - 0.2;
  });
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).currentTime))
    .toBeLessThan(2);
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).paused))
    .toBe(true);
  await video.scrollIntoViewIfNeeded();
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).paused))
    .toBe(false);
});

test("reduced motion keeps the poster static with explicit playback available", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/partners");
  const video = page.locator("video");
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute("poster", "/videos/fxpro-poster.jpg");
  await expect(video).not.toHaveAttribute("src", /./);
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).paused))
    .toBe(true);
  await page.getByRole("button", { name: "Play FxPro video" }).click();
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).paused))
    .toBe(false);
  await page.getByRole("button", { name: "Pause FxPro video" }).click();
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});

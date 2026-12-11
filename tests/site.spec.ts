import { test, expect } from "@playwright/test";
import deployment from "../data/deployment.json";

test("Page assets and SEO URLs use the GitHub Pages project path", async ({
  page,
  request,
}) => {
  const { origin, basePath } = deployment;
  await page.goto("./");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    `${basePath}/icon.svg`,
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    `${origin}${basePath}/og.png`,
  );

  const styles = await page
    .locator('link[rel="stylesheet"]')
    .first()
    .getAttribute("href");
  const script = await page.locator("script[src]").first().getAttribute("src");
  for (const path of [styles, script]) {
    expect(path).toMatch(`${basePath}/_next/`);
    expect((await request.get(path!)).ok()).toBe(true);
  }
  for (const path of ["og.png", "icon.svg"]) {
    expect((await request.get(path)).ok()).toBe(true);
  }
  const sitemap = await request.get("sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain(
    `<loc>${origin}${basePath}/research/</loc>`,
  );
  const robots = await request.get("robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(
    `Sitemap: ${origin}${basePath}/sitemap.xml`,
  );
});
const routes = [
  "./",
  "research/",
  "build/",
  "writing/",
  "music/",
  "about/",
  "research/reverse-capability/",
  "research/audio-captcha-sok/",
  "research/modellect/",
];
for (const width of [375, 768, 1440])
  test(`All routes render without overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("nav a")).toHaveCount(5);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await expect(page).toHaveTitle(/Mingjie Quinn Bao/);
    }
    expect(errors).toEqual([]);
  });
test("Research filters and links work", async ({ page }) => {
  await page.goto("./");
  const research = page
    .getByRole("navigation")
    .getByRole("link", { name: /research/i });
  await research.click();
  await expect(page).toHaveURL(`${deployment.basePath}/research/`);
  await expect(research).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "language", exact: true }).click();
  await expect(page.locator(".project-entry")).toHaveCount(1);
  await page.locator(".project-entry").click();
  await expect(page).toHaveURL(`${deployment.basePath}/research/modellect/`);
  await expect(page.locator("h1")).toHaveText("Modellect");
  await page.getByRole("link", { name: "← RESEARCH INDEX" }).click();
  await expect(page.locator(".project-entry")).toHaveCount(3);
});
test("Keyboard navigation and signal pause", async ({ page }) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(
    page.getByRole("button", { name: "Resume motion" }),
  ).toHaveAttribute("aria-pressed", "true");
  const first = await page
    .locator("canvas")
    .evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.waitForTimeout(180);
  expect(
    await page
      .locator("canvas")
      .evaluate((c: HTMLCanvasElement) => c.toDataURL()),
  ).toBe(first);
});
test("Reduced motion is static and screenshots", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page.waitForTimeout(300);
  const first = await page
    .locator("canvas")
    .evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.waitForTimeout(200);
  expect(
    await page
      .locator("canvas")
      .evaluate((c: HTMLCanvasElement) => c.toDataURL()),
  ).toBe(first);
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.screenshot({
    path: "test-results/home-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 850 });
  await page.screenshot({
    path: "test-results/home-mobile.png",
    fullPage: true,
  });
  await page.goto("music/");
  await page.screenshot({
    path: "test-results/music-mobile.png",
    fullPage: true,
  });
});

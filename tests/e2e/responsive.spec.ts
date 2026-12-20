import { expect, test } from "@playwright/test";

const widths = [
  320, 360, 375, 390, 414, 430, 480, 600, 768, 820, 912, 1024, 1280, 1366, 1440, 1536, 1920, 2560,
  3840,
];

for (const width of widths) {
  test.describe(`responsive ${width}px`, () => {
    test.use({ viewport: { width, height: Math.max(480, Math.round(width * 0.62)) } });

    test(`renders without overflow at ${width}px`, async ({ page }) => {
      test.setTimeout(60_000);
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto("/vanilla.html?dpr=1");
      await expect(page.locator("canvas")).toBeVisible();
      await page.waitForFunction(() => {
        const canvas = document.querySelector("canvas");
        return Boolean(canvas && canvas.width > 0 && canvas.height > 0);
      });
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
      expect(errors).toEqual([]);
    });
  });
}

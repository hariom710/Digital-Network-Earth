import { expect, test } from "@playwright/test";

test("development preview loads the core module without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/?time=1&dpr=1");
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator("#status")).toContainText("WebGL 2 ready");
  const state = await page.evaluate(() => {
    const debug = (
      window as unknown as { __dneDebug?: { version: string; stats: { particleCount: number } } }
    ).__dneDebug;
    return debug ? { version: debug.version, particleCount: debug.stats.particleCount } : null;
  });
  expect(state?.version).toBe("0.1.0-dev.0");
  expect(state?.particleCount).toBe(60000);
  expect(errors).toEqual([]);
});

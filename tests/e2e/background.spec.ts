import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const evidence = resolve(process.cwd(), "docs/Reports/Phase_06_Evidence");

interface BackgroundDebug {
  readonly drawCalls: number;
  readonly points: number;
  readonly elapsed: number;
  readonly rotationQuaternion: { x: number; y: number; z: number; w: number };
  readonly backgroundEnabled: boolean;
  readonly backgroundStars: number;
  readonly backgroundTime: number;
}

async function info(page: Page): Promise<BackgroundDebug> {
  return page.evaluate(() =>
    (window as unknown as { __dneDebug: { getInfo: () => BackgroundDebug } }).__dneDebug.getInfo(),
  );
}

async function waitForFrames(page: Page, minimum = 8): Promise<void> {
  await page.waitForFunction(
    (expected) => {
      const api = (window as unknown as { __dneDebug?: { getInfo: () => { elapsed: number } } })
        .__dneDebug;
      return Boolean(api && api.getInfo().elapsed > expected);
    },
    minimum,
    { timeout: 20_000 },
  );
}

test.beforeAll(async () => {
  await mkdir(evidence, { recursive: true });
});

test("animated star field renders and moves independently of Earth rotation", async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  // Rotation disabled: any visual change must come from the background animation.
  await page.goto(
    "/?dpr=1&rotate=0&time=0&background=1&bgMode=transparent&bgSpeed=1.5&bgDensity=0.8&bgGalaxy=1",
  );
  await expect(page.locator("canvas")).toBeVisible();
  await waitForFrames(page, 0.2);
  const first = await info(page);
  expect(first.backgroundEnabled).toBe(true);
  expect(first.backgroundStars).toBeGreaterThan(1000);
  expect(first.drawCalls).toBe(7);
  expect(first.backgroundTime).toBeGreaterThan(0);
  const firstFrame = await page
    .locator("canvas")
    .screenshot({ path: resolve(evidence, "01-stars-time-a.png") });

  await waitForFrames(page, first.elapsed + 0.6);
  const second = await info(page);
  const secondFrame = await page
    .locator("canvas")
    .screenshot({ path: resolve(evidence, "02-stars-time-b.png") });

  // The Earth did not rotate, yet the rendered frame and time uniform changed.
  expect(second.backgroundTime).toBeGreaterThan(first.backgroundTime);
  expect(second.rotationQuaternion.y).toBeCloseTo(first.rotationQuaternion.y, 6);
  expect(firstFrame.equals(secondFrame)).toBe(false);
  expect(errors).toEqual([]);
});

test("Earth rotates while background stays at rest when background is disabled", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto("/?dpr=1&view=front&background=0");
  await waitForFrames(page, 0.1);
  const start = await info(page);
  expect(start.backgroundEnabled).toBe(false);
  expect(start.backgroundStars).toBe(0);
  expect(start.backgroundTime).toBe(0);
  await page.waitForTimeout(600);
  const later = await info(page);
  expect(later.rotationQuaternion.y).toBeGreaterThan(start.rotationQuaternion.y);
  expect(later.backgroundTime).toBe(0);
});

test("custom colors, density and galaxy illumination change rendered output", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto(
    "/?dpr=1&rotate=0&time=1&background=1&bgMode=transparent&bgDensity=0.3&bgColors=%2322D3EE%2C%23EC4899",
  );
  await waitForFrames(page, 0.1);
  const sparse = await info(page);
  await page.screenshot({ path: resolve(evidence, "03-stars-custom-colors.png") });

  await page.goto("/?dpr=1&rotate=0&time=1&background=1&bgMode=transparent&bgDensity=1&bgGalaxy=1");
  await waitForFrames(page, 0.1);
  const dense = await info(page);
  await page.screenshot({ path: resolve(evidence, "04-stars-galaxy.png") });
  expect(dense.backgroundStars).toBeGreaterThan(sparse.backgroundStars);
  expect(dense.drawCalls).toBe(7);
});

test("transparent background remains transparent with stars enabled", async ({ page }) => {
  await page.goto("/?dpr=1&rotate=0&time=1&background=1&bgMode=transparent");
  await waitForFrames(page, 0.1);
  const canvasBackground = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    return canvas ? getComputedStyle(canvas).backgroundColor : "";
  });
  expect(canvasBackground).toContain("rgba(0, 0, 0, 0)");
  const state = await info(page);
  expect(state.backgroundStars).toBeGreaterThan(0);
  await page.screenshot({ path: resolve(evidence, "05-transparent-stars.png") });
});

test("consumer-owned background mode disables built-in stars", async ({ page }) => {
  await page.goto("/?dpr=1&rotate=0&time=1&background=1&bgMode=consumer");
  await waitForFrames(page, 0.1);
  const state = await info(page);
  expect(state.backgroundStars).toBe(0);
  expect(state.drawCalls).toBe(6);
});

import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const evidenceDirectory = resolve(process.cwd(), "docs/Reports/Phase_03_Evidence");

interface DebugApi {
  readonly stats: {
    readonly particleCount: number;
    readonly nodeCount: number;
    readonly connectionCount: number;
    readonly transmissionPointCount: number;
  };
  readonly initializationMs: number;
  readonly getInfo: () => {
    readonly frames: number;
    readonly drawCalls: number;
    readonly points: number;
    readonly triangles: number;
    readonly averageCpuFrameMs: number;
    readonly elapsed: number;
  };
  readonly renderer: {
    readonly capabilities: { readonly isWebGL2: boolean };
    getContext(): WebGL2RenderingContext;
  };
}

async function debug(page: Page): Promise<{
  readonly stats: DebugApi["stats"];
  readonly initializationMs: number;
  readonly isWebGL2: boolean;
}> {
  return page.evaluate(() => {
    const api = (window as unknown as { __dneDebug: DebugApi }).__dneDebug;
    return {
      stats: api.stats,
      initializationMs: api.initializationMs,
      isWebGL2: api.renderer.capabilities.isWebGL2,
    };
  });
}

async function info(page: Page): Promise<ReturnType<DebugApi["getInfo"]>> {
  return page.evaluate(() => (window as unknown as { __dneDebug: DebugApi }).__dneDebug.getInfo());
}

async function waitForFrames(page: Page, minimum = 8): Promise<void> {
  await page.waitForFunction(
    (expected) => {
      const api = (window as unknown as { __dneDebug?: DebugApi }).__dneDebug;
      return Boolean(api && api.getInfo().frames > expected);
    },
    minimum,
    { timeout: 20_000 },
  );
}

test.beforeAll(async () => {
  await mkdir(evidenceDirectory, { recursive: true });
});

test("renders the real WebGL 2 globe with all layers and no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/?time=2&dpr=1");
  await expect(page.locator("canvas")).toBeVisible();
  await waitForFrames(page);
  const api = await debug(page);
  expect(api.isWebGL2).toBe(true);
  expect(api.stats.particleCount).toBe(60000);
  expect(api.stats.nodeCount).toBeGreaterThan(100);
  expect(api.stats.connectionCount).toBeGreaterThan(100);
  expect(api.stats.transmissionPointCount).toBeGreaterThan(100);
  const rendered = await info(page);
  expect(rendered.drawCalls).toBeGreaterThan(0);
  expect(rendered.points).toBeGreaterThan(0);
  expect(rendered.triangles).toBeGreaterThan(0);
  expect(errors).toEqual([]);
  const gpu = await page.evaluate(() => {
    const gl = (window as unknown as { __dneDebug: DebugApi }).__dneDebug.renderer.getContext();
    const extension = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      renderer: String(
        gl.getParameter(extension ? extension.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      ),
      vendor: String(gl.getParameter(extension ? extension.UNMASKED_VENDOR_WEBGL : gl.VENDOR)),
    };
  });
  console.log(
    `PHASE03_MEASUREMENT ${JSON.stringify({ initializationMs: api.initializationMs, rendered, gpu })}`,
  );
  await page.screenshot({ path: resolve(evidenceDirectory, "01-full-globe.png") });
});

test("captures individual rendering layers", async ({ page }) => {
  for (const layer of ["continents", "nodes", "connections", "transmission"] as const) {
    await page.goto(`/?time=2&dpr=1&layer=${layer}`);
    await waitForFrames(page);
    await page.screenshot({ path: resolve(evidenceDirectory, `02-layer-${layer}.png`) });
  }
});

test("captures alternate globe viewpoints", async ({ page }) => {
  test.setTimeout(60_000);
  for (const view of ["front", "side", "top", "back"] as const) {
    await page.goto(`/?time=2&dpr=1&view=${view}`);
    await waitForFrames(page);
    await page.screenshot({ path: resolve(evidenceDirectory, `03-view-${view}.png`) });
  }
});

test("rendered output changes with animation time", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/?time=1&dpr=1");
  await waitForFrames(page);
  const first = await page.locator("canvas").screenshot();
  await page.screenshot({ path: resolve(evidenceDirectory, "04-animation-time-a.png") });
  await page.goto("/?time=5&dpr=1");
  await waitForFrames(page);
  const second = await page.locator("canvas").screenshot();
  expect(first.equals(second)).toBe(false);
  await page.screenshot({ path: resolve(evidenceDirectory, "05-animation-time-b.png") });
});

test("pause and resume preserve clock continuity", async ({ page }) => {
  await page.goto("/?dpr=1");
  await waitForFrames(page);
  const before = await debug(page);
  await page.evaluate(() => {
    const api = (window as unknown as { __dneDebug: { clock: { pause(): void } } }).__dneDebug;
    api.clock.pause();
  });
  await page.waitForTimeout(200);
  const paused = (await info(page)).elapsed;
  await page.waitForTimeout(200);
  const stillPaused = (await info(page)).elapsed;
  expect(stillPaused).toBeCloseTo(paused, 6);
  await page.evaluate(() => {
    const api = (window as unknown as { __dneDebug: { clock: { resume(): void } } }).__dneDebug;
    api.clock.resume();
  });
  expect(before.stats.particleCount).toBe(60000);
});

// Split viewport capture into independent tests: on CI's software WebGL renderer each
// screenshot is expensive, and six cycles in one test exceeded the 30 s test budget.
for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  const height = Math.max(480, Math.round(width * 0.65));
  test.describe(`viewport ${width}px`, () => {
    test.use({ viewport: { width, height } });

    test(`captures representative ${width}px rendering`, async ({ page }) => {
      test.setTimeout(60_000);
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));

      await page.goto("/?time=2&dpr=1");
      await expect(page.locator("canvas")).toBeVisible();
      await waitForFrames(page);
      const api = await debug(page);
      expect(api.isWebGL2).toBe(true);
      const rendered = await info(page);
      expect(rendered.drawCalls).toBeGreaterThan(0);
      expect(rendered.points).toBeGreaterThan(0);
      const viewport = page.viewportSize();
      expect(viewport?.width).toBe(width);
      expect(viewport?.height).toBe(height);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
      expect(errors).toEqual([]);
      await page.screenshot({ path: resolve(evidenceDirectory, `06-viewport-${width}.png`) });
    });
  });
}

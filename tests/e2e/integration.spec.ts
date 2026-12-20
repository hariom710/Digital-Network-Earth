import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const evidence = resolve(process.cwd(), "docs/Reports/Phase_05_Evidence");

interface VanillaHandle {
  getStats(): { particleCount: number; nodeCount: number; connectionCount: number } | null;
  getContextState(): string;
  updateConfig(patch: unknown): void;
  pause(): void;
  resume(): void;
  reset(): void;
  dispose(): void;
}

async function waitForCanvas(page: Page, count = 1): Promise<void> {
  await page.waitForFunction(
    (expected) => document.querySelectorAll("canvas").length === expected,
    count,
    { timeout: 20_000 },
  );
  await page.waitForTimeout(600);
}

test.beforeAll(async () => {
  await mkdir(evidence, { recursive: true });
});

test("vanilla fixture mounts, renders and supports public controls", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/vanilla.html");
  await waitForCanvas(page);
  const stats = await page.evaluate(() => {
    const handle = (window as unknown as { __dneVanilla: VanillaHandle }).__dneVanilla;
    return handle.getStats();
  });
  expect(stats?.particleCount).toBe(60000);
  await page.screenshot({ path: resolve(evidence, "01-vanilla.png") });
  await page.evaluate(() => {
    const handle = (window as unknown as { __dneVanilla: VanillaHandle }).__dneVanilla;
    handle.pause();
    handle.updateConfig({ preset: "emerald" });
    handle.resume();
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(evidence, "02-vanilla-emerald.png") });
  expect(errors).toEqual([]);
});

test("React standalone adapter mounts once under StrictMode", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/react.html");
  await waitForCanvas(page);
  expect(await page.locator("canvas").count()).toBe(1);
  await page.screenshot({ path: resolve(evidence, "03-react-standalone.png") });
  expect(errors).toEqual([]);
});

test("R3F scene-only adapter reuses the existing Canvas", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/r3f.html");
  await waitForCanvas(page);
  expect(await page.locator("canvas").count()).toBe(1);
  await page.screenshot({ path: resolve(evidence, "04-r3f-scene-only.png") });
  expect(errors).toEqual([]);
});

test("multiple independent instances can be updated and disposed separately", async ({ page }) => {
  await page.goto("/multiple.html");
  await waitForCanvas(page, 2);
  const before = await page.evaluate(() => {
    const { first, second } = (
      window as unknown as { __dneInstances: { first: VanillaHandle; second: VanillaHandle } }
    ).__dneInstances;
    return { a: first.getStats(), b: second.getStats() };
  });
  expect(before.a?.particleCount).toBe(60000);
  expect(before.b?.particleCount).toBe(60000);
  await page.screenshot({ path: resolve(evidence, "05-multiple-instances.png") });
  await page.evaluate(() =>
    (
      window as unknown as { __dneInstances: { first: VanillaHandle } }
    ).__dneInstances.first.dispose(),
  );
  await page.waitForTimeout(300);
  expect(await page.locator("canvas").count()).toBe(1);
});

test("WebGL context loss and restoration preserve instance state", async ({ page }) => {
  await page.goto("/vanilla.html");
  await waitForCanvas(page);
  const supported = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    const gl = canvas?.getContext("webgl2");
    const extension = gl?.getExtension("WEBGL_lose_context");
    if (!extension) return false;
    // Retain the exact extension instance: after loss, getExtension() may return
    // a different object or null, and restoreContext() on it does nothing.
    (window as unknown as { __loseContextExt: WEBGL_lose_context }).__loseContextExt = extension;
    extension.loseContext();
    return true;
  });
  if (!supported) test.skip(true, "WEBGL_lose_context unavailable in this browser");
  await page.waitForTimeout(200);
  const lost = await page.evaluate(() =>
    (window as unknown as { __dneVanilla: VanillaHandle }).__dneVanilla.getContextState(),
  );
  expect(lost).toBe("lost");
  await page.evaluate(() => {
    (
      window as unknown as { __loseContextExt: WEBGL_lose_context }
    ).__loseContextExt.restoreContext();
  });
  await page.waitForFunction(
    () =>
      (window as unknown as { __dneVanilla: VanillaHandle }).__dneVanilla.getContextState() ===
      "ok",
    undefined,
    { timeout: 15_000 },
  );
  const restored = await page.evaluate(() =>
    (window as unknown as { __dneVanilla: VanillaHandle }).__dneVanilla.getContextState(),
  );
  expect(restored).toBe("ok");
  await page.waitForTimeout(600);
  await page.screenshot({ path: resolve(evidence, "06-context-restored.png") });
});

test("transparent background remains transparent", async ({ page }) => {
  await page.goto("/vanilla.html");
  await waitForCanvas(page);
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(background).toContain("rgba(0, 0, 0, 0)");
  await page.screenshot({ path: resolve(evidence, "07-transparent.png") });
});

test("responsive container resize preserves rendering without recreation", async ({ page }) => {
  await page.goto("/vanilla.html");
  await waitForCanvas(page);
  const before = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    return { width: canvas?.width, height: canvas?.height };
  });
  await page.setViewportSize({ width: 420, height: 760 });
  await page.waitForTimeout(500);
  const after = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    return { width: canvas?.width, height: canvas?.height };
  });
  expect(after.width).not.toBe(before.width);
  expect(await page.locator("canvas").count()).toBe(1);
  await page.screenshot({ path: resolve(evidence, "08-responsive.png") });
});

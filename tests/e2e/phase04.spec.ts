import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const evidence = resolve(process.cwd(), "docs/Reports/Phase_04_Evidence");

interface DebugApi {
  readonly stats: {
    readonly particleCount: number;
    readonly nodeCount: number;
    readonly connectionCount: number;
    readonly transmissionPointCount: number;
  };
  readonly reducedMotion: boolean;
  readonly getInfo: () => {
    readonly frames: number;
    readonly drawCalls: number;
    readonly points: number;
    readonly triangles: number;
    readonly elapsed: number;
    readonly rotationState: string;
    readonly rotationQuaternion: { x: number; y: number; z: number; w: number };
    readonly autoRotationBlend: number;
  };
  readonly setRotationSpeed: (value: number) => void;
  readonly setRotationDirection: (value: 1 | -1) => void;
  readonly pauseRotation: () => void;
  readonly resumeRotation: () => void;
  readonly resetRotation: () => void;
  readonly pause: () => void;
  readonly resume: () => void;
  readonly dispose: () => void;
}

async function info(page: Page): Promise<ReturnType<DebugApi["getInfo"]>> {
  return page.evaluate(() => (window as unknown as { __dneDebug: DebugApi }).__dneDebug.getInfo());
}

async function waitForFrames(page: Page, minimum = 10): Promise<void> {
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
  await mkdir(evidence, { recursive: true });
});

test("atmosphere renders and can be disabled without changing other layers", async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/?time=2&dpr=1&rotate=0&view=front");
  await waitForFrames(page);
  const enabled = await page.locator("canvas").screenshot();
  const state = await info(page);
  expect(state.drawCalls).toBe(6);
  expect(state.points).toBeGreaterThan(60000);
  await page.screenshot({ path: resolve(evidence, "02-combined-globe.png") });

  await page.goto("/?time=2&dpr=1&rotate=0&view=front&atmosphere=0");
  await waitForFrames(page);
  const disabled = await page.locator("canvas").screenshot();
  expect(enabled.equals(disabled)).toBe(false);
  const disabledState = await info(page);
  expect(disabledState.drawCalls).toBe(5);
  await page.screenshot({ path: resolve(evidence, "03-atmosphere-disabled.png") });
  expect(errors).toEqual([]);
});

test("automatic rotation is continuous, directional and speed-change-safe", async ({ page }) => {
  await page.goto("/?dpr=1&view=front");
  await waitForFrames(page);
  const start = await info(page);
  await page.waitForTimeout(500);
  const after = await info(page);
  expect(after.rotationQuaternion.y).toBeGreaterThan(start.rotationQuaternion.y);
  await page.screenshot({ path: resolve(evidence, "04-rotation-time-a.png") });
  await page.waitForTimeout(500);
  const later = await info(page);
  expect(later.rotationQuaternion.y).toBeGreaterThan(after.rotationQuaternion.y);
  await page.screenshot({ path: resolve(evidence, "05-rotation-time-b.png") });

  await page.evaluate(() =>
    (window as unknown as { __dneDebug: DebugApi }).__dneDebug.pauseRotation(),
  );
  const beforeSpeedChange = await info(page);
  await page.evaluate(() => {
    const api = (window as unknown as { __dneDebug: DebugApi }).__dneDebug;
    api.setRotationSpeed(0.5);
  });
  const afterSpeedChange = await info(page);
  expect(afterSpeedChange.rotationQuaternion.y).toBeCloseTo(
    beforeSpeedChange.rotationQuaternion.y,
    6,
  );
  await page.evaluate(() =>
    (window as unknown as { __dneDebug: DebugApi }).__dneDebug.resumeRotation(),
  );
  await page.evaluate(() => {
    const api = (window as unknown as { __dneDebug: DebugApi }).__dneDebug;
    api.setRotationDirection(-1);
  });
  const reversedStart = await info(page);
  await page.waitForTimeout(400);
  const reversed = await info(page);
  expect(reversed.rotationQuaternion.y).toBeLessThan(reversedStart.rotationQuaternion.y);
});

test("mouse drag pauses auto-rotation and leaves network animation running", async ({ page }) => {
  await page.goto("/?dpr=1&view=front");
  await waitForFrames(page);
  const before = await info(page);
  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2 + 90, box!.y + box!.height / 2 + 20, { steps: 6 });
  const during = await info(page);
  expect(during.rotationState).toBe("INTERACTING");
  await page.mouse.up();
  const after = await info(page);
  expect(after.elapsed).toBeGreaterThan(before.elapsed);
  expect(after.rotationQuaternion.y).not.toBeCloseTo(before.rotationQuaternion.y, 4);
  await page.screenshot({ path: resolve(evidence, "06-after-mouse-drag.png") });
  // Frame deltas are clamped, so slow software rendering makes the idle-delay timer
  // advance more slowly than wall-clock time. Wait for the actual state transition
  // instead of assuming a fixed 3 s wall-clock budget.
  await page.waitForFunction(
    () => {
      const state = (window as unknown as { __dneDebug: DebugApi }).__dneDebug.getInfo()
        .rotationState;
      return state === "AUTO_ROTATING" || state === "RESUMING";
    },
    undefined,
    { timeout: 20_000 },
  );
  const resumed = await info(page);
  expect(["AUTO_ROTATING", "RESUMING"]).toContain(resumed.rotationState);
});

test("touch drag rotates and pointer cancellation does not stick", async ({ page }) => {
  await page.goto("/?dpr=1&view=front");
  await waitForFrames(page);
  const before = await info(page);
  await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    if (!canvas) throw new Error("canvas missing");
    const options = {
      pointerId: 7,
      pointerType: "touch",
      bubbles: true,
      clientX: 200,
      clientY: 200,
      button: 0,
    };
    canvas.dispatchEvent(new PointerEvent("pointerdown", options));
    canvas.dispatchEvent(
      new PointerEvent("pointermove", { ...options, clientX: 300, clientY: 210 }),
    );
    canvas.dispatchEvent(new PointerEvent("pointercancel", options));
  });
  await waitForFrames(page, before.frames + 2);
  const after = await info(page);
  expect(after.rotationQuaternion.y).not.toBeCloseTo(before.rotationQuaternion.y, 4);
  expect(after.rotationState).not.toBe("INTERACTING");
  await page.screenshot({ path: resolve(evidence, "07-after-touch-drag.png") });
});

test("explicit pause prevents auto-resume and reset restores orientation", async ({ page }) => {
  await page.goto("/?dpr=1&view=front");
  await waitForFrames(page);
  await page.evaluate(() => {
    const api = (window as unknown as { __dneDebug: DebugApi }).__dneDebug;
    api.pauseRotation();
  });
  const paused = await info(page);
  await page.waitForTimeout(400);
  const still = await info(page);
  expect(still.rotationState).toBe("PAUSED");
  expect(still.rotationQuaternion.y).toBeCloseTo(paused.rotationQuaternion.y, 6);
  await page.evaluate(() => {
    const api = (window as unknown as { __dneDebug: DebugApi }).__dneDebug;
    api.resetRotation();
  });
  const reset = await info(page);
  expect(reset.rotationQuaternion.y).toBeCloseTo(0, 6);
  expect(reset.rotationQuaternion.w).toBeCloseTo(1, 6);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("respects the explicit reduced-motion preference while allowing drag", async ({ page }) => {
    await page.goto("/?dpr=1&view=front");
    await waitForFrames(page);
    const first = await info(page);
    expect(first.rotationState).toBe("PAUSED");
    await page.waitForTimeout(400);
    const second = await info(page);
    expect(second.rotationQuaternion.y).toBeCloseTo(first.rotationQuaternion.y, 6);
    await page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      if (!canvas) throw new Error("canvas missing");
      const options = {
        pointerId: 9,
        pointerType: "mouse",
        bubbles: true,
        clientX: 200,
        clientY: 200,
        button: 0,
      };
      canvas.dispatchEvent(new PointerEvent("pointerdown", options));
      canvas.dispatchEvent(
        new PointerEvent("pointermove", { ...options, clientX: 280, clientY: 200 }),
      );
      canvas.dispatchEvent(new PointerEvent("pointerup", options));
    });
    const dragged = await info(page);
    expect(dragged.rotationQuaternion.y).toBeGreaterThan(0);
  });
});

test("captures mobile and desktop evidence and disposes cleanly", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto("/?time=2&dpr=1&rotate=0");
  await waitForFrames(page);
  await page.screenshot({ path: resolve(evidence, "08-mobile-viewport.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await waitForFrames(page);
  await page.screenshot({ path: resolve(evidence, "09-desktop-viewport.png") });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.evaluate(() => (window as unknown as { __dneDebug: DebugApi }).__dneDebug.dispose());
  await page.waitForTimeout(200);
  expect(errors).toEqual([]);
});

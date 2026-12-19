import { describe, expect, it } from "vitest";

import { RotationController } from "../../src/animation/rotation-controller.ts";
import { DEFAULT_ROTATION, resolveRenderConfig } from "../../src/config/visual.ts";
import { PointerInteraction } from "../../src/interaction/pointer-interaction.ts";

const rotationConfig = () => ({ ...DEFAULT_ROTATION });

describe("Phase 04 configuration", () => {
  it("merges nested configuration and validates bounds", () => {
    const config = resolveRenderConfig({
      atmosphere: { intensity: 1.2 },
      rotation: { speed: 0.2 },
    });
    expect(config.atmosphere.intensity).toBe(1.2);
    expect(config.atmosphere.color).toBe("#3B82F6");
    expect(config.rotation.speed).toBe(0.2);
    expect(() => resolveRenderConfig({ atmosphere: { intensity: 9 } })).toThrow();
    expect(() => resolveRenderConfig({ rotation: { speed: -1 } })).toThrow();
    expect(() => resolveRenderConfig({ rotation: { direction: 0 as 1 } })).toThrow();
    expect(() => resolveRenderConfig({ atmosphere: { color: "red" } })).toThrow();
  });
});

describe("rotation controller", () => {
  it("accumulates rotation from delta time", () => {
    const single = new RotationController(rotationConfig());
    const stepped = new RotationController(rotationConfig());
    single.update(0.1);
    for (let index = 0; index < 10; index += 1) stepped.update(0.01);
    expect(stepped.quaternion.x).toBeCloseTo(single.quaternion.x, 6);
    expect(stepped.quaternion.y).toBeCloseTo(single.quaternion.y, 6);
  });

  it("does not jump when speed changes", () => {
    const rotation = new RotationController(rotationConfig());
    rotation.update(0.1);
    const before = rotation.quaternion.y;
    rotation.setSpeed(2);
    expect(rotation.quaternion.y).toBe(before);
    rotation.update(0.1);
    expect(rotation.quaternion.y).not.toBe(before);
  });

  it("reverses direction smoothly", () => {
    const rotation = new RotationController(rotationConfig());
    rotation.setDirection(-1);
    rotation.update(0.2);
    expect(rotation.quaternion.y).toBeLessThan(0);
  });

  it("damps drag velocity and resumes automatically after idle delay", () => {
    const config = { ...rotationConfig(), idleDelay: 0.05, resumeDuration: 0.1, damping: 8 };
    const rotation = new RotationController(config);
    rotation.beginDrag();
    rotation.applyDrag(40, 0, 0.004);
    rotation.endDrag();
    expect(rotation.state).toBe("DAMPING");
    for (let index = 0; index < 120; index += 1) rotation.update(0.01);
    expect(["IDLE_WAIT", "RESUMING", "AUTO_ROTATING"]).toContain(rotation.state);
    for (let index = 0; index < 40; index += 1) rotation.update(0.01);
    expect(rotation.state).toBe("AUTO_ROTATING");
    expect(rotation.autoRotationBlend).toBe(1);
  });

  it("keeps explicit pause ahead of automatic resumption", () => {
    const rotation = new RotationController(rotationConfig());
    rotation.pause();
    for (let index = 0; index < 100; index += 1) rotation.update(0.1);
    expect(rotation.state).toBe("PAUSED");
    expect(rotation.isPaused).toBe(true);
    rotation.resume();
    expect(rotation.isPaused).toBe(false);
  });

  it("supports reduced motion without blocking explicit drag", () => {
    const rotation = new RotationController(rotationConfig(), true);
    expect(rotation.state).toBe("PAUSED");
    rotation.update(1);
    expect(rotation.quaternion.y).toBe(0);
    rotation.beginDrag();
    rotation.applyDrag(30, 0, 0.004);
    expect(Math.abs(rotation.quaternion.y)).toBeGreaterThan(0);
  });

  it("resets orientation without recreating resources", () => {
    const rotation = new RotationController(rotationConfig());
    rotation.update(0.5);
    rotation.reset();
    expect(rotation.quaternion.x).toBe(0);
    expect(rotation.quaternion.y).toBe(0);
    expect(rotation.quaternion.z).toBe(0);
    expect(rotation.quaternion.w).toBe(1);
    rotation.dispose();
    expect(rotation.state).toBe("DISPOSED");
  });
});

type Listener = (event: unknown) => void;

function fakeElement(): HTMLElement {
  const listeners = new Map<string, Listener[]>();
  return {
    style: { touchAction: "", userSelect: "" },
    addEventListener: (type: string, listener: Listener) => {
      const list = listeners.get(type) ?? [];
      list.push(listener);
      listeners.set(type, list);
    },
    removeEventListener: (type: string, listener: Listener) => {
      listeners.set(
        type,
        (listeners.get(type) ?? []).filter((item) => item !== listener),
      );
    },
    setPointerCapture: () => undefined,
    hasPointerCapture: () => false,
    releasePointerCapture: () => undefined,
    emit: (type: string, event: unknown) => {
      for (const listener of listeners.get(type) ?? []) listener(event);
    },
    count: (type: string) => (listeners.get(type) ?? []).length,
  } as unknown as HTMLElement;
}

describe("pointer interaction", () => {
  it("tracks one pointer, rotates and cleans up listeners", () => {
    const element = fakeElement();
    const rotation = new RotationController(rotationConfig());
    const interaction = new PointerInteraction(
      element,
      rotation,
      resolveRenderConfig().interaction,
    );
    const emitter = element as unknown as { emit: (type: string, event: unknown) => void };
    emitter.emit("pointerdown", {
      pointerId: 1,
      button: 0,
      pointerType: "mouse",
      clientX: 0,
      clientY: 0,
    });
    emitter.emit("pointermove", { pointerId: 1, pointerType: "mouse", clientX: 40, clientY: 0 });
    expect(rotation.quaternion.y).toBeGreaterThan(0);
    emitter.emit("pointerup", { pointerId: 1 });
    expect(interaction.hasActivePointer).toBe(false);
    interaction.dispose();
    interaction.dispose();
    const counter = element as unknown as { count: (type: string) => number };
    expect(counter.count("pointerdown")).toBe(0);
    expect(counter.count("pointermove")).toBe(0);
  });

  it("ignores additional pointers and disable requests", () => {
    const element = fakeElement();
    const rotation = new RotationController(rotationConfig());
    const interaction = new PointerInteraction(
      element,
      rotation,
      resolveRenderConfig().interaction,
    );
    const emitter = element as unknown as { emit: (type: string, event: unknown) => void };
    emitter.emit("pointerdown", {
      pointerId: 1,
      button: 0,
      pointerType: "mouse",
      clientX: 0,
      clientY: 0,
    });
    emitter.emit("pointerdown", {
      pointerId: 2,
      button: 0,
      pointerType: "touch",
      clientX: 0,
      clientY: 0,
    });
    expect(interaction.hasActivePointer).toBe(true);
    interaction.setEnabled(false);
    expect(interaction.hasActivePointer).toBe(false);
    interaction.dispose();
  });
});

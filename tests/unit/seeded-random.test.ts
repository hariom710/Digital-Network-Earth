import { describe, expect, it } from "vitest";

import { createSeededRandom, hashSeed } from "../../src/geography/seeded-random.ts";

describe("seeded random generation", () => {
  it("reproduces identical sequences for identical seeds", () => {
    const a = createSeededRandom(1234);
    const b = createSeededRandom(1234);
    const first = Array.from({ length: 32 }, () => a());
    const second = Array.from({ length: 32 }, () => b());
    expect(first).toEqual(second);
  });

  it("produces different sequences for different seeds", () => {
    const a = createSeededRandom(1);
    const b = createSeededRandom(2);
    expect(a()).not.toBe(b());
  });

  it("returns finite values in [0, 1)", () => {
    const random = createSeededRandom(hashSeed("digital-network-earth"));
    for (let index = 0; index < 1000; index += 1) {
      const value = random();
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("rejects invalid seeds", () => {
    expect(() => createSeededRandom(1.5)).toThrow(TypeError);
  });
});

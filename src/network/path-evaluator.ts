import type { CartesianVector } from "../geography/types.ts";

const EPSILON = 1e-6;

function magnitude(point: CartesianVector): number {
  const length = Math.hypot(point.x, point.y, point.z);
  if (!Number.isFinite(length) || length < EPSILON)
    throw new RangeError("path endpoint is invalid");
  return length;
}

export function toUnit(point: CartesianVector): CartesianVector {
  const length = magnitude(point);
  return { x: point.x / length, y: point.y / length, z: point.z / length };
}

/** Great-circle interpolation with a smooth elevated arc. Mirrors the shared GLSL function. */
export function evaluatePath(
  start: CartesianVector,
  end: CartesianVector,
  t: number,
  elevation: number,
  radius = 1,
): CartesianVector {
  if (!Number.isFinite(t) || t < 0 || t > 1) throw new RangeError("t must be in [0, 1]");
  if (!Number.isFinite(elevation) || elevation < 0)
    throw new RangeError("elevation must be finite and >= 0");
  if (!Number.isFinite(radius) || radius <= 0) throw new RangeError("radius must be positive");
  const a = toUnit(start);
  const b = toUnit(end);
  const dot = Math.max(-0.9999, Math.min(0.9999, a.x * b.x + a.y * b.y + a.z * b.z));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);
  let x: number;
  let y: number;
  let z: number;
  if (sinOmega < EPSILON) {
    x = a.x + (b.x - a.x) * t;
    y = a.y + (b.y - a.y) * t;
    z = a.z + (b.z - a.z) * t;
  } else {
    const wa = Math.sin((1 - t) * omega) / sinOmega;
    const wb = Math.sin(t * omega) / sinOmega;
    x = a.x * wa + b.x * wb;
    y = a.y * wa + b.y * wb;
    z = a.z * wa + b.z * wb;
  }
  const length = Math.hypot(x, y, z);
  if (length < EPSILON) return { x: a.x * radius, y: a.y * radius, z: a.z * radius };
  const scale = (radius + elevation * Math.sin(Math.PI * t)) / length;
  return { x: x * scale, y: y * scale, z: z * scale };
}

/** Bounded tangent-plane motion shared by nodes, connections and transmission shaders. */
export function evaluateMotion(
  base: CartesianVector,
  motion: { phase: number; amplitude: number; frequency: number },
  time: number,
): CartesianVector {
  const unit = toUnit(base);
  const displacement = motion.amplitude * Math.sin(time * motion.frequency + motion.phase);
  let axisX = -unit.z;
  let axisY = 0;
  let axisZ = unit.x;
  const axisLength = Math.hypot(axisX, axisY, axisZ);
  if (axisLength < EPSILON) {
    axisX = 0;
    axisY = -unit.z;
    axisZ = unit.y;
  }
  const axis = toUnit({ x: axisX, y: axisY, z: axisZ });
  return toUnit({
    x: unit.x + axis.x * displacement,
    y: unit.y + axis.y * displacement,
    z: unit.z + axis.z * displacement,
  });
}

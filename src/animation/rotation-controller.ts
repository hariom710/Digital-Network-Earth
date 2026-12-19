import { Quaternion, Vector3 } from "three";
import type { RotationConfig } from "../config/visual.ts";

export type RotationState =
  "AUTO_ROTATING" | "INTERACTING" | "DAMPING" | "IDLE_WAIT" | "RESUMING" | "PAUSED" | "DISPOSED";

const WORLD_Y = new Vector3(0, 1, 0);
const WORLD_X = new Vector3(1, 0, 0);
const MAX_DELTA = 0.1;
const VELOCITY_THRESHOLD = 0.001;

/** Single authoritative orientation state. Uses quaternion composition, never Euler angles. */
export class RotationController {
  private readonly orientation = new Quaternion();
  private readonly yawQuaternion = new Quaternion();
  private readonly pitchQuaternion = new Quaternion();
  private yawVelocity = 0;
  private pitchVelocity = 0;
  private stateValue: RotationState = "AUTO_ROTATING";
  private idleTimer = 0;
  private resumeTimer = 0;
  private resumeFactor = 1;
  private explicitlyPaused = false;
  private reducedMotion: boolean;
  private config: RotationConfig;

  constructor(config: RotationConfig, reducedMotion = false) {
    this.config = config;
    this.reducedMotion = reducedMotion;
    this.stateValue = config.enabled && !reducedMotion ? "AUTO_ROTATING" : "PAUSED";
  }

  update(deltaSeconds: number): void {
    if (this.stateValue === "DISPOSED" || this.stateValue === "PAUSED") return;
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    const delta = Math.min(deltaSeconds, MAX_DELTA);

    if (this.stateValue === "AUTO_ROTATING") {
      this.applyAuto(delta, 1);
      return;
    }
    if (this.stateValue === "INTERACTING") return;

    if (this.stateValue === "DAMPING") {
      this.applyRotation(this.yawVelocity * delta, this.pitchVelocity * delta);
      const decay = Math.exp(-this.config.damping * delta);
      this.yawVelocity *= decay;
      this.pitchVelocity *= decay;
      if (Math.hypot(this.yawVelocity, this.pitchVelocity) < VELOCITY_THRESHOLD) {
        this.yawVelocity = 0;
        this.pitchVelocity = 0;
        this.stateValue = this.config.enabled && !this.reducedMotion ? "IDLE_WAIT" : "PAUSED";
        this.idleTimer = 0;
      }
      return;
    }
    if (this.stateValue === "IDLE_WAIT") {
      this.idleTimer += delta;
      if (this.idleTimer >= this.config.idleDelay && this.config.enabled && !this.reducedMotion) {
        this.stateValue = "RESUMING";
        this.resumeTimer = 0;
        this.resumeFactor = 0;
      }
      return;
    }
    if (this.stateValue === "RESUMING") {
      this.resumeTimer += delta;
      const t = Math.min(1, this.resumeTimer / this.config.resumeDuration);
      this.resumeFactor = 1 - (1 - t) * (1 - t);
      this.applyAuto(delta, this.resumeFactor);
      if (t >= 1) {
        this.resumeFactor = 1;
        this.stateValue = "AUTO_ROTATING";
      }
    }
  }

  beginDrag(): void {
    if (this.stateValue === "DISPOSED" || this.explicitlyPaused) return;
    this.stateValue = "INTERACTING";
    this.idleTimer = 0;
    this.resumeTimer = 0;
    this.resumeFactor = 0;
  }

  applyDrag(deltaX: number, deltaY: number, sensitivity: number, invertVertical = false): void {
    if (this.stateValue === "DISPOSED" || this.explicitlyPaused) return;
    if (!Number.isFinite(deltaX) || !Number.isFinite(deltaY)) return;
    const yaw = deltaX * sensitivity;
    const pitch = deltaY * sensitivity * (invertVertical ? -1 : 1);
    this.applyRotation(yaw, pitch);
    this.yawVelocity = this.clampVelocity(yaw / (1 / 60));
    this.pitchVelocity = this.clampVelocity(pitch / (1 / 60));
    this.stateValue = "INTERACTING";
  }

  endDrag(): void {
    if (this.stateValue === "DISPOSED") return;
    if (this.explicitlyPaused) {
      this.stateValue = "PAUSED";
      return;
    }
    this.stateValue =
      Math.hypot(this.yawVelocity, this.pitchVelocity) > VELOCITY_THRESHOLD
        ? "DAMPING"
        : "IDLE_WAIT";
    this.idleTimer = 0;
  }

  cancelDrag(): void {
    if (this.stateValue === "INTERACTING") this.endDrag();
  }

  pause(): void {
    this.explicitlyPaused = true;
    this.yawVelocity = 0;
    this.pitchVelocity = 0;
    this.stateValue = "PAUSED";
  }

  resume(): void {
    this.explicitlyPaused = false;
    this.resumeFactor = 1;
    this.stateValue = this.config.enabled && !this.reducedMotion ? "AUTO_ROTATING" : "PAUSED";
  }

  setReducedMotion(reduced: boolean): void {
    if (this.reducedMotion === reduced) return;
    this.reducedMotion = reduced;
    if (reduced) {
      this.yawVelocity = 0;
      this.pitchVelocity = 0;
      this.stateValue = "PAUSED";
    } else if (!this.explicitlyPaused && this.config.enabled) {
      this.stateValue = "AUTO_ROTATING";
      this.resumeFactor = 1;
    }
  }

  setEnabled(enabled: boolean): void {
    this.config = { ...this.config, enabled };
    if (!enabled) this.stateValue = "PAUSED";
    else if (!this.explicitlyPaused && !this.reducedMotion) this.stateValue = "AUTO_ROTATING";
  }

  setSpeed(speed: number): void {
    if (!Number.isFinite(speed) || speed < 0 || speed > 3)
      throw new RangeError("invalid rotation speed");
    this.config = { ...this.config, speed };
  }

  setDirection(direction: 1 | -1): void {
    this.config = { ...this.config, direction };
  }

  reset(): void {
    this.orientation.identity();
    this.yawVelocity = 0;
    this.pitchVelocity = 0;
    this.idleTimer = 0;
    this.resumeTimer = 0;
    this.resumeFactor = 1;
    this.stateValue =
      this.config.enabled && !this.reducedMotion && !this.explicitlyPaused
        ? "AUTO_ROTATING"
        : "PAUSED";
  }

  dispose(): void {
    this.stateValue = "DISPOSED";
    this.yawVelocity = 0;
    this.pitchVelocity = 0;
  }

  get quaternion(): Quaternion {
    return this.orientation;
  }

  get state(): RotationState {
    return this.stateValue;
  }

  get isPaused(): boolean {
    return this.explicitlyPaused || this.stateValue === "PAUSED";
  }

  get autoRotationBlend(): number {
    return this.resumeFactor;
  }

  private applyAuto(delta: number, factor: number): void {
    if (!this.config.enabled || this.reducedMotion || factor <= 0) return;
    this.applyRotation(this.config.speed * this.config.direction * factor * delta, 0);
  }

  private applyRotation(yaw: number, pitch: number): void {
    this.yawQuaternion.setFromAxisAngle(WORLD_Y, yaw);
    this.pitchQuaternion.setFromAxisAngle(WORLD_X, pitch);
    this.orientation.premultiply(this.yawQuaternion).premultiply(this.pitchQuaternion).normalize();
  }

  private clampVelocity(value: number): number {
    const limit = this.config.maxAngularVelocity;
    return Math.max(-limit, Math.min(limit, value));
  }
}

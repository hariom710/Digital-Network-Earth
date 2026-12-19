export interface ClockSnapshot {
  readonly elapsed: number;
  readonly delta: number;
  readonly paused: boolean;
}

const MAX_DELTA = 0.1;

/** One authoritative animation clock per globe instance. */
export class AnimationClock {
  private elapsedSeconds = 0;
  private deltaSeconds = 0;
  private paused = false;
  private timeScale = 1;
  private lastTimestamp: number | null = null;

  update(timestampMs: number): ClockSnapshot {
    if (!Number.isFinite(timestampMs)) throw new TypeError("timestamp must be finite");
    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestampMs;
      this.deltaSeconds = 0;
      return this.snapshot();
    }
    const rawDelta = Math.max(0, (timestampMs - this.lastTimestamp) / 1000);
    this.lastTimestamp = timestampMs;
    this.deltaSeconds = this.paused ? 0 : Math.min(rawDelta, MAX_DELTA) * this.timeScale;
    this.elapsedSeconds += this.deltaSeconds;
    return this.snapshot();
  }

  setTime(seconds: number): void {
    if (!Number.isFinite(seconds) || seconds < 0)
      throw new RangeError("time must be finite and non-negative");
    this.elapsedSeconds = seconds;
    this.deltaSeconds = 0;
  }

  setTimeScale(scale: number): void {
    if (!Number.isFinite(scale) || scale < 0 || scale > 10)
      throw new RangeError("invalid time scale");
    this.timeScale = scale;
  }

  pause(): void {
    this.paused = true;
    this.deltaSeconds = 0;
  }

  resume(): void {
    this.paused = false;
    this.lastTimestamp = null;
  }

  reset(): void {
    this.elapsedSeconds = 0;
    this.deltaSeconds = 0;
    this.lastTimestamp = null;
    this.paused = false;
    this.timeScale = 1;
  }

  get elapsed(): number {
    return this.elapsedSeconds;
  }

  get delta(): number {
    return this.deltaSeconds;
  }

  get isPaused(): boolean {
    return this.paused;
  }

  snapshot(): ClockSnapshot {
    return { elapsed: this.elapsedSeconds, delta: this.deltaSeconds, paused: this.paused };
  }
}

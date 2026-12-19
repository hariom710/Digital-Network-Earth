export type ContextState = "ok" | "lost" | "restored";

export interface WebglRecoveryOptions {
  readonly onLost: () => void;
  readonly onRestored: () => void;
  readonly onError?: (message: string) => void;
}

/** Owns context listeners for a consumer canvas. Never disposes the renderer. */
export class WebglRecovery {
  private disposed = false;
  private state: ContextState = "ok";

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly options: WebglRecoveryOptions,
  ) {
    canvas.addEventListener("webglcontextlost", this.onLost);
    canvas.addEventListener("webglcontextrestored", this.onRestored);
  }

  get currentState(): ContextState {
    return this.state;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
  }

  private readonly onLost = (event: Event): void => {
    event.preventDefault();
    this.state = "lost";
    this.options.onLost();
  };

  private readonly onRestored = (): void => {
    if (this.disposed) return;
    this.state = "restored";
    try {
      this.options.onRestored();
      this.state = "ok";
    } catch (error) {
      this.options.onError?.(error instanceof Error ? error.message : String(error));
    }
  };
}

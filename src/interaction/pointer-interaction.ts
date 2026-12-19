import type { RotationController } from "../animation/rotation-controller.ts";
import type { InteractionConfig } from "../config/visual.ts";

/** DOM adapter: attaches only to the designated element and owns all of its listeners. */
export class PointerInteraction {
  private activePointerId: number | null = null;
  private lastX = 0;
  private lastY = 0;
  private originalTouchAction = "";
  private originalUserSelect = "";
  private disposed = false;
  private config: InteractionConfig;

  constructor(
    private readonly element: HTMLElement,
    private readonly rotation: RotationController,
    config: InteractionConfig,
  ) {
    this.config = config;
    this.originalTouchAction = element.style.touchAction;
    this.originalUserSelect = element.style.userSelect;
    element.style.touchAction = "none";
    element.addEventListener("pointerdown", this.onPointerDown);
    element.addEventListener("pointermove", this.onPointerMove);
    element.addEventListener("pointerup", this.onPointerUp);
    element.addEventListener("pointercancel", this.onPointerCancel);
    element.addEventListener("lostpointercapture", this.onLostPointerCapture);
  }

  setEnabled(enabled: boolean): void {
    this.config = { ...this.config, enabled };
    if (!enabled && this.activePointerId !== null) this.release(this.activePointerId, false);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.activePointerId !== null) this.release(this.activePointerId, false);
    this.element.removeEventListener("pointerdown", this.onPointerDown);
    this.element.removeEventListener("pointermove", this.onPointerMove);
    this.element.removeEventListener("pointerup", this.onPointerUp);
    this.element.removeEventListener("pointercancel", this.onPointerCancel);
    this.element.removeEventListener("lostpointercapture", this.onLostPointerCapture);
    this.element.style.touchAction = this.originalTouchAction;
    this.element.style.userSelect = this.originalUserSelect;
  }

  get hasActivePointer(): boolean {
    return this.activePointerId !== null;
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (this.disposed || !this.config.enabled || this.activePointerId !== null) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    this.activePointerId = event.pointerId;
    this.lastX = event.clientX;
    this.lastY = event.clientY;
    this.element.style.userSelect = "none";
    try {
      this.element.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture may be unavailable in synthetic environments; drag still works.
    }
    this.rotation.beginDrag();
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (this.disposed || event.pointerId !== this.activePointerId) return;
    const deltaX = event.clientX - this.lastX;
    const deltaY = event.clientY - this.lastY;
    this.lastX = event.clientX;
    this.lastY = event.clientY;
    const sensitivity =
      event.pointerType === "touch" ? this.config.touchSensitivity : this.config.dragSensitivity;
    this.rotation.applyDrag(deltaX, deltaY, sensitivity, this.config.invertVertical);
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (event.pointerId !== this.activePointerId) return;
    this.release(event.pointerId, true);
  };

  private readonly onPointerCancel = (event: PointerEvent): void => {
    if (event.pointerId !== this.activePointerId) return;
    this.release(event.pointerId, false);
    this.rotation.cancelDrag();
  };

  private readonly onLostPointerCapture = (event: PointerEvent): void => {
    if (event.pointerId !== this.activePointerId) return;
    this.activePointerId = null;
    this.element.style.userSelect = this.originalUserSelect;
    this.rotation.cancelDrag();
  };

  private release(pointerId: number, completed: boolean): void {
    if (this.activePointerId !== pointerId) return;
    this.activePointerId = null;
    this.element.style.userSelect = this.originalUserSelect;
    try {
      if (this.element.hasPointerCapture(pointerId)) this.element.releasePointerCapture(pointerId);
    } catch {
      // Ignore capture release failures in synthetic environments.
    }
    if (completed) this.rotation.endDrag();
  }
}

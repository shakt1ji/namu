import * as THREE from 'three';

/**
 * ============================================================================
 * INDEPENDENT 360° FREE-LOOK CAMERA & OPTIONAL FLIGHT STEERING CONTROLS
 * ============================================================================
 * - Rider head look (yaw/pitch) is 100% independent of unicorn travel heading.
 * - Looking all the way behind (180°+) never turns the unicorn backward!
 * - Desktop: Pointer Lock mouse look (via Enter Flight) + click-drag fallback + WASD/Arrows/Shift/Space.
 * - Mobile: Full touch-drag 360° look + external virtual joystick steering & boost.
 * ============================================================================
 */

export interface FlightInputState {
  lookYaw: number; // Full 360° unbounded radians (0 = straight ahead over horn)
  lookPitch: number; // Clamped radians (-1.25 .. +1.25)
  steerX: number; // -1 (left) .. +1 (right)
  steerY: number; // -1 (dive) .. +1 (climb)
  boost: boolean;
  isPointerLocked: boolean;
}

export class FlightControls {
  private domElement: HTMLElement;
  private onLockChange?: (locked: boolean) => void;

  private targetYaw = 0;
  private targetPitch = -0.06; // Natural slight gaze forward over horn & horizon
  public currentYaw = 0;
  public currentPitch = -0.06;

  private sensitivity = 1.0;
  private keys = new Set<string>();
  private pointerLocked = false;
  private isDraggingLook = false;
  private activeTouchId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // External mobile joystick & boost hooks
  private mobileSteerX = 0;
  private mobileSteerY = 0;
  private mobileBoost = false;
  private mobileLift = false;

  public currentSteerX = 0;
  public currentSteerY = 0;

  constructor(domElement: HTMLElement, onLockChange?: (locked: boolean) => void) {
    this.domElement = domElement;
    this.onLockChange = onLockChange;
    this.attachEvents();
  }

  public setSensitivity(value: number) {
    this.sensitivity = THREE.MathUtils.clamp(value, 0.3, 2.5);
  }

  public setMobileJoystick(x: number, y: number) {
    this.mobileSteerX = THREE.MathUtils.clamp(x, -1, 1);
    this.mobileSteerY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public setMobileBoost(active: boolean) {
    this.mobileBoost = active;
  }

  public setMobileLift(active: boolean) {
    this.mobileLift = active;
  }

  /** Gently centers camera forward (e.g., on arrival or photo reveal start if desired) */
  public recenterForward() {
    // Normalize targetYaw to shortest path to 0
    const twoPi = Math.PI * 2;
    this.targetYaw = ((this.targetYaw % twoPi) + twoPi) % twoPi;
    if (this.targetYaw > Math.PI) this.targetYaw -= twoPi;
    this.currentYaw = this.targetYaw;
    this.targetYaw = 0;
    this.targetPitch = -0.04;
  }

  public requestPointerLock() {
    try {
      if (this.domElement.requestPointerLock) {
        const res = this.domElement.requestPointerLock() as unknown as Promise<void> | undefined;
        if (res && typeof res.catch === 'function') {
          res.catch(() => {
            // Pointer lock may be blocked in sandboxed iframe; click-drag look still works seamlessly!
          });
        }
      }
    } catch {
      // Fallback click-drag look remains active
    }
  }

  public exitPointerLock() {
    if (document.pointerLockElement === this.domElement && document.exitPointerLock) {
      try {
        document.exitPointerLock();
      } catch {
        // ignore
      }
    }
  }

  private handlePointerLockChange = () => {
    this.pointerLocked = document.pointerLockElement === this.domElement;
    this.onLockChange?.(this.pointerLocked);
  };

  private handleMouseMove = (e: MouseEvent) => {
    if (this.pointerLocked) {
      const scale = 0.0024 * this.sensitivity;
      this.targetYaw -= e.movementX * scale;
      this.targetPitch = THREE.MathUtils.clamp(
        this.targetPitch - e.movementY * scale,
        -1.22,
        1.25
      );
      return;
    }

    if (this.isDraggingLook) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      const scale = 0.0042 * this.sensitivity;
      this.targetYaw -= dx * scale;
      this.targetPitch = THREE.MathUtils.clamp(
        this.targetPitch - dy * scale,
        -1.22,
        1.25
      );
    }
  };

  private handleMouseDown = (e: MouseEvent) => {
    if (e.button !== 0) return;
    this.isDraggingLook = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private handleMouseUp = () => {
    this.isDraggingLook = false;
  };

  private handleTouchStart = (e: TouchEvent) => {
    if (this.activeTouchId !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    this.activeTouchId = touch.identifier;
    this.lastPointerX = touch.clientX;
    this.lastPointerY = touch.clientY;
  };

  private handleTouchMove = (e: TouchEvent) => {
    if (this.activeTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.activeTouchId) {
        const dx = t.clientX - this.lastPointerX;
        const dy = t.clientY - this.lastPointerY;
        this.lastPointerX = t.clientX;
        this.lastPointerY = t.clientY;
        const scale = 0.0052 * this.sensitivity;
        this.targetYaw -= dx * scale;
        this.targetPitch = THREE.MathUtils.clamp(
          this.targetPitch - dy * scale,
          -1.22,
          1.25
        );
        break;
      }
    }
  };

  private handleTouchEnd = (e: TouchEvent) => {
    if (this.activeTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === this.activeTouchId) {
        this.activeTouchId = null;
        break;
      }
    }
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private attachEvents() {
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
    this.domElement.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('mouseup', this.handleMouseUp);

    this.domElement.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    this.domElement.addEventListener('touchmove', this.handleTouchMove, { passive: true });
    this.domElement.addEventListener('touchend', this.handleTouchEnd, { passive: true });
    this.domElement.addEventListener('touchcancel', this.handleTouchEnd, { passive: true });

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  public update(delta: number): FlightInputState {
    // Silky exponential camera look damping (natural head inertia)
    this.currentYaw = THREE.MathUtils.damp(this.currentYaw, this.targetYaw, 11, delta);
    this.currentPitch = THREE.MathUtils.damp(this.currentPitch, this.targetPitch, 11, delta);

    let keyX = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) keyX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) keyX += 1;

    let keyY = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.keys.has('Space') || this.mobileLift) {
      keyY += 1;
    }
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) keyY -= 1;

    const rawSteerX = THREE.MathUtils.clamp(keyX + this.mobileSteerX, -1, 1);
    const rawSteerY = THREE.MathUtils.clamp(keyY + this.mobileSteerY, -1, 1);

    this.currentSteerX = THREE.MathUtils.damp(this.currentSteerX, rawSteerX, 4.5, delta);
    this.currentSteerY = THREE.MathUtils.damp(this.currentSteerY, rawSteerY, 4.5, delta);

    const boost =
      this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.mobileBoost;

    return {
      lookYaw: this.currentYaw,
      lookPitch: this.currentPitch,
      steerX: this.currentSteerX,
      steerY: this.currentSteerY,
      boost,
      isPointerLocked: this.pointerLocked,
    };
  }

  public dispose() {
    this.exitPointerLock();
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    this.domElement.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('mouseup', this.handleMouseUp);

    this.domElement.removeEventListener('touchstart', this.handleTouchStart);
    this.domElement.removeEventListener('touchmove', this.handleTouchMove);
    this.domElement.removeEventListener('touchend', this.handleTouchEnd);
    this.domElement.removeEventListener('touchcancel', this.handleTouchEnd);

    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }
}

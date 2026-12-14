import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  FlightEnvironment,
  QUALITY_PRESETS,
  type GraphicsQuality,
} from './Environment';
import { UnicornRig } from './UnicornRig';
import { FlightControls } from './FlightControls';
import { soundEngine } from '../../utils/soundEngine';
import { birthdayConfig } from '../../config/birthdayConfig';

export type FlightPhase =
  | 'takeoff'
  | 'clouds'
  | 'high_altitude'
  | 'photo_reveal'
  | 'vrindavan_approach'
  | 'arrival';

export interface FlightTelemetry {
  phase: FlightPhase;
  progress: number; // 0..1
  altitudeMeters: number;
  speedKmh: number;
  isPointerLocked: boolean;
  isBoosting: boolean;
  usingProceduralUnicorn: boolean;
}

export interface FlightWorldCallbacks {
  onPhaseChange?: (phase: FlightPhase) => void;
  onTelemetry?: (telemetry: FlightTelemetry) => void;
  onPointerLockChange?: (locked: boolean) => void;
  onWebGLUnsupported?: () => void;
}

// Reusable module-scope math scratch objects (zero GC allocations in render loop)
const _pos = new THREE.Vector3();
const _nextPos = new THREE.Vector3();
const _prevPos = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _tangentPrev = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _worldUp = new THREE.Vector3(0, 1, 0);
const _lookMatrix = new THREE.Matrix4();
const _flightQuat = new THREE.Quaternion();
const _bankQuat = new THREE.Quaternion();
const _yawQuat = new THREE.Quaternion();
const _pitchQuat = new THREE.Quaternion();
const _camWorldPos = new THREE.Vector3();
const _hornWorldPos = new THREE.Vector3();
const _cameraBaseQuat = new THREE.Quaternion();
const _takeoffCamOffset = new THREE.Vector3();
const _xAxis = new THREE.Vector3(1, 0, 0);
const _yAxis = new THREE.Vector3(0, 1, 0);
const _zAxis = new THREE.Vector3(0, 0, 1);

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function detectDefaultQuality(): GraphicsQuality {
  if (typeof window === 'undefined') return 'balanced';
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 820;
  const cores = navigator.hardwareConcurrency || 4;
  if (isMobile) {
    return cores >= 6 && (window.devicePixelRatio || 1) >= 2 ? 'balanced' : 'performance';
  }
  return cores >= 6 ? 'high' : 'balanced';
}

export class FlightWorld {
  private container: HTMLElement;
  private callbacks: FlightWorldCallbacks;
  private isSoftwareGl: boolean;
  private quality: GraphicsQuality;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private envMapTex: THREE.Texture | null = null;
  private environment!: FlightEnvironment;
  private unicorn!: UnicornRig;
  private controls!: FlightControls;

  private route!: THREE.CatmullRomCurve3;
  private trailPoints: THREE.Points | null = null;
  private trailPositions!: Float32Array;
  private trailCursor = 0;

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;
  private elapsed = 0;

  // Continuous route progression (0..1 over ~76 seconds normal pace)
  private progress = 0;
  private currentPhase: FlightPhase = 'takeoff';
  private photoPaused = false;
  private photoResumedOnce = false;
  private photoHoldTimer = 0;

  // Smooth flight physics variables
  private currentSpeedFactor = 0.25;
  private currentBank = 0;
  private steerOffsetX = 0;
  private steerOffsetY = 0;
  private landedAmount = 0;
  private takeoffMountBlend = 0; // 0 = brief behind-portal intro, 1 = seated first-person riding!
  private lastTelemetryAt = 0;

  constructor(
    container: HTMLElement,
    initialQuality: GraphicsQuality,
    callbacks: FlightWorldCallbacks = {}
  ) {
    this.container = container;
    this.quality = initialQuality;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    if (!this.initThree()) {
      this.callbacks.onWebGLUnsupported?.();
      return;
    }

    this.buildFlightRoute();
    this.buildWorldObjects();
    this.setupTrailParticles();

    this.controls = new FlightControls(this.renderer.domElement, (locked) => {
      this.callbacks.onPointerLockChange?.(locked);
    });

    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);

    // Pre-warm shaders on real GPUs to prevent takeoff stutter
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    soundEngine.startFlightAudio();
    this.clock.start();
    this.tick();
  }

  private initThree(): boolean {
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) return false;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      return false;
    }

    const preset = QUALITY_PRESETS[this.quality];
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && this.quality !== 'performance',
      powerPreference: 'high-performance',
      alpha: false,
    });

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, preset.pixelRatioMax)
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = preset.shadows && !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    // Mandatory studio environment map for realistic pearl coat, golden horn & marble reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envMapTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envMapTex;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(68, w / Math.max(1, h), 0.12, 2600);
    return true;
  }

  /**
   * Long, continuous, smoothly curved 3D Catmull-Rom flight path from Sky Portal ->
   * Cloud Canyons -> High-Altitude Sunlit Sky -> Photo Reveal -> Yamuna & Prem Mandir -> Arrival Terrace.
   */
  private buildFlightRoute() {
    const points = [
      // Phase 1: Takeoff from Magical Sky Portal
      new THREE.Vector3(0, 146, 760),
      new THREE.Vector3(0, 149, 680),
      new THREE.Vector3(14, 162, 570),

      // Phase 2: Cloud Exploration — sweeping curves through & above giant 3D clouds
      new THREE.Vector3(68, 178, 430),
      new THREE.Vector3(110, 164, 260),
      new THREE.Vector3(38, 194, 110),
      new THREE.Vector3(-68, 212, -25),

      // Phase 3: High-Altitude Journey — vast aerial panorama over mountains, forests & Yamuna
      new THREE.Vector3(-84, 206, -150),
      new THREE.Vector3(-24, 188, -245),

      // Phase 4: Emotional Photo Reveal — calm, steady mid-sky glide
      new THREE.Vector3(10, 172, -330),
      new THREE.Vector3(18, 154, -420),

      // Phase 5: Vrindavan Approach — cinematic golden-hour descent over Yamuna, Keshi Ghat & Prem Mandir
      new THREE.Vector3(58, 114, -555),
      new THREE.Vector3(88, 72, -685),
      new THREE.Vector3(44, 48, -795),
      new THREE.Vector3(-34, 44, -878), // Graceful pass showcasing Prem Mandir marble complex
      new THREE.Vector3(-42, 26, -865),

      // Phase 6: Arrival — gentle flared landing onto peaceful scenic terrace facing Yamuna & temples
      new THREE.Vector3(-18, 14.5, -844),
      new THREE.Vector3(-4, 7.6, -830),
    ];

    this.route = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
  }

  private buildWorldObjects() {
    const preset = QUALITY_PRESETS[this.quality];
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    this.environment = new FlightEnvironment(this.scene, preset, maxAniso, this.isSoftwareGl);

    const hornParticleCount =
      this.quality === 'high' ? 84 : this.quality === 'balanced' ? 56 : 32;
    this.unicorn = new UnicornRig(hornParticleCount);
    this.scene.add(this.unicorn.root);

    // Optional drop-in GLB unicorn model loader if user configures a model path
    if (birthdayConfig.vrindavanFlight.unicornModelUrl) {
      this.unicorn.loadExternalModel(birthdayConfig.vrindavanFlight.unicornModelUrl);
    }
  }

  private setupTrailParticles() {
    const count = this.quality === 'high' ? 140 : this.quality === 'balanced' ? 95 : 55;
    this.trailPositions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.trailPositions[i * 3] = 0;
      this.trailPositions[i * 3 + 1] = -9999;
      this.trailPositions[i * 3 + 2] = 0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.trailPositions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffd79e,
      size: 0.42,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.trailPoints = new THREE.Points(geo, mat);
    this.trailPoints.frustumCulled = false;
    this.scene.add(this.trailPoints);
  }

  public setQuality(nextQuality: GraphicsQuality) {
    if (nextQuality === this.quality || this.disposed) return;
    this.quality = nextQuality;
    const preset = QUALITY_PRESETS[nextQuality];

    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, preset.pixelRatioMax)
    );
    this.renderer.shadowMap.enabled = preset.shadows && !this.isSoftwareGl;

    // Rebuild environment cleanly with new quality budgets
    this.scene.remove(this.environment.root);
    this.environment.dispose();
    this.environment = new FlightEnvironment(
      this.scene,
      preset,
      this.renderer.capabilities.getMaxAnisotropy(),
      this.isSoftwareGl
    );
  }

  public setSensitivity(val: number) {
    this.controls?.setSensitivity(val);
  }

  public setMobileJoystick(x: number, y: number) {
    this.controls?.setMobileJoystick(x, y);
  }

  public setMobileBoost(active: boolean) {
    this.controls?.setMobileBoost(active);
  }

  public setMobileLift(active: boolean) {
    this.controls?.setMobileLift(active);
  }

  public enterPointerLock() {
    this.controls?.requestPointerLock();
  }

  public recenterView() {
    this.controls?.recenterForward();
  }

  public resumeFromPhotoReveal() {
    if (!this.photoPaused) return;
    this.photoPaused = false;
    this.photoResumedOnce = true;
    soundEngine.playSparkle();
  }

  private getPhaseForProgress(p: number): FlightPhase {
    if (p < 0.13) return 'takeoff';
    if (p < 0.4) return 'clouds';
    if (p < 0.56) return 'high_altitude';
    if (p < 0.67) return 'photo_reveal';
    if (p < 0.965) return 'vrindavan_approach';
    return 'arrival';
  }

  private handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 6);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 6);
  }

  private tick = () => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.06);
    this.elapsed += delta;

    const input = this.controls.update(delta);

    // Phase-aware pacing along the continuous Catmull-Rom spline
    let targetSpeed = 1.0;
    if (this.progress < 0.08) {
      // Smooth dramatic takeoff acceleration
      targetSpeed = THREE.MathUtils.lerp(0.32, 1.08, this.progress / 0.08);
    } else if (this.currentPhase === 'photo_reveal') {
      // Gently slow down & stabilize during Phase 4 emotional photo moment
      targetSpeed = this.photoPaused ? 0.12 : 0.45;
    } else if (this.progress > 0.9) {
      // Gentle landing flare & deceleration
      const landT = THREE.MathUtils.clamp((this.progress - 0.9) / 0.1, 0, 1);
      targetSpeed = THREE.MathUtils.lerp(0.82, 0.0, landT * landT);
    }

    if (input.boost && this.currentPhase !== 'arrival' && !this.photoPaused) {
      targetSpeed *= 1.58;
    }

    this.currentSpeedFactor = THREE.MathUtils.damp(
      this.currentSpeedFactor,
      targetSpeed,
      2.6,
      delta
    );

    // Advance route smoothly (~72s full journey at cruise)
    const baseRate = 1 / 72;
    if (this.progress < 1) {
      this.progress = Math.min(1, this.progress + baseRate * this.currentSpeedFactor * delta);
    }

    // Trigger Phase 4 gentle pause once when entering photo reveal zone
    if (!this.photoResumedOnce && !this.photoPaused && this.progress >= 0.59) {
      this.photoPaused = true;
      this.photoHoldTimer = 0;
      this.controls.recenterForward();
      soundEngine.playSparkle();
    }
    if (this.photoPaused) {
      this.photoHoldTimer += delta;
      // Gently resume automatically after 9.5 seconds if rider doesn't click Continue earlier
      if (this.photoHoldTimer > 9.5) {
        this.resumeFromPhotoReveal();
      }
    }

    const nextPhase = this.getPhaseForProgress(this.progress);
    if (nextPhase !== this.currentPhase) {
      this.currentPhase = nextPhase;
      this.callbacks.onPhaseChange?.(nextPhase);
      if (nextPhase === 'arrival') {
        soundEngine.playEnvelopeOpen();
        this.controls.exitPointerLock();
      }
    }

    // Evaluate spline position & tangent
    this.route.getPointAt(this.progress, _pos);
    const pPrev = Math.max(0, this.progress - 0.006);
    const pNext = Math.min(1, this.progress + 0.006);
    this.route.getPointAt(pPrev, _prevPos);
    this.route.getPointAt(pNext, _nextPos);

    _tangent.subVectors(_nextPos, _pos).normalize();
    _tangentPrev.subVectors(_pos, _prevPos).normalize();
    if (_tangent.lengthSq() < 0.0001) _tangent.set(0, 0, -1);

    // Compute natural aerodynamic turn curvature -> banking angle!
    const crossY = _tangentPrev.x * _tangent.z - _tangentPrev.z * _tangent.x;
    const allowSteer =
      this.currentPhase === 'clouds' ||
      this.currentPhase === 'high_altitude' ||
      this.currentPhase === 'vrindavan_approach';

    const targetOffsetX = allowSteer ? input.steerX * 26 : 0;
    const targetOffsetY = allowSteer ? input.steerY * 14 : 0;
    this.steerOffsetX = THREE.MathUtils.damp(this.steerOffsetX, targetOffsetX, 2.2, delta);
    this.steerOffsetY = THREE.MathUtils.damp(this.steerOffsetY, targetOffsetY, 2.2, delta);

    _right.crossVectors(_tangent, _worldUp).normalize();
    _pos.addScaledVector(_right, this.steerOffsetX);
    _pos.y += this.steerOffsetY;

    // Gentle climb rate for wing cadence & pitch
    const climbRate = THREE.MathUtils.clamp(_tangent.y * 2.4 + input.steerY * 0.4, -1, 1);

    // Smooth landing fold progression in Phase 6
    const targetLanded = this.progress > 0.96 ? THREE.MathUtils.smoothstep(this.progress, 0.96, 1.0) : 0;
    this.landedAmount = THREE.MathUtils.damp(this.landedAmount, targetLanded, 3.0, delta);

    // Natural banking combining spline curvature + player steering
    const desiredBank =
      THREE.MathUtils.clamp(-crossY * 26 - input.steerX * 0.34, -0.52, 0.52) *
      (1 - this.landedAmount);
    this.currentBank = THREE.MathUtils.damp(this.currentBank, desiredBank, 4.2, delta);

    // Orient Unicorn along flight path (-Z forward in Three.js)
    this.unicorn.root.position.copy(_pos);
    // lookAt aims +Z toward target, so to align local -Z along _tangent we look opposite tangent
    _lookMatrix.lookAt(_pos, _nextPos.copy(_pos).add(_tangent), _up);
    _flightQuat.setFromRotationMatrix(_lookMatrix);
    _bankQuat.setFromAxisAngle(_zAxis, this.currentBank);
    this.unicorn.root.quaternion.copy(_flightQuat).multiply(_bankQuat);

    // Animate unicorn rig (wings, mane, horn stardust)
    const wingStroke = this.unicorn.update(delta, this.elapsed, {
      speedNorm: this.currentSpeedFactor,
      bankAngle: this.currentBank,
      climbRate,
      landedAmount: this.landedAmount,
    });

    if (wingStroke) {
      soundEngine.playWingWhoosh(this.currentSpeedFactor);
    }

    // Update world matrix so riderCameraAnchor & hornTipAnchor world transforms are exact
    this.unicorn.root.updateMatrixWorld(true);

    // ------------------------------------------------------------------------
    // FIRST-PERSON RIDING CAMERA WITH INDEPENDENT 360° FREE-LOOK
    // ------------------------------------------------------------------------
    // Smooth 2.4s Phase 1 camera glide from just behind portal into seated rider eye level
    this.takeoffMountBlend = Math.min(1, this.elapsed / 2.4);
    const mountEase = 1 - Math.pow(1 - this.takeoffMountBlend, 3);

    this.unicorn.riderCameraAnchor.getWorldPosition(_camWorldPos);
    if (mountEase < 0.999) {
      // Start slightly behind/above the unicorn as it exits the portal, gliding cleanly into the saddle
      _takeoffCamOffset.set(0, 1.2 * (1 - mountEase), 4.2 * (1 - mountEase));
      _takeoffCamOffset.applyQuaternion(_flightQuat);
      _camWorldPos.add(_takeoffCamOffset);
    }

    // Subtle organic aerodynamic wind vibration & speed-linked FOV widening
    const vibAmp = (0.006 + this.currentSpeedFactor * 0.011) * (1 - this.landedAmount);
    _camWorldPos.x += Math.sin(this.elapsed * 14.3) * vibAmp;
    _camWorldPos.y += Math.cos(this.elapsed * 11.7) * vibAmp;

    this.camera.position.copy(_camWorldPos);

    // Rider camera orientation:
    // Base = unicorn horizontal travel orientation + gentle half-bank feel,
    // THEN apply player's independent 360° yaw & pitch!
    // Looking backward NEVER turns the unicorn!
    _bankQuat.setFromAxisAngle(_zAxis, this.currentBank * 0.45);
    _cameraBaseQuat.copy(_flightQuat).multiply(_bankQuat);
    _yawQuat.setFromAxisAngle(_yAxis, input.lookYaw);
    _pitchQuat.setFromAxisAngle(_xAxis, input.lookPitch);

    this.camera.quaternion
      .copy(_cameraBaseQuat)
      .multiply(_yawQuat)
      .multiply(_pitchQuat);

    // Dynamic FOV acceleration feel (68° cruise -> 78° boost -> 64° calm arrival/photo)
    const desiredFov =
      this.currentPhase === 'photo_reveal' || this.currentPhase === 'arrival'
        ? 64
        : input.boost
          ? 78
          : 68 + this.currentSpeedFactor * 3;
    if (Math.abs(this.camera.fov - desiredFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, desiredFov, 4.5, delta);
      this.camera.updateProjectionMatrix();
    }

    // Emit 3D golden horn trail particles behind the unicorn
    if (this.trailPoints && this.landedAmount < 0.7) {
      this.unicorn.hornTipAnchor.getWorldPosition(_hornWorldPos);
      const idx = this.trailCursor * 3;
      this.trailPositions[idx] = _hornWorldPos.x + (Math.random() - 0.5) * 0.16;
      this.trailPositions[idx + 1] = _hornWorldPos.y + (Math.random() - 0.5) * 0.16;
      this.trailPositions[idx + 2] = _hornWorldPos.z + (Math.random() - 0.5) * 0.16;
      this.trailCursor = (this.trailCursor + 1) % (this.trailPositions.length / 3);
      (this.trailPoints.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }

    // Update sky, clouds, Yamuna ripples, portal, lighting & synchronized flight audio
    this.environment.update(delta, this.elapsed, this.progress, _pos);
    soundEngine.updateFlightAudio(
      this.currentSpeedFactor,
      THREE.MathUtils.clamp(_pos.y / 220, 0, 1),
      this.currentPhase
    );

    // Throttled HUD telemetry update (~10 Hz to avoid React re-render overhead)
    const now = performance.now();
    if (now - this.lastTelemetryAt > 100) {
      this.lastTelemetryAt = now;
      this.callbacks.onTelemetry?.({
        phase: this.currentPhase,
        progress: this.progress,
        altitudeMeters: Math.max(0, Math.round((_pos.y - 6) * 2.4)),
        speedKmh: Math.round(this.currentSpeedFactor * 68),
        isPointerLocked: input.isPointerLocked,
        isBoosting: input.boost,
        usingProceduralUnicorn: this.unicorn.isProceduralPlaceholder,
      });
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = window.requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    if (this.disposed) return;
    this.disposed = true;

    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);

    soundEngine.stopFlightAudio();

    if (this.controls) this.controls.dispose();
    if (this.unicorn) this.unicorn.dispose();
    if (this.environment) this.environment.dispose();
    if (this.envMapTex) this.envMapTex.dispose();

    if (this.trailPoints) {
      this.trailPoints.geometry.dispose();
      (this.trailPoints.material as THREE.Material).dispose();
    }

    if (this.renderer) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
      this.renderer.dispose();
      if (this.renderer.domElement.parentNode === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
    }
  }
}

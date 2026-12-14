import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * ============================================================================
 * UNICORN RIG — FIRST-PERSON RIDING CHARACTER
 * ============================================================================
 * Supports loading an external rigged GLB/GLTF 3D unicorn model via
 * `loadExternalModel(url)` without rewriting any flight physics or camera code.
 *
 * When no external GLB asset is supplied, constructs a high-craft articulated
 * procedural 3D unicorn (clearly marked as procedural placeholder) featuring:
 *  - Sculpted pearl-white body, contoured chest, graceful arched neck & equine head
 *  - Articulated ears, luminous golden-pearl spiral horn + magic tip aura
 *  - 16 dynamically wind-rippled wavy silver-white, blush-pink & lavender mane locks
 *  - Dual articulated feathered wings (shoulder + outer pinion joints, 28 feathers)
 *  - Flowing multi-strand tail and orbiting 3D golden horn stardust particles
 *  - First-person rider eye-level mount looking naturally over the mane & horn
 * ============================================================================
 */

interface ManeLock {
  mesh: THREE.Mesh;
  baseRotX: number;
  baseRotY: number;
  baseRotZ: number;
  phase: number;
  flexibility: number;
}

export class UnicornRig {
  public readonly root = new THREE.Group();
  public readonly riderCameraAnchor = new THREE.Object3D();
  public readonly hornTipAnchor = new THREE.Object3D();

  public isProceduralPlaceholder = true;
  public wingBeatPhase = 0;

  private bodyPivot = new THREE.Group();
  private neckPivot = new THREE.Group();
  private headPivot = new THREE.Group();
  private leftEar = new THREE.Group();
  private rightEar = new THREE.Group();

  private leftWingRoot = new THREE.Group();
  private leftWingOuter = new THREE.Group();
  private rightWingRoot = new THREE.Group();
  private rightWingOuter = new THREE.Group();

  private maneLocks: ManeLock[] = [];
  private tailLocks: ManeLock[] = [];
  private hornLight: THREE.PointLight | null = null;
  private hornGlowMesh: THREE.Mesh | null = null;

  private hornParticles: THREE.Points | null = null;
  private hornParticlePhases: Float32Array | null = null;

  private externalMixer: THREE.AnimationMixer | null = null;
  private externalModelGroup: THREE.Group | null = null;

  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  private prevWingSin = 0;

  constructor(particleCount = 72) {
    this.root.name = 'UnicornRigRoot';
    this.buildProceduralUnicorn(particleCount);
    this.setupRiderAnchor();
  }

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.materials.push(mat);
    return mat;
  }

  private setupRiderAnchor() {
    // First-person rider seated organically behind the withers looking forward (-Z)
    // over the flowing mane, ears, and luminous spiral horn.
    this.riderCameraAnchor.position.set(0, 1.56, 0.32);
    this.bodyPivot.add(this.riderCameraAnchor);
  }

  /**
   * Optional drop-in loader for an external rigged .glb/.gltf unicorn model.
   * Replaces the procedural visual mesh while preserving the flight root & camera anchor.
   */
  public async loadExternalModel(url: string): Promise<boolean> {
    if (!url) return false;
    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(url);
      this.bodyPivot.visible = false;
      this.externalModelGroup = gltf.scene;
      this.externalModelGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      this.root.add(this.externalModelGroup);
      if (gltf.animations && gltf.animations.length > 0) {
        this.externalMixer = new THREE.AnimationMixer(this.externalModelGroup);
        const action = this.externalMixer.clipAction(gltf.animations[0]);
        action.play();
      }
      this.isProceduralPlaceholder = false;
      return true;
    } catch {
      // Gracefully retain procedural 3D unicorn when external model is unavailable
      return false;
    }
  }

  private buildProceduralUnicorn(particleCount: number) {
    this.root.add(this.bodyPivot);

    // Calibrated PBR Materials (varied roughness/metalness per surface)
    const pearlCoatMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfbf7ff,
        roughness: 0.36,
        metalness: 0.04,
        sheen: 0.65,
        sheenRoughness: 0.42,
        sheenColor: new THREE.Color(0xffd6ec),
        clearcoat: 0.25,
        clearcoatRoughness: 0.35,
      })
    );

    const softMuzzleMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf7e6f0,
        roughness: 0.52,
        metalness: 0.02,
      })
    );

    const innerEarMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf7b9d4,
        roughness: 0.65,
        metalness: 0.0,
      })
    );

    const eyeMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x160a24,
        roughness: 0.05,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      })
    );

    const hornMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfff0c9,
        emissive: 0xffb870,
        emissiveIntensity: 0.55,
        roughness: 0.14,
        metalness: 0.55,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      })
    );

    const goldTackMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf2c572,
        roughness: 0.24,
        metalness: 0.88,
      })
    );

    const wingPrimaryMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfffaff,
        emissive: 0xffe4f3,
        emissiveIntensity: 0.12,
        roughness: 0.34,
        metalness: 0.08,
        sheen: 0.75,
        sheenColor: new THREE.Color(0xffe0b2),
        side: THREE.DoubleSide,
      })
    );

    const wingTipMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xffd7ec,
        emissive: 0xffb4d8,
        emissiveIntensity: 0.18,
        roughness: 0.28,
        metalness: 0.18,
        side: THREE.DoubleSide,
      })
    );

    const manePalette = [
      this.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          emissive: 0xf5e1ff,
          emissiveIntensity: 0.18,
          roughness: 0.32,
          metalness: 0.1,
          sheen: 0.8,
          sheenColor: new THREE.Color(0xffc7e6),
        })
      ),
      this.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xffd1ea,
          emissive: 0xff99ce,
          emissiveIntensity: 0.22,
          roughness: 0.3,
          metalness: 0.12,
        })
      ),
      this.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xe3ccff,
          emissive: 0xc299ff,
          emissiveIntensity: 0.2,
          roughness: 0.3,
          metalness: 0.12,
        })
      ),
    ];

    // ------------------------------------------------------------------------
    // 1. SCULPTED EQUINE BARREL, CHEST & QUARTERS (Facing -Z)
    // ------------------------------------------------------------------------
    const torsoProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.01, -1.35),
      new THREE.Vector2(0.32, -1.15),
      new THREE.Vector2(0.46, -0.75),
      new THREE.Vector2(0.44, -0.15),
      new THREE.Vector2(0.42, 0.35),
      new THREE.Vector2(0.48, 0.85),
      new THREE.Vector2(0.35, 1.25),
      new THREE.Vector2(0.01, 1.4),
    ];
    const torsoGeo = this.trackGeo(new THREE.LatheGeometry(torsoProfile, 24));
    torsoGeo.rotateX(Math.PI / 2);
    const torsoMesh = new THREE.Mesh(torsoGeo, pearlCoatMat);
    torsoMesh.scale.set(0.88, 1.04, 1.0);
    torsoMesh.position.set(0, 0.48, 0.15);
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    this.bodyPivot.add(torsoMesh);

    // Subtle rose-gold embroidered saddlecloth beneath rider
    const saddleGeo = this.trackGeo(new THREE.CylinderGeometry(0.44, 0.45, 0.72, 20, 1, true, -Math.PI * 0.55, Math.PI * 1.1));
    saddleGeo.rotateX(Math.PI / 2);
    const saddleMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf6b8d8,
        roughness: 0.55,
        metalness: 0.15,
        side: THREE.DoubleSide,
      })
    );
    const saddleMesh = new THREE.Mesh(saddleGeo, saddleMat);
    saddleMesh.position.set(0, 0.54, 0.18);
    this.bodyPivot.add(saddleMesh);

    // Tucked aerodynamic legs (visible if rider looks down/behind)
    const legGeo = this.trackGeo(new THREE.CapsuleGeometry(0.085, 0.65, 8, 12));
    const hoofGeo = this.trackGeo(new THREE.CylinderGeometry(0.075, 0.09, 0.12, 12));
    const legOffsets = [
      [-0.25, 0.02, -0.78, 0.72],
      [0.25, 0.02, -0.78, 0.72],
      [-0.27, 0.05, 0.92, -0.85],
      [0.27, 0.05, 0.92, -0.85],
    ];
    for (const [lx, ly, lz, rotX] of legOffsets) {
      const legGroup = new THREE.Group();
      legGroup.position.set(lx, ly, lz);
      legGroup.rotation.x = rotX;
      const leg = new THREE.Mesh(legGeo, pearlCoatMat);
      leg.position.y = -0.28;
      const hoof = new THREE.Mesh(hoofGeo, goldTackMat);
      hoof.position.y = -0.66;
      legGroup.add(leg, hoof);
      this.bodyPivot.add(legGroup);
    }

    // ------------------------------------------------------------------------
    // 2. GRACEFUL ARCHED NECK & EQUINE HEAD (Foreground Hero Reference!)
    // ------------------------------------------------------------------------
    this.neckPivot.position.set(0, 0.84, -0.86);
    this.bodyPivot.add(this.neckPivot);

    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.08, 0.24),
      new THREE.Vector3(0, 0.34, -0.06),
      new THREE.Vector3(0, 0.74, -0.34),
      new THREE.Vector3(0, 0.98, -0.52),
    ]);
    // Tapered custom neck via lathe-like tube approximation using segments
    const neckTubeGeo = this.trackGeo(new THREE.TubeGeometry(neckCurve, 18, 0.22, 16, false));
    // Taper upper neck radii gently for elegant equine proportions
    const neckPos = neckTubeGeo.attributes.position;
    for (let i = 0; i < neckPos.count; i++) {
      const y = neckPos.getY(i);
      const t = THREE.MathUtils.clamp((y + 0.1) / 1.1, 0, 1);
      const taper = THREE.MathUtils.lerp(1.24, 0.62, t);
      const x = neckPos.getX(i);
      neckPos.setX(i, x * taper * 0.82);
    }
    neckTubeGeo.computeVertexNormals();
    const neckMesh = new THREE.Mesh(neckTubeGeo, pearlCoatMat);
    neckMesh.castShadow = true;
    neckMesh.receiveShadow = true;
    this.neckPivot.add(neckMesh);

    // Ornate golden neck collar / crest ornament
    const collarGeo = this.trackGeo(new THREE.TorusGeometry(0.24, 0.022, 10, 28));
    const collarMesh = new THREE.Mesh(collarGeo, goldTackMat);
    collarMesh.position.set(0, 0.18, 0.04);
    collarMesh.rotation.x = Math.PI * 0.34;
    this.neckPivot.add(collarMesh);

    // Articulated Head Pivot at top of neck
    this.headPivot.position.set(0, 1.0, -0.55);
    this.neckPivot.add(this.headPivot);

    // Cranium & cheeks
    const craniumGeo = this.trackGeo(new THREE.SphereGeometry(0.19, 20, 18));
    const craniumMesh = new THREE.Mesh(craniumGeo, pearlCoatMat);
    craniumMesh.scale.set(0.84, 0.92, 1.15);
    craniumMesh.position.set(0, 0.02, -0.06);
    craniumMesh.castShadow = true;
    this.headPivot.add(craniumMesh);

    // Sculpted tapered muzzle bridge
    const bridgeGeo = this.trackGeo(new THREE.CylinderGeometry(0.085, 0.145, 0.44, 18));
    bridgeGeo.rotateX(Math.PI / 2);
    const bridgeMesh = new THREE.Mesh(bridgeGeo, pearlCoatMat);
    bridgeMesh.position.set(0, -0.09, -0.31);
    bridgeMesh.rotation.x = 0.42;
    bridgeMesh.scale.set(0.85, 0.86, 1.0);
    this.headPivot.add(bridgeMesh);

    // Soft velvety nose tip
    const noseGeo = this.trackGeo(new THREE.SphereGeometry(0.095, 16, 14));
    const noseMesh = new THREE.Mesh(noseGeo, softMuzzleMat);
    noseMesh.position.set(0, -0.19, -0.52);
    noseMesh.scale.set(0.95, 0.78, 1.05);
    this.headPivot.add(noseMesh);

    // Delicate golden bridle crown strap
    const bridleGeo = this.trackGeo(new THREE.TorusGeometry(0.155, 0.011, 8, 24));
    const bridleMesh = new THREE.Mesh(bridleGeo, goldTackMat);
    bridleMesh.position.set(0, -0.03, -0.16);
    bridleMesh.rotation.x = 0.44;
    this.headPivot.add(bridleMesh);

    // Glassy dark expressive eyes
    const eyeGeo = this.trackGeo(new THREE.SphereGeometry(0.034, 14, 12));
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.135, 0.03, -0.18);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.135, 0.03, -0.18);
    this.headPivot.add(leftEye, rightEye);

    // Sculpted pointed ears (prominently visible in first-person foreground!)
    const earOuterGeo = this.trackGeo(new THREE.ConeGeometry(0.052, 0.25, 12));
    const earInnerGeo = this.trackGeo(new THREE.ConeGeometry(0.03, 0.17, 10));

    const buildEar = (targetGroup: THREE.Group, side: -1 | 1) => {
      targetGroup.position.set(side * 0.115, 0.17, -0.04);
      targetGroup.rotation.set(0.24, side * -0.18, side * -0.26);
      const outer = new THREE.Mesh(earOuterGeo, pearlCoatMat);
      outer.scale.set(0.75, 1, 0.55);
      outer.position.y = 0.11;
      const inner = new THREE.Mesh(earInnerGeo, innerEarMat);
      inner.scale.set(0.7, 1, 0.35);
      inner.position.set(0, 0.1, -0.018);
      targetGroup.add(outer, inner);
      this.headPivot.add(targetGroup);
    };
    buildEar(this.leftEar, -1);
    buildEar(this.rightEar, 1);

    // ------------------------------------------------------------------------
    // 3. DAZZLING LUMINOUS SPIRAL HORN (Central First-Person Visual Reference!)
    // ------------------------------------------------------------------------
    const hornGroup = new THREE.Group();
    hornGroup.position.set(0, 0.15, -0.2);
    hornGroup.rotation.x = -0.68; // Sweeps gracefully forward & upward into view
    this.headPivot.add(hornGroup);

    // Custom fluted helical spiral horn geometry
    const hornLength = 0.68;
    const radialSegs = 20;
    const heightSegs = 36;
    const hornGeo = this.trackGeo(new THREE.CylinderGeometry(0.004, 0.048, hornLength, radialSegs, heightSegs, false));
    const hPos = hornGeo.attributes.position;
    for (let i = 0; i < hPos.count; i++) {
      const x = hPos.getX(i);
      const y = hPos.getY(i);
      const z = hPos.getZ(i);
      const t = (y + hornLength / 2) / hornLength;
      const angle = Math.atan2(z, x);
      const r = Math.hypot(x, z);
      // Spiral helical flutes twisting 5.5 turns up the horn
      const spiralRidge = 1 + 0.18 * Math.sin(angle * 3 + t * Math.PI * 11);
      hPos.setX(i, Math.cos(angle) * r * spiralRidge);
      hPos.setZ(i, Math.sin(angle) * r * spiralRidge);
    }
    hornGeo.computeVertexNormals();

    const hornMesh = new THREE.Mesh(hornGeo, hornMat);
    hornMesh.position.y = hornLength / 2;
    hornGroup.add(hornMesh);

    // Golden base ring at brow
    const hornBaseGeo = this.trackGeo(new THREE.TorusGeometry(0.052, 0.012, 8, 20));
    hornBaseGeo.rotateX(Math.PI / 2);
    const hornBaseMesh = new THREE.Mesh(hornBaseGeo, goldTackMat);
    hornGroup.add(hornBaseMesh);

    // Luminous aura halo around horn tip
    const auraGeo = this.trackGeo(new THREE.SphereGeometry(0.095, 16, 16));
    const auraMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffe4a8,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.hornGlowMesh = new THREE.Mesh(auraGeo, auraMat);
    this.hornGlowMesh.position.y = hornLength * 0.85;
    hornGroup.add(this.hornGlowMesh);

    // Subtle warm golden point light emanating from the horn
    this.hornLight = new THREE.PointLight(0xffd699, 2.2, 8, 1.8);
    this.hornLight.position.set(0, hornLength * 0.9, 0);
    hornGroup.add(this.hornLight);

    this.hornTipAnchor.position.set(0, hornLength, 0);
    hornGroup.add(this.hornTipAnchor);

    // Orbiting magical golden stardust around horn
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    this.hornParticlePhases = new Float32Array(particleCount);
    const cGold = new THREE.Color(0xffe099);
    const cPink = new THREE.Color(0xff9ad0);
    const cLav = new THREE.Color(0xdcc0ff);

    for (let i = 0; i < particleCount; i++) {
      this.hornParticlePhases[i] = Math.random() * Math.PI * 2;
      const col = i % 3 === 0 ? cGold : i % 3 === 1 ? cPink : cLav;
      pColors[i * 3] = col.r;
      pColors[i * 3 + 1] = col.g;
      pColors[i * 3 + 2] = col.b;
    }

    const pGeo = this.trackGeo(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const pMat = this.trackMat(
      new THREE.PointsMaterial({
        size: 0.085,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.hornParticles = new THREE.Points(pGeo, pMat);
    this.hornParticles.frustumCulled = false;
    hornGroup.add(this.hornParticles);

    // ------------------------------------------------------------------------
    // 4. LONG FLOWING WAVY SILVER-WHITE, PINK & LAVENDER MANE (16 Locks!)
    // ------------------------------------------------------------------------
    const lockCount = 16;
    for (let i = 0; i < lockCount; i++) {
      const t = i / (lockCount - 1); // 0 = forelock near horn, 1 = withers near rider
      const side = i % 2 === 0 ? 1 : -1;
      const length = 0.65 + (1 - Math.abs(t - 0.45)) * 0.72;
      const mat = manePalette[i % manePalette.length];

      const lockCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(side * 0.08, -0.04, length * 0.32),
        new THREE.Vector3(side * 0.14, 0.03, length * 0.68),
        new THREE.Vector3(side * 0.09, -0.05, length),
      ]);
      const radius = i < 3 ? 0.034 : 0.045;
      const lockGeo = this.trackGeo(new THREE.TubeGeometry(lockCurve, 14, radius, 8, false));

      // Taper each strand gracefully to a fine tip
      const lp = lockGeo.attributes.position;
      for (let v = 0; v < lp.count; v++) {
        const z = lp.getZ(v);
        const zt = THREE.MathUtils.clamp(z / length, 0, 1);
        const s = Math.max(0.15, 1 - zt * 0.85);
        lp.setY(v, lp.getY(v) * s);
      }
      lockGeo.computeVertexNormals();

      const lockMesh = new THREE.Mesh(lockGeo, mat);
      const anchor = neckCurve.getPoint(1 - t * 0.88);
      lockMesh.position.set(side * 0.045, anchor.y + 0.13, anchor.z + 0.08);

      const baseRotX = -0.14 + t * 0.18;
      const baseRotY = side * (0.14 + (i % 3) * 0.06);
      const baseRotZ = side * 0.12;
      lockMesh.rotation.set(baseRotX, baseRotY, baseRotZ);

      this.neckPivot.add(lockMesh);
      this.maneLocks.push({
        mesh: lockMesh,
        baseRotX,
        baseRotY,
        baseRotZ,
        phase: i * 0.65,
        flexibility: 0.6 + t * 0.65,
      });
    }

    // Flowing multi-strand tail (visible when looking backward in 360° free-look!)
    for (let i = 0; i < 6; i++) {
      const mat = manePalette[i % manePalette.length];
      const spread = (i - 2.5) * 0.07;
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(spread, -0.08, 0.55),
        new THREE.Vector3(spread * 1.4, 0.02, 1.15),
        new THREE.Vector3(spread * 1.2, -0.14, 1.75),
      ]);
      const tailGeo = this.trackGeo(new THREE.TubeGeometry(tailCurve, 14, 0.048, 8, false));
      const tailMesh = new THREE.Mesh(tailGeo, mat);
      tailMesh.position.set(spread * 0.4, 0.64, 1.48);
      this.bodyPivot.add(tailMesh);
      this.tailLocks.push({
        mesh: tailMesh,
        baseRotX: 0,
        baseRotY: 0,
        baseRotZ: 0,
        phase: i * 0.8,
        flexibility: 1.0,
      });
    }

    // ------------------------------------------------------------------------
    // 5. LARGE DELICATE ARTICULATED FEATHERED WINGS
    // ------------------------------------------------------------------------
    const buildWing = (rootGroup: THREE.Group, outerGroup: THREE.Group, side: -1 | 1) => {
      rootGroup.position.set(side * 0.36, 0.78, -0.18);
      this.bodyPivot.add(rootGroup);

      // Leading bone / shoulder arm
      const armGeo = this.trackGeo(new THREE.CapsuleGeometry(0.065, 1.55, 8, 12));
      armGeo.rotateZ(Math.PI / 2);
      const armMesh = new THREE.Mesh(armGeo, pearlCoatMat);
      armMesh.position.set(side * 0.82, 0.08, -0.05);
      armMesh.rotation.y = side * -0.14;
      armMesh.castShadow = true;
      rootGroup.add(armMesh);

      // Inner secondary feathers (8 layered blades)
      for (let f = 0; f < 8; f++) {
        const ft = f / 7;
        const len = 1.05 + Math.sin(ft * Math.PI) * 0.42;
        const fGeo = this.trackGeo(this.createFeatherGeometry(len, 0.24));
        const feather = new THREE.Mesh(fGeo, f % 3 === 0 ? wingTipMat : wingPrimaryMat);
        feather.position.set(side * (0.24 + ft * 1.32), 0.06, 0.04 + ft * 0.14);
        feather.rotation.set(0.06, side * (-0.18 + ft * 0.28), 0);
        feather.castShadow = true;
        rootGroup.add(feather);
      }

      // Outer wing pinion joint
      outerGroup.position.set(side * 1.58, 0.1, -0.14);
      rootGroup.add(outerGroup);

      const outerArmGeo = this.trackGeo(new THREE.CapsuleGeometry(0.045, 1.5, 6, 10));
      outerArmGeo.rotateZ(Math.PI / 2);
      const outerArm = new THREE.Mesh(outerArmGeo, pearlCoatMat);
      outerArm.position.set(side * 0.78, 0.02, 0.08);
      outerArm.rotation.y = side * -0.22;
      outerGroup.add(outerArm);

      // Long dramatic primary pinion feathers (9 fanned blades)
      for (let f = 0; f < 9; f++) {
        const ft = f / 8;
        const len = 1.45 + Math.sin(ft * Math.PI * 0.85) * 0.58;
        const fGeo = this.trackGeo(this.createFeatherGeometry(len, 0.22));
        const feather = new THREE.Mesh(fGeo, f >= 5 ? wingTipMat : wingPrimaryMat);
        feather.position.set(side * (0.1 + ft * 1.52), 0.02, 0.06 + ft * 0.22);
        feather.rotation.set(0.04, side * (0.05 + ft * 0.72), 0);
        feather.castShadow = true;
        outerGroup.add(feather);
      }
    };

    buildWing(this.leftWingRoot, this.leftWingOuter, -1);
    buildWing(this.rightWingRoot, this.rightWingOuter, 1);
  }

  private createFeatherGeometry(length: number, width: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(width * 0.65, length * 0.22, width * 0.52, length * 0.78, 0, length);
    shape.bezierCurveTo(-width * 0.52, length * 0.78, -width * 0.65, length * 0.22, 0, 0);
    const geo = new THREE.ShapeGeometry(shape, 10);
    // Orient blade backward along +Z with gentle aerodynamic camber
    geo.rotateX(Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      const t = z / Math.max(0.001, length);
      pos.setY(i, -Math.sin(t * Math.PI) * 0.055);
    }
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * Advances wing kinematics, head breathing, wind-driven mane ripple, and horn stardust.
   * Returns true on each downstroke peak so FlightWorld can trigger a subtle wingbeat whoosh!
   */
  public update(
    delta: number,
    elapsed: number,
    params: {
      speedNorm: number; // 0 (landed) .. 1 (cruise) .. 1.5 (boost)
      bankAngle: number; // radians
      climbRate: number; // -1..1
      landedAmount: number; // 0 (flying) .. 1 (folded & landed)
    }
  ): boolean {
    if (this.externalMixer) {
      this.externalMixer.update(delta);
    }

    const { speedNorm, bankAngle, climbRate, landedAmount } = params;
    const flyingFactor = 1 - landedAmount;

    // Wingbeat cadence adapts naturally: faster during takeoff/climb/boost, slower soaring glide at altitude
    const beatFreq = (1.35 + speedNorm * 0.95 + Math.max(0, climbRate) * 0.75) * (0.25 + 0.75 * flyingFactor);
    this.wingBeatPhase += delta * beatFreq * Math.PI * 2;
    const sinWave = Math.sin(this.wingBeatPhase);
    const cosWave = Math.cos(this.wingBeatPhase);

    // Detect wing downstroke crossing for audio sync
    const wingDownstrokeTriggered =
      flyingFactor > 0.35 && this.prevWingSin > 0.15 && sinWave <= 0.15;
    this.prevWingSin = sinWave;

    // Smoothly interpolate between soaring/flapping and folded resting wings
    const flapAmplitude = (0.48 + Math.max(0, climbRate) * 0.24 + (speedNorm > 1.05 ? 0.14 : 0)) * flyingFactor;
    const leftFlap = sinWave * flapAmplitude + 0.08 * flyingFactor;
    const outerLag = Math.sin(this.wingBeatPhase - 0.65) * flapAmplitude * 0.72;

    // Folded pose when landed
    const foldedRootZ = -1.08 * landedAmount;
    const foldedRootY = 0.82 * landedAmount;
    const foldedOuterY = 0.72 * landedAmount;

    this.leftWingRoot.rotation.set(
      cosWave * 0.12 * flyingFactor,
      foldedRootY,
      -leftFlap - foldedRootZ
    );
    this.leftWingOuter.rotation.set(0, foldedOuterY, -outerLag);

    this.rightWingRoot.rotation.set(
      cosWave * 0.12 * flyingFactor,
      -foldedRootY,
      leftFlap + foldedRootZ
    );
    this.rightWingOuter.rotation.set(0, -foldedOuterY, outerLag);

    // Subtle organic body lift synced to wing downstrokes
    this.bodyPivot.position.y = -sinWave * 0.095 * flyingFactor;
    this.bodyPivot.rotation.x = THREE.MathUtils.lerp(
      this.bodyPivot.rotation.x,
      climbRate * 0.16 - cosWave * 0.03 * flyingFactor,
      Math.min(1, delta * 5)
    );

    // Natural graceful neck & head breathing + subtle lead into turns
    this.neckPivot.rotation.x = Math.sin(elapsed * 1.4) * 0.035 + climbRate * 0.08;
    this.neckPivot.rotation.y = THREE.MathUtils.clamp(-bankAngle * 0.28, -0.25, 0.25);
    this.headPivot.rotation.x = -0.05 + Math.sin(elapsed * 1.7 + 0.5) * 0.035;
    this.headPivot.rotation.y = Math.sin(elapsed * 0.75) * 0.045;

    // Expressive ear wind-flutter
    const earTwitch = Math.sin(elapsed * 3.4) * 0.05;
    this.leftEar.rotation.x = 0.24 + earTwitch;
    this.rightEar.rotation.x = 0.24 - earTwitch * 0.8;

    // Flowing wind-driven wavy mane & tail physics
    const windStrength = 0.3 + speedNorm * 0.85;
    for (const lock of this.maneLocks) {
      const waveA = Math.sin(elapsed * (3.8 + speedNorm * 4.5) - lock.phase);
      const waveB = Math.cos(elapsed * (2.2 + speedNorm * 2.4) - lock.phase * 1.3);
      lock.mesh.rotation.x = lock.baseRotX + waveA * 0.09 * windStrength * lock.flexibility;
      lock.mesh.rotation.y =
        lock.baseRotY + waveB * 0.16 * windStrength * lock.flexibility + bankAngle * 0.22;
      lock.mesh.rotation.z = lock.baseRotZ + waveA * 0.08 * windStrength;
    }

    for (const tLock of this.tailLocks) {
      const w = Math.sin(elapsed * (3.2 + speedNorm * 3.8) - tLock.phase);
      tLock.mesh.rotation.y = w * 0.22 * windStrength + bankAngle * 0.35;
      tLock.mesh.rotation.x = Math.cos(elapsed * 2.5 - tLock.phase) * 0.1 * windStrength;
    }

    // Horn radiance pulse & orbiting magical stardust
    const glowPulse = 0.85 + Math.sin(elapsed * 3.2) * 0.25 + (speedNorm > 1.05 ? 0.45 : 0);
    if (this.hornLight) {
      this.hornLight.intensity = 1.9 * glowPulse;
    }
    if (this.hornGlowMesh) {
      const s = 0.9 + Math.sin(elapsed * 3.2) * 0.18;
      this.hornGlowMesh.scale.setScalar(s);
    }

    if (this.hornParticles && this.hornParticlePhases) {
      const posAttr = this.hornParticles.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < this.hornParticlePhases.length; i++) {
        const ph = this.hornParticlePhases[i];
        const age = (elapsed * (0.9 + speedNorm * 0.6) + ph) % 1;
        const angle = elapsed * 2.2 + ph * 6.28;
        const radius = 0.06 + age * 0.38;
        posAttr.setXYZ(
          i,
          Math.cos(angle) * radius,
          0.12 + age * 0.72,
          Math.sin(angle) * radius + age * speedNorm * 0.45
        );
      }
      posAttr.needsUpdate = true;
    }

    return wingDownstrokeTriggered;
  }

  public dispose() {
    if (this.externalMixer) {
      this.externalMixer.stopAllAction();
    }
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.geometries = [];
    this.materials = [];
  }
}

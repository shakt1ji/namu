import * as THREE from 'three';

export type GraphicsQuality = 'high' | 'balanced' | 'performance';

export interface QualityPreset {
  pixelRatioMax: number;
  shadows: boolean;
  shadowMapSize: number;
  cloudClusters: number;
  treeCount: number;
  villageCount: number;
  skyParticles: number;
  terrainSegments: number;
}

export const QUALITY_PRESETS: Record<GraphicsQuality, QualityPreset> = {
  high: {
    pixelRatioMax: 2,
    shadows: true,
    shadowMapSize: 2048,
    cloudClusters: 84,
    treeCount: 820,
    villageCount: 160,
    skyParticles: 950,
    terrainSegments: 144,
  },
  balanced: {
    pixelRatioMax: 1.5,
    shadows: true,
    shadowMapSize: 1024,
    cloudClusters: 58,
    treeCount: 520,
    villageCount: 110,
    skyParticles: 600,
    terrainSegments: 110,
  },
  performance: {
    pixelRatioMax: 1,
    shadows: false,
    shadowMapSize: 512,
    cloudClusters: 36,
    treeCount: 280,
    villageCount: 65,
    skyParticles: 320,
    terrainSegments: 76,
  },
};

/**
 * Deterministic river centerline X coordinate as a function of Z.
 * Curves gracefully past Vrindavan's ghats and Prem Mandir terrace.
 */
export function yamunaCenterX(z: number): number {
  return Math.sin(z * 0.0042 + 0.6) * 95 + Math.cos(z * 0.0018) * 45 + 95;
}

/**
 * Deterministic world terrain height so every landmark, tree, house, and landing pad
 * sits flush on the ground with zero floating geometry.
 */
export function groundHeightAt(x: number, z: number): number {
  const riverX = yamunaCenterX(z);
  const distToRiver = Math.abs(x - riverX);

  // Carve wide serene Yamuna river basin
  const riverHalfWidth = 54;
  if (distToRiver < riverHalfWidth) {
    const t = distToRiver / riverHalfWidth;
    return -5.5 + t * t * 4.5;
  }

  // Smooth riverbank rise into fertile plains
  const bankBlend = THREE.MathUtils.smoothstep(distToRiver, riverHalfWidth, riverHalfWidth + 60);

  // Flatten peaceful Vrindavan town & Prem Mandir plateau near z in [-1050, -520], x in [-260, 140]
  const inVrindavanX = 1 - THREE.MathUtils.smoothstep(Math.abs(x + 40), 150, 290);
  const inVrindavanZ = 1 - THREE.MathUtils.smoothstep(Math.abs(z + 790), 180, 340);
  const vrindavanFlat = inVrindavanX * inVrindavanZ;

  // Rolling hills & distant mountain ring around outer perimeter
  const radial = Math.hypot(x, z + 100);
  const mountainRing = THREE.MathUtils.smoothstep(radial, 680, 1180) * 145;
  const hills =
    (Math.sin(x * 0.0065) * Math.cos(z * 0.006) * 22 +
      Math.sin(x * 0.014 + z * 0.011) * 9 +
      Math.cos(x * 0.003 - z * 0.004) * 18) *
    (1 - vrindavanFlat * 0.92);

  const basePlain = 4.2 + hills * bankBlend + mountainRing * bankBlend;
  return THREE.MathUtils.lerp(basePlain, 6.0, vrindavanFlat * bankBlend);
}

interface CloudLobeMeta {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  driftSpeed: number;
  phase: number;
}

export class FlightEnvironment {
  public readonly root = new THREE.Group();
  public readonly sunLight: THREE.DirectionalLight;
  public readonly hemiLight: THREE.HemisphereLight;
  public readonly portalGroup = new THREE.Group();
  public readonly landingTerracePos = new THREE.Vector3(-4, 6.2, -830);

  private skyMaterial: THREE.ShaderMaterial;
  private waterTexture: THREE.CanvasTexture;
  private fog: THREE.FogExp2;
  private cloudMesh: THREE.InstancedMesh | null = null;
  private cloudLobes: CloudLobeMeta[] = [];
  private skyParticles: THREE.Points | null = null;
  private sunShafts: THREE.Group = new THREE.Group();
  private boats: { group: THREE.Group; baseY: number; phase: number }[] = [];
  private portalRings: THREE.Mesh[] = [];
  private diyaLight: THREE.PointLight | null = null;

  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];
  private textures: THREE.Texture[] = [];

  private readonly _dummy = new THREE.Object3D();
  private readonly _colA = new THREE.Color();
  private readonly _colB = new THREE.Color();

  constructor(
    scene: THREE.Scene,
    preset: QualityPreset,
    maxAnisotropy: number,
    isSoftwareGl: boolean
  ) {
    this.root.name = 'VrindavanFlightEnvironment';

    // Atmospheric Horizon Fog (dynamically tinted by day-to-sunset transition)
    this.fog = new THREE.FogExp2(0xecc6d9, 0.00078);
    scene.fog = this.fog;

    // Warm Golden Sun Key Light + Cool Sky/Warm Earth Hemisphere Fill
    this.hemiLight = new THREE.HemisphereLight(0xd9e8ff, 0x9b6d5c, 1.05);
    this.root.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe1b0, 2.35);
    this.sunLight.position.set(360, 260, -760);
    if (preset.shadows && !isSoftwareGl) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(preset.shadowMapSize, preset.shadowMapSize);
      this.sunLight.shadow.camera.near = 20;
      this.sunLight.shadow.camera.far = 1500;
      const d = 240;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.0005;
      this.sunLight.shadow.normalBias = 0.04;
    }
    this.root.add(this.sunLight);
    this.root.add(this.sunLight.target);

    this.skyMaterial = this.buildSkyDome();
    this.waterTexture = this.createWaterNormalCanvasTexture(maxAnisotropy);

    this.buildTakeoffPortal();
    this.buildCloudWorld(preset.cloudClusters);
    this.buildSunShafts();
    this.buildTerrain(preset.terrainSegments, maxAnisotropy);
    this.buildYamunaRiver();
    this.buildVrindavanLandmarks(preset.shadows && !isSoftwareGl);
    this.buildInstancedNatureAndVillages(preset, preset.shadows && !isSoftwareGl);
    this.buildFloatingSkyParticles(preset.skyParticles);

    scene.add(this.root);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.geometries.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.materials.push(m);
    return m;
  }

  private trackTex<T extends THREE.Texture>(t: T): T {
    this.textures.push(t);
    return t;
  }

  /**
   * Custom 360° Atmospheric Gradient Sky Dome with Sun Disc, Halo, & Day-to-Sunset Uniforms
   */
  private buildSkyDome(): THREE.ShaderMaterial {
    const skyGeo = this.trackGeo(new THREE.SphereGeometry(2100, 32, 20));
    const skyMat = this.trackMat(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTopColor: { value: new THREE.Color(0x3a2a6d) },
          uMidColor: { value: new THREE.Color(0xb479b8) },
          uHorizonColor: { value: new THREE.Color(0xffc9a8) },
          uSunDir: { value: new THREE.Vector3(0.32, 0.28, -0.9).normalize() },
          uSunColor: { value: new THREE.Color(0xfff1c4) },
        },
        vertexShader: `
          varying vec3 vWorldDir;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldDir = normalize(position);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uMidColor;
          uniform vec3 uHorizonColor;
          uniform vec3 uSunDir;
          uniform vec3 uSunColor;
          varying vec3 vWorldDir;

          void main() {
            vec3 dir = normalize(vWorldDir);
            float h = clamp(dir.y, -0.15, 1.0);
            float horizonMix = smoothstep(-0.06, 0.24, h);
            float zenithMix = smoothstep(0.18, 0.78, h);

            vec3 col = mix(uHorizonColor, uMidColor, horizonMix);
            col = mix(col, uTopColor, zenithMix);

            // Warm solar glow & crisp solar disc
            float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
            float halo = pow(sunDot, 7.0) * 0.42 + pow(sunDot, 42.0) * 0.55;
            float disc = smoothstep(0.9985, 0.9996, sunDot);
            col += uSunColor * (halo + disc * 1.6);

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.frustumCulled = false;
    this.root.add(skyMesh);
    return skyMat;
  }

  /**
   * Phase 1 Magical Golden-Rose Sky Portal & Takeoff Cloud Sanctuary
   */
  private buildTakeoffPortal() {
    this.portalGroup.position.set(0, 146, 768);
    this.root.add(this.portalGroup);

    const ringMatA = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd58a,
        emissive: 0xff9e5e,
        emissiveIntensity: 1.4,
        roughness: 0.2,
        metalness: 0.85,
      })
    );
    const ringMatB = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffa8da,
        emissive: 0xff6bb5,
        emissiveIntensity: 1.2,
        roughness: 0.25,
        metalness: 0.6,
      })
    );

    const outerRing = new THREE.Mesh(
      this.trackGeo(new THREE.TorusGeometry(11.5, 0.32, 14, 48)),
      ringMatA
    );
    const innerRing = new THREE.Mesh(
      this.trackGeo(new THREE.TorusGeometry(9.2, 0.2, 12, 42)),
      ringMatB
    );
    const vortexDisc = new THREE.Mesh(
      this.trackGeo(new THREE.CircleGeometry(9.0, 36)),
      this.trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xffc6ec,
          transparent: true,
          opacity: 0.24,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );

    this.portalRings.push(outerRing, innerRing);
    this.portalGroup.add(outerRing, innerRing, vortexDisc);
  }

  /**
   * Multi-Layer Volumetric-Style 3D Cloud World (InstancedMesh of sculpted cloud clusters)
   */
  private buildCloudWorld(clusterCount: number) {
    const lobeGeo = this.trackGeo(new THREE.IcosahedronGeometry(1, 2));
    const cloudMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff4f8,
        roughness: 0.92,
        metalness: 0.0,
        transparent: true,
        opacity: 0.9,
      })
    );

    const lobesPerCluster = 6;
    const totalInstances = clusterCount * lobesPerCluster;
    const instanced = new THREE.InstancedMesh(lobeGeo, cloudMat, totalInstances);
    instanced.frustumCulled = false;

    const topTint = new THREE.Color(0xfff7ec);
    const pinkTint = new THREE.Color(0xffdfee);
    const lavTint = new THREE.Color(0xe9d8f8);
    let idx = 0;

    // Seed deterministic pseudo-random generator for scenic curated cloud canyons
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let c = 0; c < clusterCount; c++) {
      // Distribute across sky route (z = 740 down to -750) with open scenic corridors
      const z = 740 - (c / clusterCount) * 1550 + (rand() - 0.5) * 90;
      const side = c % 2 === 0 ? 1 : -1;
      const corridorGap = c < 4 ? 48 : 34 + rand() * 290;
      const cx = side * corridorGap + Math.sin(z * 0.005) * 70;
      // Multiple altitude strata: lower cloud deck (85..135) and upper soaring clouds (155..235)
      const cy = c % 3 === 0 ? 170 + rand() * 62 : 95 + rand() * 65;
      const baseScale = 16 + rand() * 26;
      const driftSpeed = 1.2 + rand() * 2.4;

      for (let l = 0; l < lobesPerCluster; l++) {
        const angle = (l / lobesPerCluster) * Math.PI * 2 + rand() * 0.5;
        const dist = l === 0 ? 0 : baseScale * (0.45 + rand() * 0.55);
        const lx = cx + Math.cos(angle) * dist * 1.35;
        const ly = cy + (l === 0 ? 4 : (rand() - 0.45) * baseScale * 0.35);
        const lz = z + Math.sin(angle) * dist;
        const sx = baseScale * (0.62 + rand() * 0.52);
        const sy = baseScale * (0.38 + rand() * 0.28);
        const sz = baseScale * (0.58 + rand() * 0.46);

        this.cloudLobes.push({
          x: lx,
          y: ly,
          z: lz,
          sx,
          sy,
          sz,
          driftSpeed,
          phase: rand() * Math.PI * 2,
        });

        this._dummy.position.set(lx, ly, lz);
        this._dummy.scale.set(sx, sy, sz);
        this._dummy.rotation.set(0, rand() * Math.PI, 0);
        this._dummy.updateMatrix();
        instanced.setMatrixAt(idx, this._dummy.matrix);

        const tint = l === 0 ? topTint : l % 2 === 0 ? pinkTint : lavTint;
        instanced.setColorAt(idx, tint);
        idx += 1;
      }
    }

    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
    this.cloudMesh = instanced;
    this.root.add(instanced);
  }

  /**
   * Subtle 3D volumetric sun shafts piercing through golden clouds
   */
  private buildSunShafts() {
    const shaftGeo = this.trackGeo(new THREE.ConeGeometry(28, 360, 14, 1, true));
    const shaftMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffe4a8,
        transparent: true,
        opacity: 0.055,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    const coords = [
      [-110, 180, 260],
      [140, 195, -40],
      [-70, 170, -340],
      [120, 150, -680],
      [-140, 145, -860],
    ];
    for (const [x, y, z] of coords) {
      const m = new THREE.Mesh(shaftGeo, shaftMat);
      m.position.set(x, y, z);
      m.rotation.set(0.28, 0, -0.34);
      this.sunShafts.add(m);
    }
    this.root.add(this.sunShafts);
  }

  /**
   * Procedural 3D Terrain with fertile plains, fields, roads, mountain ring & Yamuna basin
   */
  private buildTerrain(segments: number, maxAnisotropy: number) {
    const size = 2600;
    const geo = this.trackGeo(new THREE.PlaneGeometry(size, size, segments, segments));
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cSand = new THREE.Color(0xcfa978);
    const cMeadow = new THREE.Color(0x557a44);
    const cFieldGold = new THREE.Color(0x9f8b4a);
    const cRoad = new THREE.Color(0xb8966e);
    const cMountain = new THREE.Color(0x6b5c6e);
    const cPeakSnow = new THREE.Color(0xe8d5dc);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 100;
      const y = groundHeightAt(x, z);
      pos.setY(i, y);

      const riverDist = Math.abs(x - yamunaCenterX(z));
      // Subtle scenic rural road running parallel to Vrindavan outskirts
      const roadDist = Math.abs(x + 145 + Math.sin(z * 0.005) * 28);

      if (riverDist < 66) {
        tmp.copy(cSand);
      } else if (roadDist < 8.5 && z < 150 && z > -1050) {
        tmp.copy(cRoad);
      } else if (y > 88) {
        tmp.copy(cMountain).lerp(cPeakSnow, THREE.MathUtils.clamp((y - 88) / 55, 0, 0.75));
      } else if (y > 38) {
        tmp.copy(cMeadow).lerp(cMountain, THREE.MathUtils.clamp((y - 38) / 50, 0, 1));
      } else {
        // Patchwork sunlit agricultural fields & lush greenery
        const fieldPatch = Math.sin(x * 0.018) * Math.cos(z * 0.018);
        tmp.copy(cMeadow).lerp(cFieldGold, fieldPatch > 0.25 ? 0.58 : 0.14);
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    // Subtle procedural soil/grass micro-grain texture
    const grainCanvas = document.createElement('canvas');
    grainCanvas.width = 256;
    grainCanvas.height = 256;
    const gctx = grainCanvas.getContext('2d')!;
    gctx.fillStyle = '#ffffff';
    gctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4200; i++) {
      const v = 225 + Math.floor(Math.random() * 30);
      gctx.fillStyle = `rgb(${v},${v},${v})`;
      gctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const grainTex = this.trackTex(new THREE.CanvasTexture(grainCanvas));
    grainTex.colorSpace = THREE.SRGBColorSpace;
    grainTex.wrapS = grainTex.wrapT = THREE.RepeatWrapping;
    grainTex.repeat.set(36, 36);
    grainTex.anisotropy = maxAnisotropy;

    const terrainMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        map: grainTex,
        roughness: 0.92,
        metalness: 0.02,
      })
    );

    const mesh = new THREE.Mesh(geo, terrainMat);
    mesh.position.z = -100;
    mesh.receiveShadow = true;
    this.root.add(mesh);
  }

  private createWaterNormalCanvasTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#8080ff';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      for (let x = 0; x < 256; x += 12) {
        const wave = Math.sin(x * 0.08 + y * 0.14) * 28;
        ctx.fillStyle = `rgb(${128 + wave}, ${128 - wave * 0.6}, 255)`;
        ctx.fillRect(x, y, 12, 3);
      }
    }
    const tex = this.trackTex(new THREE.CanvasTexture(c));
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 48);
    tex.anisotropy = maxAnisotropy;
    return tex;
  }

  /**
   * Shimmering Golden-Hour Yamuna River + Moored Wooden Boats
   */
  private buildYamunaRiver() {
    const waterGeo = this.trackGeo(new THREE.PlaneGeometry(2400, 2400, 1, 1));
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x3b4d5c,
        emissive: 0x5c361d,
        emissiveIntensity: 0.25,
        roughness: 0.16,
        metalness: 0.35,
        normalMap: this.waterTexture,
        normalScale: new THREE.Vector2(0.45, 0.45),
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
      })
    );
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.set(0, -1.2, -100);
    water.receiveShadow = true;
    this.root.add(water);

    // Traditional wooden riverboats near Keshi Ghat
    const hullGeo = this.trackGeo(new THREE.CylinderGeometry(1.1, 0.7, 7.2, 10));
    hullGeo.rotateZ(Math.PI / 2);
    const woodMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x733c22, roughness: 0.78, metalness: 0.05 })
    );
    const canopyMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf4c06a, roughness: 0.7, side: THREE.DoubleSide })
    );
    const canopyGeo = this.trackGeo(new THREE.CylinderGeometry(1.05, 1.05, 3.2, 10, 1, true, 0, Math.PI));
    canopyGeo.rotateZ(Math.PI / 2);

    const boatZs = [-760, -785, -818, -856];
    boatZs.forEach((bz, idx) => {
      const rx = yamunaCenterX(bz) - 42 + (idx % 2) * 8;
      const boat = new THREE.Group();
      const hull = new THREE.Mesh(hullGeo, woodMat);
      hull.scale.set(1, 0.55, 1.2);
      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      canopy.position.y = 0.75;
      boat.add(hull, canopy);
      boat.position.set(rx, -0.8, bz);
      boat.rotation.y = 0.25 + idx * 0.18;
      this.root.add(boat);
      this.boats.push({ group: boat, baseY: -0.8, phase: idx * 1.4 });
    });
  }

  /**
   * Respectful, Architecturally Informed 3D Vrindavan Exterior Landmarks:
   *  1. Prem Mandir-inspired luminous white marble Shikhara complex, garden lawns & domed pavilion
   *  2. Keshi Ghat sandstone steps, arches, chhatri kiosks & glowing evening diyas along Yamuna
   *  3. ISKCON Vrindavan-inspired triple-shikhara marble & sandstone exterior
   *  4. Banke Bihari-inspired warm sandstone courtyard & shikhara exterior
   *  5. Peaceful blossom-lined scenic landing overlook terrace
   */
  private buildVrindavanLandmarks(castShadows: boolean) {
    const marbleMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfffaf2,
        roughness: 0.24,
        metalness: 0.05,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
      })
    );
    const sandstoneMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd99259,
        roughness: 0.76,
        metalness: 0.04,
      })
    );
    const deepSandstoneMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xb36438,
        roughness: 0.8,
        metalness: 0.05,
      })
    );
    const goldMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf7c96b,
        emissive: 0x8f5916,
        emissiveIntensity: 0.25,
        roughness: 0.22,
        metalness: 0.88,
      })
    );
    const lawnMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b7a38,
        roughness: 0.88,
        metalness: 0.0,
      })
    );
    const poolMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x4ba8b5,
        roughness: 0.1,
        metalness: 0.2,
        clearcoat: 1.0,
      })
    );
    const diyaMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffdf8c,
      })
    );

    // Helper: Build an authentic tiered Indian Nagara Shikhara tower with amalaka & golden kalasha
    const createShikhara = (
      height: number,
      baseRadius: number,
      mat: THREE.Material
    ): THREE.Group => {
      const group = new THREE.Group();
      const tiers = 7;
      for (let i = 0; i < tiers; i++) {
        const t0 = i / tiers;
        const t1 = (i + 1) / tiers;
        const rBot = baseRadius * Math.pow(1 - t0 * 0.78, 0.82);
        const rTop = baseRadius * Math.pow(1 - t1 * 0.78, 0.82);
        const segH = (height / tiers) * 1.04;
        const tierMesh = new THREE.Mesh(
          this.trackGeo(new THREE.CylinderGeometry(rTop, rBot, segH, 8)),
          mat
        );
        tierMesh.position.y = t0 * height + segH * 0.5;
        tierMesh.rotation.y = Math.PI / 8;
        tierMesh.castShadow = castShadows;
        tierMesh.receiveShadow = true;
        group.add(tierMesh);
      }

      // Fluted Amalaka stone disc + Golden Kalasha spire
      const amalaka = new THREE.Mesh(
        this.trackGeo(new THREE.TorusGeometry(baseRadius * 0.25, baseRadius * 0.1, 8, 16)),
        mat
      );
      amalaka.rotation.x = Math.PI / 2;
      amalaka.position.y = height + baseRadius * 0.06;

      const kalasha = new THREE.Mesh(
        this.trackGeo(new THREE.ConeGeometry(baseRadius * 0.16, baseRadius * 0.55, 10)),
        goldMat
      );
      kalasha.position.y = height + baseRadius * 0.36;
      group.add(amalaka, kalasha);
      return group;
    };

    // ------------------------------------------------------------------------
    // 1. PREM MANDIR-INSPIRED WHITE MARBLE COMPLEX (Positioned prominently at x=-78, z=-915)
    // ------------------------------------------------------------------------
    const pmX = -78;
    const pmZ = -915;
    const pmY = groundHeightAt(pmX, pmZ);
    const premMandir = new THREE.Group();
    premMandir.position.set(pmX, pmY, pmZ);

    // Symmetrical emerald garden estate base
    const estateGround = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(148, 1.4, 138)),
      lawnMat
    );
    estateGround.position.y = 0.7;
    estateGround.receiveShadow = true;
    premMandir.add(estateGround);

    // Elevated luminous white marble courtyard plinth
    const plinth = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(74, 2.8, 92)),
      marbleMat
    );
    plinth.position.set(0, 2.4, 0);
    plinth.receiveShadow = true;
    plinth.castShadow = castShadows;
    premMandir.add(plinth);

    // Twin front reflection pools flanking grand approach walkway
    const poolGeo = this.trackGeo(new THREE.BoxGeometry(24, 0.3, 22));
    const poolL = new THREE.Mesh(poolGeo, poolMat);
    poolL.position.set(-22, 3.82, 32);
    const poolR = new THREE.Mesh(poolGeo, poolMat);
    poolR.position.set(22, 3.82, 32);
    premMandir.add(poolL, poolR);

    // Central carved marble temple mandapa body
    const mainHall = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(40, 15, 42)),
      marbleMat
    );
    mainHall.position.set(0, 11, -6);
    mainHall.castShadow = castShadows;
    mainHall.receiveShadow = true;
    premMandir.add(mainHall);

    // Ornate colonnade pillars along facade
    const pillarGeo = this.trackGeo(new THREE.CylinderGeometry(0.65, 0.75, 12, 10));
    for (let p = -3; p <= 3; p++) {
      const pillar = new THREE.Mesh(pillarGeo, marbleMat);
      pillar.position.set(p * 5.2, 10, 15.6);
      premMandir.add(pillar);
    }

    // Grand central white-marble Shikhara + 4 corner mandapa shikharas
    const centralShikhara = createShikhara(32, 10.5, marbleMat);
    centralShikhara.position.set(0, 18.2, -10);
    premMandir.add(centralShikhara);

    const cornerOffsets = [
      [-14, 18.2, -20],
      [14, 18.2, -20],
      [-14, 18.2, 6],
      [14, 18.2, 6],
    ];
    for (const [cx, cy, cz] of cornerOffsets) {
      const subShik = createShikhara(15, 5.2, marbleMat);
      subShik.position.set(cx, cy, cz);
      premMandir.add(subShik);
    }

    // Front grand hemispherical mandapa dome
    const frontDome = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(7.2, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      marbleMat
    );
    frontDome.position.set(0, 18.4, 5);
    premMandir.add(frontDome);

    // Adjacent iconic circular domed Satsang Pavilion (matching Prem Mandir aerial reference!)
    const pavilionBase = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(44, 9, 44)),
      sandstoneMat
    );
    pavilionBase.position.set(58, 5.5, -24);
    const pavilionDome = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(20, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45)),
      this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xe6d3c8, roughness: 0.45, metalness: 0.15 })
      )
    );
    pavilionDome.position.set(58, 9.6, -24);
    const pavilionFinial = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(1.4, 5.5, 10)), goldMat);
    pavilionFinial.position.set(58, 29.8, -24);
    premMandir.add(pavilionBase, pavilionDome, pavilionFinial);

    // Warm golden ambient glow illuminating Prem Mandir marble at dusk
    const pmGlow = new THREE.PointLight(0xffdfaa, 55, 130, 1.5);
    pmGlow.position.set(0, 24, 24);
    premMandir.add(pmGlow);

    this.root.add(premMandir);

    // ------------------------------------------------------------------------
    // 2. KESHI GHAT & YAMUNA RIVERFRONT GHATS (Along western Yamuna bank z=-730..-890)
    // ------------------------------------------------------------------------
    const ghatGroup = new THREE.Group();
    const ghatZs = [-745, -775, -805, -835, -865];
    for (let i = 0; i < ghatZs.length; i++) {
      const gz = ghatZs[i];
      const gx = yamunaCenterX(gz) - 56;
      // Stepped sandstone ghat stairs descending gently to the river water
      for (let step = 0; step < 5; step++) {
        const stair = new THREE.Mesh(
          this.trackGeo(new THREE.BoxGeometry(10 - step * 1.4, 1.2, 29)),
          sandstoneMat
        );
        stair.position.set(gx - 2 + step * 1.8, 3.6 - step * 1.05, gz);
        stair.receiveShadow = true;
        ghatGroup.add(stair);
      }

      // Traditional riverside sandstone pavilion & ornate chhatri dome
      const pav = new THREE.Mesh(
        this.trackGeo(new THREE.BoxGeometry(14, 9.5, 22)),
        i % 2 === 0 ? sandstoneMat : deepSandstoneMat
      );
      pav.position.set(gx - 12, 8.2, gz);
      pav.castShadow = castShadows;
      pav.receiveShadow = true;
      ghatGroup.add(pav);

      // Chhatri kiosk dome
      const chhatriDome = new THREE.Mesh(
        this.trackGeo(new THREE.SphereGeometry(3.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)),
        goldMat
      );
      chhatriDome.position.set(gx - 8, 13.5, gz);
      ghatGroup.add(chhatriDome);

      // Evening aarti oil-lamp diyas along the river steps
      for (let d = -2; d <= 2; d++) {
        const diya = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.42, 6, 6)), diyaMat);
        diya.position.set(gx + 5.2, 0.25, gz + d * 4.5);
        ghatGroup.add(diya);
      }
    }

    // Iconic tall red-sandstone Madan Mohan / Keshi Ghat heritage shikhara spire
    const heritageZ = -792;
    const heritageX = yamunaCenterX(heritageZ) - 78;
    const heritageSpire = createShikhara(36, 9.5, deepSandstoneMat);
    heritageSpire.position.set(heritageX, groundHeightAt(heritageX, heritageZ) + 7, heritageZ);
    ghatGroup.add(heritageSpire);

    this.diyaLight = new THREE.PointLight(0xffb55a, 42, 110, 1.6);
    this.diyaLight.position.set(yamunaCenterX(-805) - 52, 8, -805);
    ghatGroup.add(this.diyaLight);

    this.root.add(ghatGroup);

    // ------------------------------------------------------------------------
    // 3. ISKCON VRINDAVAN-INSPIRED TRIPLE-SHIKHARA EXTERIOR (x=-185, z=-770)
    // ------------------------------------------------------------------------
    const iskX = -185;
    const iskZ = -770;
    const iskY = groundHeightAt(iskX, iskZ);
    const iskcon = new THREE.Group();
    iskcon.position.set(iskX, iskY, iskZ);

    const iskCourt = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(58, 3, 52)), marbleMat);
    iskCourt.position.y = 1.5;
    const iskBody = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(44, 13, 30)), marbleMat);
    iskBody.position.set(0, 9.2, -4);
    iskcon.add(iskCourt, iskBody);

    [-13, 0, 13].forEach((ox, idx) => {
      const sh = createShikhara(idx === 1 ? 26 : 21, idx === 1 ? 7.2 : 5.8, marbleMat);
      sh.position.set(ox, 15.6, -4);
      iskcon.add(sh);
    });
    this.root.add(iskcon);

    // ------------------------------------------------------------------------
    // 4. BANKE BIHARI-INSPIRED HERITAGE COURTYARD EXTERIOR (x=-98, z=-710)
    // ------------------------------------------------------------------------
    const bbX = -98;
    const bbZ = -710;
    const bbY = groundHeightAt(bbX, bbZ);
    const bankeBihari = new THREE.Group();
    bankeBihari.position.set(bbX, bbY, bbZ);
    const bbBase = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(36, 11, 34)), sandstoneMat);
    bbBase.position.y = 5.5;
    const bbShikhara = createShikhara(20, 6.4, sandstoneMat);
    bbShikhara.position.set(0, 11, 0);
    bankeBihari.add(bbBase, bbShikhara);
    this.root.add(bankeBihari);

    // ------------------------------------------------------------------------
    // 5. PEACEFUL SCENIC OVERLOOK LANDING TERRACE (Phase 6 Arrival!)
    // ------------------------------------------------------------------------
    const lt = this.landingTerracePos;
    lt.y = groundHeightAt(lt.x, lt.z);
    const terrace = new THREE.Group();
    terrace.position.copy(lt);

    const terraceDisc = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(16, 18, 1.4, 32)),
      marbleMat
    );
    terraceDisc.position.y = 0.7;
    terraceDisc.receiveShadow = true;
    terrace.add(terraceDisc);

    const lotusRim = new THREE.Mesh(
      this.trackGeo(new THREE.TorusGeometry(15.2, 0.35, 10, 48)),
      goldMat
    );
    lotusRim.rotation.x = Math.PI / 2;
    lotusRim.position.y = 1.42;
    terrace.add(lotusRim);

    // Warm welcoming golden lanterns around terrace perimeter
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const post = new THREE.Mesh(
        this.trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 3.2, 8)),
        sandstoneMat
      );
      post.position.set(Math.cos(a) * 14.4, 2.8, Math.sin(a) * 14.4);
      const lamp = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.5, 10, 10)), diyaMat);
      lamp.position.set(Math.cos(a) * 14.4, 4.6, Math.sin(a) * 14.4);
      terrace.add(post, lamp);
    }

    this.root.add(terrace);
  }

  /**
   * Instanced Lush Trees & Traditional Indian Village Courtyard Homes (grounded on terrain)
   */
  private buildInstancedNatureAndVillages(preset: QualityPreset, castShadows: boolean) {
    // 1. Instanced Trees (trunk + lush canopy)
    const trunkGeo = this.trackGeo(new THREE.CylinderGeometry(0.45, 0.85, 5.5, 7));
    trunkGeo.translate(0, 2.75, 0);
    const canopyGeo = this.trackGeo(new THREE.IcosahedronGeometry(3.8, 1));
    canopyGeo.translate(0, 7.2, 0);

    const trunkMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5d3d28, roughness: 0.92 })
    );
    const canopyMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x457d3b, roughness: 0.85 })
    );

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, preset.treeCount);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, preset.treeCount);
    canopies.castShadow = castShadows;
    canopies.receiveShadow = true;

    let seed = 8821;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const tints = [
      new THREE.Color(0x3f7836),
      new THREE.Color(0x568b3e),
      new THREE.Color(0x6e9442),
      new THREE.Color(0x2f6330),
    ];

    let placed = 0;
    let attempts = 0;
    while (placed < preset.treeCount && attempts < preset.treeCount * 6) {
      attempts += 1;
      const x = (rand() - 0.5) * 1450;
      const z = 520 - rand() * 1620;
      const riverDist = Math.abs(x - yamunaCenterX(z));
      if (riverDist < 68) continue; // Keep out of Yamuna water
      if (Math.hypot(x - -78, z - -915) < 88) continue; // Clear Prem Mandir estate
      if (Math.hypot(x - this.landingTerracePos.x, z - this.landingTerracePos.z) < 28) continue;

      const y = groundHeightAt(x, z);
      if (y > 68) continue;

      const s = 0.8 + rand() * 0.85;
      this._dummy.position.set(x, y - 0.4, z);
      this._dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      this._dummy.scale.set(s, s * (0.85 + rand() * 0.35), s);
      this._dummy.updateMatrix();

      trunks.setMatrixAt(placed, this._dummy.matrix);
      canopies.setMatrixAt(placed, this._dummy.matrix);
      canopies.setColorAt(placed, tints[placed % tints.length]);
      placed += 1;
    }

    trunks.count = placed;
    canopies.count = placed;
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    canopies.computeBoundingSphere();
    this.root.add(trunks, canopies);

    // 2. Instanced Traditional Indian Village & Vrindavan Town Houses
    const houseGeo = this.trackGeo(new THREE.BoxGeometry(10, 7, 10));
    houseGeo.translate(0, 3.5, 0);
    const houseMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe6c3a1, roughness: 0.82 })
    );
    const houses = new THREE.InstancedMesh(houseGeo, houseMat, preset.villageCount);
    houses.castShadow = castShadows;
    houses.receiveShadow = true;

    const houseColors = [
      new THREE.Color(0xebd2b5),
      new THREE.Color(0xdba275),
      new THREE.Color(0xf2e4d3),
      new THREE.Color(0xd99b82),
    ];

    let hPlaced = 0;
    let hAttempts = 0;
    while (hPlaced < preset.villageCount && hAttempts < preset.villageCount * 8) {
      hAttempts += 1;
      // Cluster near Vrindavan town & small countryside villages
      const inTown = hPlaced < preset.villageCount * 0.68;
      const x = inTown ? -220 + rand() * 255 : (rand() - 0.5) * 900;
      const z = inTown ? -620 - rand() * 340 : -150 - rand() * 550;
      const riverDist = Math.abs(x - yamunaCenterX(z));
      if (riverDist < 78) continue;
      if (Math.hypot(x - -78, z - -915) < 88) continue;
      if (Math.hypot(x - -185, z - -770) < 42) continue;
      if (Math.hypot(x - this.landingTerracePos.x, z - this.landingTerracePos.z) < 32) continue;

      const y = groundHeightAt(x, z);
      if (y > 42) continue;

      this._dummy.position.set(x, y - 0.5, z);
      this._dummy.rotation.set(0, Math.floor(rand() * 4) * (Math.PI / 2) + (rand() - 0.5) * 0.15, 0);
      this._dummy.scale.set(0.75 + rand() * 0.9, 0.7 + rand() * 1.15, 0.75 + rand() * 0.9);
      this._dummy.updateMatrix();
      houses.setMatrixAt(hPlaced, this._dummy.matrix);
      houses.setColorAt(hPlaced, houseColors[hPlaced % houseColors.length]);
      hPlaced += 1;
    }

    houses.count = hPlaced;
    houses.instanceMatrix.needsUpdate = true;
    if (houses.instanceColor) houses.instanceColor.needsUpdate = true;
    houses.computeBoundingSphere();
    this.root.add(houses);
  }

  /**
   * 3D Floating Magical Sunlit Sky Motes
   */
  private buildFloatingSkyParticles(count: number) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color(0xffe5a8);
    const c2 = new THREE.Color(0xffb5dc);
    const c3 = new THREE.Color(0xffffff);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 700;
      positions[i * 3 + 1] = 20 + Math.random() * 240;
      positions[i * 3 + 2] = 760 - Math.random() * 1680;
      const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = this.trackGeo(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = this.trackMat(
      new THREE.PointsMaterial({
        size: 1.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );

    this.skyParticles = new THREE.Points(geo, mat);
    this.root.add(this.skyParticles);
  }

  /**
   * Per-frame animation: cloud drift, dynamic day-to-golden-hour sunset sky, water ripples,
   * spinning takeoff portal, bobbing boats, and diya shimmer.
   */
  public update(delta: number, elapsed: number, progress: number, unicornPos: THREE.Vector3) {
    // Smooth Day-to-Golden-Hour Vrindavan Sunset progression
    const sunsetT = THREE.MathUtils.smoothstep(progress, 0.25, 0.92);

    this._colA.setHex(0x3a4e8c).lerp(this._colB.setHex(0x3b234d), sunsetT);
    this.skyMaterial.uniforms.uTopColor.value.copy(this._colA);

    this._colA.setHex(0x9ea8d6).lerp(this._colB.setHex(0xc96d78), sunsetT);
    this.skyMaterial.uniforms.uMidColor.value.copy(this._colA);

    this._colA.setHex(0xffe0cf).lerp(this._colB.setHex(0xffb46b), sunsetT);
    this.skyMaterial.uniforms.uHorizonColor.value.copy(this._colA);
    this.fog.color.copy(this._colA);

    // Sun lowers gently toward the golden horizon as Vrindavan appears
    const sunElev = THREE.MathUtils.lerp(0.36, 0.13, sunsetT);
    this.skyMaterial.uniforms.uSunDir.value.set(0.32, sunElev, -0.92).normalize();

    this.sunLight.color
      .setHex(0xfff1d6)
      .lerp(this._colB.setHex(0xffb468), sunsetT * 0.85);
    this.sunLight.intensity = THREE.MathUtils.lerp(2.45, 2.85, sunsetT);
    this.hemiLight.color
      .setHex(0xd9e8ff)
      .lerp(this._colB.setHex(0xffc9b8), sunsetT);
    this.hemiLight.groundColor
      .setHex(0x7c6858)
      .lerp(this._colB.setHex(0x9a5838), sunsetT);

    // Keep shadow frustum gently centered near the unicorn so shadows stay crisp throughout flight
    this.sunLight.target.position.copy(unicornPos);
    this.sunLight.position.set(
      unicornPos.x + 220,
      unicornPos.y + 180 + sunElev * 160,
      unicornPos.z - 420
    );

    // Gentle Yamuna river flow ripples
    this.waterTexture.offset.y -= delta * 0.045;
    this.waterTexture.offset.x += delta * 0.012;

    // Gentle boat bobbing
    for (const b of this.boats) {
      b.group.position.y = b.baseY + Math.sin(elapsed * 1.4 + b.phase) * 0.18;
      b.group.rotation.z = Math.sin(elapsed * 1.1 + b.phase) * 0.04;
    }

    // Takeoff portal rings rotating
    if (this.portalRings.length >= 2) {
      this.portalRings[0].rotation.z = elapsed * 0.65;
      this.portalRings[1].rotation.z = -elapsed * 1.05;
    }

    // Subtle cloud drift
    if (this.cloudMesh) {
      for (let i = 0; i < this.cloudLobes.length; i++) {
        const c = this.cloudLobes[i];
        const driftX = Math.sin(elapsed * 0.08 * c.driftSpeed + c.phase) * 9;
        this._dummy.position.set(c.x + driftX, c.y, c.z);
        this._dummy.scale.set(c.sx, c.sy, c.sz);
        this._dummy.rotation.set(0, c.phase, 0);
        this._dummy.updateMatrix();
        this.cloudMesh.setMatrixAt(i, this._dummy.matrix);
      }
      this.cloudMesh.instanceMatrix.needsUpdate = true;
    }

    if (this.diyaLight) {
      this.diyaLight.intensity = 38 + Math.sin(elapsed * 7.5) * 6;
    }

    if (this.skyParticles) {
      this.skyParticles.rotation.y = elapsed * 0.004;
    }
  }

  public dispose() {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.geometries = [];
    this.materials = [];
    this.textures = [];
  }
}

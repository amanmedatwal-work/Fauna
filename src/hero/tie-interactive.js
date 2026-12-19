import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Ultra-Photorealistic 4K 3D Forest Hero
 * - Composites all 4 real 4K-processed beaded neckties (with Sobel tangent-space Normal,
 *   Roughness, Metalness, and Cavity AO maps) suspended from a macro 3-strand hemp rope
 *   into a layered 4K DSLR forest clearing + clear sky photograph.
 * - Lit via PMREM Image-Based Lighting sampled directly from the forest/sky environment,
 *   weighted Verlet cloth physics for natural slow breeze inertia, real macro-photographed
 *   Blue Morpho & Monarch butterflies with burst-glide flight, natural sunlit micro-insects,
 *   and subtle MSAA + film-grain post-processing.
 */

const PHYSICS_CONFIG = {
  cols: 7,
  rows: 22,
  visCols: 20,
  visRows: 58,
  gravity: -1360,
  damping: 0.987,
  windStrength: 17,
  constraintIters: 8,
  cursorRadius: 84,
  cursorPush: 165,
};

const TIE_SPECS = [
  {
    id: 'cobalt',
    label: 'Cobalt & Sequin Tie',
    albedo: '/images/hero-tie-4k-albedo.webp',
    normal: '/images/hero-tie-4k-normal.webp',
    roughness: '/images/hero-tie-4k-roughness.webp',
    metalness: '/images/hero-tie-4k-metalness.webp',
    ao: '/images/hero-tie-4k-ao.webp',
    knotU_Y: 0.105,
    backTint: 0x111a24,
    sheenTint: 0x4fc3ff,
    xOffset: -112,
    phase: 0.0,
    massScale: 1.0,
  },
  {
    id: 'noir-tribal',
    label: 'Noir & Ochre Eye Tie',
    albedo: '/images/hero-tie-2-4k-albedo.webp',
    normal: '/images/hero-tie-2-4k-normal.webp',
    roughness: '/images/hero-tie-2-4k-roughness.webp',
    metalness: '/images/hero-tie-2-4k-metalness.webp',
    ao: '/images/hero-tie-2-4k-ao.webp',
    knotU_Y: 0.085,
    backTint: 0x141214,
    sheenTint: 0xe69f5c,
    xOffset: -37,
    phase: 0.85,
    massScale: 1.06,
  },
  {
    id: 'champagne-crimson',
    label: 'Champagne & Crimson Tie',
    albedo: '/images/hero-tie-3-4k-albedo.webp',
    normal: '/images/hero-tie-3-4k-normal.webp',
    roughness: '/images/hero-tie-3-4k-roughness.webp',
    metalness: '/images/hero-tie-3-4k-metalness.webp',
    ao: '/images/hero-tie-3-4k-ao.webp',
    knotU_Y: 0.08,
    backTint: 0x221914,
    sheenTint: 0xf7d2a1,
    xOffset: 37,
    phase: 1.65,
    massScale: 1.03,
  },
  {
    id: 'emerald-navy',
    label: 'Navy & Emerald Beaded Tie',
    albedo: '/images/hero-tie-4-4k-albedo.webp',
    normal: '/images/hero-tie-4-4k-normal.webp',
    roughness: '/images/hero-tie-4-4k-roughness.webp',
    metalness: '/images/hero-tie-4-4k-metalness.webp',
    ao: '/images/hero-tie-4-4k-ao.webp',
    knotU_Y: 0.085,
    backTint: 0x101822,
    sheenTint: 0x73d89c,
    xOffset: 112,
    phase: 2.45,
    massScale: 0.98,
  },
];

function loadTextureAsync(loader, url, { srgb = false, anisotropy = 16, repeat = null } = {}) {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.anisotropy = anisotropy;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        if (repeat) {
          tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(repeat[0], repeat[1]);
        }
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      reject
    );
  });
}

function createMicroSpeckTexture() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255, 252, 238, 1)');
  g.addColorStop(0.42, 'rgba(245, 236, 200, 0.65)');
  g.addColorStop(1, 'rgba(245, 236, 200, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// LAYERED 4K PHOTOREALISTIC FOREST & CLEAR SKY BACKDROP
// ============================================================================

function buildPhotorealisticForestBackdrop(scene, forestSkyTex, forestFgTex) {
  const disposables = [];

  // 1. Far clear sky + full 4K forest photograph
  const skyGeo = new THREE.PlaneGeometry(1, 1);
  const skyMat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uMap: { value: forestSkyTex },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uMap;
      uniform float uTime;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        // Subtle sunlit atmospheric warmth & natural clear-sky shimmer
        float sunGlow = exp(-length((vUv - vec2(0.72, 0.85)) * vec2(1.4, 2.0)) * 2.2);
        vec3 col = tex.rgb + vec3(0.035, 0.03, 0.015) * sunGlow * (0.85 + 0.15 * sin(uTime * 0.45));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyPlane = new THREE.Mesh(skyGeo, skyMat);
  skyPlane.position.set(0, 0, -900);
  scene.add(skyPlane);
  disposables.push(skyGeo, skyMat);

  // 2. Midground Forest Canopy Cutout (true 3D optical parallax + ultra-subtle real-leaf breeze)
  const fgGeo = new THREE.PlaneGeometry(1, 1, 32, 24);
  const fgMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: {
      uMap: { value: forestFgTex },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 p = position;
        // Subtle organic leaf-canopy breathing in upper foliage ONLY (trunks & floor stay locked)
        float foliageZone = smoothstep(0.35, 0.92, uv.y) * (smoothstep(0.15, 0.55, uv.x) * 0.7 + 0.3);
        float microSway = sin(uTime * 0.85 + uv.x * 9.0 + uv.y * 6.0) * 0.0028
                        + cos(uTime * 0.42 + uv.x * 4.5) * 0.0018;
        p.x += microSway * foliageZone;
        p.y += cos(uTime * 0.7 + uv.y * 7.0) * 0.0012 * foliageZone;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uMap;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.08) discard;
        gl_FragColor = tex;
      }
    `,
  });
  const fgPlane = new THREE.Mesh(fgGeo, fgMat);
  fgPlane.position.set(0, 0, -440);
  scene.add(fgPlane);
  disposables.push(fgGeo, fgMat);

  const imgAspect = 16 / 9;

  return {
    fitToCamera(camera) {
      const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
      const mobile = camera.aspect < 0.9;

      const fitLayer = (mesh, overscan) => {
        const dist = camera.position.z - mesh.position.z;
        const visH = 2 * tanHalf * dist;
        const visW = visH * camera.aspect;
        let w, h;
        if (visW / visH > imgAspect) {
          w = visW * overscan;
          h = w / imgAspect;
        } else {
          h = visH * overscan;
          w = h * imgAspect;
        }
        mesh.scale.set(w, h, 1);
        // Shift slightly left on narrow portrait screens so the sunlit sky clearing aligns behind the ties
        mesh.position.x = mobile ? -w * 0.14 : 0;
      };

      fitLayer(skyPlane, 1.12);
      fitLayer(fgPlane, 1.16);
    },
    updateParallax(timeSec, pointerNDC) {
      skyMat.uniforms.uTime.value = timeSec;
      fgMat.uniforms.uTime.value = timeSec;
      // Subtle optical parallax between sky plane and midground trees (never excessive)
      const px = THREE.MathUtils.clamp(pointerNDC.x, -1, 1);
      const py = THREE.MathUtils.clamp(pointerNDC.y, -1, 1);
      const targetFgY = -py * 4.5 + Math.sin(timeSec * 0.25) * 1.2;
      const targetSkyY = -py * 1.5;
      fgPlane.position.y += (targetFgY - fgPlane.position.y) * 0.05;
      skyPlane.position.y += (targetSkyY - skyPlane.position.y) * 0.05;
      if (Math.abs(px) < 2) {
        const baseOffset = fgPlane.scale.x > 0 && window.innerWidth <= 900 ? -fgPlane.scale.x * 0.14 : 0;
        fgPlane.position.x += (baseOffset - px * 7.5 - fgPlane.position.x) * 0.05;
      }
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

// ============================================================================
// REAL MACRO-PHOTOGRAPHED BUTTERFLIES + NATURAL SUNLIT FOREST INSECTS
// ============================================================================

function buildPhotorealButterfliesAndInsects(scene, morphoWingTex, monarchWingTex) {
  const group = new THREE.Group();
  const disposables = [];

  // Curved flexible wing geometry (hinge at x=0, span along +x)
  const createWingGeo = (mirrorSign) => {
    const geo = new THREE.PlaneGeometry(1, 1.48, 5, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + 0.5; // 0 at thorax -> 1 at outer wingtip
      const y = pos.getY(i);
      // Slight natural wing arch
      const camber = Math.sin(x * Math.PI) * 0.06;
      pos.setXYZ(i, x * mirrorSign, y, camber);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const rightWingGeo = createWingGeo(1);
  const leftWingGeo = createWingGeo(-1);
  // Flip UV horizontally on left wing so macro pattern mirrors naturally
  const lUv = leftWingGeo.attributes.uv;
  for (let i = 0; i < lUv.count; i++) {
    lUv.setX(i, 1.0 - lUv.getX(i));
  }
  lUv.needsUpdate = true;

  const bodyGeo = new THREE.CapsuleGeometry(0.038, 0.36, 4, 8);
  bodyGeo.rotateX(Math.PI / 2);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x141210, roughness: 0.72 });
  disposables.push(rightWingGeo, leftWingGeo, bodyGeo, bodyMat);

  const makeWingMat = (tex, sheenCol, metalness) =>
    new THREE.MeshPhysicalMaterial({
      map: tex,
      alphaTest: 0.3,
      side: THREE.DoubleSide,
      roughness: 0.46,
      metalness,
      sheen: 0.45,
      sheenColor: new THREE.Color(sheenCol),
      emissiveMap: tex,
      emissive: new THREE.Color(0xfff0d4),
      emissiveIntensity: 0.14, // natural sunlit wing translucency
    });

  const morphoMat = makeWingMat(morphoWingTex, 0x5cc9ff, 0.22);
  const monarchMat = makeWingMat(monarchWingTex, 0xffaa44, 0.04);
  disposables.push(morphoMat, monarchMat);

  // Realistic real-world scale: 7 butterflies across the clearing (~30-42 units wingspan vs ~50-unit tie width)
  const butterflies = [];
  const count = 7;

  for (let i = 0; i < count; i++) {
    const isMorpho = i % 2 === 0;
    const mat = isMorpho ? morphoMat : monarchMat;
    const bf = new THREE.Group();

    const scale = 14 + Math.random() * 6; // full wingspan ~28..40 units (realistic ~8-11cm next to ties)
    bf.scale.setScalar(scale);

    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    bf.add(body);

    const leftWing = new THREE.Mesh(leftWingGeo, mat);
    leftWing.rotation.x = -Math.PI / 2;
    leftWing.castShadow = true;
    const leftPivot = new THREE.Group();
    leftPivot.add(leftWing);
    bf.add(leftPivot);

    const rightWing = new THREE.Mesh(rightWingGeo, mat);
    rightWing.rotation.x = -Math.PI / 2;
    rightWing.castShadow = true;
    const rightPivot = new THREE.Group();
    rightPivot.add(rightWing);
    bf.add(rightPivot);

    // Spread butterflies gracefully across the clearing, sky, and foreground from t=0
    const zoneOffsets = [-175, -90, -15, 78, 160, 210, -135];
    const startPos = new THREE.Vector3(
      (zoneOffsets[i % zoneOffsets.length]) + (Math.random() - 0.5) * 35,
      -55 + Math.random() * 165,
      i % 2 === 0 ? 28 + Math.random() * 24 : -75 + Math.random() * 45
    );

    butterflies.push({
      root: bf,
      leftPivot,
      rightPivot,
      pos: startPos.clone(),
      vel: new THREE.Vector3((Math.random() - 0.5) * 22, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 14),
      target: startPos.clone(),
      retargetTimer: Math.random() * 2.5,
      flapPhase: Math.random() * Math.PI * 2,
      flapRate: 13.5 + Math.random() * 4.5,
      glideTimer: Math.random() * 3.0,
      isGliding: false,
    });

    group.add(bf);
  }

  // Natural Daylight Forest Micro-Insects (tiny warm-sunlit specks, NO glowing neon firefly orbs!)
  const insectCount = 90;
  const insectPos = new Float32Array(insectCount * 3);
  const insectCol = new Float32Array(insectCount * 3);
  const insectSeeds = new Float32Array(insectCount * 4);

  for (let i = 0; i < insectCount; i++) {
    insectPos[i * 3] = 65 + (Math.random() - 0.5) * 340;
    insectPos[i * 3 + 1] = -110 + Math.random() * 240;
    insectPos[i * 3 + 2] = -140 + Math.random() * 170;

    const sunLit = Math.random();
    if (sunLit < 0.7) {
      // Backlit warm ivory / sunlit pollen-midge
      insectCol[i * 3] = 0.96;
      insectCol[i * 3 + 1] = 0.93;
      insectCol[i * 3 + 2] = 0.82;
    } else {
      // Subtle amber sunlit forest gnat
      insectCol[i * 3] = 0.88;
      insectCol[i * 3 + 1] = 0.82;
      insectCol[i * 3 + 2] = 0.62;
    }

    insectSeeds[i * 4] = Math.random() * Math.PI * 2;
    insectSeeds[i * 4 + 1] = 1.4 + Math.random() * 2.2;
    insectSeeds[i * 4 + 2] = 0.4 + Math.random() * 0.8;
    insectSeeds[i * 4 + 3] = Math.random() * Math.PI * 2;
  }

  const insectGeo = new THREE.BufferGeometry();
  insectGeo.setAttribute('position', new THREE.BufferAttribute(insectPos, 3));
  insectGeo.setAttribute('color', new THREE.BufferAttribute(insectCol, 3));
  const speckTex = createMicroSpeckTexture();
  const insectMat = new THREE.PointsMaterial({
    size: 2.2,
    map: speckTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  group.add(new THREE.Points(insectGeo, insectMat));
  disposables.push(insectGeo, speckTex, insectMat);

  scene.add(group);

  const steer = new THREE.Vector3();
  const lookAhead = new THREE.Vector3();

  return {
    update(dt, timeSec, anchor) {
      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];

        // Organic burst-glide cadence (3-5 rapid flaps, then natural short open-wing glide)
        b.glideTimer -= dt;
        if (b.glideTimer <= 0) {
          b.isGliding = !b.isGliding;
          b.glideTimer = b.isGliding ? 0.35 + Math.random() * 0.55 : 0.7 + Math.random() * 1.1;
        }

        // Retarget organically inside the sunlit clearing
        b.retargetTimer -= dt;
        if (b.retargetTimer <= 0 || b.pos.distanceTo(b.target) < 22) {
          b.retargetTimer = 2.0 + Math.random() * 3.2;
          b.target.set(
            anchor.x + (Math.random() - 0.48) * 320,
            -95 + Math.random() * 205,
            -160 + Math.random() * 195
          );
          // Avoid flying straight through the tie curtain
          if (Math.abs(b.target.x - anchor.x) < 135 && Math.abs(b.target.z) < 24) {
            b.target.z += b.target.z >= 0 ? 36 : -36;
          }
        }

        steer.copy(b.target).sub(b.pos).normalize().multiplyScalar(28);
        // Subtle erratic lateral flutter like real butterflies
        steer.x += Math.sin(timeSec * 4.3 + b.flapPhase) * 8.5;
        steer.y += (b.isGliding ? -4.5 : 5.5) + Math.cos(timeSec * 6.2 + b.flapPhase) * 6.0;
        steer.z += Math.cos(timeSec * 3.7 + b.flapPhase) * 7.5;

        b.vel.lerp(steer, Math.min(1, dt * 1.85));
        b.pos.addScaledVector(b.vel, dt);

        // Soft collision deflection around tie curtain
        const dx = b.pos.x - anchor.x;
        if (Math.abs(dx) < 138 && Math.abs(b.pos.z) < 22 && b.pos.y < anchor.y + 120 && b.pos.y > anchor.y - 135) {
          b.pos.z += (b.pos.z >= 0 ? 1 : -1) * dt * 55;
        }

        b.root.position.copy(b.pos);
        if (b.vel.lengthSq() > 0.2) {
          lookAhead.copy(b.pos).add(b.vel);
          b.root.lookAt(lookAhead);
        }

        if (!b.isGliding) {
          b.flapPhase += dt * b.flapRate;
        }
        const wingAngle = b.isGliding
          ? 0.26 + Math.sin(timeSec * 2.0 + b.flapPhase) * 0.04
          : Math.sin(b.flapPhase) * 1.08 + 0.14;

        b.leftPivot.rotation.z = -wingAngle;
        b.rightPivot.rotation.z = wingAngle;
      }

      // Update tiny darting sunlit forest midges/insects
      const arr = insectGeo.attributes.position.array;
      for (let i = 0; i < insectCount; i++) {
        const ph = insectSeeds[i * 4];
        const spd = insectSeeds[i * 4 + 1];
        const amp = insectSeeds[i * 4 + 2];
        const ph2 = insectSeeds[i * 4 + 3];

        // Organic jittery hover-fly micro-darts
        arr[i * 3] += Math.sin(timeSec * spd * 3.1 + ph) * amp * 0.45 + Math.cos(timeSec * 0.35 + ph2) * 0.06;
        arr[i * 3 + 1] += Math.cos(timeSec * spd * 3.8 + ph2) * amp * 0.38;
        arr[i * 3 + 2] += Math.sin(timeSec * spd * 2.5 + ph * 1.5) * amp * 0.3;

        if (arr[i * 3] > anchor.x + 220) arr[i * 3] = anchor.x - 220;
        if (arr[i * 3] < anchor.x - 220) arr[i * 3] = anchor.x + 220;
      }
      insectGeo.attributes.position.needsUpdate = true;
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

// ============================================================================
// SINGLE VOLUMETRIC 4K TIE WITH NATURAL PHOTOGRAPHED COLLAR WRAP & HEAVY PHYSICS
// ============================================================================

function createSingleTieInstance(rootGroup, spec, textures, ropeCurve, tieHeight) {
  const { albedoTex, normalTex, roughTex, metalTex, aoTex } = textures;
  const aspectRatio = albedoTex.image ? albedoTex.image.width / albedoTex.image.height : 0.18;
  const tieWidth = tieHeight * aspectRatio;

  const uCurve = THREE.MathUtils.clamp((spec.xOffset + 680) / 1360, 0.05, 0.95);
  const ropePoint = ropeCurve.getPointAt(uCurve);

  const centerY = ropePoint.y - tieHeight * (0.5 - spec.knotU_Y);
  const baseZ = ropePoint.z + 2.15;

  const disposables = [];

  // Subtle satin collar wrap behind the rope using the tie's OWN real photographed knot texture!
  // (No plastic torus primitive!)
  const wrapGeo = new THREE.CylinderGeometry(2.85, 2.85, 8.5, 16, 1, false, Math.PI * 0.35, Math.PI * 1.3);
  wrapGeo.rotateZ(Math.PI / 2);
  // Map UVs of wrapGeo cleanly into the knot center of spec.albedoTex
  const wUv = wrapGeo.attributes.uv;
  for (let i = 0; i < wUv.count; i++) {
    wUv.setXY(i, 0.38 + wUv.getX(i) * 0.24, 1.0 - spec.knotU_Y - 0.02 + (wUv.getY(i) - 0.5) * 0.05);
  }
  wUv.needsUpdate = true;

  const wrapMat = new THREE.MeshPhysicalMaterial({
    map: albedoTex,
    normalMap: normalTex,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.36,
    metalness: 0.04,
    sheen: 0.55,
    sheenColor: new THREE.Color(spec.sheenTint),
    side: THREE.DoubleSide,
  });
  const collarWrap = new THREE.Mesh(wrapGeo, wrapMat);
  collarWrap.position.set(ropePoint.x, ropePoint.y, ropePoint.z);
  collarWrap.castShadow = true;
  collarWrap.receiveShadow = true;
  rootGroup.add(collarWrap);
  disposables.push(wrapGeo, wrapMat);

  // Heavy Garment Verlet Physics Grid
  const { cols, rows, visCols, visRows } = PHYSICS_CONFIG;
  const nodeCount = cols * rows;
  const pos = new Float32Array(nodeCount * 3);
  const prev = new Float32Array(nodeCount * 3);
  const rest = new Float32Array(nodeCount * 3);
  const pinned = new Uint8Array(nodeCount);
  const idxOf = (c, r) => r * cols + c;

  for (let r = 0; r < rows; r++) {
    const v = r / (rows - 1);
    const y = centerY + (0.5 - v) * tieHeight;
    for (let c = 0; c < cols; c++) {
      const u = c / (cols - 1);
      const x = ropePoint.x + (u - 0.5) * tieWidth;
      // Curve top collar straps smoothly OVER & BEHIND the rope so straps loop around the back of the rope cleanly
      let collarCurve = 0.0;
      if (v < spec.knotU_Y) {
        const tCollar = (spec.knotU_Y - v) / Math.max(0.01, spec.knotU_Y); // 0 at knot -> 1 at top edge
        collarCurve = -tCollar * tCollar * 6.8; // curves cleanly behind rope (-z)
      }
      const archZ = baseZ + Math.cos((u - 0.5) * Math.PI) * 1.9 + collarCurve;
      const i = idxOf(c, r) * 3;
      pos[i] = prev[i] = rest[i] = x;
      pos[i + 1] = prev[i + 1] = rest[i + 1] = y;
      pos[i + 2] = prev[i + 2] = rest[i + 2] = archZ;

      const knotRow = Math.round(spec.knotU_Y * (rows - 1));
      const isKnotBand = r === knotRow || r === knotRow + 1;
      const isCenterCols = c >= 2 && c <= cols - 3;
      if (isKnotBand && isCenterCols) {
        pinned[idxOf(c, r)] = 1;
      } else if (r <= knotRow && (c === 0 || c === cols - 1 || r === 0)) {
        pinned[idxOf(c, r)] = 2; // collar wings rest cleanly draped over rope
      }
    }
  }

  const constraints = [];
  const addConstraint = (a, b, stiffness) => {
    const dx = rest[a * 3] - rest[b * 3];
    const dy = rest[a * 3 + 1] - rest[b * 3 + 1];
    const dz = rest[a * 3 + 2] - rest[b * 3 + 2];
    constraints.push({ a, b, len: Math.hypot(dx, dy, dz), stiffness });
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = idxOf(c, r);
      if (c + 1 < cols) addConstraint(a, idxOf(c + 1, r), 0.98);
      if (r + 1 < rows) addConstraint(a, idxOf(c, r + 1), 1.0);
      if (c + 1 < cols && r + 1 < rows) addConstraint(a, idxOf(c + 1, r + 1), 0.85);
      if (c - 1 >= 0 && r + 1 < rows) addConstraint(a, idxOf(c - 1, r + 1), 0.85);
      if (r + 2 < rows) addConstraint(a, idxOf(c, r + 2), 0.72);
      if (r + 3 < rows) addConstraint(a, idxOf(c, r + 3), 0.52); // weighted beaded garment stiffness
      if (c + 2 < cols) addConstraint(a, idxOf(c + 2, r), 0.74);
    }
  }

  const buildLayer = (zOffset, material) => {
    const geo = new THREE.PlaneGeometry(tieWidth, tieHeight, visCols - 1, visRows - 1);
    // Copy uv -> uv1 so Three.js aoMap binds properly
    geo.setAttribute('uv1', geo.attributes.uv);
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    rootGroup.add(mesh);
    disposables.push(geo);
    return { geo, zOffset };
  };

  const frontMat = new THREE.MeshPhysicalMaterial({
    map: albedoTex,
    alphaTest: 0.58,
    normalMap: normalTex,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: roughTex,
    roughness: 0.88,
    metalnessMap: metalTex,
    metalness: 0.92,
    aoMap: aoTex,
    aoMapIntensity: 0.65,
    envMapIntensity: 1.22,
    clearcoat: 0.36,
    clearcoatRoughness: 0.28,
    sheen: 0.4,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(spec.sheenTint),
    side: THREE.FrontSide,
  });

  const backMat = new THREE.MeshPhysicalMaterial({
    map: albedoTex,
    color: new THREE.Color(spec.backTint),
    alphaTest: 0.58,
    normalMap: normalTex,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.46,
    metalness: 0.08,
    envMapIntensity: 0.8,
    sheen: 0.55,
    sheenColor: new THREE.Color(spec.sheenTint),
    side: THREE.BackSide,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    map: albedoTex,
    color: new THREE.Color(0x1f242b),
    alphaTest: 0.6,
    roughness: 0.68,
    metalness: 0.18,
    side: THREE.DoubleSide,
  });

  disposables.push(frontMat, backMat, coreMat);

  const layers = [
    buildLayer(1.6, frontMat),
    buildLayer(0.0, coreMat),
    buildLayer(-1.6, backMat),
  ];

  const pSample = new THREE.Vector3();
  const sampleGrid = (u, v, out) => {
    const gx = Math.min(cols - 1.0001, Math.max(0, u * (cols - 1)));
    const gy = Math.min(rows - 1.0001, Math.max(0, v * (rows - 1)));
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const tx = gx - x0;
    const ty = gy - y0;

    const i00 = idxOf(x0, y0) * 3;
    const i10 = idxOf(x0 + 1, y0) * 3;
    const i01 = idxOf(x0, y0 + 1) * 3;
    const i11 = idxOf(x0 + 1, y0 + 1) * 3;

    const w00 = (1 - tx) * (1 - ty);
    const w10 = tx * (1 - ty);
    const w01 = (1 - tx) * ty;
    const w11 = tx * ty;

    out.set(
      pos[i00] * w00 + pos[i10] * w10 + pos[i01] * w01 + pos[i11] * w11,
      pos[i00 + 1] * w00 + pos[i10 + 1] * w10 + pos[i01 + 1] * w01 + pos[i11 + 1] * w11,
      pos[i00 + 2] * w00 + pos[i10 + 2] * w10 + pos[i01 + 2] * w01 + pos[i11 + 2] * w11
    );
  };

  const syncVisualMeshes = () => {
    const frontGeo = layers[0].geo;
    const frontPosAttr = frontGeo.attributes.position;

    for (let r = 0; r < visRows; r++) {
      const v = r / (visRows - 1);
      for (let c = 0; c < visCols; c++) {
        const u = c / (visCols - 1);
        sampleGrid(u, v, pSample);
        const vertIdx = r * visCols + c;
        const spineBulge = Math.sin(u * Math.PI) * 1.1;
        frontPosAttr.setXYZ(vertIdx, pSample.x, pSample.y, pSample.z + layers[0].zOffset + spineBulge);
      }
    }
    frontPosAttr.needsUpdate = true;
    frontGeo.computeVertexNormals();

    const normAttr = frontGeo.attributes.normal;
    for (let l = 1; l < layers.length; l++) {
      const { geo, zOffset } = layers[l];
      const pAttr = geo.attributes.position;
      const nAttr = geo.attributes.normal;
      const delta = zOffset - layers[0].zOffset;

      for (let i = 0; i < frontPosAttr.count; i++) {
        const nx = normAttr.getX(i);
        const ny = normAttr.getY(i);
        const nz = normAttr.getZ(i);
        pAttr.setXYZ(
          i,
          frontPosAttr.getX(i) + nx * delta,
          frontPosAttr.getY(i) + ny * delta,
          frontPosAttr.getZ(i) + nz * delta
        );
        nAttr.setXYZ(i, nx, ny, nz);
      }
      pAttr.needsUpdate = true;
      nAttr.needsUpdate = true;
    }
  };

  syncVisualMeshes();

  const stepPhysics = (dt, timeSec, localGust, pointerLocal, pointerVel, pointerActive, gustBurst) => {
    const dt2 = dt * dt;
    const ph = spec.phase;

    // Tiny natural rope micro-sag tension shift (nearly imperceptible, just enough to feel real)
    const ropeSwayX = Math.sin(timeSec * 0.42 + ph * 0.35) * 0.25;
    const ropeSwayY = Math.sin(timeSec * 0.84 + ph * 0.4) * 0.14;
    const ropeSwayZ = Math.cos(timeSec * 0.37 + ph * 0.3) * 0.32;
    collarWrap.position.set(ropePoint.x + ropeSwayX, ropePoint.y + ropeSwayY, ropePoint.z + ropeSwayZ);

    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      for (let c = 0; c < cols; c++) {
        const idx = idxOf(c, r);
        const i = idx * 3;

        if (pinned[idx] === 1) {
          pos[i] = prev[i] = rest[i] + ropeSwayX;
          pos[i + 1] = prev[i + 1] = rest[i + 1] + ropeSwayY;
          pos[i + 2] = prev[i + 2] = rest[i + 2] + ropeSwayZ;
          continue;
        }

        const px = pos[i];
        const py = pos[i + 1];
        const pz = pos[i + 2];

        const vx = (px - prev[i]) * PHYSICS_CONFIG.damping;
        const vy = (py - prev[i + 1]) * PHYSICS_CONFIG.damping;
        const vz = (pz - prev[i + 2]) * PHYSICS_CONFIG.damping;

        prev[i] = px;
        prev[i + 1] = py;
        prev[i + 2] = pz;

        // Slow, natural organic air movement (non-periodic multi-frequency breeze, NOT rhythmic CGI wobble)
        const slowEddy = Math.sin(v * 2.1 - timeSec * 1.15 + ph + c * 0.22);
        const depthEddy = Math.cos(v * 1.7 - timeSec * 0.85 - ph * 0.6 - c * 0.35);
        const windAmp = (PHYSICS_CONFIG.windStrength / spec.massScale) * (0.18 + 0.82 * v);

        let ax = (localGust * 0.92 + slowEddy * 0.28) * windAmp;
        let ay = PHYSICS_CONFIG.gravity * spec.massScale;
        let az = (depthEddy * 0.55 + Math.sin(timeSec * 0.48 + ph + c * 0.45) * 0.35) * windAmp;

        if (pinned[idx] === 2) {
          ax += (rest[i] + ropeSwayX - px) * 54;
          ay += (rest[i + 1] + ropeSwayY - py) * 54;
          az += (rest[i + 2] + ropeSwayZ - pz) * 54;
        }

        if (pointerActive || gustBurst > 0.01) {
          const dx = px - pointerLocal.x;
          const dy = py - pointerLocal.y;
          const dist = Math.hypot(dx, dy);
          if (dist < PHYSICS_CONFIG.cursorRadius) {
            const inf = 1 - dist / PHYSICS_CONFIG.cursorRadius;
            const push = inf * inf * (PHYSICS_CONFIG.cursorPush + gustBurst * 460);
            ax += pointerVel.x * 11 * inf + (dx / Math.max(1, dist)) * push * 0.3;
            ay += pointerVel.y * 8 * inf;
            az += -push * 0.85;
          }
        }

        pos[i] = px + vx + ax * dt2;
        pos[i + 1] = py + vy + ay * dt2;
        pos[i + 2] = pz + vz + az * dt2;
      }
    }

    for (let iter = 0; iter < PHYSICS_CONFIG.constraintIters; iter++) {
      for (let k = 0; k < constraints.length; k++) {
        const ct = constraints[k];
        const ia = ct.a * 3;
        const ib = ct.b * 3;

        const dx = pos[ib] - pos[ia];
        const dy = pos[ib + 1] - pos[ia + 1];
        const dz = pos[ib + 2] - pos[ia + 2];
        const d = Math.hypot(dx, dy, dz);
        if (d < 0.0001) continue;

        const diff = ((d - ct.len) / d) * ct.stiffness;
        const pinA = pinned[ct.a] === 1;
        const pinB = pinned[ct.b] === 1;

        if (pinA && pinB) continue;
        if (pinA) {
          pos[ib] -= dx * diff;
          pos[ib + 1] -= dy * diff;
          pos[ib + 2] -= dz * diff;
        } else if (pinB) {
          pos[ia] += dx * diff;
          pos[ia + 1] += dy * diff;
          pos[ia + 2] += dz * diff;
        } else {
          const half = diff * 0.5;
          pos[ia] += dx * half;
          pos[ia + 1] += dy * half;
          pos[ia + 2] += dz * half;
          pos[ib] -= dx * half;
          pos[ib + 1] -= dy * half;
          pos[ib + 2] -= dz * half;
        }
      }
    }

    syncVisualMeshes();
  };

  return {
    stepPhysics,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

// ============================================================================
// ALL 4 HANGING TIES + PHOTOREALISTIC HEMP ROPE
// ============================================================================

function buildAllHangingTiesAndRope(scene, loadedTieTextures, ropeAlbedoTex, ropeNormalTex) {
  const tieHeight = 250;
  const totalSpanWidth = 288;
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const disposables = [];

  const ropeMat = new THREE.MeshStandardMaterial({
    map: ropeAlbedoTex,
    normalMap: ropeNormalTex,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.65,
  });
  disposables.push(ropeMat);

  const ropeYBase = 104;
  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-680, ropeYBase + 46, -18),
    new THREE.Vector3(-290, ropeYBase + 13, -8),
    new THREE.Vector3(0, ropeYBase - 2, -2.5),
    new THREE.Vector3(290, ropeYBase + 12, -8),
    new THREE.Vector3(680, ropeYBase + 42, -18),
  ]);
  const ropeGeo = new THREE.TubeGeometry(ropeCurve, 84, 2.35, 12, false);
  const ropeMesh = new THREE.Mesh(ropeGeo, ropeMat);
  ropeMesh.castShadow = true;
  ropeMesh.receiveShadow = true;
  rootGroup.add(ropeMesh);
  disposables.push(ropeGeo);

  const tieInstances = TIE_SPECS.map((spec, idx) =>
    createSingleTieInstance(rootGroup, spec, loadedTieTextures[idx], ropeCurve, tieHeight)
  );

  let currentWindSpeed = 0;

  return {
    rootGroup,
    tieHeight,
    totalSpanWidth,
    stepPhysics(dt, timeSec, pointerLocal, pointerVel, pointerActive, gustBurst) {
      // Gentle breathing forest breeze (slow irregular swells)
      const breeze =
        Math.sin(timeSec * 0.27) * 0.45 +
        Math.sin(timeSec * 0.61 + 1.4) * 0.28 +
        Math.cos(timeSec * 0.13) * 0.35 +
        0.38;
      currentWindSpeed = Math.abs(breeze) * PHYSICS_CONFIG.windStrength;

      for (let i = 0; i < tieInstances.length; i++) {
        const localGust = breeze + Math.sin(timeSec * 0.72 - i * 0.85) * 0.16;
        tieInstances[i].stepPhysics(dt, timeSec, localGust, pointerLocal, pointerVel, pointerActive, gustBurst);
      }
    },
    getWindSpeed: () => currentWindSpeed,
    dispose() {
      tieInstances.forEach((t) => t.dispose());
      disposables.forEach((d) => d.dispose());
    },
  };
}

// ============================================================================
// PHOTOGRAPHIC FILM GRAIN + OPTICAL VIGNETTE SHADER PASS
// ============================================================================

const PhotographicFinishShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 0.013 },
    uVignette: { value: 0.16 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uVignette;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;

      // Subtle natural optical lens vignette
      vec2 centered = vUv - 0.5;
      float vig = 1.0 - dot(centered, centered) * uVignette;
      col *= clamp(vig, 0.75, 1.0);

      // Unified micro sensor grain so 3D elements match the 4K DSLR plate texture
      float n = hash12(vUv * 1920.0 + fract(uTime * 17.3) * 100.0) - 0.5;
      col += n * uGrain;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), tex.a);
    }
  `,
};

// ============================================================================
// MAIN HERO MOUNT ENTRY
// ============================================================================

export async function mountInteractiveTieHero({ container, loaderEl, fallbackEl, onReady }) {
  if (!container) return () => { };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const testCanvas = document.createElement('canvas');
  const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
  if (!gl) {
    loaderEl?.classList.add('is-hidden');
    if (fallbackEl) fallbackEl.hidden = false;
    onReady?.();
    return () => { };
  }

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth >= 2560 ? 2.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(container.clientWidth, container.clientHeight);
  // NeutralToneMapping preserves exact photo hues while keeping smooth PBR specular rolloff
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  const texLoader = new THREE.TextureLoader();

  let forestSkyTex, forestFgTex, iblSourceTex, ropeAlbedoTex, ropeNormalTex, morphoWingTex, monarchWingTex, loadedTieTextures;
  try {
    [
      forestSkyTex,
      forestFgTex,
      iblSourceTex,
      ropeAlbedoTex,
      ropeNormalTex,
      morphoWingTex,
      monarchWingTex,
      loadedTieTextures,
    ] = await Promise.all([
      loadTextureAsync(texLoader, '/images/forest-sky-4k.webp', { srgb: true, anisotropy: maxAniso }),
      loadTextureAsync(texLoader, '/images/forest-foreground-layer.webp', { srgb: true, anisotropy: maxAniso }),
      loadTextureAsync(texLoader, '/images/forest-ibl.webp', { srgb: true, anisotropy: 1 }),
      loadTextureAsync(texLoader, '/images/rope-hemp-albedo.webp', { srgb: true, anisotropy: maxAniso, repeat: [20, 1] }),
      loadTextureAsync(texLoader, '/images/rope-hemp-normal.webp', { srgb: false, anisotropy: maxAniso, repeat: [20, 1] }),
      loadTextureAsync(texLoader, '/images/butterfly-morpho-wing.webp', { srgb: true, anisotropy: maxAniso }),
      loadTextureAsync(texLoader, '/images/butterfly-monarch-wing.webp', { srgb: true, anisotropy: maxAniso }),
      Promise.all(
        TIE_SPECS.map(async (spec) => {
          const [albedoTex, normalTex, roughTex, metalTex, aoTex] = await Promise.all([
            loadTextureAsync(texLoader, spec.albedo, { srgb: true, anisotropy: maxAniso }),
            loadTextureAsync(texLoader, spec.normal, { srgb: false, anisotropy: maxAniso }),
            loadTextureAsync(texLoader, spec.roughness, { srgb: false, anisotropy: maxAniso }),
            loadTextureAsync(texLoader, spec.metalness, { srgb: false, anisotropy: maxAniso }),
            loadTextureAsync(texLoader, spec.ao, { srgb: false, anisotropy: maxAniso }),
          ]);
          return { albedoTex, normalTex, roughTex, metalTex, aoTex };
        })
      ),
    ]);
  } catch {
    renderer.dispose();
    renderer.domElement.remove();
    loaderEl?.classList.add('is-hidden');
    if (fallbackEl) fallbackEl.hidden = false;
    onReady?.();
    return () => { };
  }

  // Generate real Forest + Sky PMREM Environment Map for true PBR specular reflections on beads/satin
  iblSourceTex.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(iblSourceTex);
  pmrem.dispose();
  iblSourceTex.dispose();

  const scene = new THREE.Scene();
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.08;

  const camera = new THREE.PerspectiveCamera(
    40,
    container.clientWidth / Math.max(1, container.clientHeight),
    1,
    2400
  );

  // Daylight Calibration matching the sunlit woodland clearing photograph
  const hemiLight = new THREE.HemisphereLight(0xaad8f9, 0x2c4724, 0.92);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff2d6, 2.38);
  sunLight.position.set(110, 260, 210);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.camera.left = -280;
  sunLight.shadow.camera.right = 280;
  sunLight.shadow.camera.top = 240;
  sunLight.shadow.camera.bottom = -240;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 800;
  scene.add(sunLight);

  // Subtle green foliage bounce light from the right sunlit trees
  const forestBounce = new THREE.DirectionalLight(0x9bc478, 0.55);
  forestBounce.position.set(240, -60, 80);
  scene.add(forestBounce);

  // Subtle sky rim highlight along beaded edges
  const rimLight = new THREE.DirectionalLight(0x9cd8ff, 0.78);
  rimLight.position.set(-140, 120, -160);
  scene.add(rimLight);

  // 1. Layered 4K Forest & Clear Sky Plates
  const backdrop = buildPhotorealisticForestBackdrop(scene, forestSkyTex, forestFgTex);

  // 2. All 4 4K PBR Hanging Ties + Macro Twisted Hemp Rope
  const tieSystem = buildAllHangingTiesAndRope(scene, loadedTieTextures, ropeAlbedoTex, ropeNormalTex);

  // 3. Macro-Photographed Butterflies + Natural Daylight Micro-Insects
  const wildlife = buildPhotorealButterfliesAndInsects(scene, morphoWingTex, monarchWingTex);

  // MSAA HalfFloat Post-Processing Composer (Bloom for bead glints + OutputPass + Film Grain)
  const rtW = Math.max(1, Math.floor(container.clientWidth * dpr));
  const rtH = Math.max(1, Math.floor(container.clientHeight * dpr));
  const composerRT = new THREE.WebGLRenderTarget(rtW, rtH, {
    type: THREE.HalfFloatType,
    samples: renderer.capabilities.isWebGL2 ? 4 : 0,
  });
  const composer = new EffectComposer(renderer, composerRT);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(rtW, rtH), 0.13, 0.35, 0.93);
  const outputPass = new OutputPass();
  const finishPass = new ShaderPass(PhotographicFinishShader);

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);
  composer.addPass(finishPass);

  const fitCamera = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    const mobile = w <= 900;
    const curDpr = Math.min(window.devicePixelRatio || 1, window.innerWidth >= 2560 ? 2.5 : 2);
    renderer.setPixelRatio(curDpr);
    renderer.setSize(w, h);
    composer.setPixelRatio(curDpr);
    composer.setSize(w, h);
    bloomPass.resolution.set(w * curDpr, h * curDpr);

    camera.aspect = w / h;
    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const tanHalf = Math.tan(fovRad / 2);

    const distForH = tieSystem.tieHeight / (2 * tanHalf * (mobile ? 0.62 : 0.78));
    const availFracW = mobile ? 0.9 : 0.68;
    const distForW = tieSystem.totalSpanWidth / (2 * tanHalf * camera.aspect * availFracW);
    const dist = Math.max(distForH, distForW);

    camera.position.set(0, 0, dist);
    camera.updateProjectionMatrix();

    const visibleH = 2 * tanHalf * dist;
    const visibleW = visibleH * camera.aspect;

    if (mobile) {
      tieSystem.rootGroup.position.set(0, 0, 0);
    } else {
      tieSystem.rootGroup.position.set(visibleW * 0.07, -visibleH * 0.02, 0);
    }

    backdrop.fitToCamera(camera);
  };

  fitCamera();
  const ro = new ResizeObserver(fitCamera);
  ro.observe(container);
  window.addEventListener('orientationchange', fitCamera);

  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(0, 0);
  const tiePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hitPoint = new THREE.Vector3();
  const pointerLocal = new THREE.Vector3(9999, 9999, 0);
  const prevPointerLocal = new THREE.Vector3(9999, 9999, 0);
  const pointerVel = new THREE.Vector3();
  let pointerActive = false;
  let gustBurst = 0;

  const updatePointer = (clientX, clientY) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    tiePlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1), tieSystem.rootGroup.position);
    raycaster.setFromCamera(pointerNDC, camera);
    if (raycaster.ray.intersectPlane(tiePlane, hitPoint)) {
      tieSystem.rootGroup.worldToLocal(hitPoint);
      prevPointerLocal.copy(pointerLocal);
      pointerLocal.copy(hitPoint);
      if (prevPointerLocal.x < 5000) {
        pointerVel.subVectors(pointerLocal, prevPointerLocal).clampLength(0, 24);
      }
      pointerActive = true;
    }
  };

  const onMouseMove = (e) => updatePointer(e.clientX, e.clientY);
  const onTouchMove = (e) => {
    if (e.touches?.[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
  };
  const onPointerLeave = () => {
    pointerActive = false;
    pointerVel.set(0, 0, 0);
  };
  const onClick = (e) => {
    updatePointer(e.clientX, e.clientY);
    gustBurst = 1.0;
  };

  let debugOn = false;
  const debugHud = document.createElement('div');
  debugHud.className = 'debug-hud';
  debugHud.hidden = true;
  container.appendChild(debugHud);

  const onKeyDown = (e) => {
    if (e.key === 'd' || e.key === 'D') {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      debugOn = !debugOn;
      debugHud.hidden = !debugOn;
    }
  };

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchstart', onTouchMove, { passive: true });
  container.addEventListener('mouseleave', onPointerLeave);
  container.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);

  loaderEl?.classList.add('is-hidden');
  onReady?.();

  let disposed = false;
  let rafId = null;
  let lastFrame = performance.now();
  let accum = 0;
  const FIXED_DT = 1 / 60;
  let fpsAvg = 60;

  const animate = (now) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    const frameDt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    fpsAvg = fpsAvg * 0.92 + (frameDt > 0 ? 1 / frameDt : 60) * 0.08;
    const timeSec = now * 0.001;

    gustBurst = Math.max(0, gustBurst - frameDt * 2.2);

    if (!reducedMotion) {
      accum += frameDt;
      while (accum >= FIXED_DT) {
        accum -= FIXED_DT;
        tieSystem.stepPhysics(FIXED_DT, timeSec, pointerLocal, pointerVel, pointerActive, gustBurst);
        pointerVel.multiplyScalar(0.84);
      }
      backdrop.updateParallax(timeSec, pointerNDC);
      wildlife.update(frameDt, timeSec, tieSystem.rootGroup.position);
    }

    finishPass.uniforms.uTime.value = timeSec;

    if (debugOn) {
      const sz = new THREE.Vector2();
      renderer.getDrawingBufferSize(sz);
      debugHud.innerHTML = `
        <strong>4K PHOTOREALISTIC FOREST HERO [D]</strong><br/>
        Render Buffer: ${sz.x} × ${sz.y} (MSAA 4×)<br/>
        Ties: 4 × 4K PBR (Albedo/Normal/Rough/Metal/AO)<br/>
        Lighting: PMREM Forest IBL + Neutral ToneMap<br/>
        Breeze: ${tieSystem.getWindSpeed().toFixed(1)} u/s<br/>
        Wildlife: 7 Macro Butterflies + 90 Forest Insects<br/>
        FPS: ${Math.round(fpsAvg)}
      `;
    }

    composer.render();
  };

  rafId = requestAnimationFrame(animate);

  return () => {
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    ro.disconnect();
    window.removeEventListener('orientationchange', fitCamera);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchstart', onTouchMove);
    container.removeEventListener('mouseleave', onPointerLeave);
    container.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onKeyDown);
    debugHud.remove();
    backdrop.dispose();
    wildlife.dispose();
    tieSystem.dispose();
    envRT.dispose();
    forestSkyTex.dispose();
    forestFgTex.dispose();
    ropeAlbedoTex.dispose();
    ropeNormalTex.dispose();
    morphoWingTex.dispose();
    monarchWingTex.dispose();
    loadedTieTextures.forEach(({ albedoTex, normalTex, roughTex, metalTex, aoTex }) => {
      albedoTex.dispose();
      normalTex.dispose();
      roughTex.dispose();
      metalTex.dispose();
      aoTex.dispose();
    });
    composer.dispose();
    composerRT.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

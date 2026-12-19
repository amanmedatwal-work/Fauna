import * as THREE from 'three';

export const TIE_CONFIG = {
  particleCount: 40000,
  mobileParticleCount: 22500,
  influenceRadiusPct: 0.12,
  cursorLerp: 0.14,
  rampIn: 0.12,
  returnSpring: 0.11,
  returnDamping: 0.95,
  returnStaggerMax: 0.15,
  trailPull: 0.5,
  drag: 0.92,
  attraction: 0.55,
  swirl: 0.7,
  maxSpeed: 14,
  fullRecovery: 0.8,
};

function loadTieImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function sampleTieParticles(img, targetCount) {
  const w = img.width;
  const h = img.height;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;

  // Collect all opaque tie pixels (alpha > 0.5 => > 128)
  const validPixels = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (data[idx + 3] > 128) {
        validPixels.push(x, y);
      }
    }
  }

  const count = targetCount;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  // Tie world space dimensions: height ~ 280 units
  const worldH = 280;
  const worldW = worldH * (w / h);

  const totalValid = validPixels.length / 2;
  // Golden-ratio quasi-random sequence + random jitter => zero visible rows/columns
  const phi = 0.61803398875;
  let rSeq = 0.37;

  for (let i = 0; i < count; i++) {
    rSeq = (rSeq + phi) % 1;
    const pick = Math.floor(Math.random() * totalValid) * 2;
    const px = validPixels[pick] + (Math.random() - 0.5) * 1.4;
    const py = validPixels[pick + 1] + (Math.random() - 0.5) * 1.4;

    const ix = Math.min(w - 1, Math.max(0, Math.round(px)));
    const iy = Math.min(h - 1, Math.max(0, Math.round(py)));
    const cIdx = (iy * w + ix) * 4;

    const wx = (px / w - 0.5) * worldW;
    const wy = (0.5 - py / h) * worldH;
    const wz = (Math.random() - 0.5) * 24; // ±12 depth for 3D volume

    positions[i * 3] = wx;
    positions[i * 3 + 1] = wy;
    positions[i * 3 + 2] = wz;

    // Slight boost for electric blue satin & metallic sequins so idle tie is luminous
    let r = data[cIdx] / 255;
    let g = data[cIdx + 1] / 255;
    let b = data[cIdx + 2] / 255;
    // Lift very dark sequins slightly so they read crisp against #000000
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum < 0.14) {
      r = Math.min(1, r + 0.11);
      g = Math.min(1, g + 0.11);
      b = Math.min(1, b + 0.13);
    }

    colors[i * 3] = r;
    colors[i * 3 + 1] = g;
    colors[i * 3 + 2] = b;

    seeds[i] = Math.random();
  }

  // Compute tight bounding box
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < count; i++) {
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  return {
    positions,
    colors,
    seeds,
    bounds: {
      minX,
      maxX,
      minY,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
    },
  };
}

export async function mountParticleTieHero({ container, loaderEl, fallbackEl, onReady }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth <= 900;
  const texSide = isMobile ? 150 : 200; // 22,500 mobile | 40,000 desktop
  const count = texSide * texSide;

  let img;
  try {
    img = await loadTieImage('/images/hero-tie.png');
  } catch {
    loaderEl?.classList.add('is-hidden');
    if (fallbackEl) fallbackEl.hidden = false;
    onReady?.();
    return () => {};
  }

  // Check WebGL capability
  const testCanvas = document.createElement('canvas');
  const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
  if (!gl) {
    loaderEl?.classList.add('is-hidden');
    if (fallbackEl) fallbackEl.hidden = false;
    onReady?.();
    return () => {};
  }

  const sample = sampleTieParticles(img, count);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setClearColor(0x000000, 1);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / Math.max(1, container.clientHeight), 1, 2000);

  // Soft radial glow sprite behind tie
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 256;
  glowCanvas.height = 256;
  const gctx = glowCanvas.getContext('2d');
  const grad = gctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  grad.addColorStop(0, 'rgba(30, 155, 232, 0.22)');
  grad.addColorStop(0.45, 'rgba(200, 109, 59, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 256, 256);
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  const glowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  glowSprite.scale.set(220, 340, 1);
  glowSprite.position.set(0, 0, -40);
  scene.add(glowSprite);

  const tieGroup = new THREE.Group();
  tieGroup.rotation.z = THREE.MathUtils.degToRad(-6.5); // 5-8 deg editorial tilt
  scene.add(tieGroup);

  // Determine GPGPU support (FloatType / HalfFloatType render targets)
  const canFloatFBO =
    renderer.capabilities.isWebGL2 &&
    Boolean(renderer.extensions.get('EXT_color_buffer_float') || renderer.extensions.get('EXT_color_buffer_half_float'));

  // CPU fallback arrays (used when reducedMotion or when float FBO isn't supported)
  const home = sample.positions;
  const curPos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const gatherDelay = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // Start scattered in dark space for 1.6s gather intro
    const ang = Math.random() * Math.PI * 2;
    const rad = 140 + Math.random() * 240;
    curPos[i * 3] = home[i * 3] + Math.cos(ang) * rad;
    curPos[i * 3 + 1] = home[i * 3 + 1] + Math.sin(ang) * rad;
    curPos[i * 3 + 2] = home[i * 3 + 2] + (Math.random() - 0.5) * 180;
    gatherDelay[i] = sample.seeds[i] * 0.45;
  }

  // GPGPU Ping-Pong FBO Setup
  let gpgpu = null;
  if (canFloatFBO && !reducedMotion) {
    const texType = renderer.extensions.get('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType;
    const rtOpts = {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      type: texType,
      depthBuffer: false,
      stencilBuffer: false,
    };

    const posData = new Float32Array(count * 4);
    const velData = new Float32Array(count * 4);
    const homeData = new Float32Array(count * 4);

    for (let i = 0; i < count; i++) {
      posData[i * 4] = curPos[i * 3];
      posData[i * 4 + 1] = curPos[i * 3 + 1];
      posData[i * 4 + 2] = curPos[i * 3 + 2];
      posData[i * 4 + 3] = 0; // energy / disturbed amount

      velData[i * 4] = 0;
      velData[i * 4 + 1] = 0;
      velData[i * 4 + 2] = 0;
      velData[i * 4 + 3] = sample.seeds[i]; // random seed

      homeData[i * 4] = home[i * 3];
      homeData[i * 4 + 1] = home[i * 3 + 1];
      homeData[i * 4 + 2] = home[i * 3 + 2];
      homeData[i * 4 + 3] = 0.75 + sample.seeds[i] * 0.5; // per-particle mass/stiffness factor
    }

    const mkDataTex = (arr) => {
      const t = new THREE.DataTexture(arr, texSide, texSide, THREE.RGBAFormat, THREE.FloatType);
      t.needsUpdate = true;
      return t;
    };

    const homeTex = mkDataTex(homeData);
    const initPosTex = mkDataTex(posData);
    const initVelTex = mkDataTex(velData);

    const posRT = [new THREE.WebGLRenderTarget(texSide, texSide, rtOpts), new THREE.WebGLRenderTarget(texSide, texSide, rtOpts)];
    const velRT = [new THREE.WebGLRenderTarget(texSide, texSide, rtOpts), new THREE.WebGLRenderTarget(texSide, texSide, rtOpts)];

    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const simScene = new THREE.Scene();
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const commonGLSL = `
      vec3 hash3(vec3 p) {
        p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
                 dot(p, vec3(269.5, 183.3, 246.1)),
                 dot(p, vec3(113.5, 271.9, 124.6)));
        return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
      }
      vec3 curlNoise(vec3 p) {
        float e = 0.05;
        vec3 dx = vec3(e, 0.0, 0.0);
        vec3 dy = vec3(0.0, e, 0.0);
        vec3 dz = vec3(0.0, 0.0, e);
        vec3 p_x0 = hash3(p - dx), p_x1 = hash3(p + dx);
        vec3 p_y0 = hash3(p - dy), p_y1 = hash3(p + dy);
        vec3 p_z0 = hash3(p - dz), p_z1 = hash3(p + dz);
        float x = p_y1.z - p_y0.z - p_z1.y + p_z0.y;
        float y = p_z1.x - p_z0.x - p_x1.z + p_x0.z;
        float z = p_x1.y - p_x0.y - p_y1.x + p_y0.x;
        return normalize(vec3(x, y, z) + 0.0001);
      }
    `;

    const velMat = new THREE.ShaderMaterial({
      uniforms: {
        uPos: { value: initPosTex },
        uVel: { value: initVelTex },
        uHome: { value: homeTex },
        uCursor: { value: new THREE.Vector3(9999, 9999, 0) },
        uCursorVel: { value: new THREE.Vector3(0, 0, 0) },
        uRadius: { value: sample.bounds.width * TIE_CONFIG.influenceRadiusPct },
        uActive: { value: 0 },
        uTime: { value: 0 },
        uGather: { value: 0 },
        uBurst: { value: 0 },
        uAttraction: { value: TIE_CONFIG.attraction },
        uSwirl: { value: TIE_CONFIG.swirl },
        uDrag: { value: TIE_CONFIG.drag },
        uReturnSpring: { value: TIE_CONFIG.returnSpring },
        uReturnDamping: { value: TIE_CONFIG.returnDamping },
        uTrailPull: { value: TIE_CONFIG.trailPull },
        uMaxSpeed: { value: TIE_CONFIG.maxSpeed },
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uPos;
        uniform sampler2D uVel;
        uniform sampler2D uHome;
        uniform vec3 uCursor;
        uniform vec3 uCursorVel;
        uniform float uRadius;
        uniform float uActive;
        uniform float uTime;
        uniform float uGather;
        uniform float uBurst;
        uniform float uAttraction;
        uniform float uSwirl;
        uniform float uDrag;
        uniform float uReturnSpring;
        uniform float uReturnDamping;
        uniform float uTrailPull;
        uniform float uMaxSpeed;
        ${commonGLSL}

        void main() {
          vec4 p = texture2D(uPos, vUv);
          vec4 v = texture2D(uVel, vUv);
          vec4 h = texture2D(uHome, vUv);

          vec3 pos = p.xyz;
          vec3 vel = v.xyz;
          float seed = v.w;
          float mass = h.w;

          // Initial gather intro (~1.6s)
          if (uGather < 1.0) {
            float stagger = seed * 0.35;
            float g = clamp((uGather - stagger) / 0.65, 0.0, 1.0);
            vec3 toHome = h.xyz - pos;
            vel = mix(vel * 0.86, toHome * (0.14 + 0.18 * g), 0.35);
            gl_FragColor = vec4(vel, seed);
            return;
          }

          vec3 diff = pos - uCursor;
          float dist = length(diff.xy);
          float inf = (1.0 - smoothstep(0.0, uRadius, dist)) * uActive;

          if (uBurst > 0.01) {
            float bDist = max(4.0, dist);
            float bInf = 1.0 - smoothstep(0.0, uRadius * 2.2, bDist);
            vel += normalize(vec3(diff.xy, (seed - 0.5) * 14.0)) * bInf * uBurst * 9.0;
          }

          if (inf > 0.02) {
            // Detach, swirl, attract & repel core
            vec2 dir = dist > 0.001 ? diff.xy / dist : vec2(cos(seed * 6.28), sin(seed * 6.28));
            vec2 tang = vec2(-dir.y, dir.x);
            float speedFactor = clamp(length(uCursorVel.xy) * 0.14, 0.25, 2.2);

            vel.xy += dir * (inf * 1.45) - dir * (inf * uAttraction * 0.45);
            vel.xy += tang * (inf * uSwirl * 1.35 * (seed > 0.5 ? 1.0 : -1.0));
            vel.xy += uCursorVel.xy * (inf * 0.32 * speedFactor);
            vel.z += (sin(uTime * 3.0 + seed * 20.0) * 1.4) * inf;

            vec3 curl = curlNoise(pos * 0.035 + vec3(0.0, 0.0, uTime * 0.6));
            vel += curl * inf * 0.85;
            vel *= mix(uDrag, 0.88, inf * 0.4);
          } else {
            // TRAILING REBUILD: immediately spring home as soon as cursor moves on
            vec3 toHome = h.xyz - pos;
            float homeDist = length(toHome);
            float pullBoost = 1.0 + clamp(homeDist / 38.0, 0.0, 2.6) * uTrailPull;
            float springK = uReturnSpring * mass * pullBoost;

            vec3 curl = curlNoise(pos * 0.025 + vec3(uTime * 0.4));
            vel += toHome * springK + curl * clamp(homeDist * 0.015, 0.0, 0.6);
            vel *= uReturnDamping * 0.91;
          }

          float sp = length(vel);
          if (sp > uMaxSpeed) vel = (vel / sp) * uMaxSpeed;

          gl_FragColor = vec4(vel, seed);
        }
      `,
    });

    const posMat = new THREE.ShaderMaterial({
      uniforms: {
        uPos: { value: initPosTex },
        uVel: { value: initVelTex },
        uHome: { value: homeTex },
        uCursor: { value: new THREE.Vector3(9999, 9999, 0) },
        uRadius: { value: sample.bounds.width * TIE_CONFIG.influenceRadiusPct },
        uActive: { value: 0 },
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uPos;
        uniform sampler2D uVel;
        uniform sampler2D uHome;
        uniform vec3 uCursor;
        uniform float uRadius;
        uniform float uActive;
        void main() {
          vec4 p = texture2D(uPos, vUv);
          vec4 v = texture2D(uVel, vUv);
          vec3 nextPos = p.xyz + v.xyz;
          float d = length(nextPos.xy - uCursor.xy);
          float inf = (1.0 - smoothstep(0.0, uRadius, d)) * uActive;
          float energy = mix(p.w * 0.92, 1.0, inf);
          gl_FragColor = vec4(nextPos, energy);
        }
      `,
    });

    const copyMat = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: initPosTex } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D uTex; void main() { gl_FragColor = texture2D(uTex, vUv); }`,
    });

    const quad = new THREE.Mesh(quadGeo, copyMat);
    simScene.add(quad);

    // Seed initial ping-pong buffers
    renderer.setRenderTarget(posRT[0]);
    renderer.render(simScene, orthoCam);
    copyMat.uniforms.uTex.value = initVelTex;
    renderer.setRenderTarget(velRT[0]);
    renderer.render(simScene, orthoCam);
    renderer.setRenderTarget(null);

    gpgpu = { posRT, velRT, posMat, velMat, orthoCam, simScene, quad, ping: 0 };
  }

  // Particle Geometry + ShaderMaterial
  const geo = new THREE.BufferGeometry();
  const refs = new Float32Array(count * 2);
  for (let y = 0; y < texSide; y++) {
    for (let x = 0; x < texSide; x++) {
      const i = y * texSide + x;
      refs[i * 2] = (x + 0.5) / texSide;
      refs[i * 2 + 1] = (y + 0.5) / texSide;
    }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(curPos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(sample.colors, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(sample.seeds, 1));
  geo.setAttribute('aRef', new THREE.BufferAttribute(refs, 2));

  const particleMat = new THREE.ShaderMaterial({
    uniforms: {
      uUseFBO: { value: gpgpu ? 1.0 : 0.0 },
      uPosTex: { value: gpgpu ? gpgpu.posRT[0].texture : null },
      uPointSize: { value: isMobile ? 3.2 : 3.6 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uTime: { value: 0 },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSeed;
      attribute vec2 aRef;
      uniform float uUseFBO;
      uniform sampler2D uPosTex;
      uniform float uPointSize;
      uniform float uPixelRatio;
      uniform float uTime;
      varying vec3 vColor;
      varying float vShimmer;
      varying float vEnergy;

      void main() {
        vec3 p = position;
        float energy = 0.0;
        if (uUseFBO > 0.5) {
          vec4 tex = texture2D(uPosTex, aRef);
          p = tex.xyz;
          energy = tex.w;
        }
        vColor = aColor;
        vEnergy = energy;
        vShimmer = 0.85 + 0.15 * sin(uTime * 2.6 + aSeed * 31.4);

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = clamp(uPointSize * uPixelRatio * (340.0 / max(120.0, -mvPosition.z)), 2.0, 5.5);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec3 vColor;
      varying float vShimmer;
      varying float vEnergy;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.08, d);
        vec3 col = vColor * vShimmer + vec3(0.06) * vEnergy;
        gl_FragColor = vec4(col, soft * 0.94);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, particleMat);
  tieGroup.add(points);

  // Debug Overlay & Helpers (Key "D")
  const boxHelper = new THREE.Box3Helper(
    new THREE.Box3(
      new THREE.Vector3(sample.bounds.minX, sample.bounds.minY, -14),
      new THREE.Vector3(sample.bounds.maxX, sample.bounds.maxY, 14)
    ),
    0x1e9be8
  );
  boxHelper.visible = false;
  tieGroup.add(boxHelper);

  const cursorSphere = new THREE.Mesh(
    new THREE.RingGeometry(sample.bounds.width * 0.11, sample.bounds.width * 0.125, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  cursorSphere.visible = false;
  tieGroup.add(cursorSphere);

  let debugOn = false;
  const debugHud = document.createElement('div');
  debugHud.className = 'debug-hud';
  debugHud.hidden = true;
  container.appendChild(debugHud);

  // Responsive camera auto-fit
  const fitCamera = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    const mobile = w <= 900;
    renderer.setSize(w, h);
    camera.aspect = w / h;

    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const targetPct = mobile ? 0.46 : 0.78;
    const dist = sample.bounds.height / (2 * Math.tan(fovRad / 2) * targetPct);
    camera.position.set(0, 0, dist);
    camera.updateProjectionMatrix();

    const visibleH = 2 * Math.tan(fovRad / 2) * dist;
    const visibleW = visibleH * camera.aspect;

    if (mobile) {
      tieGroup.position.set(0, visibleH * 0.12, 0);
      glowSprite.position.set(0, visibleH * 0.12, -40);
    } else {
      tieGroup.position.set(visibleW * 0.22, 0, 0);
      glowSprite.position.set(visibleW * 0.22, 0, -40);
    }
    particleMat.uniforms.uPointSize.value = mobile ? 3.2 : 3.6;
  };

  fitCamera();
  const ro = new ResizeObserver(fitCamera);
  ro.observe(container);
  window.addEventListener('orientationchange', fitCamera);

  // Pointer & Raycaster mapping
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(99, 99);
  const tiePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hitPoint = new THREE.Vector3();
  const targetCursorLocal = new THREE.Vector3(9999, 9999, 0);
  const virtualCursor = new THREE.Vector3(9999, 9999, 0);
  const prevVirtual = new THREE.Vector3(9999, 9999, 0);
  const cursorVel = new THREE.Vector3();

  let pointerActive = false;
  let ramp = 0;
  let burst = 0;
  let lastPointerTs = performance.now();

  const updatePointerFromClient = (clientX, clientY) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    // Update plane normal/constant from tieGroup world transform
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(tieGroup.quaternion);
    tiePlane.setFromNormalAndCoplanarPoint(normal, tieGroup.position);

    raycaster.setFromCamera(pointerNDC, camera);
    if (raycaster.ray.intersectPlane(tiePlane, hitPoint)) {
      tieGroup.worldToLocal(hitPoint);
      targetCursorLocal.copy(hitPoint);
      if (virtualCursor.x > 5000) {
        virtualCursor.copy(targetCursorLocal);
        prevVirtual.copy(targetCursorLocal);
      }
      pointerActive = true;
      lastPointerTs = performance.now();
    }
  };

  const onMouseMove = (e) => updatePointerFromClient(e.clientX, e.clientY);
  const onTouchMove = (e) => {
    if (e.touches?.[0]) updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
  };
  const onClick = (e) => {
    updatePointerFromClient(e.clientX, e.clientY);
    burst = 1.0;
  };
  const onPointerLeave = () => {
    pointerActive = false;
  };
  const onKeyDown = (e) => {
    if (e.key === 'd' || e.key === 'D') {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      debugOn = !debugOn;
      boxHelper.visible = debugOn;
      cursorSphere.visible = debugOn;
      debugHud.hidden = !debugOn;
    }
  };

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchstart', onTouchMove, { passive: true });
  container.addEventListener('click', onClick);
  container.addEventListener('mouseleave', onPointerLeave);
  window.addEventListener('keydown', onKeyDown);

  // Ready & reveal
  loaderEl?.classList.add('is-hidden');
  onReady?.();

  let rafId = null;
  let disposed = false;
  let gatherTime = 0;
  let lastFrame = performance.now();
  let accum = 0;
  const FIXED_DT = 1 / 60;
  let fpsAvg = 60;
  let activeDrawCount = count;

  const stepCPU = (dt, timeSec) => {
    const rad = sample.bounds.width * TIE_CONFIG.influenceRadiusPct;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const hx = home[ix], hy = home[ix + 1], hz = home[ix + 2];
      let px = curPos[ix], py = curPos[ix + 1], pz = curPos[ix + 2];
      let vx = vel[ix], vy = vel[ix + 1], vz = vel[ix + 2];

      if (gatherTime < 1.6) {
        const g = Math.max(0, Math.min(1, (gatherTime - gatherDelay[i]) / 1.15));
        vx = vx * 0.86 + (hx - px) * (0.12 + 0.16 * g);
        vy = vy * 0.86 + (hy - py) * (0.12 + 0.16 * g);
        vz = vz * 0.86 + (hz - pz) * (0.12 + 0.16 * g);
      } else {
        const dx = px - virtualCursor.x;
        const dy = py - virtualCursor.y;
        const dist = Math.hypot(dx, dy);
        const inf = Math.max(0, 1 - dist / rad) * ramp;

        if (burst > 0.02 && dist < rad * 2.2) {
          const bInf = 1 - dist / (rad * 2.2);
          const nx = dist > 0.01 ? dx / dist : 1;
          const ny = dist > 0.01 ? dy / dist : 0;
          vx += nx * bInf * burst * 8;
          vy += ny * bInf * burst * 8;
        }

        if (inf > 0.02) {
          const nx = dist > 0.01 ? dx / dist : 1;
          const ny = dist > 0.01 ? dy / dist : 0;
          const swirlSign = sample.seeds[i] > 0.5 ? 1 : -1;
          vx += (nx * 1.3 + -ny * TIE_CONFIG.swirl * swirlSign + cursorVel.x * 0.3) * inf;
          vy += (ny * 1.3 + nx * TIE_CONFIG.swirl * swirlSign + cursorVel.y * 0.3) * inf;
          vz += Math.sin(timeSec * 3 + sample.seeds[i] * 20) * inf;
          vx *= TIE_CONFIG.drag;
          vy *= TIE_CONFIG.drag;
          vz *= TIE_CONFIG.drag;
        } else {
          const tx = hx - px, ty = hy - py, tz = hz - pz;
          const hDist = Math.hypot(tx, ty);
          const pull = 1 + Math.min(2.6, hDist / 38) * TIE_CONFIG.trailPull;
          const k = TIE_CONFIG.returnSpring * pull;
          vx = (vx + tx * k) * TIE_CONFIG.returnDamping * 0.91;
          vy = (vy + ty * k) * TIE_CONFIG.returnDamping * 0.91;
          vz = (vz + tz * k) * TIE_CONFIG.returnDamping * 0.91;
        }
      }

      px += vx;
      py += vy;
      pz += vz;
      curPos[ix] = px;
      curPos[ix + 1] = py;
      curPos[ix + 2] = pz;
      vel[ix] = vx;
      vel[ix + 1] = vy;
      vel[ix + 2] = vz;
    }
    geo.attributes.position.needsUpdate = true;
  };

  const animate = (now) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    const frameDt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const instantFps = frameDt > 0 ? 1 / frameDt : 60;
    fpsAvg = fpsAvg * 0.92 + instantFps * 0.08;

    // Adaptive quality if FPS < 50
    if (fpsAvg < 48 && activeDrawCount > Math.floor(count * 0.65)) {
      activeDrawCount = Math.max(Math.floor(count * 0.65), activeDrawCount - 500);
      geo.setDrawRange(0, activeDrawCount);
    }

    const timeSec = now * 0.001;
    gatherTime += frameDt;

    // Subtle idle auto-cursor if untouched for 4.5s
    if (!pointerActive && now - lastPointerTs > 4500 && !reducedMotion && gatherTime > 2.2) {
      const wave = Math.sin(timeSec * 0.8);
      if (wave > 0.35) {
        targetCursorLocal.set(Math.sin(timeSec * 1.4) * 26, Math.cos(timeSec * 0.9) * 70, 0);
        ramp = Math.min(0.55, ramp + frameDt * 1.5);
      } else {
        ramp = Math.max(0, ramp - frameDt * 2.5);
      }
    } else {
      ramp = pointerActive
        ? Math.min(1, ramp + frameDt / TIE_CONFIG.rampIn)
        : Math.max(0, ramp - frameDt / 0.16);
    }

    burst = Math.max(0, burst - frameDt * 3.5);

    // Subtle idle sway on tie
    if (!reducedMotion) {
      tieGroup.rotation.y = Math.sin(timeSec * 0.55) * 0.06;
      tieGroup.rotation.z = THREE.MathUtils.degToRad(-6.5) + Math.sin(timeSec * 0.38) * 0.018;
    }

    accum += frameDt;
    while (accum >= FIXED_DT) {
      accum -= FIXED_DT;

      // Frame-rate independent lerp
      prevVirtual.copy(virtualCursor);
      virtualCursor.lerp(targetCursorLocal, TIE_CONFIG.cursorLerp);
      cursorVel.subVectors(virtualCursor, prevVirtual);

      if (reducedMotion) {
        for (let i = 0; i < count * 3; i++) curPos[i] = home[i];
        geo.attributes.position.needsUpdate = true;
      } else if (gpgpu) {
        const readIdx = gpgpu.ping;
        const writeIdx = 1 - readIdx;

        // 1. Velocity pass
        gpgpu.velMat.uniforms.uPos.value = gpgpu.posRT[readIdx].texture;
        gpgpu.velMat.uniforms.uVel.value = gpgpu.velRT[readIdx].texture;
        gpgpu.velMat.uniforms.uCursor.value.copy(virtualCursor);
        gpgpu.velMat.uniforms.uCursorVel.value.copy(cursorVel);
        gpgpu.velMat.uniforms.uActive.value = ramp;
        gpgpu.velMat.uniforms.uTime.value = timeSec;
        gpgpu.velMat.uniforms.uGather.value = Math.min(1.0, gatherTime / 1.65);
        gpgpu.velMat.uniforms.uBurst.value = burst;

        gpgpu.quad.material = gpgpu.velMat;
        renderer.setRenderTarget(gpgpu.velRT[writeIdx]);
        renderer.render(gpgpu.simScene, gpgpu.orthoCam);

        // 2. Position pass
        gpgpu.posMat.uniforms.uPos.value = gpgpu.posRT[readIdx].texture;
        gpgpu.posMat.uniforms.uVel.value = gpgpu.velRT[writeIdx].texture;
        gpgpu.posMat.uniforms.uCursor.value.copy(virtualCursor);
        gpgpu.posMat.uniforms.uActive.value = ramp;

        gpgpu.quad.material = gpgpu.posMat;
        renderer.setRenderTarget(gpgpu.posRT[writeIdx]);
        renderer.render(gpgpu.simScene, gpgpu.orthoCam);
        renderer.setRenderTarget(null);

        gpgpu.ping = writeIdx;
        particleMat.uniforms.uPosTex.value = gpgpu.posRT[writeIdx].texture;
      } else {
        stepCPU(FIXED_DT, timeSec);
      }
    }

    particleMat.uniforms.uTime.value = timeSec;
    if (debugOn) {
      cursorSphere.position.set(virtualCursor.x, virtualCursor.y, 12);
      debugHud.innerHTML = `
        <strong>TIE DEBUG [D]</strong><br/>
        Mode: ${gpgpu ? 'GPGPU FBO Ping-Pong' : 'TypedArray Physics'}<br/>
        Particles: ${activeDrawCount.toLocaleString()} / ${count.toLocaleString()}<br/>
        FPS: ${Math.round(fpsAvg)}<br/>
        Cursor: (${virtualCursor.x.toFixed(1)}, ${virtualCursor.y.toFixed(1)})<br/>
        Influence: ${(ramp * 100).toFixed(0)}%
      `;
    }

    renderer.render(scene, camera);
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
    container.removeEventListener('click', onClick);
    container.removeEventListener('mouseleave', onPointerLeave);
    window.removeEventListener('keydown', onKeyDown);
    if (gpgpu) {
      gpgpu.posRT.forEach((rt) => rt.dispose());
      gpgpu.velRT.forEach((rt) => rt.dispose());
    }
    geo.dispose();
    particleMat.dispose();
    glowTex.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

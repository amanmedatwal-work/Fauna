// Core Rotunda Constants (matching reference specification)
const RADIUS = 1;
const SEG = 28;
const FOV = 50;
const DPR_CAP = 2;
const TEX_CAP = 2048;
const SPIN_AT_50 = 0.14;
const MOVE_DT_FLOOR = 4;
const MAX_FLICK = 12;
const DIST_MAX = 0.9;
const GRAZE_DIM = 0.22;
const AA_FALLBACK = 0.004;

const GREY_PALETTE = [
  [0.91, 0.91, 0.91], // #E8E8E8
  [0.88, 0.88, 0.88], // #E0E0E0
  [0.93, 0.93, 0.93], // #EDEDED
  [0.89, 0.89, 0.89], // #E3E3E3
];

const VERT = `
  attribute float aAngle;
  attribute float aY;
  attribute vec2 aUv;

  uniform float uRadius;
  uniform float uHalfH;
  uniform float uYaw;
  uniform float uCamZ;
  uniform float uTilt;
  uniform float uAspect;
  uniform float uTanHalfFov;

  varying vec2 vUv;
  varying float vGraze;

  void main() {
    float th = aAngle - uYaw;
    float wx = uRadius * sin(th);
    float wz = -uRadius * cos(th);
    float wy = aY * (uHalfH * 2.0);

    // Camera-relative transform first
    float rx = wx;
    float ry = wy;
    float rz = wz - uCamZ;

    // Apply pitch tilt around X
    float cT = cos(uTilt);
    float sT = sin(uTilt);
    float cy = ry * cT - rz * sT;
    float cz = ry * sT + rz * cT;

    float depth = -cz;

    // Grazing shade from inward cylindrical normal vs view vector
    vec3 inwardN = normalize(vec3(-sin(th), 0.0, cos(th)));
    vec3 toCam = normalize(vec3(-rx, -ry, -rz));
    float ndv = clamp(dot(inwardN, toCam), 0.0, 1.0);
    vGraze = 1.0 - ${GRAZE_DIM.toFixed(2)} * (1.0 - pow(ndv, 0.9));

    // Mirrored u handled along concave face
    vUv = vec2(aUv.x, aUv.y);

    float px = rx / (uTanHalfFov * uAspect);
    float py = cy / uTanHalfFov;
    float n = 0.05;
    float f = 6.0;
    float clipZ = depth * (f + n) / (f - n) - (2.0 * f * n) / (f - n);

    gl_Position = vec4(px, py, clipZ, depth);
  }
`;

const FRAG = `
  #ifdef GL_OES_standard_derivatives
  #extension GL_OES_standard_derivatives : enable
  #endif
  precision mediump float;

  uniform sampler2D uTex;
  uniform float uHasTex;
  uniform float uPanelAspect;
  uniform float uTexAspect;
  uniform float uRounded;
  uniform float uHoverColor;
  uniform vec3 uTint;

  varying vec2 vUv;
  varying float vGraze;

  float roundedBoxSdf(vec2 p, vec2 b, float r) {
    vec2 d = abs(p) - b + vec2(r);
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
  }

  void main() {
    // Cover-fit texture coordinates inside panel aspect
    vec2 uv = vUv;
    if (uTexAspect > uPanelAspect) {
      float scale = uPanelAspect / uTexAspect;
      uv.x = (uv.x - 0.5) * scale + 0.5;
    } else {
      float scale = uTexAspect / max(uPanelAspect, 0.001);
      uv.y = (uv.y - 0.5) * scale + 0.5;
    }

    // Strict B&W at rest, smooth reveal to actual color on hover
    vec3 col = uTint;
    float shade = vGraze;
    if (uHasTex > 0.5) {
      vec3 texCol = texture2D(uTex, clamp(uv, 0.002, 0.998)).rgb;
      float luma = dot(texCol, vec3(0.299, 0.587, 0.114));
      vec3 bw = vec3(clamp(luma * 1.04, 0.0, 1.0));
      float h = clamp(uHoverColor, 0.0, 1.0);
      col = mix(bw, texCol, h);
      shade = mix(vGraze, 1.0, h * 0.7);
    }
    col *= shade;

    // Rounded corners in aspect-corrected panel space with fwidth AA
    vec2 p = (vUv - 0.5) * vec2(uPanelAspect, 1.0);
    vec2 halfSize = vec2(uPanelAspect * 0.5, 0.5);
    float rad = min(uRounded, min(halfSize.x, halfSize.y));
    float dist = roundedBoxSdf(p, halfSize, rad);
    #ifdef GL_OES_standard_derivatives
      float aa = max(fwidth(dist), 0.0008);
    #else
      float aa = ${AA_FALLBACK};
    #endif
    float alpha = 1.0 - smoothstep(-aa, aa, dist);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

function wrapPi(a) {
  let x = (a + Math.PI) % (Math.PI * 2);
  if (x < 0) x += Math.PI * 2;
  return x - Math.PI;
}

function slotTint(idx) {
  return GREY_PALETTE[idx % GREY_PALETTE.length];
}

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh) || 'Shader compile error';
    gl.deleteShader(sh);
    throw new Error(info);
  }
  return sh;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) || 'Program link error';
    gl.deleteProgram(prog);
    throw new Error(info);
  }
  return prog;
}

function potFit(img, maxCap = TEX_CAP) {
  const nw = img.naturalWidth || img.width || 256;
  const nh = img.naturalHeight || img.height || 256;
  const pow2 = (v) => {
    let p = 1;
    while (p < v && p < maxCap) p <<= 1;
    return Math.min(p, maxCap);
  };
  const w = pow2(nw);
  const h = pow2(nh);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F2F2F2';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return { source: canvas, aspect: nw / Math.max(1, nh) };
}

/**
 * Mounts the plain WebGL 1 Rotunda Product Carousel inside container.
 * Implements live ref configuration, curved ring projection, exact screenTheta pointer drag,
 * exponential flick damping, keyboard navigation, off-screen IntersectionObserver pause,
 * lazy texture loading, and static card row fallback if WebGL is unavailable.
 */
export function mountRotundaCarousel({
  container,
  products = [],
  gap = 0.02,
  panelWidth = null,
  panelHeight = null,
  rounded = 3,
  distance = 85,
  tilt = -0.02,
  speed = 50,
  cursor = { damping: 3.4, hover: 0.25 },
  onNavigate = null,
} = {}) {
  if (!container) return () => { };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobileInit = window.innerWidth < 768;

  // Mutable live config ref read inside rAF
  const live = {
    current: {
      products: isMobileInit ? products.slice(0, 6) : products.slice(0, 10),
      gap,
      panelWidth,
      panelHeight,
      rounded,
      distance: isMobileInit ? 75 : distance,
      tilt,
      speed: reducedMotion ? 0 : speed,
      cursor: { damping: cursor?.damping ?? 3.4, hover: cursor?.hover ?? 0.25 },
    },
  };

  const renderStaticFallback = () => {
    container.innerHTML = `
      <div class="rotunda-fallback" role="region" aria-label="Curated Edit">
        ${live.current.products
        .map(
          (p) => `
          <a href="/product/${p.slug}" class="rotunda-fallback-card" aria-label="${p.name}">
            <div class="rotunda-fallback-media">
              <img src="${p.rotundaImg || p.images[0]}" alt="${p.name}" loading="lazy" />
            </div>
          </a>`
        )
        .join('')}
      </div>
    `;
  };

  // DOM stage setup
  container.innerHTML = '';
  const stage = document.createElement('div');
  stage.className = 'rotunda-stage';
  stage.tabIndex = 0;
  stage.setAttribute('role', 'region');
  stage.setAttribute('aria-label', '3D Curated Product Carousel. Use mouse drag or left and right arrows to rotate.');

  const canvas = document.createElement('canvas');
  canvas.className = 'rotunda-canvas';
  canvas.style.touchAction = 'pan-y';

  const overlayWrap = document.createElement('div');
  overlayWrap.className = 'rotunda-overlays';

  stage.appendChild(canvas);
  stage.appendChild(overlayWrap);
  container.appendChild(stage);

  // Initialize plain WebGL 1 (no Three.js)
  let gl = null;
  try {
    gl = canvas.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' })
      || canvas.getContext('experimental-webgl', { alpha: false, antialias: true });
  } catch {
    gl = null;
  }

  if (!gl) {
    renderStaticFallback();
    return () => { };
  }

  // Enable fwidth extension when supported
  gl.getExtension('OES_standard_derivatives');

  let program;
  try {
    program = createProgram(gl, VERT, FRAG);
  } catch {
    renderStaticFallback();
    return () => { };
  }

  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(247 / 255, 247 / 255, 247 / 255, 1);

  // Uniform & attribute locations
  const aAngleLoc = gl.getAttribLocation(program, 'aAngle');
  const aYLoc = gl.getAttribLocation(program, 'aY');
  const aUvLoc = gl.getAttribLocation(program, 'aUv');

  const uniforms = {
    uRadius: gl.getUniformLocation(program, 'uRadius'),
    uHalfH: gl.getUniformLocation(program, 'uHalfH'),
    uYaw: gl.getUniformLocation(program, 'uYaw'),
    uCamZ: gl.getUniformLocation(program, 'uCamZ'),
    uTilt: gl.getUniformLocation(program, 'uTilt'),
    uAspect: gl.getUniformLocation(program, 'uAspect'),
    uTanHalfFov: gl.getUniformLocation(program, 'uTanHalfFov'),
    uTex: gl.getUniformLocation(program, 'uTex'),
    uHasTex: gl.getUniformLocation(program, 'uHasTex'),
    uPanelAspect: gl.getUniformLocation(program, 'uPanelAspect'),
    uTexAspect: gl.getUniformLocation(program, 'uTexAspect'),
    uRounded: gl.getUniformLocation(program, 'uRounded'),
    uHoverColor: gl.getUniformLocation(program, 'uHoverColor'),
    uTint: gl.getUniformLocation(program, 'uTint'),
  };

  // Build reusable static quad-strip geometry helpers
  let panelSlots = [];
  let labelEls = [];
  let textures = [];
  let texturesRequested = false;
  let wasDragged = false;
  let hoveredIndex = -1;

  const rebuildSlots = () => {
    // Cleanup old GL buffers if rebuilding
    panelSlots.forEach((s) => {
      if (s.vbo) gl.deleteBuffer(s.vbo);
      if (s.ibo) gl.deleteBuffer(s.ibo);
    });
    panelSlots = [];
    overlayWrap.innerHTML = '';
    labelEls = [];

    const items = live.current.products;
    const count = Math.max(items.length, 6);
    const slotAngleSpan = (Math.PI * 2) / count;
    const gRatio = Math.max(0.01, Math.min(0.25, live.current.gap));
    const panelSpan = slotAngleSpan * (1 - gRatio);
    const arcW = panelSpan * RADIUS;
    const derivedH = live.current.panelHeight || arcW * 1.15;
    const halfH = derivedH * 0.5;
    const panelAspect = arcW / Math.max(0.1, derivedH);

    for (let i = 0; i < count; i++) {
      const p = items[i % items.length];
      const centerAngle = i * slotAngleSpan;
      const startAngle = centerAngle - panelSpan * 0.5;

      const verts = [];
      const indices = [];
      for (let seg = 0; seg <= SEG; seg++) {
        const u = seg / SEG;
        const ang = startAngle + u * panelSpan;
        // Bottom vertex (-0.5) & Top vertex (+0.5)
        verts.push(ang, -0.5, u, 0);
        verts.push(ang, 0.5, u, 1);
        if (seg < SEG) {
          const b = seg * 2;
          indices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        }
      }

      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

      panelSlots.push({
        index: i,
        product: p,
        centerAngle,
        halfSpan: panelSpan * 0.5,
        halfH,
        panelAspect,
        tint: slotTint(i),
        vbo,
        ibo,
        indexCount: indices.length,
        hasTex: false,
        texAspect: 0.75,
        tex: null,
        colorMix: 0,
      });

      // Screen-reader / keyboard-accessible product link without visual pricing overlay
      const a = document.createElement('a');
      a.href = `/product/${p.slug}`;
      a.className = 'sr-only';
      a.setAttribute('aria-label', p.name);
      a.textContent = p.name;
      a.addEventListener('click', (e) => {
        if (typeof onNavigate === 'function') {
          e.preventDefault();
          onNavigate(`/product/${p.slug}`);
        }
      });
      overlayWrap.appendChild(a);
      labelEls.push(a);
    }
  };

  // Lazy texture loader (triggered once section enters viewport)
  const loadTexturesIfNeeded = () => {
    if (texturesRequested) return;
    texturesRequested = true;

    panelSlots.forEach((slot) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (destroyed) return;
        try {
          const { source, aspect } = potFit(img, TEX_CAP);
          const tex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          textures.push(tex);
          slot.tex = tex;
          slot.hasTex = true;
          slot.texAspect = aspect;
        } catch {
          slot.hasTex = false;
        }
      };
      img.src = slot.product.rotundaImg || slot.product.images?.[0] || '';
    });
  };

  rebuildSlots();

  // Viewport sizing + mobile responsiveness
  let viewW = 1;
  let viewH = 1;
  let aspect = 16 / 9;
  const tanHalfFov = Math.tan(((FOV * 0.5) * Math.PI) / 180);

  const measure = () => {
    const mobile = window.innerWidth < 768;
    const desiredCount = mobile ? 6 : Math.min(10, Math.max(8, products.length));
    const currentLen = live.current.products.length;
    live.current.distance = mobile ? 75 : distance;
    if (currentLen !== desiredCount) {
      live.current.products = products.slice(0, desiredCount);
      texturesRequested = false;
      textures.forEach((t) => gl.deleteTexture(t));
      textures = [];
      rebuildSlots();
      if (isVisible) loadTexturesIfNeeded();
    }

    const rect = stage.getBoundingClientRect();
    viewW = Math.max(1, rect.width);
    viewH = Math.max(1, rect.height);
    const dprCap = mobile ? 1.5 : DPR_CAP;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    aspect = viewW / viewH;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  measure();
  const resizeObs = new ResizeObserver(measure);
  resizeObs.observe(stage);

  // Camera & ring physics state
  let yaw = 0;
  let vel = 0;
  let hoverBlend = 0;
  let isHovering = false;
  let isDragging = false;
  let startTheta = 0;
  let startYaw = 0;
  let lastTheta = 0;
  let lastMoveTime = 0;
  let dragStartX = 0;
  let dragStartY = 0;

  const getCamZ = () => Math.min(DIST_MAX, Math.max(0, live.current.distance / 100));

  // Ray-cylinder intersection returning { theta, worldY, hitSlot } for pointer drag & image click
  const rayCylinderHit = (clientX, clientY) => {
    const rect = stage.getBoundingClientRect();
    const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = 1 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2;
    const vx = nx * tanHalfFov * aspect;
    const vy = ny * tanHalfFov;
    const vz = -1.0;

    const uTilt = live.current.tilt;
    const cT = Math.cos(uTilt);
    const sT = Math.sin(uTilt);
    // Un-pitch around X axis
    const dx = vx;
    const dy = cT * vy + sT * vz;
    const dz = -sT * vy + cT * vz;

    const camZ = getCamZ();
    const a = dx * dx + dz * dz;
    const b = 2 * camZ * dz;
    const c = camZ * camZ - RADIUS * RADIUS;
    const disc = Math.max(0, b * b - 4 * a * c);
    const t = (-b + Math.sqrt(disc)) / Math.max(1e-6, 2 * a);

    const ix = t * dx;
    const iz = camZ + t * dz;
    const iy = t * dy;
    const theta = Math.atan2(ix, -iz);

    let hitSlot = null;
    if (t > 0.05 && Math.cos(theta) > -0.2) {
      hitSlot =
        panelSlots.find(
          (slot) => Math.abs(wrapPi(slot.centerAngle - yaw - theta)) <= slot.halfSpan && Math.abs(iy) <= slot.halfH
        ) || null;
    }
    return { theta, worldY: iy, hitSlot };
  };

  const screenTheta = (clientX, clientY) => rayCylinderHit(clientX, clientY).theta;

  const onPointerEnter = () => {
    isHovering = true;
  };
  const onPointerLeave = () => {
    isHovering = false;
    hoveredIndex = -1;
    stage.style.cursor = 'grab';
  };

  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    wasDragged = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startTheta = screenTheta(e.clientX, e.clientY);
    lastTheta = startTheta;
    startYaw = yaw;
    lastMoveTime = performance.now();
    vel = 0;
    stage.classList.add('is-dragging');
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      // ignore if synthetic event
    }
  };

  const onPointerMove = (e) => {
    if (!isDragging) {
      const { hitSlot } = rayCylinderHit(e.clientX, e.clientY);
      hoveredIndex = hitSlot ? hitSlot.index : -1;
      stage.style.cursor = hitSlot ? 'pointer' : 'grab';
      return;
    }
    const moved = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
    if (moved > 6) wasDragged = true;
    // On touch with predominantly vertical motion before horizontal commit, yield to scroll
    if (e.pointerType === 'touch' && !wasDragged && Math.abs(e.clientY - dragStartY) > Math.abs(e.clientX - dragStartX) + 4) {
      isDragging = false;
      stage.classList.remove('is-dragging');
      return;
    }

    const now = performance.now();
    const curTheta = screenTheta(e.clientX, e.clientY);
    const dTotal = wrapPi(curTheta - startTheta);
    yaw = wrapPi(startYaw - dTotal);

    const dtMs = Math.max(MOVE_DT_FLOOR, now - lastMoveTime);
    const stepTheta = wrapPi(curTheta - lastTheta);
    const rawVel = -stepTheta / (dtMs / 1000);
    vel = Math.max(-MAX_FLICK, Math.min(MAX_FLICK, rawVel));

    lastTheta = curTheta;
    lastMoveTime = now;
  };

  const onPointerUp = (e) => {
    if (!isDragging) return;
    isDragging = false;
    stage.classList.remove('is-dragging');
    try {
      if (stage.hasPointerCapture?.(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (!wasDragged) {
      const { hitSlot } = rayCylinderHit(e.clientX, e.clientY);
      if (hitSlot?.product?.slug) {
        const target = `/product/${hitSlot.product.slug}`;
        if (typeof onNavigate === 'function') onNavigate(target);
        else window.location.href = target;
      }
    } else {
      setTimeout(() => {
        wasDragged = false;
      }, 60);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      vel += 0.15 * live.current.cursor.damping;
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      vel -= 0.15 * live.current.cursor.damping;
    }
  };

  // Prevent anchor clicks immediately after a drag on stage
  const onStageClickCapture = (e) => {
    if (wasDragged) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  stage.addEventListener('pointerenter', onPointerEnter);
  stage.addEventListener('pointerleave', onPointerLeave);
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('pointercancel', onPointerUp);
  stage.addEventListener('keydown', onKeyDown);
  stage.addEventListener('click', onStageClickCapture, true);

  // Off-screen pause & lazy texture loading via IntersectionObserver
  let isVisible = false;
  let rafId = 0;
  let lastFrameTs = performance.now();
  let destroyed = false;

  const drawFrame = (now) => {
    if (destroyed) return;
    rafId = requestAnimationFrame(drawFrame);
    if (!isVisible) {
      lastFrameTs = now;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000));
    lastFrameTs = now;

    // Hover slowdown smoothing
    const targetHover = isHovering ? 1 : 0;
    hoverBlend += (targetHover - hoverBlend) * (1 - Math.exp(-8 * dt));

    if (!isDragging) {
      // Autonomous drift (0 when prefers-reduced-motion)
      const baseSpin = (live.current.speed / 50) * SPIN_AT_50;
      const driftMul = 1 - hoverBlend * (1 - live.current.cursor.hover);
      const drift = baseSpin * driftMul;

      // Exponential flick damping
      const damping = Math.max(0.5, live.current.cursor.damping);
      vel *= Math.exp(-damping * dt);
      if (Math.abs(vel) < 0.0005) vel = 0;

      yaw = wrapPi(yaw + (drift + vel) * dt);
    }

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);

    const camZ = getCamZ();
    const uTilt = live.current.tilt;
    const cT = Math.cos(uTilt);
    const sT = Math.sin(uTilt);

    gl.uniform1f(uniforms.uRadius, RADIUS);
    gl.uniform1f(uniforms.uYaw, yaw);
    gl.uniform1f(uniforms.uCamZ, camZ);
    gl.uniform1f(uniforms.uTilt, uTilt);
    gl.uniform1f(uniforms.uAspect, aspect);
    gl.uniform1f(uniforms.uTanHalfFov, tanHalfFov);

    const roundedRad = Math.min(0.18, (live.current.rounded / 100) * 1.4);
    gl.uniform1f(uniforms.uRounded, roundedRad);

    for (let i = 0; i < panelSlots.length; i++) {
      const slot = panelSlots[i];
      const targetColor = !isDragging && hoveredIndex === slot.index ? 1.0 : 0.0;
      slot.colorMix += (targetColor - slot.colorMix) * (1 - Math.exp(-10 * dt));

      gl.uniform1f(uniforms.uHalfH, slot.halfH);
      gl.uniform1f(uniforms.uPanelAspect, slot.panelAspect);
      gl.uniform1f(uniforms.uHoverColor, slot.colorMix);
      gl.uniform3fv(uniforms.uTint, slot.tint);

      if (slot.hasTex && slot.tex) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, slot.tex);
        gl.uniform1i(uniforms.uTex, 0);
        gl.uniform1f(uniforms.uHasTex, 1.0);
        gl.uniform1f(uniforms.uTexAspect, slot.texAspect);
      } else {
        gl.uniform1f(uniforms.uHasTex, 0.0);
        gl.uniform1f(uniforms.uTexAspect, slot.panelAspect);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, slot.vbo);
      gl.enableVertexAttribArray(aAngleLoc);
      gl.vertexAttribPointer(aAngleLoc, 1, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(aYLoc);
      gl.vertexAttribPointer(aYLoc, 1, gl.FLOAT, false, 16, 4);
      gl.enableVertexAttribArray(aUvLoc);
      gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 16, 8);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, slot.ibo);
      gl.drawElements(gl.TRIANGLES, slot.indexCount, gl.UNSIGNED_SHORT, 0);

    }
  };

  const intObs = new IntersectionObserver(
    (entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      isVisible = visible;
      if (visible) {
        lastFrameTs = performance.now();
        loadTexturesIfNeeded();
      }
    },
    { rootMargin: '180px 0px' }
  );
  intObs.observe(stage);

  rafId = requestAnimationFrame(drawFrame);

  // Clean unmount without calling loseContext()
  return () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    resizeObs.disconnect();
    intObs.disconnect();

    stage.removeEventListener('pointerenter', onPointerEnter);
    stage.removeEventListener('pointerleave', onPointerLeave);
    stage.removeEventListener('pointerdown', onPointerDown);
    stage.removeEventListener('pointermove', onPointerMove);
    stage.removeEventListener('pointerup', onPointerUp);
    stage.removeEventListener('pointercancel', onPointerUp);
    stage.removeEventListener('keydown', onKeyDown);
    stage.removeEventListener('click', onStageClickCapture, true);

    panelSlots.forEach((s) => {
      if (s.vbo) gl.deleteBuffer(s.vbo);
      if (s.ibo) gl.deleteBuffer(s.ibo);
    });
    textures.forEach((t) => gl.deleteTexture(t));
    if (program) gl.deleteProgram(program);
  };
}

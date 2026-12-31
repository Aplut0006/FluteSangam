import * as THREE from 'three';

export interface SkinTextureSet {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
}

/**
 * Deterministic PRNG for repeatable, organic skin pores, mottling, and creases.
 */
function createSeededRand(seedInit: number): () => number {
  let seed = seedInit;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/**
 * Generates high-detail dorsal human skin maps (albedo + bump + roughness)
 * with warm South Asian skin tone, micro-pores, subtle rosy joint blush, faint veins,
 * and realistic knuckle/PIP/DIP wrinkle bands.
 */
export function createHumanSkinTextures(): SkinTextureSet {
  const size = 512;

  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  // Rich warm natural skin gradient (subtle shift from warm knuckle tone to deeper wrist undertone)
  const baseGrad = cCtx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0.0, '#d2936b');
  baseGrad.addColorStop(0.28, '#cf8f66');
  baseGrad.addColorStop(0.65, '#c4835b');
  baseGrad.addColorStop(1.0, '#b5744e');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Mid-satin base roughness (~0.56 -> 143/255)
  rCtx.fillStyle = '#8f8f8f';
  rCtx.fillRect(0, 0, size, size);

  const rand = createSeededRand(2027);

  // Subtle subcutaneous mottling: warm capillary flush + slight olive/golden undertone variation
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 10 + rand() * 40;
    const mode = rand();
    const g = cCtx.createRadialGradient(x, y, 1, x, y, r);
    if (mode < 0.45) {
      g.addColorStop(0, 'rgba(188, 92, 68, 0.11)'); // warm rosy capillary blush
    } else if (mode < 0.8) {
      g.addColorStop(0, 'rgba(226, 178, 138, 0.08)'); // golden highlight mottle
    } else {
      g.addColorStop(0, 'rgba(98, 118, 108, 0.045)'); // ultra-subtle cool undertone vein hint
    }
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    // Slightly oilier / smoother patches for natural specular breakup
    const rg = rCtx.createRadialGradient(x, y, 1, x, y, r);
    rg.addColorStop(0, mode < 0.5 ? 'rgba(118,118,118,0.18)' : 'rgba(170,170,170,0.18)');
    rg.addColorStop(1, 'rgba(143,143,143,0)');
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Fine epidermal micro-pores & grain
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const pr = 0.55 + rand() * 1.1;
    const dark = rand() > 0.38;
    cCtx.fillStyle = dark ? 'rgba(104, 56, 34, 0.085)' : 'rgba(244, 204, 172, 0.055)';
    cCtx.fillRect(x, y, pr, pr);

    const bShade = dark ? 108 : 148;
    bCtx.fillStyle = `rgba(${bShade},${bShade},${bShade},0.25)`;
    bCtx.fillRect(x, y, pr, pr);
  }

  // Realistic grouped horizontal knuckle / joint crease bands
  const creaseBands = [0.22, 0.25, 0.44, 0.47, 0.50, 0.53, 0.74, 0.77];
  for (const cy of creaseBands) {
    const y = cy * size;
    cCtx.strokeStyle = 'rgba(116, 62, 38, 0.17)';
    cCtx.lineWidth = 1.6;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    for (let x = 0; x <= size; x += 18) {
      cCtx.lineTo(x, y + Math.sin(x * 0.04) * 1.8 + (rand() - 0.5) * 2.5);
    }
    cCtx.stroke();

    bCtx.strokeStyle = 'rgba(72, 72, 72, 0.42)';
    bCtx.lineWidth = 2.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    for (let x = 0; x <= size; x += 18) {
      bCtx.lineTo(x, y + Math.sin(x * 0.04) * 1.8 + (rand() - 0.5) * 2.5);
    }
    bCtx.stroke();

    // Fine raised bright edge beside each crease
    bCtx.strokeStyle = 'rgba(162, 162, 162, 0.22)';
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y + 2.2);
    for (let x = 0; x <= size; x += 18) {
      bCtx.lineTo(x, y + 2.2 + Math.sin(x * 0.04) * 1.8);
    }
    bCtx.stroke();

    // Creases are slightly rougher (more matte)
    rCtx.strokeStyle = 'rgba(182, 182, 182, 0.32)';
    rCtx.lineWidth = 3;
    rCtx.beginPath();
    rCtx.moveTo(0, y);
    rCtx.lineTo(size, y);
    rCtx.stroke();
  }

  // Subtle longitudinal skin striation
  for (let i = 0; i < 220; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 8 + rand() * 48;
    cCtx.fillStyle = 'rgba(138, 82, 54, 0.04)';
    cCtx.fillRect(x, y, 0.9, len);
  }

  const albedo = new THREE.CanvasTexture(cCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.needsUpdate = true;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.needsUpdate = true;

  return { albedo, bump, roughness };
}

/**
 * Generates authentic lighter, rosier inner palm skin textures with realistic major palm creases
 * (life line, head line, heart line, and wrist folds) for the viewer-facing Left Hand palm.
 */
export function createPalmarSkinTextures(): SkinTextureSet {
  const size = 512;

  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  // Warmer, rosier inner palm tone (palms are naturally lighter & slightly pinker than dorsal skin)
  const baseGrad = cCtx.createRadialGradient(size * 0.5, size * 0.5, 40, size * 0.5, size * 0.5, size * 0.62);
  baseGrad.addColorStop(0.0, '#d89b79');
  baseGrad.addColorStop(0.55, '#cf8f6c');
  baseGrad.addColorStop(1.0, '#bc7a56');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#9b9b9b';
  rCtx.fillRect(0, 0, size, size);

  const rand = createSeededRand(9012);

  // Rosy warm flush on thenar & hypothenar mounds + metacarpal cushions
  const pads = [
    { x: 0.25, y: 0.68, r: 120, col: 'rgba(196, 102, 82, 0.14)' },
    { x: 0.78, y: 0.66, r: 105, col: 'rgba(192, 98, 78, 0.12)' },
    { x: 0.50, y: 0.24, r: 150, col: 'rgba(198, 106, 84, 0.11)' },
    { x: 0.48, y: 0.52, r: 95, col: 'rgba(142, 86, 60, 0.11)' }, // subtle palm hollow shadow
  ];
  for (const p of pads) {
    const g = cCtx.createRadialGradient(p.x * size, p.y * size, 8, p.x * size, p.y * size, p.r);
    g.addColorStop(0, p.col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(p.x * size, p.y * size, p.r, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Fine papillary skin texture
  for (let i = 0; i < 4800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const dark = rand() > 0.45;
    cCtx.fillStyle = dark ? 'rgba(122, 68, 44, 0.06)' : 'rgba(242, 206, 182, 0.05)';
    cCtx.fillRect(x, y, 1.2, 0.9);
    const bv = dark ? 114 : 142;
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.2)`;
    bCtx.fillRect(x, y, 1.2, 0.9);
  }

  // Helper to paint soft organic palm crease onto both color & bump maps
  const drawCrease = (
    p0: [number, number],
    c1: [number, number],
    c2: [number, number],
    p1: [number, number],
    width: number,
    alpha: number
  ) => {
    cCtx.strokeStyle = `rgba(110, 56, 36, ${alpha})`;
    cCtx.lineWidth = width;
    cCtx.lineCap = 'round';
    cCtx.beginPath();
    cCtx.moveTo(p0[0] * size, p0[1] * size);
    cCtx.bezierCurveTo(c1[0] * size, c1[1] * size, c2[0] * size, c2[1] * size, p1[0] * size, p1[1] * size);
    cCtx.stroke();

    bCtx.strokeStyle = `rgba(54, 54, 54, ${Math.min(0.65, alpha * 1.9)})`;
    bCtx.lineWidth = width * 1.3;
    bCtx.lineCap = 'round';
    bCtx.beginPath();
    bCtx.moveTo(p0[0] * size, p0[1] * size);
    bCtx.bezierCurveTo(c1[0] * size, c1[1] * size, c2[0] * size, c2[1] * size, p1[0] * size, p1[1] * size);
    bCtx.stroke();
  };

  // Authentic major palmar flexion creases (Life line, Head line, Heart line, wrist fold)
  drawCrease([0.18, 0.42], [0.34, 0.56], [0.46, 0.72], [0.42, 0.90], 3.4, 0.34); // Life line
  drawCrease([0.20, 0.42], [0.40, 0.46], [0.62, 0.52], [0.80, 0.58], 2.8, 0.28); // Head line
  drawCrease([0.28, 0.28], [0.48, 0.32], [0.68, 0.34], [0.86, 0.29], 2.6, 0.26); // Heart line
  drawCrease([0.36, 0.88], [0.46, 0.64], [0.50, 0.48], [0.48, 0.32], 1.7, 0.16); // Fate hint
  drawCrease([0.26, 0.92], [0.44, 0.94], [0.60, 0.93], [0.74, 0.91], 3.0, 0.24); // Wrist crease

  const albedo = new THREE.CanvasTexture(cCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bCanvas);
  bump.needsUpdate = true;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.needsUpdate = true;

  return { albedo, bump, roughness };
}

/**
 * Generates a realistic curved fingernail texture (pink translucent bed + subtle lunula + ivory tip edge).
 */
export function createFingernailTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, '#f3e3d7'); // pale ivory free edge
  grad.addColorStop(0.17, '#f5e8de');
  grad.addColorStop(0.24, '#dfa092'); // crisp nail bed line
  grad.addColorStop(0.76, '#d18d80');
  grad.addColorStop(1.0, '#dfb0a4'); // cuticle border
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle vertical nail ridges for close-up realism
  for (let x = 8; x < 120; x += 6) {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, 0, 1.5, 128);
  }

  // Subtle crescent lunula near cuticle
  const lunula = ctx.createRadialGradient(64, 118, 4, 64, 118, 36);
  lunula.addColorStop(0, 'rgba(249, 236, 228, 0.72)');
  lunula.addColorStop(1, 'rgba(249, 236, 228, 0)');
  ctx.fillStyle = lunula;
  ctx.beginPath();
  ctx.arc(64, 118, 36, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds an anatomically tapered human phalanx oriented along +Z (origin at base joint -> tip at +length).
 * Slightly flattened vertically (oval palmar/dorsal cross section) with subtle flesh bulge in the middle.
 */
export function createPhalanxGeometry(
  length: number,
  baseRadius: number,
  tipRadius: number,
  isDistalTip = false
): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 18;

  if (isDistalTip) {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      let r: number;
      if (t < 0.72) {
        const u = t / 0.72;
        const bulge = Math.sin(u * Math.PI) * 0.085 * baseRadius;
        r = THREE.MathUtils.lerp(baseRadius, tipRadius, u) + bulge;
      } else {
        const u = (t - 0.72) / 0.28;
        r = tipRadius * Math.sqrt(Math.max(0.0001, 1 - u * u));
      }
      if (i === 0) r *= 0.88;
      points.push(new THREE.Vector2(Math.max(0.002, r), t * length));
    }
  } else {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const baseTaper = THREE.MathUtils.lerp(baseRadius, tipRadius, t);
      const jointBump =
        Math.exp(-Math.pow((t - 0.12) / 0.15, 2)) * baseRadius * 0.065 +
        Math.exp(-Math.pow((t - 0.88) / 0.15, 2)) * tipRadius * 0.055;
      const midBulge = Math.sin(t * Math.PI) * baseRadius * 0.038;
      const r = baseTaper + jointBump + midBulge;
      const roundedEnd = i === 0 || i === steps ? 0.86 : 1.0;
      points.push(new THREE.Vector2(Math.max(0.002, r * roundedEnd), t * length));
    }
  }

  const geo = new THREE.LatheGeometry(points, 22);
  geo.rotateX(Math.PI / 2);
  // Subtle natural oval cross section (wider horizontally, flatter dorsally/palmarly)
  geo.scale(1.06, 0.84, 1.0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a realistic arched curved fingernail plate sitting smoothly on the dorsal (+Y) side of the distal tip.
 */
export function createFingernailGeometry(length: number, widthRadius: number): THREE.BufferGeometry {
  const arcSpan = Math.PI * 0.64;
  const geo = new THREE.CylinderGeometry(
    widthRadius * 0.84,
    widthRadius * 0.79,
    length * 0.58,
    16,
    1,
    true,
    Math.PI - arcSpan / 2,
    arcSpan
  );
  // Align along +Z facing upward (+Y)
  geo.rotateX(Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const halfLen = (length * 0.58) / 2;
    const normZ = (z + halfLen) / (length * 0.58);
    const edgeRound = Math.sin(Math.min(1, Math.max(0.08, normZ)) * Math.PI * 0.88 + 0.12);
    pos.setX(i, x * (0.72 + 0.3 * edgeRound));
    pos.setY(i, y * 0.78 + Math.sin(normZ * Math.PI) * 0.009);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an upright anatomically sculpted human palm oriented in the XY plane
 * (knuckles at +Y, wrist at -Y, facing +Z toward viewer).
 * Supports molding realistic thenar thumb eminence + palmar cup (for the visible Left Hand palm)
 * or convex dorsal metacarpal arch with subtle tendon ridges (for the visible Right Hand back).
 */
export function createUprightPalmGeometry(
  width: number,
  height: number,
  thickness: number,
  variant: 'left-palm-front' | 'right-dorsal-front'
): THREE.BufferGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const shape = new THREE.Shape();

  // Contoured anatomical silhouette (thumb always on -X side for both Left-palm-front and Right-dorsal-front!)
  shape.moveTo(-hw * 0.52, -hh * 0.96); // wrist left (radial)
  shape.bezierCurveTo(-hw * 0.92, -hh * 0.70, -hw * 1.12, -hh * 0.25, -hw * 1.04, hh * 0.22); // fleshy thumb mound sweep
  shape.bezierCurveTo(-hw * 0.98, hh * 0.62, -hw * 0.84, hh * 0.90, -hw * 0.50, hh * 0.98); // index knuckle shoulder
  shape.bezierCurveTo(-hw * 0.12, hh * 1.04, hw * 0.36, hh * 1.00, hw * 0.78, hh * 0.82); // middle/ring knuckle arch
  shape.bezierCurveTo(hw * 1.04, hh * 0.68, hw * 1.04, hh * 0.10, hw * 0.94, -hh * 0.35); // pinky edge (hypothenar)
  shape.bezierCurveTo(hw * 0.86, -hh * 0.72, hw * 0.68, -hh * 0.90, hw * 0.48, -hh * 0.96); // wrist right (ulnar)
  shape.bezierCurveTo(hw * 0.20, -hh * 1.02, -hw * 0.22, -hh * 1.02, -hw * 0.52, -hh * 0.96); // wrist base

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.66,
    bevelSize: 0.088,
    bevelSegments: 6,
    curveSegments: 24,
  });

  geo.center();

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = x / Math.max(0.1, hw); // -1 = thumb side, +1 = pinky side
    const ny = y / Math.max(0.1, hh); // -1 = wrist, +1 = knuckles

    if (variant === 'left-palm-front') {
      // Sculpt inner palm facing +Z: bulging thenar thumb mound on -X, subtle hypothenar pad on +X, gentle central hollow
      const thenar =
        Math.exp(-Math.pow((nx + 0.54) / 0.46, 2) - Math.pow((ny + 0.26) / 0.52, 2)) * 0.12;
      const hypothenar =
        Math.exp(-Math.pow((nx - 0.62) / 0.36, 2) - Math.pow((ny + 0.28) / 0.56, 2)) * 0.065;
      const cup =
        -Math.exp(-Math.pow(nx / 0.52, 2) - Math.pow((ny - 0.08) / 0.46, 2)) * 0.048;
      const frontMask = z > 0 ? 1 : -0.35;
      pos.setZ(i, z + (thenar + hypothenar + cup) * frontMask);
    } else {
      // Sculpt dorsal back of hand facing +Z: gentle convex arch + subtle raised metacarpal tendon contours
      const dorsalArch = (1 - nx * nx * 0.48) * 0.065;
      const tendons =
        (Math.exp(-Math.pow((nx + 0.44) / 0.12, 2)) +
          Math.exp(-Math.pow((nx + 0.06) / 0.12, 2)) +
          Math.exp(-Math.pow((nx - 0.34) / 0.12, 2)) +
          Math.exp(-Math.pow((nx - 0.68) / 0.11, 2))) *
        Math.max(0, 1 - Math.abs(ny) * 0.7) *
        0.024;
      const frontMask = z > 0 ? 1 : -0.25;
      pos.setZ(i, z + (dorsalArch + tendons) * frontMask);
    }
  }

  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const spanX = Math.max(0.001, bb.max.x - bb.min.x);
  const spanY = Math.max(0.001, bb.max.y - bb.min.y);
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - bb.min.x) / spanX, (pos.getY(i) - bb.min.y) / spanY);
  }
  uv.needsUpdate = true;

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a smoothly tapered organic wrist flowing down into the forearm along -Y
 * (origin at wrist crease -> extends downward away from the palm).
 */
export function createWristForearmGeometry(
  length: number,
  wristRadius: number,
  forearmRadius: number
): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const base = THREE.MathUtils.lerp(wristRadius, forearmRadius, Math.pow(t, 0.85));
    const muscle = Math.sin(t * Math.PI * 0.9) * forearmRadius * 0.1;
    const r = Math.max(0.01, base + muscle);
    points.push(new THREE.Vector2(r, -t * length));
  }
  const geo = new THREE.LatheGeometry(points, 24);
  // Slightly wider across X than Z like a real human wrist/forearm
  geo.scale(1.16, 1.0, 0.72);
  geo.computeVertexNormals();
  return geo;
}

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  INK,
  SY,
  OUTLINE_BIG,
  OUTLINE_MED,
  OUTLINE_SMALL,
  FONT_DISPLAY,
  FONT_JP,
  toon,
  basic,
  box,
  rbox,
  cyl,
  plane,
  canvasTexture,
  setText,
  fitText,
  roundRectPath,
  drawStar,
  starPath,
  extrudeXZ,
  addMesh,
} from './utils.js';
import {
  createAsphaltTexture,
  createSidewalkTexture,
  createTactileTexture,
  createManholeTexture,
  createDrainTexture,
  createPuddleDecalTexture,
} from './textures.js';

/* ------------------------------------------------------------------ */
/*  Small helpers                                                      */
/* ------------------------------------------------------------------ */

function groundQuad(parent, width, depth, material, opts = {}) {
  const geo = new THREE.PlaneGeometry(width, depth);
  geo.rotateX(-Math.PI / 2);
  const m = addMesh(parent, geo, material, {
    pos: [opts.x ?? 0, opts.y ?? 0, opts.z ?? 0],
    cast: false,
    receive: opts.receive ?? true,
    renderOrder: opts.renderOrder ?? 0,
  });
  if (opts.yaw) m.rotation.y = opts.yaw;
  if (opts.name) m.name = opts.name;
  return m;
}

function paintRectsGeometry(rects, y) {
  const geos = [];
  for (const r of rects) {
    const w = r.w;
    const d = r.d;
    const g = new THREE.PlaneGeometry(w, d);
    g.rotateX(-Math.PI / 2);
    g.translate(r.x, y, r.z);
    geos.push(g);
  }
  return mergeGeometries(geos, false);
}

function addPaint(group, rects, material, y = 0.012) {
  const geo = paintRectsGeometry(rects, y);
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.name = 'road-paint';
  group.add(mesh);
  return mesh;
}

function roadTextTexture(text, opts = {}) {
  const { width = 1024, height = 384, color = '#e4edf8', weight = 800, font = FONT_JP, stretch = 1.35, size = 230 } = opts;
  return canvasTexture(width, height, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(stretch, 1);
    setText(ctx, text, 0, 6, { font, weight, size, color, align: 'center', baseline: 'middle' });
    ctx.restore();
  });
}

/* ------------------------------------------------------------------ */
/*  Base plinth                                                        */
/* ------------------------------------------------------------------ */

function buildBase(world) {
  const plinthBottomMat = toon(0x0c1425);
  const plinthMat = toon(0x1d2a43);
  const brassMat = toon(0xb7975e, { emissive: 0x241b0d, emissiveIntensity: 0.3 });
  const groundSideMat = toon(0x3a4962);

  rbox(world, 12.18, 0.2, 12.18, 0.055, plinthBottomMat, {
    pos: [0, -0.72, 0],
    segments: 3,
    outline: OUTLINE_BIG,
    cast: false,
    name: 'plinth-bottom',
  });
  rbox(world, 12.03, 0.48, 12.03, 0.075, plinthMat, {
    pos: [0, -0.38, 0],
    segments: 4,
    outline: OUTLINE_BIG,
    cast: false,
    name: 'plinth-main',
  });
  // thin brass inlay bands
  box(world, 12.045, 0.028, 12.045, brassMat, { pos: [0, -0.59, 0], cast: false, receive: false });
  box(world, 12.045, 0.02, 12.045, brassMat, { pos: [0, -0.165, 0], cast: false, receive: false });
  // cross-section ground slab
  rbox(world, 11.985, 0.14, 11.985, 0.018, groundSideMat, {
    pos: [0, -0.07, 0],
    segments: 2,
    cast: false,
    outline: 0,
    name: 'plinth-ground',
  });

  // engraved collectible plaque on the front face
  const plaqueTex = canvasTexture(768, 200, (ctx, w, h) => {
    ctx.fillStyle = '#132038';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d9b56e';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = 'rgba(217,181,110,.34)';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, w - 44, h - 44);
    // star emblem
    const g = ctx.createLinearGradient(50, 30, 150, 170);
    g.addColorStop(0, '#ffe1a1');
    g.addColorStop(1, '#b88a43');
    drawStar(ctx, 100, h / 2, 52, 22, g);
    setText(ctx, 'HOSHI MART', 178, 86, { font: FONT_DISPLAY, weight: 400, size: 56, color: '#f5d594' });
    setText(ctx, '雨夜の街角  ·  RAINY NIGHT CORNER', 180, 132, { font: FONT_JP, weight: 700, size: 25, color: '#c9d7ea', letterSpacing: 1.5 });
    setText(ctx, 'COLLECTIBLE DIORAMA  ·  1 / 35', 180, 170, { font: FONT_JP, weight: 700, size: 18, color: '#7e94b3', letterSpacing: 2.5 });
    drawStar(ctx, w - 70, h / 2, 26, 11, 'rgba(245,213,148,.6)');
  });
  box(world, 1.02, 0.28, 0.028, toon(0x0b1220), { pos: [1.4, -0.37, 6.018], cast: false });
  plane(world, 0.96, 0.25, basic(0xffffff, { map: plaqueTex, toneMapped: false }), {
    pos: [1.4, -0.37, 6.034],
  });
  // tiny brass corner studs under the plaque
  for (const x of [0.84, 1.96]) cyl(world, 0.028, 0.028, 0.025, brassMat, { pos: [x, -0.37, 6.035], rot: [Math.PI / 2, 0, 0], segments: 12, cast: false });
}

/* ------------------------------------------------------------------ */
/*  Road surface + sidewalks                                           */
/* ------------------------------------------------------------------ */

function buildGround(world) {
  const asphalt = createAsphaltTexture();
  asphalt.repeat.set(2.1, 2.1);
  const roadMat = toon(0xffffff, { map: asphalt });
  const road = addMesh(world, new THREE.PlaneGeometry(11.985, 11.985).rotateX(-Math.PI / 2), roadMat, {
    pos: [0, 0.003, 0],
    cast: false,
    receive: true,
    name: 'road',
  });

  const sidewalkTex = createSidewalkTexture();
  const sidewalkTopMat = toon(0xffffff, { map: sidewalkTex, side: THREE.DoubleSide });
  const sidewalkSideMat = toon(0x76839d, { side: THREE.DoubleSide });

  const innerShape = new THREE.Shape();
  innerShape.moveTo(-5.98, -5.98);
  innerShape.lineTo(3.2, -5.98);
  innerShape.lineTo(3.2, 1.15);
  innerShape.absarc(2.45, 1.15, 0.75, 0, Math.PI / 2, false);
  innerShape.lineTo(-5.98, 1.9);
  innerShape.closePath();
  extrudeXZ(world, innerShape, SY, 0.1, [sidewalkTopMat, sidewalkSideMat], {
    cast: false,
    receive: true,
    name: 'sidewalk-inner',
  });

  const outerShape = new THREE.Shape();
  outerShape.moveTo(5.0, -5.98);
  outerShape.lineTo(5.98, -5.98);
  outerShape.lineTo(5.98, 5.98);
  outerShape.lineTo(-5.98, 5.98);
  outerShape.lineTo(-5.98, 5.0);
  outerShape.lineTo(5.0, 5.0);
  outerShape.closePath();
  extrudeXZ(world, outerShape, SY, 0.1, [sidewalkTopMat, sidewalkSideMat], {
    cast: false,
    receive: true,
    name: 'sidewalk-outer',
  });

  return { road };
}

/* ------------------------------------------------------------------ */
/*  Curbs                                                              */
/* ------------------------------------------------------------------ */

function sectorShape(cx, cz, innerR, outerR, startAngle, endAngle, clockwise = false) {
  const shape = new THREE.Shape();
  shape.absarc(cx, cz, outerR, startAngle, endAngle, clockwise);
  shape.absarc(cx, cz, innerR, endAngle, startAngle, !clockwise);
  shape.closePath();
  return shape;
}

function buildCurbs(world) {
  const curbMat = toon(0xb9c5da, { side: THREE.DoubleSide });
  const curbDarkMat = toon(0x8f9bb4, { side: THREE.DoubleSide });
  const h = 0.145;
  const y = h / 2;

  // inner block curbs (store side)
  box(world, 8.43, h, 0.1, curbMat, { pos: [-1.765, y, 1.87], outline: OUTLINE_MED, cast: false });
  box(world, 0.1, h, 7.13, curbMat, { pos: [3.17, y, -2.415], outline: OUTLINE_MED, cast: false });
  extrudeXZ(world, sectorShape(2.45, 1.15, 0.75, 0.85, 0, Math.PI / 2, false), h, h, curbMat, {
    outline: OUTLINE_MED,
    cast: false,
    name: 'curb-corner-inner',
  });

  // far curbs
  box(world, 11.01, h, 0.1, curbDarkMat, { pos: [-0.475, y, 5.07], outline: OUTLINE_MED, cast: false });
  box(world, 0.1, h, 11.01, curbDarkMat, { pos: [5.07, y, -0.475], outline: OUTLINE_MED, cast: false });
  // square corner block where the two far kerbs meet
  box(world, 0.14, h, 0.14, curbDarkMat, { pos: [5.07, y, 5.07], outline: 0, cast: false });
}

/* ------------------------------------------------------------------ */
/*  Road markings                                                      */
/* ------------------------------------------------------------------ */

function buildMarkings(world) {
  const whiteMat = toon(0xe3ebf6, { emissive: 0x223149, emissiveIntensity: 0.55 });
  const yellowMat = toon(0xe0ad4c, { emissive: 0x2c1f0a, emissiveIntensity: 0.4 });

  const white = [];
  // crosswalk across the front road
  for (let i = 0; i < 5; i++) {
    white.push({ x: -0.15 + i * 0.36, z: 3.48, w: 0.28, d: 2.62 });
  }
  // crosswalk across the side road
  for (let i = 0; i < 5; i++) {
    white.push({ x: 4.12, z: -0.02 + i * 0.36, w: 1.5, d: 0.27 });
  }
  // stop lines
  white.push({ x: -0.86, z: 2.68, w: 0.2, d: 1.4 });
  white.push({ x: 3.67, z: -0.47, w: 0.82, d: 0.2 });
  // front road centre dashes
  for (let i = 0; i < 5; i++) {
    white.push({ x: -5.45 + i * 0.82, z: 3.53, w: 0.48, d: 0.075 });
  }
  // side road centre dashes
  for (let i = 0; i < 6; i++) {
    white.push({ x: 4.1, z: -5.45 + i * 0.72, w: 0.07, d: 0.42 });
  }
  // parking bay (front-left)
  white.push({ x: -5.68, z: 2.69, w: 0.075, d: 1.38 });
  white.push({ x: -4.14, z: 2.69, w: 0.075, d: 1.38 });
  white.push({ x: -4.91, z: 2.0, w: 1.54, d: 0.075 });
  // parking bay wheel stop stripe
  white.push({ x: -4.91, z: 2.24, w: 1.05, d: 0.06 });

  addPaint(world, white, whiteMat, 0.011);

  const yellow = [];
  // no-parking / curb-side caution line segments around the corner
  yellow.push({ x: -2.15, z: 1.98, w: 2.3, d: 0.05 });
  yellow.push({ x: 3.42, z: -2.4, w: 0.05, d: 2.2 });
  addPaint(world, yellow, yellowMat, 0.011);

  // STOP road lettering
  const stopTex = roadTextTexture('止まれ', { size: 250 });
  const stopMat = new THREE.MeshBasicMaterial({
    map: stopTex,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    toneMapped: true,
  });
  groundQuad(world, 1.92, 0.72, stopMat, { x: -2.1, y: 0.014, z: 2.72, yaw: 0, receive: false, renderOrder: 1 });

  const stopTex2 = roadTextTexture('止まれ', { size: 240 });
  const stopMat2 = new THREE.MeshBasicMaterial({ map: stopTex2, transparent: true, opacity: 0.9, depthWrite: false });
  groundQuad(world, 1.55, 0.6, stopMat2, { x: 3.67, y: 0.014, z: -1.42, yaw: Math.PI / 2, receive: false, renderOrder: 1 });

  // P in the parking bay
  const pTex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    setText(ctx, 'P', w / 2, h / 2 + 28, { font: FONT_DISPLAY, weight: 400, size: 430, color: '#e4edf8', align: 'center', baseline: 'middle' });
  });
  const pMat = new THREE.MeshBasicMaterial({ map: pTex, transparent: true, opacity: 0.93, depthWrite: false });
  groundQuad(world, 0.84, 0.84, pMat, { x: -4.9, y: 0.014, z: 2.78, yaw: 0, receive: false, renderOrder: 1 });

  // manhole covers
  const manholeTex = createManholeTexture();
  const manholeMat = new THREE.MeshBasicMaterial({ map: manholeTex, transparent: true, alphaTest: 0.45 });
  groundQuad(world, 0.76, 0.76, manholeMat, { x: 2.42, y: 0.016, z: 4.18, yaw: 0.4, receive: false, renderOrder: 1 });
  groundQuad(world, 0.76, 0.76, manholeMat, { x: 4.4, y: 0.016, z: -2.95, yaw: -0.5, receive: false, renderOrder: 1 });
}

/* ------------------------------------------------------------------ */
/*  Curbside gutters, grates, tactile paving, puddles                  */
/* ------------------------------------------------------------------ */

function buildDrainage(world) {
  const gutterMat = toon(0x0c1526, { emissive: 0x08101f, emissiveIntensity: 0.2 });
  // darker wet gutters hugging the curbs
  groundQuad(world, 8.1, 0.12, gutterMat, { x: -1.9, y: 0.008, z: 1.985, receive: false });
  groundQuad(world, 0.12, 7.0, gutterMat, { x: 3.30, y: 0.008, z: -2.35, receive: false });
  groundQuad(world, 11.1, 0.12, gutterMat, { x: 0.0, y: 0.008, z: 4.94, receive: false });
  groundQuad(world, 0.12, 10.9, gutterMat, { x: 5.07, y: 0.008, z: -0.4, receive: false });

  const drainTex = createDrainTexture();
  const drainMat = new THREE.MeshBasicMaterial({ map: drainTex });
  const drains = [
    { x: -4.35, z: 1.985, yaw: 0 },
    { x: -1.25, z: 1.985, yaw: 0 },
    { x: 1.62, z: 1.985, yaw: 0 },
    { x: 3.3, z: -3.15, yaw: Math.PI / 2 },
    { x: 3.3, z: -0.85, yaw: Math.PI / 2 },
    { x: 2.35, z: 4.94, yaw: 0 },
    { x: -3.0, z: 4.94, yaw: 0 },
  ];
  for (const d of drains) {
    groundQuad(world, d.yaw === 0 ? 0.64 : 0.18, d.yaw === 0 ? 0.18 : 0.64, drainMat, {
      x: d.x,
      y: 0.018,
      z: d.z,
      receive: false,
    });
    // raised rim frame
    const rimMat = toon(0x8090ab);
    if (d.yaw === 0) {
      box(world, 0.7, 0.024, 0.04, rimMat, { pos: [d.x, 0.022, d.z - 0.095], cast: false });
      box(world, 0.7, 0.024, 0.04, rimMat, { pos: [d.x, 0.022, d.z + 0.095], cast: false });
    } else {
      box(world, 0.04, 0.024, 0.7, rimMat, { pos: [d.x - 0.095, 0.022, d.z], cast: false });
      box(world, 0.04, 0.024, 0.7, rimMat, { pos: [d.x + 0.095, 0.022, d.z], cast: false });
    }
  }

  // wheel stop in the parking bay
  rbox(world, 0.92, 0.1, 0.16, 0.04, toon(0x8b97af), { pos: [-4.9, 0.06, 2.3], outline: OUTLINE_SMALL, cast: false });
}

function buildTactilePaving(world) {
  const dotTexH = createTactileTexture('dots');
  const dotTexV = dotTexH.clone();
  dotTexH.wrapS = dotTexH.wrapT = THREE.RepeatWrapping;
  dotTexV.wrapS = dotTexV.wrapT = THREE.RepeatWrapping;
  dotTexH.repeat.set(5, 1);
  dotTexV.repeat.set(1, 5);
  dotTexH.needsUpdate = true;
  dotTexV.needsUpdate = true;
  const matH = toon(0xffffff, { map: dotTexH, emissive: 0x2a1c00, emissiveIntensity: 0.6 });
  const matV = toon(0xffffff, { map: dotTexV, emissive: 0x2a1c00, emissiveIntensity: 0.6 });

  // landings at the store-side corner
  groundQuad(world, 1.76, 0.4, matH, { x: 0.57, y: SY + 0.006, z: 1.49, receive: true });
  groundQuad(world, 0.3, 1.76, matV, { x: 2.68, y: SY + 0.006, z: 0.71, receive: true });
  // landings on the far sides
  groundQuad(world, 1.76, 0.34, matH, { x: 0.57, y: SY + 0.006, z: 5.23, receive: true });
  groundQuad(world, 0.34, 1.76, matV, { x: 5.23, y: SY + 0.006, z: 0.71, receive: true });
}

function buildSidewalkPuddles(world) {
  const texA = createPuddleDecalTexture('#a6dcff');
  const texB = createPuddleDecalTexture('#ffd9a0');
  const matA = new THREE.MeshBasicMaterial({ map: texA, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: true });
  const matB = new THREE.MeshBasicMaterial({ map: texB, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: true });
  const puddles = [
    { x: -2.32, z: 1.38, w: 1.45, d: 0.62, yaw: 0.12, m: matA },
    { x: -0.12, z: 1.15, w: 0.95, d: 0.42, yaw: -0.22, m: matA },
    { x: 2.43, z: -0.34, w: 1.25, d: 0.62, yaw: 0.35, m: matB },
    { x: 2.55, z: 1.58, w: 1.0, d: 0.46, yaw: -0.1, m: matA },
    { x: 3.75, z: 5.44, w: 1.5, d: 0.58, yaw: 0.08, m: matA },
    { x: -4.22, z: 0.32, w: 0.7, d: 0.44, yaw: 0.4, m: matB },
  ];
  for (const p of puddles) {
    groundQuad(world, p.w, p.d, p.m, { x: p.x, y: SY + 0.008, z: p.z, yaw: p.yaw, receive: false, renderOrder: 2 });
  }
}

/* ------------------------------------------------------------------ */

export function buildStreet(world) {
  buildBase(world);
  buildGround(world);
  buildCurbs(world);
  buildMarkings(world);
  buildDrainage(world);
  buildTactilePaving(world);
  buildSidewalkPuddles(world);
}

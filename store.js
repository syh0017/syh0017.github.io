import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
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
  tube,
  tubeCurve,
  plane,
  canvasTexture,
  setText,
  fitText,
  roundRectPath,
  drawStar,
  drawCan,
  drawBottle,
  starGeometry,
  addMesh,
  addOutline,
  addGlow,
  addPointLight,
  makeRng,
} from './utils.js';
import { createGlassShineTexture, createPuddleDecalTexture } from './textures.js';
import {
  storeSignTexture,
  sideSignTexture,
  entranceMatTexture,
  windowNeonTexture,
  windowPosterTexture,
  doorStickerTexture,
  servicePlateTexture,
  aisleSignTexture,
  coolerHeaderTexture,
} from './signage.js';
import { createACUnit, createCrate, createPottedPlant } from './props.js';

/* ------------------------------------------------------------------ */
/*  Layout constants                                                   */
/* ------------------------------------------------------------------ */

export const STORE = {
  x0: -3.8,
  x1: 1.35,
  z0: -3.85,
  z1: 0.05,
  wallTop: 3.28,
  roofTop: 3.38,
  ceiling: 2.39,
  floor: 0.14,
  winTop: 2.24,
  signY: 2.79,
};

const FLOOR = STORE.floor;

function lit(color, boost = 1.12, params = {}) {
  const m = new THREE.MeshBasicMaterial({ color, ...params });
  m.color.multiplyScalar(boost);
  return m;
}

function fillRound(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 0) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

/* ------------------------------------------------------------------ */
/*  Interior textures                                                  */
/* ------------------------------------------------------------------ */

function interiorFloorTexture() {
  const tex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f6e7c8';
    ctx.fillRect(0, 0, w, h);
    const cell = w / 4;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const a = (i + j) % 2 === 0 ? '#f8ebd0' : '#f0deb9';
        ctx.fillStyle = a;
        ctx.fillRect(i * cell + 2, j * cell + 2, cell - 4, cell - 4);
        ctx.strokeStyle = 'rgba(160,120,70,.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(i * cell + 1, j * cell + 1, cell - 2, cell - 2);
        ctx.fillStyle = 'rgba(255,255,255,.16)';
        ctx.fillRect(i * cell + 10, j * cell + 10, cell - 20, 7);
      }
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.8, 2.2);
  return tex;
}

function sideWindowTexture() {
  return canvasTexture(512, 640, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fff5d8');
    g.addColorStop(1, '#efd6a9');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // back shelves
    for (let r = 0; r < 3; r++) {
      const y = 190 + r * 142;
      ctx.fillStyle = '#e4c28f';
      ctx.fillRect(24, y, w - 48, 11);
      ctx.fillStyle = 'rgba(90,60,30,.16)';
      ctx.fillRect(24, y + 11, w - 48, 8);
      const cols = ['#ff7f6f', '#ffc24a', '#66cda5', '#4aa6e8', '#a77cff', '#f47ab3', '#fff8e8'];
      for (let c = 0; c < 9; c++) {
        ctx.fillStyle = cols[(c + r * 2) % cols.length];
        const bh = 70 + ((c * 13 + r * 17) % 32);
        roundRectPath(ctx, 44 + c * 47, y - bh, 34, bh, 10);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.42)';
        ctx.fillRect(48 + c * 47, y - bh + 10, 6, bh - 18);
      }
    }
    // hanging star
    drawStar(ctx, 418, 104, 40, 17, '#14968e');
    setText(ctx, 'HOSHI MART', 48, 110, { font: FONT_DISPLAY, weight: 400, size: 42, color: '#165064', baseline: 'middle' });
    // potted plant silhouette on sill
    ctx.fillStyle = '#7d4d32';
    ctx.fillRect(62, h - 116, 74, 58);
    ctx.fillStyle = '#2f7d60';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(100 + Math.cos(i * 1.3) * 38, h - 150 - i * 15, 28, 58, i * 0.6 - 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // glass shine
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.45);
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.fillRect(-90, -h, 58, h * 2);
    ctx.fillRect(-10, -h, 18, h * 2);
    ctx.restore();
    ctx.fillStyle = 'rgba(40,40,60,.2)';
    ctx.fillRect(0, 0, w, 14);
    ctx.fillRect(0, h - 14, w, 14);
  });
}

function counterBackTexture() {
  return canvasTexture(768, 640, (ctx, w, h) => {
    ctx.fillStyle = '#3c2c2c';
    ctx.fillRect(0, 0, w, h);
    // header
    ctx.fillStyle = '#1c1517';
    ctx.fillRect(0, 0, w, 86);
    setText(ctx, 'TOBACCO  ·  切手  ·  はがき', w / 2, 46, { font: FONT_JP, weight: 800, size: 31, color: '#ffe1a8', align: 'center', baseline: 'middle', letterSpacing: 2 });
    const cols = ['#f5f1e8', '#e64f4f', '#3288d8', '#f2b63a', '#4caf86', '#c18bdd', '#f08cae', '#94b9d8', '#f6f1e6', '#e76743'];
    const rows = 5;
    const packs = 8;
    for (let r = 0; r < rows; r++) {
      const y = 112 + r * 102;
      ctx.fillStyle = '#dcd2c0';
      ctx.fillRect(18, y + 72, w - 36, 8);
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillRect(18, y + 80, w - 36, 6);
      for (let c = 0; c < packs; c++) {
        const x = 30 + c * 89;
        const col = cols[(c * 3 + r * 2) % cols.length];
        ctx.fillStyle = col;
        roundRectPath(ctx, x, y, 70, 68, 6);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.fillRect(x + 8, y + 8, 54, 18);
        ctx.fillStyle = 'rgba(0,0,0,.24)';
        ctx.fillRect(x + 10, y + 36, 50, 7);
        ctx.fillStyle = 'rgba(255,255,255,.32)';
        ctx.fillRect(x + 8, y + 48, 20, 12);
      }
    }
    // small price tags
    for (let c = 0; c < packs; c++) {
      ctx.fillStyle = '#fff7df';
      ctx.fillRect(32 + c * 89, 92, 32, 16);
    }
  });
}

function registerScreenTexture() {
  return canvasTexture(384, 256, (ctx, w, h) => {
    ctx.fillStyle = '#112737';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#163e52';
    ctx.fillRect(0, 0, w, 62);
    setText(ctx, 'HOSHI POS', 22, 32, { font: FONT_DISPLAY, weight: 400, size: 30, color: '#8ee8ff', baseline: 'middle' });
    setText(ctx, '¥ 580', w - 24, 146, { font: FONT_DISPLAY, weight: 400, size: 78, color: '#b6ffcb', align: 'right', baseline: 'middle' });
    setText(ctx, 'おにぎり ×1   ¥140', 28, 198, { font: FONT_JP, weight: 700, size: 26, color: '#a8c6d8', baseline: 'middle' });
    setText(ctx, 'からあげ ×1   ¥240', 28, 232, { font: FONT_JP, weight: 700, size: 26, color: '#a8c6d8', baseline: 'middle' });
    ctx.strokeStyle = '#55d7f3';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);
  });
}

/* ------------------------------------------------------------------ */
/*  Bottle geometry                                                    */
/* ------------------------------------------------------------------ */

function bottleGeometry() {
  const parts = [];
  let g = new THREE.CylinderGeometry(0.5, 0.5, 0.66, 8, 1);
  g.translate(0, 0.33, 0);
  parts.push(g);
  g = new THREE.CylinderGeometry(0.21, 0.5, 0.22, 8, 1);
  g.translate(0, 0.77, 0);
  parts.push(g);
  g = new THREE.CylinderGeometry(0.21, 0.21, 0.16, 8, 1);
  g.translate(0, 0.96, 0);
  parts.push(g);
  g = new THREE.CylinderGeometry(0.25, 0.25, 0.07, 8, 1);
  g.translate(0, 1.065, 0);
  parts.push(g);
  const merged = mergeGeometries(parts, false);
  merged.scale(1, 1 / 1.1, 1);
  return merged;
}

/* ------------------------------------------------------------------ */
/*  Shell, roof and facade walls                                       */
/* ------------------------------------------------------------------ */

function buildShell(g) {
  const cream = toon(0xf1e4ce);
  const mint = toon(0x7bd2c4);
  const deepTeal = toon(0x194b5b);
  const roofMat = toon(0x4c5a78);
  const white = toon(0xf8f1e4);
  const { x0, x1, z0, z1, wallTop, floor } = STORE;
  const cx = (x0 + x1) / 2;

  // structural walls
  box(g, x1 - x0, wallTop - SY, 0.14, cream, { pos: [cx, (wallTop + SY) / 2, z0 + 0.07], outline: OUTLINE_MED, name: 'wall-back' });
  box(g, 0.14, wallTop - SY, z1 - z0, cream, { pos: [x0 + 0.07, (wallTop + SY) / 2, (z0 + z1) / 2], outline: OUTLINE_MED, name: 'wall-left' });
  box(g, 0.14, wallTop - SY, z1 - z0, cream, { pos: [x1 - 0.07, (wallTop + SY) / 2, (z0 + z1) / 2], outline: OUTLINE_MED, name: 'wall-right' });

  // front wall pieces
  box(g, 0.24, STORE.winTop - SY, 0.14, cream, { pos: [x0 + 0.12, (STORE.winTop + SY) / 2, z1 - 0.07], outline: OUTLINE_MED, name: 'pillar-left' });
  box(g, 0.2, STORE.winTop - SY, 0.14, cream, { pos: [-0.52, (STORE.winTop + SY) / 2, z1 - 0.07], outline: OUTLINE_MED, name: 'post-center' });
  box(g, 0.21, STORE.winTop - SY, 0.14, cream, { pos: [x1 - 0.105, (STORE.winTop + SY) / 2, z1 - 0.07], outline: OUTLINE_MED, name: 'pier-right' });
  box(g, x1 - x0, wallTop - STORE.winTop, 0.14, cream, { pos: [cx, (wallTop + STORE.winTop) / 2, z1 - 0.07], outline: OUTLINE_MED, name: 'header-front' });
  box(g, 2.94, 0.24, 0.16, deepTeal, { pos: [-2.09, 0.22, z1 - 0.02], outline: OUTLINE_MED, name: 'sill-window' });
  // cream trim on the window sill lip
  box(g, 2.98, 0.035, 0.2, white, { pos: [-2.09, 0.352, z1 - 0.005], outline: 0, cast: false });

  // right wall wainscot + accents
  box(g, 0.04, 0.92, 3.9, mint, { pos: [x1 + 0.018, 0.57, -1.9], outline: 0, cast: false });
  box(g, 0.035, 0.13, 3.9, deepTeal, { pos: [x1 + 0.018, 3.16, -1.9], outline: 0, cast: false });
  for (const z of [-2.25, -0.72, -3.55]) {
    box(g, 0.022, 2.05, 0.03, toon(0xe3d4bc), { pos: [x1 + 0.014, 2.1, z], cast: false });
  }
  // left wall accents (alley side)
  box(g, 0.04, 0.92, 3.9, mint, { pos: [x0 - 0.018, 0.57, -1.9], outline: 0, cast: false });
  box(g, 0.07, 0.14, 0.07, white, { pos: [x0 - 0.03, 1.03, -0.2], cast: false });

  // exterior downpipes
  const pipeMat = toon(0x184858);
  for (const [px, pz, top] of [
    [x0 + 0.06, z1 + 0.055, 3.24],
    [x1 - 0.05, z1 + 0.06, 3.28],
    [x1 + 0.06, z0 + 0.1, 3.26],
  ]) {
    tube(g, [px, 0.16, pz], [px, top, pz], 0.044, pipeMat, { segments: 10, outline: OUTLINE_SMALL });
    tubeCurve(g, [[px, 0.2, pz], [px, 0.14, pz + 0.03], [px, 0.105, pz + 0.16]], 0.052, pipeMat, { outline: OUTLINE_SMALL, radialSegments: 8, tubularSegments: 8 });
    box(g, 0.12, 0.04, 0.05, toon(0x4b5b73), { pos: [px, 1.9, pz - 0.03], cast: false });
    box(g, 0.12, 0.04, 0.05, toon(0x4b5b73), { pos: [px, 0.7, pz - 0.03], cast: false });
  }

  // roof slab
  box(g, x1 - x0 + 0.12, 0.1, z1 - z0 + 0.12, roofMat, { pos: [cx, 3.33, (z0 + z1) / 2], outline: OUTLINE_MED, name: 'roof-slab' });

  // parapets
  const parapetH = 0.26;
  const parapetY = STORE.roofTop + parapetH / 2;
  box(g, x1 - x0 + 0.12, parapetH, 0.1, cream, { pos: [cx, parapetY, z1 + 0.035], outline: OUTLINE_MED });
  box(g, x1 - x0 + 0.12, parapetH, 0.1, cream, { pos: [cx, parapetY, z0 + 0.02 - 0.055], outline: OUTLINE_MED });
  box(g, 0.1, parapetH, z1 - z0 + 0.12, cream, { pos: [x0 - 0.015, parapetY, (z0 + z1) / 2], outline: OUTLINE_MED });
  box(g, 0.1, parapetH, z1 - z0 + 0.12, cream, { pos: [x1 + 0.015, parapetY, (z0 + z1) / 2], outline: OUTLINE_MED });
  // mint parapet caps
  const capY = STORE.roofTop + parapetH + 0.018;
  box(g, x1 - x0 + 0.16, 0.036, 0.14, mint, { pos: [cx, capY, z1 + 0.035], cast: false });
  box(g, x1 - x0 + 0.16, 0.036, 0.14, mint, { pos: [cx, capY, z0 - 0.035], cast: false });
  box(g, 0.14, 0.036, z1 - z0 + 0.16, mint, { pos: [x0 - 0.015, capY, (z0 + z1) / 2], cast: false });
  box(g, 0.14, 0.036, z1 - z0 + 0.16, mint, { pos: [x1 + 0.015, capY, (z0 + z1) / 2], cast: false });

  return { cream, mint, deepTeal, roofMat, white };
}

/* ------------------------------------------------------------------ */
/*  Storefront: frames, glass, posters, signboard, canopy, mat         */
/* ------------------------------------------------------------------ */

function buildStorefront(g, mats) {
  const { x0, x1, z1, winTop } = STORE;
  const frame = toon(0x184455);
  const frameLight = toon(0xd6e1ea);
  const glassTex = createGlassShineTexture();

  // window frame bars
  const winLeft = -3.56, winRight = -0.62, winCx = (winLeft + winRight) / 2;
  const barZ = z1 + 0.015;
  box(g, 0.06, winTop - 0.34, 0.075, frame, { pos: [winLeft + 0.03, (winTop + 0.34) / 2, barZ], outline: OUTLINE_SMALL });
  box(g, 0.06, winTop - 0.34, 0.075, frame, { pos: [winRight - 0.03, (winTop + 0.34) / 2, barZ], outline: OUTLINE_SMALL });
  box(g, 0.06, winTop - 0.34, 0.075, frame, { pos: [winCx, (winTop + 0.34) / 2, barZ], outline: OUTLINE_SMALL });
  box(g, winRight - winLeft, 0.065, 0.075, frame, { pos: [winCx, winTop - 0.033, barZ], outline: OUTLINE_SMALL });
  box(g, winRight - winLeft, 0.065, 0.075, frame, { pos: [winCx, 0.372, barZ], outline: OUTLINE_SMALL });

  // window glass (slightly tinted, almost clear) + shine
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xa6d8ff, transparent: true, opacity: 0.075, depthWrite: false });
  const shineMat = new THREE.MeshBasicMaterial({
    map: glassTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glassW = winRight - winLeft - 0.06;
  const glassH = winTop - 0.34 - 0.07;
  plane(g, glassW, glassH, glassMat, { pos: [winCx, (winTop + 0.34) / 2, z1 + 0.025], renderOrder: 8 });
  plane(g, glassW, glassH, shineMat, { pos: [winCx, (winTop + 0.34) / 2, z1 + 0.064], renderOrder: 9 });

  // ---- posters behind the window glass
  const posterOden = new THREE.MeshBasicMaterial({ map: windowPosterTexture('oden'), color: new THREE.Color(1.1, 1.07, 1.0) });
  const posterKaraage = new THREE.MeshBasicMaterial({ map: windowPosterTexture('karaage'), color: new THREE.Color(1.1, 1.07, 1.0) });
  plane(g, 0.5, 0.69, posterOden, { pos: [-3.22, 1.01, z1 - 0.03], renderOrder: 1 });
  plane(g, 0.48, 0.66, posterKaraage, { pos: [-0.94, 0.97, z1 - 0.03], renderOrder: 1 });

  // tape strips to hold the posters
  const tapeMat = basic(0xf4e3b0, { transparent: true, opacity: 0.7 });
  for (const [x, y] of [[-3.4, 1.35], [-3.04, 1.35], [-1.11, 1.3], [-0.77, 1.3]]) {
    plane(g, 0.11, 0.032, tapeMat, { pos: [x, y, z1 - 0.024], rot: [0, 0, x < -2 ? 0.2 : -0.2], renderOrder: 2 });
  }

  // neon OPEN sign inside the window
  const neonMat = new THREE.MeshBasicMaterial({
    map: windowNeonTexture(),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: new THREE.Color(1.8, 1.8, 1.8),
  });
  plane(g, 1.0, 0.375, neonMat, { pos: [-1.82, 1.92, z1 - 0.045], renderOrder: 6 });
  addGlow(g, 0xff6ab8, 1.35, [-1.95, 1.9, z1 + 0.02], 0.33);

  // ---- automatic sliding doors
  const doorLeft = -0.42, doorRight = 1.14, doorCx = (doorLeft + doorRight) / 2;
  box(g, doorRight - doorLeft, 0.065, 0.08, frame, { pos: [doorCx, winTop - 0.033, barZ], outline: OUTLINE_SMALL });
  box(g, 0.065, winTop - 0.12, 0.08, frame, { pos: [doorLeft + 0.033, (winTop + 0.12) / 2, barZ], outline: OUTLINE_SMALL });
  box(g, 0.065, winTop - 0.12, 0.08, frame, { pos: [doorRight - 0.033, (winTop + 0.12) / 2, barZ], outline: OUTLINE_SMALL });
  box(g, 0.038, winTop - 0.16, 0.075, frame, { pos: [doorCx, (winTop + 0.12) / 2, barZ], outline: OUTLINE_SMALL });
  box(g, doorRight - doorLeft, 0.11, 0.085, frame, { pos: [doorCx, 0.175, barZ], outline: OUTLINE_SMALL });
  // top sensor / door closer
  rbox(g, 0.38, 0.075, 0.1, 0.02, toon(0x2a3850), { pos: [doorCx, winTop - 0.005, z1 + 0.065], outline: OUTLINE_SMALL });
  box(g, 0.1, 0.022, 0.012, basic(0x6dffa4), { pos: [doorCx - 0.1, winTop - 0.012, z1 + 0.12], cast: false, receive: false });
  // door glass
  const doorGlassMat = new THREE.MeshBasicMaterial({ color: 0xa6d8ff, transparent: true, opacity: 0.07, depthWrite: false });
  plane(g, doorRight - doorLeft - 0.11, winTop - 0.3, doorGlassMat, { pos: [doorCx, 0.23 + (winTop - 0.3) / 2, z1 + 0.026], renderOrder: 8 });
  plane(g, doorRight - doorLeft - 0.12, winTop - 0.32, shineMat, { pos: [doorCx, 0.23 + (winTop - 0.3) / 2, z1 + 0.064], renderOrder: 9 });
  // red/teal safety stripe across the glass
  box(g, doorRight - doorLeft - 0.1, 0.028, 0.006, toon(0x57c9bd), { pos: [doorCx, 1.06, z1 + 0.033], cast: false, receive: false });
  // door sticker
  const stickerMat = new THREE.MeshBasicMaterial({ map: doorStickerTexture(), transparent: true, alphaTest: 0.15 });
  plane(g, 0.7, 0.175, stickerMat, { pos: [0.45, 1.5, z1 + 0.062], renderOrder: 10 });
  // small round 24h sticker
  const roundTex = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffb34d';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 116, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff7e7';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 98, 0, Math.PI * 2);
    ctx.stroke();
    setText(ctx, '24h', w / 2, h / 2 + 12, { font: FONT_DISPLAY, weight: 400, size: 112, color: '#fff8ea', align: 'center', baseline: 'middle' });
  });
  plane(g, 0.2, 0.2, new THREE.MeshBasicMaterial({ map: roundTex, transparent: true, alphaTest: 0.2 }), { pos: [1.0, 1.5, z1 + 0.062], renderOrder: 10 });

  // service plates on the left pillar
  const plates = [
    ['ATM', '#109a93', 0.62],
    ['コピー', '#e6863c', 0.81],
    ['宅配便', '#d3567d', 1.0],
  ];
  for (const [label, color, y] of plates) {
    const m = new THREE.MeshBasicMaterial({ map: servicePlateTexture(label, color), color: new THREE.Color(1.12, 1.1, 1.04) });
    plane(g, 0.205, 0.073, m, { pos: [x0 + 0.125, y, z1 + 0.004], renderOrder: 3 });
  }

  // ---- main lightbox sign
  const signBack = toon(0x104654);
  rbox(g, 5.05, 0.8, 0.14, 0.05, signBack, { pos: [-1.22, STORE.signY, 0.108], outline: OUTLINE_MED, name: 'sign-backing' });
  // thin cream trim around the sign face
  box(g, 5.0, 0.035, 0.03, toon(0xffe8bd), { pos: [-1.22, 2.415, 0.166], cast: false });
  box(g, 5.0, 0.035, 0.03, toon(0xffe8bd), { pos: [-1.22, 3.165, 0.166], cast: false });
  const signMat = new THREE.MeshBasicMaterial({ map: storeSignTexture(), color: new THREE.Color(1.26, 1.23, 1.14) });
  plane(g, 4.92, 0.69, signMat, { pos: [-1.22, STORE.signY, 0.181], renderOrder: 2 });
  addGlow(g, 0xffddab, [6.6, 2.15], [-1.22, STORE.signY, 0.15], 0.2);

  // ---- small projecting 24h sign at the corner
  const sideSignTex = sideSignTexture();
  const sideMat = new THREE.MeshBasicMaterial({ map: sideSignTex, color: new THREE.Color(1.2, 1.18, 1.1) });
  const sideBack = toon(0x123c4e);
  rbox(g, 0.07, 0.58, 0.58, 0.035, sideBack, { pos: [1.44, 2.82, 0.36], outline: OUTLINE_MED, name: 'side-sign' });
  plane(g, 0.52, 0.52, sideMat, { pos: [1.476, 2.82, 0.36], rot: [0, Math.PI / 2, 0], renderOrder: 2 });
  plane(g, 0.52, 0.52, sideMat, { pos: [1.404, 2.82, 0.36], rot: [0, -Math.PI / 2, 0], renderOrder: 2 });
  tube(g, [1.36, 3.03, 0.36], [1.39, 3.03, 0.36], 0.02, frame, { segments: 8 });
  tube(g, [1.36, 2.61, 0.36], [1.39, 2.61, 0.36], 0.02, frame, { segments: 8 });

  // ---- canopy over the entrance
  const canopyMat = toon(0x1a5665);
  const canopy = rbox(g, 1.95, 0.075, 0.74, 0.03, canopyMat, {
    pos: [0.405, 2.295, 0.39],
    rot: [0.115, 0, 0],
    outline: OUTLINE_MED,
    name: 'canopy',
  });
  // front valance
  box(g, 1.99, 0.145, 0.055, canopyMat, { pos: [0.405, 2.195, 0.755], outline: OUTLINE_MED });
  box(g, 1.99, 0.028, 0.06, toon(0xffe6b6), { pos: [0.405, 2.143, 0.757], cast: false });
  // lit star on the valance
  const starMat = basic(0xffce7c);
  starMat.color.multiplyScalar(1.2);
  addMesh(g, starGeometry(0.085, 0.038, 0.02), starMat, { pos: [0.405, 2.2, 0.79], cast: false, receive: false });
  // tie rods
  const rodMat = toon(0x93a8bd);
  for (const x of [-0.47, 1.24]) {
    tube(g, [x, 2.355, 0.085], [x, 2.265, 0.735], 0.017, rodMat, { segments: 8 });
    cyl(g, 0.045, 0.045, 0.025, rodMat, { pos: [x, 2.355, 0.09], rot: [0, 0, Math.PI / 2], segments: 10 });
  }
  // downlights tucked under the canopy (discs visible from below) + warm halos
  const bulbMat = basic(0xffedc6);
  bulbMat.color.multiplyScalar(2.0);
  for (const x of [-0.18, 0.405, 0.99]) {
    cyl(g, 0.05, 0.05, 0.022, bulbMat, { pos: [x, 2.235, 0.56], segments: 12, cast: false, receive: false });
    addGlow(g, 0xffc77e, 0.62, [x, 2.08, 0.72], 0.42);
  }

  // ---- door mat
  const matTex = entranceMatTexture();
  const matTop = new THREE.MeshBasicMaterial({ map: matTex, color: new THREE.Color(1.22, 1.2, 1.12) });
  box(g, 1.36, 0.022, 0.45, toon(0x0f3c48), { pos: [0.39, SY + 0.012, 0.44], outline: OUTLINE_SMALL, cast: false });
  plane(g, 1.34, 0.43, matTop, { pos: [0.39, SY + 0.026, 0.44], rot: [-Math.PI / 2, 0, 0], receive: false, renderOrder: 1 });

  // ---- right-side wall window
  const swTex = new THREE.MeshBasicMaterial({ map: sideWindowTexture(), color: new THREE.Color(1.2, 1.17, 1.08) });
  const swZ = -2.95, swY = 1.82, swW = 0.72, swH = 0.96;
  plane(g, swW, swH, swTex, { pos: [x1 + 0.028, swY, swZ], rot: [0, Math.PI / 2, 0], renderOrder: 2 });
  box(g, 0.07, swH + 0.12, 0.065, frame, { pos: [x1 + 0.042, swY, swZ - swW / 2 - 0.03], outline: OUTLINE_SMALL });
  box(g, 0.07, swH + 0.12, 0.065, frame, { pos: [x1 + 0.042, swY, swZ + swW / 2 + 0.03], outline: OUTLINE_SMALL });
  box(g, 0.07, 0.065, swW + 0.12, frame, { pos: [x1 + 0.042, swY + swH / 2 + 0.03, swZ], outline: OUTLINE_SMALL });
  box(g, 0.07, 0.065, swW + 0.12, frame, { pos: [x1 + 0.042, swY - swH / 2 - 0.03, swZ], outline: OUTLINE_SMALL });
  // little sill
  box(g, 0.12, 0.045, swW + 0.16, toon(0xe4d6c0), { pos: [x1 + 0.07, swY - swH / 2 - 0.075, swZ], outline: OUTLINE_SMALL });

  // ---- electric meter and conduit on the right wall
  const meterY = 1.58, meterZ = -0.24;
  rbox(g, 0.15, 0.28, 0.24, 0.025, toon(0x95a2b8), { pos: [x1 + 0.095, meterY, meterZ], outline: OUTLINE_SMALL });
  plane(g, 0.16, 0.08, new THREE.MeshBasicMaterial({ color: 0x7fffc1, toneMapped: true }), { pos: [x1 + 0.173, meterY + 0.06, meterZ], rot: [0, Math.PI / 2, 0], renderOrder: 2 });
  plane(g, 0.16, 0.035, basic(0xdce7f2), { pos: [x1 + 0.173, meterY - 0.05, meterZ], rot: [0, Math.PI / 2, 0] });
  tube(g, [x1 + 0.07, meterY + 0.14, meterZ], [x1 + 0.07, 3.24, meterZ], 0.022, toon(0x3e4f68), { segments: 8, outline: OUTLINE_SMALL });

  return { glassTex };
}

/* ------------------------------------------------------------------ */
/*  Interior: cooler bank, counter, gondolas, products                 */
/* ------------------------------------------------------------------ */

function makeInstances(parent, geometry, material, items, name, outline = 0) {
  if (!items.length) return null;
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  items.forEach((it, i) => {
    dummy.position.set(it.pos[0], it.pos[1], it.pos[2]);
    dummy.rotation.set(it.rot?.[0] ?? 0, it.rot?.[1] ?? 0, it.rot?.[2] ?? 0);
    dummy.scale.set(it.scale[0], it.scale[1], it.scale[2]);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    color.set(it.color);
    mesh.setColorAt(i, color);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.name = name;
  // instanced outline hull (manual clone, sharing instance matrices is not possible via addOutline)
  parent.add(mesh);
  return mesh;
}

function buildInterior(g) {
  const { x0, x1, z0, z1, floor } = STORE;
  const ix0 = x0 + 0.14, ix1 = x1 - 0.14, iz0 = z0 + 0.14, iz1 = z1 - 0.015;
  const cx = (ix0 + ix1) / 2, cz = (iz0 + iz1) / 2;
  const wallCy = (floor + STORE.ceiling) / 2;

  // floor, walls, ceiling
  const floorTex = interiorFloorTexture();
  const floorMat = lit(0xffffff, 1.08, { map: floorTex });
  plane(g, ix1 - ix0, iz1 - iz0, floorMat, { pos: [cx, floor, cz], rot: [-Math.PI / 2, 0, 0], receive: true, renderOrder: 0 });

  plane(g, ix1 - ix0, STORE.ceiling - floor, lit(0xffedd0, 1.16), { pos: [cx, wallCy, iz0], renderOrder: 0 });
  plane(g, ix1 - ix0, iz1 - iz0, lit(0xfff4dd, 0.96, { side: THREE.DoubleSide }), { pos: [cx, STORE.ceiling, cz], rot: [Math.PI / 2, 0, 0] });
  plane(g, iz1 - iz0, STORE.ceiling - floor, lit(0xfff0d8, 1.02, { side: THREE.DoubleSide }), { pos: [ix0, wallCy, cz], rot: [0, Math.PI / 2, 0], renderOrder: 0 });
  plane(g, iz1 - iz0, STORE.ceiling - floor, lit(0xfff0d8, 1.02, { side: THREE.DoubleSide }), { pos: [ix1, wallCy, cz], rot: [0, -Math.PI / 2, 0], renderOrder: 0 });

  // ceiling light strips
  const ceilLight = lit(0xfff5dc, 1.65);
  for (const z of [-0.7, -1.65, -2.6]) {
    box(g, 1.9, 0.025, 0.1, ceilLight, { pos: [-1.55, 2.365, z], cast: false, receive: false });
  }
  // a soft warm floor light wash on the ceiling
  const wash = createPuddleDecalTexture('#ffe3ad');
  const washMat = new THREE.MeshBasicMaterial({ map: wash, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
  plane(g, 3.6, 2.3, washMat, { pos: [cx, 2.355, cz], rot: [Math.PI / 2, 0, 0], renderOrder: 3 });

  const rng = makeRng(481516);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const drinkCols = ['#ff6a5e', '#ffb23f', '#ffd84d', '#79d65a', '#32c7a0', '#3fa9f5', '#5f76ff', '#b56cff', '#ff79b8', '#f3f7ff', '#ff8d45', '#3ed1d8'];
  const snackCols = ['#ff7b6b', '#ffb84d', '#ffe06b', '#83d965', '#44cbb0', '#4faef5', '#7a89ff', '#c57bff', '#ff8ec9', '#fff8e8', '#f29b45', '#e25d5d'];
  const boxItems = [], canItems = [], cupItems = [], bottleItems = [];

  /* ---- drink cooler bank on the back wall ---- */
  const bankX0 = -3.58, bankX1 = -0.36;
  const doorW = (bankX1 - bankX0) / 3;
  const coolFrame = lit(0xe4f2fa, 1.04);
  const coolBack = lit(0xd3f3fb, 1.34);
  const coolShelf = lit(0xe4f9ff, 1.16);

  // cavity back + shelf plates
  plane(g, bankX1 - bankX0 - 0.05, 1.74, coolBack, { pos: [(bankX0 + bankX1) / 2, 1.085, -3.645], renderOrder: 0 });
  const shelfRows = [0.52, 0.9, 1.28, 1.66];
  for (const y of shelfRows) {
    box(g, bankX1 - bankX0 - 0.04, 0.026, 0.36, coolShelf, { pos: [(bankX0 + bankX1) / 2, y - 0.013, -3.43], cast: false, receive: false });
    // front price strip
    box(g, bankX1 - bankX0 - 0.06, 0.035, 0.012, lit(0xfff5d9, 1.08), { pos: [(bankX0 + bankX1) / 2, y - 0.02, -3.245], cast: false, receive: false });
  }
  // base plinth and top rail
  box(g, bankX1 - bankX0, 0.1, 0.45, coolFrame, { pos: [(bankX0 + bankX1) / 2, 0.18, -3.42], outline: OUTLINE_SMALL, cast: false });
  box(g, bankX1 - bankX0, 0.075, 0.08, coolFrame, { pos: [(bankX0 + bankX1) / 2, 1.975, -3.22], outline: OUTLINE_SMALL, cast: false });
  // vertical door posts
  const postXs = [bankX0 + 0.025, bankX0 + doorW, bankX0 + 2 * doorW, bankX1 - 0.025];
  for (const x of postXs) {
    box(g, 0.05, 1.83, 0.075, coolFrame, { pos: [x, 1.075, -3.2], outline: OUTLINE_SMALL, cast: false });
  }
  // door glass panes
  const coolGlass = new THREE.MeshBasicMaterial({ color: 0xb6efff, transparent: true, opacity: 0.11, depthWrite: false });
  const shineTex = createGlassShineTexture();
  const coolShine = new THREE.MeshBasicMaterial({ map: shineTex, transparent: true, opacity: 0.26, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let d = 0; d < 3; d++) {
    const dCx = bankX0 + (d + 0.5) * doorW;
    plane(g, doorW - 0.085, 1.7, coolGlass, { pos: [dCx, 1.085, -3.175], renderOrder: 7 });
    plane(g, doorW - 0.085, 1.7, coolShine, { pos: [dCx, 1.085, -3.17], renderOrder: 8 });
    // handle
    tube(g, [dCx + doorW * 0.35, 0.92, -3.155], [dCx + doorW * 0.35, 1.38, -3.155], 0.013, toon(0xe8f2fb), { segments: 8, outline: OUTLINE_SMALL });
  }
  // header strip
  box(g, bankX1 - bankX0 + 0.02, 0.33, 0.07, coolFrame, { pos: [(bankX0 + bankX1) / 2, 2.155, -3.14], outline: OUTLINE_SMALL, cast: false });
  const headerMat = new THREE.MeshBasicMaterial({ map: coolerHeaderTexture(), color: new THREE.Color(1.16, 1.16, 1.13) });
  plane(g, bankX1 - bankX0 - 0.06, 0.295, headerMat, { pos: [(bankX0 + bankX1) / 2, 2.155, -3.1], renderOrder: 2 });

  // cooler products
  for (let d = 0; d < 3; d++) {
    const dl = bankX0 + d * doorW;
    for (let s = 0; s < 4; s++) {
      const y = shelfRows[s];
      const isCan = s % 2 === 0;
      for (let j = 0; j < 7; j++) {
        const x = dl + doorW * 0.5 + (j - 3) * ((doorW - 0.22) / 6.2);
        if (isCan) {
          canItems.push({ pos: [x, y + 0.07, -3.32], scale: [0.06, 0.142, 0.06], color: pick(drinkCols) });
        } else {
          bottleItems.push({ pos: [x, y + 0.105, -3.32], scale: [0.06, 0.212, 0.06], color: pick(drinkCols) });
        }
      }
    }
  }

  /* ---- checkout counter in the back-right corner ---- */
  const counterBody = lit(0xf2e2c6, 1.06);
  const counterTop = lit(0xfff8ea, 1.06);
  const counterTrim = lit(0x6cc9bd, 1.02);
  // back run
  box(g, 1.18, 0.82, 0.62, counterBody, { pos: [0.66, 0.55, -3.37], outline: OUTLINE_SMALL });
  box(g, 1.24, 0.055, 0.64, counterTop, { pos: [0.66, 0.9725, -3.37], outline: OUTLINE_SMALL });
  box(g, 1.18, 0.32, 0.02, counterTrim, { pos: [0.66, 0.56, -3.055], cast: false, receive: false });
  // side run
  box(g, 0.63, 0.82, 1.37, counterBody, { pos: [0.935, 0.55, -2.365], outline: OUTLINE_SMALL });
  box(g, 0.69, 0.055, 1.37, counterTop, { pos: [0.935, 0.9725, -2.365], outline: OUTLINE_SMALL });
  box(g, 0.62, 0.32, 0.02, counterTrim, { pos: [0.935, 0.56, -1.675], cast: false, receive: false });
  box(g, 0.018, 0.32, 1.08, counterTrim, { pos: [0.615, 0.56, -2.35], cast: false, receive: false });

  // tobacco / service back shelf
  box(g, 1.18, 1.04, 0.06, toon(0x2a2223), { pos: [0.66, 1.66, -3.69], outline: OUTLINE_SMALL });
  plane(g, 1.12, 0.98, new THREE.MeshBasicMaterial({ map: counterBackTexture(), color: new THREE.Color(1.03, 0.99, 0.94) }), { pos: [0.66, 1.66, -3.655], renderOrder: 2 });

  // register
  const registerCx = 0.27, registerZ = -3.31;
  rbox(g, 0.3, 0.12, 0.26, 0.02, toon(0x2b354b), { pos: [registerCx, 1.06, registerZ], outline: OUTLINE_SMALL });
  box(g, 0.05, 0.22, 0.06, toon(0x2b354b), { pos: [registerCx, 1.2, registerZ - 0.03], outline: OUTLINE_SMALL });
  rbox(g, 0.29, 0.21, 0.045, 0.015, toon(0x2b354b), { pos: [registerCx, 1.31, registerZ + 0.0], rot: [-0.22, 0, 0], outline: OUTLINE_SMALL });
  const regScreenMat = new THREE.MeshBasicMaterial({ map: registerScreenTexture(), color: new THREE.Color(1.2, 1.2, 1.2) });
  plane(g, 0.245, 0.165, regScreenMat, { pos: [registerCx, 1.315, registerZ + 0.028], rot: [-0.22, 0, 0], renderOrder: 3 });
  // tiny customer display
  rbox(g, 0.16, 0.1, 0.045, 0.012, toon(0x2b354b), { pos: [registerCx, 1.2, registerZ + 0.15], outline: OUTLINE_SMALL });
  const custTex = canvasTexture(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0c2230';
    ctx.fillRect(0, 0, w, h);
    setText(ctx, '¥ 580', w / 2, h / 2 + 4, { font: FONT_DISPLAY, weight: 400, size: 64, color: '#a9ffc0', align: 'center', baseline: 'middle' });
  });
  plane(g, 0.13, 0.078, new THREE.MeshBasicMaterial({ map: custTex, color: new THREE.Color(1.25, 1.25, 1.25) }), { pos: [registerCx, 1.2, registerZ + 0.175], renderOrder: 3 });

  // coffee machine
  const coffeeCx = 0.63, coffeeZ = -3.33;
  rbox(g, 0.25, 0.42, 0.25, 0.03, toon(0x293246), { pos: [coffeeCx, 1.212, coffeeZ], outline: OUTLINE_SMALL });
  box(g, 0.19, 0.11, 0.025, toon(0x151c2b), { pos: [coffeeCx, 1.06, coffeeZ + 0.13], outline: OUTLINE_SMALL });
  box(g, 0.05, 0.08, 0.035, toon(0x6c7c9a), { pos: [coffeeCx, 1.31, coffeeZ + 0.14], outline: OUTLINE_SMALL });
  const coffeeTex = canvasTexture(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#122231';
    ctx.fillRect(0, 0, w, h);
    setText(ctx, 'HOSHI', w / 2, 58, { font: FONT_DISPLAY, weight: 400, size: 45, color: '#f6e4c3', align: 'center', baseline: 'middle' });
    setText(ctx, 'CAFÉ', w / 2, 112, { font: FONT_DISPLAY, weight: 400, size: 42, color: '#ffbd6a', align: 'center', baseline: 'middle' });
    ctx.fillStyle = '#69f0a4';
    ctx.beginPath();
    ctx.arc(34, 138, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff6d6d';
    ctx.beginPath();
    ctx.arc(64, 138, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  plane(g, 0.2, 0.125, new THREE.MeshBasicMaterial({ map: coffeeTex, color: new THREE.Color(1.2, 1.2, 1.2) }), { pos: [coffeeCx, 1.35, coffeeZ + 0.13], renderOrder: 3 });
  cyl(g, 0.052, 0.042, 0.1, lit(0xfcf7ea, 1.08), { pos: [coffeeCx, 1.13, coffeeZ + 0.17], segments: 12, outline: OUTLINE_SMALL });
  addGlow(g, 0xffb86f, 0.5, [coffeeCx, 1.32, coffeeZ + 0.3], 0.25);

  // hot snack warmer
  const warmerCx = 1.02, warmerZ = -3.3;
  rbox(g, 0.34, 0.08, 0.28, 0.025, toon(0x333d54), { pos: [warmerCx, 1.04, warmerZ], outline: OUTLINE_SMALL });
  const warmerGlow = lit(0xffaf4a, 1.65, { transparent: true, opacity: 0.86 });
  box(g, 0.3, 0.3, 0.24, warmerGlow, { pos: [warmerCx, 1.23, warmerZ], cast: false, receive: false });
  // snacks inside
  for (let i = 0; i < 3; i++) {
    const sn = rbox(g, 0.075, 0.045, 0.06, 0.015, lit(0xd47a2e, 1.06), { pos: [warmerCx - 0.095 + i * 0.095, 1.16, warmerZ + 0.08], outline: OUTLINE_SMALL, cast: false });
    rbox(g, 0.075, 0.045, 0.06, 0.015, lit(0xe6a144, 1.06), { pos: [warmerCx - 0.095 + i * 0.095, 1.28, warmerZ + 0.08], outline: OUTLINE_SMALL, cast: false });
  }
  // glass uprights & top
  const warmGlass = new THREE.MeshBasicMaterial({ color: 0xffe1c0, transparent: true, opacity: 0.16, depthWrite: false });
  box(g, 0.31, 0.31, 0.012, warmGlass, { pos: [warmerCx, 1.23, warmerZ + 0.126], cast: false, receive: false, renderOrder: 5 });
  box(g, 0.31, 0.31, 0.012, warmGlass, { pos: [warmerCx, 1.23, warmerZ - 0.126], cast: false, receive: false, renderOrder: 5 });
  for (const [dx, dz] of [[-0.152, 0.125], [0.152, 0.125], [-0.152, -0.125], [0.152, -0.125]]) {
    tube(g, [warmerCx + dx, 1.08, warmerZ + dz], [warmerCx + dx, 1.39, warmerZ + dz], 0.01, toon(0x364158), { segments: 6, outline: OUTLINE_SMALL });
  }
  rbox(g, 0.36, 0.055, 0.29, 0.02, toon(0x333d54), { pos: [warmerCx, 1.405, warmerZ], outline: OUTLINE_SMALL });
  addGlow(g, 0xff9f4a, 0.75, [warmerCx, 1.23, warmerZ + 0.3], 0.38);

  /* ---- gondola shelving ---- */
  const shelfFrame = lit(0xf1e3c8, 1.06);
  const pegboard = lit(0xe6d4b4, 1.03);
  const shelfMat = lit(0xfff3dc, 1.08);
  const tagStrip = lit(0xfff2b8, 1.08);
  const gondolas = [
    { cx: -2.62, kind: 'onigiri' },
    { cx: -0.98, kind: 'snacks' },
  ];
  for (const unit of gondolas) {
    const w = 1.45, cz = -1.38, half = w / 2, shelfY = [0.38, 0.68, 0.98];
    box(g, w, 0.11, 0.52, shelfFrame, { pos: [unit.cx, 0.195, cz], outline: OUTLINE_SMALL });
    box(g, w, 1.0, 0.055, pegboard, { pos: [unit.cx, 0.66, cz - 0.2], outline: OUTLINE_SMALL });
    // side cheek panels
    for (const sx of [-1, 1]) {
      box(g, 0.045, 1.02, 0.46, shelfFrame, { pos: [unit.cx + sx * (half - 0.022), 0.66, cz - 0.04], outline: OUTLINE_SMALL });
    }
    // top cap
    box(g, w + 0.03, 0.045, 0.1, shelfFrame, { pos: [unit.cx, 1.18, cz - 0.2], outline: OUTLINE_SMALL });
    for (const y of shelfY) {
      box(g, w - 0.1, 0.032, 0.42, shelfMat, { pos: [unit.cx, y - 0.016, cz - 0.03], outline: OUTLINE_SMALL });
      box(g, w - 0.14, 0.028, 0.012, tagStrip, { pos: [unit.cx, y - 0.012, cz + 0.185], cast: false, receive: false });
    }
    const left = unit.cx - (w - 0.2) / 2;
    const dx = (w - 0.2) / 7;
    for (let j = 0; j < 8; j++) {
      const x = left + j * dx;
      // bottom shelf
      if (unit.kind === 'onigiri') {
        boxItems.push({ pos: [x, 0.38 + 0.085, cz + 0.07], scale: [0.105, 0.15, 0.065], color: pick(snackCols) });
      } else if (j % 3 === 1) {
        cupItems.push({ pos: [x, 0.38 + 0.06, cz + 0.06], scale: [0.112, 0.12, 0.112], color: pick(snackCols) });
      } else {
        canItems.push({ pos: [x, 0.38 + 0.065, cz + 0.06], scale: [0.062, 0.13, 0.062], color: pick(drinkCols) });
        canItems.push({ pos: [x + 0.06, 0.38 + 0.065, cz - 0.01], scale: [0.062, 0.13, 0.062], color: pick(drinkCols) });
      }
      // middle shelf
      if (unit.kind === 'onigiri') {
        // onigiri are added as individual meshes below
      } else {
        boxItems.push({ pos: [x, 0.68 + 0.08 + (j % 2) * 0.012, cz + 0.07], scale: [0.115, 0.14 + (j % 2) * 0.025, 0.07], color: pick(snackCols) });
      }
      // top shelf
      if (unit.kind === 'onigiri') {
        boxItems.push({ pos: [x, 0.98 + 0.07, cz + 0.07], scale: [0.12, 0.125 + (j % 3) * 0.01, 0.075], color: pick(['#f6d28a', '#ffe3a5', '#e8b56a', '#ffd08a', '#f4c27c']) });
      } else if (j % 2 === 0) {
        bottleItems.push({ pos: [x, 0.98 + 0.095, cz + 0.06], scale: [0.058, 0.19, 0.058], color: pick(drinkCols) });
      } else {
        boxItems.push({ pos: [x, 0.98 + 0.085, cz + 0.06], scale: [0.11, 0.15, 0.065], color: pick(snackCols) });
      }
    }
  }

  // onigiri on the left gondola, middle shelf
  const onigiriMat = toon(0xfffaf0, { emissive: 0x2b2416, emissiveIntensity: 0.25 });
  const noriMat = toon(0x1e3a33);
  const labelMat = toon(0xffb14c);
  const triangleGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.05, 3, 1);
  triangleGeo.rotateX(Math.PI / 2);
  triangleGeo.rotateZ(Math.PI / 6); // make the triangle point up nicely
  for (let i = 0; i < 6; i++) {
    const x = -3.16 + i * 0.225;
    const y = 0.68 + 0.105;
    addMesh(g, triangleGeo, onigiriMat, { pos: [x, y, -1.31], outline: OUTLINE_SMALL, cast: false });
    box(g, 0.062, 0.072, 0.016, noriMat, { pos: [x, y - 0.035, -1.282], outline: 0, cast: false });
    if (i % 2 === 0) box(g, 0.09, 0.022, 0.012, labelMat, { pos: [x, y + 0.02, -1.286], cast: false });
  }

  // magazine rack under the front window
  const magCx = -2.2, magZ = -0.42;
  box(g, 1.3, 0.09, 0.32, shelfFrame, { pos: [magCx, 0.185, magZ], outline: OUTLINE_SMALL });
  box(g, 1.3, 0.78, 0.045, pegboard, { pos: [magCx, 0.6, magZ - 0.15], outline: OUTLINE_SMALL });
  for (const y of [0.42, 0.7]) {
    box(g, 1.24, 0.03, 0.25, shelfMat, { pos: [magCx, y, magZ - 0.01], outline: OUTLINE_SMALL });
    for (let j = 0; j < 6; j++) {
      const x = magCx - 0.52 + j * 0.208;
      boxItems.push({ pos: [x, y + 0.13, magZ + 0.05], scale: [0.15, 0.22, 0.028], rot: [0.14, 0, 0], color: pick(snackCols) });
    }
  }

  // ceiling hanging aisle signs
  const hanging = [
    { tex: aisleSignTexture('おにぎり・お弁当', '#e8823a', '▶'), x: -2.55, w: 0.95, y: 1.94, color: 1.14 },
    { tex: aisleSignTexture('お菓子・ドリンク', '#15938d', '◀'), x: -0.86, w: 0.88, y: 1.94, color: 1.14 },
  ];
  for (const s of hanging) {
    const z = -0.92;
    rbox(g, s.w + 0.04, s.w * 0.292 + 0.04, 0.035, 0.02, lit(0xfff4dd, 1.05), { pos: [s.x, s.y, z], outline: OUTLINE_SMALL, cast: false });
    plane(g, s.w, s.w * 0.292, new THREE.MeshBasicMaterial({ map: s.tex, color: new THREE.Color(s.color, s.color, s.color * 0.97) }), { pos: [s.x, s.y, z + 0.02], renderOrder: 3 });
    for (const sx of [-1, 1]) {
      tube(g, [s.x + sx * s.w * 0.36, s.y + s.w * 0.14, z], [s.x + sx * s.w * 0.36, 2.385, z], 0.008, toon(0x39536a), { segments: 6 });
    }
  }

  // add all instanced products
  const productMat = { color: 0xffffff };
  makeInstances(g, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(productMat), boxItems, 'products-boxes');
  makeInstances(g, new THREE.CylinderGeometry(0.5, 0.5, 1, 10), new THREE.MeshBasicMaterial(productMat), canItems, 'products-cans');
  makeInstances(g, new THREE.CylinderGeometry(0.5, 0.42, 1, 12), new THREE.MeshBasicMaterial(productMat), cupItems, 'products-cups');
  makeInstances(g, bottleGeometry(), new THREE.MeshBasicMaterial(productMat), bottleItems, 'products-bottles');

  // small interior "fresh" lights (also light the pavement through the glass)
  addGlow(g, 0xffdcb0, 2.8, [-1.9, 1.5, -1.4], 0.15);
  addGlow(g, 0xffd6a5, 2.2, [0.5, 1.5, -2.0], 0.12);
}

/* ------------------------------------------------------------------ */
/*  Rear + alley-side service details                                  */
/* ------------------------------------------------------------------ */

function serviceDoorTexture() {
  return canvasTexture(384, 896, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#2f6473');
    g.addColorStop(0.5, '#3f7a88');
    g.addColorStop(1, '#27525f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    fillRound(ctx, 24, 24, w - 48, h - 48, 18, null, 'rgba(210,238,244,.32)', 8);
    // upper frosted pane
    const pane = ctx.createLinearGradient(0, 70, 0, 210);
    pane.addColorStop(0, '#ffe9b8');
    pane.addColorStop(1, '#e3b880');
    fillRound(ctx, 70, 74, w - 140, 128, 10, pane, '#1a3d49', 9);
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.beginPath();
    ctx.moveTo(82, 74);
    ctx.lineTo(150, 74);
    ctx.lineTo(82, 202);
    ctx.lineTo(80, 202);
    ctx.closePath();
    ctx.fill();
    // two panels
    fillRound(ctx, 42, 246, w - 84, 258, 8, null, 'rgba(16,48,60,.55)', 8);
    fillRound(ctx, 42, 536, w - 84, 258, 8, null, 'rgba(16,48,60,.55)', 8);
    // staff plate
    fillRound(ctx, 84, 294, w - 168, 130, 10, 'rgba(255,246,227,.94)', '#1b4351', 6);
    fitText(ctx, 'STAFF ONLY', w / 2, 334, 188, { font: FONT_DISPLAY, weight: 400, size: 35, color: '#1a4050', align: 'center', baseline: 'middle' });
    setText(ctx, '従業員専用', w / 2, 388, { font: FONT_JP, weight: 800, size: 37, color: '#94512e', align: 'center', baseline: 'middle' });
    // handle
    fillRound(ctx, w - 92, 472, 24, 146, 12, '#d7e4eb');
    ctx.fillStyle = '#102b39';
    ctx.beginPath();
    ctx.arc(w - 80, 548, 12, 0, Math.PI * 2);
    ctx.fill();
    // kick plate + shadow
    ctx.fillStyle = 'rgba(9,26,38,.55)';
    ctx.fillRect(0, h - 118, w, 70);
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.fillRect(30, 30, 12, h - 60);
  });
}

function frostedWindowTexture(wide = true) {
  return canvasTexture(wide ? 640 : 384, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fff0c9');
    g.addColorStop(0.55, '#ffd899');
    g.addColorStop(1, '#e7b36e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // glass blocks
    const cols = wide ? 8 : 4, rows = 4;
    const cw = w / cols, ch = h / rows;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = i * cw, y = j * ch;
        const shade = ((i * 7 + j * 13) % 5) * 7;
        ctx.fillStyle = `rgba(255,250,229,${0.24 + shade / 200})`;
        fillRound(ctx, x + 5, y + 5, cw - 10, ch - 10, 8, ctx.fillStyle);
        ctx.strokeStyle = 'rgba(117,82,44,.55)';
        ctx.lineWidth = 6;
        ctx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);
        ctx.fillStyle = 'rgba(255,255,255,.25)';
        ctx.beginPath();
        ctx.moveTo(x + 12, y + ch - 16);
        ctx.lineTo(x + cw - 20, y + 12);
        ctx.lineTo(x + cw - 12, y + 12);
        ctx.lineTo(x + 12, y + ch - 28);
        ctx.closePath();
        ctx.fill();
      }
    }
    // silhouette of a shelf behind the frosted glass
    ctx.fillStyle = 'rgba(120,75,40,.32)';
    for (let i = 0; i < 6; i++) {
      const x = 46 + i * (w - 92) / 5;
      const bh = 70 + (i % 3) * 22;
      ctx.fillRect(x, h - 30 - bh, 28, bh);
    }
    ctx.fillStyle = 'rgba(78,48,26,.44)';
    ctx.fillRect(0, 0, w, 16);
    ctx.fillRect(0, h - 16, w, 16);
  });
}

function buildServiceDetails(g) {
  const { x0, x1, z0, z1 } = STORE;
  const backZ = z0;
  const serviceCream = toon(0xe5d8c2);
  const frameDark = toon(0x163f50);
  const metal = toon(0x8a99b0);

  // ---- rear staff door
  const doorX = -2.72;
  const doorW = 0.82, doorH = 1.95;
  plane(g, doorW, doorH, new THREE.MeshBasicMaterial({ map: serviceDoorTexture(), color: new THREE.Color(1.05, 1.03, 0.98) }), {
    pos: [doorX, SY + 0.17 + doorH / 2, backZ - 0.012],
    rot: [0, Math.PI, 0],
    renderOrder: 2,
  });
  // door frame
  for (const sx of [-1, 1]) box(g, 0.075, doorH + 0.1, 0.065, frameDark, { pos: [doorX + sx * (doorW / 2 + 0.035), SY + 0.17 + doorH / 2, backZ - 0.035], outline: OUTLINE_SMALL, cast: false });
  box(g, doorW + 0.16, 0.075, 0.07, frameDark, { pos: [doorX, SY + 0.17 + doorH + 0.035, backZ - 0.035], outline: OUTLINE_SMALL, cast: false });
  // step
  box(g, doorW + 0.3, 0.08, 0.3, toon(0x8f9aae), { pos: [doorX, SY + 0.04, backZ - 0.17], outline: OUTLINE_SMALL, cast: false });
  // lamp above the door
  box(g, 0.24, 0.07, 0.16, frameDark, { pos: [doorX, SY + 2.45, backZ - 0.08], outline: OUTLINE_SMALL, cast: false });
  const doorLamp = basic(0xffe2a6);
  doorLamp.color.multiplyScalar(2.0);
  addMesh(g, new THREE.SphereGeometry(0.062, 12, 8), doorLamp, { pos: [doorX, SY + 2.4, backZ - 0.14], cast: false, receive: false });
  addGlow(g, 0xffc37a, [1.2, 1.05], [doorX, SY + 2.4, backZ - 0.25], 0.52);

  // ---- frosted rear window
  const winX = -0.7, winY = 2.32, winW = 1.15, winH = 0.58;
  plane(g, winW, winH, new THREE.MeshBasicMaterial({ map: frostedWindowTexture(true), color: new THREE.Color(1.17, 1.12, 1.03) }), {
    pos: [winX, winY, backZ - 0.012],
    rot: [0, Math.PI, 0],
    renderOrder: 2,
  });
  for (const sx of [-1, 1]) box(g, 0.06, winH + 0.1, 0.055, frameDark, { pos: [winX + sx * (winW / 2 + 0.03), winY, backZ - 0.03], outline: OUTLINE_SMALL, cast: false });
  for (const sy of [-1, 1]) box(g, winW + 0.12, 0.06, 0.055, frameDark, { pos: [winX, winY + sy * (winH / 2 + 0.03), backZ - 0.03], outline: OUTLINE_SMALL, cast: false });
  addGlow(g, 0xffc98a, [1.65, 1.05], [winX, winY, backZ - 0.18], 0.3);

  // ---- wall-mounted AC unit at the back
  const backAc = createACUnit({ width: 0.82, height: 0.5, depth: 0.32 });
  backAc.position.set(0.58, 1.5, backZ - 0.17);
  backAc.rotation.y = Math.PI;
  g.add(backAc);
  for (const dx of [-0.29, 0.29]) {
    tube(g, [0.58 + dx, 1.47, backZ - 0.02], [0.58 + dx, 1.47, backZ - 0.36], 0.022, metal, { segments: 8, outline: OUTLINE_SMALL });
    tube(g, [0.58 + dx, 1.24, backZ - 0.02], [0.58 + dx, 1.46, backZ - 0.3], 0.018, metal, { segments: 8, outline: OUTLINE_SMALL });
  }
  tubeCurve(g, [[0.98, 1.52, backZ - 0.22], [1.0, 1.2, backZ - 0.24], [0.95, 0.5, backZ - 0.2], [0.92, SY + 0.04, backZ - 0.2]], 0.024, toon(0x9aa8bd), { outline: OUTLINE_SMALL, radialSegments: 6, tubularSegments: 12 });

  // ---- conduit and junction box
  tube(g, [x0 + 0.22, 3.02, backZ - 0.045], [x1 - 0.25, 3.02, backZ - 0.045], 0.022, toon(0x5e6d86), { segments: 8, outline: OUTLINE_SMALL });
  rbox(g, 0.28, 0.36, 0.12, 0.025, toon(0x8796ad), { pos: [x0 + 0.32, 2.72, backZ - 0.08], outline: OUTLINE_SMALL });
  plane(g, 0.1, 0.07, basic(0x7fffc4), { pos: [x0 + 0.32, 2.78, backZ - 0.145], rot: [0, Math.PI, 0], receive: false });
  tube(g, [x0 + 0.32, 2.55, backZ - 0.06], [x0 + 0.32, SY + 0.1, backZ - 0.06], 0.024, toon(0x5e6d86), { segments: 8, outline: OUTLINE_SMALL });

  // ---- delivery crates + plant + rear bin
  const crateA = createCrate(0xe6b54c, { bottles: false, w: 0.46, d: 0.36, h: 0.26 });
  crateA.position.set(0.42, SY, backZ - 0.38);
  crateA.rotation.y = 0.08;
  g.add(crateA);
  const crateB = createCrate(0x4a96ca, { bottles: true, bottleColor: 0x2f7a55, w: 0.44, d: 0.35, h: 0.26 });
  crateB.position.set(0.4, SY + 0.262, backZ - 0.39);
  crateB.rotation.y = -0.05;
  g.add(crateB);
  const plant = createPottedPlant({ scale: 0.8, potColor: 0x6c5a4a, leafColor: 0x3f8f65 });
  plant.position.set(-1.35, SY, backZ - 0.36);
  g.add(plant);

  // ---- alley-side service window on the store's left wall
  const leftWinY = 2.46, leftWinZ = -2.35, leftWinW = 0.82, leftWinH = 0.52;
  plane(g, leftWinW, leftWinH, new THREE.MeshBasicMaterial({ map: frostedWindowTexture(false), color: new THREE.Color(1.1, 1.06, 0.99) }), {
    pos: [x0 - 0.012, leftWinY, leftWinZ],
    rot: [0, -Math.PI / 2, 0],
    renderOrder: 2,
  });
  for (const sz of [-1, 1]) box(g, 0.05, leftWinH + 0.1, 0.055, frameDark, { pos: [x0 - 0.032, leftWinY, leftWinZ + sz * (leftWinW / 2 + 0.028)], outline: OUTLINE_SMALL, cast: false });
  for (const sy of [-1, 1]) box(g, 0.05, 0.06, leftWinW + 0.11, frameDark, { pos: [x0 - 0.032, leftWinY + sy * (leftWinH / 2 + 0.03), leftWinZ], outline: OUTLINE_SMALL, cast: false });
  addGlow(g, 0xffc88b, [1.2, 0.9], [x0 - 0.18, leftWinY, leftWinZ], 0.25);
  // vertical drainpipe on the left rear wall
  tube(g, [x0 - 0.05, SY + 0.06, z0 + 0.42], [x0 - 0.05, 3.22, z0 + 0.42], 0.04, toon(0x184858), { segments: 8, outline: OUTLINE_SMALL });
  // small vent grille high on the left wall
  rbox(g, 0.05, 0.3, 0.42, 0.02, toon(0x7e8ca4), { pos: [x0 - 0.03, 2.95, -3.25], outline: OUTLINE_SMALL, cast: false });

  // warm spill for the rear service court
  addPointLight(g, 0xffc88a, 2.4, 4.6, [doorX, 2.35, backZ - 0.55], 2);
  addPointLight(g, 0xffcc92, 1.5, 3.6, [winX, 2.15, backZ - 0.55], 2);
}

/* ------------------------------------------------------------------ */
/*  Roof details                                                       */
/* ------------------------------------------------------------------ */

function buildRoof(g) {
  const roofY = STORE.roofTop;
  const { x0, x1, z0, z1 } = STORE;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;

  // membrane top accent
  box(g, 4.55, 0.02, 3.2, toon(0x586889), { pos: [cx, roofY + 0.012, cz], cast: false });

  // puddles on the flat roof (soft reflections)
  const puddleMat = new THREE.MeshBasicMaterial({
    map: createPuddleDecalTexture('#b9e4ff'),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  plane(g, 1.45, 0.85, puddleMat, { pos: [-2.25, roofY + 0.028, -1.35], rot: [-Math.PI / 2, 0, 0], renderOrder: 2 });
  plane(g, 1.0, 0.68, puddleMat, { pos: [0.2, roofY + 0.028, -2.1], rot: [-Math.PI / 2, 0, 0.35], renderOrder: 2 });

  // air-conditioner outdoor units on the roof
  const ac1 = createACUnit({ width: 0.92, height: 0.5, depth: 0.52 });
  ac1.position.set(-2.55, roofY + 0.03, -2.75);
  g.add(ac1);
  const ac2 = createACUnit({ width: 0.8, height: 0.44, depth: 0.48 });
  ac2.position.set(-0.92, roofY + 0.03, -2.95);
  ac2.rotation.y = 0.16;
  g.add(ac2);
  // rubber feet pads under the AC units
  for (const [ax, az, aw] of [[-2.55, -2.75, 0.92], [-0.92, -2.95, 0.8]]) {
    for (const sx of [-1, 1]) {
      box(g, 0.12, 0.035, 0.5, toon(0x283247), { pos: [ax + sx * aw * 0.36, roofY + 0.02, az], cast: false });
    }
  }

  // ducting from the units along the roof
  const ductMat = toon(0x8d9ab2);
  tubeCurve(g, [[-2.55, roofY + 0.3, -2.55], [-2.55, roofY + 0.12, -2.42], [-2.85, roofY + 0.1, -2.25], [-3.2, roofY + 0.1, -2.55]], 0.055, ductMat, { outline: OUTLINE_SMALL, radialSegments: 8 });
  tubeCurve(g, [[-0.92, roofY + 0.26, -2.75], [-0.92, roofY + 0.1, -2.62], [-0.5, roofY + 0.1, -2.55], [-0.3, roofY + 0.1, -2.85]], 0.045, ductMat, { outline: OUTLINE_SMALL, radialSegments: 8 });

  // water tank at the back-left
  const tankMat = toon(0xa4b2c8);
  const tankX = -3.05, tankZ = -3.25, tankY = roofY + 0.2 + 0.34;
  for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
    cyl(g, 0.022, 0.022, 0.22, toon(0x52627c), { pos: [tankX + dx, roofY + 0.11, tankZ + dz], segments: 8, outline: 0 });
  }
  cyl(g, 0.25, 0.25, 0.6, tankMat, { pos: [tankX, tankY, tankZ], segments: 20, outline: OUTLINE_MED });
  cyl(g, 0.265, 0.265, 0.05, toon(0x7b8ba5), { pos: [tankX, tankY + 0.2, tankZ], segments: 20, outline: OUTLINE_SMALL });
  cyl(g, 0.265, 0.265, 0.05, toon(0x7b8ba5), { pos: [tankX, tankY - 0.16, tankZ], segments: 20, outline: OUTLINE_SMALL });
  cyl(g, 0.1, 0.12, 0.11, toon(0x7b8ba5), { pos: [tankX, tankY + 0.345, tankZ], segments: 14, outline: OUTLINE_SMALL });
  tubeCurve(g, [[tankX, tankY - 0.26, tankZ + 0.2], [tankX + 0.06, roofY + 0.08, tankZ + 0.3], [-2.9, roofY + 0.06, -2.95]], 0.035, ductMat, { outline: OUTLINE_SMALL, radialSegments: 6 });

  // mushroom vent
  cyl(g, 0.075, 0.09, 0.22, toon(0x90a0b8), { pos: [-0.1, roofY + 0.14, -3.25], segments: 12, outline: OUTLINE_SMALL });
  cyl(g, 0.15, 0.06, 0.07, toon(0x72829c), { pos: [-0.1, roofY + 0.285, -3.25], segments: 14, outline: OUTLINE_SMALL });

  // small roof antenna
  tube(g, [0.95, roofY, -3.35], [0.95, roofY + 1.05, -3.35], 0.02, toon(0x5d6b86), { segments: 8, outline: OUTLINE_SMALL });
  for (let i = 0; i < 4; i++) {
    const y = roofY + 0.78 + i * 0.075;
    tube(g, [0.68, y, -3.35], [1.22, y, -3.35], 0.012, toon(0x7a89a5), { segments: 6, outline: OUTLINE_SMALL });
  }
  tube(g, [0.95, roofY + 0.55, -3.35], [0.8, roofY + 0.55, -3.35], 0.035, toon(0x5d6b86), { segments: 8 });
}

/* ------------------------------------------------------------------ */

export function buildStore(world) {
  const g = new THREE.Group();
  g.name = 'store';
  world.add(g);
  const mats = buildShell(g);
  buildStorefront(g, mats);
  buildInterior(g);
  buildRoof(g);
  buildServiceDetails(g);

  // warm spill lights on the sidewalk
  addPointLight(g, 0xffc98a, 7.2, 7.2, [0.35, 1.95, 0.78], 2);
  addPointLight(g, 0xffd39a, 4.8, 6.0, [-2.15, 1.75, 0.72], 2);
  addPointLight(g, 0xffe2b8, 3.0, 5.0, [-2.0, 2.2, -1.7], 2);

  return g;
}

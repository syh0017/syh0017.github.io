import * as THREE from 'three';
import {
  SY,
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
  addGlow,
  addPointLight,
  makeRng,
} from './utils.js';
import {
  vendingFrontTexture,
  binFrontTexture,
  stopSignTexture,
  noticeBoardTexture,
  noboriTexture,
} from './signage.js';

const TAU = Math.PI * 2;
const BIKE_OUTLINE = 0.00072;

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
/*  Air conditioner outdoor unit                                       */
/* ------------------------------------------------------------------ */

let _fanTex = null;
function fanTexture() {
  if (_fanTex) return _fanTex;
  _fanTex = canvasTexture(640, 400, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // fan opening on the left
    ctx.save();
    ctx.translate(192, 200);
    ctx.fillStyle = '#26334a';
    ctx.beginPath();
    ctx.arc(0, 0, 158, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d6f8a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 152, 0, Math.PI * 2);
    ctx.stroke();
    // fan blades
    ctx.fillStyle = '#36465f';
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * TAU) / 5);
      ctx.beginPath();
      ctx.ellipse(58, 0, 76, 30, 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // grille rings
    ctx.strokeStyle = 'rgba(180,198,222,.5)';
    ctx.lineWidth = 5;
    for (const r of [42, 78, 112, 144]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // cross bars
    ctx.strokeStyle = 'rgba(180,198,222,.42)';
    ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.beginPath();
      ctx.moveTo(-154, 0);
      ctx.lineTo(154, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#1b2639';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // louvre vent on the right
    ctx.fillStyle = '#3c4a63';
    roundRectPath(ctx, 388, 92, 212, 216, 18);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#6d7f9b' : '#2e3a50';
      roundRectPath(ctx, 400, 104 + i * 24, 188, 11, 5);
      ctx.fill();
    }
    // tiny badge
    ctx.fillStyle = '#c9d4e3';
    roundRectPath(ctx, 438, 330, 112, 28, 9);
    ctx.fill();
    ctx.fillStyle = '#334058';
    ctx.font = `700 19px ${FONT_JP}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HOSHI', 494, 345);
  });
  return _fanTex;
}

export function createACUnit({ width = 0.86, height = 0.5, depth = 0.46 } = {}) {
  const g = new THREE.Group();
  g.name = 'ac-unit';
  const bodyMat = toon(0xe8ebe4);
  const trimMat = toon(0xb8c3d2);
  const darkMat = toon(0x3a4862);

  // body
  rbox(g, width, height - 0.04, depth, 0.045, bodyMat, { pos: [0, height / 2 + 0.02, 0], outline: OUTLINE_SMALL, segments: 3 });
  // top lid
  rbox(g, width + 0.035, 0.055, depth + 0.035, 0.03, trimMat, { pos: [0, height + 0.005, 0], outline: OUTLINE_SMALL, segments: 2 });
  // front fan panel
  const panelW = width * 0.95;
  const panelH = height * 0.88;
  plane(g, panelW, panelH, new THREE.MeshBasicMaterial({ map: fanTexture(), transparent: true, alphaTest: 0.12 }), {
    pos: [0, height * 0.54, depth / 2 + 0.004],
  });
  // hub cap
  cyl(g, 0.055, 0.06, 0.035, darkMat, { pos: [-width * 0.2, height * 0.55, depth / 2 + 0.02], rot: [Math.PI / 2, 0, 0], segments: 12, outline: OUTLINE_SMALL });
  // side pipe stub
  cyl(g, 0.028, 0.028, 0.11, trimMat, { pos: [width / 2 + 0.06, height * 0.38, -depth * 0.18], rot: [0, 0, Math.PI / 2], segments: 8, outline: OUTLINE_SMALL });
  // feet rails
  for (const sx of [-1, 1]) {
    box(g, 0.12, 0.045, depth + 0.06, darkMat, { pos: [sx * width * 0.34, 0.02, 0], outline: 0, cast: false });
  }
  // small brand badge
  const badgeTex = canvasTexture(256, 72, (ctx, w, h) => {
    ctx.fillStyle = '#199c95';
    roundRectPath(ctx, 4, 4, w - 8, h - 8, 12);
    ctx.fill();
    ctx.fillStyle = '#fff8e8';
    ctx.font = `400 38px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HOSHI', w / 2, h / 2 + 2);
  });
  plane(g, width * 0.3, width * 0.085, new THREE.MeshBasicMaterial({ map: badgeTex }), { pos: [width * 0.22, height * 0.88, depth / 2 + 0.007] });
  return g;
}

/* ------------------------------------------------------------------ */
/*  Vending machine                                                    */
/* ------------------------------------------------------------------ */

export function createVendingMachine(variant = 'tea') {
  const g = new THREE.Group();
  g.name = 'vending-machine';
  const isTea = variant === 'tea';
  const w = 0.72, h = 1.84, d = 0.6;
  const bodyColor = isTea ? 0xe4f1f1 : 0xf8e7ec;
  const accent = isTea ? 0x129a93 : 0xd75f87;
  const bodyMat = toon(bodyColor);
  const accentMat = toon(accent);

  rbox(g, w, h, d, 0.035, bodyMat, { pos: [0, h / 2 + 0.01, 0], outline: OUTLINE_MED, segments: 3 });
  // top cap and base
  rbox(g, w + 0.035, 0.07, d + 0.035, 0.028, accentMat, { pos: [0, h + 0.035, 0], outline: OUTLINE_SMALL });
  rbox(g, w - 0.03, 0.07, d - 0.02, 0.02, toon(0x2a364d), { pos: [0, 0.02, 0], outline: 0, cast: false });
  // colored side bands
  for (const sx of [-1, 1]) {
    box(g, 0.012, 0.34, d * 0.92, accentMat, { pos: [sx * (w / 2 + 0.004), 0.53, 0], cast: false });
    addMesh(g, starGeometry(0.095, 0.04, 0.012), basic(0xfff0cf), {
      pos: [sx * (w / 2 + 0.012), 1.37, 0],
      rot: [0, (sx * Math.PI) / 2, 0],
      cast: false,
      receive: false,
    });
  }
  // front face
  const faceMat = new THREE.MeshBasicMaterial({
    map: vendingFrontTexture(variant),
    color: isTea ? new THREE.Color(1.07, 1.06, 1.03) : new THREE.Color(1.06, 1.04, 1.02),
  });
  plane(g, w - 0.035, h - 0.08, faceMat, { pos: [0, h / 2 + 0.03, d / 2 + 0.012], renderOrder: 2 });
  // little visor / top light bar
  rbox(g, w - 0.08, 0.04, 0.07, 0.015, toon(0xfff4dd), { pos: [0, h - 0.015, d / 2 + 0.03], outline: OUTLINE_SMALL, cast: false });
  addGlow(g, isTea ? 0x9cecff : 0xffb3d2, [1.65, 1.9], [0, 1.15, d / 2 + 0.2], 0.17);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Trash bins                                                         */
/* ------------------------------------------------------------------ */

export function createBin(label, color, icon) {
  const g = new THREE.Group();
  const bodyMat = toon(0xdfe6f0);
  rbox(g, 0.33, 0.47, 0.3, 0.035, bodyMat, { pos: [0, 0.235, 0], outline: OUTLINE_SMALL, segments: 3 });
  rbox(g, 0.355, 0.075, 0.325, 0.028, toon(color), { pos: [0, 0.492, 0], outline: OUTLINE_SMALL, segments: 2 });
  // slot on top
  if (icon === 'bottle') {
    cyl(g, 0.07, 0.07, 0.012, toon(0x101a2b), { pos: [0, 0.533, 0.005], segments: 16, cast: false });
  } else {
    box(g, 0.19, 0.014, 0.07, toon(0x101a2b), { pos: [0, 0.532, 0], cast: false });
  }
  const frontMat = new THREE.MeshBasicMaterial({ map: binFrontTexture(label, color, icon), color: new THREE.Color(1.08, 1.06, 1.01) });
  plane(g, 0.315, 0.435, frontMat, { pos: [0, 0.265, 0.153], renderOrder: 2 });
  return g;
}

/* ------------------------------------------------------------------ */
/*  Umbrella and umbrella stand                                        */
/* ------------------------------------------------------------------ */

function createUmbrella(color, opts = {}) {
  const g = new THREE.Group();
  const { transparent = false, darkBand = 0x2c3f58 } = opts;
  const shaftMat = toon(0xb9c5d7);
  const canopyMat = toon(color, transparent ? { transparent: true, opacity: 0.82 } : {});
  const handleMat = toon(0x4b3a33);
  // shaft
  tube(g, [0, 0.05, 0], [0, 1.14, 0], 0.013, shaftMat, { segments: 6, outline: 0 });
  // tip
  cyl(g, 0.012, 0.02, 0.08, handleMat, { pos: [0, 0.07, 0], segments: 8, outline: 0 });
  // folded canopy
  const canopy = cyl(g, 0.086, 0.03, 0.78, canopyMat, { pos: [0, 0.6, 0], segments: 8, outline: transparent ? 0 : BIKE_OUTLINE * 1.25 });
  if (canopy) canopy.geometry.computeVertexNormals();
  // band
  cyl(g, 0.064, 0.068, 0.048, toon(darkBand), { pos: [0, 0.76, 0], segments: 8, outline: 0, cast: false });
  // curved handle
  addMesh(g, new THREE.TorusGeometry(0.06, 0.018, 7, 14, Math.PI), handleMat, {
    pos: [0.06, 1.14, 0],
    outline: BIKE_OUTLINE,
  });
  return g;
}

export function createUmbrellaStand() {
  const g = new THREE.Group();
  const frameMat = toon(0x8b9ab1);
  const darkMat = toon(0x334159);
  // base tray
  rbox(g, 0.4, 0.055, 0.3, 0.03, darkMat, { pos: [0, 0.035, 0], outline: OUTLINE_SMALL });
  // corner posts
  for (const [x, z] of [[-0.17, -0.12], [0.17, -0.12], [-0.17, 0.12], [0.17, 0.12]]) {
    tube(g, [x, 0.05, z], [x, 0.66, z], 0.018, frameMat, { segments: 8, outline: BIKE_OUTLINE * 1.2 });
  }
  // rims
  for (const y of [0.66, 0.38]) {
    tube(g, [-0.17, y, -0.12], [0.17, y, -0.12], 0.018, frameMat, { segments: 6, outline: BIKE_OUTLINE * 1.1 });
    tube(g, [-0.17, y, 0.12], [0.17, y, 0.12], 0.018, frameMat, { segments: 6, outline: BIKE_OUTLINE * 1.1 });
    tube(g, [-0.17, y, -0.13], [-0.17, y, 0.13], 0.018, frameMat, { segments: 6, outline: BIKE_OUTLINE * 1.1 });
    tube(g, [0.17, y, -0.13], [0.17, y, 0.13], 0.018, frameMat, { segments: 6, outline: BIKE_OUTLINE * 1.1 });
  }
  // little "傘" tag
  const tagTex = canvasTexture(192, 256, (ctx, w, h) => {
    fillRound(ctx, 6, 6, w - 12, h - 12, 18, '#fff3d7', '#1a5363', 8);
    ctx.fillStyle = '#184c5c';
    ctx.font = `800 118px ${FONT_JP}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('傘', w / 2, h / 2 - 8);
    // umbrella icon
    ctx.strokeStyle = '#1a5363';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(w / 2, h - 48, 24, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w / 2, h - 22);
    ctx.lineTo(w / 2, h + 4);
    ctx.stroke();
  });
  plane(g, 0.12, 0.16, new THREE.MeshBasicMaterial({ map: tagTex, color: new THREE.Color(1.08, 1.05, 1.0) }), {
    pos: [0.17, 0.5, 0.17],
    rot: [0, 0.45, 0],
    renderOrder: 2,
  });
  // hanging damp umbrellas
  const specs = [
    { color: 0xf4f6f8, transparent: true, x: -0.085, z: 0.01, tiltZ: -0.06, tiltX: 0.03, darkBand: 0x51738e },
    { color: 0x74d2c3, x: 0.075, z: 0.015, tiltZ: 0.09, tiltX: -0.02, darkBand: 0x276d72 },
    { color: 0xff93b2, x: 0.055, z: -0.075, tiltZ: 0.04, tiltX: 0.1, darkBand: 0x8e3b57 },
    { color: 0xffcf66, x: -0.07, z: -0.07, tiltZ: -0.1, tiltX: -0.08, darkBand: 0x8a6423 },
  ];
  for (const s of specs) {
    const u = createUmbrella(s.color, { transparent: !!s.transparent, darkBand: s.darkBand });
    u.position.set(s.x, 0.07, s.z);
    u.rotation.set(s.tiltX, 0, s.tiltZ);
    g.add(u);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Bicycle (mamachari)                                                */
/* ------------------------------------------------------------------ */

let _wireTex = null;
function wireTexture() {
  if (_wireTex) return _wireTex;
  _wireTex = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#dfe9f3';
    ctx.lineWidth = 7;
    for (let i = 0; i <= 8; i++) {
      const p = (i / 8) * w;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(w, p);
      ctx.stroke();
    }
    ctx.lineWidth = 14;
    ctx.strokeRect(0, 0, w, h);
  });
  return _wireTex;
}

export function createBicycle({ frame = 0x76c9bd, accent = 0xfff0d0, withBox = true } = {}) {
  const g = new THREE.Group();
  g.name = 'bicycle';
  const frameMat = toon(frame);
  const tireMat = toon(0x1a2031);
  const rimMat = toon(0xc2cddd);
  const metalMat = toon(0x9eacc2);
  const darkMat = toon(0x3a4458);
  const seatMat = toon(0x3c2c31);
  const T = (a, b, r, mat = frameMat, out = BIKE_OUTLINE) => tube(g, a, b, r, mat, { segments: 8, outline: out, radialSegments: 8 });

  // wheels
  for (const wx of [-0.5, 0.5]) {
    addMesh(g, new THREE.TorusGeometry(0.245, 0.04, 10, 28), tireMat, { pos: [wx, 0.285, 0], outline: BIKE_OUTLINE });
    addMesh(g, new THREE.TorusGeometry(0.21, 0.013, 6, 28), rimMat, { pos: [wx, 0.285, 0], outline: 0, cast: false });
    // spokes
    const seg = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + (wx > 0 ? 0.2 : 0);
      seg.push(wx + Math.cos(a) * 0.035, 0.285 + Math.sin(a) * 0.035, 0, wx + Math.cos(a) * 0.2, 0.285 + Math.sin(a) * 0.2, 0);
    }
    const spokeGeo = new THREE.BufferGeometry();
    spokeGeo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    const spokes = new THREE.LineSegments(spokeGeo, new THREE.LineBasicMaterial({ color: 0x9aacc5, transparent: true, opacity: 0.8 }));
    spokes.frustumCulled = false;
    g.add(spokes);
    // hub
    cyl(g, 0.036, 0.036, 0.12, rimMat, { pos: [wx, 0.285, 0], rot: [Math.PI / 2, 0, 0], segments: 10, outline: BIKE_OUTLINE, cast: false });
    // mudguard
    addMesh(g, new THREE.TorusGeometry(0.286, 0.032, 7, 24, Math.PI * 1.12), frameMat, {
      pos: [wx, 0.285, 0],
      rot: [0, 0, 0.35],
      outline: BIKE_OUTLINE,
      cast: false,
    });
  }

  // frame tubes
  tubeCurve(g, [[0.33, 0.64, 0], [0.2, 0.44, 0], [0.04, 0.32, 0], [-0.06, 0.285, 0]], 0.031, frameMat, { outline: BIKE_OUTLINE, radialSegments: 8, tubularSegments: 18 });
  tubeCurve(g, [[0.365, 0.86, 0], [0.16, 0.64, 0], [-0.04, 0.6, 0], [-0.205, 0.74, 0]], 0.027, frameMat, { outline: BIKE_OUTLINE, radialSegments: 8, tubularSegments: 18 });
  T([-0.06, 0.285, 0], [-0.22, 0.8, 0], 0.03, frameMat);
  T([-0.22, 0.8, 0], [-0.25, 0.975, 0], 0.022, metalMat);
  T([0.335, 0.62, 0], [0.4, 0.92, 0], 0.042, frameMat, BIKE_OUTLINE * 1.15);
  // rear triangle
  for (const sz of [-1, 1]) {
    T([-0.06, 0.285, sz * 0.04], [-0.5, 0.285, sz * 0.055], 0.02, frameMat);
    T([-0.19, 0.65, sz * 0.035], [-0.5, 0.285, sz * 0.06], 0.019, frameMat);
    // fork legs
    T([0.335, 0.64, sz * 0.048], [0.5, 0.285, sz * 0.06], 0.024, frameMat);
  }
  T([0.335, 0.645, -0.06], [0.335, 0.645, 0.06], 0.025, frameMat);
  // saddle
  rbox(g, 0.27, 0.068, 0.16, 0.034, seatMat, { pos: [-0.255, 0.995, 0], outline: BIKE_OUTLINE, segments: 3 });
  rbox(g, 0.16, 0.045, 0.105, 0.022, seatMat, { pos: [-0.13, 1.0, 0], outline: BIKE_OUTLINE, segments: 2 });
  // seat spring hints
  for (const sz of [-0.04, 0.04]) {
    cyl(g, 0.018, 0.018, 0.065, metalMat, { pos: [-0.34, 0.955, sz], segments: 8, outline: BIKE_OUTLINE, cast: false });
  }

  // stem + handlebar
  T([0.4, 0.92, 0], [0.435, 1.075, 0], 0.024, metalMat);
  tubeCurve(g, [[0.335, 1.1, -0.275], [0.39, 1.06, -0.15], [0.435, 1.05, 0], [0.39, 1.06, 0.15], [0.335, 1.1, 0.275]], 0.021, metalMat, {
    outline: BIKE_OUTLINE,
    radialSegments: 8,
    tubularSegments: 20,
  });
  for (const sz of [-1, 1]) {
    T([0.335, 1.1, sz * 0.275], [0.285, 1.105, sz * 0.33], 0.031, darkMat);
  }
  // bell
  addMesh(g, new THREE.SphereGeometry(0.043, 12, 8, 0, TAU, 0, Math.PI * 0.62), toon(0xf4c65a), {
    pos: [0.39, 1.095, 0.14],
    outline: BIKE_OUTLINE,
    cast: false,
  });
  // front basket
  const basketMat = new THREE.MeshBasicMaterial({
    map: wireTexture(),
    transparent: true,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
    color: 0xe6eef8,
  });
  const bc = [0.65, 0.83, 0];
  const bw = 0.32, bh = 0.24, bd = 0.34;
  plane(g, bd, bh, basketMat, { pos: [bc[0] + bw / 2, bc[1], bc[2]], rot: [0, Math.PI / 2, 0], renderOrder: 2 });
  plane(g, bd, bh, basketMat, { pos: [bc[0] - bw / 2, bc[1], bc[2]], rot: [0, -Math.PI / 2, 0], renderOrder: 2 });
  plane(g, bw, bh, basketMat, { pos: [bc[0], bc[1], bc[2] + bd / 2], renderOrder: 2 });
  plane(g, bw, bh, basketMat, { pos: [bc[0], bc[1], bc[2] - bd / 2], rot: [0, Math.PI, 0], renderOrder: 2 });
  plane(g, bw, bd, basketMat, { pos: [bc[0], bc[1] - bh / 2, bc[2]], rot: [-Math.PI / 2, 0, 0], renderOrder: 2 });
  // basket rim
  const yTop = bc[1] + bh / 2;
  const yBot = bc[1] - bh / 2;
  for (const y of [yTop, yBot]) {
    T([bc[0] - bw / 2, y, bc[2] - bd / 2], [bc[0] + bw / 2, y, bc[2] - bd / 2], 0.011, metalMat, BIKE_OUTLINE * 0.7);
    T([bc[0] - bw / 2, y, bc[2] + bd / 2], [bc[0] + bw / 2, y, bc[2] + bd / 2], 0.011, metalMat, BIKE_OUTLINE * 0.7);
    T([bc[0] - bw / 2, y, bc[2] - bd / 2], [bc[0] - bw / 2, y, bc[2] + bd / 2], 0.011, metalMat, BIKE_OUTLINE * 0.7);
    T([bc[0] + bw / 2, y, bc[2] - bd / 2], [bc[0] + bw / 2, y, bc[2] + bd / 2], 0.011, metalMat, BIKE_OUTLINE * 0.7);
  }
  T([bc[0] - bw / 2, 0.78, 0], [0.36, 0.95, 0], 0.013, metalMat, BIKE_OUTLINE * 0.8);
  T([bc[0] - bw / 2, 0.78, 0], [0.42, 0.78, 0], 0.013, metalMat, BIKE_OUTLINE * 0.8);

  // chain guard + crank + pedal + kickstand
  rbox(g, 0.62, 0.125, 0.032, 0.02, frameMat, { pos: [-0.28, 0.335, 0.078], outline: BIKE_OUTLINE, segments: 2 });
  T([-0.06, 0.29, 0.09], [-0.015, 0.155, 0.105], 0.018, metalMat);
  rbox(g, 0.12, 0.034, 0.08, 0.01, darkMat, { pos: [-0.015, 0.145, 0.13], outline: BIKE_OUTLINE, segments: 2 });
  T([-0.1, 0.29, 0.02], [-0.21, 0.02, 0.2], 0.016, metalMat);
  rbox(g, 0.055, 0.03, 0.1, 0.01, darkMat, { pos: [-0.21, 0.02, 0.23], outline: 0, cast: false });

  // rear rack
  for (const sz of [-1, 1]) {
    T([-0.9, 0.665, sz * 0.1], [-0.4, 0.665, sz * 0.1], 0.014, darkMat);
    T([-0.86, 0.665, sz * 0.1], [-0.5, 0.285, sz * 0.065], 0.012, darkMat);
    T([-0.42, 0.665, sz * 0.1], [-0.5, 0.285, sz * 0.065], 0.012, darkMat);
  }
  for (const x of [-0.9, -0.66, -0.4]) T([x, 0.665, -0.1], [x, 0.665, 0.1], 0.014, darkMat);
  // cute delivery box strapped to the rack
  if (withBox) {
    rbox(g, 0.28, 0.2, 0.26, 0.03, toon(0xf7ecd4), { pos: [-0.65, 0.78, 0], outline: BIKE_OUTLINE, segments: 2 });
    addMesh(g, starGeometry(0.065, 0.028, 0.008), basic(0xffb24a), { pos: [-0.65, 0.785, 0.134], cast: false, receive: false });
    box(g, 0.285, 0.055, 0.265, toon(0x18a198), { pos: [-0.65, 0.895, 0], outline: BIKE_OUTLINE, cast: false });
  }
  // headlight + rear reflector
  cyl(g, 0.045, 0.038, 0.075, basic(0xffe4a8), { pos: [0.585, 0.7, 0], rot: [0, 0, Math.PI / 2], segments: 12, outline: BIKE_OUTLINE, cast: false });
  cyl(g, 0.02, 0.02, 0.04, toon(0x95a5bd), { pos: [0.535, 0.7, 0], rot: [0, 0, Math.PI / 2], segments: 8, outline: 0, cast: false });
  box(g, 0.025, 0.055, 0.075, basic(0xff5f6d), { pos: [-0.915, 0.61, 0], cast: false, receive: false });

  return g;
}

/* ------------------------------------------------------------------ */
/*  Plastic crates, recycling bin, potted plants                       */
/* ------------------------------------------------------------------ */

export function createCrate(color = 0xe6b64a, { bottles = true, bottleColor = 0x2f6e4f, w = 0.46, d = 0.36, h = 0.27, label = '' } = {}) {
  const g = new THREE.Group();
  const mat = toon(color);
  const bar = 0.036;
  // floor + corner posts
  box(g, w, 0.035, d, mat, { pos: [0, 0.018, 0], outline: OUTLINE_SMALL });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(g, bar, h, bar, mat, { pos: [sx * (w / 2 - bar / 2), h / 2, sz * (d / 2 - bar / 2)], outline: OUTLINE_SMALL });
  }
  // slatted sides (front/back + left/right)
  for (const level of [0.32, 0.62, 0.92]) {
    const y = level * h;
    for (const sz of [-1, 1]) {
      box(g, w - bar * 2, bar * 0.85, bar * 0.55, mat, { pos: [0, y, sz * (d / 2 - bar * 0.25)], outline: 0, cast: false });
    }
    for (const sx of [-1, 1]) {
      box(g, bar * 0.55, bar * 0.85, d - bar * 2, mat, { pos: [sx * (w / 2 - bar * 0.25), y, 0], outline: 0, cast: false });
    }
  }
  // top rim
  for (const sz of [-1, 1]) {
    box(g, w, bar, bar, mat, { pos: [0, h, sz * (d / 2 - bar / 2)], outline: OUTLINE_SMALL });
    box(g, bar, bar, d, mat, { pos: [sz * (w / 2 - bar / 2), h, 0], outline: OUTLINE_SMALL });
  }
  // bottles poking out
  if (bottles) {
    const bm = toon(bottleColor, { transparent: true, opacity: 0.9 });
    const capM = toon(0xf5c64b);
    for (let ix = 0; ix < 4; ix++) {
      for (let iz = 0; iz < 3; iz++) {
        const x = -w / 2 + 0.09 + ix * 0.095;
        const z = -d / 2 + 0.085 + iz * 0.095;
        cyl(g, 0.032, 0.034, 0.22, bm, { pos: [x, 0.19, z], segments: 8, outline: 0, cast: false });
        cyl(g, 0.02, 0.02, 0.045, capM, { pos: [x, 0.32, z], segments: 8, outline: 0, cast: false });
      }
    }
  }
  if (label) {
    const tex = canvasTexture(384, 128, (ctx, ww, hh) => {
      ctx.clearRect(0, 0, ww, hh);
      roundRectPath(ctx, 8, 16, ww - 16, hh - 32, 22);
      ctx.fillStyle = 'rgba(255,248,232,.92)';
      ctx.fill();
      ctx.strokeStyle = '#204e60';
      ctx.lineWidth = 5;
      ctx.stroke();
      setText(ctx, label, ww / 2, hh / 2 + 2, { font: FONT_DISPLAY, weight: 400, size: 52, color: '#1e4b5c', align: 'center', baseline: 'middle' });
    });
    plane(g, 0.3, 0.1, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1 }), { pos: [0, h * 0.6, d / 2 + 0.012], renderOrder: 3 });
  }
  return g;
}

export function createRecycleBin() {
  const g = new THREE.Group();
  const bodyMat = toon(0xe6edf5);
  cyl(g, 0.145, 0.16, 0.58, bodyMat, { pos: [0, 0.29, 0], segments: 16, outline: OUTLINE_SMALL });
  cyl(g, 0.152, 0.152, 0.095, toon(0x3296c9), { pos: [0, 0.585, 0], segments: 16, outline: OUTLINE_SMALL });
  cyl(g, 0.15, 0.155, 0.035, toon(0xeff4fa), { pos: [0, 0.645, 0], segments: 16, outline: OUTLINE_SMALL });
  cyl(g, 0.068, 0.068, 0.012, toon(0x0d1626), { pos: [0, 0.666, 0], segments: 16, cast: false });
  const tex = canvasTexture(256, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    roundRectPath(ctx, 8, 12, w - 16, h - 24, 16);
    ctx.fillStyle = '#e9f4fb';
    ctx.fill();
    ctx.strokeStyle = '#2e8fbe';
    ctx.lineWidth = 6;
    ctx.stroke();
    setText(ctx, 'かん・びん', w / 2, h / 2 - 20, { font: FONT_JP, weight: 800, size: 44, color: '#236182', align: 'center', baseline: 'middle' });
    setText(ctx, 'RECYCLE', w / 2, h / 2 + 30, { font: FONT_JP, weight: 800, size: 26, color: '#6b93ad', align: 'center', baseline: 'middle', letterSpacing: 4 });
  });
  plane(g, 0.21, 0.16, new THREE.MeshBasicMaterial({ map: tex, transparent: true }), { pos: [0, 0.35, 0.153], renderOrder: 2 });
  return g;
}

export function createPottedPlant({ scale = 1, potColor = 0x7b533b, leafColor = 0x3e9066 } = {}) {
  const g = new THREE.Group();
  const potMat = toon(potColor);
  const leafMat = toon(leafColor);
  const leafDark = toon(0x2b6d52);
  const leafLight = toon(0x66b67e);
  cyl(g, 0.16, 0.115, 0.28, potMat, { pos: [0, 0.14, 0], segments: 12, outline: BIKE_OUTLINE * 1.3 });
  cyl(g, 0.175, 0.17, 0.055, potMat, { pos: [0, 0.275, 0], segments: 12, outline: BIKE_OUTLINE * 1.3 });
  cyl(g, 0.15, 0.15, 0.012, toon(0x32261f), { pos: [0, 0.3, 0], segments: 12, cast: false });
  // stems
  const stems = [
    [0, 0.3, 0, -0.03, 0.58, 0.01],
    [0.04, 0.3, 0.03, 0.14, 0.55, 0.08],
    [-0.04, 0.3, -0.02, -0.14, 0.52, -0.06],
  ];
  for (const [x1, y1, z1, x2, y2, z2] of stems) tubeCurve(g, [[x1, y1, z1], [(x1 + x2) / 2 + 0.02, (y1 + y2) / 2, (z1 + z2) / 2], [x2, y2, z2]], 0.018, leafDark, { outline: BIKE_OUTLINE, radialSegments: 6, tubularSegments: 8 });
  const blobs = [
    [0.0, 0.65, 0.0, 0.2, leafMat],
    [0.16, 0.6, 0.06, 0.17, leafLight],
    [-0.16, 0.58, -0.05, 0.18, leafMat],
    [0.06, 0.78, -0.05, 0.16, leafLight],
    [-0.08, 0.75, 0.08, 0.15, leafDark],
    [0.04, 0.55, 0.14, 0.14, leafDark],
    [-0.05, 0.56, -0.15, 0.14, leafMat],
  ];
  for (const [x, y, z, r, m] of blobs) {
    const blob = addMesh(g, new THREE.IcosahedronGeometry(1, 1), m, { pos: [x, y, z], scale: [r, r * 0.82, r], outline: BIKE_OUTLINE * 1.4, rot: [x * 8, y * 5, z * 9] });
    blob.geometry.computeVertexNormals();
  }
  g.scale.setScalar(scale);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Shop cat waiting out the rain under the canopy                     */
/* ------------------------------------------------------------------ */

export function createShopCat() {
  const g = new THREE.Group();
  g.name = 'shop-cat';
  const cream = toon(0xf8e8cf);
  const orange = toon(0xe9a45b);
  const white = toon(0xfff8ec);
  const pink = toon(0xf3a6b5);
  const dark = toon(0x35272b);
  const collarMat = toon(0xd24658);
  const bellMat = basic(0xffd36e);
  bellMat.color.multiplyScalar(1.25);

  const blob = (r, mat, pos, scale, rot = [0, 0, 0], outline = 0.0007) =>
    addMesh(g, new THREE.SphereGeometry(r, 16, 12), mat, { pos, scale, rot, outline, cast: true });

  // body: cream back, orange saddle, white bib
  blob(0.13, cream, [0, 0.17, -0.02], [1.02, 1.22, 0.96]);
  blob(0.108, orange, [0, 0.235, -0.07], [1.02, 0.9, 0.72]);
  blob(0.092, white, [0, 0.165, 0.07], [0.94, 1.12, 0.56]);
  // front legs
  tube(g, [-0.062, 0.055, 0.075], [-0.055, 0.18, 0.085], 0.036, white, { segments: 8, outline: 0.00065, radialSegments: 8 });
  tube(g, [0.062, 0.055, 0.075], [0.055, 0.18, 0.085], 0.036, white, { segments: 8, outline: 0.00065, radialSegments: 8 });
  blob(0.044, white, [-0.06, 0.045, 0.088], [1.0, 0.78, 1.18]);
  blob(0.044, white, [0.06, 0.045, 0.088], [1.0, 0.78, 1.18]);
  // head
  blob(0.116, cream, [0, 0.372, 0.022], [1.06, 0.96, 0.95]);
  blob(0.077, orange, [-0.042, 0.412, 0.0], [1.0, 0.68, 0.96]);
  blob(0.06, white, [0, 0.35, 0.098], [1.08, 0.74, 0.54]);
  // ears (low-poly cones, slightly pitched)
  const earGeo = new THREE.ConeGeometry(0.052, 0.098, 4);
  earGeo.rotateY(Math.PI / 4);
  addMesh(g, earGeo, orange, { pos: [-0.078, 0.472, 0.004], rot: [0, 0, 0.18], outline: 0.0007 });
  addMesh(g, earGeo, orange, { pos: [0.078, 0.472, 0.004], rot: [0, 0, -0.18], outline: 0.0007 });
  addMesh(g, new THREE.ConeGeometry(0.027, 0.055, 4).rotateY(Math.PI / 4), pink, { pos: [-0.074, 0.463, 0.036], rot: [0.1, 0, 0.18], cast: false });
  addMesh(g, new THREE.ConeGeometry(0.027, 0.055, 4).rotateY(Math.PI / 4), pink, { pos: [0.074, 0.463, 0.036], rot: [0.1, 0, -0.18], cast: false });
  // happy closed eyes
  for (const sx of [-1, 1]) {
    addMesh(g, new THREE.TorusGeometry(0.021, 0.0062, 6, 12, Math.PI), dark, {
      pos: [sx * 0.046, 0.383, 0.119],
      outline: 0,
      cast: false,
    });
  }
  // tiny pink nose
  addMesh(g, new THREE.SphereGeometry(0.013, 8, 6), pink, { pos: [0, 0.353, 0.137], scale: [1.15, 0.8, 0.7], cast: false });
  // collar + bell
  addMesh(g, new THREE.TorusGeometry(0.082, 0.014, 8, 20), collarMat, { pos: [0, 0.3, 0.022], rot: [Math.PI / 2, 0, 0], outline: 0.0006 });
  addMesh(g, new THREE.SphereGeometry(0.026, 10, 8), bellMat, { pos: [0, 0.272, 0.108], outline: 0.0006, cast: false });
  // tail curling around the side
  tubeCurve(g, [[0.07, 0.082, -0.1], [0.175, 0.055, -0.11], [0.258, 0.07, -0.025], [0.24, 0.122, 0.064], [0.158, 0.14, 0.1]], 0.027, orange, {
    outline: 0.0007,
    radialSegments: 8,
    tubularSegments: 20,
  });
  blob(0.03, cream, [0.144, 0.145, 0.106], [1, 1, 1], [0, 0, 0], 0.0006);
  g.scale.setScalar(1.16);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Roadside stop sign                                                 */
/* ------------------------------------------------------------------ */

export function createStopSign() {
  const g = new THREE.Group();
  const postMat = toon(0x9ba9c0);
  const baseMat = toon(0x78849d);
  cyl(g, 0.13, 0.16, 0.09, baseMat, { pos: [0, 0.045, 0], segments: 16, outline: OUTLINE_SMALL });
  cyl(g, 0.032, 0.04, 2.28, postMat, { pos: [0, 1.24, 0], segments: 10, outline: OUTLINE_SMALL });
  const signMat = new THREE.MeshBasicMaterial({
    map: stopSignTexture(),
    transparent: true,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    color: new THREE.Color(1.08, 1.04, 1.0),
  });
  plane(g, 0.69, 0.69, signMat, { pos: [0, 2.08, 0.055], renderOrder: 2 });
  // back plate brackets
  box(g, 0.09, 0.09, 0.025, baseMat, { pos: [0, 2.08, 0.033], cast: false });
  return g;
}

/* ------------------------------------------------------------------ */
/*  Community notice board                                             */
/* ------------------------------------------------------------------ */

export function createNoticeBoard() {
  const g = new THREE.Group();
  const wood = toon(0x654638);
  const woodDark = toon(0x473129);
  const roofMat = toon(0x38536c);
  const postH = 1.9;
  // posts
  for (const sx of [-1, 1]) {
    box(g, 0.075, postH, 0.075, woodDark, { pos: [sx * 0.48, postH / 2, -0.04], outline: OUTLINE_SMALL });
    // little post caps
    box(g, 0.1, 0.04, 0.1, wood, { pos: [sx * 0.48, postH + 0.02, -0.04], outline: OUTLINE_SMALL, cast: false });
  }
  // board backing and timber frame
  rbox(g, 1.04, 1.2, 0.07, 0.025, wood, { pos: [0, 1.3, 0.01], outline: OUTLINE_SMALL });
  const boardMat = new THREE.MeshBasicMaterial({ map: noticeBoardTexture(), color: new THREE.Color(1.06, 1.04, 0.99) });
  plane(g, 0.92, 1.11, boardMat, { pos: [0, 1.3, 0.052], renderOrder: 2 });
  // frame trims
  for (const sx of [-1, 1]) box(g, 0.045, 1.2, 0.09, woodDark, { pos: [sx * 0.5, 1.3, 0.05], outline: OUTLINE_SMALL, cast: false });
  for (const sy of [-1, 1]) box(g, 1.045, 0.045, 0.09, woodDark, { pos: [0, 1.3 + sy * 0.58, 0.05], outline: OUTLINE_SMALL, cast: false });
  // little gabled roof
  for (const sz of [-1, 1]) {
    rbox(g, 1.2, 0.045, 0.24, 0.015, roofMat, {
      pos: [0, 2.0, sz * 0.095],
      rot: [sz * 0.55, 0, 0],
      outline: OUTLINE_SMALL,
    });
  }
  box(g, 1.23, 0.055, 0.06, wood, { pos: [0, 2.062, 0], outline: OUTLINE_SMALL, cast: false });
  // little hanging lamp under the roof
  const bulb = basic(0xffdf9f);
  bulb.color.multiplyScalar(1.9);
  addMesh(g, new THREE.SphereGeometry(0.04, 10, 8), bulb, { pos: [0, 1.91, 0.19], cast: false, receive: false });
  addGlow(g, 0xffc97d, 0.55, [0, 1.86, 0.25], 0.4);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Nobori banner                                                      */
/* ------------------------------------------------------------------ */

export function createNobori() {
  const g = new THREE.Group();
  const poleMat = toon(0x9ba9c0);
  const darkMat = toon(0x42516b);
  cyl(g, 0.12, 0.14, 0.08, toon(0x76849e), { pos: [0, 0.04, 0], segments: 14, outline: OUTLINE_SMALL });
  tube(g, [0, 0.08, 0], [0, 2.22, 0], 0.024, poleMat, { segments: 8, outline: OUTLINE_SMALL });
  // top and bottom cross rods
  tube(g, [0, 2.17, 0], [0.5, 2.17, 0], 0.014, poleMat, { segments: 6, outline: BIKE_OUTLINE });
  tube(g, [0, 0.92, 0], [0.5, 0.92, 0], 0.014, poleMat, { segments: 6, outline: BIKE_OUTLINE });
  const flagMat = new THREE.MeshBasicMaterial({
    map: noboriTexture(),
    side: THREE.DoubleSide,
    color: new THREE.Color(1.05, 1.02, 0.95),
  });
  plane(g, 0.44, 1.18, flagMat, { pos: [0.25, 1.545, 0.006], segX: 1, segY: 10, renderOrder: 3 });
  // little pole finial star
  addMesh(g, starGeometry(0.055, 0.024, 0.018), basic(0xffc76c), { pos: [0, 2.26, 0], cast: false, receive: false });
  return g;
}

/* ------------------------------------------------------------------ */
/*  Placement                                                          */
/* ------------------------------------------------------------------ */

export function buildProps(world) {
  // two glowing vending machines on the store's right-hand wall
  const vendA = createVendingMachine('tea');
  vendA.position.set(1.735, SY + 0.005, -0.95);
  vendA.rotation.y = Math.PI / 2;
  world.add(vendA);
  const vendB = createVendingMachine('soda');
  vendB.position.set(1.735, SY + 0.005, -1.74);
  vendB.rotation.y = Math.PI / 2;
  world.add(vendB);
  addGlow(world, 0xa6ecff, [1.7, 1.9], [2.17, 1.2, -0.95], 0.16);
  addGlow(world, 0xffb6d3, [1.6, 1.8], [2.17, 1.2, -1.74], 0.15);
  addPointLight(world, 0xb8f2ff, 2.5, 4.6, [2.25, 1.25, -0.95], 2);
  addPointLight(world, 0xffc4dd, 2.0, 4.2, [2.25, 1.25, -1.74], 2);

  // wall-mounted air conditioner above the machines
  const wallAc = createACUnit({ width: 0.82, height: 0.55, depth: 0.38 });
  wallAc.position.set(1.565, 2.3, -2.14);
  wallAc.rotation.y = Math.PI / 2;
  world.add(wallAc);
  // wall brackets + drain hose
  for (const z of [-2.44, -1.84]) {
    tube(world, [1.36, 2.26, z], [1.78, 2.26, z], 0.026, toon(0x8e9cb3), { segments: 8, outline: OUTLINE_SMALL });
    tube(world, [1.36, 2.06, z], [1.7, 2.26, z], 0.018, toon(0x8e9cb3), { segments: 8, outline: OUTLINE_SMALL });
  }
  tubeCurve(world, [[1.67, 2.31, -2.44], [1.68, 2.05, -2.46], [1.58, 1.2, -2.52], [1.52, 0.16, -2.58]], 0.026, toon(0x9aa8bd), { outline: OUTLINE_SMALL, radialSegments: 6, tubularSegments: 16 });

  // recycling boxes under the store window
  const bins = [
    ['もえるゴミ', '#e8833a', 'burn', -3.43],
    ['ペットボトル', '#2f9bb5', 'bottle', -3.08],
    ['かん・びん', '#4a9c6f', 'can', -2.73],
  ];
  for (const [label, color, icon, x] of bins) {
    const bin = createBin(label, color, icon);
    bin.position.set(x, SY, 0.26);
    world.add(bin);
  }

  // umbrella stand next to the door
  const stand = createUmbrellaStand();
  stand.position.set(-0.57, SY, 0.4);
  stand.scale.setScalar(1.1);
  world.add(stand);

  // the shop cat, waiting out the rain at the edge of the welcome mat
  const cat = createShopCat();
  cat.position.set(1.16, SY, 0.34);
  cat.rotation.y = 0.52;
  world.add(cat);

  // bicycle parked along the shop front
  const bike1 = createBicycle({ frame: 0x75c9bc, withBox: true });
  bike1.position.set(-2.28, SY + 0.008, 1.0);
  bike1.rotation.y = 0.055;
  world.add(bike1);

  // second bicycle tucked behind the vending corner
  const bike2 = createBicycle({ frame: 0x3f617f, withBox: true });
  bike2.position.set(2.83, SY + 0.008, -3.55);
  bike2.rotation.y = Math.PI / 2 + 0.04;
  world.add(bike2);

  // stacked drink crates and a recycling bin behind the machines
  const crate1 = createCrate(0xe8b54b, { bottles: false });
  crate1.position.set(1.88, SY, -2.43);
  crate1.rotation.y = 0.04;
  world.add(crate1);
  const crate2 = createCrate(0x4b95cc, { bottles: true, bottleColor: 0x317a57 });
  crate2.position.set(1.88, SY + 0.262, -2.43);
  crate2.rotation.y = -0.03;
  world.add(crate2);
  const rb = createRecycleBin();
  rb.position.set(2.4, SY, -2.47);
  world.add(rb);

  // a little plant by the crates
  const plant = createPottedPlant({ scale: 0.85 });
  plant.position.set(2.87, SY, -2.4);
  world.add(plant);

  // stop sign by the side-road crossing
  const stop = createStopSign();
  stop.position.set(2.92, SY, -0.62);
  stop.rotation.y = -0.12;
  world.add(stop);

  // community notice board at the mouth of the alley
  const notice = createNoticeBoard();
  notice.position.set(-5.06, SY, 0.56);
  notice.rotation.y = 0.035;
  world.add(notice);
  addPointLight(world, 0xffce8c, 1.4, 3.0, [-5.06, 1.9, 0.95], 2);
}

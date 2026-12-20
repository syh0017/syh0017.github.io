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
  addMesh,
  addGlow,
  addPointLight,
  makeRng,
} from './utils.js';
import { createACUnit, createCrate, createPottedPlant } from './props.js';
import { lanternTexture, verticalNeonTexture } from './signage.js';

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
/*  Textures                                                           */
/* ------------------------------------------------------------------ */

function izakayaDoorTexture() {
  return canvasTexture(384, 1024, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffe4ad');
    g.addColorStop(0.55, '#ffd28b');
    g.addColorStop(1, '#eab368');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // warm glow behind paper
    const rg = ctx.createRadialGradient(w / 2, h * 0.42, 20, w / 2, h * 0.42, w * 0.62);
    rg.addColorStop(0, 'rgba(255,247,210,.8)');
    rg.addColorStop(1, 'rgba(255,226,165,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
    // shoji grid
    ctx.fillStyle = '#4b2f24';
    const cols = 4, rows = 8;
    for (let i = 0; i <= cols; i++) {
      const x = (i / cols) * w;
      ctx.fillRect(x - (i === 0 || i === cols ? 18 : 6), 0, i === 0 || i === cols ? 36 : 12, h);
    }
    for (let j = 0; j <= rows; j++) {
      const y = (j / rows) * h;
      ctx.fillRect(0, y - (j === 0 || j === rows ? 22 : 6), w, j === 0 || j === rows ? 44 : 12);
    }
    // top transom bar
    ctx.fillStyle = '#3d261e';
    ctx.fillRect(0, 150, w, 40);
    // small hanging sign inside the glass
    fillRound(ctx, 108, 330, 168, 190, 14, 'rgba(255,248,226,.93)', '#8e3c2c', 8);
    ctx.fillStyle = '#7a2f24';
    ctx.font = `700 58px ${FONT_JP}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('営', w / 2, 392);
    ctx.fillText('業', w / 2, 456);
    ctx.fillStyle = '#a54c34';
    ctx.font = `800 26px ${FONT_JP}`;
    ctx.fillText('17:00 - 24:00', w / 2, 504);
    // glass reflection
    ctx.fillStyle = 'rgba(255,255,255,.09)';
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(130, 0);
    ctx.lineTo(40, 640);
    ctx.closePath();
    ctx.fill();
    // door handle
    ctx.fillStyle = '#2d1d18';
    ctx.fillRect(w - 46, 530, 16, 150);
  });
}

function norenTexture() {
  return canvasTexture(640, 384, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // three indigo panels with slits
    const panels = 3;
    const pw = w / panels;
    for (let i = 0; i < panels; i++) {
      const x = i * pw + 5;
      fillRound(ctx, x, 10, pw - 10, h - 20, 14, '#263b5f');
      ctx.fillStyle = 'rgba(255,255,255,.055)';
      for (let yy = 40; yy < h - 30; yy += 42) ctx.fillRect(x + 8, yy, pw - 26, 4);
      ctx.fillStyle = '#16253f';
      ctx.fillRect(x + pw - 12, 0, 8, h);
    }
    // white crest + words
    ctx.fillStyle = '#f3e5c9';
    ctx.beginPath();
    ctx.arc(w / 2, 110, 48, 0, Math.PI * 2);
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#f3e5c9';
    ctx.stroke();
    drawStar(ctx, w / 2, 110, 28, 12, '#f3e5c9');
    ctx.font = `400 150px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f5e8cc';
    ctx.fillText('酒場', w / 2, 250);
    // rod sleeves
    ctx.fillStyle = '#16253f';
    ctx.fillRect(0, 10, w, 18);
    ctx.fillRect(0, h - 28, w, 18);
  });
}

function upstairsWindowTexture() {
  return canvasTexture(512, 576, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffd9b7');
    g.addColorStop(0.42, '#ffb6ac');
    g.addColorStop(1, '#b77a95');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // curtain folds
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,240,220,.22)' : 'rgba(84,42,74,.16)';
      ctx.beginPath();
      ctx.moveTo(i * 88, 0);
      ctx.quadraticCurveTo(i * 88 + 40, h * 0.5, i * 88 - 10, h);
      ctx.lineTo(i * 88 + 56, h);
      ctx.quadraticCurveTo(i * 88 + 90, h * 0.5, i * 88 + 46, 0);
      ctx.closePath();
      ctx.fill();
    }
    // silhouettes of bottles on a shelf
    ctx.fillStyle = 'rgba(78,43,62,.58)';
    for (let i = 0; i < 5; i++) {
      const x = 164 + i * 42;
      const bh = 70 + (i % 3) * 30;
      ctx.fillRect(x, 420 - bh, 18, bh);
      ctx.fillRect(x + 4, 420 - bh - 26, 10, 28);
    }
    ctx.fillStyle = 'rgba(58,34,52,.66)';
    ctx.fillRect(130, 418, 260, 14);
    // potted plant
    ctx.fillStyle = '#4b3a5e';
    ctx.fillRect(400, 470, 44, 54);
    ctx.fillStyle = '#3c3346';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(422 + Math.cos(i * 1.3) * 26, 444 - i * 12, 17, 36, i * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // window frame reflections
    ctx.fillStyle = 'rgba(255,255,255,.13)';
    ctx.beginPath();
    ctx.moveTo(50, 0);
    ctx.lineTo(140, 0);
    ctx.lineTo(50, 430);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(56,28,50,.6)';
    ctx.fillRect(0, 0, w, 22);
    ctx.fillRect(0, h - 22, w, 22);
    ctx.fillRect(w / 2 - 6, 0, 12, h);
  });
}

function sideLatticeTexture() {
  return canvasTexture(384, 448, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffe6ae');
    g.addColorStop(0.6, '#ffc77a');
    g.addColorStop(1, '#d79c5e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const rg = ctx.createRadialGradient(w / 2, h * 0.45, 14, w / 2, h * 0.45, w * 0.62);
    rg.addColorStop(0, 'rgba(255,251,220,.65)');
    rg.addColorStop(1, 'rgba(255,238,190,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
    // lattice
    ctx.fillStyle = '#482c22';
    for (let i = 0; i <= 3; i++) {
      const x = (i / 3) * w;
      ctx.fillRect(x - (i === 0 || i === 3 ? 16 : 5), 0, i === 0 || i === 3 ? 32 : 10, h);
    }
    for (let j = 0; j <= 5; j++) {
      const y = (j / 5) * h;
      ctx.fillRect(0, y - (j === 0 || j === 5 ? 16 : 4), w, j === 0 || j === 5 ? 32 : 8);
    }
    // tiny curtain and bottle silhouettes
    ctx.fillStyle = 'rgba(92,60,52,.35)';
    ctx.beginPath();
    ctx.moveTo(30, 20);
    ctx.quadraticCurveTo(120, 60, 60, 200);
    ctx.lineTo(30, 200);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(56,40,42,.62)';
    ctx.fillRect(222, 250, 30, 92);
    ctx.fillRect(228, 222, 18, 30);
    ctx.fillRect(280, 276, 28, 66);
    ctx.fillRect(286, 252, 16, 26);
    ctx.fillStyle = 'rgba(86,51,38,.7)';
    ctx.fillRect(200, 342, 150, 12);
    // glints
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    ctx.beginPath();
    ctx.moveTo(46, 40);
    ctx.lineTo(120, 40);
    ctx.lineTo(46, 310);
    ctx.closePath();
    ctx.fill();
  });
}

function addWallWindowLeft(g, x, yc, zc, w, h, mat, woodDark) {
  plane(g, w, h, mat, { pos: [x, yc, zc], rot: [0, -Math.PI / 2, 0], renderOrder: 2 });
  for (const sz of [-1, 1]) box(g, 0.055, h + 0.12, 0.065, woodDark, { pos: [x - 0.025, yc, zc + sz * (w / 2 + 0.032)], outline: OUTLINE_SMALL, cast: false });
  for (const sy of [-1, 1]) box(g, 0.055, 0.065, w + 0.13, woodDark, { pos: [x - 0.025, yc + sy * (h / 2 + 0.032), zc], outline: OUTLINE_SMALL, cast: false });
  box(g, 0.14, 0.045, w + 0.18, woodDark, { pos: [x - 0.055, yc - h / 2 - 0.075, zc], outline: OUTLINE_SMALL, cast: false });
}

function addWallWindowBack(g, x, yc, z, w, h, mat, woodDark) {
  plane(g, w, h, mat, { pos: [x, yc, z], rot: [0, Math.PI, 0], renderOrder: 2 });
  for (const sx of [-1, 1]) box(g, 0.065, h + 0.12, 0.055, woodDark, { pos: [x + sx * (w / 2 + 0.032), yc, z - 0.025], outline: OUTLINE_SMALL, cast: false });
  for (const sy of [-1, 1]) box(g, w + 0.13, 0.065, 0.055, woodDark, { pos: [x, yc + sy * (h / 2 + 0.032), z - 0.025], outline: OUTLINE_SMALL, cast: false });
  box(g, w + 0.18, 0.045, 0.14, woodDark, { pos: [x, yc - h / 2 - 0.075, z - 0.055], outline: OUTLINE_SMALL, cast: false });
}

function alleyGroundTexture() {
  return canvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4f5972';
    ctx.fillRect(0, 0, w, h);
    // rectangular stone pavers
    const rng = makeRng(2411);
    for (let row = 0; row < 8; row++) {
      const y = (row / 8) * h;
      const off = row % 2 === 0 ? 0 : w / 8;
      for (let col = -1; col < 4; col++) {
        const x = col * (w / 4) + off;
        const shade = 72 + Math.floor(rng() * 22);
        ctx.fillStyle = `rgb(${shade},${shade + 8},${shade + 26})`;
        ctx.fillRect(x + 3, y + 3, w / 4 - 6, h / 8 - 6);
        ctx.fillStyle = 'rgba(255,255,255,.055)';
        ctx.fillRect(x + 8, y + 7, w / 4 - 24, 5);
      }
    }
    // wet glints
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = 'rgba(160,195,240,.11)';
      ctx.beginPath();
      ctx.ellipse(rng() * w, rng() * h, 12 + rng() * 28, 5 + rng() * 10, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/* ------------------------------------------------------------------ */
/*  Building                                                           */
/* ------------------------------------------------------------------ */

function buildIzakaya(world) {
  const g = new THREE.Group();
  g.name = 'izakaya';
  world.add(g);

  const xL = -5.95, xR = -4.78, zF = -0.2, zB = -5.55;
  const xC = (xL + xR) / 2, zC = (zF + zB) / 2;
  const wood = toon(0x5d4033);
  const woodDark = toon(0x3e2a24);
  const plaster = toon(0xcec2b0);
  const roofMat = toon(0x344560);
  const stone = toon(0x6e768c);

  // body
  box(g, xR - xL + 0.02, 1.88, zF - zB, toon(0x4a3a38), { pos: [xC, SY + 0.94, zC], outline: OUTLINE_MED, name: 'izakaya-lower' });
  box(g, xR - xL, 1.46, zF - zB, plaster, { pos: [xC, 1.98 + 0.73, zC], outline: OUTLINE_MED, name: 'izakaya-upper' });
  // corner timber posts + waist beam
  for (const x of [xL + 0.035, xR - 0.035]) {
    box(g, 0.075, 3.32, 0.08, woodDark, { pos: [x, 1.76, zF + 0.015], outline: OUTLINE_SMALL });
  }
  box(g, xR - xL + 0.04, 0.1, 0.1, woodDark, { pos: [xC, 1.985, zF + 0.005], outline: OUTLINE_SMALL });
  box(g, xR - xL + 0.02, 0.38, 0.035, stone, { pos: [xC, SY + 0.19, zF + 0.03], outline: 0, cast: false });

  // entry door
  const doorTex = new THREE.MeshBasicMaterial({ map: izakayaDoorTexture(), color: new THREE.Color(1.23, 1.17, 1.05) });
  plane(g, 0.54, 1.62, doorTex, { pos: [-5.52, 0.98, zF + 0.038], renderOrder: 2 });
  box(g, 0.06, 1.72, 0.075, woodDark, { pos: [-5.82, 0.99, zF + 0.055], outline: OUTLINE_SMALL });
  box(g, 0.06, 1.72, 0.075, woodDark, { pos: [-5.22, 0.99, zF + 0.055], outline: OUTLINE_SMALL });
  box(g, 0.68, 0.075, 0.085, woodDark, { pos: [-5.52, 1.83, zF + 0.055], outline: OUTLINE_SMALL });
  // door step
  box(g, 0.72, 0.075, 0.26, stone, { pos: [-5.52, SY + 0.038, zF + 0.17], outline: OUTLINE_SMALL });
  // noren curtain over the door
  const noren = new THREE.MeshBasicMaterial({ map: norenTexture(), transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, color: new THREE.Color(1.04, 1.02, 0.96) });
  plane(g, 0.67, 0.4, noren, { pos: [-5.52, 1.62, zF + 0.125], renderOrder: 3 });
  tube(g, [-5.9, 1.83, zF + 0.125], [-5.15, 1.83, zF + 0.125], 0.014, wood, { segments: 6, outline: OUTLINE_SMALL });

  // upper-floor window
  const upTex = new THREE.MeshBasicMaterial({ map: upstairsWindowTexture(), color: new THREE.Color(1.16, 1.11, 1.05) });
  plane(g, 0.63, 0.7, upTex, { pos: [xC, 2.68, zF + 0.035], renderOrder: 2 });
  box(g, 0.72, 0.075, 0.09, woodDark, { pos: [xC, 3.055, zF + 0.04], outline: OUTLINE_SMALL });
  box(g, 0.72, 0.075, 0.09, woodDark, { pos: [xC, 2.305, zF + 0.04], outline: OUTLINE_SMALL });
  for (const sx of [-1, 1]) box(g, 0.062, 0.76, 0.085, woodDark, { pos: [xC + sx * 0.37, 2.68, zF + 0.04], outline: OUTLINE_SMALL });
  // flower box
  box(g, 0.68, 0.14, 0.18, wood, { pos: [xC, 2.24, zF + 0.11], outline: OUTLINE_SMALL });
  // little greenery in the flower box
  const rng = makeRng(77);
  for (let i = 0; i < 7; i++) {
    addMesh(g, new THREE.IcosahedronGeometry(1, 1), toon(i % 2 ? 0x3f8e64 : 0x68b27a), {
      pos: [xC - 0.27 + i * 0.09, 2.35 + rng() * 0.06, zF + 0.12 + (rng() - 0.5) * 0.06],
      scale: [0.06 + rng() * 0.03, 0.06 + rng() * 0.04, 0.06 + rng() * 0.03],
      outline: OUTLINE_SMALL,
      cast: false,
    });
  }

  // pent roof between the floors
  rbox(g, 1.3, 0.06, 0.42, 0.02, roofMat, { pos: [xC, 2.02, 0.0], rot: [0.22, 0, 0], outline: OUTLINE_SMALL });
  for (const x of [xL + 0.12, xR - 0.12]) {
    tube(g, [x, 1.81, zF + 0.02], [x, 1.985, zF + 0.17], 0.025, woodDark, { segments: 6, outline: OUTLINE_SMALL });
  }

  // hanging red lantern by the alley corner
  const lanternG = new THREE.Group();
  lanternG.position.set(-4.35, 1.66, 0.16);
  const lanternMat = new THREE.MeshBasicMaterial({
    map: lanternTexture('酒場'),
    color: new THREE.Color(1.32, 1.2, 1.05),
  });
  const lan = addMesh(lanternG, new THREE.CylinderGeometry(0.135, 0.135, 0.38, 22, 1, true), lanternMat, {
    outline: OUTLINE_SMALL,
    cast: false,
    receive: false,
  });
  cyl(lanternG, 0.145, 0.145, 0.055, toon(0x2a1916), { pos: [0, 0.215, 0], segments: 22, outline: OUTLINE_SMALL, cast: false });
  cyl(lanternG, 0.145, 0.145, 0.055, toon(0x2a1916), { pos: [0, -0.215, 0], segments: 22, outline: OUTLINE_SMALL, cast: false });
  tube(lanternG, [0, 0.23, 0], [0, 0.42, 0], 0.008, woodDark, { segments: 6 });
  tubeCurve(g, [[xR, 2.08, zF + 0.08], [-4.56, 2.14, 0.03], [-4.35, 2.1, 0.15]], 0.02, woodDark, { segments: 6, outline: OUTLINE_SMALL });
  g.add(lanternG);
  addGlow(g, 0xff8552, 1.1, [-4.35, 1.66, 0.36], 0.55);
  addPointLight(g, 0xff9360, 3.3, 4.8, [-4.35, 1.62, 0.45], 2);

  // projecting neon sign at the alley corner
  const signBack = toon(0x111b2e);
  rbox(g, 0.065, 1.34, 0.37, 0.035, signBack, { pos: [-4.615, 2.77, 0.055], outline: OUTLINE_MED });
  const neonMat = new THREE.MeshBasicMaterial({
    map: verticalNeonTexture('スナック月', { width: 256, height: 1024, accent: '#ff9cd2', glow: '#ff3d9f', bottomLabel: 'BAR', secondary: '#ffe3f3' }),
    color: new THREE.Color(1.65, 1.6, 1.62),
  });
  plane(g, 0.33, 1.28, neonMat, { pos: [-4.578, 2.77, 0.055], rot: [0, Math.PI / 2, 0], renderOrder: 3 });
  plane(g, 0.33, 1.28, neonMat, { pos: [-4.652, 2.77, 0.055], rot: [0, -Math.PI / 2, 0], renderOrder: 3 });
  tube(g, [xR, 3.23, 0.055], [-4.65, 3.23, 0.055], 0.022, toon(0x8c9bb4), { segments: 8, outline: OUTLINE_SMALL });
  tube(g, [xR, 2.31, 0.055], [-4.65, 2.31, 0.055], 0.022, toon(0x8c9bb4), { segments: 8, outline: OUTLINE_SMALL });
  addGlow(g, 0xff5eb4, [1.4, 2.3], [-4.52, 2.8, 0.2], 0.38);

  // gable roof
  const eaveL = -6.04, eaveR = -4.69, ridgeX = -5.37, eaveY = 3.42, ridgeY = 3.9, zC2 = -2.78, depth = 5.98;
  const panelW = Math.hypot((ridgeX - eaveL), (ridgeY - eaveY)) + 0.04;
  const angle = Math.atan2(ridgeY - eaveY, ridgeX - eaveL);
  box(g, panelW, 0.07, depth, roofMat, { pos: [(eaveL + ridgeX) / 2, (eaveY + ridgeY) / 2 + 0.015, zC2], rot: [0, 0, angle], outline: OUTLINE_SMALL });
  box(g, panelW, 0.07, depth, roofMat, { pos: [(ridgeX + eaveR) / 2, (eaveY + ridgeY) / 2 + 0.015, zC2], rot: [0, 0, -angle], outline: OUTLINE_SMALL });
  box(g, 0.11, 0.085, depth + 0.04, toon(0x465a78), { pos: [ridgeX, ridgeY + 0.07, zC2], outline: OUTLINE_SMALL, cast: false });
  // gable triangle at the front
  const tri = new THREE.Shape();
  tri.moveTo(xL, 0);
  tri.lineTo(xR, 0);
  tri.lineTo(ridgeX, ridgeY - eaveY);
  tri.closePath();
  const triGeo = new THREE.ShapeGeometry(tri);
  addMesh(g, triGeo, toon(0xcec2b0, { side: THREE.DoubleSide }), { pos: [0, eaveY, zF + 0.035], cast: false });
  // barge boards along the visible gable outline
  tube(g, [eaveL, eaveY + 0.01, zF + 0.06], [ridgeX, ridgeY + 0.02, zF + 0.06], 0.035, woodDark, { segments: 8, outline: OUTLINE_SMALL });
  tube(g, [ridgeX, ridgeY + 0.02, zF + 0.06], [eaveR, eaveY + 0.01, zF + 0.06], 0.035, woodDark, { segments: 8, outline: OUTLINE_SMALL });

  // roof gutter + front downpipe
  tube(g, [eaveL, eaveY - 0.02, zF + 0.12], [eaveR, eaveY - 0.02, zF + 0.12], 0.035, toon(0x32425b), { segments: 8, outline: OUTLINE_SMALL });
  tube(g, [xL + 0.06, SY + 0.05, zF + 0.06], [xL + 0.06, 3.36, zF + 0.06], 0.042, toon(0x3f4d66), { segments: 8, outline: OUTLINE_SMALL });
  // a little roof vent pipe
  tube(g, [-5.05, 3.62, -3.9], [-5.05, 4.08, -3.9], 0.055, toon(0x6e7c95), { segments: 10, outline: OUTLINE_SMALL });
  cyl(g, 0.11, 0.06, 0.065, toon(0x55637b), { pos: [-5.05, 4.12, -3.9], segments: 12, outline: OUTLINE_SMALL });

  // rows of roof tile ridges
  const ridgeRowMat = toon(0x293750);
  for (const s of [-1, 1]) {
    const cx = s < 0 ? (eaveL + ridgeX) / 2 : (ridgeX + eaveR) / 2;
    const rz = s < 0 ? angle : -angle;
    for (let k = 0; k < 9; k++) {
      box(g, panelW - 0.03, 0.024, 0.05, ridgeRowMat, {
        pos: [cx, (eaveY + ridgeY) / 2 + 0.063, -5.5 + k * 0.7],
        rot: [0, 0, rz],
        cast: false,
        receive: false,
      });
    }
  }

  // ---- exposed west wall (seen when orbiting left)
  const xLW = xL - 0.006;
  const xLWl = xL - 0.02; // the timber ground floor reaches 1 cm further out than the plaster above
  const latticeMat = new THREE.MeshBasicMaterial({ map: sideLatticeTexture(), color: new THREE.Color(1.08, 1.05, 1.0) });
  addWallWindowLeft(g, xLW, 2.68, -1.45, 0.74, 0.66, upTex, woodDark);
  addWallWindowLeft(g, xLW, 2.68, -3.75, 0.64, 0.62, upTex, woodDark);
  addWallWindowLeft(g, xLWl, 1.26, -0.95, 0.56, 0.62, latticeMat, woodDark);
  addWallWindowLeft(g, xLWl, 1.26, -4.38, 0.56, 0.62, latticeMat, woodDark);
  // side service door
  plane(g, 0.54, 1.48, doorTex, { pos: [xLWl, 0.9, -2.82], rot: [0, -Math.PI / 2, 0], renderOrder: 2 });
  for (const sz of [-1, 1]) box(g, 0.06, 1.58, 0.065, woodDark, { pos: [xL - 0.042, 0.9, -2.82 + sz * (0.27 + 0.032)], outline: OUTLINE_SMALL, cast: false });
  for (const sy of [-1, 1]) box(g, 0.06, 0.065, 0.68, woodDark, { pos: [xL - 0.042, 0.9 + sy * (0.74 + 0.032), -2.82], outline: OUTLINE_SMALL, cast: false });
  box(g, 0.28, 0.075, 0.7, stone, { pos: [xL - 0.14, SY + 0.038, -2.82], outline: OUTLINE_SMALL, cast: false });
  // drainpipe and a long cable on the west wall
  tube(g, [xL - 0.06, SY + 0.05, zB + 0.18], [xL - 0.06, 3.3, zB + 0.18], 0.042, toon(0x3d4b65), { segments: 8, outline: OUTLINE_SMALL });
  tube(g, [xL - 0.03, 1.96, zF - 0.42], [xL - 0.03, 1.96, zB + 0.2], 0.022, toon(0x3d4b65), { segments: 6, outline: OUTLINE_SMALL });

  // ---- rear wall
  const zBW = zB - 0.006;
  addWallWindowBack(g, xC, 2.68, zBW, 0.64, 0.64, upTex, woodDark);
  plane(g, 0.54, 1.32, doorTex, { pos: [xC, 0.82, zBW], rot: [0, Math.PI, 0], renderOrder: 2 });
  for (const sx of [-1, 1]) box(g, 0.065, 1.42, 0.06, woodDark, { pos: [xC + sx * (0.27 + 0.032), 0.82, zB - 0.028], outline: OUTLINE_SMALL, cast: false });
  for (const sy of [-1, 1]) box(g, 0.68, 0.065, 0.06, woodDark, { pos: [xC, 0.82 + sy * (0.66 + 0.032), zB - 0.028], outline: OUTLINE_SMALL, cast: false });
  box(g, 0.7, 0.075, 0.28, stone, { pos: [xC, SY + 0.038, zB - 0.14], outline: OUTLINE_SMALL, cast: false });
  const rearAc = createACUnit({ width: 0.72, height: 0.44, depth: 0.28 });
  rearAc.position.set(xC + 0.02, 1.48, zB - 0.16);
  rearAc.rotation.y = Math.PI;
  g.add(rearAc);
  for (const dx of [-0.25, 0.25]) {
    tube(g, [xC + 0.02 + dx, 1.45, zB - 0.02], [xC + 0.02 + dx, 1.45, zB - 0.32], 0.02, toon(0x7a8aa3), { segments: 6, outline: OUTLINE_SMALL });
  }
  addGlow(g, 0xffbd7a, 1.05, [xLW - 0.22, 1.2, -2.82], 0.34);
  addGlow(g, 0xffc98f, 0.95, [xLW - 0.2, 1.26, -0.95], 0.3);

  return g;
}

/* ------------------------------------------------------------------ */
/*  Alley                                                              */
/* ------------------------------------------------------------------ */

function buildAlley(world) {
  const g = new THREE.Group();
  g.name = 'alley';
  world.add(g);

  const ax0 = -4.77, ax1 = -3.81, acx = (ax0 + ax1) / 2;

  // flagstone floor laid over the sidewalk slab
  const groundTex = alleyGroundTexture();
  groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping;
  groundTex.repeat.set(1, 3.1);
  const groundMat = toon(0xc5cde0, { map: groundTex });
  plane(g, ax1 - ax0 + 0.02, 5.9, groundMat, { pos: [acx, SY + 0.006, -2.97], rot: [-Math.PI / 2, 0, 0], receive: true, renderOrder: 0 });

  // drain channel along the izakaya wall
  plane(g, 0.1, 5.4, basic(0x0a1220), { pos: [ax0 + 0.07, SY + 0.012, -2.95], rot: [-Math.PI / 2, 0, 0], renderOrder: 1 });
  for (const z of [-1.4, -3.2]) {
    plane(g, 0.12, 0.52, basic(0x4f5f79), { pos: [ax0 + 0.07, SY + 0.015, z], rot: [-Math.PI / 2, 0, 0], renderOrder: 2 });
  }

  // puddles that pick up the alley lights
  const puddleMat = new THREE.MeshBasicMaterial({
    map: (() => {
      const t = canvasTexture(512, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(1, 0.45);
        const gr = ctx.createRadialGradient(0, 0, 10, 0, 0, 240);
        gr.addColorStop(0, 'rgba(255,130,100,.45)');
        gr.addColorStop(0.45, 'rgba(255,95,160,.3)');
        gr.addColorStop(1, 'rgba(80,90,180,0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(0, 0, 240, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      return t;
    })(),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  plane(g, 0.78, 0.55, puddleMat, { pos: [acx - 0.05, SY + 0.02, -0.78], rot: [-Math.PI / 2, 0, 0.2], renderOrder: 3 });
  plane(g, 0.72, 0.6, puddleMat, { pos: [acx + 0.02, SY + 0.02, -2.18], rot: [-Math.PI / 2, 0, -0.3], renderOrder: 3 });

  // back wall closing the alley with a glowing sign
  const backMat = toon(0x34415b);
  box(g, ax1 - ax0 + 0.12, 2.6, 0.1, backMat, { pos: [acx, SY + 1.3, -5.9], outline: OUTLINE_MED, cast: false });
  // rear face treatment (visible when the model is orbited around the back)
  box(g, ax1 - ax0 + 0.24, 0.075, 0.2, toon(0x2a3650), { pos: [acx, SY + 2.63, -5.9], outline: OUTLINE_SMALL, cast: false });
  for (const x of [ax0 + 0.14, acx, ax1 - 0.14]) {
    box(g, 0.03, 2.42, 0.025, toon(0x273349), { pos: [x, SY + 1.29, -5.962], cast: false });
  }
  for (const y of [SY + 0.7, SY + 1.35, SY + 2.0]) {
    box(g, ax1 - ax0, 0.03, 0.025, toon(0x273349), { pos: [acx, y, -5.962], cast: false });
  }
  // a plain steel service hatch on the rear
  rbox(g, 0.44, 0.95, 0.04, 0.02, toon(0x25334a), { pos: [acx + 0.02, SY + 1.1, -5.972], outline: OUTLINE_SMALL, cast: false });
  cyl(g, 0.028, 0.028, 0.04, toon(0x9caac0), { pos: [acx + 0.17, SY + 1.05, -6.0], rot: [Math.PI / 2, 0, 0], segments: 10, outline: OUTLINE_SMALL, cast: false });
  // little vent grille
  box(g, 0.28, 0.16, 0.035, toon(0x7f8ea8), { pos: [acx - 0.18, SY + 2.22, -5.972], outline: OUTLINE_SMALL, cast: false });
  for (let i = 0; i < 4; i++) box(g, 0.2, 0.015, 0.012, toon(0x1d283d), { pos: [acx - 0.18, SY + 2.16 + i * 0.04, -5.993], cast: false });
  // service door silhouette
  box(g, 0.52, 1.55, 0.045, toon(0x2a2f43), { pos: [acx - 0.12, SY + 0.8, -5.835], outline: OUTLINE_SMALL, cast: false });
  box(g, 0.03, 0.2, 0.025, basic(0xffc57a), { pos: [acx + 0.09, SY + 0.86, -5.805], cast: false, receive: false });
  const backSignTex = verticalNeonTexture('酒場', { width: 256, height: 640, accent: '#ff9cd2', glow: '#ff3d9f', bottomLabel: 'BAR', secondary: '#ffe4f4' });
  rbox(g, 0.44, 1.1, 0.055, 0.03, toon(0x101a2c), { pos: [acx + 0.22, 2.35, -5.805], outline: OUTLINE_SMALL, cast: false });
  plane(g, 0.38, 1.0, new THREE.MeshBasicMaterial({ map: backSignTex, color: new THREE.Color(1.65, 1.6, 1.62) }), { pos: [acx + 0.22, 2.35, -5.772], renderOrder: 3 });
  addGlow(g, 0xff5eb4, [1.3, 1.8], [acx + 0.2, 2.3, -5.55], 0.32);

  // wall-mounted AC on the izakaya's alley side
  const ac = createACUnit({ width: 0.7, height: 0.46, depth: 0.3 });
  ac.position.set(ax0 + 0.15, 2.2, -1.9);
  ac.rotation.y = Math.PI / 2;
  g.add(ac);
  for (const z of [-2.16, -1.64]) {
    tube(g, [ax0, 2.17, z], [ax0 + 0.31, 2.17, z], 0.02, toon(0x8492aa), { segments: 6, outline: OUTLINE_SMALL });
  }
  tubeCurve(g, [[ax0 + 0.26, 2.22, -1.66], [ax0 + 0.28, 1.9, -1.62], [ax0 + 0.13, 1.0, -1.56], [ax0 + 0.1, SY + 0.04, -1.52]], 0.022, toon(0x94a1b7), { outline: OUTLINE_SMALL, radialSegments: 6, tubularSegments: 14 });

  // pipes and conduits on both alley walls
  tube(g, [ax0 + 0.06, SY + 0.05, -0.55], [ax0 + 0.06, 3.25, -0.55], 0.035, toon(0x2a5a69), { segments: 8, outline: OUTLINE_SMALL });
  tube(g, [ax1 - 0.04, 1.1, -3.5], [ax1 - 0.04, 3.25, -3.5], 0.032, toon(0x335167), { segments: 8, outline: OUTLINE_SMALL });
  tubeCurve(g, [[ax1 - 0.04, 2.45, -3.5], [ax1 - 0.04, 2.6, -3.0], [ax1 - 0.04, 2.6, -2.1], [ax1 - 0.04, 2.15, -1.85]], 0.025, toon(0x335167), { outline: OUTLINE_SMALL, radialSegments: 6, tubularSegments: 14 });
  // electric meter in the alley
  rbox(g, 0.11, 0.24, 0.2, 0.02, toon(0x8f9db5), { pos: [ax1 - 0.055, 1.5, -0.72], outline: OUTLINE_SMALL });
  plane(g, 0.13, 0.06, basic(0x8effc2), { pos: [ax1 - 0.112, 1.55, -0.72], rot: [0, -Math.PI / 2, 0], receive: false });

  // string of warm bulbs across the alley
  const bulbMat = basic(0xffe1a6);
  bulbMat.color.multiplyScalar(2.0);
  tubeCurve(g, [[ax0 + 0.02, 2.75, -1.5], [acx, 2.63, -1.8], [acx, 2.6, -2.5], [ax1 - 0.02, 2.72, -3.05]], 0.012, toon(0x28354c), { segments: 6, outline: 0 });
  for (const [bx, by, bz] of [[acx - 0.12, 2.61, -1.87], [acx + 0.13, 2.59, -2.18], [acx - 0.1, 2.57, -2.48], [acx + 0.12, 2.62, -2.76]]) {
    addMesh(g, new THREE.SphereGeometry(0.04, 10, 8), bulbMat, { pos: [bx, by, bz], cast: false, receive: false });
    addGlow(g, 0xffc273, 0.42, [bx, by, bz + 0.02], 0.42);
  }
  addPointLight(g, 0xffbd7b, 2.3, 4.4, [acx, 2.45, -2.3], 2);
  addGlow(g, 0xff8b5e, [0.95, 1.25], [-4.6, 1.9, -1.2], 0.34);

  // crates and plants tucked into the alley
  const crateA = createCrate(0xe5b24b, { bottles: false, w: 0.44, d: 0.34, h: 0.26 });
  crateA.position.set(-4.42, SY + 0.006, -2.82);
  crateA.rotation.y = 0.1;
  g.add(crateA);
  const crateB = createCrate(0x4d91c7, { bottles: true, bottleColor: 0x3a7a54, w: 0.42, d: 0.33, h: 0.25 });
  crateB.position.set(-4.44, SY + 0.272, -2.82);
  crateB.rotation.y = -0.08;
  g.add(crateB);

  const potA = createPottedPlant({ scale: 0.9, potColor: 0x5a5f76, leafColor: 0x3c8a63 });
  potA.position.set(-4.0, SY + 0.006, -0.72);
  g.add(potA);
  const potB = createPottedPlant({ scale: 0.72, potColor: 0x7a513c, leafColor: 0x4c9c6d });
  potB.position.set(-4.04, SY + 0.006, -3.65);
  g.add(potB);

  // a little wooden bench / shelf unit against the shop wall
  box(g, 0.3, 0.055, 0.8, toon(0x6b4b3b), { pos: [ax0 + 0.2, SY + 0.5, -3.2], outline: OUTLINE_SMALL });
  for (const z of [-3.52, -2.88]) {
    box(g, 0.05, 0.46, 0.05, toon(0x4c332b), { pos: [ax0 + 0.09, SY + 0.25, z], outline: OUTLINE_SMALL });
    box(g, 0.05, 0.46, 0.05, toon(0x4c332b), { pos: [ax0 + 0.31, SY + 0.25, z], outline: OUTLINE_SMALL });
  }
  // sake barrels / bottles on the shelf
  for (let i = 0; i < 4; i++) {
    const z = -3.46 + i * 0.17;
    cyl(g, 0.045, 0.055, 0.22, toon(i % 2 ? 0x546b58 : 0x6d3d32), { pos: [ax0 + 0.17, SY + 0.64, z], segments: 10, outline: OUTLINE_SMALL });
    cyl(g, 0.022, 0.028, 0.07, toon(0x2a2022), { pos: [ax0 + 0.17, SY + 0.785, z], segments: 8, outline: OUTLINE_SMALL });
  }

  // a warm hanging bulb by the alley mouth (under the sign)
  addGlow(g, 0xffc27a, 0.6, [-4.45, 2.05, -0.12], 0.45);

  return g;
}

/* ------------------------------------------------------------------ */

export function buildNeighbor(world) {
  buildIzakaya(world);
  buildAlley(world);
}

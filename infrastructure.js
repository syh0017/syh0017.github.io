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
  roundRectPath,
  addMesh,
  addGlow,
  addPointLight,
} from './utils.js';
import { streetNameTexture, speedSignTexture, parkingSignTexture } from './signage.js';

/* ------------------------------------------------------------------ */
/*  Guardrail                                                          */
/* ------------------------------------------------------------------ */

export function createGuardrail(length = 2.2) {
  const g = new THREE.Group();
  g.name = 'guardrail';
  const pipeMat = toon(0xe7ebee);
  const baseMat = toon(0x9ba7ba);
  const orange = basic(0xffa33f);
  const postCount = Math.max(2, Math.ceil(length / 0.82) + 1);
  const margin = 0.07;
  const railLen = length - 0.12;

  // rails
  for (const y of [0.62, 0.34]) {
    const geo = new THREE.CapsuleGeometry(0.032, railLen - 0.07, 4, 10);
    addMesh(g, geo, pipeMat, { pos: [0, y, 0], rot: [0, 0, Math.PI / 2], outline: 0.00095, cast: true });
  }
  // posts
  for (let i = 0; i < postCount; i++) {
    const x = postCount === 1 ? 0 : -railLen / 2 + 0.03 + (i / (postCount - 1)) * (railLen - 0.06);
    cyl(g, 0.038, 0.043, 0.66, pipeMat, { pos: [x, 0.33, 0], segments: 12, outline: 0.00095 });
    addMesh(g, new THREE.SphereGeometry(0.052, 12, 8), pipeMat, { pos: [x, 0.66, 0], outline: 0.00095 });
    cyl(g, 0.075, 0.085, 0.045, baseMat, { pos: [x, 0.0225, 0], segments: 12, outline: 0.0008, cast: false });
  }
  // reflectors
  for (let i = 0; i < Math.max(1, postCount - 2); i++) {
    const x = -railLen / 2 + 0.5 + i * (railLen - 1) / Math.max(1, postCount - 3);
    box(g, 0.055, 0.13, 0.024, orange, { pos: [x, 0.62, 0.042], outline: 0.0007, cast: false });
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Utility pole                                                       */
/* ------------------------------------------------------------------ */

const BAND_YELLOW = 0xe5b243;
const BAND_BLACK = 0x1d2637;

function addArm(g, axis, y, len, metal, ceramic, red) {
  const isX = axis === 'x';
  box(g, isX ? len : 0.085, 0.075, isX ? 0.085 : len, metal, { pos: [0, y, 0], outline: 0.0009, cast: false });
  const offs = [-0.45, 0, 0.45];
  for (const off of offs) {
    const x = isX ? off : 0;
    const z = isX ? 0 : off;
    cyl(g, 0.048, 0.06, 0.05, metal, { pos: [x, y + 0.058, z], segments: 10, outline: 0.0007, cast: false });
    cyl(g, 0.044, 0.052, 0.1, ceramic, { pos: [x, y + 0.132, z], segments: 10, outline: 0.0008, cast: false });
    cyl(g, 0.052, 0.052, 0.022, red, { pos: [x, y + 0.15, z], segments: 10, outline: 0, cast: false });
    cyl(g, 0.03, 0.04, 0.035, metal, { pos: [x, y + 0.198, z], segments: 8, outline: 0, cast: false });
  }
  for (const sx of [-1, 1]) {
    const end = isX ? [sx * (len / 2 - 0.06), y - 0.02, 0] : [0, y - 0.02, sx * (len / 2 - 0.06)];
    tube(g, [0, y - 0.42, 0], end, 0.017, metal, { segments: 6, outline: 0.0007, cast: false });
  }
}

function createUtilityPole({ height = 5, armX = null, armZ = null, transformer = false, plate = '星見 3-1' } = {}) {
  const g = new THREE.Group();
  g.name = 'utility-pole';
  const poleMat = toon(0x58657f);
  const metal = toon(0x3f4c66);
  const ceramic = toon(0xf0ede4);
  const red = toon(0xc94743);
  const wireDark = toon(0x26324a);

  // tapered pole
  cyl(g, 0.076, 0.116, height, poleMat, { pos: [0, height / 2, 0], segments: 16, outline: OUTLINE_MED, name: 'pole' });
  // top cap
  cyl(g, 0.088, 0.085, 0.065, metal, { pos: [0, height + 0.03, 0], segments: 14, outline: OUTLINE_SMALL });
  cyl(g, 0.04, 0.055, 0.09, metal, { pos: [0, height + 0.105, 0], segments: 10, outline: OUTLINE_SMALL });
  // yellow / black anti-collision bands near the foot
  for (let i = 0; i < 5; i++) {
    const mat = i % 2 === 0 ? toon(BAND_BLACK) : toon(BAND_YELLOW);
    cyl(g, 0.127 - i * 0.004, 0.132 - i * 0.004, 0.15, mat, { pos: [0, 0.24 + i * 0.155, 0], segments: 16, outline: 0, cast: false });
  }
  // upper steel hoop
  cyl(g, 0.094, 0.094, 0.09, toon(0x7e8da6), { pos: [0, height - 0.26, 0], segments: 14, outline: 0.0008, cast: false });

  if (armX) addArm(g, 'x', armX.y, armX.len, metal, ceramic, red);
  if (armZ) addArm(g, 'z', armZ.y, armZ.len, metal, ceramic, red);

  // climbing pegs (alternating front / side)
  for (let i = 0; i < 7; i++) {
    const y = 1.55 + i * 0.32;
    const sx = i % 2 === 0 ? 1 : -1;
    tube(g, [0, y, 0.02], [0, y, 0.2], 0.013, metal, { segments: 6, outline: 0.0006, cast: false });
    tube(g, [0, y, 0.19], [sx * 0.07, y, 0.19], 0.015, metal, { segments: 6, outline: 0.0006, cast: false });
  }

  // ID plate
  const plateTex = canvasTexture(192, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f0e8d4';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#38506a';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#35506b';
    ctx.font = `400 42px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('星見', w / 2, 82);
    ctx.font = `800 54px ${FONT_JP}`;
    ctx.fillText(plate.replace('星見 ', ''), w / 2, 160);
    ctx.font = `800 22px ${FONT_JP}`;
    ctx.fillText('HOSHIMI', w / 2, 222);
  });
  const py = 1.92;
  box(g, 0.16, 0.21, 0.025, toon(0xdfe5ec), { pos: [0, py, 0.104], outline: 0.0007, cast: false });
  plane(g, 0.15, 0.2, new THREE.MeshBasicMaterial({ map: plateTex }), { pos: [0, py, 0.118], renderOrder: 2 });

  // transformer can
  if (transformer) {
    const tx = 0.235, ty = 3.43;
    addMesh(g, new THREE.CylinderGeometry(0.175, 0.175, 0.52, 18), toon(0x8795ad), { pos: [tx, ty, 0], outline: OUTLINE_SMALL, segments: undefined });
    for (const dy of [-0.19, -0.06, 0.07, 0.2]) {
      cyl(g, 0.198, 0.198, 0.035, toon(0x6d7d98), { pos: [tx, ty + dy, 0], segments: 18, outline: 0.0007, cast: false });
    }
    cyl(g, 0.19, 0.19, 0.035, toon(0x5d6c87), { pos: [tx, ty + 0.265, 0], segments: 18, outline: OUTLINE_SMALL });
    cyl(g, 0.14, 0.14, 0.04, toon(0x51607a), { pos: [tx, ty - 0.275, 0], segments: 18, outline: OUTLINE_SMALL });
    for (const dz of [-0.085, 0.085]) {
      cyl(g, 0.034, 0.042, 0.14, ceramic, { pos: [tx, ty + 0.345, dz], segments: 10, outline: 0.0008 });
      cyl(g, 0.038, 0.038, 0.025, red, { pos: [tx, ty + 0.38, dz], segments: 10, outline: 0, cast: false });
    }
    for (const y of [ty - 0.2, ty + 0.18]) {
      box(g, 0.17, 0.04, 0.065, metal, { pos: [0.115, y, 0], outline: 0, cast: false });
    }
    tubeCurve(g, [[tx, ty - 0.28, 0.06], [tx - 0.02, ty - 0.48, 0.1], [0.08, 3.0, 0.05], [0.02, 2.8, 0.02]], 0.018, wireDark, { radialSegments: 6, tubularSegments: 10 });
  }
  // little coiled service cable
  const loop = addMesh(g, new THREE.TorusGeometry(0.11, 0.016, 6, 20), wireDark, { pos: [0.04, 2.68, 0.09], rot: [0.08, 0.2, 0.2], outline: 0, cast: false });
  g.userData.height = height;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Wires                                                              */
/* ------------------------------------------------------------------ */

function addSagWire(parent, a, b, sag, radius, material) {
  const pts = [];
  const n = 7;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t),
      a[2] + (b[2] - a[2]) * t,
    ]);
  }
  return tubeCurve(parent, pts, radius, material, { radialSegments: 5, tubularSegments: 28, cast: false, receive: false });
}

/* ------------------------------------------------------------------ */
/*  Convex traffic mirror texture                                      */
/* ------------------------------------------------------------------ */

function mirrorTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 244, 0, Math.PI * 2);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#a9d5ff');
    sky.addColorStop(0.45, '#6b95cb');
    sky.addColorStop(0.7, '#334665');
    sky.addColorStop(1, '#1a2439');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    // reflected storefront glow
    ctx.save();
    ctx.translate(376, 328);
    ctx.rotate(-0.22);
    ctx.fillStyle = 'rgba(255,206,130,.92)';
    ctx.fillRect(-128, -92, 258, 168);
    ctx.fillStyle = 'rgba(28,84,100,.86)';
    ctx.fillRect(-140, -124, 282, 40);
    ctx.fillStyle = 'rgba(255,171,75,.85)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-112 + i * 62, -42, 44, 92);
    ctx.restore();
    // reflected pink neon
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pg = ctx.createLinearGradient(0, 120, 0, 390);
    pg.addColorStop(0, 'rgba(255,110,190,0)');
    pg.addColorStop(0.5, 'rgba(255,110,190,.75)');
    pg.addColorStop(1, 'rgba(255,110,190,0)');
    ctx.fillStyle = pg;
    ctx.fillRect(84, 118, 26, 270);
    ctx.restore();
    // reflected utility pole + wires
    ctx.strokeStyle = 'rgba(24,34,55,.85)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(112, 80);
    ctx.lineTo(125, 400);
    ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 108 + i * 20);
      ctx.quadraticCurveTo(180, 138 + i * 24, 512, 82 + i * 18);
      ctx.stroke();
    }
    // diagonal glare
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.beginPath();
    ctx.moveTo(70, 0);
    ctx.lineTo(210, 0);
    ctx.lineTo(130, 512);
    ctx.lineTo(-10, 512);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.13)';
    ctx.beginPath();
    ctx.moveTo(250, 0);
    ctx.lineTo(292, 0);
    ctx.lineTo(214, 512);
    ctx.lineTo(170, 512);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
}

/* ------------------------------------------------------------------ */
/*  Placement                                                          */
/* ------------------------------------------------------------------ */

export function buildInfrastructure(world) {
  /* ---- guardrails ---- */
  const rails = [
    { x: -4.93, z: 1.78, len: 2.0, rot: 0 },
    { x: -3.65, z: 5.14, len: 2.3, rot: 0 },
    { x: 3.58, z: 5.14, len: 2.1, rot: 0 },
    { x: 5.14, z: 2.95, len: 2.0, rot: Math.PI / 2 },
    { x: -5.14, z: 5.14, len: 1.25, rot: 0 },
  ];
  for (const r of rails) {
    const gr = createGuardrail(r.len);
    gr.position.set(r.x, SY, r.z);
    gr.rotation.y = r.rot;
    world.add(gr);
  }

  /* ---- utility poles ---- */
  const poles = {
    p1: { x: 3.0, z: 1.04, h: 5.05, armX: { y: 4.27, len: 1.35 }, armZ: { y: 4.73, len: 1.25 }, transformer: true, plate: '星見 3-1' },
    p2: { x: -5.62, z: 1.55, h: 4.95, armZ: { y: 4.63, len: 1.24 }, armX: { y: 4.15, len: 1.15 }, transformer: false, plate: '星見 3-2' },
    p3: { x: 2.86, z: -5.52, h: 4.7, armX: { y: 4.35, len: 1.3 }, armZ: { y: 3.9, len: 1.15 }, transformer: false, plate: '星見 3-3' },
  };
  const groups = {};
  for (const [key, p] of Object.entries(poles)) {
    const g = createUtilityPole({ height: p.h, armX: p.armX, armZ: p.armZ, transformer: p.transformer, plate: p.plate });
    g.position.set(p.x, SY, p.z);
    world.add(g);
    groups[key] = g;
  }

  // concrete footings
  for (const p of Object.values(poles)) {
    cyl(world, 0.2, 0.24, 0.08, toon(0x7e8aa2), { pos: [p.x, SY + 0.04, p.z], segments: 16, outline: OUTLINE_SMALL, cast: false });
  }

  /* ---- overhead wires ---- */
  const wireMat = toon(0x46546f);
  const wireDark = toon(0x333f59);
  const cableMat = toon(0x2d3851);
  const P1 = poles.p1, P2 = poles.p2, P3 = poles.p3;

  // P1 -> P2 along the front sidewalk
  for (const off of [-0.45, 0, 0.45]) {
    addSagWire(
      world,
      [P1.x, SY + P1.armZ.y + 0.23, P1.z + off],
      [P2.x, SY + P2.armZ.y + 0.23, P2.z + off],
      0.42,
      0.017,
      wireMat
    );
  }
  // P1 -> P3 along the side street
  for (const off of [-0.42, 0, 0.42]) {
    addSagWire(
      world,
      [P1.x + off, SY + P1.armX.y + 0.23, P1.z],
      [P3.x + off, SY + P3.armX.y + 0.23, P3.z],
      0.5,
      0.017,
      wireMat
    );
  }
  // P2 -> P3 across the back, high above the store roof
  for (const off of [-0.42, 0.42]) {
    addSagWire(
      world,
      [P2.x + off, SY + P2.armX.y + 0.23, P2.z],
      [P3.x + off * 0.9, SY + P3.armZ.y + 0.23, P3.z + off * 0.86],
      0.4,
      0.015,
      wireMat
    );
  }
  // thick telecom cables
  addSagWire(world, [P1.x, SY + 3.82, P1.z + 0.06], [P2.x, SY + 3.8, P2.z + 0.06], 0.5, 0.032, cableMat);
  addSagWire(world, [P1.x + 0.08, SY + 3.6, P1.z], [P3.x + 0.08, SY + 3.78, P3.z], 0.45, 0.032, cableMat);
  addSagWire(world, [P2.x + 0.04, SY + 4.06, P2.z + 0.03], [P3.x, SY + 4.1, P3.z + 0.06], 0.16, 0.034, cableMat);
  addSagWire(world, [P1.x, SY + 3.42, P1.z + 0.1], [P2.x, SY + 3.45, P2.z + 0.1], 0.62, 0.019, wireDark);
  addSagWire(world, [P1.x + 0.1, SY + 3.32, P1.z], [P3.x + 0.1, SY + 3.45, P3.z], 0.55, 0.019, wireDark);

  /* ---- street name sign on P1 ---- */
  const nameGroup = new THREE.Group();
  nameGroup.position.set(0.0, 2.55, 0.14);
  nameGroup.rotation.y = -0.1;
  const nameBack = toon(0x274a87);
  rbox(nameGroup, 0.86, 0.3, 0.03, 0.03, nameBack, { pos: [0, 0, 0], outline: OUTLINE_SMALL, cast: false });
  plane(nameGroup, 0.82, 0.256, new THREE.MeshBasicMaterial({ map: streetNameTexture(), color: new THREE.Color(1.05, 1.04, 1.0) }), { pos: [0, 0, 0.017], renderOrder: 3 });
  // brackets to the pole
  tube(nameGroup, [-0.28, 0.1, -0.14], [-0.28, 0.1, -0.02], 0.018, toon(0x8c9bb4), { segments: 6, outline: OUTLINE_SMALL, cast: false });
  tube(nameGroup, [0.28, 0.1, -0.14], [0.28, 0.1, -0.02], 0.018, toon(0x8c9bb4), { segments: 6, outline: OUTLINE_SMALL, cast: false });
  groups.p1.add(nameGroup);

  /* ---- convex traffic mirror on P1 ---- */
  const mirror = new THREE.Group();
  mirror.position.set(3.33, 3.2, 1.7);
  const orange = toon(0xed8638);
  addMesh(mirror, new THREE.CylinderGeometry(0.275, 0.275, 0.055, 28), orange, { pos: [0, 0, -0.04], rot: [Math.PI / 2, 0, 0], outline: OUTLINE_SMALL });
  addMesh(mirror, new THREE.TorusGeometry(0.26, 0.042, 10, 36), orange, { outline: OUTLINE_SMALL });
  const mirMat = new THREE.MeshBasicMaterial({ map: mirrorTexture(), transparent: true, alphaTest: 0.3, color: new THREE.Color(1.15, 1.15, 1.18) });
  plane(mirror, 0.5, 0.5, mirMat, { pos: [0, 0, 0.018], renderOrder: 3 });
  // orange support arm
  tubeCurve(world, [[P1.x, SY + 3.0, P1.z + 0.06], [3.14, SY + 3.06, 1.28], [3.28, 3.14, 1.56], [3.32, 3.18, 1.66]], 0.032, orange, { radialSegments: 8, tubularSegments: 14, outline: OUTLINE_SMALL });
  mirror.lookAt(new THREE.Vector3(15, 9, 15));
  world.add(mirror);

  /* ---- street light arm and lamp on P1 ---- */
  const lampMat = toon(0x3d4a64);
  tubeCurve(world, [[P1.x, SY + P1.h - 0.95, P1.z], [3.12, SY + P1.h - 0.72, 1.82], [3.5, SY + P1.h - 0.68, 2.12], [3.7, SY + P1.h - 0.75, 2.25]], 0.045, toon(0x4b5a74), {
    radialSegments: 8,
    tubularSegments: 20,
    outline: OUTLINE_SMALL,
  });
  tubeCurve(world, [[P1.x, SY + P1.h - 0.22, P1.z], [2.95, SY + P1.h - 0.34, 1.62], [3.25, SY + P1.h - 0.66, 1.86]], 0.014, wireDark, { radialSegments: 5, tubularSegments: 10 });
  const lamp = new THREE.Group();
  lamp.position.set(3.72, SY + P1.h - 0.83, 2.27);
  lamp.rotation.set(0.08, 0.6, 0);
  rbox(lamp, 0.24, 0.11, 0.48, 0.055, lampMat, { pos: [0, 0, 0], outline: OUTLINE_SMALL });
  rbox(lamp, 0.15, 0.035, 0.34, 0.03, toon(0xdfeef7), { pos: [0, -0.075, 0], outline: OUTLINE_SMALL, cast: false });
  const lampBulb = basic(0xe6f8ff);
  lampBulb.color.multiplyScalar(2.6);
  addMesh(lamp, new THREE.SphereGeometry(0.075, 14, 10), lampBulb, { pos: [0, -0.115, 0], cast: false, receive: false });
  world.add(lamp);
  const lampPos = [3.72, SY + P1.h - 0.99, 2.27];
  addGlow(world, 0xc2eaff, [2.9, 2.15], lampPos, 0.55);
  addGlow(world, 0xbfe8ff, [1.05, 1.05], lampPos, 0.72);
  addPointLight(world, 0xbfe4ff, 12.0, 15, [3.68, SY + P1.h - 1.02, 2.25], 2);

  /* ---- signs on P2: speed limit + parking ---- */
  const speedG = new THREE.Group();
  speedG.position.set(0.0, 2.58, 0.14);
  speedG.rotation.y = 0.12;
  addMesh(speedG, new THREE.CylinderGeometry(0.265, 0.265, 0.025, 28), toon(0x9ba8bc), { pos: [0, 0, -0.018], rot: [Math.PI / 2, 0, 0], outline: OUTLINE_SMALL, cast: false });
  plane(speedG, 0.53, 0.53, new THREE.MeshBasicMaterial({ map: speedSignTexture(), transparent: true, alphaTest: 0.3, color: new THREE.Color(1.08, 1.08, 1.04) }), { pos: [0, 0, 0.006], renderOrder: 3 });
  groups.p2.add(speedG);

  const parkG = new THREE.Group();
  parkG.position.set(0.0, 1.95, 0.14);
  parkG.rotation.y = 0.12;
  rbox(parkG, 0.39, 0.49, 0.03, 0.025, toon(0x1d4f97), { pos: [0, 0, -0.005], outline: OUTLINE_SMALL, cast: false });
  plane(parkG, 0.34, 0.44, new THREE.MeshBasicMaterial({ map: parkingSignTexture(), color: new THREE.Color(1.08, 1.08, 1.04) }), { pos: [0, 0, 0.015], renderOrder: 3 });
  groups.p2.add(parkG);
}

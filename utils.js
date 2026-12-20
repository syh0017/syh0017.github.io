import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ------------------------------------------------------------------ */
/*  Shared constants                                                   */
/* ------------------------------------------------------------------ */

export const INK = 0x0b1324;
export const SY = 0.1; // sidewalk top height

export const OUTLINE_BIG = 0.00185;
export const OUTLINE_MED = 0.00135;
export const OUTLINE_SMALL = 0.0009;

export const FONT_JP = '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", "Meiryo", sans-serif';
export const FONT_DISPLAY = '"Dela Gothic One", "M PLUS Rounded 1c", "Yu Gothic UI", sans-serif';

/* ------------------------------------------------------------------ */
/*  Math / random                                                      */
/* ------------------------------------------------------------------ */

export function makeRng(seed = 20241224) {
  let s = seed >>> 0;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rand = makeRng(7721);
export const randRange = (r, a, b) => a + (b - a) * r();
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------------ */
/*  Cel shading gradient                                               */
/* ------------------------------------------------------------------ */

function buildGradientMap() {
  const steps = [0.34, 0.56, 0.78, 0.92, 1.0];
  const data = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => {
    const c = Math.round(v * 255);
    data.set([c, c, c, 255], i * 4);
  });
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export const GRADIENT_MAP = buildGradientMap();

export function toon(color, params = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: GRADIENT_MAP, ...params });
}

export function basic(color, params = {}) {
  return new THREE.MeshBasicMaterial({ color, ...params });
}

/* ------------------------------------------------------------------ */
/*  Canvas helpers                                                     */
/* ------------------------------------------------------------------ */

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

export function starPath(ctx, cx, cy, outer, inner, points = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function canvasTexture(width, height, draw, opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  if (opts.srgb !== false) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = opts.aniso ?? 8;
  tex.wrapS = opts.wrapS ?? THREE.ClampToEdgeWrapping;
  tex.wrapT = opts.wrapT ?? THREE.ClampToEdgeWrapping;
  if (opts.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  tex.needsUpdate = true;
  return tex;
}

export function setText(ctx, text, x, y, options = {}) {
  const {
    font = FONT_JP,
    weight = 700,
    size = 40,
    color = '#ffffff',
    align = 'left',
    baseline = 'alphabetic',
    strokeColor = null,
    strokeWidth = 0,
    letterSpacing = 0,
  } = options;
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${letterSpacing}px`;
  if (strokeColor && strokeWidth > 0) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = strokeColor;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Draw text on one line, shrinking the font until it fits maxWidth. */
export function fitText(ctx, text, x, y, maxWidth, options = {}) {
  let size = options.size ?? 40;
  const { weight = 700, font = FONT_JP } = options;
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  while (size > 8 && ctx.measureText(text).width > maxWidth) {
    size -= 1;
    ctx.font = `${weight} ${size}px ${font}`;
  }
  ctx.restore();
  setText(ctx, text, x, y, { ...options, size });
  return size;
}

/** Draw Japanese text vertically (one glyph per row). */
export function drawVerticalText(ctx, text, x, y, options = {}) {
  const { size = 44, gap = 1.12, ...rest } = options;
  let cy = y;
  for (const ch of text) {
    setText(ctx, ch, x, cy, { align: 'center', baseline: 'middle', size, ...rest });
    cy += size * gap;
  }
  return cy;
}

export function drawStar(ctx, cx, cy, outer, inner, color, points = 5, rot = -Math.PI / 2) {
  starPath(ctx, cx, cy, outer, inner, points, rot);
  ctx.fillStyle = color;
  ctx.fill();
}

/** Simple five-point capsule / can silhouette used on vending and cooler textures. */
export function drawCan(ctx, x, y, w, h, bodyColor, accentColor = '#ffffff', labelColor = null) {
  ctx.save();
  roundRectPath(ctx, x - w / 2, y - h, w, h, w * 0.22);
  ctx.fillStyle = bodyColor;
  ctx.fill();
  ctx.fillStyle = accentColor;
  ctx.fillRect(x - w / 2, y - h * 0.34, w, h * 0.18);
  if (labelColor) {
    ctx.fillStyle = labelColor;
    ctx.fillRect(x - w / 2, y - h * 0.18, w, h * 0.1);
  }
  ctx.fillStyle = 'rgba(255,255,255,.65)';
  ctx.fillRect(x - w * 0.34, y - h + 3, w * 0.14, h - 8);
  ctx.restore();
}

export function drawBottle(ctx, x, y, w, h, bodyColor, capColor = '#ffffff', labelColor = '#ffffff') {
  ctx.save();
  // body
  roundRectPath(ctx, x - w / 2, y - h * 0.8, w, h * 0.8, w * 0.3);
  ctx.fillStyle = bodyColor;
  ctx.fill();
  // shoulder + neck
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - h * 0.78);
  ctx.quadraticCurveTo(x - w * 0.22, y - h * 0.94, x - w * 0.2, y - h);
  ctx.lineTo(x + w * 0.2, y - h);
  ctx.quadraticCurveTo(x + w * 0.22, y - h * 0.94, x + w / 2, y - h * 0.78);
  ctx.closePath();
  ctx.fillStyle = bodyColor;
  ctx.fill();
  // cap
  roundRectPath(ctx, x - w * 0.23, y - h - 4, w * 0.46, 9, 3);
  ctx.fillStyle = capColor;
  ctx.fill();
  // label
  ctx.fillStyle = labelColor;
  ctx.fillRect(x - w / 2, y - h * 0.52, w, h * 0.25);
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  ctx.fillRect(x - w * 0.34, y - h * 0.74, w * 0.14, h * 0.7);
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/*  Outlines (inverted hull drawn as a child)                          */
/* ------------------------------------------------------------------ */

const outlineMaterials = new Map();

function getOutlineMaterial(thickness, color) {
  const key = `${thickness}|${color}`;
  let mat = outlineMaterials.get(key);
  if (!mat) {
    mat = new THREE.ShaderMaterial({
      name: 'ToonOutline',
      uniforms: {
        uThickness: { value: thickness },
        uColor: { value: new THREE.Color(color) },
      },
      vertexShader: /* glsl */ `
        uniform float uThickness;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vec3 viewNormal = normalize(normalMatrix * normal);
          mvPosition.xyz += viewNormal * uThickness * max(-mvPosition.z, 0.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        void main() {
          gl_FragColor = vec4(uColor, 1.0);
        }
      `,
      side: THREE.BackSide,
      fog: false,
    });
    outlineMaterials.set(key, mat);
  }
  return mat;
}

/**
 * Adds an inverted-hull outline as a child mesh. Thickness is in view-space
 * units per unit of camera distance, which keeps a nearly constant pixel
 * weight while orbiting and zooming.
 */
export function addOutline(mesh, thickness = OUTLINE_MED, color = INK) {
  if (!mesh || !mesh.geometry || !mesh.geometry.attributes.normal) return mesh;
  if (mesh.isInstancedMesh || mesh.isLine || mesh.isPoints) return mesh;
  const hull = new THREE.Mesh(mesh.geometry, getOutlineMaterial(thickness, color));
  hull.name = 'outline';
  hull.castShadow = false;
  hull.receiveShadow = false;
  hull.frustumCulled = mesh.frustumCulled;
  hull.renderOrder = mesh.renderOrder;
  mesh.add(hull);
  return mesh;
}

/* ------------------------------------------------------------------ */
/*  Mesh helpers                                                       */
/* ------------------------------------------------------------------ */

/**
 * @param {THREE.Object3D} parent
 * @param {THREE.BufferGeometry} geometry
 * @param {THREE.Material|THREE.Material[]} material
 * @param {object} opts
 */
export function addMesh(parent, geometry, material, opts = {}) {
  const {
    pos = [0, 0, 0],
    rot = [0, 0, 0],
    scale = 1,
    outline = 0,
    outlineColor = INK,
    cast = true,
    receive = true,
    name = '',
    renderOrder = 0,
  } = opts;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  if (Array.isArray(scale)) mesh.scale.set(scale[0], scale[1], scale[2]);
  else if (scale !== 1) mesh.scale.setScalar(scale);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  if (name) mesh.name = name;
  mesh.renderOrder = renderOrder;
  if (outline) addOutline(mesh, outline, outlineColor);
  if (parent) parent.add(mesh);
  return mesh;
}

export function box(parent, w, h, d, material, opts = {}) {
  return addMesh(parent, new THREE.BoxGeometry(w, h, d), material, opts);
}

export function rbox(parent, w, h, d, radius, material, opts = {}) {
  const segments = opts.segments ?? 3;
  const geo = new RoundedBoxGeometry(w, h, d, segments, Math.min(radius, w / 2, h / 2, d / 2));
  return addMesh(parent, geo, material, opts);
}

export function cyl(parent, rTop, rBottom, h, material, opts = {}) {
  const seg = opts.segments ?? 12;
  const open = opts.open ?? false;
  const thetaStart = opts.thetaStart ?? 0;
  const thetaLength = opts.thetaLength ?? Math.PI * 2;
  const geo = new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, open, thetaStart, thetaLength);
  return addMesh(parent, geo, material, opts);
}

const _yAxis = new THREE.Vector3(0, 1, 0);
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();

/** Cylinder whose base sits at point a and whose top sits at point b. */
export function tube(parent, a, b, radius, material, opts = {}) {
  _v1.set(a[0], a[1], a[2]);
  _v2.set(b[0], b[1], b[2]);
  const len = _v1.distanceTo(_v2);
  if (len < 1e-5) return null;
  const geo = new THREE.CylinderGeometry(radius, radius, len, opts.segments ?? 8, 1, false);
  geo.translate(0, len / 2, 0);
  const mesh = addMesh(parent, geo, material, { ...opts, pos: [a[0], a[1], a[2]] });
  _q1.setFromUnitVectors(_yAxis, _v2.sub(_v1).normalize());
  mesh.quaternion.copy(_q1);
  return mesh;
}

export function tubeCurve(parent, points, radius, material, opts = {}) {
  const vecs = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const curve = new THREE.CatmullRomCurve3(vecs, false, 'centripetal');
  const len = curve.getLength();
  const geo = new THREE.TubeGeometry(curve, opts.tubularSegments ?? Math.max(10, Math.round(len * 10)), radius, opts.radialSegments ?? 6, false);
  return addMesh(parent, geo, material, opts);
}

export function plane(parent, w, h, material, opts = {}) {
  return addMesh(parent, new THREE.PlaneGeometry(w, h, opts.segX ?? 1, opts.segY ?? 1), material, {
    cast: false,
    receive: false,
    ...opts,
  });
}

/** Extrudes a 2D shape (x, z) downward from topY. Shape coordinates are world x / z. */
export function extrudeXZ(parent, shape, topY, thickness, material, opts = {}) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: opts.curveSegments ?? 24,
    steps: 1,
  });
  geo.rotateX(Math.PI / 2);
  return addMesh(parent, geo, material, { ...opts, pos: [0, topY, 0] });
}

export function starGeometry(outer = 1, inner = 0.45, depth = 0.2, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 1 });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/* ------------------------------------------------------------------ */
/*  Glow / lights                                                      */
/* ------------------------------------------------------------------ */

let _glowTexture = null;
export function getGlowTexture() {
  if (!_glowTexture) {
    _glowTexture = canvasTexture(
      256,
      256,
      (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.18, 'rgba(255,255,255,.72)');
        g.addColorStop(0.45, 'rgba(255,255,255,.22)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      },
      { srgb: false }
    );
    _glowTexture.colorSpace = THREE.NoColorSpace;
  }
  return _glowTexture;
}

export function addGlow(parent, color, size, pos, opacity = 1, opts = {}) {
  const mat = new THREE.SpriteMaterial({
    map: getGlowTexture(),
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: opts.depthTest ?? true,
    fog: false,
    toneMapped: false,
  });
  const sprite = new THREE.Sprite(mat);
  const s = Array.isArray(size) ? size : [size, size];
  sprite.scale.set(s[0], s[1], 1);
  sprite.position.set(pos[0], pos[1], pos[2]);
  sprite.renderOrder = 20;
  parent.add(sprite);
  return sprite;
}

export function addPointLight(parent, color, intensity, distance, pos, decay = 2) {
  const light = new THREE.PointLight(color, intensity, distance, decay);
  light.position.set(pos[0], pos[1], pos[2]);
  parent.add(light);
  return light;
}

/* ------------------------------------------------------------------ */
/*  Font loading                                                       */
/* ------------------------------------------------------------------ */

export async function loadBundledFonts(sampleText) {
  if (!document.fonts) return;
  const loads = [];
  const jobs = [
    ['800 48px "M PLUS Rounded 1c"', sampleText],
    ['700 48px "M PLUS Rounded 1c"', sampleText],
    ['400 48px "Dela Gothic One"', sampleText],
  ];
  for (const [font, text] of jobs) {
    try {
      loads.push(document.fonts.load(font, text));
    } catch (e) {
      /* ignore */
    }
  }
  try {
    await Promise.all(loads);
    await document.fonts.ready;
  } catch (e) {
    /* fall back to system fonts */
  }
}

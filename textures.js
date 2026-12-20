import * as THREE from 'three';
import { canvasTexture, makeRng, lerp, clamp } from './utils.js';

/* Seamless periodic value noise ------------------------------------ */

function hash(ix, iy, seed) {
  let h = Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function pnoise(x, y, period, seed) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = smooth(x - ix), fy = smooth(y - iy);
  const w = (i, j) => hash(((i % period) + period) % period, ((j % period) + period) % period, seed);
  return lerp(lerp(w(ix, iy), w(ix + 1, iy), fx), lerp(w(ix, iy + 1), w(ix + 1, iy + 1), fx), fy);
}

export function pfbm(u, v, period, octaves, seed = 1) {
  let sum = 0, norm = 0, amp = 1, p = period;
  for (let i = 0; i < octaves; i++) {
    sum += amp * pnoise(u * p, v * p, p, seed + i * 101);
    norm += amp;
    amp *= 0.5;
    p *= 2;
  }
  return sum / norm;
}

export function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function pixelTexture(size, pixelFn, opts = {}) {
  const img = new ImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [r, g, b, a = 255] = pixelFn(x / size, y / size, x, y);
      const i = (y * size + x) * 4;
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
      d[i + 3] = a;
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.getContext('2d').putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  if (opts.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  tex.needsUpdate = true;
  return tex;
}

/* Asphalt ----------------------------------------------------------- */

export function createAsphaltTexture() {
  return pixelTexture(512, (u, v) => {
    const base = 0.86 + 0.28 * pfbm(u, v, 3, 4, 11);
    const patch = smoothstep(0.52, 0.76, pfbm(u, v, 2, 3, 77));
    const grit = hash(Math.floor(u * 512), Math.floor(v * 512), 5) > 0.86 ? 16 : 0;
    return [
      Math.min(255, 25 * base + patch * 10 + grit),
      Math.min(255, 34 * base + patch * 17 + grit),
      Math.min(255, 58 * base + patch * 28 + grit * 1.2),
    ];
  });
}

/* Sidewalk tiles ---------------------------------------------------- */

export function createSidewalkTexture() {
  const tex = pixelTexture(512, (u, v, x, y) => {
    const cellX = u * 4, cellY = v * 4;
    const fx = cellX - Math.floor(cellX), fy = cellY - Math.floor(cellY);
    const n = 0.92 + 0.16 * pfbm(u, v, 4, 4, 23);
    // soft grout, with a thin light bevel line
    let edge = 1;
    const gx = Math.min(fx, 1 - fx), gy = Math.min(fy, 1 - fy);
    if (gx < 0.018 || gy < 0.018) edge = 0.72;
    else if (gx < 0.034 || gy < 0.034) edge = 1.06;
    const stain = smoothstep(0.58, 0.82, pfbm(u, v, 2, 3, 71)) * 0.12;
    return [132 * n * edge - stain * 70, 146 * n * edge - stain * 60, 174 * n * edge - stain * 42];
  });
  return tex;
}

/* Tactile paving ---------------------------------------------------- */

export function createTactileTexture(kind = 'dots') {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#e4ae39';
    ctx.fillRect(0, 0, w, h);
    const n = 5;
    const cell = w / n;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const cx = (i + 0.5) * cell;
        const cy = (j + 0.5) * cell;
        if (kind === 'dots') {
          ctx.fillStyle = '#f4c957';
          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#c8902a';
          ctx.beginPath();
          ctx.arc(cx + 1.5, cy + 2, cell * 0.19, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffdc75';
          ctx.beginPath();
          ctx.arc(cx - 2, cy - 2, cell * 0.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#c8902a';
          ctx.fillRect(cx - cell * 0.4 + 2, cy - cell * 0.15 + 2, cell * 0.8, cell * 0.3);
          ctx.fillStyle = '#f8d267';
          ctx.fillRect(cx - cell * 0.4, cy - cell * 0.17, cell * 0.8, cell * 0.28);
        }
      }
    }
    ctx.strokeStyle = 'rgba(110,74,20,.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
  });
}

/* Manhole cover ----------------------------------------------------- */

export function createManholeTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = w * 0.46;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#2c3850';
    ctx.fillRect(0, 0, w, h);
    // radial pattern
    ctx.strokeStyle = 'rgba(126,148,184,.55)';
    ctx.lineWidth = 6;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos((i * Math.PI) / 4) * R, cy + Math.sin((i * Math.PI) / 4) * R);
      ctx.stroke();
    }
    for (let r = 70; r < R; r += 70) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(19,26,43,.7)';
      ctx.lineWidth = 9;
      ctx.stroke();
    }
    // little star maker's mark
    ctx.fillStyle = '#7b8eaf';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 58 : 25;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // rim rings
    ctx.strokeStyle = '#8a9bb8';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(cx, cy, R - 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#131b2e';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, R - 32, 0, Math.PI * 2);
    ctx.stroke();
    // wet highlight
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0.1, 'rgba(160,205,255,.28)');
    grad.addColorStop(0.45, 'rgba(160,205,255,0)');
    grad.addColorStop(0.8, 'rgba(255,180,120,.12)');
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  });
}

/* Drain grating ----------------------------------------------------- */

export function createDrainTexture() {
  return canvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#3e4a63';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#596987';
    ctx.fillRect(0, 0, w, 9);
    ctx.fillRect(0, h - 9, w, 9);
    ctx.fillRect(0, 0, 12, h);
    ctx.fillRect(w - 12, 0, 12, h);
    for (let x = 24; x < w - 20; x += 24) {
      ctx.fillStyle = '#0b1220';
      ctx.fillRect(x, 20, 12, h - 40);
      ctx.fillStyle = 'rgba(110,150,205,.42)';
      ctx.fillRect(x, 20, 3, h - 40);
    }
  });
}

/* Wet sidewalk puddle decal ----------------------------------------- */

export function createPuddleDecalTexture(tint = '#9fd8ff') {
  return canvasTexture(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(1, 0.48);
    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 240);
    g.addColorStop(0, 'rgba(120,170,230,.52)');
    g.addColorStop(0.5, 'rgba(80,130,200,.34)');
    g.addColorStop(1, 'rgba(40,80,140,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 240, 0, Math.PI * 2);
    ctx.fill();
    // reflected light streaks
    ctx.globalCompositeOperation = 'lighter';
    const cols = [tint, '#ffd28a', '#ff76b5'];
    for (let i = 0; i < 5; i++) {
      const x = -140 + i * 70;
      const lg = ctx.createLinearGradient(0, -200, 0, 200);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.45, cols[i % cols.length] + '88');
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg;
      ctx.filter = 'blur(10px)';
      ctx.fillRect(x, -130, 24 + (i % 2) * 20, 260);
    }
    ctx.restore();
  });
}

/* Soft window reflection texture ------------------------------------ */

export function createGlassShineTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    // broad diagonal bands
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-0.5);
    const bands = [
      [-150, 54, 0.22],
      [-60, 16, 0.2],
      [60, 30, 0.14],
      [150, 9, 0.16],
    ];
    for (const [x, bw, a] of bands) {
      const g = ctx.createLinearGradient(x - bw, 0, x + bw, 0);
      g.addColorStop(0, 'rgba(190,230,255,0)');
      g.addColorStop(0.5, `rgba(200,236,255,${a})`);
      g.addColorStop(1, 'rgba(190,230,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - bw, -h, bw * 2, h * 2);
    }
    ctx.restore();
    // little sparkle dots
    ctx.fillStyle = 'rgba(220,245,255,.45)';
    for (let i = 0; i < 7; i++) {
      const x = 60 + ((i * 97) % (w - 100));
      const y = 80 + ((i * 53) % (h - 140));
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/* Sidewalk sign / poster paper textures might live with signage.      */

/* Soft cloud of window light for glow planes ------------------------ */

export function createRectGlowTexture() {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(0.45, 'rgba(255,255,255,.32)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/* Wood grain -------------------------------------------------------- */

export function createWoodTexture(base = [100, 70, 50], seed = 3) {
  return pixelTexture(256, (u, v) => {
    const grain = pfbm(u * 0.5, v * 5, 6, 3, seed);
    const k = 0.78 + grain * 0.45;
    return [clamp(base[0] * k, 0, 255), clamp(base[1] * k, 0, 255), clamp(base[2] * k, 0, 255)];
  });
}

/* Tiny random scatter helper (unused textures / decals) ------------- */

export function createFilmGrainTexture(size = 128) {
  const rng = makeRng(99);
  return pixelTexture(size, () => {
    const v = 110 + rng() * 90;
    return [v, v, v];
  });
}

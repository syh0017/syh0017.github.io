import {
  FONT_DISPLAY,
  FONT_JP,
  canvasTexture,
  setText,
  fitText,
  roundRectPath,
  drawStar,
  drawCan,
  drawBottle,
  starPath,
  makeRng,
} from './utils.js';

/* ------------------------------------------------------------------ */
/*  Canvas helpers                                                     */
/* ------------------------------------------------------------------ */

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

function neonText(ctx, text, x, y, options) {
  const {
    font = FONT_DISPLAY,
    weight = 400,
    size = 100,
    color = '#ff8ecb',
    glow = '#ff4aa5',
    blur = 30,
    align = 'center',
    baseline = 'middle',
    strokes = 2,
    shadowOffset = 0,
  } = options;
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.shadowColor = glow;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = shadowOffset;
  ctx.shadowOffsetY = shadowOffset;
  ctx.fillStyle = color;
  for (let i = 0; i < strokes; i++) ctx.fillText(text, x, y);
  ctx.shadowBlur = Math.max(4, blur * 0.35);
  ctx.fillStyle = '#fff7fc';
  ctx.globalAlpha = 0.7;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawCloud(ctx, x, y, s, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 28 * s, y - 12 * s, 28 * s, 0, Math.PI * 2);
  ctx.arc(x + 62 * s, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 32 * s, y + 12 * s, 26 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function firework(ctx, x, y, r, colors, rays = 16, seed = 1) {
  const rng = makeRng(seed);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + rng() * 0.08;
    const r1 = r * (0.28 + rng() * 0.25);
    const r2 = r * (0.72 + rng() * 0.28);
    ctx.strokeStyle = colors[i % colors.length];
    ctx.lineWidth = r * 0.07;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2);
    ctx.stroke();
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r2 * 1.08, y + Math.sin(a) * r2 * 1.08, r * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCatFace(ctx, x, y, s, color = '#3b3f58') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 38 * s, 0, Math.PI * 2);
  ctx.fill();
  // ears
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + dir * 18 * s, y - 28 * s);
    ctx.lineTo(x + dir * 34 * s, y - 58 * s);
    ctx.lineTo(x + dir * 42 * s, y - 20 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffe9a8';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(x + dir * 14 * s, y - 4 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffc2d4';
  ctx.beginPath();
  ctx.moveTo(x, y + 4 * s);
  ctx.lineTo(x - 5 * s, y + 10 * s);
  ctx.lineTo(x + 5 * s, y + 10 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + dir * 12 * s, y + 12 * s);
    ctx.lineTo(x + dir * 38 * s, y + 8 * s);
    ctx.moveTo(x + dir * 12 * s, y + 18 * s);
    ctx.lineTo(x + dir * 36 * s, y + 22 * s);
    ctx.stroke();
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/*  Store signboard                                                    */
/* ------------------------------------------------------------------ */

export function storeSignTexture() {
  return canvasTexture(2048, 288, (ctx, w, h) => {
    // cream lightbox face
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fffaf0');
    bg.addColorStop(0.55, '#fff3dc');
    bg.addColorStop(1, '#ffe9c4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // top and bottom stripes
    ctx.fillStyle = '#0e9f95';
    ctx.fillRect(0, 0, w, 16);
    ctx.fillStyle = '#ffb34d';
    ctx.fillRect(0, h - 14, w, 14);
    ctx.fillStyle = '#7ad9cc';
    ctx.fillRect(0, 16, w, 5);

    // left teal logo block
    const lg = ctx.createLinearGradient(0, 0, 300, h);
    lg.addColorStop(0, '#12aca0');
    lg.addColorStop(1, '#0a7d83');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, 304, h);
    ctx.fillStyle = '#ffb34d';
    ctx.fillRect(0, 0, 304, 12);
    drawStar(ctx, 152, 112, 74, 33, '#fff3da', 5, -Math.PI / 2);
    ctx.fillStyle = '#fff3da';
    ctx.beginPath();
    ctx.arc(152, 112, 92, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(255,243,218,.55)';
    ctx.stroke();
    setText(ctx, 'HOSHI', 152, 238, { font: FONT_DISPLAY, weight: 400, size: 44, color: '#fff3da', align: 'center', baseline: 'middle', letterSpacing: 5 });
    // dotted edge shadow
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.fillRect(296, 0, 8, h);

    // main wordmark
    fitText(ctx, 'HOSHI MART', 344, 132, 1020, { font: FONT_DISPLAY, weight: 400, size: 132, color: '#113b4c' });
    // small accent underline
    ctx.strokeStyle = '#ffb34d';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(350, 164);
    ctx.lineTo(1010, 164);
    ctx.stroke();

    setText(ctx, 'ほしマート', 348, 226, { font: FONT_JP, weight: 800, size: 52, color: '#0d8d86' });
    fillRound(ctx, 692, 186, 322, 56, 28, '#ffb34d');
    setText(ctx, '24 HOURS', 853, 215, { font: FONT_JP, weight: 800, size: 34, color: '#fffaf0', align: 'center', baseline: 'middle', letterSpacing: 2 });
    setText(ctx, 'ATM・コピー・宅配便', 1060, 225, { font: FONT_JP, weight: 700, size: 37, color: '#3f6174' });

    // right teal badge
    ctx.fillStyle = '#0f9a91';
    ctx.fillRect(1778, 0, w - 1778, h);
    for (let i = -2; i < 14; i++) {
      ctx.strokeStyle = 'rgba(255,255,255,.09)';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(1778 + i * 34, h);
      ctx.lineTo(1778 + i * 34 + 120, 0);
      ctx.stroke();
    }
    drawStar(ctx, 1912, 104, 56, 25, '#ffb34d');
    setText(ctx, '24h', 1912, 212, { font: FONT_DISPLAY, weight: 400, size: 64, color: '#fff5e2', align: 'center', baseline: 'middle' });
    // small side dots
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#ffb34d', '#fff3da', '#7ad9cc'][i];
      ctx.beginPath();
      ctx.arc(1178 + i * 26, 264, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function sideSignTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#123d50');
    bg.addColorStop(1, '#0d2639');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    fillRound(ctx, 26, 26, w - 52, h - 52, 40, null, '#ffd38a', 12);
    fillRound(ctx, 48, 48, w - 96, h - 96, 26, null, 'rgba(255,255,255,.22)', 4);
    drawStar(ctx, w / 2, 172, 100, 45, '#ffb34d');
    setText(ctx, '24h', w / 2, 320, { font: FONT_DISPLAY, weight: 400, size: 144, color: '#fff6e6', align: 'center', baseline: 'middle' });
    setText(ctx, 'HOSHI MART', w / 2, 430, { font: FONT_JP, weight: 800, size: 43, color: '#9de9df', align: 'center', baseline: 'middle', letterSpacing: 3 });
  });
}

/* ------------------------------------------------------------------ */
/*  Entrance mat                                                       */
/* ------------------------------------------------------------------ */

export function entranceMatTexture() {
  return canvasTexture(1024, 352, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1b5865');
    bg.addColorStop(1, '#124653');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // subtle weave
    ctx.strokeStyle = 'rgba(255,255,255,.045)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 10) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    fillRound(ctx, 20, 20, w - 40, h - 40, 18, null, '#efdcb4', 10);
    fillRound(ctx, 38, 38, w - 76, h - 76, 9, null, 'rgba(239,220,180,.4)', 3);
    drawStar(ctx, 180, h / 2, 80, 35, '#ffbc5c');
    setText(ctx, 'WELCOME', 300, 148, { font: FONT_DISPLAY, weight: 400, size: 104, color: '#fff2d8', baseline: 'middle', letterSpacing: 4 });
    setText(ctx, 'HOSHI MART  ·  24H', 306, 246, { font: FONT_JP, weight: 700, size: 38, color: '#a8e7dd', baseline: 'middle', letterSpacing: 5 });
    // corner stars
    for (const [x, y] of [[w - 92, 86], [w - 92, h - 86]]) drawStar(ctx, x, y, 22, 9, 'rgba(255,188,92,.8)');
  });
}

/* ------------------------------------------------------------------ */
/*  Window decals, neon and posters                                    */
/* ------------------------------------------------------------------ */

export function windowNeonTexture() {
  return canvasTexture(768, 288, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    neonText(ctx, 'OPEN', w / 2 - 46, 118, { font: FONT_DISPLAY, weight: 400, size: 150, color: '#ff9bcf', glow: '#ff4ca1', blur: 36, strokes: 3 });
    drawStar(ctx, 666, 104, 52, 22, '#ffe9f5');
    ctx.save();
    ctx.shadowColor = '#53dfff';
    ctx.shadowBlur = 22;
    ctx.strokeStyle = '#9ceeff';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(88, 224);
    ctx.lineTo(w - 88, 224);
    ctx.stroke();
    ctx.restore();
    setText(ctx, '24 HOURS', w / 2, 260, { font: FONT_JP, weight: 800, size: 34, color: '#c8f6ff', align: 'center', baseline: 'middle', letterSpacing: 8 });
  });
}

export function windowPosterTexture(kind = 'oden') {
  const themes = {
    oden: { bg: '#fff1cf', top: '#ff9b3d', title: 'おでん', sub: '70円〜', accent: '#c33128', ink: '#4c2b1c' },
    karaage: { bg: '#fff6dd', top: '#ffc93e', title: 'からあげ', sub: '新発売', accent: '#e34c2f', ink: '#4a2c17' },
    nikuman: { bg: '#fff3e6', top: '#ff8b8b', title: '肉まん', sub: 'はじめました', accent: '#c53d58', ink: '#512c2a' },
  };
  const t = themes[kind] ?? themes.oden;
  return canvasTexture(512, 704, (ctx, w, h) => {
    ctx.fillStyle = t.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = t.top;
    ctx.fillRect(0, 0, w, 210);
    // rice-paper rays
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(w / 2, 100);
      ctx.lineTo(-100 + i * 110, 0);
      ctx.lineTo(-60 + i * 110, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    fitText(ctx, t.title, w / 2, 142, w - 60, { font: FONT_DISPLAY, weight: 400, size: 100, color: '#fffdf6', align: 'center', baseline: 'middle' });
    fillRound(ctx, 58, 236, w - 116, 84, 42, t.accent);
    setText(ctx, t.sub, w / 2, 282, { font: FONT_JP, weight: 800, size: 46, color: '#fff9e8', align: 'center', baseline: 'middle' });
    // simple food illustration
    if (kind === 'karaage') {
      for (let i = 0; i < 5; i++) {
        const x = 130 + (i % 3) * 120 + (i > 2 ? 55 : 0);
        const y = 480 + (i > 2 ? 80 : (i % 2) * 24);
        ctx.fillStyle = i % 2 ? '#c87827' : '#d89236';
        ctx.beginPath();
        ctx.ellipse(x, y, 70, 54, i * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#efb459';
        ctx.beginPath();
        ctx.ellipse(x - 14, y - 18, 34, 20, i * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7cbd57';
      ctx.beginPath();
      ctx.ellipse(420, 590, 56, 28, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'nikuman') {
      for (let i = 0; i < 2; i++) {
        const x = 170 + i * 170, y = 520 + i * 28;
        ctx.fillStyle = '#fffdf5';
        ctx.beginPath();
        ctx.ellipse(x, y, 92, 78, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e5cbb0';
        ctx.lineWidth = 8;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(x, y - 54, 28, 0.25, Math.PI - 0.25);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,.9)';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.arc(x, y - 20, 60, Math.PI * 1.1, Math.PI * 1.45);
        ctx.stroke();
      }
    } else {
      // oden skewer
      ctx.strokeStyle = '#a5764d';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(256, 350);
      ctx.lineTo(256, 620);
      ctx.stroke();
      ctx.fillStyle = '#f4d288';
      ctx.beginPath();
      ctx.ellipse(256, 410, 74, 50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff8e6';
      ctx.beginPath();
      ctx.ellipse(256, 505, 56, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b5a48b';
      ctx.beginPath();
      ctx.moveTo(198, 590);
      ctx.lineTo(314, 590);
      ctx.lineTo(282, 528);
      ctx.lineTo(230, 528);
      ctx.closePath();
      ctx.fill();
    }
    // steam swirls
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(100 + i * 160, 622);
      ctx.bezierCurveTo(76 + i * 160, 600, 128 + i * 160, 578, 104 + i * 160, 552);
      ctx.stroke();
    }
    ctx.fillStyle = t.ink;
    ctx.fillRect(0, h - 42, w, 42);
    setText(ctx, 'HOSHI MART', w / 2, h - 21, { font: FONT_JP, weight: 800, size: 24, color: '#ffe1a6', align: 'center', baseline: 'middle', letterSpacing: 5 });
    // fold line
    ctx.strokeStyle = 'rgba(70,40,20,.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
  });
}

export function doorStickerTexture() {
  return canvasTexture(768, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    fillRound(ctx, 10, 10, w - 20, h - 20, 26, 'rgba(255,250,238,.94)', '#138e88', 10);
    setText(ctx, '自動ドア', 276, h / 2 + 4, { font: FONT_JP, weight: 800, size: 86, color: '#0e6f75', align: 'center', baseline: 'middle' });
    ctx.strokeStyle = '#ffb34d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(492, 48);
    ctx.lineTo(492, h - 48);
    ctx.stroke();
    setText(ctx, 'AUTOMATIC', 630, 72, { font: FONT_JP, weight: 800, size: 34, color: '#365a6d', align: 'center', baseline: 'middle', letterSpacing: 3 });
    setText(ctx, 'DOOR', 630, 122, { font: FONT_JP, weight: 800, size: 40, color: '#365a6d', align: 'center', baseline: 'middle', letterSpacing: 4 });
  });
}

/* ------------------------------------------------------------------ */
/*  Vertical neon signs                                                */
/* ------------------------------------------------------------------ */

export function verticalNeonTexture(text, options = {}) {
  const {
    width = 256,
    height = 1024,
    accent = '#ff7cc4',
    glow = '#ff3b9d',
    secondary = null,
    topLabel = null,
    bottomLabel = null,
    bg = '#111a2d',
    cyan = false,
  } = options;
  return canvasTexture(width, height, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // dotted inner border
    fillRound(ctx, 14, 14, w - 28, h - 28, 26, null, cyan ? '#5fe4ff' : accent, 7);
    fillRound(ctx, 28, 28, w - 56, h - 56, 18, null, 'rgba(255,255,255,.14)', 2);
    let y = 78;
    if (topLabel) {
      drawStar(ctx, w / 2, y, 26, 11, accent);
      y += 58;
    }
    const chars = [...text];
    const usable = h - (topLabel ? 110 : 50) - (bottomLabel ? 110 : 40);
    const step = Math.min(usable / chars.length, w * 0.9);
    const size = Math.min(step * 0.84, w * 0.68);
    for (const ch of chars) {
      neonText(ctx, ch, w / 2, y + step * 0.04, {
        font: FONT_DISPLAY,
        weight: 400,
        size,
        color: accent,
        glow,
        blur: 28,
        strokes: 2,
      });
      y += step;
    }
    if (bottomLabel) {
      ctx.save();
      ctx.shadowColor = glow;
      ctx.shadowBlur = 14;
      setText(ctx, bottomLabel, w / 2, h - 62, { font: FONT_JP, weight: 800, size: 32, color: secondary ?? '#e9f4ff', align: 'center', baseline: 'middle', letterSpacing: 4 });
      ctx.restore();
    }
    // rain streaks / scuffs
    ctx.strokeStyle = 'rgba(255,255,255,.06)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(34 + i * 23, 30);
      ctx.lineTo(30 + i * 23, h - 30);
      ctx.stroke();
    }
  });
}

export function lanternTexture(text = '酒場', options = {}) {
  const { base = '#e4472f', ink = '#2a130d' } = options;
  return canvasTexture(768, 384, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5a170f');
    g.addColorStop(0.11, base);
    g.addColorStop(0.5, '#ff8550');
    g.addColorStop(0.88, base);
    g.addColorStop(1, '#4a130d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // paper ribs
    ctx.strokeStyle = 'rgba(80,20,10,.3)';
    ctx.lineWidth = 3;
    for (let y = 48; y < h - 30; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // glowing centre
    const rg = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 220);
    rg.addColorStop(0, 'rgba(255,224,150,.45)');
    rg.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
    // text repeated on the front and the back of the wrap
    ctx.save();
    ctx.font = `400 126px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.fillText(text, w * 0.25, h / 2 + 6);
    ctx.fillText(text, w * 0.75, h / 2 + 6);
    ctx.restore();
    // dark caps
    ctx.fillStyle = '#1d1414';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillRect(0, h - 34, w, 34);
    ctx.fillStyle = '#c9a25d';
    ctx.fillRect(0, 34, w, 5);
    ctx.fillRect(0, h - 39, w, 5);
  });
}

/* ------------------------------------------------------------------ */
/*  Roadside signs                                                     */
/* ------------------------------------------------------------------ */

export function streetNameTexture(text = '星見町 三丁目', sub = 'HOSHIMI-CHO 3') {
  return canvasTexture(1024, 320, (ctx, w, h) => {
    ctx.fillStyle = '#1f52a8';
    ctx.fillRect(0, 0, w, h);
    fillRound(ctx, 14, 14, w - 28, h - 28, 20, null, '#f2f7ff', 10);
    fitText(ctx, text, w / 2, 138, w - 110, { font: FONT_JP, weight: 800, size: 116, color: '#f6faff', align: 'center', baseline: 'middle', letterSpacing: 8 });
    setText(ctx, sub, w / 2, 248, { font: FONT_JP, weight: 700, size: 42, color: '#c8ddff', align: 'center', baseline: 'middle', letterSpacing: 6 });
    // little star
    drawStar(ctx, 78, 64, 22, 9, 'rgba(255,255,255,.85)');
  });
}

export function stopSignTexture() {
  return canvasTexture(768, 768, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.55;
    const R = 380;
    ctx.save();
    ctx.translate(cx, cy);
    // inverted triangle
    const pts = [
      [0, R],
      [-R * 0.9, -R * 0.72],
      [R * 0.9, -R * 0.72],
    ];
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.closePath();
    ctx.fillStyle = '#e23b39';
    ctx.fill();
    ctx.lineWidth = 28;
    ctx.strokeStyle = '#fff6e7';
    ctx.lineJoin = 'round';
    ctx.stroke();
    // inner border
    ctx.save();
    ctx.scale(0.82, 0.82);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.closePath();
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(255,246,231,.8)';
    ctx.stroke();
    ctx.restore();
    setText(ctx, '止まれ', 0, -30, { font: FONT_JP, weight: 800, size: 168, color: '#fff7ea', align: 'center', baseline: 'middle', letterSpacing: 2 });
    setText(ctx, 'STOP', 0, 122, { font: FONT_DISPLAY, weight: 400, size: 60, color: '#ffe7d6', align: 'center', baseline: 'middle', letterSpacing: 6 });
    ctx.restore();
  });
}

export function speedSignTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 240, 0, Math.PI * 2);
    ctx.fillStyle = '#1d58ae';
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = '#f6f2e7';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 208, 0, Math.PI * 2);
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.stroke();
    setText(ctx, '30', cx, cy + 12, { font: FONT_DISPLAY, weight: 400, size: 210, color: '#fffaf0', align: 'center', baseline: 'middle' });
  });
}

export function parkingSignTexture() {
  return canvasTexture(512, 640, (ctx, w, h) => {
    ctx.fillStyle = '#1c58ad';
    ctx.fillRect(0, 0, w, h);
    fillRound(ctx, 20, 20, w - 40, h - 40, 34, null, '#eef6ff', 10);
    setText(ctx, 'P', w / 2, 236, { font: FONT_DISPLAY, weight: 400, size: 290, color: '#f8fbff', align: 'center', baseline: 'middle' });
    setText(ctx, '駐車場', w / 2, 460, { font: FONT_JP, weight: 800, size: 86, color: '#f8fbff', align: 'center', baseline: 'middle' });
    setText(ctx, '8:00 - 22:00', w / 2, 560, { font: FONT_JP, weight: 700, size: 44, color: '#c5ddfb', align: 'center', baseline: 'middle', letterSpacing: 2 });
  });
}

/* ------------------------------------------------------------------ */
/*  Community notice board                                             */
/* ------------------------------------------------------------------ */

export function noticeBoardTexture() {
  return canvasTexture(768, 928, (ctx, w, h) => {
    // cork backing
    ctx.fillStyle = '#d9bd8c';
    ctx.fillRect(0, 0, w, h);
    // cork speckles
    const rng = makeRng(31415);
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(107,75,40,.16)' : 'rgba(255,235,190,.18)';
      const s = 1.5 + rng() * 2.5;
      ctx.fillRect(rng() * w, 106 + rng() * (h - 120), s, s);
    }
    // header
    ctx.fillStyle = '#123a4c';
    ctx.fillRect(0, 0, w, 104);
    ctx.fillStyle = '#ffb34d';
    ctx.fillRect(0, 96, w, 8);
    drawStar(ctx, 60, 52, 30, 13, '#ffb34d');
    setText(ctx, '星見町 掲示板', 106, 58, { font: FONT_JP, weight: 800, size: 58, color: '#fff4de', baseline: 'middle', letterSpacing: 4 });
    setText(ctx, 'HOSHIMI-CHO', w - 34, 58, { font: FONT_JP, weight: 700, size: 25, color: '#b9d7de', align: 'right', baseline: 'middle', letterSpacing: 3 });

    // ----- autumn festival poster (top-left)
    ctx.save();
    ctx.translate(34, 132);
    ctx.rotate(-0.022);
    ctx.fillStyle = '#fff0ce';
    ctx.fillRect(0, 0, 352, 452);
    ctx.fillStyle = '#e8622f';
    ctx.fillRect(0, 0, 352, 174);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(255,215,140,.24)';
      ctx.beginPath();
      ctx.arc(44 + i * 56, 30, 28, 0, Math.PI * 2);
      ctx.fill();
    }
    setText(ctx, '秋まつり', 176, 92, { font: FONT_DISPLAY, weight: 400, size: 86, color: '#fff9e8', align: 'center', baseline: 'middle' });
    setText(ctx, '星見神社', 176, 152, { font: FONT_JP, weight: 800, size: 34, color: '#ffe8bf', align: 'center', baseline: 'middle', letterSpacing: 5 });
    // lantern row
    for (let i = 0; i < 4; i++) {
      const x = 48 + i * 86;
      ctx.strokeStyle = '#b78a47';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 188);
      ctx.lineTo(x, 214);
      ctx.stroke();
      const lg = ctx.createLinearGradient(x - 24, 0, x + 24, 0);
      lg.addColorStop(0, '#d94a2c');
      lg.addColorStop(0.5, '#ffb25d');
      lg.addColorStop(1, '#d94a2c');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(x, 250, 25, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2314';
      ctx.fillRect(x - 15, 213, 30, 8);
      ctx.fillRect(x - 15, 279, 30, 8);
    }
    setText(ctx, '10.18 SAT - 10.19 SUN', 176, 334, { font: FONT_JP, weight: 800, size: 23, color: '#7c3a1e', align: 'center', baseline: 'middle', letterSpacing: 1 });
    setText(ctx, 'やきそば・りんご飴・金魚すくい', 176, 370, { font: FONT_JP, weight: 700, size: 22, color: '#5c4228', align: 'center', baseline: 'middle' });
    setText(ctx, '雨天決行  /  18:00 - 21:00', 176, 404, { font: FONT_JP, weight: 700, size: 20, color: '#8b6a44', align: 'center', baseline: 'middle' });
    drawStar(ctx, 310, 420, 20, 8, '#e8622f');
    ctx.restore();
    // tape
    ctx.save();
    ctx.translate(56, 130);
    ctx.rotate(-0.3);
    ctx.fillStyle = 'rgba(245,222,150,.8)';
    ctx.fillRect(-42, -12, 84, 24);
    ctx.restore();

    // ----- fireworks poster (top-right)
    ctx.save();
    ctx.translate(410, 142);
    ctx.rotate(0.025);
    ctx.fillStyle = '#162f66';
    ctx.fillRect(0, 0, 326, 270);
    ctx.fillStyle = '#203f8a';
    ctx.beginPath();
    ctx.moveTo(0, 270);
    ctx.lineTo(0, 196);
    ctx.quadraticCurveTo(116, 142, 326, 210);
    ctx.lineTo(326, 270);
    ctx.closePath();
    ctx.fill();
    firework(ctx, 104, 104, 82, ['#ffd36e', '#ff8ec4', '#fff1c9'], 18, 3);
    firework(ctx, 250, 86, 60, ['#78e1ff', '#ffd36e', '#ff9ed3'], 14, 8);
    firework(ctx, 252, 196, 38, ['#ffbd6f', '#fff2cb'], 12, 5);
    setText(ctx, '花火大会', 163, 204, { font: FONT_DISPLAY, weight: 400, size: 44, color: '#fff6dc', align: 'center', baseline: 'middle' });
    setText(ctx, '8.24  19:30〜  星見川河川敷', 163, 246, { font: FONT_JP, weight: 700, size: 19, color: '#c8dbff', align: 'center', baseline: 'middle' });
    ctx.restore();
    ctx.save();
    ctx.translate(636, 140);
    ctx.rotate(0.3);
    ctx.fillStyle = 'rgba(245,222,150,.8)';
    ctx.fillRect(-34, -11, 68, 22);
    ctx.restore();

    // ----- lost cat poster (bottom-left)
    ctx.save();
    ctx.translate(46, 606);
    ctx.rotate(0.018);
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, 330, 284);
    ctx.fillStyle = '#ffd35e';
    ctx.fillRect(0, 0, 330, 54);
    setText(ctx, '迷い猫 さがしています', 165, 29, { font: FONT_JP, weight: 800, size: 28, color: '#46301c', align: 'center', baseline: 'middle' });
    drawCatFace(ctx, 92, 148, 1.25);
    setText(ctx, '名前: こむぎ', 182, 106, { font: FONT_JP, weight: 800, size: 28, color: '#4c3422' });
    setText(ctx, 'オス・2歳・茶トラ', 182, 146, { font: FONT_JP, weight: 700, size: 22, color: '#6d5138' });
    setText(ctx, '星見町三丁目付近', 182, 180, { font: FONT_JP, weight: 700, size: 22, color: '#6d5138' });
    setText(ctx, 'TEL 090-XXXX-2483', 182, 214, { font: FONT_JP, weight: 800, size: 21, color: '#a8472f' });
    setText(ctx, '見かけたらご連絡ください', 165, 256, { font: FONT_JP, weight: 700, size: 21, color: '#7d6247', align: 'center', baseline: 'middle' });
    ctx.restore();

    // ----- recycling rules (bottom-right)
    ctx.save();
    ctx.translate(404, 622);
    ctx.rotate(-0.03);
    ctx.fillStyle = '#e8f4e6';
    ctx.fillRect(0, 0, 330, 250);
    ctx.fillStyle = '#2f956d';
    ctx.fillRect(0, 0, 330, 50);
    setText(ctx, 'ごみの出し方', 165, 26, { font: FONT_JP, weight: 800, size: 28, color: '#f4fff4', align: 'center', baseline: 'middle', letterSpacing: 3 });
    const rows = [
      ['もえるゴミ', '月・木', '#e36c4a'],
      ['ペットボトル', '水', '#3394c9'],
      ['かん・びん', '金', '#c79c31'],
    ];
    rows.forEach((r, i) => {
      const y = 80 + i * 52;
      fillRound(ctx, 20, y - 17, 112, 36, 18, r[2]);
      setText(ctx, r[0], 76, y + 1, { font: FONT_JP, weight: 800, size: 18, color: '#fff9ee', align: 'center', baseline: 'middle' });
      setText(ctx, r[1], 154, y + 1, { font: FONT_JP, weight: 800, size: 25, color: '#34442f', baseline: 'middle' });
    });
    setText(ctx, '朝8時までに 集積所へ', 165, 232, { font: FONT_JP, weight: 700, size: 19, color: '#577257', align: 'center', baseline: 'middle' });
    ctx.restore();
    // pins
    for (const [x, y] of [[72, 148], [436, 156], [80, 622], [430, 636]]) {
      ctx.fillStyle = '#7c8ea8';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.beginPath();
      ctx.arc(x - 2.5, y - 2.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // soft glass reflection at the top
    const reflection = ctx.createLinearGradient(0, 0, w, h * 0.7);
    reflection.addColorStop(0, 'rgba(255,255,255,.12)');
    reflection.addColorStop(0.4, 'rgba(255,255,255,0)');
    ctx.fillStyle = reflection;
    ctx.fillRect(0, 0, w, h);
  });
}

/* ------------------------------------------------------------------ */
/*  Bins                                                               */
/* ------------------------------------------------------------------ */

export function binFrontTexture(label, color, icon = 'burn') {
  return canvasTexture(384, 448, (ctx, w, h) => {
    ctx.fillStyle = '#dbe3ee';
    ctx.fillRect(0, 0, w, h);
    // body gradient
    const bg = ctx.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, 'rgba(255,255,255,.35)');
    bg.addColorStop(0.5, 'rgba(255,255,255,0)');
    bg.addColorStop(1, 'rgba(20,35,60,.16)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // coloured lid band
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, 118);
    fitText(ctx, label, w / 2, 66, w - 30, { font: FONT_JP, weight: 800, size: 52, color: '#fffaf0', align: 'center', baseline: 'middle' });
    // opening
    if (icon === 'burn') {
      fillRound(ctx, 74, 146, w - 148, 56, 28, '#243044');
      fillRound(ctx, 82, 152, w - 164, 20, 10, '#0c1320');
      setText(ctx, 'もえるゴミ', w / 2, 248, { font: FONT_JP, weight: 800, size: 38, color: '#33465e', align: 'center', baseline: 'middle' });
    } else if (icon === 'bottle') {
      ctx.beginPath();
      ctx.arc(w / 2, 170, 42, 0, Math.PI * 2);
      ctx.fillStyle = '#0c1320';
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#8b98ae';
      ctx.stroke();
      setText(ctx, 'ペットボトル', w / 2, 248, { font: FONT_JP, weight: 800, size: 36, color: '#33465e', align: 'center', baseline: 'middle' });
    } else {
      fillRound(ctx, 96, 148, w - 192, 48, 24, '#0c1320');
      fillRound(ctx, 88, 164, w - 176, 12, 6, '#8b98ae');
      setText(ctx, 'かん・びん', w / 2, 248, { font: FONT_JP, weight: 800, size: 40, color: '#33465e', align: 'center', baseline: 'middle' });
    }
    drawStar(ctx, w / 2, 316, 34, 15, color);
    setText(ctx, 'HOSHI MART', w / 2, 374, { font: FONT_JP, weight: 800, size: 25, color: '#65768f', align: 'center', baseline: 'middle', letterSpacing: 3 });
    ctx.fillStyle = 'rgba(20,35,60,.16)';
    ctx.fillRect(0, 416, w, 32);
  });
}

/* ------------------------------------------------------------------ */
/*  Vending machine fronts                                             */
/* ------------------------------------------------------------------ */

export function vendingFrontTexture(variant = 'tea') {
  const isTea = variant === 'tea';
  const theme = isTea
    ? { brand: '#129d97', accent: '#ffb34d', bg: '#eefafa', panel: '#d4f2ef', title: 'HOSHI DRINK', tag: 'つめた〜い', light: '#7fe5e0' }
    : { brand: '#e3688f', accent: '#ffd05c', bg: '#fff4f7', panel: '#ffe1ea', title: 'HOSHI SODA', tag: 'あったか〜い', light: '#ffa9c4' };
  return canvasTexture(512, 1280, (ctx, w, h) => {
    ctx.fillStyle = '#f4f7fb';
    ctx.fillRect(0, 0, w, h);
    // frame
    const frame = ctx.createLinearGradient(0, 0, w, 0);
    frame.addColorStop(0, '#ffffff');
    frame.addColorStop(0.5, '#e4ebf4');
    frame.addColorStop(1, '#bcc8d9');
    ctx.fillStyle = frame;
    ctx.fillRect(0, 0, w, h);
    // header
    const hg = ctx.createLinearGradient(0, 0, 0, 132);
    hg.addColorStop(0, theme.brand);
    hg.addColorStop(1, isTea ? '#0a7b83' : '#b44a74');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, w, 132);
    ctx.fillStyle = theme.accent;
    ctx.fillRect(0, 122, w, 10);
    ctx.fillStyle = 'rgba(255,255,255,.13)';
    for (let i = 0; i < 8; i++) ctx.fillRect(i * 72 + 12, 0, 22, 122);
    drawStar(ctx, 64, 68, 34, 15, '#fff5df');
    setText(ctx, theme.title, 292, 68, { font: FONT_DISPLAY, weight: 400, size: 50, color: '#fffaf0', align: 'center', baseline: 'middle' });
    // display window
    fillRound(ctx, 22, 148, w - 44, 752, 20, '#ffffff', '#90a4be', 7);
    const win = ctx.createLinearGradient(0, 148, 0, 900);
    win.addColorStop(0, '#ffffff');
    win.addColorStop(0.55, theme.bg);
    win.addColorStop(1, theme.panel);
    fillRound(ctx, 30, 156, w - 60, 736, 14, win);
    // header strip within display
    fillRound(ctx, 40, 164, w - 80, 52, 26, theme.brand);
    setText(ctx, `${theme.tag}  ドリンク`, w / 2, 191, { font: FONT_JP, weight: 800, size: 30, color: '#fffaf2', align: 'center', baseline: 'middle', letterSpacing: 2 });
    // three product rows
    const rng = makeRng(isTea ? 1218 : 9981);
    const palettes = isTea
      ? [
          ['#2f8f6b', '#e7f5df', '#1a5e4b'],
          ['#1d6fb8', '#d7efff', '#0e4e9c'],
          ['#e08a24', '#ffe6b5', '#a65a13'],
          ['#65b843', '#ecffd9', '#2e7d2a'],
          ['#8a5cc7', '#efe2ff', '#56358a'],
          ['#d94f63', '#ffe0e2', '#a52f47'],
          ['#3a9aa8', '#d8fbff', '#1c6a76'],
          ['#c7a23a', '#fff0c5', '#7e6020'],
        ]
      : [
          ['#e4648a', '#ffe1ea', '#a9385c'],
          ['#f08a3c', '#fff0d7', '#a95417'],
          ['#f2bf3f', '#fff7d4', '#9b7718'],
          ['#c05ac0', '#f7deff', '#7f3688'],
          ['#2d8ed0', '#dcf3ff', '#17649d'],
          ['#e9564c', '#ffe0d8', '#a3322e'],
          ['#58b89a', '#defaee', '#267d66'],
          ['#8b6bd0', '#ebe1ff', '#543c99'],
        ];
    const rowBases = [404, 620, 836];
    rowBases.forEach((base, r) => {
      // row backlight glow
      const rg = ctx.createRadialGradient(w / 2, base - 82, 20, w / 2, base - 82, 250);
      rg.addColorStop(0, 'rgba(255,255,255,.38)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(34, base - 188, w - 68, 188);
      // shelf shadow line
      ctx.fillStyle = 'rgba(40,70,100,.16)';
      ctx.fillRect(36, base - 6, w - 72, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(36, base + 2, w - 72, 10);
      // products
      for (let i = 0; i < 6; i++) {
        const p = palettes[Math.floor(rng() * palettes.length)];
        const x = 74 + i * 73;
        const isBottle = rng() > 0.45;
        if (isBottle) {
          drawBottle(ctx, x, base - 8, 46, 134 + Math.floor(rng() * 20), p[0], '#ffffff', p[1]);
        } else {
          drawCan(ctx, x, base - 8, 52, 108 + Math.floor(rng() * 16), p[0], '#fff7e6', p[2]);
        }
      }
      // price / button strip
      const by = base + 14;
      ctx.fillStyle = isTea ? '#e5f7f5' : '#ffeef3';
      ctx.fillRect(40, by, w - 80, 48);
      for (let i = 0; i < 6; i++) {
        const x = 74 + i * 73;
        ctx.fillStyle = i % 4 === 3 ? '#ef5b52' : (isTea ? '#269fb2' : '#d65d8a');
        ctx.beginPath();
        ctx.arc(x, by + 16, 9, 0, Math.PI * 2);
        ctx.fill();
        setText(ctx, '¥120', x, by + 38, { font: FONT_JP, weight: 800, size: 17, color: '#36546a', align: 'center', baseline: 'middle' });
        ctx.fillStyle = i % 3 === 1 ? '#ef5b52' : '#3f83c4';
        ctx.fillRect(x - 31, by - 5, 62, 5);
      }
    });
    // glass shine
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    ctx.beginPath();
    ctx.moveTo(70, 156);
    ctx.lineTo(168, 156);
    ctx.lineTo(40, 600);
    ctx.lineTo(40, 430);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(200, 156);
    ctx.lineTo(228, 156);
    ctx.lineTo(108, 700);
    ctx.lineTo(80, 700);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // lower control panel
    const pnl = ctx.createLinearGradient(0, 914, 0, 1280);
    pnl.addColorStop(0, '#f7faff');
    pnl.addColorStop(1, '#cbd6e6');
    ctx.fillStyle = pnl;
    ctx.fillRect(0, 910, w, h - 910);
    ctx.fillStyle = theme.brand;
    ctx.fillRect(0, 910, w, 22);
    // coin / IC panel
    fillRound(ctx, 34, 952, 190, 146, 14, '#243148');
    fillRound(ctx, 48, 968, 162, 50, 8, '#0d1828');
    setText(ctx, '¥ 0', 129, 995, { font: FONT_DISPLAY, weight: 400, size: 40, color: '#8cffb8', align: 'center', baseline: 'middle' });
    fillRound(ctx, 48, 1030, 100, 18, 9, '#060c14');
    fillRound(ctx, 48, 1058, 162, 26, 6, '#5b80a8');
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 0 ? '#ffce4f' : '#83d8ff';
      ctx.beginPath();
      ctx.arc(68 + i * 28, 1071, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // brand plaque and button
    fillRound(ctx, 246, 952, 228, 66, 12, '#ffffff', '#b4c3d8', 4);
    drawStar(ctx, 280, 985, 24, 10, theme.brand);
    setText(ctx, 'HOSHI', 306, 980, { font: FONT_DISPLAY, weight: 400, size: 34, color: '#25455a', baseline: 'middle' });
    setText(ctx, 'DRINK', 306, 1006, { font: FONT_JP, weight: 800, size: 17, color: '#67829a', baseline: 'middle', letterSpacing: 4 });
    fillRound(ctx, 246, 1034, 108, 60, 16, theme.brand);
    setText(ctx, 'IC', 300, 1065, { font: FONT_DISPLAY, weight: 400, size: 34, color: '#ffffff', align: 'center', baseline: 'middle' });
    fillRound(ctx, 366, 1034, 108, 60, 16, theme.accent);
    setText(ctx, 'PUSH', 420, 1065, { font: FONT_JP, weight: 800, size: 25, color: '#33445a', align: 'center', baseline: 'middle' });
    // big dispenser
    fillRound(ctx, 34, 1112, 440, 88, 14, '#111c2d');
    fillRound(ctx, 54, 1128, 400, 28, 14, '#2e415c');
    fillRound(ctx, 54, 1164, 400, 18, 9, '#070c15');
    setText(ctx, 'とりだし口', w / 2, 1220, { font: FONT_JP, weight: 800, size: 25, color: '#586d86', align: 'center', baseline: 'middle', letterSpacing: 4 });
    // feet shadow
    ctx.fillStyle = '#182237';
    ctx.fillRect(0, h - 14, w, 14);
    // subtle dirt / reflection
    const shade = ctx.createLinearGradient(0, 0, w, 0);
    shade.addColorStop(0, 'rgba(255,255,255,.16)');
    shade.addColorStop(0.18, 'rgba(255,255,255,0)');
    shade.addColorStop(0.86, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,.14)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
  });
}

/* ------------------------------------------------------------------ */
/*  Small service plates / hanging aisle signs                         */
/* ------------------------------------------------------------------ */

export function servicePlateTexture(label, color = '#139a94', sub = '') {
  return canvasTexture(512, 160, (ctx, w, h) => {
    fillRound(ctx, 6, 6, w - 12, h - 12, 22, color);
    fillRound(ctx, 18, 18, w - 36, h - 36, 14, null, 'rgba(255,255,255,.35)', 3);
    setText(ctx, label, w / 2, sub ? h / 2 - 14 : h / 2 + 2, { font: FONT_DISPLAY, weight: 400, size: label.length > 4 ? 58 : 74, color: '#fffaf0', align: 'center', baseline: 'middle' });
    if (sub) setText(ctx, sub, w / 2, h - 40, { font: FONT_JP, weight: 700, size: 24, color: 'rgba(255,250,240,.8)', align: 'center', baseline: 'middle', letterSpacing: 3 });
  });
}

export function aisleSignTexture(text, color = '#14938c', arrow = '▶') {
  return canvasTexture(768, 224, (ctx, w, h) => {
    fillRound(ctx, 8, 8, w - 16, h - 16, 26, '#fff7e8', '#16455a', 10);
    fillRound(ctx, 24, 24, 168, h - 48, 18, color);
    setText(ctx, arrow, 108, h / 2 + 2, { font: FONT_JP, weight: 800, size: 92, color: '#fff8ea', align: 'center', baseline: 'middle' });
    fitText(ctx, text, 470, h / 2 + 4, 510, { font: FONT_JP, weight: 800, size: 82, color: '#173d51', align: 'center', baseline: 'middle' });
  });
}

export function coolerHeaderTexture() {
  return canvasTexture(1536, 160, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#e7fdff');
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(1, '#c8f5fb');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1999a8';
    ctx.fillRect(0, h - 14, w, 14);
    drawStar(ctx, 72, h / 2 - 6, 36, 15, '#1a9ba6');
    setText(ctx, 'つめた〜い お飲みもの', 126, h / 2 - 4, { font: FONT_JP, weight: 800, size: 64, color: '#0e6d82', baseline: 'middle', letterSpacing: 2 });
    setText(ctx, 'COLD DRINKS', w - 50, h / 2 - 2, { font: FONT_JP, weight: 800, size: 44, color: '#6c9aad', align: 'right', baseline: 'middle', letterSpacing: 7 });
  });
}

/* ------------------------------------------------------------------ */
/*  Nobori banner                                                      */
/* ------------------------------------------------------------------ */

export function noboriTexture() {
  return canvasTexture(384, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f948e';
    ctx.fillRect(0, 0, w, 186);
    ctx.fillStyle = '#ffb34d';
    ctx.fillRect(0, 186, w, 16);
    drawStar(ctx, w / 2, 80, 56, 24, '#fff3da');
    setText(ctx, 'HOSHI MART', w / 2, 220, { font: FONT_JP, weight: 800, size: 34, color: '#134658', align: 'center', baseline: 'middle', letterSpacing: 3 });
    let y = 322;
    for (const ch of '24時間営業') {
      setText(ctx, ch, w / 2, y, { font: FONT_DISPLAY, weight: 400, size: 88, color: '#0f8f89', align: 'center', baseline: 'middle' });
      y += 95;
    }
    ctx.fillStyle = '#e8647c';
    ctx.fillRect(24, h - 128, w - 48, 68);
    setText(ctx, '雨の日も あかりを。', w / 2, h - 94, { font: FONT_JP, weight: 800, size: 32, color: '#fff9ef', align: 'center', baseline: 'middle' });
    setText(ctx, 'OPEN 24 HOURS', w / 2, h - 24, { font: FONT_JP, weight: 800, size: 21, color: '#567089', align: 'center', baseline: 'middle', letterSpacing: 3 });
  });
}

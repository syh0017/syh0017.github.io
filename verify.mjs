/**
 * End-to-end smoke test for the built single-file diorama.
 * Run with: npm run verify
 * Requires Edge installed (Windows) and Playwright Core.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'index.html');
if (!fs.existsSync(file)) {
  console.error('index.html not found — run npm run build first.');
  process.exit(1);
}

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox', '--no-sandbox', '--hide-scrollbars'],
});
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const errors = [];
const requests = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('request', (r) => requests.push(r.url()));

await page.goto(pathToFileURL(file).href, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => window.__diorama && window.__diorama.frames >= 4, null, { timeout: 180000 });

const report = await page.evaluate(() => {
  const d = window.__diorama;
  const counts = {};
  d.scene.traverse((o) => {
    if (o.name) counts[o.name] = (counts[o.name] || 0) + 1;
  });
  const fallback = document.getElementById('fallback');
  const canvas = document.getElementById('scene');
  return {
    title: document.title,
    canvasCount: document.querySelectorAll('canvas').length,
    visibleButtonsOrLinks: [...document.querySelectorAll('button, a, input, select, textarea, [role="button"]')].filter(
      (el) => el.offsetParent !== null
    ).length,
    visibleText: document.body.innerText.trim(),
    fallbackDisplay: getComputedStyle(fallback).display,
    canvasOpacity: getComputedStyle(canvas).opacity,
    objectCounts: counts,
    autoRotate: d.controls.autoRotate,
    cameraDistance: +d.camera.position.distanceTo(d.controls.target).toFixed(2),
  };
});

// --- slow intro orbit should be active before the first interaction
let autoStart = report.autoRotate;
if (!autoStart) {
  await page.waitForTimeout(4200);
  autoStart = await page.evaluate(() => window.__diorama.controls.autoRotate);
}
let autoMoved = 0;
if (autoStart) {
  const before = await page.evaluate(() => window.__diorama.camera.position.toArray());
  const f0 = await page.evaluate(() => window.__diorama.frames);
  await page.waitForFunction((f) => window.__diorama.frames >= f + 3, f0, { timeout: 60000 });
  const after = await page.evaluate(() => window.__diorama.camera.position.toArray());
  autoMoved = Math.hypot(after[0] - before[0], after[1] - before[1], after[2] - before[2]);
}

// --- pointer rotate + wheel zoom
const c0 = await page.evaluate(() => window.__diorama.camera.position.toArray());
await page.mouse.move(800, 540);
await page.mouse.down();
await page.mouse.move(1000, 480, { steps: 14 });
await page.mouse.up();
const f1 = await page.evaluate(() => window.__diorama.frames);
await page.waitForFunction((f) => window.__diorama.frames >= f + 4, f1, { timeout: 60000 });
const c1 = await page.evaluate(() => window.__diorama.camera.position.toArray());
await page.mouse.wheel(0, -650);
const f2 = await page.evaluate(() => window.__diorama.frames);
await page.waitForFunction((f) => window.__diorama.frames >= f + 4, f2, { timeout: 60000 });
const c2 = await page.evaluate(() => window.__diorama.camera.position.toArray());
const autoAfterDrag = await page.evaluate(() => window.__diorama.controls.autoRotate);
const moved = Math.hypot(c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]);
const zoomed = Math.hypot(c2[0] - c1[0], c2[1] - c1[1], c2[2] - c1[2]);

const externalRequests = requests.filter((u) => !u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:'));

console.log(JSON.stringify({
  title: report.title,
  webglReady: report.canvasOpacity === '1',
  canvasCount: report.canvasCount,
  visibleButtonsOrLinks: report.visibleButtonsOrLinks,
  visibleText: report.visibleText,
  fallbackDisplay: report.fallbackDisplay,
  autoOrbit: { activeAtStart: autoStart, moved: +autoMoved.toFixed(2), activeAfterDrag: autoAfterDrag },
  pointerInteraction: { rotated: +moved.toFixed(2), zoomed: +zoomed.toFixed(2) },
  externalRequests,
  consoleErrors: errors,
  counts: {
    store: report.objectCounts.store,
    izakaya: report.objectCounts.izakaya,
    alley: report.objectCounts.alley,
    vending: report.objectCounts['vending-machine'],
    bicycles: report.objectCounts.bicycle,
    poles: report.objectCounts['utility-pole'],
    guardrails: report.objectCounts.guardrail,
    cat: report.objectCounts['shop-cat'],
    rain: report.objectCounts.rain,
    wetRoad: report.objectCounts['wet-road'],
    ripples: report.objectCounts['rain-ripples'],
  },
}, null, 2));

await browser.close();

const failed =
  errors.length > 0 ||
  externalRequests.length > 0 ||
  report.canvasCount !== 1 ||
  report.visibleButtonsOrLinks !== 0 ||
  report.visibleText !== '' ||
  report.fallbackDisplay !== 'none' ||
  report.canvasOpacity !== '1' ||
  moved < 0.5 ||
  zoomed < 0.5 ||
  report.objectCounts.store !== 1 ||
  report.objectCounts.izakaya !== 1 ||
  report.objectCounts['vending-machine'] !== 2 ||
  report.objectCounts.bicycle !== 2 ||
  report.objectCounts['utility-pole'] !== 3 ||
  report.objectCounts.guardrail !== 5 ||
  report.objectCounts['shop-cat'] !== 1 ||
  report.objectCounts.rain !== 1 ||
  report.objectCounts['wet-road'] !== 1;
if (failed) {
  console.error('verification FAILED');
  process.exit(1);
}
console.log('verification passed');

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = /^--([^=]+)=(.*)$/.exec(a);
    return m ? [m[1], m[2]] : [a.replace(/^--/, ''), '1'];
  })
);

const width = parseInt(args.w || '1600', 10);
const height = parseInt(args.h || '1000', 10);
const quality = parseFloat(args.q || '1');
const outDir = path.join(root, 'shots');
fs.mkdirSync(outDir, { recursive: true });
const file = args.file ? path.resolve(root, args.file) : path.join(root, 'index.html');
const url = pathToFileURL(file).href;

const VIEWS = {
  default: { pos: [13.34, 10.49, 15.04], target: [-0.08, 1.85, 0.42] },
  front: { pos: [3.2, 6.5, 17.5], target: [-0.6, 2.0, 0.2] },
  corner: { pos: [11.5, 6.8, 10.5], target: [0.4, 2.2, 0.7] },
  store: { pos: [6.6, 4.7, 8.6], target: [0.0, 2.0, -1.0] },
  right: { pos: [15.5, 5.5, 1.5], target: [0.5, 2.2, -1.0] },
  left: { pos: [-14.5, 8.0, 11.5], target: [-1.2, 2.0, -0.6] },
  back: { pos: [-11.5, 11.0, -15.0], target: [-0.4, 2.0, -0.8] },
  top: { pos: [0.2, 24.0, 9.0], target: [-0.2, 1.0, -0.3] },
  alley: { pos: [-1.8, 4.2, 7.0], target: [-4.2, 1.7, -1.2] },
  close: { pos: [8.0, 4.2, 8.5], target: [1.2, 1.7, 0.4] },
  entrance: { pos: [5.2, 3.3, 6.4], target: [0.3, 1.15, 0.35] },
  vending: { pos: [4.5, 2.7, 2.4], target: [1.7, 1.15, -1.15] },
  alleyview: { pos: [-1.8, 3.1, 5.2], target: [-4.35, 1.55, -0.85] },
  rearwall: { pos: [-2.5, 6.5, -14.0], target: [-1.2, 1.8, -3.6] },
};
const defaultList = ['default'];
const views = (args.views || args.view || defaultList.join(',')).split(',').filter(Boolean);
const label = args.label || '';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: [
    '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader',
    '--ignore-gpu-blocklist',
    '--disable-gpu-sandbox',
    '--no-sandbox',
    '--hide-scrollbars',
    '--force-color-profile=srgb',
    '--disable-background-timer-throttling',
  ],
});
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: quality });
const logs = [];
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${m.type()}] ${m.text()}`);
});
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));

const t0 = Date.now();
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
try {
  await page.waitForFunction(() => window.__diorama && window.__diorama.frames >= 4, null, { timeout: 180000 });
} catch (e) {
  console.log('TIMEOUT waiting for frames');
  console.log('fatal logs:', logs.join('\n'));
  await page.screenshot({ path: path.join(outDir, `debug${label ? '-' + label : ''}.png`) });
  await browser.close();
  process.exit(1);
}
// Optional look-dev overrides, applied after load (useful while calibrating without rebuilds)
await page.evaluate((o) => {
  const d = window.__diorama;
  if (o.pl) d.scene.traverse((obj) => { if (obj.isPointLight) obj.intensity *= parseFloat(o.pl); });
  if (o.hemi || o.dir) d.scene.traverse((obj) => {
    if (obj.isHemisphereLight && o.hemi) obj.intensity *= parseFloat(o.hemi);
    if (obj.isDirectionalLight && o.dir) obj.intensity *= parseFloat(o.dir);
  });
  if (o.exposure) d.renderer.toneMappingExposure = parseFloat(o.exposure);
  if (o.bloom !== undefined) d.bloom.strength = parseFloat(o.bloom);
  if (o.bloomr !== undefined) d.bloom.radius = parseFloat(o.bloomr);
  if (o.thresh !== undefined) d.bloom.threshold = parseFloat(o.thresh);
  if (o.cone !== undefined) d.lampCone.material.uniforms.uOpacity.value = parseFloat(o.cone);
  if (o.nocone) d.lampCone.mesh.visible = false;
  if (o.norain) { d.rain.mesh.visible = false; d.ripples.mesh.visible = false; }
  if (o.nowet) d.wet.mesh.visible = false;
  if (o.pos) d.defaultView = { position: o.pos.split(',').map(Number), target: (o.target || '-0.12,2.25,0.42').split(',').map(Number) };
  if (o.pos) {
    d.setView(d.defaultView.position, d.defaultView.target);
    d.setAutoRotate?.(false);
  }
  if (o.noauto) d.setAutoRotate?.(false);
}, args);

const info = await page.evaluate(() => {
  const d = window.__diorama;
  const gl = d.renderer.getContext();
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return {
    vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
    renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    frames: d.frames,
    elapsed: d.elapsed,
    canvas: [d.renderer.domElement.width, d.renderer.domElement.height],
    calls: d.renderer.info.render.calls,
    triangles: d.renderer.info.render.triangles,
    programs: d.renderer.info.programs?.length,
  };
});
console.log(`ready in ${((Date.now() - t0) / 1000).toFixed(1)}s`, JSON.stringify(info));

for (const name of views) {
  const v = name === 'default' && args.pos
    ? { pos: args.pos.split(',').map(Number), target: (args.target || '-0.08,1.85,0.42').split(',').map(Number) }
    : VIEWS[name];
  if (name !== 'live') {
    if (!v) {
      console.log('unknown view', name);
      continue;
    }
    await page.evaluate(({ pos, target }) => {
      window.__diorama.setView(pos, target);
    }, v);
  }
  const f0 = await page.evaluate(() => window.__diorama.frames);
  await page.waitForFunction((f) => window.__diorama.frames >= f + 2, f0, { timeout: 120000 });
  const fileOut = path.join(outDir, `${name}${label ? '-' + label : ''}.png`);
  await page.screenshot({ path: fileOut, type: 'png' });
  console.log('shot', path.relative(root, fileOut));
}

if (args.interact) {
  // verify orbit + zoom respond to real pointer input
  await page.evaluate(() => window.__diorama.setView(window.__diorama.defaultView.position, window.__diorama.defaultView.target));
  const before = await page.evaluate(() => window.__diorama.camera.position.toArray());
  await page.mouse.move(width * 0.55, height * 0.55);
  await page.mouse.down();
  await page.mouse.move(width * 0.72, height * 0.5, { steps: 14 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  const after = await page.evaluate(() => window.__diorama.camera.position.toArray());
  await page.mouse.wheel(0, -600);
  await page.waitForTimeout(500);
  const zoomed = await page.evaluate(() => window.__diorama.camera.position.toArray());
  const moved = Math.hypot(after[0] - before[0], after[1] - before[1], after[2] - before[2]);
  const zoomDelta = Math.hypot(zoomed[0] - after[0], zoomed[1] - after[1], zoomed[2] - after[2]);
  console.log('interaction:', JSON.stringify({ moved: +moved.toFixed(2), zoomDelta: +zoomDelta.toFixed(2) }));
  await page.screenshot({ path: path.join(outDir, `after-drag${label ? '-' + label : ''}.png`) });
}

if (logs.length) {
  console.log('browser logs:\n' + [...new Set(logs)].slice(0, 30).join('\n'));
} else {
  console.log('browser logs: none');
}
await browser.close();

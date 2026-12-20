import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { generateFonts } from './build-fonts.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

generateFonts();

const result = await build({
  entryPoints: [path.join(root, 'src', 'main.js')],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  legalComments: 'none',
  write: false,
  logLevel: 'warning',
});

let bundle = result.outputFiles[0].text;
bundle = bundle.replace(/<\/script/gi, '<\\/script');

const template = fs.readFileSync(path.join(root, 'src', 'index.template.html'), 'utf8');
const html = template.replace('/*__BUNDLE__*/', () => bundle);
const outFile = path.join(root, 'index.html');
fs.writeFileSync(outFile, html);

const kb = (Buffer.byteLength(html) / 1024).toFixed(0);
console.log(`built ${path.relative(root, outFile)} (${kb} KB, single self-contained file)`);

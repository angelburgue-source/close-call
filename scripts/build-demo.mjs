// Builds dist/demo.html: one self-contained page that plays without the
// Worker. public/api.js is swapped for demo/local.js (answers in the page,
// simulated crowd). For previews only; deploy public/ with the Worker.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const local = path.join(root, 'demo/local.js');

const out = await build({
  entryPoints: [path.join(root, 'public/app.js')],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'es2020',
  plugins: [{
    name: 'demo-backend',
    setup(b) { b.onResolve({ filter: /\/api\.js$/ }, () => ({ path: local })); },
  }],
});

const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = await readFile(path.join(root, 'public/style.css'), 'utf8');
let html = await readFile(path.join(root, 'public/index.html'), 'utf8');
html = html
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`)
  .replace('<script type="module" src="app.js"></script>', () => `<script>\n${js}</script>`);

await mkdir(path.join(root, 'dist'), { recursive: true });
await writeFile(path.join(root, 'dist/demo.html'), html);
console.log('wrote dist/demo.html', html.length, 'bytes');

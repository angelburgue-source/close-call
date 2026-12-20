// Builds dist/claude.html: one self-contained page for hosting as a claude.ai
// artifact. public/api.js is swapped for claudeai/backend.js (scores in the
// browser, keeps first guesses in the artifact's shared database). Answers
// ship in this page, so it suits friends, not a public leaderboard; the
// Cloudflare Worker version keeps them on the server.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const backend = path.join(root, 'claudeai/backend.js');

const out = await build({
  entryPoints: [path.join(root, 'public/app.js')],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'es2020',
  plugins: [{
    name: 'claudeai-backend',
    setup(b) { b.onResolve({ filter: /\/api\.js$/ }, () => ({ path: backend })); },
  }],
});

const swap = (html, from, to) => {
  if (!html.includes(from)) throw new Error('build-claudeai: missing ' + from);
  return html.replace(from, () => to);
};

const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = await readFile(path.join(root, 'public/style.css'), 'utf8');
let html = await readFile(path.join(root, 'public/index.html'), 'utf8');
html = swap(html, '<link rel="stylesheet" href="style.css">', `<style>\n${css}</style>`);
html = swap(html, '<script type="module" src="app.js"></script>', `<script>\n${js}</script>`);
html = swap(html,
  'Your guesses are saved with a random id kept in this browser. No account, no tracking cookies.',
  'Your first guess on each question is added to everyone’s chart under an account id, without your name. Retakes stay in this browser.');

await mkdir(path.join(root, 'dist'), { recursive: true });
await writeFile(path.join(root, 'dist/claude.html'), html);
console.log('wrote dist/claude.html', html.length, 'bytes');

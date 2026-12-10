// Scoate paginile de subtitrare exact cum le randează Remotion (pentru verificare): node pages.mjs <id>
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
const id = process.argv[2];
const root = path.resolve('..');
const out = path.resolve('.pages.cjs');
await build({entryPoints: ['src/components/Captions.tsx'], bundle: true, platform: 'node', format: 'cjs', outfile: out,
  jsx: 'automatic', logLevel: 'error', loader: {'.css': 'empty'}});
const {buildPages} = await import(out);
const spec = JSON.parse(fs.readFileSync(path.join(root, 'specs', `${id}.json`), 'utf8'));
const prep = JSON.parse(fs.readFileSync(path.join(root, 'reels', id, 'prep.json'), 'utf8'));
const pages = buildPages(prep, spec).map((p) => ({start: +p.start.toFixed(2), end: +p.end.toFixed(2),
  w0: p.lines[0][0].s, w1: p.lines[p.lines.length - 1].slice(-1)[0].e,
  lines: p.lines.map((l) => l.map((t) => (t.accent ? `[${t.w}]` : t.w)).join(' '))}));
fs.writeFileSync(path.join(root, 'reels', id, 'pages.json'), JSON.stringify(pages, null, 1));
for (const p of pages) console.log(`${p.start.toFixed(2)}–${p.end.toFixed(2)}  ${p.lines.join(' / ')}  (${p.lines.join(' ').length})`);

// Usage (COMP env picks the composition, default R1; ENTRY env picks the entry file, default src/index.tsx):
//   COMP=R1 node render.mjs sheet <name> <sec> [sec...]   → out/<name>.jpg (half-res 9:16 stills, 4 per row, timestamps burned in)
//   COMP=R1 node render.mjs stills <sec> [sec...]         → out/still_<frame>.png (SCALE env, default 0.5)
//   COMP=R1 node render.mjs full [name]                   → out/<name|COMP>.mp4 (video only, BT.709; CONCURRENCY env, default 3)
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const [mode = 'sheet', ...rest] = process.argv.slice(2);
const root = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(root, 'out'); fs.mkdirSync(out, { recursive: true });
const id = process.env.COMP || 'R1';
// Headless Chromium: CHROME_PATH, else the newest Playwright headless shell in /opt/pw-browsers.
const findShell = () => {
  const base = '/opt/pw-browsers';
  if (!fs.existsSync(base)) return undefined;
  for (const d of fs.readdirSync(base).filter((n) => n.startsWith('chromium_headless_shell-')).sort().reverse()) {
    for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell']) {
      const f = path.join(base, d, rel);
      if (fs.existsSync(f)) return f;
    }
  }
};
const browserExecutable = process.env.CHROME_PATH || findShell();
const serveUrl = await bundle({ entryPoint: path.join(root, process.env.ENTRY || 'src/index.tsx'), publicDir: path.join(root, 'public'), outDir: process.env.BUNDLE_DIR || undefined });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
const FPS = composition.fps;
const SCALE = Number(process.env.SCALE || 0.5);

if (mode === 'stills' || mode === 'sheet') {
  const name = mode === 'sheet' ? rest.shift() : null;
  const files = [];
  for (const s of rest.map(Number)) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(s * FPS));
    const file = path.join(out, `${name ?? 'still'}_${String(frame).padStart(5, '0')}.png`);
    await renderStill({ composition, serveUrl, frame, output: file, scale: SCALE, browserExecutable });
    files.push([file, s]); console.log('still', s.toFixed(2), 'frame', frame);
  }
  if (name) {
    const cols = 4, rows = Math.ceil(files.length / cols), w = Math.round(1080 * SCALE), h = Math.round(1920 * SCALE);
    const args = ['-v', 'error', '-y'];
    files.forEach(([f]) => args.push('-i', f));
    const g = files.map(([, s], i) => `[${i}]drawtext=text='${s.toFixed(2)}s':x=8:y=8:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.6[l${i}]`);
    for (let i = files.length; i < rows * cols; i++) g.push(`color=black:s=${w}x${h}:d=1[l${i}]`);
    const layout = Array.from({ length: rows * cols }, (_, i) => `${i % cols ? `${w * (i % cols)}` : '0'}_${Math.floor(i / cols) ? `${h * Math.floor(i / cols)}` : '0'}`).join('|');
    g.push(`${Array.from({ length: rows * cols }, (_, i) => `[l${i}]`).join('')}xstack=inputs=${rows * cols}:layout=${layout}[o]`);
    execFileSync('ffmpeg', [...args, '-filter_complex', g.join(';'), '-map', '[o]', '-frames:v', '1', '-q:v', '3', path.join(out, `${name}.jpg`)]);
    files.forEach(([f]) => fs.unlinkSync(f));
    console.log('sheet', path.join(out, `${name}.jpg`));
  }
} else {
  const [name = id] = rest;
  const t0 = Date.now();
  await renderMedia({ composition, serveUrl, codec: 'h264', crf: 16, muted: true, colorSpace: 'bt709',
    concurrency: Number(process.env.CONCURRENCY || 3), browserExecutable, outputLocation: path.join(out, `${name}.mp4`),
    onProgress: ({ progress }) => { const pc = Math.round(progress * 100); if (pc % 10 === 0) process.stdout.write(`\r${pc}%`); } });
  console.log(`\ndone ${name} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}

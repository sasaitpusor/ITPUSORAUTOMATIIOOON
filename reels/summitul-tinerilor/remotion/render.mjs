// Randare reel: node render.mjs <id> stills <f1,f2,...> [scale] [layers]  |  node render.mjs <id> final
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const [id, mode, framesArg, scaleArg, layersArg] = process.argv.slice(2);
const root = path.resolve('..');
const spec = JSON.parse(fs.readFileSync(path.join(root, 'specs', `${id}.json`), 'utf8'));
const prep = JSON.parse(fs.readFileSync(path.join(root, 'reels', id, 'prep.json'), 'utf8'));
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const pub = path.resolve('public', id);
fs.mkdirSync(pub, {recursive: true});
const base = path.join(pub, 'base.mp4');
try { fs.unlinkSync(base); } catch {}
fs.linkSync(path.join(root, 'reels', id, 'base.mp4'), base); // legătură fizică: bundler-ul nu urmează symlink-uri

// video = doar imaginea; overlays = doar grafica pe fundal transparent, fără voaluri decorative (mască pentru verificare)
// PNG-urile ies fără canal alfa, așa că grafica se randează pe negru și pe alb; alfa = 1 − (alb − negru)/255
const LAYERS = {video: {video: true, overlays: false},
  overlaysK: {video: false, overlays: true, bare: true, bg: '#000000'},
  overlaysW: {video: false, overlays: true, bare: true, bg: '#FFFFFF'},
  full: {video: true, overlays: true}};
const PREFIX = {video: 'v', overlaysK: 'ok', overlaysW: 'ow', full: 'f'};
const layerNames = (layersArg ?? 'full').split(',');
const inputProps = {spec, prep, layers: LAYERS.full};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: 'Reel', inputProps, browserExecutable});
const outDir = path.join(root, 'reels', id, mode === 'final' ? '' : 'stills');
fs.mkdirSync(outDir, {recursive: true});

if (mode === 'stills') {
  const scale = Number(scaleArg ?? 0.4);
  for (const ln of layerNames) {
    const props = {spec, prep, layers: LAYERS[ln]};
    for (const fr of framesArg.split(',').map(Number)) {
      const out = path.join(outDir, `${PREFIX[ln]}${String(fr).padStart(5, '0')}.png`);
      // în Remotion 4 componenta primește composition.props, deci variantele de straturi se pun acolo
      await renderStill({serveUrl, composition: {...composition, props}, frame: fr, output: out, inputProps: props, scale, browserExecutable,
        imageFormat: 'png'});
      console.log(out);
    }
  }
} else if (mode === 'final') {
  const out = path.join(outDir, 'video_muted.mp4');
  await renderMedia({serveUrl, composition, codec: 'h264', crf: 17, muted: true, concurrency: 4, outputLocation: out,
    inputProps, browserExecutable, onProgress: ({progress}) => {
      if (Math.round(progress * 100) % 10 === 0) process.stdout.write(`\r${Math.round(progress * 100)}%`);
    }});
  console.log('\n' + out);
}
// bundle-ul copiază tot public/ (~1 GB): îl ștergem după fiecare randare, altfel se umple discul
fs.rmSync(serveUrl, {recursive: true, force: true});

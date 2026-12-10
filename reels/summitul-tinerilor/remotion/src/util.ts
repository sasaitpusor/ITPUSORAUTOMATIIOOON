import {Easing, interpolate} from 'remotion';
import type {Cue, Prep, Word} from './types';
import {T} from './tokens';

export const norm = (w: string) => w.toLowerCase().replace(/^[-„"]+/, '').replace(/[.,!?;:"”…]+$/g, '');

// Rezolvă un reper în secunde de reel; aceeași logică există în audio.py (efecte sonore).
export const resolveCue = (c: Cue, prep: Prep): number => {
  let t = 0;
  if (c.t !== undefined) t = c.t < 0 ? prep.durationInFrames / prep.fps + c.t : c.t;
  else if (c.seg !== undefined) t = prep.segments[c.seg].start_frame / prep.fps;
  else if (c.word !== undefined) {
    const target = norm(c.word);
    const hits = prep.words.filter((w) => norm(w.w) === target);
    const hit = hits[(c.n ?? 1) - 1];
    if (!hit) throw new Error(`Reperul „${c.word}” (#${c.n ?? 1}) nu există în cuvinte`);
    t = hit.s;
  }
  return t + (c.offset ?? 0);
};

// Intrare „pop”: scală 0 → 1,07 → 1 și opacitate; ieșire tăiată scurt. f și start în cadre.
export const pop = (f: number, start: number, end = Infinity) => {
  const {pop: d, overshoot, exit} = T.motion;
  if (f < start || f >= end) return {scale: 0, opacity: 0};
  const inS = interpolate(f, [start, start + d * 0.6, start + d], [0.4, overshoot, 1], {
    extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  const inO = interpolate(f, [start, start + 3], [0, 1], {extrapolateRight: 'clamp'});
  if (!Number.isFinite(end)) return {scale: inS, opacity: inO};
  const outS = interpolate(f, [end - exit, end], [1, 0.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const outO = interpolate(f, [end - exit, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {scale: inS * outS, opacity: inO * outO};
};

let ctx: CanvasRenderingContext2D | null = null;
export const textWidth = (text: string, font: string) => {
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  ctx!.font = font;
  return ctx!.measureText(text).width;
};

export const sec = (f: number) => f / T.canvas.fps;
export const fr = (s: number) => Math.round(s * T.canvas.fps);

export const tokensOf = (words: Word[]) => {
  // „-vă”, „-l” etc. se lipesc de cuvântul anterior (grupuri cu cratimă, fără rupere)
  const out: Word[] = [];
  for (const w of words) {
    if (w.w.startsWith('-') && out.length) {
      const p = out[out.length - 1];
      out[out.length - 1] = {...p, w: p.w + w.w, e: w.e};
    } else out.push({...w});
  }
  return out;
};

import React from 'react';
import {interpolate} from 'remotion';
import {T} from '../tokens';
import type {Prep, Spec, Word} from '../types';
import {norm, tokensOf} from '../util';

type Tok = Word & {accent: boolean};
type Page = {lines: Tok[][]; start: number; end: number};

// cuvinte de legătură: nu rămân singure la final de rând sau de pagină
const FUNC = new Set(['de', 'în', 'cu', 'să', 'o', 'a', 'la', 'pe', 'și', 'că', 'mai', 'cea', 'cel', 'un', 'ale', 'al',
  'din', 'ce', 'nu', 'ne', 'se', 'mă', 'te', 'îi', 'le', 'care', 'pentru', 'prin', 'sau', 'dar', 'ori', 'foarte', 'cât',
  'eu', 'tu', 'noi', 'voi', 'ea', 'el', 'am', 'ai', 'au', 'e', 'este', 'sunt', 'unde', 'când', 'dacă', 'cum', 'își', 'îmi',
  'își', 'și', 'mi', 'ți', 'vă', 'ne', 'toată', 'tot', 'toți', 'toate', 'acest', 'această', 'aceste', 'acești',
  'fiecare', 'orice', 'cele', 'niciun', 'nicio', 'prima', 'primul', 'primele', 'primii']);
// cuvinte care nu încep un rând sau o pagină (se lipesc de cuvântul dinainte)
const CLING = new Set(['mele', 'mea', 'meu', 'mei', 'tale', 'tău', 'tăi', 'noastre', 'noastră', 'nostru', 'voastre',
  'voastră', 'vostru']);

const len = (ts: Tok[]) => ts.reduce((a, t, i) => a + t.w.length + (i ? 1 : 0), 0);

// Pagini de max 46 de caractere pe 2 rânduri, rupte la punctuație sau la pauze.
export const buildPages = (prep: Prep, spec: Spec): Page[] => {
  let toks = tokensOf(prep.words) as Tok[];
  for (const fx of spec.fixes ?? []) {
    // cel mai apropiat de „near” (nu primul găsit): contează când același cuvânt se repetă în 0,8 s
    let k = -1;
    toks.forEach((t, i) => {
      if (norm(t.w) === norm(fx.from) && Math.abs(t.s - fx.near) < 0.8 && (k < 0 || Math.abs(t.s - fx.near) < Math.abs(toks[k].s - fx.near))) k = i;
    });
    if (k < 0) throw new Error(`Corectura „${fx.from}” lângă ${fx.near}s nu a găsit cuvântul`);
    if (fx.to === '') toks = toks.filter((_, i) => i !== k);
    else toks[k] = {...toks[k], w: fx.to};
    // „s”: începutul verificat pe anvelopă, când Whisper a lipit cuvântul de cel dinainte
    if (fx.s !== undefined && fx.to !== '') toks[k] = {...toks[k], s: fx.s, e: Math.max(toks[k].e, fx.s + 0.04)};
    if (fx.e !== undefined && fx.to !== '') toks[k] = {...toks[k], e: fx.e};
    // „split”: cuvinte pe care Whisper le-a omis (verificate pe audio) devin tokeni separați,
    // cu timpii împărțiți după numărul de litere între s și e
    if (fx.split && fx.to !== '') {
      const t0 = toks[k];
      const ws = fx.to.split(' ');
      const total = ws.reduce((a, w) => a + w.length + 1, 0);
      let acc = 0;
      const parts = ws.map((w) => {
        const s = t0.s + ((t0.e - t0.s) * acc) / total;
        acc += w.length + 1;
        return {...t0, w, s, e: t0.s + ((t0.e - t0.s) * acc) / total};
      });
      toks = [...toks.slice(0, k), ...parts, ...toks.slice(k + 1)];
    }
  }
  const acc = new Set(spec.accents.map(norm));
  toks = toks.map((t) => ({...t, accent: acc.has(norm(t.w))}));
  const speechEnd = prep.speechFrames / prep.fps;
  toks = toks.filter((t) => t.s < speechEnd);

  const {maxChars} = T.caption;
  // „joinCuts”: tăieturi din mijlocul unei fraze (pauză scoasă), unde pagina poate continua
  const join = new Set((spec.joinCuts as number[] | undefined) ?? []);
  const segStarts = prep.segments.map((s, i) => ({t: s.start_frame / prep.fps, i})).filter((x) => x.i > 0 && !join.has(x.i)).map((x) => x.t);
  const crossesCut = (x: Tok, y: Tok) => segStarts.some((c) => x.s < c && y.s >= c);
  const forced = (x: Tok, y: Tok) => crossesCut(x, y) || y.s - x.e > 0.7;
  const n = toks.length;
  const glue = ((spec.glue as string[] | undefined) ?? []).map((g) => g.split(' ').map(norm));
  // „încetul cu încetul”, „pas cu pas”: nu rupem în interiorul expresiei X cu X
  const splitsIdiom = (ts: Tok[], k: number) => { // ruptură între ts[k-1] și ts[k]
    const w = (i: number) => (i >= 0 && i < ts.length ? norm(ts[i].w) : '');
    if ((w(k) === 'cu' && w(k - 1) !== '' && w(k - 1) === w(k + 1)) ||
      (w(k - 1) === 'cu' && w(k - 2) !== '' && w(k - 2) === w(k))) return true;
    // expresii din spec care rămân pe aceeași pagină/linie (ex. „graphic design”)
    return glue.some((g) => g.some((_, m) => m > 0 && m < g.length &&
      g.every((x, q) => w(k - m + q) === x)));
  };

  // Programare dinamică: pagini ≤ 46 caractere, rupte la punctuație/pauze, fără orfane și fără
  // cuvinte de legătură la final de pagină.
  const pageCost = (i: number, j: number) => { // tokenii i..j-1
    const g = toks.slice(i, j);
    const L = len(g);
    if (L > maxChars) return Infinity;
    for (let k = i; k + 1 < j; k++) if (forced(toks[k], toks[k + 1])) return Infinity;
    const last = g[g.length - 1];
    let c = 0;
    if (/[.?!…]$/.test(last.w)) c -= 30;
    else if (/[,;:]$/.test(last.w)) c -= 15;
    else c += 10;
    if (FUNC.has(norm(last.w))) c += 40;
    if (j < n && CLING.has(norm(toks[j].w))) c += 40;
    if (j < n && splitsIdiom(toks, j)) c += 60;
    if (j < n && toks[j].s - last.e > 0.25) c -= 15;
    if (j < n && forced(last, toks[j])) c -= 20;
    if (L < 14) c += 28;
    c += Math.abs(L - 34) * 0.4;
    const dur = last.e - g[0].s;
    if (dur > 3.2) c += (dur - 3.2) * 20;
    // o pagină care stă pe ecran sub o secundă nu apucă să fie citită
    const shown = (j < n ? Math.min(toks[j].s, last.e + 0.45) : last.e + 0.45) - g[0].s;
    if (shown < 1.0) c += (1.0 - shown) * 80;
    return c;
  };
  const best = new Array(n + 1).fill(Infinity);
  const prev = new Array(n + 1).fill(-1);
  best[0] = 0;
  for (let j = 1; j <= n; j++) {
    for (let i = Math.max(0, j - 14); i < j; i++) {
      if (best[i] === Infinity) continue;
      const c = best[i] + pageCost(i, j);
      if (c < best[j]) {
        best[j] = c;
        prev[j] = i;
      }
    }
  }
  const groups: Tok[][] = [];
  for (let j = n; j > 0; j = prev[j]) groups.unshift(toks.slice(prev[j], j));

  const pages: Page[] = groups.map((g) => {
    let lines: Tok[][] = [g];
    if (len(g) > 22 && g.length > 1) {
      let bestK = 1;
      let bestCost = Infinity;
      for (let k = 1; k < g.length; k++) {
        const a = g.slice(0, k);
        const b = g.slice(k);
        const endA = a[a.length - 1].w;
        const cost = Math.abs(len(a) - len(b)) - (/[,.;:?!]$/.test(endA) ? 10 : 0) +
          (FUNC.has(norm(endA)) ? 12 : 0) + (CLING.has(norm(b[0].w)) ? 12 : 0) + (splitsIdiom(g, k) ? 30 : 0) + (len(a) > 26 || len(b) > 26 ? 100 : 0);
        if (cost < bestCost) {
          bestCost = cost;
          bestK = k;
        }
      }
      lines = [g.slice(0, bestK), g.slice(bestK)];
    }
    return {lines, start: g[0].s - 0.08, end: g[g.length - 1].e + 0.45};
  });
  for (let i = 0; i + 1 < pages.length; i++) {
    const nextStart = pages[i + 1].start;
    if (nextStart - pages[i].end < 0.6) pages[i].end = nextStart;
    pages[i].end = Math.min(pages[i].end, nextStart);
  }
  if (pages.length) pages[pages.length - 1].end = Math.min(pages[pages.length - 1].end, speechEnd);
  return pages;
};

export const Captions: React.FC<{pages: Page[]; t: number; hidden?: [number, number][]}> = ({pages, t, hidden = []}) => {
  if (hidden.some(([a, b]) => t >= a && t < b)) return null;
  const page = pages.find((p) => t >= p.start && t < p.end);
  if (!page) return null;
  const c = T.caption;
  const o = interpolate(t - page.start, [0, 0.1], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: c.left, top: c.top, width: c.width, display: 'flex',
      flexDirection: 'column', alignItems: 'center', gap: 4, opacity: o}}>
      {page.lines.map((line, i) => (
        <div key={i} style={{fontFamily: c.font, fontWeight: c.weight, fontSize: c.size, lineHeight: c.lineHeight,
          color: T.color.white, textAlign: 'center', whiteSpace: 'nowrap',
          WebkitTextStroke: `10px ${c.stroke}`, paintOrder: 'stroke fill',
          textShadow: '0 4px 18px rgba(0,0,0,0.35)'}}>
          {line.map((tk, k) => {
            const spoken = t >= tk.s;
            const accentOn = tk.accent && spoken;
            return (
              <React.Fragment key={k}>
                {k > 0 ? ' ' : ''}
                <span style={{
                  whiteSpace: 'nowrap', opacity: spoken ? 1 : c.dim,
                  ...(accentOn ? {background: c.accentBg, color: c.accentFg, padding: '0 12px', borderRadius: 6,
                    WebkitTextStroke: '0px transparent', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'} : {}),
                }}>{tk.w}</span>
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// „Drumuri de zi cu zi” · Episodul 01 „Același paragraf, de trei ori”: INTERNAL DRAFT, not for publishing.
// Shots follow Anexa A of video/synaptica-anim/docs/Directie_serie_animata.md, re-timed to the real voice take.
// src/anim/pilot01_timing.json (written by the voice build script) holds the cues and the per-line word timings,
// all in OUTPUT SECONDS. Deviations from the table (listed in the delivery note):
//  - sting: plain navy card instead of the clinic footage, as the doc asks until Rebeca's consent for an AI-voiced
//    series is confirmed (the fixed sting take also runs ~4.1 s, over the 3.2 s footage limit);
//  - no SFX yet; the EU AI pictogram is a provisional stand-in; the URL on the end card waits for the launch gate.
// Interaction layer (research report „Serii animate și engagement pentru clinici”, approved 20 Dec 2026): a silent
// dedication card after L12 (the sharing gesture without an ask) and the Episode 02 shoes hidden on the right-hand tip
// of the model, seen only in the wide pillar shot (next-day Story quiz). Nothing asks for likes, comments or shares.
// Hook A (client's choice, 20 Dec 2026, hook bank §3): the card states the cause, „N-am răspuns la notificare. / Ne-a
// distras oricum.” (Stothart et al. 2015, cited in the caption), the bell sits on the page with a dark-gold circle,
// and the voice line L1 is subtitled from 0 s because the card no longer repeats it (written exception to Anexa D.1).
// Assets: public/anim_test/ (M1, book, lid) and public/anim_pilot/ (cut-outs), both gitignored.
import React from 'react';
import { AbsoluteFill, Easing, Img, staticFile } from 'remotion';
import { B, H, W } from '../brand';
import { GoldBar, Subtitles, Word, display, label, lin, mix, p, useFonts, useT } from '../lib';
import TIMING from './pilot01_timing.json';

const sine = Easing.inOut(Easing.sin);
const DARK = B.c.goldDark, CHAR = B.c.charcoal;

// ─── timing (from the voice build) ───────────────────────────────────────────
type W3 = [string, number, number];
const LINES = TIMING.lines as unknown as Record<string, [number, number]>;
const WORDS = Object.fromEntries(TIMING.words.map((x) => [x.line, x.w as unknown as W3[]])) as Record<string, W3[]>;
const ALT = TIMING.alt as unknown as W3[];                 // „Nu e lipsă de voință.” (categorical variant), placed at L11
const st = (id: string) => LINES[id][0];
const en = (id: string) => LINES[id][1];
const wd = (id: string, word: string, list: W3[] = WORDS[id]) => {
  const x = list.find(([t]) => t.replace(/[.,:]/g, '') === word);
  if (!x) throw new Error(`no word ${word} in ${id}`);
  return x[1];
};
const { W1, W2, CARD, END } = TIMING.cues;
export const PILOT_END = END;

const X2 = st('L2') - 0.27;                                // book: crossfade to the tight crop (shot 2)
const LID_UP = W1 + 1.2, M_IN = W1 + 1.2;                  // v4: the lid lifts off the model (they cross, never empty cream)
const C4 = st('L3'), C5 = st('L4'), C6 = st('L5'), C7 = st('L6'), C8 = st('L7'), C9 = st('L8'), C10 = st('L9');
const C11 = wd('L9', 'merge'), C12 = st('L10'), Q = en('L10') + 0.05, C14 = st('L12'), C15 = st('L13'), C16 = st('L14');
const LID_DOWN = C16 + 1.0;                                // v4: the lid slides back over the model
const DED = en('L12');                                     // dedication card: the quote fades under „tuturor.”, then a silent beat
const CHIP1 = wd('L4', 'Mărgeaua'), PUSH5 = wd('L4', 'un'), SIDE_AT = wd('L5', 'intersecții');
const CIRC = [wd('L6', 'mesaj'), wd('L6', 'notificare'), wd('L6', 'gând')];
const CHIP2 = wd('L10', 'bătut'), LIFT = wd('L13', 'același') - 0.1;

// ─── geometry (image space = the 1080×1920 plate before the camera) ─────────────
type Pt = [number, number];
const MAIN: Pt[] = [[362.5, 1115], [372.5, 1140], [387.5, 1167.5], [410, 1192.5], [435, 1220], [465, 1242.5], [495, 1261],
  [517.5, 1290], [532.5, 1325], [547.5, 1360], [565, 1390], [580, 1412.5]];
const JUNCTION_AT = 6;                                     // index of the crossroads in MAIN
const UR: Pt[] = [[495, 1261], [512.5, 1259], [540, 1240], [565, 1220], [585, 1202.5], [600, 1185]];   // envelope (habit) branch
const SIDES: Pt[][] = [
  UR,
  [[495, 1261], [520, 1277.5], [560, 1282.5], [610, 1290], [645, 1297.5], [690, 1307.5]],                // bell
  [[495, 1261], [485, 1277.5], [465, 1295], [445, 1325], [430, 1355], [405, 1370]],                        // calendar leaf
  [[495, 1261], [478, 1266], [455, 1272], [430, 1279], [410, 1285], [398, 1288]],                          // the tissue place (teaser)
];
const UR_STOP = 0.72;                                      // the bead stops beside the envelope, not on it
// shot 8 („La fiecare, Mărgeaua pleacă o clipă pe alt drum.”): one short detour toward each object in the order the voice
// named them (envelope, bell, calendar leaf), each stopping beside its object, so the picture says „la fiecare” too
const DETOUR_STOP = [0.6, 0.73, 0.42];

/** Catmull-Rom through the points, sampled densely, with cumulative arc length. */
const sample = (pts: Pt[], n = 24) => {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const u = k / n, u2 = u * u, u3 = u2 * u;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  const len = [0];
  for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { pts: out, len, total: len[len.length - 1] };
};
type Curve = ReturnType<typeof sample>;
const at = (c: Curve, k: number): Pt => {
  const L = Math.max(0, Math.min(1, k)) * c.total;
  let i = 1;
  while (i < c.len.length - 1 && c.len[i] < L) i++;
  const a = c.len[i - 1], b = c.len[i], u = b > a ? (L - a) / (b - a) : 0;
  return [mix(c.pts[i - 1][0], c.pts[i][0], u), mix(c.pts[i - 1][1], c.pts[i][1], u)];
};
const d = (c: Curve) => c.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
const mainC = sample(MAIN), urC = sample(UR), sideC = SIDES.map((s) => sample(s));
const toJunction = sample(MAIN.slice(0, JUNCTION_AT + 1));

// props (cut-outs, image px), placed on the clearings at the ends of three side roads
const PROPS = [
  { src: 'anim_pilot/envelope.png', x: 612, y: 1170, w: 90, h: 75 },
  { src: 'anim_pilot/bell.png', x: 696, y: 1296, w: 75, h: 85 },
  { src: 'anim_pilot/calendar.png', x: 400, y: 1366, w: 80, h: 82 },
];
const TISSUE: Pt = [348, 1286];                             // the tissue-covered place on the left (teaser)
// hidden detail: the Episode 02 shoes, small, on the white tip of the right-hand peninsula (on screen only in the
// whole-plate pillar shot); they leave during the cut to the teaser, where the same shoes are revealed under the tissue
const SHOES = { w: 44, h: 52 };                            // one size for both placements (the same pair)
const HIDDEN_SHOES = { x: 954, y: 903, ...SHOES };
const TEASER_SHOES = { x: TISSUE[0] + 0.25, y: TISSUE[1] + 4, ...SHOES };
/** The shoes cut-out with its soft contact shadow, centred on (x, y) in plate px. */
const Shoes: React.FC<{ x: number; y: number; w: number; h: number; o: number }> = ({ x, y, w, h, o }) => (
  <>
    <div style={{ position: 'absolute', left: x - w * 0.48, top: y + h * 0.17, width: w * 1.07, height: h * 0.37, borderRadius: '50%',
      background: 'radial-gradient(closest-side, rgba(59,54,49,0.30), rgba(59,54,49,0))', opacity: o }} />
    <Img src={staticFile('anim_pilot/shoes.png')} style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o }} />
  </>
);

// ─── camera: anchor A (image) lands on screen point C at scale s ─────────────────
type Cam = { ax: number; ay: number; cx: number; cy: number; s: number };
const camMix = (a: Cam, b: Cam, k: number): Cam => ({ ax: mix(a.ax, b.ax, k), ay: mix(a.ay, b.ay, k), cx: mix(a.cx, b.cx, k), cy: mix(a.cy, b.cy, k), s: mix(a.s, b.s, k) });
/** At s ≥ 1 the translate is clamped so the plate covers the frame; `shrink` (full-plate shots only: the table is
 *  graded to flat #FAF7F1 and the edges are feathered) lets it float on the cream background. */
const camXf = (c: Cam, shrink = false) => {
  const s = shrink ? c.s : Math.max(1, c.s);
  if (shrink) return { s, tx: c.cx - c.ax * s, ty: c.cy - c.ay * s };
  return { s, tx: Math.min(0, Math.max(W - W * s, c.cx - c.ax * s)), ty: Math.min(0, Math.max(H - H * s, c.cy - c.ay * s)) };
};
const camStyle = (c: Cam, shrink = false): React.CSSProperties => {
  const { s, tx, ty } = camXf(c, shrink);
  return { position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})` };
};
const toScreen = (c: Cam, [x, y]: Pt, shrink = false): Pt => { const { s, tx, ty } = camXf(c, shrink); return [tx + x * s, ty + y * s]; };
const FEATHER: React.CSSProperties = {
  maskImage: 'linear-gradient(to right, transparent, #000 70px, #000 calc(100% - 70px), transparent), linear-gradient(to bottom, transparent, #000 70px, #000 calc(100% - 70px), transparent)',
  maskComposite: 'intersect', WebkitMaskComposite: 'source-in',
} as React.CSSProperties;
const FULL: Cam = { ax: 540, ay: 960, cx: 540, cy: 960, s: 1 };
const FULLP: Cam = { ax: 540, ay: 990, cx: 540, cy: 1020, s: 0.84 };  // whole plate, clear of the quote card (v4: 40 px lower) and the subtitles

// one framing per shot (crops stay ≤ ~2.2× of the 2K master); pushes ≤ 1.04, one punch-in
const cam4 = (t: number): Cam => ({ ax: 471, ay: 1263, cx: 540, cy: 990, s: 1.45 * (1 + 0.04 * p(t, M_IN, C5, sine)) });
const cam5 = (t: number): Cam => ({ ax: 430, ay: 1190, cx: 540, cy: 990, s: 2.1 * (1 + 0.02 * p(t, PUSH5, en('L4'), sine)) });
const CAM6: Cam = { ax: 535, ay: 1280, cx: 540, cy: 1000, s: 1.75 };
const cam6 = (t: number): Cam => {                          // 1.4 s pan to the crossroads, then a slow pull-back 1.04→1.00
  const c = camMix(cam5(C6), { ...CAM6, s: CAM6.s * 1.04 }, p(t, C6, C6 + 1.4, sine));
  return { ...c, s: c.s * mix(1, 1 / 1.04, p(t, C6 + 1.4, C7, sine)) };
};
const cam7 = (t: number): Cam => ({ ax: 548, ay: 1278, cx: 540, cy: 1000, s: 1.85 * (1 + 0.03 * p(t, C7, C8, sine)) });
const cam8 = (t: number): Cam => ({ ax: 555 - 5 * p(t, C8, C9, sine), ay: 1226, cx: 540, cy: 1000, s: 2.2 });
const camBook = (t: number): Cam => ({ ax: 734, ay: 930, cx: 540, cy: 860, s: 1.6 * (1 + 0.03 * p(t, C9, C10 + 0.3, sine)) });
const cam10 = (): Cam => ({ ax: 562, ay: 1236, cx: 540, cy: 1040, s: 1.7 });
const cam11 = (t: number): Cam => ({ ax: 553 - 5.5 * p(t, C11, C12, sine), ay: 1222, cx: 540, cy: 1000, s: 2.2 });   // 12 px drift
const cam12 = (t: number): Cam => ({ ax: 548, ay: 1232, cx: 540, cy: 1010, s: 1.8 * (1 + 0.03 * p(t, C12, Q, sine)) });
const cam13 = (t: number, punchAt: number): Cam => {
  const c = camMix(cam12(Q), FULLP, p(t, Q, Q + 1.0, sine));
  return { ...c, s: c.s * (1 + 0.04 * p(t, punchAt, punchAt + 0.3)) };   // the one punch-in, on „voință”
};
// cam14 spans the silent dedication beat: a constant-speed push (≤ 1.04) plus a slow drift toward the tissue place, so
// the frame never settles into a freeze before the teaser
const cam14 = (t: number): Cam => ({ ax: 548 - 12 * lin(t, DED, C15 + 0.3), ay: 1292, cx: 540, cy: 1080, s: 1.95 * (1 + 0.035 * lin(t, C14, C15 + 0.3)) });
const cam15 = (t: number): Cam => ({ ax: TISSUE[0] + 2, ay: TISSUE[1] + 2, cx: 540, cy: 1130, s: 2.1 * (1 + 0.02 * p(t, C15, C16, sine)) });
const cam16 = (t: number): Cam => ({ ...FULLP, s: FULLP.s * mix(1, 0.96, p(t, C16, C16 + 1.3, sine)) });   // the hinge

type Layer = { cam: Cam; o: number; shrink?: boolean; par?: number };
const modelLayers = (t: number, punchAt: number): Layer[] => {
  if (t < C5) return [{ cam: cam4(t), o: 1 }];
  if (t < C6) return [{ cam: camMix(cam4(C5), cam5(t), p(t, C5, C5 + 0.8, sine)), o: 1 }];
  if (t < C7) return [{ cam: cam6(t), o: 1 }];
  if (t < C8) return [{ cam: cam7(t), o: 1 }];
  if (t < C10) return [{ cam: cam8(t), o: 1, par: 2.5 * p(t, C8, C9, sine) }];   // props drift 1.5× the plate (parallax)
  if (t < C11) return [{ cam: cam10(), o: 1 }];
  if (t < C12) return [{ cam: cam11(t), o: 1 }];
  if (t < Q) return [{ cam: cam12(t), o: 1 }];
  if (t < C14) return [{ cam: cam13(t, punchAt), o: 1, shrink: true }];
  if (t < C15) return [{ cam: cam14(t), o: 1 }];
  if (t < C16) return [{ cam: camMix(cam14(C15), cam15(t), p(t, C15, C15 + 0.8, sine)), o: 1 }];
  return [{ cam: cam16(t), o: 1, shrink: true }];
};

// ─── the bead and its trail ──────────────────────────────────────────────────
// shot 10–11: four passes on the envelope branch (0.8–0.9 s each, ~0.2 s pause), leaving a dotted trail
const TRIPS: Array<[number, number, boolean]> = [
  [C10 + 0.25, C10 + 1.15, true], [C10 + 1.35, C11 - 0.03, false],
  [C11 + 0.07, C11 + 0.87, true], [C11 + 1.07, C12 - 0.1, false],
];
const beadAt = (t: number): Pt => {
  if (t < C8) return at(toJunction, p(t, C5 + 0.08, C5 + 1.68, sine));          // slides to the crossroads in 1.6 s
  if (t < C10) {                                                                   // shot 8: three short detours, no trail
    for (let j = 2; j >= 0; j--) {
      const a = C8 + 0.15 + j * 1.17;
      if (t >= a) return at(sideC[j], DETOUR_STOP[j] * (p(t, a, a + 0.5, sine) - p(t, a + 0.58, a + 1.03, sine)));
    }
    return at(urC, 0);
  }
  let k = 0;
  for (const [a, b, up] of TRIPS) if (t >= a) { const q = p(t, a, b, sine); k = up ? q : 1 - q; }
  return at(urC, UR_STOP * k);
};
const trailReached = (t: number) => {
  let r = 0;
  for (const [a, b, up] of TRIPS) if (up && t >= a) r = Math.max(r, p(t, a, b, sine));
  return r * UR_STOP;
};
const DOTS = Math.round((urC.total * UR_STOP) / 7);
const circleOn = (t: number, j: number) => {
  const end = j < CIRC.length - 1 ? CIRC[j + 1] : en('L6') + 0.1;
  return { draw: p(t, CIRC[j], CIRC[j] + 0.4), o: Math.min(p(t, CIRC[j], CIRC[j] + 0.2), 1 - p(t, end, end + 0.2)) };
};

// ─── layout pieces ───────────────────────────────────────────────────────────
/** PROVISIONAL stand-in for the EU AI-content pictogram (the official icon replaces it before any publishing). */
const AiIcon: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = B.c.cream }) => (
  <div style={{ width: size, height: size, borderRadius: 10, border: `2.5px solid ${color}`, boxSizing: 'border-box', display: 'flex',
    alignItems: 'center', justifyContent: 'center', fontFamily: B.f.sans, fontWeight: 600, fontSize: size * 0.42, color, flex: 'none' }}>AI</div>
);

// Hook card, fully visible from frame 0. Hand-off without a dip in the AI label: the title fades first (3.2–3.45),
// the HUD comes in over the card once the title has gone (v4: 3.42–3.75), and only then do the card and its AI row leave (3.6–3.9).
export const HOOK = ['N-am răspuns', 'la notificare.', 'Ne-a distras oricum.'];
const HOOK_SIZE = 68;
const HookCard: React.FC<{ t: number }> = ({ t }) => {
  const o = 1 - p(t, 3.6, 3.9), title = 1 - p(t, 3.2, 3.45);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: B.y.top, width: B.x.right - B.x.left, height: 428, boxSizing: 'border-box',
      background: B.c.navy, borderRadius: B.r.card, padding: '40px 44px', opacity: o }}>
      <GoldBar />
      <div style={{ ...display(HOOK_SIZE), marginTop: 22, opacity: title, whiteSpace: 'nowrap' }}>{HOOK[0]}<br />{HOOK[1]}<br />{HOOK[2]}</div>
      <div style={{ position: 'absolute', left: 44, bottom: 40, display: 'flex', alignItems: 'center', gap: 18 }}>
        <AiIcon />
        <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 32, color: B.c.cream }}>Imagini și voce generate cu AI</span>
      </div>
    </div>
  );
};

const Hud: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.min(p(t, 3.42, 3.75), 1 - p(t, W2 + 0.3, W2 + 0.45));   // leaves only once the second wipe has covered the lid
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: B.y.top, background: B.c.navy, borderRadius: B.r.card, padding: '20px 30px 22px',
      opacity: k, transform: `translateY(${(1 - p(t, 3.42, 3.75)) * 16}px)` }}>
      <GoldBar />
      <div style={{ ...label, fontSize: 22, color: B.c.cream, marginTop: 14, whiteSpace: 'nowrap' }}>Drumuri de zi cu zi · Episodul 01</div>
      <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 26, color: B.c.cream, marginTop: 8, whiteSpace: 'nowrap' }}>
        Imagini și voce generate cu AI · reprezentare ilustrativă</div>
    </div>
  );
};

const QuoteCard: React.FC<{ t: number; text: string }> = ({ t, text }) => {
  const i = p(t, Q, Q + 0.35), o = p(t, DED - 0.3, DED);
  if (i <= 0 || o >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: 352, background: B.c.navy, borderRadius: B.r.card, padding: '26px 40px 34px',
      opacity: Math.min(i, 1 - o), transform: `translateY(${(1 - i) * 24}px)` }}>
      <GoldBar />
      <div style={{ ...display(64), fontWeight: 600, fontVariationSettings: B.f.text, marginTop: 18, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
};

/** Dedication, no voice: names who the episode is for without asking anyone to send it. Same slot as the quote and
 *  teaser cards, Fraunces regular (the pillar stays the only semibold line). */
export const DEDICATION = ['Pentru cine a citit și el', 'de trei ori același paragraf.'];
const DedicationCard: React.FC<{ t: number }> = ({ t }) => {
  const i = p(t, DED, DED + 0.35), o = p(t, C15 - 0.3, C15);
  if (i <= 0 || o >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: 352, background: B.c.navy, borderRadius: B.r.card, padding: '26px 40px 34px',
      opacity: Math.min(i, 1 - o), transform: `translateY(${(1 - i) * 24}px)` }}>
      <GoldBar />
      <div style={{ ...display(54), fontVariationSettings: B.f.text, lineHeight: 1.18, marginTop: 18, whiteSpace: 'nowrap' }}>
        {DEDICATION[0]}<br />{DEDICATION[1]}</div>
    </div>
  );
};

/** Teaser: navy card under the HUD with the SeriesTrack (10 dots, 01 fills, the line to 02 draws in 800 ms). */
const TeaserCard: React.FC<{ t: number }> = ({ t }) => {
  const i = p(t, C15, C15 + 0.35), o = p(t, C16 - 0.3, C16);
  if (i <= 0 || o >= 1) return null;
  const fill = p(t, C15 + 0.3, C15 + 0.6), line = p(t, C15 + 0.6, C15 + 1.4);
  const gap = 776 / 9, X = (n: number) => 12 + n * gap;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: 352, width: B.x.right - B.x.left - 72, boxSizing: 'border-box', background: B.c.navy,
      borderRadius: B.r.card, padding: '28px 40px 32px', opacity: Math.min(i, 1 - o), transform: `translateY(${(1 - i) * 16}px)` }}>
      <GoldBar />
      <div style={{ ...label, fontSize: 24, color: B.c.cream, marginTop: 16 }}>Episodul următor · 02</div>
      <div style={{ ...display(64), marginTop: 10 }}>Același drum</div>
      <svg width={800} height={28} style={{ display: 'block', marginTop: 26, overflow: 'visible' }}>
        <path d={`M${X(0)} 14 H${X(9)}`} stroke={B.c.cream} strokeOpacity={0.22} strokeWidth={2} />
        <path d={`M${X(0)} 14 H${X(1)}`} stroke={B.c.gold} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - line} />
        {Array.from({ length: 10 }, (_, n) => (
          <circle key={n} cx={X(n)} cy={14} r={9} fill={n === 0 ? B.c.gold : B.c.navy} fillOpacity={n === 0 ? fill : 1}
            stroke={n === 0 || (n === 1 && line >= 1) ? B.c.gold : B.c.cream} strokeOpacity={n <= 1 ? 1 : 0.5} strokeWidth={2.5} />
        ))}
      </svg>
    </div>
  );
};

/** Navy chip with the gold bar, centred above a screen point (kept inside the safe area). */
const Chip: React.FC<{ x: number; y: number; k: number; slide: number; text: string }> = ({ x, y, k, slide, text }) => (
  <div style={{ position: 'absolute', left: Math.max(B.x.left + 190, Math.min(B.x.safeRight - 190, x)), top: y, background: B.c.navy,
    borderRadius: B.r.card, padding: '12px 18px 14px', opacity: k, transform: `translate(-50%, -100%) translateY(${(1 - slide) * 16}px)`, whiteSpace: 'nowrap' }}>
    <GoldBar />
    <div style={{ ...label, fontSize: 26, color: B.c.cream, marginTop: 10 }}>{text}</div>
  </div>
);

/** New scene revealed bottom → top under a straight cream edge carrying a 4 px dark-gold line (400 ms, ease-out). */
const CreamWipe: React.FC<{ t: number; s: number; children: React.ReactNode }> = ({ t, s, children }) => {
  if (t < s) return null;
  const k = p(t, s, s + 0.4), top = (1 - k) * H;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${top}px 0 0 0)`, background: B.c.cream }}>{children}</AbsoluteFill>
      {k < 1 && <div style={{ position: 'absolute', left: 0, width: W, top: top - 2, height: 4, background: DARK }} />}
    </AbsoluteFill>
  );
};

// ─── shots ───────────────────────────────────────────────────────────────────
const underD = (i: number, y: number) => `M${616 + i * 5} ${y} Q 735 ${y + 3} ${850 - i * 12} ${y - 1}`;
const underAt = (i: number, y: number, u: number): Pt => {
  const a: Pt = [616 + i * 5, y], b: Pt = [735, y + 3], c: Pt = [850 - i * 12, y - 1], v = 1 - u;
  return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
};
const UNDER_Y = [983, 990, 997];
// hook: the bell cut-out from shot 7 sits on the right-hand page, below the paragraph and clear of the tissue; it sways
// once (the notification nobody answered), a dark-gold circle draws round it at 0.3 s, then the rereading underlines run
const BOOK_BELL = { x: 700, y: 1112, w: 80, h: 90 };
/** The bell on the book page (plate space), with its contact shadow; the same book in the hook and in the reread shot. */
const BookBell: React.FC<{ sway?: number }> = ({ sway = 0 }) => {
  const bb = BOOK_BELL;
  return (
    <>
      <div style={{ position: 'absolute', left: bb.x - bb.w * 0.5 + 3, top: bb.y + bb.h * 0.22, width: bb.w, height: bb.h * 0.36, borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(59,54,49,0.30), rgba(59,54,49,0))' }} />
      <Img src={staticFile('anim_pilot/bell.png')} style={{ position: 'absolute', left: bb.x - bb.w / 2, top: bb.y - bb.h / 2, width: bb.w, height: bb.h,
        transformOrigin: '50% 8%', transform: `rotate(${sway}deg)` }} />
    </>
  );
};

const Bead: React.FC<{ at: Pt; size: number; o?: number }> = ({ at: [x, y], size, o = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: x - size * 0.42 + size * 0.09, top: y - size * 0.12 + size * 0.14, width: size * 0.9, height: size * 0.5,
      borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(59,54,49,0.38), rgba(59,54,49,0))', opacity: o }} />
    <Img src={staticFile('anim_pilot/bead.png')} style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 - size * 0.05, width: size, height: size, opacity: o }} />
  </>
);

/** Shots 1–2: the book (wide, then the tighter crop), three underlines, the tissue sheet slides over the paragraph. */
const BookShot: React.FC<{ t: number }> = ({ t }) => {
  const wide: Cam = { ...FULL, s: 1 + 0.02 * p(t, 0, X2, sine) };
  const tight: Cam = { ax: 734, ay: 930, cx: 540, cy: 860, s: 1.6 * (1.02 + 0.02 * p(t, X2, W1 + 0.45, sine)) / 1.02 };
  const x = p(t, X2, X2 + 0.3);
  const under = (i: number) => p(t, 0.4 + i * 0.5, 0.7 + i * 0.5);
  const dim = mix(1, 0.3, p(t, X2 + 0.15, X2 + 0.55));
  const sheet = p(t, X2 + 0.25, X2 + 0.7);
  const sway = 3 * Math.sin(p(t, 0.05, 0.65) * Math.PI * 2) * (1 - p(t, 0.05, 0.65));
  const ring = p(t, 0.3, 0.7, sine), ringO = 1 - p(t, X2, X2 + 0.4);
  const bb = BOOK_BELL, rr = Math.hypot(bb.w, bb.h) / 2 + 8;
  const Plate: React.FC<{ c: Cam }> = ({ c }) => (
    <div style={camStyle(c)}>
      <Img src={staticFile('anim_test/book.jpg')} style={{ width: W, height: H }} />
      <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, opacity: dim }}>
        {UNDER_Y.map((y, i) => under(i) > 0 && (
          <path key={i} d={underD(i, y)} fill="none" stroke={DARK} strokeWidth={4 / c.s} strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - under(i)} />
        ))}
      </svg>
      {/* T1: the tissue cut-out at 85 %, sliding 20 px to the right over the paragraph (450 ms). No backdrop-filter. */}
      <BookBell sway={sway} />
      {ring > 0 && ringO > 0 && (
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ringO }}>
          <circle cx={bb.x} cy={bb.y} r={rr} fill="none" stroke={DARK} strokeWidth={4 / c.s} pathLength={1} strokeDasharray="1"
            strokeDashoffset={1 - ring} transform={`rotate(-90 ${bb.x} ${bb.y})`} />
        </svg>
      )}
      {sheet > 0 && <Img src={staticFile('anim_pilot/tissue.png')} style={{ position: 'absolute', left: 576 - (1 - sheet) * 20 / 1.6, top: 807,
        width: 345, height: 236, opacity: 0.85 * sheet }} />}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <Plate c={wide} />
      {x > 0 && <AbsoluteFill style={{ opacity: x }}><Plate c={tight} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};

/** Shot 9: back on the book, no tissue. The underlines erase (300 ms) and the first one redraws in 1.2 s, the bead on its tip. */
const BookRedo: React.FC<{ t: number }> = ({ t }) => {
  const c = camBook(t), px = 1 / c.s;
  const erase = p(t, C9 + 0.35, C9 + 0.65), redo = p(t, C9 + 0.75, C9 + 1.95, sine);
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c)}>
        <Img src={staticFile('anim_test/book.jpg')} style={{ width: W, height: H }} />
        <BookBell />
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
          {erase < 1 && UNDER_Y.map((y, i) => (
            <path key={i} d={underD(i, y)} fill="none" stroke={DARK} strokeWidth={4 * px} strokeLinecap="round"
              pathLength={1} strokeDasharray="1" strokeDashoffset={erase} />
          ))}
          {redo > 0 && <path d={underD(0, UNDER_Y[0])} fill="none" stroke={DARK} strokeWidth={4 * px} strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - redo} />}
        </svg>
        <Bead at={underAt(0, UNDER_Y[0] - 12, redo)} size={40 * px} />
      </div>
    </AbsoluteFill>
  );
};

/** Shots 3 and 16: the lid of the box, title set in code on the blank panel. Lid and model never overlap (dip through cream). */
const LidShot: React.FC<{ t: number; closing?: boolean }> = ({ t, closing }) => {
  const k = closing ? p(t, LID_DOWN, LID_DOWN + 0.4) : 1 - p(t, LID_UP, LID_UP + 0.4);
  if (k <= 0) return null;
  const s = closing ? 1 : 1 + 0.02 * p(t, W1, W1 + 1.6, sine);
  const title = closing ? 1 : p(t, W1 + 0.35, W1 + 0.7);
  return (
    <AbsoluteFill style={{ opacity: k, transform: `translateY(${-(1 - k) * 24}px)` }}>
      <div style={camStyle({ ...FULL, s })}>
        <Img src={staticFile('anim_test/lid.jpg')} style={{ width: W, height: H }} />
        <div style={{ position: 'absolute', left: 322, width: 435, top: 820, height: 279, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ ...display(60, B.c.gold), letterSpacing: 0, textAlign: 'center', opacity: title, transform: `translateY(${(1 - title) * 16}px)` }}>Drumuri<br />de zi cu zi</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** The master plate with everything drawn on it, seen through one camera. */
const ModelView: React.FC<{ t: number; L: Layer; chips: boolean }> = ({ t, L, chips }) => {
  const c = L.cam, sh = !!L.shrink, sEff = camXf(c, sh).s, px = 1 / sEff;
  const gold = p(t, C4, C4 + 0.9);
  const side = p(t, SIDE_AT, SIDE_AT + 0.7);
  const bead = beadAt(t), beadK = p(t, C5, C5 + 0.2), bs = Math.max(sh ? 26 : 44, 23 * sEff) * px;   // v4: ≥ 26 px in the whole-plate shots
  const reached = trailReached(t), passes = TRIPS.filter(([, b]) => t >= b).length;
  const merge = p(t, C12 + 0.2, C12 + 0.5), lineW = mix(4, 10, p(t, C12 + 0.2, C12 + 1.6)) * px;
  const dotO = Math.min(1, 0.45 + 0.18 * passes) * (1 - merge);
  const circ = CIRC.map((_, j) => circleOn(t, j));
  const par = L.par ?? 0;
  const lift = p(t, LIFT, LIFT + 0.45), tissueIn = p(t, C15, C15 + 0.3);
  const chip1 = Math.min(p(t, CHIP1, CHIP1 + 0.35), 1 - p(t, CHIP1 + 1.8, CHIP1 + 2.1));
  const chip2 = Math.min(p(t, CHIP2, CHIP2 + 0.35), 1 - p(t, Q, Q + 0.3));
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c, sh)}>
        <Img src={staticFile('anim_test/M1.jpg')} style={{ width: W, height: H, ...FEATHER }} />
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {side > 0 && sideC.map((sc, i) => (
            <path key={i} d={d(sc)} fill="none" stroke={CHAR} strokeWidth={4 * px} strokeLinecap="round" strokeLinejoin="round"
              pathLength={1} strokeDasharray="1" strokeDashoffset={1 - side} opacity={0.9} />
          ))}
          {gold > 0 && <path d={d(mainC)} fill="none" stroke={DARK} strokeWidth={8 * px} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - gold} />}
          {dotO > 0 && Array.from({ length: DOTS }, (_, i) => {
            const u = ((i + 0.5) / DOTS) * UR_STOP;
            if (u > reached) return null;
            const [x, y] = at(urC, u);
            return <circle key={i} cx={x} cy={y} r={3 * px} fill={CHAR} opacity={dotO} />;
          })}
          {merge > 0 && <path d={d(urC)} fill="none" stroke={CHAR} strokeWidth={lineW} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray={`${UR_STOP} 2`} opacity={merge} />}
          {t >= C7 && circ.map(({ draw, o }, j) => draw > 0 && o > 0 && (
            <circle key={j} cx={PROPS[j].x + par} cy={PROPS[j].y} r={Math.hypot(PROPS[j].w, PROPS[j].h) / 2 + 6} fill="none" stroke={DARK}
              strokeWidth={4 * px} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} opacity={o}
              transform={`rotate(-90 ${PROPS[j].x + par} ${PROPS[j].y})`} />
          ))}
        </svg>
        {/* hidden pair: fades in only as the pull-back settles (never seen right of x 944), leaves during the cut to the teaser */}
        {t > Q + 0.6 && t < C15 + 0.3 && <Shoes {...HIDDEN_SHOES} o={Math.min(p(t, Q + 0.6, Q + 1.0, sine), 1 - p(t, C15, C15 + 0.3))} />}
        {t >= C15 && (
          <>
            <Img src={staticFile('anim_pilot/tissue.png')} style={{ position: 'absolute', left: TISSUE[0] - 70 - 14 * px * lift, top: TISSUE[1] - 56 - 19 * px * lift,
              width: 140, height: 112, opacity: tissueIn * mix(1, 0.4, lift) }} />
            {/* v4: the shoes read above the lifted tissue, the same charcoal and gold as in the pillar shot */}
            <Shoes {...TEASER_SHOES} o={p(t, LIFT + 0.1, LIFT + 0.35)} />
          </>
        )}
        {t >= C7 && PROPS.map((pr, i) => {
          const k = p(t, C7 + 0.15 * i, C7 + 0.5 + 0.15 * i);
          if (k <= 0) return null;
          const dd = Math.max(0, ...circ.map((q, j) => (j === i ? 0 : q.o)));   // v4: dimmed with a filter, never see-through
          const x = pr.x + par, y = pr.y + (1 - k) * 16 * px;
          return (
            <React.Fragment key={i}>
              <div style={{ position: 'absolute', left: x - pr.w * 0.5 + 3, top: y + pr.h * 0.22, width: pr.w, height: pr.h * 0.36, borderRadius: '50%',
                background: 'radial-gradient(closest-side, rgba(59,54,49,0.30), rgba(59,54,49,0))', opacity: k }} />
              <Img src={staticFile(pr.src)} style={{ position: 'absolute', left: x - pr.w / 2, top: y - pr.h / 2, width: pr.w, height: pr.h, opacity: k,
                filter: dd > 0 ? `saturate(${1 - 0.35 * dd}) contrast(${1 - 0.25 * dd}) brightness(${1 + 0.05 * dd})` : undefined }} />
            </React.Fragment>
          );
        })}
        {beadK > 0 && <Bead at={bead} size={bs} o={beadK} />}
      </div>
      {chips && chip1 > 0 && (() => {
        const [x, y] = toScreen(c, bead, sh);
        return <Chip x={x} y={y - 46} k={chip1} slide={p(t, CHIP1, CHIP1 + 0.35)} text="Mărgeaua" />;
      })()}
      {chips && chip2 > 0 && (() => {
        const e = PROPS[0], [x, y] = toScreen(c, [e.x, e.y - e.h / 2 - 4], sh);
        return <Chip x={x} y={y - 14} k={chip2} slide={p(t, CHIP2, CHIP2 + 0.35)} text="Drum bătătorit" />;
      })()}
    </AbsoluteFill>
  );
};

const Model: React.FC<{ t: number; layers: Layer[] }> = ({ t, layers }) => (
  <AbsoluteFill style={{ background: B.c.cream }}>
    {layers.map((L, i) => (
      <AbsoluteFill key={i} style={{ opacity: L.o }}><ModelView t={t} L={L} chips={i === layers.length - 1} /></AbsoluteFill>
    ))}
  </AbsoluteFill>
);

/** Sting „despre noi” on a plain navy card (no people), until the footage is cleared. */
const StingCard: React.FC<{ t: number }> = ({ t }) => {
  const k = p(t, W2 + 0.1, W2 + 0.45), s = 1 + 0.02 * p(t, W2, CARD, sine);
  return (
    <AbsoluteFill style={{ background: B.c.navy }}>
      <div style={{ position: 'absolute', left: 0, width: W, top: 790, transform: `scale(${s})`, transformOrigin: '540px 90px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k, transform: `translateY(${(1 - k) * 16}px)` }}>
          <GoldBar />
          <div style={{ ...display(68), marginTop: 26, whiteSpace: 'nowrap' }}>Synaptica · Cluj-Napoca</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 30 }}>
            <AiIcon size={40} />
            <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 30, color: B.c.cream }}>Voce generată cu AI</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** End card, with-button form: cream curtain (0.36 s), gold logo, one terracotta CTA, URL + address, golden rule, AI line. */
export const EndCardSeries: React.FC<{ s: number; cta: string; url: string; address: string; rule: string; aiLine: string }> = ({ s, cta, url, address, rule, aiLine }) => {
  const t = useT();
  if (t < s) return null;
  const wipe = p(t, s, s + 0.36);
  const e = (dl: number): React.CSSProperties => { const k = p(t, s + dl, s + dl + 0.45); return { opacity: k, transform: `translateY(${(1 - k) * 16}px)` }; };
  const edge = (1 - wipe) * H;                              // curtain top, on screen
  const aiRow = (ink: string) => (
    <div style={{ position: 'absolute', left: 0, width: W, top: 1370, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
      <AiIcon size={40} color={ink} />
      <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 28, color: ink }}>{aiLine}</span>
    </div>
  );
  return (
    <>
    <AbsoluteFill style={{ background: B.c.cream, transform: `translateY(${edge}px)` }}>
      <Img src={staticFile('logo_full.png')} style={{ position: 'absolute', left: (W - 520) / 2, top: 470, width: 520, height: 'auto', ...e(0.3) }} />
      <div style={{ position: 'absolute', left: 0, width: W, top: 770, display: 'flex', justifyContent: 'center', ...e(0.45) }}>
        <div style={{ padding: '26px 60px', borderRadius: 999, background: B.c.terracotta, fontFamily: B.f.sans, fontWeight: 600,
          fontSize: 44, color: B.c.cream, whiteSpace: 'nowrap' }}>{cta}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 950, textAlign: 'center', ...e(0.6) }}>
        <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 36, color: B.c.charcoal }}>{url}</div>
        <div style={{ fontFamily: B.f.sans, fontWeight: 400, fontSize: 30, color: B.c.charcoal, opacity: 0.85, marginTop: 10 }}>{address}</div>
      </div>
      <div style={{ position: 'absolute', left: 136, width: 808, top: 1150, textAlign: 'center', fontFamily: B.f.sans, fontSize: 28, lineHeight: 1.45,
        color: B.c.charcoal, textWrap: 'balance', ...e(0.5) } as React.CSSProperties}>{rule}</div>
    </AbsoluteFill>
    {/* AI line pinned at full opacity from the curtain's first frame: cream over the navy sting above the curtain edge,
        charcoal on the curtain below it. The edge passes this row before it covers the sting's own AI row, so a
        disclosure is on screen at every frame of the hand-off. */}
    <AbsoluteFill style={{ clipPath: `inset(0 0 ${H - edge}px 0)` }}>{aiRow(B.c.cream)}</AbsoluteFill>
    <AbsoluteFill style={{ clipPath: `inset(${edge}px 0 0 0)` }}>{aiRow(B.c.charcoal)}</AbsoluteFill>
    </>
  );
};

// ─── subtitles (word-synced, from the timing file) ────────────────────────────
// L1 is subtitled under the hook card (the card states the cause, not the line). Hidden on the quote (card), on the teaser (card) and on the lid. A phrase clears 0.9 s after its
// last word (or when the next one starts), so `endAt` moves the last word's end to make it clear at a cut instead.
const phrase = (id: string, from: number, to?: number, gold: number[] = [], endAt?: number, last = false): Word[] => {
  const ws = WORDS[id].slice(from, to).map(([t, s, e], j) => ({ t, s, e, a: gold.includes(from + j) }));
  if (endAt !== undefined) ws[ws.length - 1].e = endAt - (last ? 0.6 : 0.9);
  return ws;
};
const PHRASES: Word[][] = [
  phrase('L1', 0),
  phrase('L2', 0, undefined, [], W1),
  phrase('L3', 0),
  phrase('L4', 0, 4, [3]), phrase('L4', 4),
  phrase('L5', 0, undefined, [5]),
  phrase('L6', 0, 4), phrase('L6', 4),
  phrase('L7', 0, 2), phrase('L7', 2),
  phrase('L8', 0),
  phrase('L9', 0, 4, [3]), phrase('L9', 4),
  phrase('L10', 0, undefined, [], Q),
  phrase('L12', 0, undefined, [], DED),
  phrase('L14', 0),
  phrase('STING', 0, 1), phrase('STING', 1, 3), phrase('STING', 3, undefined, [], CARD, true),
];

export const QUOTE_PRUDENT = 'Nu ține doar de voință.';
export const QUOTE_CATEGORIC = 'Nu e lipsă de voință.';
export const Pilot01: React.FC<{ variant?: 'prudent' | 'categoric' }> = ({ variant = 'prudent' }) => {
  useFonts();
  const t = useT();
  const quote = variant === 'categoric' ? QUOTE_CATEGORIC : QUOTE_PRUDENT;
  const punchAt = variant === 'categoric' ? wd('ALT', 'voință', ALT) : wd('L11', 'voință');
  const layers = modelLayers(t, punchAt);
  const onNavy = t >= W2 + 0.02 && t < CARD + 0.1;
  return (
    <AbsoluteFill style={{ background: B.c.cream }}>
      {t < W1 + 0.45 && <BookShot t={t} />}
      <CreamWipe t={t} s={W1}>
        {t >= M_IN && t < C9 + 0.3 && <AbsoluteFill style={{ opacity: p(t, M_IN, M_IN + 0.3) }}><Model t={t} layers={layers} /></AbsoluteFill>}
        {t >= C9 && t < C10 + 0.3 && <AbsoluteFill style={{ opacity: p(t, C9, C9 + 0.3) }}><BookRedo t={t} /></AbsoluteFill>}
        {t >= C10 && t < LID_DOWN + 0.4 && (
          <AbsoluteFill style={{ opacity: Math.min(p(t, C10, C10 + 0.3), 1 - p(t, LID_DOWN + 0.1, LID_DOWN + 0.4)) }}><Model t={t} layers={layers} /></AbsoluteFill>
        )}
        {t < LID_UP + 0.45 && <LidShot t={t} />}
        {t >= LID_DOWN && t < W2 + 0.45 && <LidShot t={t} closing />}
      </CreamWipe>
      {t < CARD + 0.4 && <CreamWipe t={t} s={W2}><StingCard t={t} /></CreamWipe>}
      <HookCard t={t} />
      <Hud t={t} />
      <QuoteCard t={t} text={quote} />
      <DedicationCard t={t} />
      <TeaserCard t={t} />
      <Subtitles phrases={PHRASES} hideFrom={CARD} bg="rgba(14,29,51,0.85)" dim={0.6} />
      <EndCardSeries s={CARD} cta="Detalii și programări" url="synaptica-cluj.ro" address="Str. Robert Koch nr. 7, Cluj-Napoca"
        rule="Neurofeedback-ul este antrenament cerebral non-invaziv și nu înlocuiește consultul, diagnosticul sau tratamentul medical."
        aiLine="Imagini și voce generate cu AI." />
      <div style={{ position: 'absolute', left: B.x.left, top: 1676, fontFamily: B.f.sans, fontWeight: 600, fontSize: 20, letterSpacing: '0.12em',
        color: onNavy ? B.c.cream : B.c.charcoal, opacity: 0.62 }}>CIORNĂ · INTERN · NU SE PUBLICĂ</div>
    </AbsoluteFill>
  );
};

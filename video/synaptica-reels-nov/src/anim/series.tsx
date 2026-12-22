// „Drumuri de zi cu zi”, shared pieces for Episodes 02, 03 and 05–07 (the pilot, Pilot01.tsx, keeps its own copy, frozen as
// approved on 20 Dec 2026). Same look and motion rules: Anexa C (motion) and Anexa D (text) of
// video/synaptica-anim/docs/Directie_serie_animata.md. Image assets live in gitignored public/ folders.
import React from 'react';
import { AbsoluteFill, Easing, Img, staticFile } from 'remotion';
import { B, H, W } from '../brand';
import { GoldBar, Word, display, label, mix, p, useT } from '../lib';

export const sine = Easing.inOut(Easing.sin);
export const DARK = B.c.goldDark, CHAR = B.c.charcoal;

// ─── timing (from tools/build_voice_series.py, all in output seconds) ─────────
export type W3 = [string, number, number];
type TimingFile = { cues: Record<string, number>; lines: Record<string, number[]>; words: Array<{ line: string; w: unknown }> };
export const makeTiming = (T: TimingFile) => {
  const LINES = T.lines as unknown as Record<string, [number, number]>;
  const WORDS = Object.fromEntries(T.words.map((x) => [x.line, x.w as W3[]])) as Record<string, W3[]>;
  const st = (id: string) => LINES[id][0];
  const en = (id: string) => LINES[id][1];
  const wd = (id: string, word: string) => {
    const x = WORDS[id].find(([w]) => w.replace(/[.,:]/g, '') === word);
    if (!x) throw new Error(`no word ${word} in ${id}`);
    return x[1];
  };
  /** Subtitle phrase: words [from, to) of a line, gold on the given word indexes; `endAt` clears it at a cut. */
  const phrase = (id: string, from: number, to?: number, gold: number[] = [], endAt?: number, last = false): Word[] => {
    const ws = WORDS[id].slice(from, to).map(([t, s, e], j) => ({ t, s, e, a: gold.includes(from + j) }));
    if (endAt !== undefined) ws[ws.length - 1].e = endAt - (last ? 0.6 : 0.9);
    return ws;
  };
  return { st, en, wd, phrase, WORDS, cues: T.cues as { W1: number; S: number; W2: number; CARD: number; END: number } };
};

// ─── geometry (image space = the 1080×1920 plate before the camera) ─────────────
export type Pt = [number, number];
/** Catmull-Rom through the points, sampled densely, with cumulative arc length. */
export const sample = (pts: Pt[], n = 24) => {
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
export type Curve = ReturnType<typeof sample>;
export const at = (c: Curve, k: number): Pt => {
  const L = Math.max(0, Math.min(1, k)) * c.total;
  let i = 1;
  while (i < c.len.length - 1 && c.len[i] < L) i++;
  const a = c.len[i - 1], b = c.len[i], u = b > a ? (L - a) / (b - a) : 0;
  return [mix(c.pts[i - 1][0], c.pts[i][0], u), mix(c.pts[i - 1][1], c.pts[i][1], u)];
};
/** Arc-length parameter (0–1) of the sample closest to a point. */
export const paramOf = (c: Curve, [x, y]: Pt) => {
  let best = 0, bd = 1e9;
  c.pts.forEach(([px, py], i) => { const dd = Math.hypot(px - x, py - y); if (dd < bd) { bd = dd; best = i; } });
  return c.len[best] / c.total;
};
export const pathD = (c: Curve) => c.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
/** Piecewise eased value through keyframes [time, value] (holds before the first and after the last). */
export const keys = (t: number, kf: Array<[number, number]>) => {
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) return mix(kf[i - 1][1], kf[i][1], p(t, kf[i - 1][0], kf[i][0], sine));
  return kf[kf.length - 1][1];
};

// the pilot's roads on the master plate (Pilot01.tsx), reused as pencil lines
export const PILOT_MAIN: Pt[] = [[362.5, 1115], [372.5, 1140], [387.5, 1167.5], [410, 1192.5], [435, 1220], [465, 1242.5], [495, 1261],
  [517.5, 1290], [532.5, 1325], [547.5, 1360], [565, 1390], [580, 1412.5]];
export const PILOT_SIDES: Pt[][] = [
  [[495, 1261], [512.5, 1259], [540, 1240], [565, 1220], [585, 1202.5], [600, 1185]],
  [[495, 1261], [520, 1277.5], [560, 1282.5], [610, 1290], [645, 1297.5], [690, 1307.5]],
  [[495, 1261], [485, 1277.5], [465, 1295], [445, 1325], [430, 1355], [405, 1370]],
];
// Episode 02's daily road: from the shoes' place (the 01 teaser) up the long valley on the left of the model
export const ROUTE02: Pt[] = [[348, 1290], [318, 1284], [290, 1272], [268, 1255], [285, 1230], [298, 1200], [310, 1170], [330, 1145],
  [362, 1125], [400, 1112], [425, 1085], [428, 1050], [415, 1015], [400, 980], [396, 945], [400, 910]];
// the place under the tissue that Episode 02's teaser lifts: the chair of Episode 03, on the white tissue top right
export const CHAIR_PLACE: Pt = [737, 782];
export const CHAIR = { w: 47, h: 74 };

// ─── camera: anchor A (image) lands on screen point C at scale s ─────────────────
export type Cam = { ax: number; ay: number; cx: number; cy: number; s: number };
export const camMix = (a: Cam, b: Cam, k: number): Cam => ({ ax: mix(a.ax, b.ax, k), ay: mix(a.ay, b.ay, k), cx: mix(a.cx, b.cx, k), cy: mix(a.cy, b.cy, k), s: mix(a.s, b.s, k) });
export const camXf = (c: Cam, shrink = false) => {
  const s = shrink ? c.s : Math.max(1, c.s);
  if (shrink) return { s, tx: c.cx - c.ax * s, ty: c.cy - c.ay * s };
  return { s, tx: Math.min(0, Math.max(W - W * s, c.cx - c.ax * s)), ty: Math.min(0, Math.max(H - H * s, c.cy - c.ay * s)) };
};
export const camStyle = (c: Cam, shrink = false): React.CSSProperties => {
  const { s, tx, ty } = camXf(c, shrink);
  return { position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})` };
};
export const toScreen = (c: Cam, [x, y]: Pt, shrink = false): Pt => { const { s, tx, ty } = camXf(c, shrink); return [tx + x * s, ty + y * s]; };
export const FEATHER: React.CSSProperties = {
  maskImage: 'linear-gradient(to right, transparent, #000 70px, #000 calc(100% - 70px), transparent), linear-gradient(to bottom, transparent, #000 70px, #000 calc(100% - 70px), transparent)',
  maskComposite: 'intersect', WebkitMaskComposite: 'source-in',
} as React.CSSProperties;
export const FULL: Cam = { ax: 540, ay: 960, cx: 540, cy: 960, s: 1 };
export const FULLP: Cam = { ax: 540, ay: 990, cx: 540, cy: 1020, s: 0.84 };  // whole plate, clear of the quote card (QA 21 Dec: 40 px lower) and the subtitles
export type Layer = { cam: Cam; o: number; shrink?: boolean };

// ─── layout pieces ───────────────────────────────────────────────────────────
/** PROVISIONAL stand-in for the EU AI-content pictogram (the official icon replaces it before any publishing). */
export const AiIcon: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = B.c.cream }) => (
  <div style={{ width: size, height: size, borderRadius: 10, border: `2.5px solid ${color}`, boxSizing: 'border-box', display: 'flex',
    alignItems: 'center', justifyContent: 'center', fontFamily: B.f.sans, fontWeight: 600, fontSize: size * 0.42, color, flex: 'none' }}>AI</div>
);

/** Hook card = the voice, fully visible from frame 0; hand-off as in the pilot (title 3.2–3.45, HUD 3.3–3.65, card 3.6–3.9). */
export const HookCard: React.FC<{ t: number; lines: string[]; size?: number }> = ({ t, lines, size = 68 }) => {
  const o = 1 - p(t, 3.6, 3.9), title = 1 - p(t, 3.2, 3.45);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: B.y.top, width: B.x.right - B.x.left, height: 428, boxSizing: 'border-box',
      background: B.c.navy, borderRadius: B.r.card, padding: '40px 44px', opacity: o }}>
      <GoldBar />
      <div style={{ ...display(size), marginTop: 22, opacity: title, whiteSpace: 'nowrap' }}>
        {lines.map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{l}</React.Fragment>)}
      </div>
      <div style={{ position: 'absolute', left: 44, bottom: 40, display: 'flex', alignItems: 'center', gap: 18 }}>
        <AiIcon />
        <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 32, color: B.c.cream }}>Imagini și voce generate cu AI</span>
      </div>
    </div>
  );
};

export const Hud: React.FC<{ t: number; ep: string; W2: number }> = ({ t, ep, W2 }) => {
  // enters once the hook title has gone (QA 21 Dec: the two texts overlapped for 3 frames); the hook card's AI line
  // stays at full until 3.6 s, so one AI line is always readable
  const k = Math.min(p(t, 3.42, 3.75), 1 - p(t, W2 + 0.3, W2 + 0.45));
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: B.y.top, background: B.c.navy, borderRadius: B.r.card, padding: '20px 30px 22px',
      opacity: k, transform: `translateY(${(1 - p(t, 3.42, 3.75)) * 16}px)` }}>
      <GoldBar />
      <div style={{ ...label, fontSize: 22, color: B.c.cream, marginTop: 14, whiteSpace: 'nowrap' }}>Drumuri de zi cu zi · Episodul {ep}</div>
      <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 26, color: B.c.cream, marginTop: 8, whiteSpace: 'nowrap' }}>
        Imagini și voce generate cu AI · reprezentare ilustrativă</div>
    </div>
  );
};

/** Pillar quote card (the one semibold line), in the slot under the HUD. */
export const QuoteCard: React.FC<{ t: number; text: string; a: number; b: number }> = ({ t, text, a, b }) => {
  const i = p(t, a, a + 0.35), o = p(t, b - 0.3, b);
  if (i <= 0 || o >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: 352, background: B.c.navy, borderRadius: B.r.card, padding: '26px 40px 34px',
      opacity: Math.min(i, 1 - o), transform: `translateY(${(1 - i) * 24}px)` }}>
      <GoldBar />
      <div style={{ ...display(64), fontWeight: 600, fontVariationSettings: B.f.text, marginTop: 18, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
};

/** Teaser card with the SeriesTrack: 10 dots; episodes before `cur` are filled, `cur` fills, the line to the next draws. */
export const TeaserCard: React.FC<{ t: number; a: number; b: number; cur: number; title?: string }> = ({ t, a, b, cur, title }) => {
  const i = p(t, a, a + 0.35), o = p(t, b - 0.3, b);
  if (i <= 0 || o >= 1) return null;
  const fill = p(t, a + 0.3, a + 0.6), line = p(t, a + 0.6, a + 1.4);
  const gap = 776 / 9, X = (n: number) => 12 + n * gap, c = cur - 1;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: 352, width: B.x.right - B.x.left - 72, boxSizing: 'border-box', background: B.c.navy,
      borderRadius: B.r.card, padding: '28px 40px 32px', opacity: Math.min(i, 1 - o), transform: `translateY(${(1 - i) * 16}px)` }}>
      <GoldBar />
      <div style={{ ...label, fontSize: 24, color: B.c.cream, marginTop: 16 }}>Episodul următor · {String(cur + 1).padStart(2, '0')}</div>
      {title && <div style={{ ...display(64), marginTop: 10 }}>{title}</div>}
      <svg width={800} height={28} style={{ display: 'block', marginTop: 26, overflow: 'visible' }}>
        <path d={`M${X(0)} 14 H${X(9)}`} stroke={B.c.cream} strokeOpacity={0.22} strokeWidth={2} />
        {c > 0 && <path d={`M${X(0)} 14 H${X(c)}`} stroke={B.c.gold} strokeWidth={4} strokeLinecap="round" />}
        <path d={`M${X(c)} 14 H${X(c + 1)}`} stroke={B.c.gold} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - line} />
        {Array.from({ length: 10 }, (_, n) => (
          <circle key={n} cx={X(n)} cy={14} r={9} fill={n <= c ? B.c.gold : B.c.navy} fillOpacity={n < c ? 1 : n === c ? fill : 1}
            stroke={n <= c || (n === c + 1 && line >= 1) ? B.c.gold : B.c.cream} strokeOpacity={n <= c + 1 ? 1 : 0.5} strokeWidth={2.5} />
        ))}
      </svg>
    </div>
  );
};

/** Navy chip with the gold bar, centred above a screen point; kept inside the safe area by its estimated width. */
export const Chip: React.FC<{ x: number; y: number; k: number; slide: number; text: string }> = ({ x, y, k, slide, text }) => {
  const half = (text.length * 20.5 + 36) / 2;
  return (
    <div style={{ position: 'absolute', left: Math.max(B.x.left + half, Math.min(B.x.safeRight - half, x)), top: y, background: B.c.navy,
      borderRadius: B.r.card, padding: '12px 18px 14px', opacity: k, transform: `translate(-50%, -100%) translateY(${(1 - slide) * 16}px)`, whiteSpace: 'nowrap' }}>
      <GoldBar />
      <div style={{ ...label, fontSize: 26, color: B.c.cream, marginTop: 10 }}>{text}</div>
    </div>
  );
};

/** New scene revealed bottom → top under a straight cream edge carrying a 4 px dark-gold line (400 ms, ease-out). */
export const CreamWipe: React.FC<{ t: number; s: number; children: React.ReactNode }> = ({ t, s, children }) => {
  if (t < s) return null;
  const k = p(t, s, s + 0.4), top = (1 - k) * H;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${top}px 0 0 0)`, background: B.c.cream }}>{children}</AbsoluteFill>
      {k < 1 && <div style={{ position: 'absolute', left: 0, width: W, top: top - 2, height: 4, background: DARK }} />}
    </AbsoluteFill>
  );
};

export const Bead: React.FC<{ at: Pt; size: number; o?: number }> = ({ at: [x, y], size, o = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: x - size * 0.42 + size * 0.09, top: y - size * 0.12 + size * 0.14, width: size * 0.9, height: size * 0.5,
      borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(59,54,49,0.38), rgba(59,54,49,0))', opacity: o }} />
    <Img src={staticFile('anim_pilot/bead.png')} style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 - size * 0.05, width: size, height: size, opacity: o }} />
  </>
);

/** A cut-out centred on (x, y) in plate px, with its soft contact shadow drawn in code. */
export const Cutout: React.FC<{ src: string; x: number; y: number; w: number; h: number; o?: number; rot?: number; lift?: number }> = ({ src, x, y, w, h, o = 1, rot = 0, lift = 0 }) => (
  <>
    <div style={{ position: 'absolute', left: x - w * 0.5 + 3, top: y + h * 0.22, width: w, height: h * 0.36, borderRadius: '50%',
      background: 'radial-gradient(closest-side, rgba(59,54,49,0.30), rgba(59,54,49,0))', opacity: o }} />
    <Img src={staticFile(src)} style={{ position: 'absolute', left: x - w / 2, top: y - h / 2 - lift, width: w, height: h, opacity: o,
      transform: rot ? `rotate(${rot}deg)` : undefined, transformOrigin: '50% 90%' }} />
  </>
);

/** The lid of the box, title set in code on the blank panel. It lifts off the model and slides back over it (24 px, 0.4 s);
 *  from QA 21 Dec the episodes cross it with the model instead of dipping through empty cream. */
export const LidShot: React.FC<{ t: number; W1: number; up: number; down?: number }> = ({ t, W1, up, down }) => {
  const closing = down !== undefined;
  const k = closing ? p(t, down!, down! + 0.4) : 1 - p(t, up, up + 0.4);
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

/** Sting „despre noi” on a plain navy card (no people), until the footage is cleared. */
export const StingCard: React.FC<{ t: number; W2: number; CARD: number }> = ({ t, W2, CARD }) => {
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

export const Draft: React.FC<{ onNavy: boolean }> = ({ onNavy }) => (
  <div style={{ position: 'absolute', left: B.x.left, top: 1676, fontFamily: B.f.sans, fontWeight: 600, fontSize: 20, letterSpacing: '0.12em',
    color: onNavy ? B.c.cream : B.c.charcoal, opacity: 0.62 }}>CIORNĂ · INTERN · NU SE PUBLICĂ</div>
);

export const QUOTE = 'Nu ține doar de voință.';
export const END_PROPS = {
  cta: 'Detalii și programări', url: 'synaptica-cluj.ro', address: 'Str. Robert Koch nr. 7, Cluj-Napoca',
  rule: 'Neurofeedback-ul este antrenament cerebral non-invaziv și nu înlocuiește consultul, diagnosticul sau tratamentul medical.',
  aiLine: 'Imagini și voce generate cu AI.',
};

/** Pencil road: thin warm-charcoal line drawn in over `k` (0–1). */
export const Pencil: React.FC<{ c: Curve; k: number; px: number; o?: number; w?: number }> = ({ c, k, px, o = 0.9, w = 4 }) => k <= 0 ? null : (
  <path d={pathD(c)} fill="none" stroke={CHAR} strokeWidth={w * px} strokeLinecap="round" strokeLinejoin="round"
    pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} opacity={o} />
);
/** Dark-gold annotation circle drawn clockwise from the top. */
export const Ring: React.FC<{ x: number; y: number; r: number; k: number; o: number; px: number }> = ({ x, y, r, k, o, px }) => k <= 0 || o <= 0 ? null : (
  <circle cx={x} cy={y} r={r} fill="none" stroke={DARK} strokeWidth={4 * px} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k}
    opacity={o} transform={`rotate(-90 ${x} ${y})`} />
);

// ─── Episodes 05–07 („de seară”: no sting, no button, no site, no neurofeedback; Anexa G) ──────────────────────

// Episode 03's world on the model, reused by 05–07: the chair's road (dayC in Ep03.tsx) and the three props at its junction
export const J3: Pt = [620, 816];
export const DAY03: Pt[] = [[CHAIR_PLACE[0], CHAIR_PLACE[1]], [714, 800], [690, 810], [655, 818], J3, [590, 812], [560, 820], [535, 840], [515, 865]];
export const PROPS03 = [
  { src: 'anim_pilot/envelope.png', x: 497, y: 758, w: 62, h: 46, road: [J3, [585, 800], [548, 784], [515, 770]] as Pt[] },
  { src: 'anim_pilot/bell.png', x: 552, y: 700, w: 46, h: 52, road: [J3, [610, 780], [599, 752], [586, 728]] as Pt[] },
  { src: 'anim_pilot/calendar.png', x: 578, y: 892, w: 50, h: 52, road: [J3, [612, 846], [596, 868], [584, 876]] as Pt[] },
];
export const MOON03 = { x: 664, y: 636, w: 40, h: 41 };            // on the sage pond (upper lake), as hidden in 03
export const SHOES02 = { x: ROUTE02[0][0], y: ROUTE02[0][1] - 10, w: 44, h: 52 };   // where the daily road of 02 starts
// the hidden objects of 05–07 and the places the tissue lifts from in their teasers
export const LEFT_TIP: Pt = [160, 1236];                              // cream tip at the far left: the cards (hidden in 05)
export const LOW_ISLET: Pt = [598, 1418];                             // cream islet in the lower lake: the spinning top (hidden in 06)
export const RIGHT_STREAM: Pt = [905, 893];                           // the small stream on the right spit: the bridge (hidden in 07)

/** Bead moves: hold before the first move and between moves, eased (sine) along each segment. */
export type Move = { a: number; b: number; c: Curve; u0: number; u1: number };
export const mover = (moves: Move[], start: Pt, dy = 12) => {
  moves.forEach((g, i) => { if (g.b <= g.a || (i > 0 && g.a < moves[i - 1].b)) throw new Error(`bead move ${i} overlaps or is empty`); });
  return (t: number): Pt => {
    if (!moves.length || t < moves[0].a) return start;
    let last = moves[0];
    for (const m of moves) {
      if (t < m.a) break;
      last = m;
      if (t < m.b) { const [x, y] = at(m.c, mix(m.u0, m.u1, p(t, m.a, m.b, sine))); return [x, y - dy]; }
    }
    const [x, y] = at(last.c, last.u1);
    return [x, y - dy];
  };
};
export const reverse = (pts: Pt[]) => [...pts].reverse();

/** Evening veil over the plate (navy, k = 0–1 of `max`). */
export const Veil: React.FC<{ k: number; max: number }> = ({ k, max }) => k <= 0 ? null : (
  <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, background: B.c.navy, opacity: max * k }} />
);

/** A small paper card on the model: face up (the cream cut-out) or face down (a plain navy back, drawn in code).
 *  It turns over with a 300 ms crossfade (no rotation, Anexa C). */
export const PaperCard: React.FC<{ x: number; y: number; w: number; o?: number; up?: number; lift?: number }> = ({ x, y, w, o = 1, up = 1, lift = 0 }) => {
  const h = w * 850 / 798;
  return (
    <>
      <div style={{ position: 'absolute', left: x - w * 0.5 + 2, top: y + h * 0.18, width: w * 1.05, height: h * 0.4, borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(59,54,49,0.30), rgba(59,54,49,0))', opacity: o * (1 - 0.4 * Math.min(1, lift / 10)) }} />
      {up < 1 && <div style={{ position: 'absolute', left: x - w * 0.36, top: y - h * 0.4 - lift, width: w * 0.72, height: h * 0.8, borderRadius: w * 0.06,
        background: B.c.navy, boxShadow: `inset 0 0 0 ${Math.max(1, w * 0.035)}px rgba(250,247,241,0.55)`, transform: 'skewX(-6deg) rotate(14deg)',
        opacity: o * (1 - up) }} />}
      {up > 0 && <Img src={staticFile('anim_ep57/card.png')} style={{ position: 'absolute', left: x - w / 2, top: y - h / 2 - lift, width: w, height: h, opacity: o * up }} />}
    </>
  );
};

/** Small navy card for the keep line of 07 („Un pas pentru diseară.”): sentence case, no voice, in place of a label. */
export const KeepCard: React.FC<{ x: number; y: number; k: number; slide: number; text: string }> = ({ x, y, k, slide, text }) => {
  const half = (text.length * 15.5 + 52) / 2;
  return (
    <div style={{ position: 'absolute', left: Math.max(B.x.left + half, Math.min(B.x.safeRight - half, x)), top: y, background: B.c.navy,
      borderRadius: B.r.card, padding: '14px 26px 18px', opacity: k, transform: `translate(-50%, -100%) translateY(${(1 - slide) * 16}px)`, whiteSpace: 'nowrap' }}>
      <GoldBar />
      <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 30, color: B.c.cream, marginTop: 10 }}>{text}</div>
    </div>
  );
};

/** End card without a button (05–07, 4.0 s): gold logo on navy, the series line, the next episode, the AI row with the
 *  (provisional) EU pictogram and „Conținut educativ, cu caracter general.”. No button, site, address, neurofeedback or
 *  golden rule. The navy curtain rises like the card with a button; the AI row shows below the curtain edge from its
 *  first frame, while the HUD's AI line is still on screen above it. */
export const EndCardEvening: React.FC<{ s: number; next: string }> = ({ s, next }) => {
  const t = useT();
  if (t < s) return null;
  const wipe = p(t, s, s + 0.36), edge = (1 - wipe) * H;
  const e = (dl: number): React.CSSProperties => { const k = p(t, s + dl, s + dl + 0.45); return { opacity: k, transform: `translateY(${(1 - k) * 16}px)` }; };
  return (
    <>
      <AbsoluteFill style={{ background: B.c.navy, transform: `translateY(${edge}px)` }}>
        <Img src={staticFile('logo_full.png')} style={{ position: 'absolute', left: (W - 520) / 2, top: 500, width: 520, height: 'auto', ...e(0.3) }} />
        <div style={{ position: 'absolute', left: 0, width: W, top: 800, display: 'flex', flexDirection: 'column', alignItems: 'center', ...e(0.45) }}>
          <GoldBar />
          <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 32, color: B.c.cream, marginTop: 22, whiteSpace: 'nowrap' }}>
            Drumuri de zi cu zi · o serie Synaptica Cluj</div>
        </div>
        <div style={{ position: 'absolute', left: B.x.left, width: B.x.safeRight - B.x.left, top: 940, textAlign: 'center', ...e(0.6) }}>
          <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 26, letterSpacing: '0.16em', textTransform: 'uppercase', color: B.c.cream, opacity: 0.8 }}>Episodul următor</div>
          <div style={{ ...display(60), marginTop: 14, textWrap: 'balance' } as React.CSSProperties}>{next}</div>
        </div>
        <div style={{ position: 'absolute', left: 0, width: W, top: 1460, textAlign: 'center', fontFamily: B.f.sans, fontWeight: 400, fontSize: 28,
          color: B.c.cream, opacity: 0.88, ...e(0.5) }}>Conținut educativ, cu caracter general.</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${edge}px 0 0 0)` }}>
        <div style={{ position: 'absolute', left: 0, width: W, top: 1370, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
          <AiIcon size={40} color={B.c.cream} />
          <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 28, color: B.c.cream }}>Imagini și voce generate cu AI.</span>
        </div>
      </AbsoluteFill>
    </>
  );
};

// R9 · „De ce nu te lasă TikTok” (clip 0300). Full organic cut (~90 s) and an ad cut (~25.2 s, ends after „La fiecare clip nou.”).
import React from 'react';
import { AbsoluteFill, Freeze, useCurrentFrame } from 'remotion';
import { B, FPS, W } from '../brand';
import {
  Card, ClinicPill, EndCard, Footage, GoldBar, IconCross, Insert, Subtitles, TopCard,
  colorMix, display, enter, label, lin, mix, p, useFonts, useT, type Cam, type Word,
} from '../lib';
import subs from '../data/r9_subs.json';
import camera from '../data/r9_camera.json';
import edl from '../data/r9_edl.json';

const M = (subs as { marks: Record<string, number> }).marks;
// Word groups kept on one subtitle line: the balanced two-line wrap would otherwise leave them split („este o / mașină”).
// Joined with a no-break space into one token that lights up on its first word.
const KEEP = ['o mașină'];
const glue = (ph: Word[]): Word[] => {
  const out: Word[] = [];
  for (let i = 0; i < ph.length; i++) {
    const g = KEEP.map((k) => k.split(' ')).find((k) => k.every((x, j) => ph[i + j]?.t === x));
    if (!g) { out.push(ph[i]); continue; }
    const ws = ph.slice(i, i + g.length);
    out.push({ t: ws.map((w) => w.t).join('\u00a0'), s: ws[0].s, e: ws[ws.length - 1].e, a: ws.some((w) => w.a) });
    i += g.length - 1;
  }
  return out;
};
const PH = (subs as { phrases: Word[][] }).phrases.map(glue);
const CAMS = camera as Cam[];
export const R9_VIDEO_END = (edl as { total: number }).total;
const SEG = (edl as { segments: { out_in: number }[] }).segments.map((g) => g.out_in);
// segments: 0 „Stai!…” · 1 „Dar de ce ne ține…” · 2 „Să-ți explic și de ce” · 3 clip nou → recompensă · 4 „Acea substanță…” ·
// 5 „Adică dopamina…” · 6 „La fiecare clip nou” · 7 „Bun, dar asta nu e tot” · 8 „Știi ce se întâmplă în paralel?” · 9 mașină de predicție ·
// 10 „Are nevoie…” · 11–12 „Hai să-ți explic. Gândește-te la feed-ul tău.” · 13 râzi · 14 drame · 15 viața perfectă · 16 enervează ·
// 17 „Amestecate continuu” · 18–19 „Cu fiecare swipe… următorul stimul” · 20 „înainte să-l proceseze…” · 21 bulversează ·
// 22 „vrea să știe… nu reușește” · 23 „lipit de ecran…” · 24 „motivul principal… TikTok” · 25 „Se poate îmbunătăți…?” · 26 „Cu siguranță!” ·
// 27 „Dacă îți înveți…” · 28 „Asta facem noi prin neurofeedback” · 29 „Antrenăm mintea…” · 30 „Te așteptăm…”
export const R9_AD_END = SEG[7] - 0.02;                                // in the silence before „Bun,” (its voicing starts at the cut)
// the ad's footage and camera hold the last frame of segment 6 (no flash of the „Bun, dar…” take under the end-card wipe);
// clamped to the last frame before the end card starts
const AD_LAST = Math.min(Math.round(SEG[7] * FPS) - 1, Math.ceil(R9_AD_END * FPS) - 1);
const INS1 = { s: SEG[9] - 0.15, e: SEG[18] + 0.03 };                 // mașină de predicție → feed-ul tău → amestecate continuu
const INS2 = { s: SEG[21] - 0.15, e: SEG[24] + 0.03 };                // bulversează → nu reușește → swipe peste swipe
const CARD_TOP = 1100;
// chest cards span x 64–1016; 72 px right padding keeps every line of text left of the safe edge x 944 (Reels/TikTok buttons)
const CARD_PAD = '26px 72px 26px 40px', CW = 840;               // CW = content width inside that padding

const sans = (size: number, color: string, weight = 600): React.CSSProperties => ({ fontFamily: B.f.sans, fontWeight: weight, fontSize: size, color });
const dash = (k: number) => ({ pathLength: 1, strokeDasharray: '1', strokeDashoffset: 1 - k });
const line = (color: string, w = 6) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });
const Note: React.FC<{ k: number; style?: React.CSSProperties; dark?: boolean }> = ({ k, style, dark }) => (
  <div style={{ ...sans(dark ? 18 : 20, dark ? B.c.charcoal : B.c.cream, 400), opacity: (dark ? 0.55 : 0.5) * k, whiteSpace: 'nowrap', ...style }}>
    Reprezentare ilustrativă
  </div>
);

// ─── clip kinds in the feed (line glyphs drawn in a ±50 box) ──────────────────
const KINDS = [
  { label: 'râs', bg: B.c.gold, fg: B.c.navy },
  { label: 'dramă', bg: B.c.goldDark, fg: B.c.cream },
  { label: 'viața perfectă', bg: B.c.sage, fg: B.c.cream },
  { label: 'enervare', bg: B.c.charcoal, fg: B.c.cream },
  { label: '', bg: B.c.cream, fg: B.c.navy },                          // 4 · a clip (play)
];
const Glyph: React.FC<{ kind: number; color: string; w?: number }> = ({ kind, color, w = 6 }) => {
  const s = line(color, w);
  switch (kind) {
    case 0: return <g><circle r="46" {...s} /><circle cx="-16" cy="-12" r="5" fill={color} /><circle cx="16" cy="-12" r="5" fill={color} />
      <path d="M-24 10 Q0 34 24 10" {...s} /></g>;
    case 1: return <g><path d="M-46 -34 H46 V20 H-4 L-22 40 V20 H-46 Z" {...s} /><path d="M0 -20 V0" {...s} /><circle cx="0" cy="10" r="4.5" fill={color} /></g>;
    case 2: return <g><path d="M-6 -44 C-2 -14 6 -6 34 -2 C6 2 -2 10 -6 40 C-10 10 -18 2 -46 -2 C-18 -6 -10 -14 -6 -44 Z" {...s} />
      <path d="M32 -40 C33 -32 35 -30 42 -29 C35 -28 33 -26 32 -18 C31 -26 29 -28 22 -29 C29 -30 31 -32 32 -40 Z" {...line(color, w * 0.7)} /></g>;
    case 3: return <g><circle r="46" {...s} /><path d="M-28 -24 L-8 -14 M28 -24 L8 -14" {...s} /><circle cx="-16" cy="-2" r="5" fill={color} />
      <circle cx="16" cy="-2" r="5" fill={color} /><path d="M-22 28 Q0 12 22 28" {...s} /></g>;
    default: return <g><circle r="46" {...s} /><path d="M-14 -22 L24 0 L-14 22 Z" {...s} /></g>;
  }
};

// ─── 01 · hook icon: a feed that stops on „Stai!”, scrolls again, then a loop closes around it („captivi”) ───
const HookIcon: React.FC = () => {
  const t = useT();
  const run = Math.max(0, t - SEG[1] - 0.2);
  const off = 170 * (1 - Math.pow(1 - lin(t, 0, 0.75), 3)) + 40 * run + 7 * run * run;
  const pause = p(t, 0.3, 0.6) * (1 - p(t, SEG[1] - 0.15, SEG[1] + 0.1));
  const loop = p(t, M.captivi - 0.15, M.captivi + 0.7);
  const cols = [B.c.gold, B.c.cream, B.c.sage];
  const tiles = [];
  for (let i = Math.floor(off / 42) - 1; i <= Math.floor(off / 42) + 3; i++) {
    const c = cols[((i % 3) + 3) % 3];
    tiles.push(<rect key={i} x={-26} y={-52 + i * 42 - off} width={52} height={34} rx={5} fill={c} opacity={c === B.c.cream ? 0.85 : 1} />);
  }
  return (
    <g transform="translate(0 -4)">
      <defs><clipPath id="r9hook"><rect x="-26" y="-52" width="52" height="104" rx="7" /></clipPath></defs>
      <g clipPath="url(#r9hook)">{tiles}</g>
      <rect x="-32" y="-58" width="64" height="116" rx="12" {...line(B.c.cream, 4)} />
      {pause > 0 && <g transform="translate(34 44)" opacity={pause}>
        <circle r="22" fill={B.c.gold} />
        <path d="M-6 -9 V9 M6 -9 V9" {...line(B.c.navy, 5)} />
      </g>}
      {loop > 0 && <g transform={`rotate(${-60 + (t - M.captivi) * 36})`}>
        <circle r="74" {...line(B.c.gold, 5)} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - 0.86 * loop} />
        <path d="M-12 -12 L0 0 L-12 12" {...line(B.c.gold, 5)} opacity={p(t, M.captivi + 0.45, M.captivi + 0.7)}
          transform={`rotate(${0.86 * 360}) translate(74 0) rotate(90)`} />
      </g>}
    </g>
  );
};

// ─── 02 · small reward loop: clip nou → recompensă → mai mult, faster and faster (illustrative) ───
const TRK = { x0: 104, x1: 736, y: 44, r: 56 };                              // centred in the 840 px content box
const L1 = TRK.x1 - TRK.x0, ARC = Math.PI * TRK.r, TL = 2 * L1 + 2 * ARC;
const trackPt = (s0: number): [number, number] => {
  let s = ((s0 % TL) + TL) % TL;
  if (s < L1) return [TRK.x0 + s, TRK.y];
  s -= L1;
  if (s < ARC) { const a = -Math.PI / 2 + s / TRK.r; return [TRK.x1 + Math.cos(a) * TRK.r, TRK.y + TRK.r + Math.sin(a) * TRK.r]; }
  s -= ARC;
  if (s < L1) return [TRK.x1 - s, TRK.y + 2 * TRK.r];
  s -= L1; const a = Math.PI / 2 + s / TRK.r; return [TRK.x0 + Math.cos(a) * TRK.r, TRK.y + TRK.r + Math.sin(a) * TRK.r];
};
const LN = [{ x: 160, t: 'clip nou' }, { x: 420, t: 'recompensă' }, { x: 680, t: 'mai mult' }].map((n) => ({ ...n, s: n.x - TRK.x0 }));
const V0 = 330, ACC = 0.16;                                                   // after „mai mult” the runner laps, accelerating
const runS = (t: number) => {
  if (t < M.recompensa) return mix(LN[0].s, LN[1].s, p(t, M.clip1 + 0.25, M.recompensa));
  if (t < M.mult) return mix(LN[1].s, LN[2].s, p(t, M.mult - 0.9, M.mult));
  return LN[2].s + (V0 / ACC) * (Math.exp(ACC * (t - M.mult)) - 1);
};
const lastPass = (t: number, s: number) => {                                  // time of the latest lap over arc-position s (after „mai mult”)
  const d = runS(t) - LN[2].s; if (t < M.mult) return -9;
  const n = Math.floor((d - (s - LN[2].s + TL) % TL) / TL);
  if (n < 0) return -9;
  const target = ((s - LN[2].s + TL) % TL) + n * TL;
  return M.mult + Math.log(1 + (target * ACC) / V0) / ACC;
};
const LoopCard: React.FC<{ e: number }> = ({ e }) => {
  const t = useT();
  const s = SEG[3] + 0.15;
  const track = p(t, s + 0.1, s + 1.0);
  const lab = p(t, M.sistemul - 0.25, M.sistemul + 0.15), dop = p(t, M.dopamina1 - 0.1, M.dopamina1 + 0.3);
  const nk = [p(t, M.clip1 - 0.25, M.clip1 + 0.15), p(t, M.recompensa - 0.2, M.recompensa + 0.2), p(t, M.mult - 0.45, M.mult - 0.05)];
  const clipLit = p(t, M.clip2 - 0.1, M.clip2 + 0.3);
  const runner = p(t, M.clip1 - 0.1, M.clip1 + 0.2);
  const ringAt = Math.max(lastPass(t, LN[1].s), t >= M.recompensa ? M.recompensa : -9), ringAge = t - ringAt;
  const flashAge = t - lastPass(t, LN[0].s);
  return (
    <Card s={s} e={e} top={CARD_TOP} h={286} pad={CARD_PAD}>
      <GoldBar />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 12 }}>
        <span style={{ ...label, color: B.c.sage, ...enter(lab) }}>
          <span style={{ color: colorMix(dop, B.c.sage, B.c.goldDark) }}>Dopamină</span> · sistem de recompensă
        </span>
        <Note k={track} dark />
      </div>
      <svg width={CW} height={180} viewBox={`0 0 ${CW} 180`} style={{ position: 'absolute', left: 40, top: 88 }}>
        <path d={`M${TRK.x0} ${TRK.y} H${TRK.x1} A${TRK.r} ${TRK.r} 0 0 1 ${TRK.x1} ${TRK.y + 2 * TRK.r} H${TRK.x0} A${TRK.r} ${TRK.r} 0 0 1 ${TRK.x0} ${TRK.y}`}
          {...line(B.c.line, 6)} {...dash(track)} />
        {[[(LN[0].x + LN[1].x) / 2, TRK.y, 0], [(LN[1].x + LN[2].x) / 2, TRK.y, 0], [LN[1].x, TRK.y + 2 * TRK.r, 180]].map(([x, y, r], i) => (
          <path key={i} d="M-9 -9 L3 0 L-9 9" {...line(B.c.goldDark, 4)} transform={`translate(${x} ${y}) rotate(${r})`} opacity={p(t, s + 0.8, s + 1.1)} />
        ))}
        {LN.map((n, i) => {
          const k = nk[i];
          const lit = i === 1 ? dop : i === 0 && flashAge >= 0 && flashAge < 0.35 ? 1 - flashAge / 0.35 : 0;   // „clip nou” flashes on every lap
          const fill = colorMix(lit, B.c.navy, B.c.gold), fg = colorMix(lit, B.c.cream, B.c.navy);
          return (
            <g key={i} opacity={k} transform={`translate(${n.x} ${TRK.y}) scale(${mix(0.7, 1, k)})`}>
              {i === 1 && ringAge >= 0 && ringAge < 0.8 && <circle r={26 + 46 * (ringAge / 0.8)} {...line(B.c.gold, 4)} opacity={0.9 * (1 - ringAge / 0.8)} />}
              <circle r="26" fill={fill} />
              {i === 0 && <path d="M-7 -11 L11 0 L-7 11 Z" fill={fg} />}
              {i === 1 && <path d="M0 -13 L3.8 -4.2 L13 -4 L5.8 2 L8.2 11 L0 5.8 L-8.2 11 L-5.8 2 L-13 -4 L-3.8 -4.2 Z" fill={fg} />}
              {i === 2 && <path d="M-10 0 H10 M0 -10 V10" {...line(fg, 4.5)} />}
            </g>
          );
        })}
        {LN.map((n, i) => (
          <text key={i} x={n.x} y={TRK.y + 72} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={27}
            fill={i === 0 ? colorMix(clipLit, B.c.navy, B.c.goldDark) : i === 1 ? colorMix(dop, B.c.navy, B.c.goldDark) : B.c.navy} opacity={nk[i]}>{n.t}</text>
        ))}
        {runner > 0 && [3, 2, 1, 0].map((j) => {
          const [x, y] = trackPt(runS(t - j * 0.03));
          const fast = lin(t, M.mult + 2, M.mult + 6);
          return <circle key={j} cx={x} cy={y} r={11 - j * 2} fill={B.c.gold} opacity={(j ? 0.25 * (4 - j) * fast : 1) * runner} />;
        })}
      </svg>
    </Card>
  );
};

// ─── 03 · full-screen scenes: a phone feed + the brain trying to predict the next clip (illustrative) ───
const PHN = { x: 150, y: 600, w: 340, h: 640, r: 46, inset: 14 };
const SCR = { x: PHN.x + PHN.inset, y: PHN.y + PHN.inset, w: PHN.w - 2 * PHN.inset, h: PHN.h - 2 * PHN.inset };
const PC = { cx: 745, gy: 700, cardX: 600, cardY: 872, cardW: 290, cardH: 220 };
type Swipe = { at: number; kind: number; labelAt?: number };
const accel = (t0: number, t1: number, gaps: number[], kinds: number[]): Swipe[] => {
  const out: Swipe[] = [];
  for (let t = t0, i = 0; t < t1; t += gaps[Math.min(i, gaps.length - 1)], i++) out.push({ at: t, kind: kinds[i % kinds.length] });
  return out;
};
const FEED1: Swipe[] = [
  { at: -99, kind: 4 },
  { at: M.swipe1 - 0.12, kind: 0, labelAt: M.razi - 0.3 },               // „Dai swipe, apare un clip care te face să râzi”
  { at: M.drame - 0.4, kind: 1 }, { at: M.viata - 0.4, kind: 2 }, { at: M.enerveaza - 0.4, kind: 3 },
  ...accel(M.tot2 + 0.05, INS1.e + 0.4, [0.62, 0.5, 0.42, 0.36, 0.32, 0.29, 0.27], [1, 3, 0, 2, 1, 0, 3, 2]),   // „și tot așa. Amestecate continuu.”
];
const FEED2: Swipe[] = [
  { at: -99, kind: 0 },
  { at: M.bulverseaza - 0.35, kind: 1 }, { at: M.reuseste - 0.33, kind: 2 },                                     // the guesses miss
  { at: M.lipit - 0.35, kind: 3 }, { at: M.ecran - 0.1, kind: 0 }, { at: M.swipe3 - 0.3, kind: 2 }, { at: M.peste - 0.2, kind: 1 },
  { at: M.swipe4 - 0.3, kind: 3 }, ...accel(M.swipe4 + 0.15, INS2.e + 0.4, [0.4, 0.36, 0.32], [0, 2, 1, 3]),    // „dând swipe peste swipe”
];
const swipeAt = (list: Swipe[], t: number) => {
  let i = 0;
  for (let j = 0; j < list.length; j++) if (t >= list[j].at) i = j;
  const d = i ? Math.min(0.38, (list[i].at - list[i - 1].at) * 0.7) : 1;
  return { i, k: i ? p(t, list[i].at, list[i].at + d) : 1 };
};
const ClipPanel: React.FC<{ sw: Swipe; y: number; t: number }> = ({ sw, y, t }) => {
  const K = KINDS[sw.kind];
  const lk = sw.labelAt !== undefined ? p(t, sw.labelAt, sw.labelAt + 0.3) : 1;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: SCR.w, height: SCR.h, background: K.bg }}>
      <svg width={SCR.w} height={260} viewBox={`${-SCR.w / 2} -130 ${SCR.w} 260`} style={{ position: 'absolute', left: 0, top: 150 }}>
        <g transform="scale(1.45)"><Glyph kind={sw.kind} color={K.fg} w={5} /></g>
      </svg>
      {K.label ? <div style={{ position: 'absolute', left: 0, width: SCR.w, top: 420, textAlign: 'center', ...sans(40, K.fg), opacity: lk }}>{K.label}</div>
        : <div style={{ position: 'absolute', left: 66, top: 432 }}>
          <div style={{ width: 180, height: 14, borderRadius: 7, background: B.c.navy, opacity: 0.18 }} />
          <div style={{ width: 120, height: 14, borderRadius: 7, background: B.c.navy, opacity: 0.18, marginTop: 14 }} />
        </div>}
    </div>
  );
};
const Phone: React.FC<{ list: Swipe[]; k: number }> = ({ list, k }) => {
  const t = useT();
  const { i, k: sk } = swipeAt(list, t);
  return (
    <div style={{ position: 'absolute', left: PHN.x, top: PHN.y, width: PHN.w, height: PHN.h, ...enter(k) }}>
      <div style={{ position: 'absolute', left: PHN.inset, top: PHN.inset, width: SCR.w, height: SCR.h, borderRadius: PHN.r - PHN.inset, overflow: 'hidden', background: B.c.navy }}>
        {i > 0 && sk < 1 && <ClipPanel sw={list[i - 1]} y={-sk * SCR.h} t={t} />}
        <ClipPanel sw={list[i]} y={(1 - sk) * SCR.h} t={t} />
      </div>
      <div style={{ position: 'absolute', inset: 0, borderRadius: PHN.r, border: `5px solid ${B.c.cream}`, boxSizing: 'border-box' }} />
    </div>
  );
};
const NET = [[0, -52], [46, -24], [44, 28], [0, 52], [-46, 26], [-44, -26]];
const BrainNet: React.FC<{ k: number }> = ({ k }) => (
  <g>
    {NET.map(([x, y], i) => {
      const [x2, y2] = NET[(i + 1) % NET.length];
      return <g key={i}>
        <path d={`M0 0 L${x} ${y}`} {...line(B.c.gold, 3)} {...dash(k)} opacity={0.8} />
        <path d={`M${x} ${y} L${x2} ${y2}`} {...line(B.c.gold, 3)} {...dash(k)} opacity={0.45} />
        <circle cx={x} cy={y} r="8" fill={B.c.cream} opacity={k} />
      </g>;
    })}
    <circle r="13" fill={B.c.gold} opacity={k} />
  </g>
);
type Guess = { a: number; b: number; kind: number; miss: number };
const GuessColumn: React.FC<{ s: number; out: number; guesses: Guess[]; qAt: number; capAt: number }> = ({ s, out, guesses, qAt, capAt }) => {
  const t = useT();
  const vis = 1 - p(t, out - 0.1, out + 0.3);
  if (vis <= 0) return null;
  const net = p(t, s + 0.3, s + 1.1), arrow = p(t, s + 0.8, s + 1.3), card = p(t, qAt - 0.15, qAt + 0.3), cap = p(t, capAt - 0.15, capAt + 0.3);
  const qk = guesses.reduce((k, x) => k * (1 - Math.min(p(t, x.a - 0.1, x.a + 0.1), 1 - p(t, x.b, x.b + 0.2))), card);   // „?” only between guesses
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: vis }}>
      <svg width={W} height={1300} viewBox={`0 0 ${W} 1300`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g transform={`translate(${PC.cx} ${PC.gy})`}><BrainNet k={net} /></g>
        <path d={`M${PC.cx} ${PC.gy + 104} V${PC.cardY - 18}`} {...line(B.c.gold, 4)} strokeDasharray="2 11" opacity={arrow} />
        <path d={`M${PC.cx - 11} ${PC.cardY - 28} L${PC.cx} ${PC.cardY - 16} L${PC.cx + 11} ${PC.cardY - 28}`} {...line(B.c.gold, 4)} opacity={arrow} />
        <rect x={PC.cardX} y={PC.cardY} width={PC.cardW} height={PC.cardH} rx={24} fill="none" stroke={B.c.gold} strokeWidth={4} strokeDasharray="16 11"
          opacity={card} />
      </svg>
      <div style={{ position: 'absolute', left: PC.cx - 160, width: 320, top: PC.gy + 66, textAlign: 'center', ...sans(26, B.c.cream, 400), opacity: 0.8 * net }}>
        creierul tău
      </div>
      <div style={{ position: 'absolute', left: PC.cardX, width: PC.cardW, top: PC.cardY + 18, textAlign: 'center', ...display(150, B.c.gold), opacity: qk }}>?</div>
      {guesses.map((x, i) => {
        const k = Math.min(p(t, x.a, x.a + 0.3), 1 - p(t, x.b - 0.25, x.b));
        if (k <= 0) return null;
        const miss = p(t, x.miss, x.miss + 0.35);
        return (
          <div key={i} style={{ position: 'absolute', left: PC.cardX, top: PC.cardY, width: PC.cardW, height: PC.cardH, ...enter(k) }}>
            <svg width={PC.cardW} height={120} viewBox={`${-PC.cardW / 2} -60 ${PC.cardW} 120`} style={{ position: 'absolute', left: 0, top: 18, opacity: mix(1, 0.45, miss) }}>
              <g transform="scale(0.9)"><Glyph kind={x.kind} color={B.c.cream} w={5} /></g>
            </svg>
            <div style={{ position: 'absolute', left: 0, width: PC.cardW, top: 144, textAlign: 'center' }}>
              <span style={{ ...sans(36, B.c.cream), position: 'relative', opacity: mix(1, 0.45, miss) }}>
                {KINDS[x.kind].label}?
                {miss > 0 && <span style={{ position: 'absolute', left: -6, top: '54%', height: 5, marginTop: -2.5, borderRadius: 3,
                  width: `calc(${miss} * (100% + 12px))`, background: B.c.gold }} />}
              </span>
            </div>
            {miss > 0 && <div style={{ position: 'absolute', right: -26, top: -26 }}><IconCross k={miss} size={58} color={B.c.gold} /></div>}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: PC.cardX - 40, width: PC.cardW + 80, top: PC.cardY + PC.cardH + 26, textAlign: 'center', ...sans(34, B.c.gold),
        ...enter(cap) }}>ce urmează?</div>
    </div>
  );
};
const SceneTitle: React.FC<{ a: number; b: number; l1: React.ReactNode; l2?: React.ReactNode; sub?: string; subAt?: number }> = ({ a, b, l1, l2, sub, subAt = 99 }) => {
  const t = useT();
  const k = Math.min(p(t, a, a + 0.35), 1 - p(t, b, b + 0.3));
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 64, width: W - 128, top: 300, textAlign: 'center', ...enter(k) }}>
      <div style={display(84)}>{l1}</div>
      {l2 && <div style={display(84)}>{l2}</div>}
      {sub && <div style={{ ...sans(36, B.c.gold), marginTop: 16, ...enter(p(t, subAt - 0.1, subAt + 0.3)) }}>{sub}</div>}
    </div>
  );
};
const Gold: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const t = useT();
  return <span style={{ color: colorMix(p(t, at - 0.05, at + 0.3), B.c.cream, B.c.gold) }}>{children}</span>;
};

const ScenePredict: React.FC = () => {
  const t = useT();
  const s = INS1.s + 0.2;
  return (
    <AbsoluteFill>
      <SceneTitle a={s} b={M.feed - 0.3} l1="O mașină de" l2={<Gold at={M.predictie}>predicție</Gold>} />
      <SceneTitle a={M.feed - 0.2} b={M.amestecate - 0.3} l1="Feed-ul tău" />
      <SceneTitle a={M.amestecate - 0.2} b={99} l1="Amestecate" l2={<Gold at={M.continuu}>continuu</Gold>} />
      <Phone list={FEED1} k={p(t, s + 0.15, s + 0.55)} />
      <GuessColumn s={s} out={99} guesses={[]} qAt={M.predictie} capAt={M.continuare - 0.9} />
      <Note k={p(t, s + 0.6, s + 1.0)} style={{ position: 'absolute', left: 0, width: W, top: PHN.y + PHN.h + 34, textAlign: 'center' }} />
    </AbsoluteFill>
  );
};

// swipe gesture beside the phone while „te ține lipit de ecran, dând swipe peste swipe”
const SwipeHint: React.FC<{ from: number }> = ({ from }) => {
  const t = useT();
  const k = p(t, from, from + 0.4);
  if (k <= 0) return null;
  const hits = FEED2.filter((x) => x.at >= from - 0.4 && x.at <= t).map((x) => x.at);
  const last = hits.length ? hits[hits.length - 1] : -9, u = lin(t, last, last + 0.4);
  return (
    <svg width={W} height={1300} viewBox={`0 0 ${W} 1300`} style={{ position: 'absolute', left: 0, top: 0, opacity: k }}>
      {[0, 1, 2].map((j) => {
        const y = 1010 - j * 64, glow = Math.max(0, 1 - Math.abs(u * 3 - j - 0.5) * 1.2);
        return <path key={j} d={`M${PC.cx - 40} ${y + 18} L${PC.cx} ${y - 18} L${PC.cx + 40} ${y + 18}`} {...line(B.c.gold, 7)} opacity={0.3 + 0.7 * glow} />;
      })}
      {u < 1 && last > 0 && <circle cx={PC.cx} cy={mix(1100, 780, u)} r={22} {...line(B.c.cream, 4)} opacity={Math.sin(u * Math.PI)} />}
    </svg>
  );
};
const SceneMiss: React.FC = () => {
  const t = useT();
  const s = INS2.s + 0.2;
  const guesses: Guess[] = [
    { a: s + 0.45, b: M.pentru1 - 0.25, kind: 0, miss: M.bulverseaza + 0.05 },
    { a: M.pentru1 + 0.35, b: M.asa2 - 0.15, kind: 1, miss: M.reuseste + 0.05 },
  ];
  return (
    <AbsoluteFill>
      <SceneTitle a={s} b={M.pentru1 - 0.3} l1="Creierul se" l2={<Gold at={M.bulverseaza}>bulversează</Gold>} />
      <SceneTitle a={M.pentru1 - 0.2} b={M.asa2 - 0.3} l1="Vrea să știe" l2="ce urmează…" sub="dar nu reușește" subAt={M.dar_nu} />
      <SceneTitle a={M.asa2 - 0.2} b={99} l1="Lipit de ecran" sub="swipe peste swipe" subAt={M.swipe3 - 0.1} />
      <Phone list={FEED2} k={p(t, s + 0.15, s + 0.55)} />
      <GuessColumn s={s - 0.3} out={M.asa2 - 0.2} guesses={guesses} qAt={s + 0.1} capAt={s + 0.2} />
      <SwipeHint from={M.asa2 + 0.15} />
      <Note k={p(t, s + 0.6, s + 1.0)} style={{ position: 'absolute', left: 0, width: W, top: PHN.y + PHN.h + 34, textAlign: 'center' }} />
    </AbsoluteFill>
  );
};

// ─── 04 · „Cu fiecare swipe… caută următorul stimul, înainte să-l proceseze bine pe cel de dinainte” ───
const ST = { s: SEG[18] + 0.25, e: SEG[21] - 0.2, tile: 104, pitch: 140, gaze: 560 };
const StimulusCard: React.FC = () => {
  const t = useT();
  const u = Math.max(0, t - ST.s), off = 105 * u + 7 * u * u;
  const frame = p(t, M.urmatorul - 0.25, M.urmatorul + 0.15), prev = p(t, M.dinainte - 0.5, M.dinainte - 0.1), conv = p(t, ST.s + 0.1, ST.s + 0.5);
  // the gaze frame sits on the next tile to the right of GAZE and jumps ahead (0.25 s) as soon as that tile passes it
  const phi = (off + ST.gaze - 40) / ST.pitch, j = Math.floor(phi) + 1, since = ((phi % 1) * ST.pitch) / (105 + 14 * u);
  const gx = 40 + j * ST.pitch - off - ST.pitch * (1 - p(since, 0, 0.25));
  const tiles = [];
  for (let i = Math.floor(off / ST.pitch) - 2; i <= Math.floor(off / ST.pitch) + 7; i++) {    // the strip is full from the first frame
    const x = 40 + i * ST.pitch - off;
    if (x > CW || x < -ST.tile - 10) continue;
    const kind = ((i % 4) + 4) % 4, K = KINDS[kind];
    const fill = 0.62 * (1 - lin(x, 250, ST.gaze - 20));                             // processing starts after it leaves the gaze frame, never completes
    const fade = lin(x, -ST.tile, 40) * (1 - lin(x, CW - ST.tile, CW));            // fades in at the right edge, out at the left
    tiles.push(
      <g key={i} transform={`translate(${x} 8)`} opacity={fade}>
        <rect width={ST.tile} height={ST.tile} rx={18} fill={K.bg} />
        <g transform={`translate(${ST.tile / 2} ${ST.tile / 2}) scale(0.62)`}><Glyph kind={kind} color={K.fg} w={6} /></g>
        <rect y={ST.tile + 14} width={ST.tile} height={9} rx={4.5} fill={B.c.line} />
        {fill > 0 && <rect y={ST.tile + 14} width={ST.tile * fill} height={9} rx={4.5} fill={B.c.goldDark} />}
      </g>,
    );
  }
  return (
    <Card s={ST.s} e={ST.e} top={CARD_TOP} h={300} pad={CARD_PAD}>
      <GoldBar />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 12 }}>
        <span style={{ ...label, color: B.c.sage }}>Cu fiecare swipe</span>
        <Note k={conv} dark />
      </div>
      <svg width={CW} height={150} viewBox={`0 0 ${CW} 150`} style={{ position: 'absolute', left: 40, top: 86, opacity: conv }}>
        {tiles}
        <rect x={gx - 14} y={-4} width={ST.tile + 28} height={ST.tile + 24} rx={24} {...line(B.c.gold, 5)} {...dash(frame)} />
      </svg>
      <div style={{ position: 'absolute', left: 40, bottom: 24, ...sans(27, B.c.charcoal), ...enter(prev) }}>cel de dinainte</div>
      <div style={{ position: 'absolute', right: 72, bottom: 24, ...sans(27, B.c.goldDark), ...enter(frame) }}>următorul stimul</div>
    </Card>
  );
};

// ─── 05 · „Se poate îmbunătăți?” → antrenament prin neurofeedback: agitații → liniște (illustrative wave) ───
const CalmCard: React.FC = () => {
  const t = useT();
  const s = SEG[25] + 0.1, e = M.te_ast - 0.25;
  const swap = M.neurofeedback - 0.15;
  const a = 1 - p(t, swap - 0.2, swap + 0.1), b = p(t, swap, swap + 0.35), nf = p(t, M.neurofeedback - 0.05, M.neurofeedback + 0.3);
  const calm = p(t, M.linisteasca - 0.2, M.linisteasca + 1.0), focus = p(t, M.concentreze - 0.1, M.concentreze + 0.4);
  const ag = p(t, M.agitatii - 0.15, M.agitatii + 0.25), no = p(t, M.noutati - 0.15, M.noutati + 0.25);
  const li = p(t, M.linisteasca - 0.1, M.linisteasca + 0.3), co = p(t, M.concentreze - 0.1, M.concentreze + 0.3);
  const wave = p(t, s + 0.2, s + 0.9);
  const amp = mix(30, 13, calm);
  let d = '';
  for (let x = 0; x <= CW; x += 5) {
    const noise = 30 * (0.5 * Math.sin(x * 0.19 + t * 12) + 0.3 * Math.sin(x * 0.51 - t * 16) + 0.2 * Math.sin(x * 1.27 + t * 21));
    const smooth = amp * Math.sin((x / CW) * Math.PI * 4 - t * 2.0);
    d += `${x ? 'L' : 'M'}${x} ${(60 + mix(noise, smooth, calm)).toFixed(1)} `;
  }
  const fx = CW / 2, fy = 60 + amp * Math.sin(Math.PI * 2 - t * 2.0);
  return (
    <Card s={s} e={e} top={CARD_TOP} h={300} pad={CARD_PAD}>
      <GoldBar />
      <Note k={wave} dark style={{ position: 'absolute', right: 72, top: 22 }} />
      <div style={{ position: 'relative', marginTop: 16, height: 56 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, ...display(48, B.c.navy), opacity: a }}>Se poate îmbunătăți?</div>
        <div style={{ position: 'absolute', left: 0, top: 0, ...display(48, B.c.navy), ...enter(b) }}>
          Antrenament prin <span style={{ color: colorMix(nf, B.c.navy, B.c.goldDark) }}>neurofeedback</span>
        </div>
      </div>
      <svg width={CW} height={120} viewBox={`0 0 ${CW} 120`} style={{ position: 'absolute', left: 40, top: 112, opacity: wave }}>
        <path d={d} {...line(colorMix(calm, B.c.navy, B.c.gold), 5)} />
        {focus > 0 && <circle cx={fx} cy={fy} r={mix(4, 13, focus)} fill={B.c.goldDark} opacity={focus} />}
      </svg>
      <div style={{ position: 'absolute', left: 40, bottom: 24, ...sans(27, B.c.charcoal), opacity: mix(1, 0.45, calm) }}>
        <span style={{ opacity: ag }}>agitații</span><span style={{ opacity: no }}> · noutăți</span>
      </div>
      <div style={{ position: 'absolute', right: 72, bottom: 24, ...sans(27, B.c.goldDark) }}>
        <span style={{ opacity: li }}>liniște</span><span style={{ opacity: co }}> · concentrare</span>
      </div>
    </Card>
  );
};

export const R9: React.FC<{ variant: 'full' | 'ad' }> = ({ variant }) => {
  useFonts();
  const frame = useCurrentFrame();
  const end = variant === 'ad' ? R9_AD_END : R9_VIDEO_END;
  const footage = <Footage src="r9.mp4" cams={CAMS} videoEnd={R9_VIDEO_END} />;
  return (
    <AbsoluteFill style={{ background: B.c.navy }}>
      {variant === 'ad' && frame >= AD_LAST ? <Freeze frame={AD_LAST}>{footage}</Freeze> : footage}
      <TopCard hideAt={SEG[3] - 0.1} size={80} icon={<HookIcon />} phases={[
        { in: -0.4, out: SEG[1] - 0.05, lines: [['Stai!'], ['Nu', 'da', 'scroll', 'încă!']], gold: { 'Stai!': -1 } },
        { in: SEG[1] - 0.02, out: M.atat1 - 0.12, lines: [['De', 'ce', 'ne', 'ține'], ['aplicația', 'asta']] },
        { in: M.atat1 - 0.06, out: 99, lines: [['atât', 'de'], ['captivi?']], gold: { 'captivi?': M.captivi } },
      ]} />
      <LoopCard e={variant === 'ad' ? R9_AD_END + 0.5 : SEG[8] - 0.1} />
      {variant === 'full' && <>
        <Insert s={INS1.s} e={INS1.e}><ScenePredict /></Insert>
        <StimulusCard />
        <Insert s={INS2.s} e={INS2.e}><SceneMiss /></Insert>
        <CalmCard />
        <ClinicPill s={M.te_ast - 0.1} s2={M.synaptica} />
      </>}
      <Subtitles phrases={PH} navy={[[INS1.s + 0.2, INS1.e], [INS2.s + 0.2, INS2.e]]} hideFrom={end} />
      <EndCard s={end} />
    </AbsoluteFill>
  );
};

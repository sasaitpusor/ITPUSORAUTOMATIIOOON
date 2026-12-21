// „Drumuri de zi cu zi” · Episodul 03 „O zi pe scaun”: INTERNAL DRAFT, not for publishing.
// Script and shot table: video/synaptica-anim/docs/Episoade02_03_scripturi.md (checked for the law, the science and the
// language before the voice was generated). Timing from tools/build_voice_series.py → src/anim/ep03_timing.json.
// Story: we sit all day, the brain does not; it is about 2% of body weight and uses about a fifth of the body's energy,
// even at rest (Raichle & Gusnard 2002). On the chair we take small decisions; the bead (attention) has a limit and
// takes them one at a time (Marois & Ivanoff 2005), the others wait. Then the refrain: the road it took most often is
// beaten (warm charcoal, never gold). The teaser is neutral („Urmează: episodul patru.”), with no promise.
// The episode's one gesture: a gold moon hidden on the sage pond in the recap wide shot only (never the pillar shot).
// Assets: public/anim_test, public/anim_pilot, public/anim_ep23 (gitignored).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { B, H, W } from '../brand';
import { Subtitles, Word, mix, p, useFonts, useT } from '../lib';
import { EndCardSeries } from './Pilot01';
import TIMING from './ep03_timing.json';
import {
  Bead, CHAIR, CHAIR_PLACE, CHAR, Cam, Chip, CreamWipe, Cutout, DARK, Draft, END_PROPS, FEATHER, FULL, FULLP, HookCard, Hud, Layer,
  LidShot, Pencil, Pt, QUOTE, QuoteCard, ROUTE02, Ring, StingCard, TeaserCard, at, camMix, camStyle, camXf, keys, makeTiming, pathD,
  sample, sine, toScreen,
} from './series';

const { st, en, wd, phrase, cues } = makeTiming(TIMING);
const { W1, W2, CARD, END } = cues;
export const EP03_END = END;

// the lid lifts off the model and later slides back over it: the two cross, the frame is never empty cream (QA 21 Dec)
const LID_UP = W1 + 1.2, M_IN = W1 + 1.2, MOON_IN = W1 + 1.8;
const C3 = st('L3'), C4 = st('L4'), C5 = st('L5'), C6 = st('L6'), C7 = st('L7'), C8 = st('L8'), C9 = st('L9'), C10 = st('L10');
const Q = en('L10') + 0.05, C12 = st('L12'), C13 = st('L13'), C14 = st('L14');
const LID_DOWN = C14 + 1.0;

// ─── geometry: the chair (revealed in the 02 teaser) on the white tissue, the day's road leftwards, three forks ──
const J3: Pt = [620, 816];
const SEAT: Pt = [CHAIR_PLACE[0], CHAIR_PLACE[1] - 12];          // where the bead rests on the chair (L3)
const dayC = sample([[CHAIR_PLACE[0], CHAIR_PLACE[1]], [714, 800], [690, 810], [655, 818], J3, [590, 812], [560, 820], [535, 840], [515, 865]]);
const U_J3 = (() => { let b = 0, bd = 1e9; dayC.pts.forEach(([x, y], i) => { const d = Math.hypot(x - J3[0], y - J3[1]); if (d < bd) { bd = d; b = i; } }); return dayC.len[b] / dayC.total; })();
const PROPS = [
  { src: 'anim_pilot/envelope.png', x: 497, y: 758, w: 62, h: 46, road: [J3, [585, 800], [548, 784], [515, 770]] as Pt[] },
  { src: 'anim_pilot/bell.png', x: 552, y: 700, w: 46, h: 52, road: [J3, [610, 780], [599, 752], [586, 728]] as Pt[] },
  { src: 'anim_pilot/calendar.png', x: 578, y: 892, w: 50, h: 52, road: [J3, [612, 846], [596, 868], [584, 876]] as Pt[] },
];
const forkC = PROPS.map((q) => sample(q.road));
const routeC = sample(ROUTE02);
const MOON = { x: 664, y: 636, w: 40, h: 41 };

// bead path: L3 rests on the seat; L4 runs the day's road out and back twice; L5–L6 waits at the junction;
// L7 takes the forks one at a time (envelope, then bell); L8 back at the junction; L9 three trips to the envelope.
type Seg = { a: number; b: number; c: ReturnType<typeof sample>; u0: number; u1: number };
const D1 = wd('L4', 'folosește'), D2 = wd('L4', 'chiar');
const T_LE = wd('L7', 'le');
const ENV_AT = T_LE + 0.3, BELL_AT = T_LE + 2.05;               // when the bead reaches the envelope, then the bell
const SEGS: Seg[] = [
  { a: D1, b: D1 + 1.3, c: dayC, u0: 0, u1: 1 },
  { a: D1 + 1.4, b: D2 - 0.1, c: dayC, u0: 1, u1: 0 },
  { a: D2, b: D2 + 1.0, c: dayC, u0: 0, u1: U_J3 },
  { a: T_LE - 0.5, b: ENV_AT, c: forkC[0], u0: 0, u1: 1 },
  { a: T_LE + 0.4, b: T_LE + 1.15, c: forkC[0], u0: 1, u1: 0 },
  { a: T_LE + 1.2, b: BELL_AT, c: forkC[1], u0: 0, u1: 1 },
  { a: C8 + 1.3, b: C8 + 2.1, c: forkC[1], u0: 1, u1: 0 },
];
// the refrain: two calm round trips to the envelope (≈ 0.85 s a leg), then the merge and the widening carry „lărgește”
const TRIPS: Array<[number, number]> = [[C9 + 0.17, C9 + 1.97], [C9 + 2.12, C9 + 3.92]];
TRIPS.forEach(([a, b]) => { const m = (a + b) / 2; SEGS.push({ a, b: m - 0.05, c: forkC[0], u0: 0, u1: 1 }, { a: m + 0.05, b, c: forkC[0], u0: 1, u1: 0 }); });
SEGS.forEach((g, i) => { if (i > 0 && g.a < SEGS[i - 1].b) throw new Error(`Ep03: bead segment ${i} starts before segment ${i - 1} ends`); });
const beadAt = (t: number): Pt => {
  let last = SEGS[0];
  for (const s of SEGS) {
    if (t < s.a) break;
    last = s;
    if (t < s.b) { const [x, y] = at(s.c, mix(s.u0, s.u1, p(t, s.a, s.b, sine))); return [x, y - 12]; }
  }
  if (t < SEGS[0].a) return SEAT;
  const [x, y] = at(last.c, last.u1);
  return [x, y - 12];
};
const DOTS = Math.round(forkC[0].total / 7);
const trailReached = (t: number) => {
  let r = 0;
  TRIPS.forEach(([a, b]) => { if (t >= a) r = Math.max(r, p(t, a, (a + b) / 2 - 0.05, sine)); });
  return r;
};
const passes = (t: number) => TRIPS.filter(([, b]) => t >= b).length;

// ─── camera ───────────────────────────────────────────────────────────────────
const camR = (t: number): Cam => ({ ...FULLP, s: FULLP.s * (1 + 0.03 * p(t, M_IN, C3, sine)) });
const cam3 = (t: number): Cam => ({ ax: CHAIR_PLACE[0], ay: CHAIR_PLACE[1], cx: 540, cy: 1060, s: 2.4 * (1 + 0.03 * p(t, C3, C4, sine)) });
const MID: Cam = { ax: 630, ay: 815, cx: 540, cy: 1040, s: 1.9 };
const cam4 = (t: number): Cam => {
  const c = camMix(cam3(C4), MID, p(t, C4, C4 + 1.2, sine));
  return { ...c, s: c.s * (1 + 0.02 * p(t, C4 + 1.2, C5, sine)) };
};
const FORKS: Cam = { ax: 575, ay: 800, cx: 540, cy: 1030, s: 2.0 };
const cam5 = (t: number): Cam => camMix(cam4(C5), { ...FORKS, s: FORKS.s * (1 + 0.03 * p(t, C5, C7, sine)) }, p(t, C5, C5 + 0.9, sine));
const cam7 = (t: number): Cam => camMix(cam5(C7), { ...FORKS, ax: 570, ay: 790, s: 2.1 * (1 + 0.03 * p(t, C7, C9, sine)) }, p(t, C7, C7 + 1.4, sine));
const cam9 = (t: number): Cam => camMix(cam7(C9), { ax: 560, ay: 790, cx: 540, cy: 1030, s: 2.2 * (1 + 0.03 * p(t, C9, Q, sine)) }, p(t, C9, C9 + 1.4, sine));
const cam11 = (t: number, punchAt: number): Cam => {
  const c = camMix(cam9(Q), FULLP, p(t, Q, Q + 1.0, sine));
  return { ...c, s: c.s * (1 + 0.04 * p(t, punchAt, punchAt + 0.3)) };
};
const cam12 = (t: number): Cam => ({ ax: 640, ay: 810, cx: 540, cy: 1040, s: 1.7 * (1 + 0.03 * p(t, C12, C13 + 0.3, sine)) });
const cam13 = (t: number): Cam => camMix(cam12(C13), { ax: 500 + 60 * p(t, C13, C14, sine), ay: 1000, cx: 540, cy: 1060, s: 1.25 }, p(t, C13, C13 + 1.2, sine));
const cam14 = (t: number): Cam => ({ ...FULLP, s: FULLP.s * mix(1, 0.96, p(t, C14, C14 + 1.3, sine)) });
const PUNCH = wd('L11', 'voință');
const layers = (t: number): Layer[] => {
  if (t < C3) return [{ cam: camR(t), o: 1, shrink: true }];
  if (t < C4) return [{ cam: cam3(t), o: 1 }];
  if (t < C5) return [{ cam: cam4(t), o: 1 }];
  if (t < C7) return [{ cam: cam5(t), o: 1 }];
  if (t < C9) return [{ cam: cam7(t), o: 1 }];
  if (t < Q) return [{ cam: cam9(t), o: 1 }];
  if (t < C12) return [{ cam: cam11(t, PUNCH), o: 1, shrink: true }];
  if (t < C13) return [{ cam: cam12(t), o: 1 }];
  if (t < C14) return [{ cam: cam13(t), o: 1 }];
  return [{ cam: cam14(t), o: 1, shrink: true }];
};

// ─── hook: the chair at the desk, still; the bead loops restlessly over the navy sheet („Creierul, nu.”) ────────
const HOOK_CHAIR = { x: 318, y: 1212, w: 272, h: 427 };
const SHEET_C: Pt = [537, 774];
const BEAD_IN = wd('L2', 'Creierul') - 0.35;
const HookShot: React.FC<{ t: number }> = ({ t }) => {
  const c: Cam = { ...FULL, s: 1 + 0.03 * p(t, 0, W1 + 0.45, sine) };
  const k = p(t, BEAD_IN, BEAD_IN + 0.3), u = Math.max(0, t - BEAD_IN) * 2.6;
  const bx = SHEET_C[0] + 92 * Math.sin(u) * Math.cos(u * 0.37), by = SHEET_C[1] + 34 * Math.sin(u * 1.7 + 0.6);
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c)}>
        <Img src={staticFile('anim_ep23/hook03.jpg')} style={{ width: W, height: H }} />
        <div style={{ position: 'absolute', left: HOOK_CHAIR.x - 40, top: HOOK_CHAIR.y + HOOK_CHAIR.h * 0.36, width: HOOK_CHAIR.w * 1.25, height: HOOK_CHAIR.h * 0.2,
          borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(59,54,49,0.22), rgba(59,54,49,0))', transform: 'skewX(-38deg) rotate(4deg)', transformOrigin: '20% 50%' }} />
        <Cutout src="anim_ep23/chair.png" {...HOOK_CHAIR} />
        {k > 0 && <Bead at={[bx, by]} size={58} o={k} />}
      </div>
    </AbsoluteFill>
  );
};

// ─── the model ────────────────────────────────────────────────────────────────
const ModelView: React.FC<{ t: number; L: Layer; chips: boolean }> = ({ t, L, chips }) => {
  const c = L.cam, sh = !!L.shrink, sEff = camXf(c, sh).s, px = 1 / sEff;
  const recap = Math.min(p(t, st('R') - 0.1, st('R') + 0.7), 1 - p(t, C3 - 0.2, C3));
  const moon = Math.min(p(t, MOON_IN, MOON_IN + 0.5, sine), 1 - p(t, C3 - 0.25, C3));
  const day = p(t, D1 - 0.1, D1 + 1.2), dayO = 1 - 0.55 * p(t, C5, C5 + 0.6);
  const forkK = PROPS.map((_, i) => p(t, wd('L5', 'decizii') - 0.2 + 0.25 * i, wd('L5', 'decizii') + 0.4 + 0.25 * i));
  const propK = PROPS.map((_, i) => p(t, wd('L5', 'decizii') + 0.1 + 0.25 * i, wd('L5', 'decizii') + 0.4 + 0.25 * i));
  const ring6 = [[PROPS[0].x, PROPS[0].y, 40, wd('L6', 'citim')], [PROPS[2].x, PROPS[2].y, 40, wd('L6', 'mâine')], [J3[0], J3[1], 30, wd('L6', 'întâi')]] as const;
  // waiting rings (thin pencil) on the props the bead has not reached yet, from „limită” to the refrain
  const wait0 = wd('L7', 'limită');
  const waitK = (i: number) => {
    const on = p(t, wait0 + 0.1 * i, wait0 + 0.3 + 0.1 * i);
    const off = i === 0 ? p(t, ENV_AT - 0.1, ENV_AT + 0.1) : i === 1 ? p(t, BELL_AT - 0.1, BELL_AT + 0.1) : 0;   // as the bead arrives
    return Math.min(on, 1 - off) * (1 - p(t, C9 - 0.2, C9 + 0.1));
  };
  const pulse = (i: number) => 1 + 0.12 * Math.max(0, Math.sin((t - C8) * 7 + i)) * p(t, C8, C8 + 0.3) * (1 - p(t, en('L8'), en('L8') + 0.3));
  const reached = trailReached(t), n = passes(t);
  const merge = p(t, C10 + 0.2, C10 + 0.5), lineW = mix(4, 10, p(t, C10 + 0.2, C10 + 1.6)) * px;
  const dotO = Math.min(1, 0.45 + 0.18 * n) * (1 - merge);
  // the bead keeps ≥ 40 px on screen in close shots, ≥ 26 px in the whole-plate shots (as in 02)
  const bead = beadAt(t), beadK = p(t, C3 + 0.2, C3 + 0.5), bs = Math.max(sh ? 26 : 40, 22 * sEff) * px;
  // the refrain: the pencil fork to the envelope thins from L9 so the dotted trail reads on top of it
  const thin = p(t, C9 - 0.1, C9 + 0.3, sine);
  const chipW = Math.min(p(t, wd('L3', 'cântărește'), wd('L3', 'cântărește') + 0.35), 1 - p(t, wd('L4', 'cincime') - 0.3, wd('L4', 'cincime')));
  const chipE = Math.min(p(t, wd('L4', 'cincime'), wd('L4', 'cincime') + 0.35), 1 - p(t, C5 - 0.2, C5 + 0.1));
  const chipM = Math.min(p(t, C7, C7 + 0.35), 1 - p(t, wd('L7', 'limită') - 0.2, wd('L7', 'limită') + 0.1));
  const chipB = Math.min(p(t, wd('L10', 'bătut'), wd('L10', 'bătut') + 0.35), 1 - p(t, Q - 0.2, Q + 0.1));
  const chairS = toScreen(c, [CHAIR_PLACE[0], CHAIR_PLACE[1] - CHAIR.h / 2], sh);
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c, sh)}>
        <Img src={staticFile('anim_test/M1.jpg')} style={{ width: W, height: H, ...FEATHER }} />
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {recap > 0 && <Pencil c={routeC} k={p(t, M_IN + 0.1, M_IN + 1.0, sine)} px={px} o={0.75 * recap} />}
          {day > 0 && <path d={pathD(dayC)} fill="none" stroke={DARK} strokeWidth={7 * px} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - day} opacity={dayO} />}
          {forkC.map((fc, i) => (i === 0 && merge > 0 ? null : <Pencil key={i} c={fc} k={forkK[i]} px={px} o={i === 0 ? mix(0.95, 0.35, thin) : 0.95} w={i === 0 ? mix(5, 2, thin) : 5} />))}
          {dotO > 0 && Array.from({ length: DOTS }, (_, i) => {
            const u = (i + 0.5) / DOTS;
            if (u > reached) return null;
            const [x, y] = at(forkC[0], u);
            return <circle key={i} cx={x} cy={y} r={3.5 * px} fill={CHAR} opacity={dotO} />;
          })}
          {merge > 0 && <path d={pathD(forkC[0])} fill="none" stroke={CHAR} strokeWidth={lineW} strokeLinecap="round" strokeLinejoin="round" opacity={merge} />}
          {t >= C6 && t < C7 + 0.4 && ring6.map(([x, y, r, w], j) => (
            <Ring key={j} x={x} y={y} r={r} k={p(t, w - 0.05, w + 0.3)} o={1 - p(t, C7, C7 + 0.3)} px={px} />
          ))}
          {t >= wait0 && t < C9 + 0.1 && PROPS.map((q, i) => {
            const k = waitK(i);
            return k > 0 ? <circle key={i} cx={q.x} cy={q.y} r={34 * pulse(i)} fill="none" stroke={CHAR} strokeWidth={2.5 * px}
              strokeDasharray={`${6 * px} ${6 * px}`} opacity={0.8 * k} /> : null;
          })}
        </svg>
        {/* hidden: the moon, only in the recap wide shot (never in the pillar shot) */}
        {moon > 0 && t < C3 && <Cutout src="anim_ep23/moon.png" {...MOON} o={moon} />}
        {t >= M_IN && <Cutout src="anim_ep23/chair.png" x={CHAIR_PLACE[0]} y={CHAIR_PLACE[1] - 6} {...CHAIR} />}
        {PROPS.map((q, i) => propK[i] > 0 && <Cutout key={i} src={q.src} x={q.x} y={q.y} w={q.w} h={q.h} o={propK[i]} lift={(1 - propK[i]) * 12 * px} />)}
        {beadK > 0 && <Bead at={bead} size={bs} o={beadK} />}
      </div>
      {chips && chipW > 0 && <Chip x={chairS[0]} y={chairS[1] - 30} k={chipW} slide={p(t, wd('L3', 'cântărește'), wd('L3', 'cântărește') + 0.35)} text="≈ 2% din greutatea corpului" />}
      {chips && chipE > 0 && <Chip x={chairS[0]} y={chairS[1] - 30} k={chipE} slide={p(t, wd('L4', 'cincime'), wd('L4', 'cincime') + 0.35)} text="≈ 20% din energia corpului" />}
      {chips && chipM > 0 && (() => {
        const [x, y] = toScreen(c, bead, sh);
        return <Chip x={x} y={y - 46} k={chipM} slide={p(t, C7, C7 + 0.35)} text="Mărgeaua" />;
      })()}
      {chips && chipB > 0 && (() => {
        const [x, y] = toScreen(c, at(forkC[0], 0.5), sh);
        // below the branch, clear of the envelope, the bell and the bead at the junction (QA 21 Dec)
        return <Chip x={x - 70} y={y + 120} k={chipB} slide={p(t, wd('L10', 'bătut'), wd('L10', 'bătut') + 0.35)} text="Drum bătătorit" />;
      })()}
    </AbsoluteFill>
  );
};
const Model: React.FC<{ t: number; ls: Layer[] }> = ({ t, ls }) => (
  <AbsoluteFill style={{ background: B.c.cream }}>
    {ls.map((L, i) => <AbsoluteFill key={i} style={{ opacity: L.o }}><ModelView t={t} L={L} chips={i === ls.length - 1} /></AbsoluteFill>)}
  </AbsoluteFill>
);

// ─── subtitles: the hook card carries L1–L2; the quote card L11; the teaser card L13 ───────────────────────────
const PHRASES: Word[][] = [
  phrase('R', 0),
  phrase('L3', 0),
  phrase('L4', 0, 5, [4]), phrase('L4', 5, 8), phrase('L4', 8),
  phrase('L5', 0),
  phrase('L6', 0, 2), phrase('L6', 2, 6), phrase('L6', 6),
  phrase('L7', 0, 3, [0]), phrase('L7', 3, 6), phrase('L7', 6),
  phrase('L8', 0),
  phrase('L9', 0, 4, [3]), phrase('L9', 4),
  phrase('L10', 0, undefined, [], Q),
  phrase('L12', 0, undefined, [], C13),
  phrase('L14', 0),
  phrase('STING', 0, 1), phrase('STING', 1, 3), phrase('STING', 3, undefined, [], CARD, true),
];

export const HOOK03 = ['Toată ziua stăm pe scaun.', 'Creierul, nu.'];   // two lines at 68 px, as in 02 (Anexa D §1)
export const Ep03: React.FC = () => {
  useFonts();
  const t = useT();
  const ls = layers(t);
  const onNavy = t >= W2 + 0.02 && t < CARD + 0.1;
  return (
    <AbsoluteFill style={{ background: B.c.cream }}>
      {t < W1 + 0.45 && <HookShot t={t} />}
      <CreamWipe t={t} s={W1}>
        {t >= M_IN && t < LID_DOWN + 0.4 && (
          <AbsoluteFill style={{ opacity: Math.min(p(t, M_IN, M_IN + 0.3), 1 - p(t, LID_DOWN + 0.1, LID_DOWN + 0.4)) }}><Model t={t} ls={ls} /></AbsoluteFill>
        )}
        {t < LID_UP + 0.45 && <LidShot t={t} W1={W1} up={LID_UP} />}
        {t >= LID_DOWN && t < W2 + 0.45 && <LidShot t={t} W1={W1} up={LID_UP} down={LID_DOWN} />}
      </CreamWipe>
      {t < CARD + 0.4 && <CreamWipe t={t} s={W2}><StingCard t={t} W2={W2} CARD={CARD} /></CreamWipe>}
      <HookCard t={t} lines={HOOK03} />
      <Hud t={t} ep="03" W2={W2} />
      <QuoteCard t={t} text={QUOTE} a={Q} b={C12 + 0.1} />
      <TeaserCard t={t} a={C13} b={C14} cur={3} />
      <Subtitles phrases={PHRASES} hideFrom={CARD} bg="rgba(14,29,51,0.85)" dim={0.6} />
      <EndCardSeries s={CARD} {...END_PROPS} />
      <Draft onNavy={onNavy} />
    </AbsoluteFill>
  );
};

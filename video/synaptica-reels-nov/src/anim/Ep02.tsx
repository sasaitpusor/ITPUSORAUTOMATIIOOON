// „Drumuri de zi cu zi” · Episodul 02 „Același drum”: INTERNAL DRAFT, not for publishing.
// Script and shot table: video/synaptica-anim/docs/Episoade02_03_scripturi.md (checked for the law, the science and the
// language before the voice was generated). Timing from tools/build_voice_series.py → src/anim/ep02_timing.json.
// Story: the shoes from the 01 teaser take their daily road; at first the bead (attention) stops at every corner, then
// the road is beaten (warm charcoal, never gold) and the bead is often elsewhere (Wood, Quinn & Kashy 2002); on a new
// road, the gold one of this episode, it stops at the corners again (Wood 2002; Wood, Tam & Witt 2005).
// The episode's one gesture: the chair of Episode 03 hidden in the wide shot of L9 (not the pillar shot); the teaser
// lifts the tissue from the chair's place. Assets: public/anim_test, public/anim_pilot, public/anim_ep23 (gitignored).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { B, H, W } from '../brand';
import { Subtitles, Word, mix, p, useFonts, useT } from '../lib';
import { EndCardSeries } from './Pilot01';
import TIMING from './ep02_timing.json';
import {
  Bead, CHAIR, CHAIR_PLACE, CHAR, Cam, Chip, CreamWipe, Cutout, DARK, Draft, END_PROPS, FEATHER, FULL, FULLP, HookCard, Hud, Layer,
  LidShot, PILOT_MAIN, PILOT_SIDES, Pencil, Pt, QUOTE, QuoteCard, ROUTE02, Ring, StingCard, TeaserCard, at, camMix, camStyle, camXf,
  keys, makeTiming, paramOf, pathD, sample, sine, toScreen,
} from './series';

const { st, en, wd, phrase, cues } = makeTiming(TIMING);
const { W1, W2, CARD, END } = cues;
export const EP02_END = END;

// the lid lifts off the model and later slides back over it: the two cross, the frame is never empty cream (QA 21 Dec)
const LID_UP = W1 + 1.2, M_IN = W1 + 1.2;
const C3 = st('L3'), C4 = st('L4'), C5 = st('L5'), C6 = st('L6'), C7 = st('L7'), C8 = st('L8'), C9 = st('L9'), C10 = st('L10');
const Q = en('L10') + 0.05, C12 = st('L12'), C13 = st('L13'), C14 = st('L14');
const LID_DOWN = C14 + 1.0;
const TB = wd('L8', 'Mărgeaua');                       // the bead leaves the road („Mărgeaua e adesea în altă parte.”)
const LIFT = wd('L13', 'zi') - 0.1;

// ─── geometry ─────────────────────────────────────────────────────────────────
const routeC = sample(ROUTE02), mainC = sample(PILOT_MAIN), sidesC = PILOT_SIDES.map((s) => sample(s));
const S_CHANNEL = sample([[578, 535], [562, 590], [556, 645], [570, 700], [586, 760]]);   // another groove, top of the model (L9)
const CORNERS: Pt[] = [[268, 1255], [362, 1125], [428, 1050]];
const UC = CORNERS.map((c) => paramOf(routeC, c));
const U_BAR = paramOf(routeC, [318, 1160]), U_STOP = U_BAR - 0.095;
const BARRIER = (() => { const [x, y] = at(routeC, U_BAR); return { x, y: y - 4, w: 62, h: 39 }; })();
const CAL = { x: 236, y: 1142, w: 58, h: 60 };                                           // „un gând la mâine”, from 01
const HIDDEN_CHAIR = { x: 345, y: 1444, w: 30, h: 47 };
const SHOE = { w: 44, h: 52 };

// shoes: first walk with a stop at each corner (L3–L5), three quick trips (L6–L7), the daily walk (L8), the walk up to
// the barrier (L9), then the new road (L10)
const FIRST: Array<[number, number]> = [[C3 + 0.2, 0], [C4 - 0.05, 0.07], [C5, 0.12], [C5 + 0.35, UC[0]], [C5 + 0.65, UC[0]],
  [C5 + 1.05, UC[1]], [C5 + 1.35, UC[1]], [C5 + 1.75, UC[2]], [C5 + 2.05, UC[2]], [C6 - 0.05, 1]];
const TRIPS: Array<[number, number]> = [[C6 + 0.2, C6 + 1.4], [C6 + 1.7, C6 + 2.9], [C7 - 0.25, C7 + 0.95], [C8 + 0.05, C9 - 0.15], [C9 + 0.15, C10 + 0.5]];
const linE = (x: number) => x;
const tripU = (t: number, i: number) => (i === TRIPS.length - 1 ? U_STOP : 1) * p(t, TRIPS[i][0], TRIPS[i][1], i >= 3 ? linE : sine);
const NEW_DRAW = wd('L10', 'drum'), NEW_WALK = wd('L10', 'Mărgeaua');
// the new road: a bypass on the cream terrace right of the barrier, east, a corner, north, a second corner, then back
// onto the road above it (QA 21 Dec: hand-placed, so each corner reads and each ring sits on one)
const U_JOIN = paramOf(routeC, [400, 1112]);
const NCORN: Pt[] = [[361, 1201], [370, 1142]];
const newC = sample([at(routeC, U_STOP), [330, 1204], [355, 1204], [364, 1197], [367, 1170], [369, 1147], [376, 1138], at(routeC, U_JOIN)], 8);
const NK = NCORN.map((c) => paramOf(newC, c));
const NEW_KF: Array<[number, number]> = [[NEW_WALK, 0], [NEW_WALK + 0.55, NK[0]], [NEW_WALK + 0.95, NK[0]], [NEW_WALK + 1.4, NK[1]],
  [NEW_WALK + 1.8, NK[1]], [en('L10') + 0.2, 1]];
const NEW_RING_AT = [NEW_WALK + 0.55, NEW_WALK + 1.4];

type Pose = { x: number; y: number; o: number };
const shoesAt = (t: number): Pose => {
  if (t < TRIPS[0][0] - 0.15) {
    const [x, y] = at(routeC, keys(t, FIRST));
    return { x, y, o: 1 - p(t, C6 - 0.05, C6 + 0.1) };
  }
  if (t >= NEW_WALK) { const [x, y] = at(newC, keys(t, NEW_KF)); return { x, y, o: 1 }; }
  for (let i = TRIPS.length - 1; i >= 0; i--) {
    const [a, b] = TRIPS[i];
    if (t >= a - 0.15) {
      const [x, y] = at(routeC, tripU(t, i));
      const o = i === TRIPS.length - 1 ? p(t, a - 0.15, a) : Math.min(p(t, a - 0.15, a), 1 - p(t, b, b + 0.15));
      return { x, y, o };
    }
  }
  return { x: ROUTE02[0][0], y: ROUTE02[0][1], o: 1 };
};
const U_B = tripU(TB, 3);                                // where the shoes are when the bead leaves
// the bead rests above the gap between the calendar and the barrier (QA round 2: it used to sit where the barrier appears);
// the pencil detour runs from the road up to it
const REST: Pt = [CAL.x + CAL.w / 2 + 12, CAL.y - 24];
const sideC = sample([at(routeC, U_B + 0.02), [298, 1142], [REST[0] + 2, REST[1] + 10]]);
// the bead hops off the toes in a small arc of its own (it leaves at the shoes' walking speed, then slows to a stop),
// so the shoes never walk over it; it comes back down the gap at x ≈ 276 and ends on the riding pose (QA round 3)
const outE = (x: number) => 1 - (1 - x) * (1 - x);
const S_TB = shoesAt(TB), S_END = shoesAt(C10 + 1.1);
const outC = sample([[S_TB.x + 4, S_TB.y - 43], [306, 1108], [290, 1110], REST]);
const backC = sample([REST, [275, 1142], [278, 1157], [S_END.x + 4, S_END.y - 43]]);
/** bp: the bead's size in plate px in this layer; riding, it sits just ahead of the toes (shoe top = y − 36) */
const beadAt = (t: number, bp: number): Pose => {
  const s = shoesAt(t);
  const rx = s.x + 4, ry = s.y - 36 - 0.3 * bp;
  if (t < TB) return { x: rx, y: ry, o: s.o };
  if (t < C10 + 0.3) {
    const [x, y] = at(outC, p(t, TB, TB + 0.9, outE)), k = p(t, TB, TB + 0.15, sine);
    return { x: mix(rx, x, k), y: mix(ry, y, k), o: 1 };
  }
  if (t < C10 + 1.1) {
    const [x, y] = at(backC, p(t, C10 + 0.3, C10 + 1.1, sine)), k = p(t, C10 + 0.85, C10 + 1.1, sine);
    return { x: mix(x, rx, k), y: mix(y, ry, k), o: 1 };
  }
  return { x: rx, y: ry, o: s.o };
};
const DOTS = Math.round(routeC.total / 7);
const passes = (t: number) => TRIPS.slice(0, 3).filter(([, b]) => t >= b).length;
const trailReached = (t: number) => {
  let r = 0;
  TRIPS.slice(0, 3).forEach(([a, b]) => { if (t >= a) r = Math.max(r, p(t, a, b, sine)); });
  return r;
};

// ─── camera ───────────────────────────────────────────────────────────────────
const ROUTECAM: Cam = { ax: 345, ay: 1100, cx: 540, cy: 1000, s: 1.6 };
const camR = (t: number): Cam => ({ ...FULLP, s: FULLP.s * (1 + 0.03 * p(t, M_IN, C3, sine)) });
const cam3 = (t: number): Cam => ({ ax: 322, ay: 1268, cx: 540, cy: 1010, s: 2.2 * (1 + 0.03 * p(t, C3, C4 + 0.3, sine)) });
const cam4 = (t: number): Cam => ({ ax: 312, ay: 1236, cx: 540, cy: 1000, s: 2.0 * (1 + 0.03 * p(t, C4, C5, sine)) });
const cam5 = (t: number): Cam => {
  const c = camMix(cam4(C5), ROUTECAM, p(t, C5, C5 + 1.3, sine));
  return { ...c, s: c.s * (1 + 0.03 * p(t, C5 + 1.3, C7, sine)) };
};
const cam7 = (t: number): Cam => ({ ax: 335, ay: 1125, cx: 540, cy: 1000, s: 1.75 * (1 + 0.03 * p(t, C7, C8, sine)) });
const cam8 = (t: number): Cam => camMix(cam7(C8), { ax: 312, ay: 1120, cx: 540, cy: 1000, s: 1.8 }, p(t, C8, C9, sine));
const cam9 = (t: number): Cam => ({ ...FULLP, s: FULLP.s * (1 + 0.03 * p(t, C9, C10, sine)) });
const cam10 = (t: number): Cam => ({ ax: 300, ay: 1180, cx: 540, cy: 1000, s: 2.1 * (1 + 0.03 * p(t, C10, Q, sine)) });
const cam11 = (t: number, punchAt: number): Cam => {
  const c = camMix(cam10(Q), FULLP, p(t, Q, Q + 1.0, sine));
  return { ...c, s: c.s * (1 + 0.04 * p(t, punchAt, punchAt + 0.3)) };
};
const cam12 = (t: number): Cam => ({ ax: 330, ay: 1150, cx: 540, cy: 1040, s: 1.9 * (1 + 0.03 * p(t, C12, C13 + 0.3, sine)) });
const cam13 = (t: number): Cam => ({ ax: CHAIR_PLACE[0] + 2, ay: CHAIR_PLACE[1] + 2, cx: 540, cy: 1130, s: 2.1 * (1 + 0.02 * p(t, C13, C14, sine)) });
const cam14 = (t: number): Cam => ({ ...FULLP, s: FULLP.s * mix(1, 0.96, p(t, C14, C14 + 1.3, sine)) });
const PUNCH = wd('L11', 'voință');
const layers = (t: number): Layer[] => {
  if (t < C3) return [{ cam: camR(t), o: 1, shrink: true }];
  if (t < C4) return [{ cam: cam3(t), o: 1 }];
  if (t < C5) return [{ cam: camMix(cam3(C4), cam4(t), p(t, C4, C4 + 0.7, sine)), o: 1 }];
  if (t < C7) return [{ cam: cam5(t), o: 1 }];
  if (t < C8) return [{ cam: cam7(t), o: 1 }];
  if (t < C9) return [{ cam: cam8(t), o: 1 }];
  if (t < C10) return [{ cam: cam9(t), o: 1, shrink: true }];
  if (t < Q) return [{ cam: cam10(t), o: 1 }];
  if (t < C12) return [{ cam: cam11(t, PUNCH), o: 1, shrink: true }];
  if (t < C13) return [{ cam: cam12(t), o: 1 }];
  if (t < C14) return [{ cam: cam13(t), o: 1 }];   // QA round 2: a plain cut; a pan across the whole plate was a whip
  return [{ cam: cam14(t), o: 1, shrink: true }];
};

// ─── hook: the shoes on the doormat, the daily road drawn, then it fades („Și nu-l mai vedem.”) ────────────────
const HOOK_SHOES = { x: 232, y: 1232, w: 104, h: 124 };
const HOOK_PATH = sample([[318, 1168], [388, 1097], [460, 1046], [545, 1001], [630, 958], [705, 900], [755, 825], [805, 750], [860, 680]]);
const FADE_AT = wd('L2', 'vedem') - 0.25;
const HookShot: React.FC<{ t: number }> = ({ t }) => {
  const c: Cam = { ...FULL, s: 1 + 0.03 * p(t, 0, W1 + 0.45, sine) };
  const draw = p(t, 0.35, 1.8, sine), o = mix(1, 0.16, p(t, FADE_AT, FADE_AT + 0.7, sine)), px = 1 / c.s;
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c)}>
        <Img src={staticFile('anim_ep23/hook02.jpg')} style={{ width: W, height: H }} />
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={pathD(HOOK_PATH)} fill="none" stroke={CHAR} strokeWidth={5 * px} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} opacity={0.9 * o} />
        </svg>
        <Cutout src="anim_pilot/shoes.png" {...HOOK_SHOES} />
      </div>
    </AbsoluteFill>
  );
};

// ─── the model ────────────────────────────────────────────────────────────────
const ModelView: React.FC<{ t: number; L: Layer; chips: boolean }> = ({ t, L, chips }) => {
  const c = L.cam, sh = !!L.shrink, sEff = camXf(c, sh).s, px = 1 / sEff;
  const recap = Math.min(p(t, st('R') - 0.1, st('R') + 0.7), 1 - p(t, C3 - 0.2, C3));
  const first = t < TRIPS[0][0] ? keys(t, FIRST) : 1;                 // the first walk leaves a thin pencil line
  const reached = trailReached(t), n = passes(t);
  const merge = p(t, C7 + 0.2, C7 + 0.5), lineW = mix(4, 10, p(t, C7 + 0.2, C7 + 1.6)) * px;
  const dotO = Math.min(1, 0.45 + 0.18 * n) * (1 - merge);
  const others = Math.min(p(t, C9 + 0.2, C9 + 0.9), 1 - p(t, C10 - 0.1, C10 + 0.3));
  const sideK = p(t, TB - 0.1, TB + 0.9, outE), sideO = 0.9 * (1 - p(t, C10 + 1.1, C10 + 1.6));   // drawn as the bead flies (ends as it lands); leaves with the calendar
  const gold = p(t, NEW_DRAW, NEW_DRAW + 0.8);
  const bar = p(t, C10 + 0.1, C10 + 0.45);
  // the bead keeps ≥ 44 px on screen in close shots, ≥ 26 px in the whole-plate shots (QA 21 Dec: it outgrew the shoes)
  const bs = Math.max(sh ? 26 : 44, 23 * sEff) * px;
  const shoes = shoesAt(t), bead = beadAt(t, bs), beadK = p(t, C4 + 0.05, C4 + 0.3);
  const calK = Math.min(p(t, TB - 0.4, TB), 1 - p(t, C10 + 1.1, C10 + 1.6));
  const lift = p(t, LIFT, LIFT + 0.45, sine), tissueIn = t >= C13 ? 1 : 0;   // on the plate at the cut; as in 01: a 24 px lift, to 40%
  const chip1 = Math.min(p(t, wd('L4', 'Mărgeaua'), wd('L4', 'Mărgeaua') + 0.35), 1 - p(t, C5 - 0.1, C5 + 0.2));
  const chip2 = Math.min(p(t, wd('L7', 'bătut'), wd('L7', 'bătut') + 0.35), 1 - p(t, C8 - 0.2, C8 + 0.1));
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c, sh)}>
        <Img src={staticFile('anim_test/M1.jpg')} style={{ width: W, height: H, ...FEATHER }} />
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {recap > 0 && <Pencil c={mainC} k={p(t, st('R'), st('R') + 0.9)} px={px} o={0.75 * recap} />}
          {others > 0 && [mainC, ...sidesC, S_CHANNEL].map((sc, i) => <Pencil key={i} c={sc} k={others} px={px} o={0.55} />)}
          {merge < 1 && <Pencil c={routeC} k={first} px={px} o={0.55} w={3.5} />}
          {dotO > 0 && Array.from({ length: DOTS }, (_, i) => {
            const u = (i + 0.5) / DOTS;
            if (u > reached) return null;
            const [x, y] = at(routeC, u);
            return <circle key={i} cx={x} cy={y} r={3 * px} fill={CHAR} opacity={dotO} />;
          })}
          {merge > 0 && <path d={pathD(routeC)} fill="none" stroke={CHAR} strokeWidth={lineW} strokeLinecap="round" strokeLinejoin="round" opacity={merge} />}
          {t >= C5 && t < C6 + 0.4 && CORNERS.map(([x, y], j) => (
            <Ring key={j} x={x} y={y} r={22} k={p(t, FIRST[3 + 2 * j][0] - 0.05, FIRST[3 + 2 * j][0] + 0.3)} o={1 - p(t, C6, C6 + 0.3)} px={px} />
          ))}
          <Pencil c={sideC} k={sideK} px={px} o={sideO} />
          {gold > 0 && <path d={pathD(newC)} fill="none" stroke={DARK} strokeWidth={8 * px} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - gold} />}
          {t >= NEW_WALK && t < Q + 0.4 && NK.map((k, j) => {
            const [x, y] = at(newC, k);   // around the shoes; r 28 and pulled apart so the two rings never touch (QA round 2)
            return <Ring key={j} x={x} y={y - (j === 0 ? 7 : 13)} r={28} k={p(t, NEW_RING_AT[j] - 0.05, NEW_RING_AT[j] + 0.3)} o={1 - p(t, Q, Q + 0.3)} px={px} />;
          })}
        </svg>
        {calK > 0 && <Cutout src="anim_pilot/calendar.png" {...CAL} o={calK} />}
        {bar > 0 && <Cutout src="anim_ep23/barrier.png" {...BARRIER} o={bar} lift={(1 - bar) * 14 * px} />}
        {/* hidden: the chair of Episode 03, only in the wide shot of L9 (never in the pillar shot) */}
        {t > C9 + 0.4 && t < C10 + 0.05 && <Cutout src="anim_ep23/chair.png" {...HIDDEN_CHAIR} o={Math.min(p(t, C9 + 0.4, C9 + 0.8, sine), 1 - p(t, C10 - 0.25, C10))} />}
        {t >= C13 && (
          <>
            <Img src={staticFile('anim_pilot/tissue.png')} style={{ position: 'absolute', left: CHAIR_PLACE[0] - 75 - 14 * px * lift, top: CHAIR_PLACE[1] - 62 - 19 * px * lift,
              width: 150, height: 120, opacity: tissueIn * mix(1, 0.4, lift) }} />
            {/* the chair reads above the lifted tissue, in full colour */}
            <Cutout src="anim_ep23/chair.png" x={CHAIR_PLACE[0]} y={CHAIR_PLACE[1] - 6} {...CHAIR} o={p(t, LIFT + 0.1, LIFT + 0.35)} />
          </>
        )}
        {t >= M_IN && shoes.o > 0 && t < C13 + 0.3 && <Cutout src="anim_pilot/shoes.png" x={shoes.x} y={shoes.y - 10} {...SHOE} o={shoes.o} />}
        {beadK > 0 && bead.o > 0 && t < C13 + 0.3 && <Bead at={[bead.x, bead.y]} size={bs} o={beadK * bead.o} />}
      </div>
      {chips && chip1 > 0 && (() => {
        const [x, y] = toScreen(c, [bead.x, bead.y], sh);
        return <Chip x={x} y={y - 46} k={chip1} slide={p(t, wd('L4', 'Mărgeaua'), wd('L4', 'Mărgeaua') + 0.35)} text="Mărgeaua" />;
      })()}
      {chips && chip2 > 0 && (() => {
        const [x, y] = toScreen(c, at(routeC, 0.62), sh);
        return <Chip x={x - 190} y={y - 20} k={chip2} slide={p(t, wd('L7', 'bătut'), wd('L7', 'bătut') + 0.35)} text="Drum bătătorit" />;   // beside the road, not on it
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
  phrase('L4', 0, 5, [4]), phrase('L4', 5),
  phrase('L5', 0, 2), phrase('L5', 2),
  phrase('L6', 0, 4, [3]), phrase('L6', 4),
  phrase('L7', 0),
  phrase('L8', 0, 3), phrase('L8', 3),
  phrase('L9', 0, 6), phrase('L9', 6),
  phrase('L10', 0, 4, [3]), phrase('L10', 4, undefined, [], Q),
  phrase('L12', 0, undefined, [], C13),
  phrase('L14', 0),
  phrase('STING', 0, 1), phrase('STING', 1, 3), phrase('STING', 3, undefined, [], CARD, true),
];

export const HOOK02 = ['Același drum, zilnic.', 'Și nu-l mai vedem.'];
export const Ep02: React.FC = () => {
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
      <HookCard t={t} lines={HOOK02} />
      <Hud t={t} ep="02" W2={W2} />
      <QuoteCard t={t} text={QUOTE} a={Q} b={C12 + 0.1} />
      <TeaserCard t={t} a={C13} b={C14} cur={2} title="O zi pe scaun" />
      <Subtitles phrases={PHRASES} hideFrom={CARD} bg="rgba(14,29,51,0.85)" dim={0.6} />
      <EndCardSeries s={CARD} {...END_PROPS} />
      <Draft onNavy={onNavy} />
    </AbsoluteFill>
  );
};

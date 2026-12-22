// „Drumuri de zi cu zi” · Episodul 07 „Seara, gândurile mai fac un tur”: INTERNAL DRAFT, not for publishing.
// Script and shot table: video/synaptica-anim/docs/Episoade05_07_scripturi.md (approved 22 Dec 2026). Timing from
// tools/build_voice_series.py → src/anim/ep07_timing.json. Evening form (Anexa G): no sting, no button, no site, no
// neurofeedback; the end card without a button. Story: in the evening the bead (attention) tours the roads around the
// intersection and goes back to what was left unfinished (Zeigarnik; Masicampo & Baumeister 2011); a thought pushed away
// often returns, like the white bear (Wegner et al. 1987). The refrain on the calendar's road, warm charcoal, never gold.
// The episode's gesture: three short pencil lines on the calendar leaf, a plan with no real text; the keep line
// „Un pas pentru diseară.” on screen only. The bridge of 08 hides on the right stream in the recap wide shot only.
// Assets: public/anim_test, public/anim_pilot, public/anim_ep23, public/anim_ep57 (gitignored).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { B, H, W } from '../brand';
import { Subtitles, Word, mix, p, useFonts, useT } from '../lib';
import TIMING from './ep07_timing.json';
import {
  Bead, CHAIR, CHAIR_PLACE, CHAR, Cam, Chip, CreamWipe, Cutout, DAY03, Draft, EndCardEvening, FEATHER, FULL, FULLP, HookCard, Hud, J3,
  KeepCard, Layer, LidShot, Move, PILOT_SIDES, PROPS03, Pencil, Pt, QUOTE, QuoteCard, RIGHT_STREAM, SHOES02, TeaserCard, Veil, at, camMix,
  camStyle, camXf, makeTiming, mover, pathD, sample, sine, toScreen,
} from './series';

const { st, en, wd, phrase, cues } = makeTiming(TIMING);
const { W1, CARD, END } = cues;
export const EP07_END = END;

const LID_UP = W1 + 1.2, M_IN = W1 + 1.2;
const R0 = st('R'), C3 = st('L3'), C4 = st('L4'), C5 = st('L5'), C6 = st('L6'), C7 = st('L7'), C10 = st('L10'), C11 = st('L11');
const Q = en('L8') + 0.05, C12 = st('L12'), C13 = st('L13');
const LID_DOWN = C13 + 1.0;
const LIFT = wd('L12', 'învață') - 0.1;

// ─── geometry ─────────────────────────────────────────────────────────────────
const sides06 = PILOT_SIDES.map((s) => sample(s));                 // the short roads of 06 (the middle one beaten)
const dayC = sample(DAY03);
const toJ = sample(DAY03.slice(0, DAY03.indexOf(J3) + 1));         // chair → intersection
const tour = sample(DAY03.slice(DAY03.indexOf(J3)));                // intersection → the road's end
const forkC = PROPS03.map((q) => sample(q.road));                  // intersection → envelope, bell, calendar
const CAL = 2, ENV = 0;
const calC = forkC[CAL];
const BRIDGE = { x: RIGHT_STREAM[0], y: RIGHT_STREAM[1], w: 48, h: 28 };
const BEAR_SMALL = { x: 680, y: 862, w: 74, h: 55 };

// ─── the bead ─────────────────────────────────────────────────────────────────
// L3 a gentle tour: chair → intersection → down the road and back; L4 to the calendar; L5 sent back and returning;
// L7–L8 the refrain, two round trips intersection ↔ calendar (≈ 0.8 s a leg).
const CAL_AT = wd('L4', 'neterminat') + 0.95;
const ALU = wd('L5', 'alungat'), REV = wd('L5', 'revine');
const TRIPS: Array<[number, number]> = [[wd('L7', 'merge') - 0.05, wd('L7', 'merge') + 1.55], [wd('L7', 'merge') + 1.7, wd('L7', 'merge') + 3.3]];
const MOVES: Move[] = [
  { a: C3 + 0.3, b: C3 + 1.35, c: toJ, u0: 0, u1: 1 },
  { a: C3 + 1.5, b: C3 + 2.3, c: tour, u0: 0, u1: 1 },
  { a: C3 + 2.45, b: C3 + 3.2, c: tour, u0: 1, u1: 0 },
  { a: CAL_AT - 0.85, b: CAL_AT, c: calC, u0: 0, u1: 1 },
  { a: ALU - 0.05, b: ALU + 0.7, c: calC, u0: 1, u1: 0 },
  { a: REV, b: REV + 0.8, c: calC, u0: 0, u1: 1 },
  { a: C7 + 0.2, b: C7 + 1.0, c: calC, u0: 1, u1: 0 },
];
TRIPS.forEach(([a, b]) => { const m = (a + b) / 2; MOVES.push({ a, b: m - 0.05, c: calC, u0: 0, u1: 1 }, { a: m + 0.05, b, c: calC, u0: 1, u1: 0 }); });
const beadAt = mover(MOVES, [CHAIR_PLACE[0], CHAIR_PLACE[1] - 12]);
const DOTS = Math.max(8, Math.round(calC.total / 7));
const trailReached = (t: number) => { let r = 0; TRIPS.forEach(([a, b]) => { if (t >= a) r = Math.max(r, p(t, a, (a + b) / 2 - 0.05, sine)); }); return r; };
const passes = (t: number) => TRIPS.filter(([, b]) => t >= b).length;
const BAT = wd('L8', 'bătut');

// ─── camera ───────────────────────────────────────────────────────────────────
const camR = (t: number): Cam => ({ ...FULLP, s: FULLP.s * (1 + 0.03 * p(t, M_IN, C3, sine)) });
const MID: Cam = { ax: 640, ay: 822, cx: 540, cy: 1040, s: 1.9 };
const cam3 = (t: number): Cam => camMix(camR(C3), { ...MID, s: MID.s * (1 + 0.03 * p(t, C3 + 1.2, C4, sine)) }, p(t, C3, C3 + 1.2, sine));
const FORK: Cam = { ax: 590, ay: 830, cx: 540, cy: 1040, s: 2.1 };
const cam4 = (t: number): Cam => camMix(cam3(C4), { ...FORK, s: FORK.s * (1 + 0.03 * p(t, C4 + 1.0, C7, sine)) }, p(t, C4, C4 + 1.0, sine));
const cam7 = (t: number): Cam => ({ ...FORK, s: FORK.s * (1.03 + 0.04 * p(t, C7, Q, sine)) });
const cam9 = (t: number, punchAt: number): Cam => {
  const c = camMix(cam7(Q), FULLP, p(t, Q, Q + 1.0, sine));
  return { ...c, s: c.s * (1 + 0.04 * p(t, punchAt, punchAt + 0.3)) };
};
const cam10 = (t: number): Cam => ({ ax: 640, ay: 815, cx: 540, cy: 1040, s: 1.7 * (1 + 0.03 * p(t, C10, C11, sine)) });
const LEAF: Cam = { ax: 590, ay: 880, cx: 540, cy: 1080, s: 2.6 };
const cam11 = (t: number): Cam => camMix(cam10(C11), { ...LEAF, s: LEAF.s * (1 + 0.02 * p(t, C11 + 1.2, C12, sine)) }, p(t, C11, C11 + 1.2, sine));
const cam12 = (t: number): Cam => ({ ax: 850, ay: RIGHT_STREAM[1], cx: 540, cy: 1110, s: 2.0 * (1 + 0.02 * p(t, C12, C13, sine)) });
const cam13 = (t: number): Cam => ({ ...FULLP, s: FULLP.s * mix(1, 0.96, p(t, C13, C13 + 1.3, sine)) });
const PUNCH = wd('L9', 'voință');
const layers = (t: number): Layer[] => {
  if (t < C3) return [{ cam: camR(t), o: 1, shrink: true }];
  if (t < C4) return [{ cam: cam3(t), o: 1, shrink: true }];        // unclamped through the zoom
  if (t < C7) return [{ cam: cam4(t), o: 1 }];
  if (t < Q) return [{ cam: cam7(t), o: 1 }];
  if (t < C10) return [{ cam: cam9(t, PUNCH), o: 1, shrink: true }];
  if (t < C11) return [{ cam: cam10(t), o: 1 }];
  if (t < C12) return [{ cam: cam11(t), o: 1 }];
  if (t < C13) return [{ cam: cam12(t), o: 1 }];
  return [{ cam: cam13(t), o: 1, shrink: true }];
};

// ─── hook: the open book of 01 with a small white paper bear on the right page; it stays put ─────────────────
const HOOK_BEAR = { x: 712, y: 1052, w: 156, h: 116 };
const HookShot: React.FC<{ t: number }> = ({ t }) => {
  const c: Cam = { ...FULL, ax: 700, ay: 1000, cx: 700, cy: 1000, s: 1.08 * (1 + 0.04 * p(t, 0, W1 + 0.45, sine)) };
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c)}>
        <Img src={staticFile('anim_test/book.jpg')} style={{ width: W, height: H }} />
        <div style={{ position: 'absolute', left: HOOK_BEAR.x - HOOK_BEAR.w * 0.55, top: HOOK_BEAR.y + HOOK_BEAR.h * 0.28, width: HOOK_BEAR.w * 1.1, height: HOOK_BEAR.h * 0.3,
          borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(59,54,49,0.2), rgba(59,54,49,0))' }} />
        <Cutout src="anim_ep57/bear.png" {...HOOK_BEAR} />
      </div>
    </AbsoluteFill>
  );
};

// ─── the model ────────────────────────────────────────────────────────────────
const ModelView: React.FC<{ t: number; L: Layer; chips: boolean }> = ({ t, L, chips }) => {
  const c = L.cam, sh = !!L.shrink, sEff = camXf(c, sh).s, px = 1 / sEff;
  const recap = Math.min(p(t, R0 - 0.1, R0 + 0.7), 1 - p(t, C3 - 0.2, C3));
  const hid = Math.min(p(t, R0 + 0.3, R0 + 0.8, sine), 1 - p(t, C3 - 0.25, C3));
  const eve = p(t, C3, C3 + 1.4, sine);
  const dayK = p(t, C3 + 0.1, C3 + 1.0, sine);
  const forkK = PROPS03.map((_, i) => p(t, C3 + 0.6 + 0.2 * i, C3 + 1.4 + 0.2 * i, sine));
  const propK = PROPS03.map((_, i) => p(t, C3 + 0.9 + 0.2 * i, C3 + 1.3 + 0.2 * i));
  // dotted pencil rings: the calendar leaf and the envelope, the unfinished things; the calendar's goes out at „scris”
  const calOn = wd('L4', 'rămas'), envOn = wd('L4', 'neterminat');
  const calOff = p(t, wd('L11', 'scris') + 0.9, wd('L11', 'scris') + 1.4);
  const ringK = (i: number) => i === CAL ? Math.min(p(t, calOn, calOn + 0.35), 1 - calOff) : Math.min(p(t, envOn, envOn + 0.35), 1 - p(t, C12 - 0.3, C12));
  const reached = trailReached(t), n = passes(t);
  const merge = p(t, BAT, BAT + 0.3), lineW = mix(4, 10, p(t, BAT, BAT + 1.4, sine)) * px;
  const dotO = Math.min(1, 0.45 + 0.25 * n) * (1 - merge);
  const thin = p(t, C7 - 0.1, C7 + 0.3, sine);
  const bear = Math.min(p(t, wd('L6', 'ursul') - 0.1, wd('L6', 'ursul') + 0.35, sine), 1 - p(t, en('L6') - 0.1, en('L6') + 0.3, sine));
  const plan = [0, 1, 2].map((i) => p(t, wd('L11', 'plan') + 0.3 * i, wd('L11', 'plan') + 0.3 * i + 0.35, sine));
  const bs = Math.max(sh ? 26 : 44, 23 * sEff) * px;
  const bead = beadAt(t), beadK = p(t, C3 + 0.1, C3 + 0.4);
  const lift = p(t, LIFT, LIFT + 0.45, sine);
  const chipM = Math.min(p(t, C7, C7 + 0.35), 1 - p(t, wd('L7', 'merge') - 0.2, wd('L7', 'merge') + 0.1));
  const chipB = Math.min(p(t, BAT, BAT + 0.35), 1 - p(t, Q - 0.2, Q + 0.1));
  const keepK = Math.min(p(t, wd('L11', 'mâine'), wd('L11', 'mâine') + 0.35), 1 - p(t, C12 - 0.25, C12));
  const cal = PROPS03[CAL], env = PROPS03[ENV];
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c, sh)}><Img src={staticFile('anim_test/M1.jpg')} style={{ width: W, height: H, ...FEATHER }} /></div>
      {/* the evening veil covers the whole frame; lines, props and the bead stay above it */}
      <Veil k={eve} max={0.2} />
      <div style={camStyle(c, sh)}>
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {recap > 0 && sides06.map((sc, i) => i === 1
            ? <path key={i} d={pathD(sc)} fill="none" stroke={CHAR} strokeWidth={10 * px} strokeLinecap="round" strokeLinejoin="round"
                pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p(t, R0, R0 + 0.9, sine)} opacity={0.85 * recap} />
            : <Pencil key={i} c={sc} k={p(t, R0, R0 + 0.9, sine)} px={px} o={0.75 * recap} />)}
          <Pencil c={dayC} k={dayK} px={px} o={0.8} />
          {forkC.map((fc, i) => (i === CAL && merge >= 1 ? null :
            <Pencil key={i} c={fc} k={forkK[i]} px={px} o={i === CAL ? mix(0.9, 0.35, thin) : 0.9} w={i === CAL ? mix(4.5, 2, thin) : 4.5} />))}
          {dotO > 0 && Array.from({ length: DOTS }, (_, i) => {
            const u = (i + 0.5) / DOTS;
            if (u > reached) return null;
            const [x, y] = at(calC, u);
            return <circle key={i} cx={x} cy={y} r={3.5 * px} fill={CHAR} opacity={dotO} />;
          })}
          {merge > 0 && <path d={pathD(calC)} fill="none" stroke={CHAR} strokeWidth={lineW} strokeLinecap="round" strokeLinejoin="round" opacity={merge} />}
          {[cal, env].map((q, j) => {
            const k = ringK(j === 0 ? CAL : ENV);
            return k > 0 ? <circle key={j} cx={q.x} cy={q.y} r={34} fill="none" stroke={CHAR} strokeWidth={2.5 * px}
              strokeDasharray={`${6 * px} ${6 * px}`} opacity={0.8 * k} /> : null;
          })}
        </svg>
        {/* hidden: the bridge of 08 over the right stream, only in the recap wide shot */}
        {hid > 0 && t < C3 && <Cutout src="anim_ep57/bridge.png" {...BRIDGE} o={hid} />}
        {t >= M_IN && <Cutout src="anim_ep23/chair.png" x={CHAIR_PLACE[0]} y={CHAIR_PLACE[1] - 6} {...CHAIR} />}
        {t >= M_IN && <Cutout src="anim_pilot/shoes.png" {...SHOES02} />}
        {PROPS03.map((q, i) => propK[i] > 0 && <Cutout key={i} src={q.src} x={q.x} y={q.y} w={q.w} h={q.h} o={propK[i]} lift={(1 - propK[i]) * 12 * px} />)}
        {/* the plan: three short pencil lines on the calendar leaf, no real text */}
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {plan.map((k, i) => k > 0 && (
            <line key={i} x1={cal.x - 11} y1={cal.y - 4 + 6 * i} x2={cal.x - 11 + (i === 2 ? 14 : 22) * k} y2={cal.y - 4 + 6 * i}
              stroke={CHAR} strokeWidth={1.7} strokeLinecap="round" opacity={0.9} />
          ))}
        </svg>
        {bear > 0 && <Cutout src="anim_ep57/bear.png" {...BEAR_SMALL} o={bear} />}
        {t >= C12 && (
          <>
            <Cutout src="anim_ep57/bridge.png" {...BRIDGE} o={p(t, LIFT + 0.1, LIFT + 0.35)} />
            <Img src={staticFile('anim_pilot/tissue.png')} style={{ position: 'absolute', left: BRIDGE.x - 42 - 8 * px * lift, top: BRIDGE.y - 34 - 11 * px * lift,
              width: 84, height: 66, opacity: mix(1, 0.4, lift) }} />
          </>
        )}
        {beadK > 0 && <Bead at={bead} size={bs} o={beadK} />}
      </div>
      {chips && chipM > 0 && (() => {
        const [x, y] = toScreen(c, bead, sh);
        return <Chip x={x} y={y - 46} k={chipM} slide={p(t, C7, C7 + 0.35)} text="Mărgeaua" />;
      })()}
      {chips && chipB > 0 && (() => {
        const [x, y] = toScreen(c, at(calC, 0.5), sh);
        return <Chip x={x - 260} y={y + 40} k={chipB} slide={p(t, BAT, BAT + 0.35)} text="Drum bătătorit" />;
      })()}
      {chips && keepK > 0 && (() => {
        const [x, y] = toScreen(c, [cal.x, cal.y - cal.h / 2], sh);
        return <KeepCard x={x} y={y - 40} k={keepK} slide={p(t, wd('L11', 'mâine'), wd('L11', 'mâine') + 0.35)} text="Un pas pentru diseară." />;
      })()}
    </AbsoluteFill>
  );
};
const Model: React.FC<{ t: number; ls: Layer[] }> = ({ t, ls }) => (
  <AbsoluteFill style={{ background: B.c.cream }}>
    {ls.map((L, i) => <AbsoluteFill key={i} style={{ opacity: L.o }}><ModelView t={t} L={L} chips={i === ls.length - 1} /></AbsoluteFill>)}
  </AbsoluteFill>
);

// ─── subtitles: the hook card carries L1; the quote card L9; the teaser card L12 ─────────────────────────────────
const PHRASES: Word[][] = [
  phrase('L2', 0, undefined, [], W1),
  phrase('R', 0),
  phrase('L3', 0),
  phrase('L4', 0),
  phrase('L5', 0, 4), phrase('L5', 4),
  phrase('L6', 0),
  phrase('L7', 0, 4, [0]), phrase('L7', 4),
  phrase('L8', 0, undefined, [], Q),
  phrase('L10', 0),
  phrase('L11', 0, 5), phrase('L11', 5, undefined, [], C12),
  phrase('L13', 0),
];

export const HOOK07 = ['Să nu ne gândim', 'la un urs alb.'];
export const Ep07: React.FC = () => {
  useFonts();
  const t = useT();
  const ls = layers(t);
  return (
    <AbsoluteFill style={{ background: B.c.cream }}>
      {t < W1 + 0.45 && <HookShot t={t} />}
      <CreamWipe t={t} s={W1}>
        {t >= M_IN && t < LID_DOWN + 0.4 && (
          <AbsoluteFill style={{ opacity: Math.min(p(t, M_IN, M_IN + 0.3), 1 - p(t, LID_DOWN + 0.1, LID_DOWN + 0.4)) }}><Model t={t} ls={ls} /></AbsoluteFill>
        )}
        {t < LID_UP + 0.45 && <LidShot t={t} W1={W1} up={LID_UP} />}
        {t >= LID_DOWN && <LidShot t={t} W1={W1} up={LID_UP} down={LID_DOWN} />}
      </CreamWipe>
      <HookCard t={t} lines={HOOK07} />
      <Hud t={t} ep="07" W2={CARD} />
      <QuoteCard t={t} text={QUOTE} a={Q} b={C10 + 0.1} />
      <TeaserCard t={t} a={C12} b={C13} cur={7} title="Cum învață creierul" />
      <Subtitles phrases={PHRASES} hideFrom={CARD} bg="rgba(14,29,51,0.85)" dim={0.6} />
      <EndCardEvening s={CARD} next="Cum învață creierul" />
      <Draft onNavy={t >= CARD + 0.2} />
    </AbsoluteFill>
  );
};

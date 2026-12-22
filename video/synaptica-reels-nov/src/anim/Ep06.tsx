// „Drumuri de zi cu zi” · Episodul 06 „Clip după clip”: INTERNAL DRAFT, not for publishing.
// Script and shot table: video/synaptica-anim/docs/Episoade05_07_scripturi.md (approved 22 Dec 2026). Timing from
// tools/build_voice_series.py → src/anim/ep06_timing.json. Evening form (Anexa G): no sting, no button, no site, no
// neurofeedback; the end card without a button. Story: each clip is a short road; the bead (attention) is drawn to what
// is new and waits for what comes next; dopamine is tied more to seeking than to pleasure (Bunzeck & Düzel 2006;
// Schultz et al. 1997; Berridge & Robinson 1998; Ferreri et al. 2019). The refrain on the short road (Wood & Rünger 2016),
// warm charcoal, never gold. The game of the episode: „Ghicim ce urmează?”, answered in the clip (another blank card).
// The episode's gesture: the spinning top of 07, hidden on the islet of the lower lake in the recap wide shot only.
// Assets: public/anim_test, public/anim_pilot, public/anim_ep23, public/anim_ep57 (gitignored).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { B, H, W } from '../brand';
import { Subtitles, Word, mix, p, useFonts, useT } from '../lib';
import TIMING from './ep06_timing.json';
import {
  Bead, CHAIR, CHAIR_PLACE, CHAR, Cam, Chip, CreamWipe, Cutout, DAY03, Draft, EndCardEvening, FEATHER, FULLP, HookCard, Hud, LOW_ISLET,
  Layer, LidShot, PILOT_SIDES, PaperCard, Pencil, Pt, QUOTE, QuoteCard, SHOES02, TeaserCard, at, camMix, camStyle, camXf, makeTiming,
  mover, pathD, reverse, sample, sine, toScreen, Move,
} from './series';

const { st, en, wd, phrase, cues } = makeTiming(TIMING);
const { W1, CARD, END } = cues;
export const EP06_END = END;

const LID_UP = W1 + 1.2, M_IN = W1 + 1.2;
const R0 = st('R'), C3 = st('L3'), C4 = st('L4'), C6 = st('L6'), C7 = st('L7'), C8 = st('L8'), C9 = st('L9'), C10 = st('L10');
const Q = en('L10') + 0.05, C12 = st('L12'), C13 = st('L13'), C14 = st('L14');
const LID_DOWN = C14 + 1.0;
const LIFT = wd('L13', 'gândurile') - 0.1;

// ─── geometry: three short roads from the pilot's junction, each ending at a card ────────────────────────────
const J0: Pt = PILOT_SIDES[0][0];
const paths = PILOT_SIDES.map((s) => sample(s));
const cardAt = (s: Pt[]): Pt => {
  const [a, b] = [s[s.length - 2], s[s.length - 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [b[0] + (b[0] - a[0]) / d * 17, b[1] + (b[1] - a[1]) / d * 17 + 4];
};
const CARDS = PILOT_SIDES.map(cardAt);
const CW = 32;                                                       // card width on the plate
const replay05 = sample(sample(DAY03).pts.slice(0, Math.round(sample(DAY03).pts.length * 0.86)));   // 05's thickened line
const back1 = sample(reverse(PILOT_SIDES[1]));

// ─── the bead ─────────────────────────────────────────────────────────────────
const ARR1 = C4 + 2.0;                                              // reaches the first card („e atrasă de ce e nou”)
const CAU = wd('L6', 'căutare'), PLA = wd('L6', 'plăcere');
const ARR2 = CAU + 1.95;                                             // reaches the face-down card
const TRIPS: Array<[number, number]> = [[C7 + 0.25, C7 + 2.05], [C7 + 2.2, C7 + 4.0], [C7 + 4.15, C7 + 5.95]];
const MOVES: Move[] = [
  { a: C4 + 0.8, b: ARR1, c: paths[0], u0: 0, u1: 1 },
  { a: CAU - 0.1, b: CAU + 0.8, c: paths[0], u0: 1, u1: 0 },
  { a: CAU + 0.95, b: ARR2, c: paths[1], u0: 0, u1: 1 },
];
TRIPS.forEach(([a, b]) => { const m = (a + b) / 2; MOVES.push({ a, b: m - 0.05, c: back1, u0: 0, u1: 1 }, { a: m + 0.05, b, c: back1, u0: 1, u1: 0 }); });
const ARR3 = C10 + 2.1;
MOVES.push({ a: C10 + 0.15, b: C10 + 1.0, c: paths[1], u0: 1, u1: 0 }, { a: C10 + 1.15, b: ARR3, c: paths[2], u0: 0, u1: 1 });
const beadAt = mover(MOVES, [J0[0], J0[1] - 12]);
const DOTS = Math.round(back1.total / 7);
const trailReached = (t: number) => { let r = 0; TRIPS.forEach(([a, b]) => { if (t >= a) r = Math.max(r, p(t, a, (a + b) / 2 - 0.05, sine)); }); return r; };
const passes = (t: number) => TRIPS.filter(([, b]) => t >= b).length;
const BAT = wd('L8', 'bătut');
const C3_IN = en('L8') + 0.05;                                       // the next card, face down, at the end of a new road

// ─── camera ───────────────────────────────────────────────────────────────────
const camR = (t: number): Cam => ({ ...FULLP, s: FULLP.s * (1 + 0.03 * p(t, M_IN, C3, sine)) });
const JC: Cam = { ax: 548, ay: 1282, cx: 540, cy: 1050, s: 1.9 };
const cam3 = (t: number): Cam => camMix(camR(C3), { ...JC, s: JC.s * (1 + 0.03 * p(t, C3 + 1.2, C6, sine)) }, p(t, C3, C3 + 1.2, sine));
const cam6 = (t: number): Cam => ({ ...JC, s: JC.s * (1.03 + 0.03 * p(t, C6, C9, sine)) });
const cam9 = (t: number): Cam => ({ ...JC, ay: 1290, s: JC.s * (1.06 + 0.02 * p(t, C9, Q, sine)) });
const cam11 = (t: number, punchAt: number): Cam => {
  const c = camMix(cam9(Q), FULLP, p(t, Q, Q + 1.0, sine));
  return { ...c, s: c.s * (1 + 0.04 * p(t, punchAt, punchAt + 0.3)) };
};
const cam12 = (t: number): Cam => ({ ax: 548, ay: 1290, cx: 540, cy: 1060, s: 1.7 * (1 + 0.03 * p(t, C12, C13 + 0.3, sine)) });
const cam13 = (t: number): Cam => ({ ax: LOW_ISLET[0], ay: LOW_ISLET[1], cx: 540, cy: 1130, s: 2.1 * (1 + 0.02 * p(t, C13, C14, sine)) });
const cam14 = (t: number): Cam => ({ ...FULLP, s: FULLP.s * mix(1, 0.96, p(t, C14, C14 + 1.3, sine)) });
const PUNCH = wd('L11', 'voință');
const layers = (t: number): Layer[] => {
  if (t < C3) return [{ cam: camR(t), o: 1, shrink: true }];
  if (t < C6) return [{ cam: cam3(t), o: 1, shrink: true }];        // unclamped through the zoom
  if (t < C9) return [{ cam: cam6(t), o: 1 }];
  if (t < Q) return [{ cam: cam9(t), o: 1 }];
  if (t < C12) return [{ cam: cam11(t, PUNCH), o: 1, shrink: true }];
  if (t < C13) return [{ cam: cam12(t), o: 1 }];
  if (t < C14) return [{ cam: cam13(t), o: 1 }];
  return [{ cam: cam14(t), o: 1, shrink: true }];
};

// ─── hook: the cream table of 03 with a stack of cards; one slides off, then another; the bead lands on top ─────
const HOOK_CAM = (t: number): Cam => ({ ax: 0, ay: 0, cx: 0, cy: 0, s: 1.15 * (1 + 0.03 * p(t, 0, W1 + 0.45, sine)) });
const STACK: Pt = [540, 772], HCW = 104;
const SLIDE1 = wd('L1', 'clip') - 0.1, SLIDE2 = wd('L2', 'unul') - 0.1, BEAD_IN = wd('L2', 'De') - 0.25;
const HookShot: React.FC<{ t: number }> = ({ t }) => {
  const c = HOOK_CAM(t), k = p(t, BEAD_IN, BEAD_IN + 0.35);
  const s1 = p(t, SLIDE1, SLIDE1 + 0.45), s2 = p(t, SLIDE2, SLIDE2 + 0.45);
  const off: Array<[number, number]> = [[0, 0], [2, -3], [-24 * s2 + 4, -6 + 8 * s2], [24 * s1 + 6, -9 + 6 * s1]];
  const top = off[3];
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c)}>
        <Img src={staticFile('anim_ep23/hook03.jpg')} style={{ width: W, height: H }} />
        {off.map(([dx, dy], i) => <PaperCard key={i} x={STACK[0] + dx} y={STACK[1] + dy} w={HCW} />)}
        {k > 0 && <Bead at={[STACK[0] + top[0], STACK[1] + top[1] - 6 - (1 - k) * 10]} size={46} o={k} />}
      </div>
    </AbsoluteFill>
  );
};

// ─── the model ────────────────────────────────────────────────────────────────
const ModelView: React.FC<{ t: number; L: Layer; chips: boolean }> = ({ t, L, chips }) => {
  const c = L.cam, sh = !!L.shrink, sEff = camXf(c, sh).s, px = 1 / sEff;
  const recap = Math.min(p(t, R0 - 0.1, R0 + 0.7), 1 - p(t, C3 - 0.2, C3));
  const hid = Math.min(p(t, R0 + 0.3, R0 + 0.8, sine), 1 - p(t, C3 - 0.25, C3));
  const pathK = [p(t, C3 + 0.3, C3 + 1.2, sine), p(t, ARR1, ARR1 + 0.9, sine), p(t, C3_IN, C3_IN + 0.8, sine)];
  const cardO = [Math.min(p(t, C3 + 0.9, C3 + 1.25), mix(1, 0.35, p(t, PLA, PLA + 0.6))), p(t, ARR1, ARR1 + 0.3), p(t, C3_IN + 0.3, C3_IN + 0.6)];
  const cardUp = [1, p(t, ARR2 - 0.05, ARR2 + 0.25), p(t, C10 + 0.1, C10 + 0.4)];
  const lift3 = 10 * Math.min(p(t, C9, en('L9') + 0.1, sine), 1 - p(t, C10 + 0.35, C10 + 0.75, sine));
  const reached = trailReached(t), n = passes(t);
  const merge = p(t, BAT, BAT + 0.3), lineW = mix(4, 10, p(t, BAT, BAT + 1.4, sine)) * px;
  const dotO = Math.min(1, 0.45 + 0.18 * n) * (1 - merge);
  const thin = p(t, C7 - 0.1, C7 + 0.3, sine);                      // the pencil under the trail thins, so the dots read
  const bs = Math.max(sh ? 26 : 44, 23 * sEff) * px;
  const bead = beadAt(t), beadK = p(t, C4, C4 + 0.3);
  const lift = p(t, LIFT, LIFT + 0.45, sine);
  const chipM = Math.min(p(t, wd('L4', 'Mărgeaua'), wd('L4', 'Mărgeaua') + 0.35), 1 - p(t, wd('L4', 'atrasă') - 0.2, wd('L4', 'atrasă') + 0.1));
  const chipB = Math.min(p(t, BAT, BAT + 0.35), 1 - p(t, C9 - 0.2, C9 + 0.1));
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c, sh)}>
        <Img src={staticFile('anim_test/M1.jpg')} style={{ width: W, height: H, ...FEATHER }} />
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {recap > 0 && <Pencil c={replay05} k={p(t, R0, R0 + 0.9, sine)} px={px} o={0.75 * recap} />}
          {paths.map((pc, i) => (i === 1 && merge >= 1 ? null :
            <Pencil key={i} c={pc} k={pathK[i]} px={px} o={i === 1 ? mix(0.9, 0.35, thin) : 0.9} w={i === 1 ? mix(4.5, 2, thin) : 4.5} />))}
          {dotO > 0 && Array.from({ length: DOTS }, (_, i) => {
            const u = (i + 0.5) / DOTS;
            if (u > reached) return null;
            const [x, y] = at(back1, u);
            return <circle key={i} cx={x} cy={y} r={3.5 * px} fill={CHAR} opacity={dotO} />;
          })}
          {merge > 0 && <path d={pathD(paths[1])} fill="none" stroke={CHAR} strokeWidth={lineW} strokeLinecap="round" strokeLinejoin="round" opacity={merge} />}
        </svg>
        {/* hidden: the spinning top of 07 on the islet of the lower lake, only in the recap wide shot */}
        {hid > 0 && t < C3 && <Cutout src="anim_ep57/top.png" x={LOW_ISLET[0]} y={LOW_ISLET[1]} w={32} h={31} o={hid} />}
        {t >= M_IN && <Cutout src="anim_ep23/chair.png" x={CHAIR_PLACE[0]} y={CHAIR_PLACE[1] - 6} {...CHAIR} />}
        {t >= M_IN && <Cutout src="anim_pilot/shoes.png" {...SHOES02} />}
        {CARDS.map(([x, y], i) => cardO[i] > 0 && <PaperCard key={i} x={x} y={y} w={CW} o={cardO[i]} up={cardUp[i]} lift={i === 2 ? lift3 : 0} />)}
        {t >= C13 && (
          <>
            <Cutout src="anim_ep57/top.png" x={LOW_ISLET[0]} y={LOW_ISLET[1]} w={32} h={31} o={p(t, LIFT + 0.1, LIFT + 0.35)} />
            <Img src={staticFile('anim_pilot/tissue.png')} style={{ position: 'absolute', left: LOW_ISLET[0] - 40 - 8 * px * lift, top: LOW_ISLET[1] - 36 - 11 * px * lift,
              width: 80, height: 64, opacity: mix(1, 0.4, lift) }} />
          </>
        )}
        {beadK > 0 && <Bead at={bead} size={bs} o={beadK} />}
      </div>
      {chips && chipM > 0 && (() => {
        const [x, y] = toScreen(c, bead, sh);
        return <Chip x={x} y={y - 44} k={chipM} slide={p(t, wd('L4', 'Mărgeaua'), wd('L4', 'Mărgeaua') + 0.35)} text="Mărgeaua" />;
      })()}
      {chips && chipB > 0 && (() => {
        const [x, y] = toScreen(c, at(paths[1], 0.5), sh);
        return <Chip x={x + 40} y={y + 130} k={chipB} slide={p(t, BAT, BAT + 0.35)} text="Drum bătătorit" />;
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
  phrase('L4', 0, 4, [1]), phrase('L4', 4),
  phrase('L5', 0),
  phrase('L6', 0, 5), phrase('L6', 5),
  phrase('L7', 0, 4, [0]), phrase('L7', 4),
  phrase('L8', 0),
  phrase('L9', 0),
  phrase('L10', 0, undefined, [], Q),
  phrase('L12', 0, undefined, [], C13),
  phrase('L14', 0),
];

export const HOOK06 = ['Încă un clip.', 'Și încă unul. De ce?'];
export const Ep06: React.FC = () => {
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
      <HookCard t={t} lines={HOOK06} />
      <Hud t={t} ep="06" W2={CARD} />
      <QuoteCard t={t} text={QUOTE} a={Q} b={C12 + 0.1} />
      <TeaserCard t={t} a={C13} b={C14} cur={6} title="Seara, gândurile mai fac un tur" />
      <Subtitles phrases={PHRASES} hideFrom={CARD} bg="rgba(14,29,51,0.85)" dim={0.6} />
      <EndCardEvening s={CARD} next="Seara, gândurile mai fac un tur" />
      <Draft onNavy={t >= CARD + 0.2} />
    </AbsoluteFill>
  );
};

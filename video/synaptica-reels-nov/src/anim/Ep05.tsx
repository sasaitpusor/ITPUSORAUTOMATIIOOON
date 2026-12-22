// „Drumuri de zi cu zi” · Episodul 05 „Tura de noapte”: INTERNAL DRAFT, not for publishing.
// Script and shot table: video/synaptica-anim/docs/Episoade05_07_scripturi.md (approved 22 Dec 2026). Timing from
// tools/build_voice_series.py → src/anim/ep05_timing.json. Evening form (Anexa G): no sting, no button, no site, no
// neurofeedback; the end card without a button. No refrain and no gold road (deviation 1 of the script): at night the
// bead (attention) rests, and part of the chair's road replays on its own as a dotted pencil line that turns warm
// charcoal and thickens once. Sources: Diekelmann & Born 2010; Schönauer et al. 2017; Wilson & McNaughton 1994.
// The episode's gesture: the cards of 06, hidden on the left tip in the recap wide shot only, revealed by the teaser.
// Assets: public/anim_test, public/anim_pilot, public/anim_ep23, public/anim_ep57 (gitignored).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { B, H, W } from '../brand';
import { Subtitles, Word, mix, p, useFonts, useT } from '../lib';
import TIMING from './ep05_timing.json';
import {
  Bead, CHAIR, CHAIR_PLACE, CHAR, Cam, Chip, CreamWipe, Cutout, DAY03, Draft, EndCardEvening, FEATHER, FULLP, HookCard, Hud, LEFT_TIP,
  Layer, LidShot, MOON03, PILOT_MAIN, PaperCard, Pencil, Pt, QUOTE, QuoteCard, ROUTE02, SHOES02, TeaserCard, Veil, at, camMix, camStyle,
  camXf, makeTiming, mover, pathD, reverse, sample, sine, toScreen,
} from './series';

const { st, en, wd, phrase, cues } = makeTiming(TIMING);
const { W1, CARD, END } = cues;
export const EP05_END = END;

const LID_UP = W1 + 1.2, M_IN = W1 + 1.2;
const R0 = st('R'), C3 = st('L3'), C4 = st('L4'), C5 = st('L5'), C6 = st('L6'), C7 = st('L7'), C9 = st('L9'), C10 = st('L10'), C11 = st('L11');
const Q = en('L7') + 0.05;
const LID_DOWN = C11 + 1.0;
const LIFT = wd('L10', 'după') - 0.1;

// ─── geometry ─────────────────────────────────────────────────────────────────
const mainRev = sample(reverse(PILOT_MAIN));                       // the paragraph's road of 01, run from its far end
const routeC = sample(ROUTE02);                                     // the beaten road of 02
const dayC = sample(DAY03);                                         // the chair's road of 03
// from the top of 01's road down 02's road to its start, stopping just left of the shoes
const downC = sample([PILOT_MAIN[0], [330, 1145], [310, 1170], [298, 1200], [285, 1230], [268, 1255], [290, 1272], [318, 1282]]);
const REPLAY = 0.86;                                                // the part of the chair's road replayed at night
const replayC = sample(dayC.pts.slice(0, Math.round(dayC.pts.length * REPLAY)));
const CARD_HID = { x: LEFT_TIP[0], y: LEFT_TIP[1], w: 36 };   // two small cards, one face down (navy), so they read on cream
const MOON_UP = wd('L4', 'Seara');

// the bead: the paragraph's road, then down the beaten road to the shoes; there it rests for the night
const beadAt = mover([
  { a: C3 + 0.35, b: C3 + 1.95, c: mainRev, u0: 0, u1: 1 },
  { a: C3 + 2.15, b: C3 + 3.45, c: downC, u0: 0, u1: 1 },
], [PILOT_MAIN[PILOT_MAIN.length - 1][0], PILOT_MAIN[PILOT_MAIN.length - 1][1] - 12]);

// ─── camera ───────────────────────────────────────────────────────────────────
const camR = (t: number): Cam => ({ ...FULLP, s: FULLP.s * (1 + 0.03 * p(t, M_IN, C3, sine)) });
const cam3 = (t: number): Cam => ({ ...FULLP, s: FULLP.s * (1.03 + 0.04 * p(t, C3, C5, sine)) });
const cam5 = (t: number): Cam => ({ ...FULLP, s: FULLP.s * mix(1.07, 0.99, p(t, C5, en('L5') + 0.2, sine)) });   // „se retrage puțin”
const NIGHT: Cam = { ax: 640, ay: 815, cx: 540, cy: 1040, s: 1.9 };
const cam6 = (t: number): Cam => camMix(cam5(C6), { ...NIGHT, s: NIGHT.s * (1 + 0.03 * p(t, C6 + 1.2, C7, sine)) }, p(t, C6, C6 + 1.3, sine));
const cam7 = (t: number): Cam => ({ ...NIGHT, ax: 630, s: NIGHT.s * (1.03 + 0.03 * p(t, C7, Q, sine)) });
const cam8 = (t: number, punchAt: number): Cam => {
  const c = camMix(cam7(Q), FULLP, p(t, Q, Q + 1.0, sine));
  return { ...c, s: c.s * (1 + 0.04 * p(t, punchAt, punchAt + 0.3)) };
};
const cam9 = (t: number): Cam => ({ ax: 330, ay: 1262, cx: 540, cy: 1060, s: 2.0 * (1 + 0.03 * p(t, C9, C10 + 0.3, sine)) });
const cam10 = (t: number): Cam => ({ ax: LEFT_TIP[0] + 30, ay: LEFT_TIP[1], cx: 540, cy: 1130, s: 2.1 * (1 + 0.02 * p(t, C10, C11, sine)) });
const cam11 = (t: number): Cam => ({ ...FULLP, s: FULLP.s * mix(1, 0.96, p(t, C11, C11 + 1.3, sine)) });
const PUNCH = wd('L8', 'voință');
const layers = (t: number): Layer[] => {
  if (t < C3) return [{ cam: camR(t), o: 1, shrink: true }];
  if (t < C5) return [{ cam: cam3(t), o: 1, shrink: true }];
  if (t < C6) return [{ cam: cam5(t), o: 1, shrink: true }];
  if (t < C7) return [{ cam: cam6(t), o: 1, shrink: true }];   // unclamped through the zoom, as the pillar pull-back
  if (t < Q) return [{ cam: cam7(t), o: 1 }];
  if (t < C9) return [{ cam: cam8(t, PUNCH), o: 1, shrink: true }];
  if (t < C10) return [{ cam: cam9(t), o: 1 }];
  if (t < C11) return [{ cam: cam10(t), o: 1 }];
  return [{ cam: cam11(t), o: 1, shrink: true }];
};

// ─── hook: the paper pillow on the navy blanket, the gold moon of 03 on the blanket; the bead lands on the pillow ─
const HOOK_CAM = (t: number): Cam => ({ ax: 0, ay: 0, cx: 0, cy: 0, s: 1.2 * (1 + 0.03 * p(t, 0, W1 + 0.45, sine)) });
const HOOK_MOON = { x: 700, y: 930, w: 84, h: 86 };
const PILLOW: Pt = [352, 716];
const BEAD_IN = st('L2') - 0.3;
const HookShot: React.FC<{ t: number }> = ({ t }) => {
  const c = HOOK_CAM(t), k = p(t, BEAD_IN, BEAD_IN + 0.35);
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c)}>
        <Img src={staticFile('anim_ep57/hook05.jpg')} style={{ width: W, height: H }} />
        <Cutout src="anim_ep23/moon.png" {...HOOK_MOON} />
        {k > 0 && <Bead at={[PILLOW[0], PILLOW[1] - (1 - k) * 10]} size={50} o={k} />}
      </div>
    </AbsoluteFill>
  );
};

// ─── the model ────────────────────────────────────────────────────────────────
const ModelView: React.FC<{ t: number; L: Layer; chips: boolean }> = ({ t, L, chips }) => {
  const c = L.cam, sh = !!L.shrink, sEff = camXf(c, sh).s, px = 1 / sEff;
  const recap = Math.min(p(t, R0 - 0.1, R0 + 0.7), 1);
  const hid = Math.min(p(t, R0 + 0.3, R0 + 0.8, sine), 1 - p(t, C3 - 0.25, C3));
  // the day's three roads as pencil lines, one after the other; at night they step back so the replay reads
  const dim = mix(1, 0.4, p(t, C6, C6 + 0.8));
  const roadsO = 0.6 * dim;
  const night = p(t, C4, C4 + 1.6, sine);
  const moonK = p(t, MOON_UP, MOON_UP + 1.2, sine);
  const replay = p(t, C6 + 0.9, en('L6') + 0.15, sine);             // the dotted replay, slow, without the bead
  const solid = p(t, C7 + 0.15, C7 + 0.45), lineW = mix(4, 10, p(t, C7 + 0.2, C7 + 1.6, sine)) * px;
  const DOTS = Math.round(replayC.total / 8);
  const bs = Math.max(sh ? 26 : 44, 23 * sEff) * px;
  const bead = beadAt(t), beadK = p(t, C3 + 0.15, C3 + 0.45);
  const lift = p(t, LIFT, LIFT + 0.45, sine);
  const chipM = Math.min(p(t, wd('L4', 'Mărgeaua'), wd('L4', 'Mărgeaua') + 0.35), 1 - p(t, C5 - 0.2, C5 + 0.1));
  const chipN = Math.min(p(t, C7 + 0.3, C7 + 0.65), 1 - p(t, Q - 0.2, Q + 0.1));
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c, sh)}><Img src={staticFile('anim_test/M1.jpg')} style={{ width: W, height: H, ...FEATHER }} /></div>
      {/* the evening veil covers the whole frame (plate and table); lines, props and the bead stay above it */}
      <Veil k={night} max={0.35} />
      <div style={camStyle(c, sh)}>
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {recap > 0 && t < C6 + 0.9 && <Pencil c={dayC} k={p(t, R0, R0 + 0.9, sine)} px={px} o={mix(0.75, roadsO, p(t, C3, C3 + 0.6))} />}
          {t >= C6 + 0.9 && <Pencil c={dayC} k={1} px={px} o={roadsO} />}
          <Pencil c={mainRev} k={p(t, C3, C3 + 1.1, sine)} px={px} o={roadsO} />
          <Pencil c={routeC} k={p(t, C3 + 1.3, C3 + 2.4, sine)} px={px} o={roadsO} w={3.5} />
          {replay > 0 && solid < 1 && Array.from({ length: DOTS }, (_, i) => {
            const u = (i + 0.5) / DOTS;
            if (u > replay) return null;
            const [x, y] = at(replayC, u);
            return <circle key={i} cx={x} cy={y} r={3.5 * px} fill={CHAR} opacity={0.9 * (1 - solid)} />;
          })}
          {solid > 0 && <path d={pathD(replayC)} fill="none" stroke={CHAR} strokeWidth={lineW} strokeLinecap="round" strokeLinejoin="round" opacity={solid} />}
        </svg>
        {/* hidden: the cards of 06 on the left tip, only in the recap wide shot (never in the pillar shot) */}
        {hid > 0 && t < C3 && (
          <>
            <PaperCard x={CARD_HID.x - 9} y={CARD_HID.y + 2} w={CARD_HID.w} o={hid} up={0} />
            <PaperCard {...CARD_HID} x={CARD_HID.x + 9} o={hid} />
          </>
        )}
        {moonK > 0 && <Cutout src="anim_ep23/moon.png" {...MOON03} y={MOON03.y + 30 * (1 - moonK)} o={moonK} />}
        {t >= M_IN && <Cutout src="anim_ep23/chair.png" x={CHAIR_PLACE[0]} y={CHAIR_PLACE[1] - 6} {...CHAIR} />}
        {t >= M_IN && <Cutout src="anim_pilot/shoes.png" {...SHOES02} />}
        {t >= C10 && (
          <>
            <PaperCard x={CARD_HID.x - 9} y={CARD_HID.y + 2} w={CARD_HID.w} o={p(t, LIFT + 0.1, LIFT + 0.35)} up={0} />
            <PaperCard {...CARD_HID} x={CARD_HID.x + 9} o={p(t, LIFT + 0.1, LIFT + 0.35)} />
            <Img src={staticFile('anim_pilot/tissue.png')} style={{ position: 'absolute', left: LEFT_TIP[0] - 45 - 8 * px * lift, top: LEFT_TIP[1] - 38 - 11 * px * lift,
              width: 92, height: 74, opacity: mix(1, 0.4, lift) }} />
          </>
        )}
        {beadK > 0 && <Bead at={bead} size={bs} o={beadK} />}
      </div>
      {chips && chipM > 0 && (() => {
        const [x, y] = toScreen(c, bead, sh);
        return <Chip x={x} y={y - 40} k={chipM} slide={p(t, wd('L4', 'Mărgeaua'), wd('L4', 'Mărgeaua') + 0.35)} text="Mărgeaua" />;
      })()}
      {chips && chipN > 0 && (() => {
        const [x, y] = toScreen(c, at(replayC, 0.55), sh);
        return <Chip x={x} y={y + 150} k={chipN} slide={p(t, C7 + 0.3, C7 + 0.65)} text="Tura de noapte" />;
      })()}
    </AbsoluteFill>
  );
};
const Model: React.FC<{ t: number; ls: Layer[] }> = ({ t, ls }) => (
  <AbsoluteFill style={{ background: B.c.cream }}>
    {ls.map((L, i) => <AbsoluteFill key={i} style={{ opacity: L.o }}><ModelView t={t} L={L} chips={i === ls.length - 1} /></AbsoluteFill>)}
  </AbsoluteFill>
);

// ─── subtitles: the hook card carries L1; the quote card L8; the teaser card L10 ───────────────────────────────
const PHRASES: Word[][] = [
  phrase('L2', 0, undefined, [], W1),
  phrase('R', 0),
  phrase('L3', 0, 2, [1]), phrase('L3', 2),
  phrase('L4', 0, 4), phrase('L4', 4),
  phrase('L5', 0),
  phrase('L6', 0, 2, [1]), phrase('L6', 2),
  phrase('L7', 0, 4), phrase('L7', 4, undefined, [], Q),
  phrase('L9', 0, undefined, [], C10),
  phrase('L11', 0),
];

export const HOOK05 = ['Ce face creierul', 'cât dormim?'];
export const Ep05: React.FC = () => {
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
      <HookCard t={t} lines={HOOK05} />
      <Hud t={t} ep="05" W2={CARD} />
      <QuoteCard t={t} text={QUOTE} a={Q} b={C9 + 0.1} />
      <TeaserCard t={t} a={C10} b={C11} cur={5} title="Clip după clip" />
      <Subtitles phrases={PHRASES} hideFrom={CARD} bg="rgba(14,29,51,0.85)" dim={0.6} />
      <EndCardEvening s={CARD} next="Clip după clip" />
      <Draft onNavy={t >= CARD + 0.2} />
    </AbsoluteFill>
  );
};

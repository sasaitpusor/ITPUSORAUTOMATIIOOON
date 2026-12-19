// „Drumuri de zi cu zi”: animated style test (internal mockup, not a publishable episode).
// Shots follow the pilot table in video/synaptica-anim/docs/Directie_serie_animata.md (shots 1–5, the habit
// refrain, the quote card and the hinge), cut down to the ~30 s voice-test script. No sting, no end card:
// both depend on the clinic shoot and on the CTA the client picks.
// Assets (AI test images, locally corrected: stray gold recoloured, tables graded to #FAF7F1, bead smoothed)
// live in public/anim_test/, which is gitignored. All times are OUTPUT SECONDS.
import React from 'react';
import { AbsoluteFill, Easing, Img, staticFile } from 'remotion';
import { B, H, W } from '../brand';
import { GoldBar, Subtitles, Word, display, label, mix, p, useFonts, useT } from '../lib';

export const TEST_END = 19.0;
const sine = Easing.inOut(Easing.sin);
const DARK = B.c.goldDark, CHAR = B.c.charcoal;

// ─── geometry (image space = the 1080×1920 plate before the camera) ─────────────
type Pt = [number, number];
const MAIN: Pt[] = [[362.5, 1115], [372.5, 1140], [387.5, 1167.5], [410, 1192.5], [435, 1220], [465, 1242.5], [495, 1261],
  [517.5, 1290], [532.5, 1325], [547.5, 1360], [565, 1390], [580, 1412.5]];
const JUNCTION_AT = 6;                                // index of the crossroads in MAIN
const UR: Pt[] = [[495, 1261], [512.5, 1259], [540, 1240], [565, 1220], [585, 1202.5], [600, 1185]];   // habit branch
const SIDES: Pt[][] = [
  UR,
  [[495, 1261], [520, 1277.5], [560, 1282.5], [610, 1290], [645, 1297.5], [690, 1307.5]],
  [[495, 1261], [485, 1277.5], [465, 1295], [445, 1325], [430, 1355], [405, 1370]],
];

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

// ─── camera: anchor A (image) lands on screen point C at scale s ─────────────────
type Cam = { ax: number; ay: number; cx: number; cy: number; s: number };
const camMix = (a: Cam, b: Cam, k: number): Cam => ({ ax: mix(a.ax, b.ax, k), ay: mix(a.ay, b.ay, k), cx: mix(a.cx, b.cx, k), cy: mix(a.cy, b.cy, k), s: mix(a.s, b.s, k) });
/** Screen transform. At s ≥ 1 the translate is clamped so the plate covers the frame; below 1 (only the master
 *  plate, whose table is graded to flat #FAF7F1 and whose edges are feathered) it floats on the cream background. */
const camXf = (c: Cam, shrink = false) => {
  const s = shrink ? c.s : Math.max(1, c.s);
  if (s < 1) return { s, tx: c.cx - c.ax * s, ty: c.cy - c.ay * s };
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
const CROSS: Cam = { ax: 495, ay: 1261, cx: 540, cy: 1010, s: 1.5 };

const masterCam = (t: number): Cam => {
  // The model fades in from bare cream (5.9–6.2) already framed on the crossroads, so no camera cut is ever visible.
  const push = 1 + 0.03 * p(t, 6.1, 10.0, sine);
  let c: Cam = { ...CROSS, s: CROSS.s * push, cx: CROSS.cx - 12 * p(t, 10.0, 13.9, sine) };   // 12 px lateral drift in the refrain
  // pull-back to the whole plate, small enough (0.84) that the model stays between the quote card and the subtitle band
  c = camMix(c, { ax: 540, ay: 990, cx: 540, cy: 980, s: 0.84 }, p(t, 13.9, 14.9, sine));
  const punch = 1 + 0.04 * p(t, 15.0, 15.3);                                  // the one punch-in, on „voință”
  const hinge = mix(1, 0.96, p(t, 15.5, 16.6, sine));                         // the plate shrinks under the lid
  return { ...c, s: c.s * punch * hinge };
};

// ─── layout pieces ───────────────────────────────────────────────────────────
/** PROVISIONAL stand-in for the EU AI-content pictogram: test composition only, never in an episode. */
const AiIconPlaceholder: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <div style={{ width: size, height: size, borderRadius: 10, border: `2.5px solid ${B.c.cream}`, boxSizing: 'border-box', display: 'flex',
    alignItems: 'center', justifyContent: 'center', fontFamily: B.f.sans, fontWeight: 600, fontSize: size * 0.42, color: B.c.cream, flex: 'none' }}>AI</div>
);

// Hand-off without a dip in the AI label: the title fades first (3.2–3.45), the HUD comes in over the card
// (3.3–3.65), and only then do the card and its AI row leave (3.6–3.9).
const HookCard: React.FC<{ t: number }> = ({ t }) => {
  const o = 1 - p(t, 3.6, 3.9), title = 1 - p(t, 3.2, 3.45);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: B.y.top, width: B.x.right - B.x.left, height: 428, boxSizing: 'border-box',
      background: B.c.navy, borderRadius: B.r.card, padding: '40px 44px', opacity: o }}>
      <GoldBar />
      <div style={{ ...display(76), marginTop: 26, opacity: title }}>Același paragraf,<br />de trei ori.</div>
      <div style={{ position: 'absolute', left: 44, bottom: 40, display: 'flex', alignItems: 'center', gap: 18 }}>
        <AiIconPlaceholder />
        <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 32, color: B.c.cream }}>Imagini și voce generate cu AI</span>
      </div>
    </div>
  );
};

const Hud: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.min(p(t, 3.3, 3.65), 1 - p(t, 18.8, 18.95));    // stays until the closing CreamWipe has covered the frame
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: B.y.top, background: B.c.navy, borderRadius: B.r.card, padding: '20px 30px 22px',
      opacity: k, transform: `translateY(${(1 - p(t, 3.3, 3.65)) * 16}px)` }}>
      <GoldBar />
      <div style={{ ...label, fontSize: 22, color: B.c.cream, marginTop: 14, whiteSpace: 'nowrap' }}>Drumuri de zi cu zi · Episodul 01</div>
      <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 26, color: B.c.cream, marginTop: 8, whiteSpace: 'nowrap' }}>
        Imagini și voce generate cu AI · reprezentare ilustrativă</div>
    </div>
  );
};

const QuoteCard: React.FC<{ t: number; text: string }> = ({ t, text }) => {
  const i = p(t, 13.9, 14.25), o = p(t, 15.45, 15.75);
  if (i <= 0 || o >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: 352, background: B.c.navy, borderRadius: B.r.card, padding: '26px 40px 34px',
      opacity: Math.min(i, 1 - o), transform: `translateY(${(1 - i) * 24}px)` }}>
      <GoldBar />
      <div style={{ ...display(64), fontWeight: 600, fontVariationSettings: B.f.text, marginTop: 18, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
};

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
const BookShot: React.FC<{ t: number }> = ({ t }) => {
  // shot 1: whole spread, push-in 1.00→1.02; shot 2 (crossfade 300 ms at 2.45): tighter on the paragraph, 1.02→1.04
  const wide: Cam = { ...FULL, s: 1 + 0.02 * p(t, 0, 2.45, sine) };
  const tight: Cam = { ax: 734, ay: 930, cx: 540, cy: 860, s: 1.6 * (1.02 + 0.02 * p(t, 2.45, 4.5, sine)) / 1.02 };
  const x = p(t, 2.45, 2.75);
  const under = (i: number) => p(t, 0.4 + i * 0.5, 0.7 + i * 0.5);
  const dim = mix(1, 0.3, p(t, 2.6, 3.0));
  const sheet = p(t, 2.8, 3.25);
  const Plate: React.FC<{ c: Cam }> = ({ c }) => (
    <div style={camStyle(c)}>
      <Img src={staticFile('anim_test/book.jpg')} style={{ width: W, height: H }} />
      <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, opacity: dim }}>
        {[983, 990, 997].map((y, i) => under(i) > 0 && (
          <path key={i} d={`M${616 + i * 5} ${y} Q 735 ${y + 3} ${850 - i * 12} ${y - 1}`} fill="none" stroke={DARK} strokeWidth={4 / c.s}
            strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - under(i)} />
        ))}
      </svg>
      {/* T1 stand-in: a translucent tissue sheet slides 20 px over the paragraph and stops (450 ms).
          No backdrop-filter: in the multi-tab headless render it blanked the subtitle text on some frames. */}
      {sheet > 0 && <div style={{ position: 'absolute', left: 592 + 20 * sheet, top: 846, width: 282, height: 150, opacity: 0.9 * sheet,
        background: 'rgba(250,247,241,0.82)', boxShadow: '0 1px 5px rgba(59,54,49,0.16)' }} />}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <Plate c={wide} />
      {x > 0 && <AbsoluteFill style={{ opacity: x }}><Plate c={tight} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};

const LidShot: React.FC<{ t: number; closing?: boolean }> = ({ t, closing }) => {
  // opening (4.5–6.0): push-in 1.00→1.02, title fades in, the lid lifts at 5.7 (fade + 24 px) to the bare cream table.
  // closing (from 16.5, after the model has faded to cream): the lid slides down (24 px + fade, 300 ms) and stays.
  // Lid and model never overlap, so there is no double exposure.
  const k = closing ? p(t, 16.5, 16.8) : 1 - p(t, 5.7, 6.0);
  if (k <= 0) return null;
  const s = closing ? 1 : 1 + 0.02 * p(t, 4.5, 6.1, sine);
  const dy = closing ? -(1 - k) * 24 : -(1 - k) * 24;
  const title = closing ? 1 : p(t, 4.85, 5.2);
  return (
    <AbsoluteFill style={{ opacity: k, transform: `translateY(${dy}px)` }}>
      <div style={camStyle({ ...FULL, s })}>
        <Img src={staticFile('anim_test/lid.jpg')} style={{ width: W, height: H }} />
        <div style={{ position: 'absolute', left: 322, width: 435, top: 820, height: 279, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ ...display(60, B.c.gold), letterSpacing: 0, textAlign: 'center', opacity: title, transform: `translateY(${(1 - title) * 16}px)` }}>Drumuri<br />de zi cu zi</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const MasterShot: React.FC<{ t: number }> = ({ t }) => {
  const c = masterCam(t), px = 1 / c.s;                                       // px = one screen pixel in image units
  const gold = p(t, 6.1, 7.0);
  const side = p(t, 10.0, 10.7);
  // bead: fades in at the path start, slides to the crossroads (1.6 s), then walks the habit branch twice and back
  const trips: Array<[number, number, boolean]> = [[10.7, 11.6, true], [11.8, 12.7, false], [12.9, 13.8, true]];
  let bead: Pt = at(toJunction, p(t, 7.0, 8.6, sine));
  let onUR = 0, reached = 0;
  for (const [a, b, up] of trips) {
    if (t >= a) {
      const k = p(t, a, b, sine);
      onUR = up ? k : 1 - k;
      if (up) reached = Math.max(reached, k);
    }
  }
  if (t >= 10.7) bead = at(urC, onUR);
  const beadK = p(t, 6.85, 7.05);
  const passes = trips.filter(([, b]) => t >= b).length;
  // dotted trail on the habit branch: dots appear behind the bead, darken with each pass, then merge into one line
  const merge = p(t, 13.9, 15.3);
  const dots = Math.floor((urC.total * c.s) / 16);
  const dotO = Math.min(1, 0.45 + 0.18 * passes) * (1 - merge);
  const lineW = mix(4, 10, p(t, 13.9, 15.3)) * px;
  const labelK = Math.min(p(t, 8.6, 8.95), 1 - p(t, 10.4, 10.7));
  const bs = 44 * px;
  return (
    <AbsoluteFill style={{ background: B.c.cream, overflow: 'hidden' }}>
      <div style={camStyle(c, true)}>
        <Img src={staticFile('anim_test/M1.jpg')} style={{ width: W, height: H, ...FEATHER }} />
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {sideC.map((sc, i) => (
            <path key={i} d={d(sc)} fill="none" stroke={CHAR} strokeWidth={4 * px} strokeLinecap="round" strokeLinejoin="round"
              pathLength={1} strokeDasharray="1" strokeDashoffset={1 - side} opacity={0.9} />
          ))}
          <path d={d(mainC)} fill="none" stroke={DARK} strokeWidth={8 * px} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - gold} />
          {Array.from({ length: dots }, (_, i) => {
            const u = (i + 0.5) / dots;
            if (u > reached) return null;
            const [x, y] = at(urC, u);
            return <circle key={i} cx={x} cy={y} r={3 * px} fill={CHAR} opacity={dotO} />;
          })}
          {merge > 0 && <path d={d(urC)} fill="none" stroke={CHAR} strokeWidth={lineW} strokeLinecap="round" strokeLinejoin="round" opacity={merge} />}
        </svg>
        {beadK > 0 && (
          <>
            <div style={{ position: 'absolute', left: bead[0] - bs * 0.42 + 4 * px, top: bead[1] - bs * 0.12 + 6 * px, width: bs * 0.9, height: bs * 0.5,
              borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(59,54,49,0.38), rgba(59,54,49,0))', opacity: beadK }} />
            <Img src={staticFile('anim_test/bead.png')} style={{ position: 'absolute', left: bead[0] - bs / 2, top: bead[1] - bs / 2 - 2 * px,
              width: bs, height: bs, opacity: beadK }} />
          </>
        )}
      </div>
      {labelK > 0 && (() => {
        const [bx, by] = toScreen(c, bead, true);            // centred above the bead, in the gap between the two paths
        return (
          <div style={{ position: 'absolute', left: bx, top: by - 80, background: B.c.navy, borderRadius: B.r.card, padding: '12px 18px 14px',
            opacity: labelK, transform: `translate(-50%, -100%) translateY(${(1 - p(t, 8.6, 8.95)) * 16}px)` }}>
            <GoldBar />
            <div style={{ ...label, fontSize: 26, color: B.c.cream, marginTop: 10 }}>Mărgeaua</div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};

// ─── subtitles (ElevenLabs word timings of the test take, shifted +1.6 s after the lid pause) ─────
const w = (t: string, s: number, e: number, a = false): Word => ({ t, s, e, a });
const PHRASES: Word[][] = [
  [w('Și', 2.52, 2.64), w('tot', 2.8, 3.04), w('nu', 3.08, 3.12), w('știm', 3.2, 3.44), w('ce', 3.52, 3.6), w('scria.', 3.76, 3.6)],   // e shortened: the phrase must clear before the lid (no subtitles there)
  [w('Pe', 6.24, 6.32), w('el', 6.4, 6.64), w('trece', 6.72, 6.96), w('Mărgeaua,', 7.04, 7.92, true)],
  [w('un', 8.0, 8.24), w('punct', 8.28, 8.56), w('mic', 8.72, 8.96), w('de', 9.04, 9.12), w('aur.', 9.2, 9.84)],
  [w('Mărgeaua', 10.08, 10.64), w('are', 10.8, 10.96), w('un', 11.04, 11.12), w('obicei:', 11.2, 12.0, true)],
  [w('merge', 12.08, 12.48), w('pe', 12.56, 12.64), w('unde', 12.72, 12.88), w('a', 12.92, 12.96), w('mai', 13.04, 13.12), w('mers.', 13.2, 13.0)],   // e shortened: clears at 13.9, before the quote line
  // „Nu e lipsă de voință.” is on the quote card, so no subtitle (13.92–15.36)
  [w('Macheta', 15.52, 16.08), w('e', 16.24, 16.32), w('doar', 16.48, 16.64), w('o', 16.72, 16.76), w('metaforă.', 16.8, 17.8)],
];

export const QUOTE_DEFAULT = 'Nu e lipsă de voință.';
export const QUOTE_CAUTIOUS = 'Nu ține doar de voință.';
export const TestStil: React.FC<{ quote?: string }> = ({ quote = QUOTE_DEFAULT }) => {
  useFonts();
  const t = useT();
  const end = p(t, 18.4, 18.8);
  return (
    <AbsoluteFill style={{ background: B.c.cream }}>
      {t < 4.95 && <BookShot t={t} />}
      <CreamWipe t={t} s={4.5}>
        {t >= 5.9 && t < 16.55 && (
          <AbsoluteFill style={{ opacity: Math.min(p(t, 5.9, 6.2), 1 - p(t, 16.25, 16.5)) }}><MasterShot t={t} /></AbsoluteFill>
        )}
        {t < 6.05 && <LidShot t={t} />}
        {t >= 16.5 && <LidShot t={t} closing />}
      </CreamWipe>
      <HookCard t={t} />
      <Hud t={t} />
      <QuoteCard t={t} text={quote} />
      <Subtitles phrases={PHRASES} hideFrom={18.3} bg="rgba(14,29,51,0.85)" dim={0.6} />
      <div style={{ position: 'absolute', left: B.x.left, top: 1676, fontFamily: B.f.sans, fontWeight: 600, fontSize: 20, letterSpacing: '0.12em',
        color: B.c.charcoal, opacity: 0.62 }}>TEST DE STIL · INTERN · NU SE PUBLICĂ</div>
      {end > 0 && <CreamWipe t={t} s={18.4}><AbsoluteFill style={{ background: B.c.cream }} /></CreamWipe>}
    </AbsoluteFill>
  );
};

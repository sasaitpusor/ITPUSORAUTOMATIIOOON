// Style test, 15 s: the opening of episode 06 drawn entirely in code, with no generated images (INTERNAL, not for
// publishing). Same voice as 06 (already generated, recap cut out), timing in src/anim/testcod_timing.json. Everything on
// screen is SVG/CSS: paper grain from noise, contour lines from formulas, the clip cards, the roads and the bead. Only
// the brand logo (logo_full.png) is a file. Brand rules as in the series: AI line in every frame, ≤ 3 text elements, no
// bounce or rotation, the bead eased in and out, roads in warm charcoal.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { B, H, W } from '../brand';
import { GoldBar, Subtitles, Word, display, label, mix, p, useFonts, useT } from '../lib';
import TIMING from './testcod_timing.json';
import { AiIcon, CHAR, Chip, Draft, Pt, makeTiming, mover, pathD, sample, sine } from './series';

const { wd, phrase, cues } = makeTiming(TIMING);
const { W1, CARD, END } = cues;
export const TESTCOD_END = END;

// ─── shared drawing ───────────────────────────────────────────────────────────
const Grain: React.FC = () => (
  <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, mixBlendMode: 'multiply', opacity: 0.07 }}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={7} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={W} height={H} filter="url(#grain)" />
  </svg>
);

/** A clip card, 560 × 760 at scale 1, centred on (x, y); five abstract designs, all in brand colours. */
const CW = 560, CH = 760;
const Bars: React.FC<{ c: string }> = ({ c }) => (
  <>
    <rect x={70} y={590} width={330} height={20} rx={10} fill={c} opacity={0.9} />
    <rect x={70} y={630} width={210} height={20} rx={10} fill={c} opacity={0.55} />
  </>
);
const Design: React.FC<{ d: number }> = ({ d }) => {
  if (d === 0) return (<><rect width={CW} height={CH} fill={B.c.sage} /><circle cx={280} cy={300} r={130} fill={B.c.cream} opacity={0.92} /><Bars c={B.c.cream} /></>);
  if (d === 1) {
    const pts = Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${40 + i * 8} ${300 + 70 * Math.sin(i / 60 * Math.PI * 4) * Math.exp(-((i - 30) ** 2) / 500)}`).join(' ');
    return (<><rect width={CW} height={CH} fill={B.c.navy} /><path d={pts} fill="none" stroke={B.c.gold} strokeWidth={10} strokeLinecap="round" /><Bars c={B.c.cream} /></>);
  }
  if (d === 2) return (<><rect width={CW} height={CH} fill={B.c.white} />{[150, 104, 58].map((r, i) => <circle key={i} cx={280} cy={300} r={r} fill="none" stroke={B.c.navy} strokeWidth={14} opacity={0.35 + 0.25 * i} />)}<Bars c={B.c.navy} /></>);
  if (d === 3) return (<><rect width={CW} height={CH} fill={B.c.cream} /><ellipse cx={180} cy={470} rx={260} ry={170} fill={B.c.sage} opacity={0.55} /><ellipse cx={420} cy={500} rx={240} ry={140} fill={B.c.sage} /><rect y={480} width={CW} height={280} fill={B.c.cream} /><Bars c={B.c.navy} /></>);
  return (<><rect width={CW} height={CH} fill={B.c.navy} /><circle cx={280} cy={300} r={120} fill={B.c.gold} /><Bars c={B.c.cream} /></>);
};
const ClipCard: React.FC<{ d: number; x: number; y: number; s: number; o?: number; glow?: number }> = ({ d, x, y, s, o = 1, glow = 0 }) => (
  <div style={{ position: 'absolute', left: x - CW / 2, top: y - CH / 2, width: CW, height: CH, borderRadius: 40, overflow: 'hidden', opacity: o,
    transform: `scale(${s})`, transformOrigin: '50% 50%',
    boxShadow: `0 34px 70px rgba(14,29,51,0.16), 0 10px 22px rgba(14,29,51,0.12)${glow > 0 ? `, 0 0 0 ${40 * glow}px rgba(205,179,96,${0.55 * glow})` : ''}` }}>
    <svg width={CW} height={CH}><Design d={d} /></svg>
  </div>
);

/** The bead, drawn: gold sphere with a highlight and a soft contact shadow. */
const BeadDrawn: React.FC<{ at: Pt; size: number; o?: number; breathe?: number }> = ({ at: [x, y], size, o = 1, breathe = 1 }) => {
  const s = size * breathe;
  return (
    <svg width={s * 2} height={s * 2} style={{ position: 'absolute', left: x - s, top: y - s, opacity: o, overflow: 'visible' }}>
      <defs>
        <radialGradient id="bg" cx="38%" cy="34%" r="70%">
          <stop offset="0%" stopColor="#F6E9B8" /><stop offset="45%" stopColor={B.c.gold} /><stop offset="100%" stopColor={B.c.goldDark} />
        </radialGradient>
        <radialGradient id="bs" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="rgba(59,54,49,0.4)" /><stop offset="100%" stopColor="rgba(59,54,49,0)" /></radialGradient>
      </defs>
      <ellipse cx={s + s * 0.08} cy={s + s * 0.42} rx={s * 0.5} ry={s * 0.16} fill="url(#bs)" />
      <circle cx={s} cy={s} r={s / 2} fill="url(#bg)" />
    </svg>
  );
};

// ─── the map (image space = screen space at camera identity) ─────────────────
const J: Pt = [540, 980];
const NS = 0.25;                                                        // node cards: 140 × 190
const N: Pt[] = [[300, 700], [790, 690], [800, 1230], [290, 1230]];     // N0 = the card from the hook; N3 = the new one
const quad = (a: Pt, c: Pt, b: Pt): Pt[] => Array.from({ length: 9 }, (_, i) => {
  const u = i / 8;
  return [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
});
const ROADS = [quad(J, [470, 780], N[0]), quad(J, [640, 760], N[1]), quad(J, [720, 1030], N[2]), quad(J, [390, 1070], N[3])].map((q) => sample(q, 6));
const CONTOURS = (() => {
  const out: Array<{ d: string; fill: boolean }> = [];
  const centres: Array<[number, number, number]> = [[800, 600, 1.3], [230, 1160, 2.1], [660, 1540, 0.6]];
  centres.forEach(([cx, cy, ph], ci) => {
    for (let k = 0; k < 8; k++) {
      const R = 46 + 44 * k, A = 8 + 4 * k;
      const d = Array.from({ length: 97 }, (_, i) => {
        const th = (i / 96) * Math.PI * 2;
        const r = R + A * Math.sin(3 * th + ph + k * 0.3) + 0.6 * A * Math.sin(5 * th - ph * 2);
        return `${i ? 'L' : 'M'}${(cx + r * Math.cos(th) * 1.15).toFixed(1)} ${(cy + r * Math.sin(th) * 0.85).toFixed(1)}`;
      }).join(' ') + 'Z';
      out.push({ d, fill: ci === 0 && k < 2 });
    }
  });
  return out;
})();

// ─── timing ───────────────────────────────────────────────────────────────────
const SW1 = wd('L1', 'clip') - 0.04, SW2 = wd('L2', 'unul') - 0.04;   // the two swipes of the feed
const BEAD_IN = wd('L2', 'De') - 0.05, PULSE = wd('L2', 'ce?');
const SHRINK = [W1, W1 + 0.8] as const;                                // the hook card becomes a node on the map
const R_ON = [W1 + 0.65, W1 + 1.1, W1 + 1.6, wd('L4', 'atrasă')];   // the first road once the card has landed
const N_ON = [W1, R_ON[1] + 0.4, R_ON[2] + 0.4, R_ON[3] + 0.25];
const LEAVE = wd('L4', 'atrasă') + 0.1;
const beadAt = mover([
  { a: LEAVE, b: LEAVE + 0.8, c: ROADS[0], u0: 1, u1: 0 },
  { a: LEAVE + 0.85, b: LEAVE + 1.75, c: ROADS[3], u0: 0, u1: 1 },
], [N[0][0], N[0][1] - 20], 20);
const WAIT = [wd('L5', 'așteaptă'), wd('L5', 'ce'), wd('L5', 'urmează')];

type Cam = { ax: number; ay: number; cx: number; cy: number; s: number };
const camAt = (t: number): Cam => {
  const base: Cam = { ax: 540, ay: 960, cx: 540, cy: 960, s: 1 + 0.05 * p(t, W1 + 0.1, 10.8, sine) };
  const k = p(t, wd('L5', 'Și') - 0.05, wd('L5', 'Și') + 1.2, sine);
  const tgt: Cam = { ax: N[3][0] + 40, ay: N[3][1] - 40, cx: 540, cy: 980, s: 1.32 };
  return { ax: mix(base.ax, tgt.ax, k), ay: mix(base.ay, tgt.ay, k), cx: mix(base.cx, tgt.cx, k), cy: mix(base.cy, tgt.cy, k), s: mix(base.s, tgt.s, k) };
};
const camCss = (c: Cam): React.CSSProperties => ({ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0',
  transform: `translate(${c.cx - c.ax * c.s}px, ${c.cy - c.ay * c.s}px) scale(${c.s})` });
const toScr = (c: Cam, [x, y]: Pt): Pt => [c.cx + (x - c.ax) * c.s, c.cy + (y - c.ay) * c.s];

// ─── scene A: the feed ────────────────────────────────────────────────────────
const PITCH = 840;
const Feed: React.FC<{ t: number }> = ({ t }) => {
  const off = PITCH * (p(t, SW1, SW1 + 0.45) + p(t, SW2, SW2 + 0.45));
  const k = p(t, BEAD_IN, BEAD_IN + 0.3);
  const ring = p(t, PULSE, PULSE + 0.8, sine);
  return (
    <AbsoluteFill style={{ WebkitMaskImage: 'linear-gradient(to bottom, transparent 590px, black 690px)', maskImage: 'linear-gradient(to bottom, transparent 590px, black 690px)' }}>
      {[0, 1, 2, 3].map((i) => {
        const y = 1080 + PITCH * i - off;
        if (i === 2 && t >= W1) return null;                     // the map takes this card over at the cut
        const up = Math.max(0, Math.min(1, (y - 360) / 480));     // fades as it scrolls up past the title
        return <ClipCard key={i} d={i} x={540} y={y} s={1} o={(i === 3 ? 1 - p(t, W1 - 0.25, W1) : 1) * up} />;
      })}
      {k > 0 && t < W1 && (
        <>
          {ring > 0 && ring < 1 && <div style={{ position: 'absolute', left: 540 - (34 + 60 * ring), top: 1000 - (34 + 60 * ring), width: 2 * (34 + 60 * ring),
            height: 2 * (34 + 60 * ring), borderRadius: '50%', border: `4px solid ${B.c.gold}`, opacity: 0.7 * (1 - ring) }} />}
          <BeadDrawn at={[540, 1000 - (1 - k) * 12]} size={64} o={k} />
        </>
      )}
    </AbsoluteFill>
  );
};

// ─── scene B: the map ─────────────────────────────────────────────────────────
const MapScene: React.FC<{ t: number }> = ({ t }) => {
  const c = camAt(t);
  const tex = p(t, W1 + 0.05, W1 + 0.9, sine);
  const sk = p(t, SHRINK[0], SHRINK[1], sine);
  const c0: Pt = [mix(540, N[0][0], sk), mix(1080, N[0][1], sk)], s0 = mix(1, NS, sk);
  const roadK = R_ON.map((a) => p(t, a, a + 0.55, sine));
  const nodeK = N_ON.map((a) => p(t, a, a + 0.3));
  const left = p(t, LEAVE + 0.2, LEAVE + 0.9);
  const dimOld = mix(1, 0.5, left);
  const glow = p(t, N_ON[3], N_ON[3] + 0.5) * (0.75 + 0.25 * Math.sin((t - N_ON[3]) * 4));
  // the bead: rides the hook card down to its node, then the mover; it breathes while it waits (L5)
  const onCard: Pt = [c0[0], c0[1] - 80 * s0];
  const bead = t < LEAVE ? onCard : beadAt(t);
  const bSize = t < SHRINK[1] ? mix(64, 50, sk) : 50;
  const waitK = p(t, WAIT[0], WAIT[0] + 0.4);
  const breathe = 1 + 0.05 * waitK * Math.sin((t - WAIT[0]) * Math.PI * 1.5);
  const pulse = waitK > 0 ? ((t - WAIT[0]) % 1.3) / 1.3 : -1;
  const chipK = Math.min(p(t, wd('L4', 'Mărgeaua'), wd('L4', 'Mărgeaua') + 0.35), 1 - p(t, LEAVE - 0.3, LEAVE));
  const [bx, by] = toScr(c, bead);
  return (
    <AbsoluteFill>
      <div style={camCss(c)}>
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: tex }}>
          {CONTOURS.map((q, i) => <path key={i} d={q.d} fill={q.fill ? B.c.sage : 'none'} fillOpacity={q.fill ? 0.24 : 0} stroke={CHAR} strokeOpacity={0.16} strokeWidth={2} />)}
        </svg>
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {ROADS.map((r, i) => roadK[i] > 0 && (
            <path key={i} d={pathD(r)} fill="none" stroke={CHAR} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1"
              strokeDashoffset={1 - roadK[i]} opacity={i === 3 ? 0.9 : 0.9 * (i === 0 ? dimOld : mix(1, 0.7, left))} />
          ))}
          {roadK[0] > 0 && <circle cx={J[0]} cy={J[1]} r={9} fill={CHAR} opacity={roadK[0]} />}
          {/* the clips that come next: dashed outlines queued behind the new card, one per word of L5 */}
          {WAIT.map((a, i) => {
            const k = p(t, a, a + 0.35);
            return k > 0 ? <rect key={i} x={N[3][0] - 70 + 20 * (i + 1)} y={N[3][1] - 95 - 20 * (i + 1)} width={140} height={190} rx={18} fill="none"
              stroke={B.c.navy} strokeWidth={2.5} strokeDasharray="7 7" opacity={(0.75 - 0.18 * i) * k} /> : null;
          })}
        </svg>
        <ClipCard d={2} x={c0[0]} y={c0[1]} s={s0} o={t < SHRINK[1] ? 1 : dimOld} />
        {[1, 2].map((i) => nodeK[i] > 0 && <ClipCard key={i} d={i === 1 ? 3 : 0} x={N[i][0]} y={N[i][1]} s={NS * mix(0.94, 1, nodeK[i])} o={nodeK[i] * mix(1, 0.7, left)} />)}
        {nodeK[3] > 0 && <ClipCard d={4} x={N[3][0]} y={N[3][1]} s={NS * mix(0.94, 1, nodeK[3])} o={nodeK[3]} glow={glow} />}
      </div>
      {pulse >= 0 && (() => {
        const r = (30 + 50 * pulse) * c.s;
        return <div style={{ position: 'absolute', left: bx - r, top: by - r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: `3px solid ${B.c.gold}`, opacity: 0.6 * (1 - pulse) * waitK }} />;
      })()}
      <BeadDrawn at={[bx, by]} size={bSize * c.s} breathe={breathe} />
      {chipK > 0 && <Chip x={bx} y={by - 40 * c.s} k={chipK} slide={p(t, wd('L4', 'Mărgeaua'), wd('L4', 'Mărgeaua') + 0.35)} text="Mărgeaua" />}
    </AbsoluteFill>
  );
};

// ─── text: HUD (AI line, every frame until the end card's own), hook title, end card ─────────────────────────
const HudTest: React.FC<{ t: number }> = ({ t }) => {
  const k = 1 - p(t, CARD + 0.4, CARD + 0.55);
  return k <= 0 ? null : (
    <div style={{ position: 'absolute', left: B.x.left, top: B.y.top, background: B.c.navy, borderRadius: B.r.card, padding: '20px 30px 22px', opacity: k }}>
      <GoldBar />
      <div style={{ ...label, fontSize: 22, color: B.c.cream, marginTop: 14, whiteSpace: 'nowrap' }}>Test de stil · animație din cod</div>
      <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 26, color: B.c.cream, marginTop: 8, whiteSpace: 'nowrap' }}>Animație și voce generate cu AI</div>
    </div>
  );
};
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const out = 1 - p(t, W1 - 0.25, W1);
  const ln = (a: number) => { const k = p(t, a - 0.05, a + 0.3); return { opacity: k * out, transform: `translateY(${(1 - k) * 16}px)` }; };
  if (out <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: 380, width: B.x.safeRight - B.x.left }}>
      <div style={{ ...display(80, B.c.navy), ...ln(wd('L1', 'Încă')) }}>Încă un clip.</div>
      <div style={{ ...display(80, B.c.navy), marginTop: 6 }}>
        <span style={ln(wd('L2', 'Și'))}>Și încă unul. </span>
        <span style={{ ...ln(wd('L2', 'De')), color: B.c.goldDark }}>De ce?</span>
      </div>
    </div>
  );
};
const EndCardTest: React.FC<{ t: number }> = ({ t }) => {
  if (t < CARD) return null;
  const wipe = p(t, CARD, CARD + 0.36), edge = (1 - wipe) * H;
  const e = (dl: number): React.CSSProperties => { const k = p(t, CARD + dl, CARD + dl + 0.45); return { opacity: k, transform: `translateY(${(1 - k) * 16}px)` }; };
  return (
    <>
      <AbsoluteFill style={{ background: B.c.navy, transform: `translateY(${edge}px)` }}>
        <Img src={staticFile('logo_full.png')} style={{ position: 'absolute', left: (W - 520) / 2, top: 600, width: 520, height: 'auto', ...e(0.3) }} />
        <div style={{ position: 'absolute', left: 0, width: W, top: 900, display: 'flex', flexDirection: 'column', alignItems: 'center', ...e(0.45) }}>
          <GoldBar />
          <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 32, color: B.c.cream, marginTop: 22, whiteSpace: 'nowrap' }}>Drumuri de zi cu zi · test de stil</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${edge}px 0 0 0)` }}>
        <div style={{ position: 'absolute', left: 0, width: W, top: 1370, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
          <AiIcon size={40} color={B.c.cream} />
          <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 28, color: B.c.cream }}>Animație și voce generate cu AI.</span>
        </div>
      </AbsoluteFill>
    </>
  );
};

const PHRASES: Word[][] = [
  phrase('L3', 0),
  phrase('L4', 0, 4, [1]), phrase('L4', 4),
  phrase('L5', 0, undefined, [], CARD, true),
];

export const TestCod: React.FC = () => {
  useFonts();
  const t = useT();
  return (
    <AbsoluteFill style={{ background: B.c.cream }}>
      <Grain />
      {t < W1 + 0.05 && <Feed t={t} />}
      {t >= W1 && <MapScene t={t} />}
      <HookTitle t={t} />
      <HudTest t={t} />
      <Subtitles phrases={PHRASES} hideFrom={CARD} bg="rgba(14,29,51,0.85)" dim={0.6} />
      <EndCardTest t={t} />
      <Draft onNavy={t >= CARD + 0.2} />
    </AbsoluteFill>
  );
};

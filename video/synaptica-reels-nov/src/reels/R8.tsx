// R8 · „Detox pentru creier” (clip 0310). Full organic cut (~64 s) and an ad cut (~25.6 s, ends after „decizii greșite.”).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { B, H, W } from '../brand';
import {
  Card, ClinicPill, EndCard, Footage, GoldBar, IconCross, Insert, Subtitles, TopCard,
  colorMix, display, enter, label, mix, p, useFonts, useT, type Cam, type Word,
} from '../lib';
import subs from '../data/r8_subs.json';
import camera from '../data/r8_camera.json';
import edl from '../data/r8_edl.json';

const M = (subs as { marks: Record<string, number> }).marks;
const PH = (subs as { phrases: Word[][] }).phrases;
const CAMS = camera as Cam[];
export const R8_VIDEO_END = (edl as { total: number }).total;
const SEG = (edl as { segments: { out_in: number }[] }).segments.map((g) => g.out_in);
// 0 „Vrei detox” · 1 suplimente · 2 „îl pierzi în fiecare noapte” · 3 „dormi adânc… mentenanța” · 4 memoria/emoțiile ·
// 5 „activează mecanismele” · 6 „metaboliții… peste zi” · 7 „după o noapte…” · 8 nervos/neatent/uiți/decizii · 9 cafeaua ·
// 10 „nopțile… un chin” · 11–13 „și dacă creierul… noaptea” · 14 „La Synaptica… neurofeedback” · 15 „Această metodă…” ·
// 16 „tiparele corecte de somn” · 17 „și să reînvețe…” · 18 oboseală · 19 „suport real…” · 20 „Dă click…” · 21 „Te așteptăm…”
export const R8_AD_END = SEG[9] + 0.05;
// The ad's picture ends with segment 8: it freezes on that segment's last frame (no flash of the coffee take under the
// end-card wipe). Dropping the later cams makes Footage fall back to segment 8's cam, which its interpolate clamps at
// the end zoom, so the frozen frame keeps the same framing.
const AD_VIDEO_END = SEG[9];
const CAMS_AD = CAMS.filter((c) => c.s < AD_VIDEO_END - 0.01);
const INS = { s: SEG[2] - 0.15, e: SEG[7] + 0.03 };
// Hook swap: phase 1 rolls out as „creier?” ends; phase 2 rolls in only once phase 1's second line (exit starts
// 0.06 s later and lasts 0.3 s, see TopCard) has fully left its slot, so the two phases never share a slot.
const HOOK_OUT = SEG[1] - 0.3, HOOK_IN = HOOK_OUT + 0.06 + 0.3;

// stroke that draws in with k: 0→1 (same recipe as the lib icons)
const st = (k: number, color: string, w = 3.5) => ({
  fill: 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  pathLength: 1, strokeDasharray: '1', strokeDashoffset: 1 - Math.max(0, Math.min(1, k)),
});
const sans = (size: number, color: string): React.CSSProperties => ({ fontFamily: B.f.sans, fontWeight: 600, fontSize: size, color });

// ─── 01 · hook icons: a brain (detox?) · a capsule that gets crossed out ─────
const BRAIN_OUT = 'M-64 6 C-74 -18 -60 -46 -34 -52 C-20 -68 8 -70 22 -58 C42 -64 66 -50 66 -28 C80 -16 76 8 62 16 '
  + 'C62 30 50 38 36 36 L16 36 C8 46 -6 46 -14 40 C-30 48 -52 40 -56 26 C-66 22 -70 14 -64 6 Z';
const BRAIN_IN = [
  'M36 36 C50 44 44 60 26 58 C18 57 14 52 16 46',                                           // cerebellum
  'M2 42 C4 52 6 60 4 70',                                                                    // stem
  'M-34 -52 C-28 -38 -42 -30 -34 -16', 'M22 -58 C14 -44 26 -34 18 -20',
  'M-8 -24 C6 -18 4 -2 -8 4', 'M-56 26 C-42 16 -26 22 -20 10', 'M66 -28 C52 -26 46 -14 50 -2', 'M26 8 C36 2 46 8 48 18',
];
const HookIcon: React.FC = () => {
  const t = useT();
  const brain = p(t, 0.0, 0.5) * (1 - p(t, SEG[1] - 0.1, SEG[1] + 0.2));
  const draw = p(t, 0.0, 1.0);
  const cap = p(t, SEG[1] + 0.05, SEG[1] + 0.45) * (1 - p(t, INS.s - 0.1, INS.s + 0.15));
  const capDraw = p(t, SEG[1] + 0.05, SEG[1] + 0.85);
  const cross = p(t, M.degeaba - 0.1, M.degeaba + 0.5);
  return (
    <>
      {brain > 0 && <g opacity={brain}>
        <path d={BRAIN_OUT} {...st(draw, B.c.gold, 4)} />
        {BRAIN_IN.map((d, i) => <path key={i} d={d} {...st(p(t, 0.35 + i * 0.08, 1.0 + i * 0.08), B.c.gold, 3.5)} />)}
        {[[-40, -70, 0.5], [58, -64, 0.7], [70, 46, 0.9]].map(([x, y, a], i) => (       // three small „clean” sparks
          <path key={i} d={`M${x} ${y - 9} V${y + 9} M${x - 9} ${y} H${x + 9}`} {...st(p(t, a, a + 0.3), B.c.cream, 2.5)} />
        ))}
      </g>}
      {cap > 0 && <g opacity={cap}>
        <g transform="rotate(-40) translate(0 -2)">
          <rect x="-56" y="-22" width="112" height="44" rx="22" {...st(capDraw, B.c.cream, 4)} />
          <path d="M0 -22 V22" {...st(p(t, SEG[1] + 0.5, SEG[1] + 0.8), B.c.cream, 4)} />
          <rect x="-50" y="-16" width="50" height="32" rx="16" fill={B.c.gold} opacity={0.85 * p(t, SEG[1] + 0.6, SEG[1] + 0.9)} />
        </g>
        <path d="M-58 -58 L58 58" {...st(cross, B.c.gold, 6)} />
        <path d="M58 -58 L-58 58" {...st(p(t, M.degeaba + 0.15, M.degeaba + 0.6), B.c.gold, 6)} />
      </g>}
    </>
  );
};

// The descender of „pentru” stays clipped at the top of line 2's slot for the ~0.2 s tail of its exit ease. A navy
// strip over that band (the card is navy, so the strip itself is invisible) fades it out once the line's body has
// left, and is gone before phase 2 rolls in: the card is clean between the two phases.
const HookSwapMask: React.FC = () => {
  const t = useT();
  const a = HOOK_OUT + 0.06 + 0.06;
  if (t < a || t >= HOOK_IN) return null;
  const top = B.y.top + 20 + Math.round(70 * 1.12) - 12;                     // TopCard: text top 20, slot 2 starts lh − 10
  return <div style={{ position: 'absolute', left: B.x.left + 30, top, width: 710, height: 30, background: B.c.navy, opacity: p(t, a, a + 0.05) }} />;
};

// ─── 02 · full-screen: the night. Restless line → deep slow waves, then the brain's three night jobs ───
const MOON = { x: 540, y: 690, r: 92 };
const STARS = [[300, 600, 3], [372, 760, 2.5], [760, 590, 3.5], [820, 770, 2.5], [690, 840, 2], [240, 700, 2], [880, 680, 2], [420, 560, 2]];
const ROLES = [
  { y: 1012, text: 'consolidează memoria', at: () => M.consolideaza, icon: 'net' },
  { y: 1124, text: 'reglează emoțiile', at: () => M.regleaza, icon: 'heart' },
  { y: 1236, text: 'curăță ce s-a acumulat peste zi', at: () => M.debaraseaza, icon: 'drop' },
] as const;
const RoleIcon: React.FC<{ kind: string; k: number }> = ({ kind, k }) => {
  const c = B.c.gold;
  if (kind === 'net') return (
    <g>
      <path d="M-15 12 L0 -14 L15 12 Z" {...st(p(k, 0.3, 1), c, 3)} />
      {[[-15, 12], [0, -14], [15, 12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6.5} {...st(p(k, i * 0.12, 0.4 + i * 0.12), c, 3.5)} fill={B.c.navy} />)}
    </g>
  );
  if (kind === 'heart') return <path d="M0 17 C-24 2 -22 -19 -9 -18 C-4 -18 -1 -14 0 -10 C1 -14 4 -18 9 -18 C22 -19 24 2 0 17 Z" {...st(k, c, 3.5)} />;
  return (
    <g>
      <path d="M0 -20 C9 -8 15 0 15 7 A15 15 0 0 1 -15 7 C-15 0 -9 -8 0 -20 Z" {...st(k, c, 3.5)} />
      <path d="M-7 8 A8 8 0 0 0 1 15" {...st(p(k, 0.6, 1), c, 3)} />
    </g>
  );
};
const SceneNight: React.FC = () => {
  const t = useT();
  const s = INS.s + 0.2;
  const moonDraw = p(t, s + 0.15, s + 1.2);
  const deep = p(t, M.dormi2 - 0.2, M.adanc + 0.8);                            // restless → deep slow waves
  const starsK = p(t, s + 0.4, s + 1.4);
  const waveIn = p(t, s + 0.5, s + 1.4);
  // titles: A „Îl pierzi / în fiecare noapte…” → B „Somn adânc” + „creierul își face mentenanța”
  const aIn = p(t, M.pierzi - 0.28, M.pierzi + 0.12), aL2 = p(t, M.pierzi - 0.1, M.pierzi + 0.3), aOut = p(t, SEG[3] - 0.25, SEG[3] + 0.05);
  const aSub = p(t, M.dormi1 - 0.35, M.dormi1 + 0.05);
  const bIn = p(t, SEG[3] + 0.05, SEG[3] + 0.45), bGold = p(t, M.adanc - 0.05, M.adanc + 0.3);
  const bSub = p(t, M.creierul1 - 0.15, M.creierul1 + 0.25), mGold = p(t, M.mentenanta - 0.05, M.mentenanta + 0.3);
  // wave across the screen under the moon
  const x0 = 120, x1 = 960, y0 = 900, ph = t * 2.4;
  let d = '';
  for (let x = x0; x <= x1; x += 5) {
    const u = (x - x0) / (x1 - x0);
    const env = Math.sin(Math.PI * u);                                        // fades towards both ends
    const restless = 15 * (0.55 * Math.sin(x * 0.11 + t * 9) + 0.3 * Math.sin(x * 0.27 - t * 13) + 0.15 * Math.sin(x * 0.61 + t * 19));
    const slow = 46 * Math.sin(u * Math.PI * 3.2 - ph * 0.5);
    d += `${x === x0 ? 'M' : 'L'}${x} ${(y0 + env * mix(restless, slow, deep)).toFixed(1)} `;
  }
  const waveCol = colorMix(deep, B.c.cream, B.c.gold);
  return (
    <AbsoluteFill>
      {/* title A */}
      {aOut < 1 && <div style={{ position: 'absolute', left: 0, width: W, top: 290, textAlign: 'center', opacity: aIn * (1 - aOut) }}>
        <div style={{ ...display(84), ...enter(aIn) }}>Îl pierzi</div>
        <div style={{ ...display(84), ...enter(aL2) }}>în fiecare <span style={{ color: B.c.gold }}>noapte</span>…</div>
        <div style={{ ...sans(38, B.c.cream), opacity: 0.9, marginTop: 20, ...enter(aSub) }}>în care nu dormi cum trebuie</div>
      </div>}
      {/* title B */}
      {bIn > 0 && <div style={{ position: 'absolute', left: 0, width: W, top: 320, textAlign: 'center', ...enter(bIn) }}>
        <div style={display(92)}>Somn <span style={{ color: colorMix(bGold, B.c.cream, B.c.gold) }}>adânc</span></div>
        <div style={{ ...sans(40, B.c.cream), marginTop: 22, ...enter(bSub) }}>
          creierul își face <span style={{ color: colorMix(mGold, B.c.cream, B.c.gold) }}>mentenanța</span>
        </div>
      </div>}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        {STARS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={B.c.cream} opacity={starsK * (0.35 + 0.25 * Math.sin(t * 1.3 + i * 1.7) ** 2)} />
        ))}
        {/* crescent moon: cream outline while sleep is poor, gold once it is deep */}
        <path d={`M${MOON.x + 22} ${MOON.y - MOON.r} A${MOON.r} ${MOON.r} 0 1 0 ${MOON.x + 30} ${MOON.y + MOON.r - 6} `
          + `A${MOON.r * 0.78} ${MOON.r * 0.78} 0 1 1 ${MOON.x + 22} ${MOON.y - MOON.r} Z`}
          {...st(moonDraw, colorMix(deep, B.c.cream, B.c.gold), 5)} fill={B.c.gold} fillOpacity={0.16 * deep} />
        <path d={d} fill="none" stroke={waveCol} strokeOpacity={mix(0.6, 1, deep) * waveIn} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        {/* roles */}
        {ROLES.map((r) => {
          const k = p(t, r.at() - 0.15, r.at() + 0.3);
          if (k <= 0) return null;
          return (
            <g key={r.text} opacity={k} transform={`translate(0 ${(1 - k) * B.slide})`}>
              <circle cx={150} cy={r.y} r={40} fill="none" stroke={B.c.gold} strokeOpacity={0.45} strokeWidth={2.5} />
              <g transform={`translate(150 ${r.y})`}><RoleIcon kind={r.icon} k={p(t, r.at() - 0.05, r.at() + 0.7)} /></g>
            </g>
          );
        })}
      </svg>
      {ROLES.map((r) => {
        const k = p(t, r.at() - 0.15, r.at() + 0.3);
        if (k <= 0) return null;
        return <div key={r.text} style={{ position: 'absolute', left: 218, top: r.y - 28, ...sans(44, B.c.cream), lineHeight: '56px', ...enter(k, 'left') }}>{r.text}</div>;
      })}
      <div style={{ position: 'absolute', right: W - B.x.safeRight, top: 938, ...sans(20, B.c.cream), fontWeight: 400, opacity: 0.55 * waveIn }}>
        Reprezentare ilustrativă
      </div>
    </AbsoluteFill>
  );
};

// ─── 03 · after a sleepless night: four effects, each on its word ────────────
const EffIcon: React.FC<{ kind: number; k: number }> = ({ kind, k }) => {
  const c = B.c.goldDark;
  switch (kind) {
    case 0: return <path d="M-20 4 L-11 -10 L-3 12 L5 -12 L13 8 L20 -2" {...st(k, c, 3.5)} />;                          // nervous spikes
    case 1: return <g><circle r="17" {...st(k, c, 3)} /><circle cx="8" cy="-7" r="4.5" fill={c} opacity={p(k, 0.6, 1)} />
      <circle cx="-9" cy="9" r="3" fill={c} opacity={p(k, 0.7, 1)} /></g>;                                             // scattered focus
    case 2: return <path d="M-9 -8 A9 9 0 1 1 2 1 C0 3 0 6 0 9 M0 17 L0 17.5" {...st(k, c, 3.8)} />;                     // „?”
    default: return <g><path d="M0 19 V3 M0 3 L-13 -12 M0 3 L13 -12" {...st(k, c, 3.5)} />
      <path d="M-19 -18 L-9 -8 M-9 -18 L-19 -8" {...st(p(k, 0.6, 1), c, 3)} /></g>;                                    // a wrong turn
  }
};
const EffectsCard: React.FC<{ ad: boolean }> = ({ ad }) => {
  const t = useT();
  const s = M.noapte2 - 0.3, e = ad ? R8_AD_END + 0.5 : SEG[9] + 0.2;   // ad: stays solid until the end card covers it
  const grow = p(t, M.nervos - 0.55, M.nervos - 0.1);
  const items = [
    { t: 'mai nervos', at: M.nervos }, { t: 'mai neatent', at: M.neatent },
    { t: 'uiți lucruri', at: M.uiti }, { t: 'decizii greșite', at: M.decizii },
  ];
  return (
    <Card s={s} e={e} top={1100} h={mix(128, 296, grow)} pad="28px 40px">
      <GoldBar />
      <div style={{ ...display(46, B.c.navy), marginTop: 16 }}>După o noapte nedormită</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 14, columnGap: 20, marginTop: 24 }}>
        {items.map((it, i) => {
          const k = p(t, it.at - 0.15, it.at + 0.25);
          return (
            <div key={it.t} style={{ display: 'flex', alignItems: 'center', gap: 16, height: 58, ...enter(k) }}>
              <svg width={52} height={52} viewBox="-26 -26 52 52" style={{ flex: 'none' }}><EffIcon kind={i} k={p(t, it.at - 0.1, it.at + 0.6)} /></svg>
              <span style={sans(37, B.c.navy)}>{it.t}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

// ─── 04 · coffee: ✕ rezolvă · doar temporar ──────────────────────────────────
const CoffeeCard: React.FC = () => {
  const t = useT();
  const s = M.cafeaua - 0.35, e = SEG[10] + 0.55;
  const cup = p(t, s + 0.1, s + 0.9);
  const steam = (i: number) => p(t, s + 0.6 + i * 0.15, s + 1.3 + i * 0.15);
  const r1 = p(t, M.rezolva - 0.25, M.rezolva + 0.15), strike = p(t, M.rezolva + 0.2, M.rezolva + 0.6);
  const r2 = p(t, M.doar - 0.15, M.doar + 0.25), gold = p(t, M.temporar - 0.05, M.temporar + 0.3);
  const sway = (i: number) => 3 * Math.sin(t * 2.2 + i * 1.3);              // gentle, continuous drift (no loop snap)
  return (
    <Card s={s} e={e} top={1100} h={262} pad="28px 40px">
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Cafeaua</div>
      <svg width={190} height={190} viewBox="-95 -95 190 190" style={{ position: 'absolute', right: 44, top: 44 }}>
        <path d="M-52 -14 H40 V22 C40 50 22 64 -6 64 C-34 64 -52 50 -52 22 Z" {...st(cup, B.c.navy, 5)} />
        <path d="M40 -2 C66 -2 66 34 38 34" {...st(p(t, s + 0.5, s + 1.0), B.c.navy, 5)} />
        <path d="M-64 76 H52" {...st(p(t, s + 0.6, s + 1.0), B.c.navy, 5)} />
        {[-30, -6, 18].map((x, i) => (
          <path key={x} d={`M${x} -30 C${x - 12 + sway(i)} -44 ${x + 12 - sway(i)} -56 ${x + sway(i)} -72`}
            {...st(steam(i), B.c.goldDark, 4)} opacity={0.9} />
        ))}
      </svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 22, ...enter(r1), opacity: r1 * mix(1, 0.5, strike) }}>
        <IconCross k={p(t, M.rezolva - 0.2, M.rezolva + 0.4)} size={52} />
        <span style={{ ...display(54, B.c.navy), position: 'relative', display: 'inline-block' }}>
          rezolvă
          <span style={{ position: 'absolute', left: -4, top: '54%', height: 5, marginTop: -2.5, borderRadius: 3,
            width: `calc(${strike} * (100% + 8px))`, background: B.c.charcoal }} />
        </span>
      </div>
      <div style={{ ...display(54, B.c.navy), marginTop: 12, marginLeft: 70, ...enter(r2) }}>
        doar <span style={{ color: colorMix(gold, B.c.navy, B.c.goldDark) }}>temporar</span>
      </div>
    </Card>
  );
};

// ─── 05 · neurofeedback: a restless wave settles into a regular sleep pattern (illustrative) ───
const NF = { s: SEG[15] + 0.1, e: SEG[18] + 0.25, h: 318 };
const NeuroCard: React.FC = () => {
  const t = useT();
  const title = p(t, M.antreneaza - 0.2, M.antreneaza + 0.2);
  const l2 = p(t, M.refaca - 0.2, M.refaca + 0.2), gold = p(t, M.tiparele - 0.05, M.tiparele + 0.35);
  const settle = p(t, M.refaca, M.somn + 0.6);
  const moon = p(t, M.doarma - 0.2, M.doarma + 0.5);
  const waveIn = p(t, NF.s + 0.2, NF.s + 0.8);
  const x0 = 40, x1 = 800, yc = 246;
  let d = '';
  for (let x = x0; x <= x1; x += 4) {
    const u = (x - x0) / (x1 - x0);
    const restless = 24 * (0.5 * Math.sin(x * 0.19 + t * 11) + 0.3 * Math.sin(x * 0.47 - t * 15) + 0.2 * Math.sin(x * 1.07 + t * 21));
    const sleep = 24 * Math.sin(u * Math.PI * 5 - t * 1.6);                  // slow, regular
    d += `${x === x0 ? 'M' : 'L'}${x} ${(yc + mix(restless, sleep, settle)).toFixed(1)} `;
  }
  return (
    <Card s={NF.s} e={NF.e} top={1100} h={NF.h} pad="26px 40px">
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Neurofeedback</div>
      <div style={{ ...display(46, B.c.navy), marginTop: 10, ...enter(title) }}>Poate ajuta creierul</div>
      <div style={{ ...display(46, B.c.navy), marginTop: 2, ...enter(l2) }}>
        să-și refacă <span style={{ color: colorMix(gold, B.c.navy, B.c.goldDark) }}>tiparele de somn</span>
      </div>
      <svg width={952} height={NF.h} viewBox={`0 0 952 ${NF.h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={d} fill="none" stroke={colorMix(settle, B.c.navy, B.c.goldDark)} strokeOpacity={waveIn} strokeWidth={5}
          strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - waveIn} />
        <g transform={`translate(868 ${yc - 4})`} opacity={moon}>
          <path d="M6 -26 A26 26 0 1 0 10 22 A20 20 0 1 1 6 -26 Z" fill={B.c.goldDark} />
        </g>
      </svg>
      {/* right edge inside the safe line (B.x.safeRight), clear of the Reels right rail */}
      <div style={{ position: 'absolute', right: 40 + (B.x.right - B.x.safeRight), bottom: 14, ...sans(19, B.c.charcoal), fontWeight: 400, opacity: 0.62 * waveIn }}>
        Reprezentare ilustrativă
      </div>
    </Card>
  );
};

/** ClinicPill with an exit (the lib pill stays until the end card). */
const PillWindow: React.FC<{ s: number; s2: number; e?: number }> = ({ s, s2, e = 1e9 }) => {
  const t = useT();
  if (t > e) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - p(t, e - 0.3, e) }}><ClinicPill s={s} s2={s2} /></div>;
};

export const R8: React.FC<{ variant: 'full' | 'ad' }> = ({ variant }) => {
  useFonts();
  const end = variant === 'ad' ? R8_AD_END : R8_VIDEO_END;
  return (
    <AbsoluteFill style={{ background: B.c.navy }}>
      {variant === 'ad'
        ? <Footage src="r8.mp4" cams={CAMS_AD} videoEnd={AD_VIDEO_END} />
        : <Footage src="r8.mp4" cams={CAMS} videoEnd={R8_VIDEO_END} />}
      <Insert s={INS.s} e={INS.e}><SceneNight /></Insert>
      <TopCard hideAt={INS.s + 0.05} icon={<HookIcon />} phases={[
        { in: -0.4, out: HOOK_OUT, lines: [['Vrei', 'detox'], ['pentru', 'creier?']], gold: { detox: M.detox } },
        { in: HOOK_IN, out: 99, lines: [['Nu-l', 'găsești'], ['în', 'suplimente.']], gold: { 'suplimente.': M.suplimente } },
      ]} />
      <HookSwapMask />
      <EffectsCard ad={variant === 'ad'} />
      {variant === 'full' && <CoffeeCard />}
      {variant === 'full' && <PillWindow s={M.la - 0.1} s2={M.neurofeedback} e={NF.s + 0.05} />}
      {variant === 'full' && <NeuroCard />}
      {variant === 'full' && <PillWindow s={M.te_asteptam - 0.02} s2={M.te_asteptam + 0.4} />}
      <Subtitles phrases={PH} navy={[[INS.s + 0.2, INS.e]]} hideFrom={end} />
      <EndCard s={end} />
    </AbsoluteFill>
  );
};

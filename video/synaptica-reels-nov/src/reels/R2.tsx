// R2 · „Fluxul de gânduri” (clip 0306). Full organic cut (~42.5 s) and an ad cut (~23 s, ends after „automatismele de gândire”).
import React from 'react';
import { AbsoluteFill, Freeze, useCurrentFrame } from 'remotion';
import { B, FPS, H, W } from '../brand';
import {
  Card, ClinicPill, EndCard, Footage, GoldBar, IconCheck, IconCross, Insert, Subtitles, TopCard,
  colorMix, display, enter, label, lin, mix, p, useFonts, useT, type Cam, type Word,
} from '../lib';
import subs from '../data/r2_subs.json';
import camera from '../data/r2_camera.json';
import edl from '../data/r2_edl.json';

const M = (subs as { marks: Record<string, number> }).marks;
const PH = (subs as { phrases: Word[][] }).phrases;
const CAMS = camera as Cam[];
export const R2_VIDEO_END = (edl as { total: number }).total;
const SEG = (edl as { segments: { out_in: number }[] }).segments.map((g) => g.out_in);
// segments: 0 flux · 1 gând negativ · 2 întrebare · 3 „La Synaptica… cerc vicios” · 4 automatisme · 5 metoda · 6 flexibilitate ·
// 7 blocaje/odihnă · 8 „Creierul nu este împotriva ta” · 9 „Te putem ghida” · 10 „Lasă-ne un mesaj…”
export const R2_AD_END = SEG[5] + 0.05;
// the ad's footage and camera hold the last frame of segment 4 (no flash of the metoda take under the end-card wipe)
const AD_LAST = Math.round(SEG[5] * FPS) - 1;
const INS = { s: SEG[3] - 0.15, e: SEG[5] + 0.03 };

// ─── 01 · hook icons: thoughts looping · a negative thought growing · a question at night ───
const HookIcon: React.FC = () => {
  const t = useT();
  const loop = p(t, 0.0, 0.5) * (1 - p(t, SEG[1] - 0.1, SEG[1] + 0.2));
  const ang = 1.6 * t + 0.35 * t * t;                                        // the loop speeds up
  const grow = p(t, SEG[1] + 0.1, SEG[1] + 0.5) * (1 - p(t, SEG[2] - 0.1, SEG[2] + 0.2));
  const r = mix(10, 50, p(t, M.creasca - 0.1, M.problema + 0.4, (x) => x));
  const moon = p(t, SEG[2] + 0.15, SEG[2] + 0.9) * (1 - p(t, INS.s - 0.1, INS.s + 0.15));
  const q = p(t, M.raspuns - 0.1, M.raspuns + 0.3) * (1 - p(t, INS.s - 0.1, INS.s + 0.15));
  return (
    <>
      {loop > 0 && <g opacity={loop}>
        <circle r="48" fill="none" stroke={B.c.cream} strokeOpacity={0.35} strokeWidth="2.5" strokeDasharray="4 8" />
        {[0, 1, 2].map((i) => {
          const a = ang + (i * 2 * Math.PI) / 3;
          return <circle key={i} cx={Math.cos(a) * 48} cy={Math.sin(a) * 48} r={i === 0 ? 15 : 11} fill="none" stroke={B.c.gold} strokeWidth="3.5" />;
        })}
        <circle r="6" fill={B.c.gold} />
      </g>}
      {grow > 0 && <g opacity={grow}>
        <circle r={r} fill={B.c.cream} fillOpacity={0.14} stroke={B.c.gold} strokeWidth="3.5" />
        <circle r={Math.max(4, r * 0.32)} fill={B.c.gold} />
      </g>}
      {moon > 0 && <g opacity={moon}>
        <path d="M18 -42 A46 46 0 1 0 22 40 A36 36 0 1 1 18 -42 Z" fill="none" stroke={B.c.gold} strokeWidth="4" strokeLinejoin="round"
          pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p(t, SEG[2] + 0.15, SEG[2] + 1.0)} transform="translate(-10 0)" />
        {q > 0 && <text x="44" y="-6" textAnchor="middle" fontFamily="Fraunces Variable" fontSize={60} fill={B.c.cream} opacity={q}>?</text>}
        {[[-52, -40], [50, 34], [-40, 52]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3} fill={B.c.cream} opacity={moon * p(t, M.treaz + i * 0.15, M.treaz + 0.3 + i * 0.15)} />
        ))}
      </g>}
    </>
  );
};

// ─── 02 · full-screen: the vicious circle opens into a new path ────────────────
const C = { x: 540, y: 1000, r: 250 };
const NODES = [                                                            // label centre (lx, ly) sits outside the loop
  { a: -90, lines: ['un gând negativ'], lx: 540, ly: 710, at: 0 },
  { a: 30, lines: ['întrebări', 'fără răspuns'], lx: 826, ly: 1196, at: 0.35 },
  { a: 150, lines: ['nopți', 'nedormite'], lx: 254, ly: 1196, at: 0.7 },
];
const SceneCircle: React.FC = () => {
  const t = useT();
  const s = INS.s + 0.2;
  const draw = p(t, s, s + 0.9);
  const loopDim = mix(1, 0.32, p(t, M.vicios + 0.25, M.vicios + 0.7));
  const runner = (t - s) * 2.6;                                             // a dot circling the loop
  const exitK = p(t, M.iesi - 0.05, M.iesi + 0.9);
  const title = p(t, M.cerc - 0.2, M.cerc + 0.25);
  const newPath = p(t, M.schimbi - 0.1, M.automatismele + 0.5);
  const exitAng = -20 * Math.PI / 180;                                     // leaves the loop at the upper right
  const ex = C.x + Math.cos(exitAng) * C.r, ey = C.y + Math.sin(exitAng) * C.r;
  const exitD = `M${ex} ${ey} C ${ex + 90} ${ey - 40} ${ex + 120} ${ey - 170} ${ex + 70} ${ey - 300}`;
  const runAng = exitK > 0 ? exitAng : runner;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, width: W, top: 300, textAlign: 'center', ...display(84), ...enter(title) }}>
        Un cerc <span style={{ color: B.c.gold }}>vicios</span>
      </div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={loopDim}>
          <circle cx={C.x} cy={C.y} r={C.r} fill="none" stroke={B.c.gold} strokeWidth="6" transform={`rotate(-90 ${C.x} ${C.y})`}
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
          {[0, 120, 240].map((d) => {                                        // arrowheads around the loop
            const a = ((d + 60) * Math.PI) / 180, x = C.x + Math.cos(a) * C.r, y = C.y + Math.sin(a) * C.r;
            return <path key={d} d="M-14 -12 L4 0 L-14 12" fill="none" stroke={B.c.gold} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
              transform={`translate(${x} ${y}) rotate(${d + 150})`} opacity={draw >= 1 ? 1 : 0} />;
          })}
          {NODES.map((n) => {
            const k = p(t, s + 0.6 + n.at, s + 1.0 + n.at);
            const a = (n.a * Math.PI) / 180, x = C.x + Math.cos(a) * C.r, y = C.y + Math.sin(a) * C.r;
            return (
              <g key={n.lines[0]} opacity={k}>
                <circle cx={x} cy={y} r="16" fill={B.c.navy} stroke={B.c.cream} strokeWidth="4" />
                <text x={n.lx} y={n.ly} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={32} fill={B.c.cream}>
                  {n.lines.map((l, i) => <tspan key={i} x={n.lx} dy={i ? 40 : 0}>{l}</tspan>)}
                </text>
              </g>
            );
          })}
        </g>
        {exitK < 1 && draw >= 1 && <circle cx={C.x + Math.cos(runAng) * C.r} cy={C.y + Math.sin(runAng) * C.r} r="13" fill={B.c.gold} />}
        {exitK > 0 && <>
          <path d={exitD} fill="none" stroke={B.c.gold} strokeWidth="8" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - exitK} />
          <circle cx={mix(ex, ex + 70, exitK)} cy={mix(ey, ey - 300, exitK)} r="14" fill={B.c.gold} />
        </>}
        {newPath > 0 && <g opacity={newPath}>
          <path d={`M${ex + 70} ${ey - 300} l-14 -22 M${ex + 70} ${ey - 300} l22 -12`} fill="none" stroke={B.c.gold} strokeWidth="7" strokeLinecap="round" />
        </g>}
      </svg>
      <div style={{ position: 'absolute', left: 0, width: W, top: C.y + C.r + 105, textAlign: 'center', fontFamily: B.f.sans, fontWeight: 600,
        fontSize: 36, color: B.c.gold, ...enter(newPath) }}>alte automatisme de gândire</div>
    </AbsoluteFill>
  );
};

// ─── 03 · Metoda: ✕ nu-ți spune ce ai în cap · ✓ flexibilitate (rigid line → flexible wave, past the blocks, then rest) ───
const MT = { s: SEG[5] + 0.15, e: SEG[8] - 0.05, h: 330 };
const Wave: React.FC<{ t: number }> = ({ t }) => {
  const flex = p(t, M.flexibilitatea - 0.1, M.flexibilitatea + 0.7);
  const calm = p(t, M.odihneasca - 0.1, M.odihneasca + 0.9);
  const blocks = p(t, M.blocaje - 0.15, M.blocaje + 0.2) * (1 - p(t, M.blocaje + 0.45, M.blocaje + 1.0));
  const amp = mix(26, 8, calm), x0 = 40, x1 = 912, phase = t * 5.2;
  let d = '';
  for (let x = x0; x <= x1; x += 6) {
    const u = (x - x0) / 70;
    const zig = 26 * (2 * Math.abs(2 * (u / 2 - Math.floor(u / 2 + 0.5))) - 1);          // rigid triangle wave
    const smooth = amp * Math.sin(u * Math.PI * 0.9 - phase * (1 - calm * 0.7));
    d += `${x === x0 ? 'M' : 'L'}${x} ${(250 + mix(zig, smooth, flex)).toFixed(1)} `;
  }
  return (
    <svg width={952} height={MT.h} viewBox={`0 0 952 ${MT.h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={d} fill="none" stroke={colorMix(flex, B.c.navy, B.c.gold)} strokeWidth={6} strokeLinejoin={flex > 0.5 ? 'round' : 'miter'} />
      {[300, 520, 740].map((x, i) => (
        <rect key={x} x={x - 22} y={228} width={44} height={44} rx={8} fill={B.c.navy} opacity={blocks}
          transform={`translate(${x} 250) scale(${mix(1, 0.4, p(t, M.blocaje + 0.45 + i * 0.12, M.blocaje + 0.95 + i * 0.12))}) translate(${-x} -250)`} />
      ))}
      <path d="M884 196 A16 16 0 1 0 900 222 A12 12 0 1 1 884 196 Z" fill={B.c.gold} opacity={calm} />
    </svg>
  );
};
const MethodCard: React.FC = () => {
  const t = useT();
  const r1 = p(t, M.spuna - 0.6, M.spuna - 0.2), r1off = p(t, M.ci, M.ci + 0.4);
  const r2 = p(t, M.flexibilitatea - 0.15, M.flexibilitatea + 0.25);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 16, height: 56 };
  return (
    <Card s={MT.s} e={MT.e} h={MT.h} top={1100} pad="26px 40px">
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Metoda noastră</div>
      <div style={{ display: 'flex', gap: 34, marginTop: 14 }}>
        <div style={{ ...row, ...enter(r1), opacity: r1 * mix(1, 0.45, r1off) }}>
          <IconCross k={p(t, M.spuna - 0.4, M.spuna + 0.2)} size={44} />
          <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 28, color: B.c.navy }}>nu-ți spune ce ai în cap</span>
        </div>
        <div style={{ ...row, ...enter(r2) }}>
          <IconCheck k={p(t, M.flexibilitatea, M.flexibilitatea + 0.5)} size={44} />
          <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 28, color: B.c.navy }}>flexibilitate</span>
        </div>
      </div>
      <Wave t={t} />
    </Card>
  );
};

// ─── 04 · quote ───────────────────────────────────────────────────────────────
const QuoteCard: React.FC = () => {
  const t = useT();
  const s = SEG[8] - 0.05, e = SEG[9] + 0.1;
  const l2 = p(t, M.insa - 0.15, M.insa + 0.25), g = p(t, M.ghidajul - 0.05, M.ghidajul + 0.3);
  return (
    <Card s={s} e={e} h={250} top={1100} pad="30px 44px">
      <GoldBar />
      <div style={{ ...display(54, B.c.navy), marginTop: 18 }}>Creierul nu este împotriva ta,</div>
      <div style={{ ...display(54, B.c.navy), marginTop: 6, ...enter(l2) }}>
        însă are nevoie de <span style={{ color: colorMix(g, B.c.navy, B.c.goldDark) }}>ghidajul tău.</span>
      </div>
    </Card>
  );
};

export const R2: React.FC<{ variant: 'full' | 'ad' }> = ({ variant }) => {
  useFonts();
  const frame = useCurrentFrame();
  const end = variant === 'ad' ? R2_AD_END : R2_VIDEO_END;
  const footage = <Footage src="r2.mp4" cams={CAMS} videoEnd={R2_VIDEO_END} />;
  return (
    <AbsoluteFill style={{ background: B.c.navy }}>
      {variant === 'ad' && frame >= AD_LAST ? <Freeze frame={AD_LAST}>{footage}</Freeze> : footage}
      <Insert s={INS.s} e={INS.e}><SceneCircle /></Insert>
      <TopCard hideAt={INS.s + 0.05} icon={<HookIcon />} phases={[
        { in: -0.4, out: SEG[1] - 0.05, lines: [['Când', 'gândurile'], ['nu', 'se', 'mai', 'opresc…']], gold: { gândurile: M.ganduri } },
        { in: SEG[1] - 0.02, out: SEG[2] - 0.05, lines: [['Un', 'gând', 'negativ'], ['lăsat', 'să', 'crească…']], gold: { 'crească…': M.creasca } },
        { in: SEG[2] - 0.02, out: 99, lines: [['O', 'întrebare'], ['fără', 'răspuns…']], gold: { 'răspuns…': M.raspuns } },
      ]} />
      {variant === 'full' && <MethodCard />}
      {variant === 'full' && <QuoteCard />}
      {variant === 'full' && <ClinicPill s={M.te_putem - 0.1} s2={M.lasa} />}
      <Subtitles phrases={PH} navy={[[INS.s + 0.2, INS.e]]} hideFrom={end} />
      <EndCard s={end} />
    </AbsoluteFill>
  );
};

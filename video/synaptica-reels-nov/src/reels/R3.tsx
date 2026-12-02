// R3 · „Unde îți este gândul” (clip 0307). Full organic cut (~51.5 s) and an ad cut (~21 s, ends after „momentul de acum”).
import React from 'react';
import { AbsoluteFill, Freeze, useCurrentFrame } from 'remotion';
import { B, FPS, H, W } from '../brand';
import {
  Card, ClinicPill, EndCard, Footage, GoldBar, Insert, Subtitles, TopCard,
  colorMix, display, enter, label, lin, mix, p, useFonts, useT, type Cam, type Word,
} from '../lib';
import subs from '../data/r3_subs.json';
import camera from '../data/r3_camera.json';
import edl from '../data/r3_edl.json';

const M = (subs as { marks: Record<string, number> }).marks;
const PH = (subs as { phrases: Word[][] }).phrases;
const CAMS = camera as Cam[];
export const R3_VIDEO_END = (edl as { total: number }).total;
const SEG = (edl as { segments: { out_in: number }[] }).segments.map((g) => g.out_in);
// 0 „unde este gândul” · 1 „nu trăim în prezent” · 2 trecut · 3 „reparăm ce s-a dus” · 4 viitor · 5 „momentul de acum” ·
// 6 „te ajutăm… brainmapping” · 7 neurofeedback · 8 „Practic…” · 9 zgomot/simțuri · 10 „Știm…” · 11 esențial · 12 „aici și acum” ·
// 13 „Vrei să fii în prezent?…” · 14 „Scrie-ne…” · 15 „Te așteptăm…”
export const R3_AD_END = SEG[6] + 0.05;
// the ad's footage and camera hold the last frame of segment 5 (no flash of the „te ajutăm…” take under the end-card wipe)
const AD_LAST = Math.round(SEG[6] * FPS) - 1;
const INS = { s: SEG[2] - 0.15, e: SEG[6] + 0.03 };

// ─── 01 · hook icons: a wandering thought · a clock that runs ─────────────────
const HookIcon: React.FC = () => {
  const t = useT();
  const wander = p(t, 0, 0.5) * (1 - p(t, SEG[1] - 0.1, SEG[1] + 0.2));
  const x = 44 * Math.sin(t * 2.3) * Math.cos(t * 0.9), y = 36 * Math.sin(t * 3.1 + 1);
  const clock = p(t, SEG[1] + 0.1, SEG[1] + 0.7) * (1 - p(t, INS.s - 0.1, INS.s + 0.15));
  const hand = (t - SEG[1]) * 4;
  return (
    <>
      {wander > 0 && <g opacity={wander}>
        <circle r="62" fill="none" stroke={B.c.cream} strokeOpacity={0.3} strokeWidth="2.5" strokeDasharray="4 8" />
        {[0.5, 0.35, 0.2].map((k, i) => {                                      // fading trail
          const tt = t - (i + 1) * 0.09;
          return <circle key={i} cx={44 * Math.sin(tt * 2.3) * Math.cos(tt * 0.9)} cy={36 * Math.sin(tt * 3.1 + 1)} r={9 - i * 2} fill={B.c.gold} opacity={k} />;
        })}
        <circle cx={x} cy={y} r="12" fill={B.c.gold} />
      </g>}
      {clock > 0 && <g opacity={clock}>
        <circle r="56" fill="none" stroke={B.c.gold} strokeWidth="4" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - clock} transform="rotate(-90)" />
        {[0, 90, 180, 270].map((d) => <line key={d} x1="0" y1="-46" x2="0" y2="-40" stroke={B.c.cream} strokeWidth="3" transform={`rotate(${d})`} />)}
        <line x1="0" y1="0" x2="0" y2="-38" stroke={B.c.cream} strokeWidth="4" strokeLinecap="round" transform={`rotate(${hand * 57.3})`} />
        <line x1="0" y1="0" x2="0" y2="-24" stroke={B.c.gold} strokeWidth="5" strokeLinecap="round" transform={`rotate(${hand * 4.8})`} />
        <circle r="5" fill={B.c.gold} />
      </g>}
    </>
  );
};

// ─── 02 · full-screen: TRECUT ← ACUM → VIITOR, the thought drifts away from „acum” ───
const AX = { y: 1010, x0: 140, x1: 940, cx: 540 };
const SceneTimeline: React.FC = () => {
  const t = useT();
  const s = INS.s + 0.2;
  const axis = p(t, s, s + 0.7);
  // where the thought is: centre → past (trecut) → future (viitor) → back to now (momentul)
  const toPast = p(t, M.trecut - 0.3, M.trecut + 0.5), toFuture = p(t, M.viitor - 0.3, M.viitor + 0.6), home = p(t, M.momentul - 0.2, M.momentul + 0.5);
  const x = mix(mix(mix(AX.cx, 230, toPast), 850, toFuture), AX.cx, home);
  const bob = Math.sin(t * 6) * 10 * (1 - home);
  const nowLit = p(t, M.momentul, M.acum2 + 0.3);
  const titles = [
    { a: M.trecut - 0.25, b: M.viitor - 0.35, main: 'Ori în trecut…', sub: 'încercând să reparăm ce s-a dus', subAt: M.reparam },
    { a: M.viitor - 0.25, b: M.uitam - 0.3, main: 'Ori în viitor…', sub: 'planuri și scenarii', subAt: M.planuri },
    { a: M.uitam - 0.2, b: 99, main: 'Și uităm de', gold: ' acum.', sub: '', subAt: 99 },
  ];
  return (
    <AbsoluteFill>
      {titles.map((ti, i) => {
        const k = Math.min(p(t, ti.a, ti.a + 0.35), 1 - p(t, ti.b, ti.b + 0.3));
        if (k <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 0, width: W, top: 330, textAlign: 'center', ...enter(k) }}>
            <div style={display(80)}>{ti.main}{ti.gold && <span style={{ color: colorMix(nowLit, B.c.cream, B.c.gold) }}>{ti.gold}</span>}</div>
            {ti.sub && <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 34, color: B.c.gold, marginTop: 18,
              ...enter(p(t, ti.subAt - 0.1, ti.subAt + 0.3)) }}>{ti.sub}</div>}
          </div>
        );
      })}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <line x1={AX.x0} y1={AX.y} x2={AX.x1} y2={AX.y} stroke={B.c.cream} strokeOpacity={0.55} strokeWidth="4" strokeLinecap="round"
          pathLength={1} strokeDasharray="1" strokeDashoffset={1 - axis} />
        <path d={`M${AX.x0 + 18} ${AX.y - 16} L${AX.x0} ${AX.y} L${AX.x0 + 18} ${AX.y + 16} M${AX.x1 - 18} ${AX.y - 16} L${AX.x1} ${AX.y} L${AX.x1 - 18} ${AX.y + 16}`}
          fill="none" stroke={B.c.cream} strokeOpacity={0.55 * axis} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {/* „acum” node */}
        <circle cx={AX.cx} cy={AX.y} r={22} fill={colorMix(nowLit, B.c.navy, B.c.gold)} stroke={B.c.gold} strokeWidth="5" opacity={axis} />
        {nowLit > 0 && [1, 2].map((i) => {
          const rk = ((t - M.momentul) * 0.9 + i * 0.5) % 1;
          return <circle key={i} cx={AX.cx} cy={AX.y} r={24 + 50 * rk} fill="none" stroke={B.c.gold} strokeWidth="3" opacity={nowLit * (1 - rk) * 0.8} />;
        })}
        {[{ x: 200, t: 'TRECUT' }, { x: AX.cx, t: 'ACUM' }, { x: 880, t: 'VIITOR' }].map((l) => (
          <text key={l.t} x={l.x} y={AX.y + 84} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={34} letterSpacing="5"
            fill={l.t === 'ACUM' ? B.c.gold : B.c.cream} opacity={axis * (l.t === 'ACUM' ? 1 : 0.75)}>{l.t}</text>
        ))}
        {/* the thought */}
        {axis >= 1 && <g transform={`translate(${x} ${AX.y - 120 + bob})`}>
          <circle r="34" fill="none" stroke={B.c.gold} strokeWidth="4" />
          <circle cx="-16" cy="44" r="8" fill="none" stroke={B.c.gold} strokeWidth="3" />
          <circle cx="-26" cy="66" r="5" fill="none" stroke={B.c.gold} strokeWidth="3" />
          <circle r="10" fill={B.c.gold} />
        </g>}
      </svg>
    </AbsoluteFill>
  );
};

// ─── 03 · La Synaptica: să te întorci la tine · 01 brainmapping · 02 neurofeedback ───
const StepsCard: React.FC = () => {
  const t = useT();
  const s = SEG[6] + 0.25, e = SEG[8] + 0.9;                           // „02 Neurofeedback” lands late: keep it ~1.5 s
  const title = p(t, M.intorci - 0.15, M.intorci + 0.3);
  const steps = [{ n: '01', t: 'Brainmapping', at: M.brainmapping }, { n: '02', t: 'Neurofeedback', at: M.neurofeedback }];
  return (
    <Card s={s} e={e} top={1100} h={300}>
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>La Synaptica Cluj</div>
      <div style={{ ...display(48, B.c.navy), marginTop: 10, ...enter(title) }}>Să te întorci la tine</div>
      <div style={{ display: 'flex', gap: 24, marginTop: 22 }}>
        {steps.map((st) => {
          const k = p(t, st.at - 0.15, st.at + 0.3);
          return (
            <div key={st.n} style={{ display: 'flex', alignItems: 'center', gap: 14, ...enter(k) }}>
              <div style={{ width: 52, height: 52, borderRadius: 26, background: B.c.navy, color: B.c.gold, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontFamily: B.f.sans, fontWeight: 600, fontSize: 22 }}>{st.n}</div>
              <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 32, color: B.c.navy }}>{st.t}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

// ─── 04 · noise → calm (out of the noise, back to the senses) ────────────────
const NoiseCard: React.FC = () => {
  const t = useT();
  const s = SEG[8] + 1.0, e = SEG[10] - 0.05;
  const calm = p(t, M.reconecteze - 0.2, M.simturi + 0.4);
  const lz = p(t, M.zgomot - 0.15, M.zgomot + 0.3), ls = p(t, M.simturi - 0.2, M.simturi + 0.3);
  let d = '';
  for (let x = 40; x <= 912; x += 5) {
    const u = x / 912;
    const noise = 34 * (0.5 * Math.sin(x * 0.21 + t * 13) + 0.3 * Math.sin(x * 0.53 - t * 17) + 0.2 * Math.sin(x * 1.31 + t * 23));
    const calmW = 16 * Math.sin(u * Math.PI * 4 - t * 2.2);
    d += `${x === 40 ? 'M' : 'L'}${x} ${(180 + mix(noise, calmW, calm)).toFixed(1)} `;
  }
  return (
    <Card s={s} e={e} top={1100} h={300}>
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Corp și minte</div>
      <svg width={952} height={300} viewBox="0 0 952 300" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={d} fill="none" stroke={colorMix(calm, B.c.navy, B.c.gold)} strokeWidth={5} strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: 40, bottom: 26, fontFamily: B.f.sans, fontWeight: 600, fontSize: 28, color: B.c.charcoal,
        opacity: lz * mix(1, 0.45, calm) }}>zgomot</div>
      <div style={{ position: 'absolute', right: B.x.right - B.x.safeRight, bottom: 26, fontFamily: B.f.sans, fontWeight: 600, fontSize: 28, color: B.c.goldDark, ...enter(ls) }}>
        simțuri
      </div>
    </Card>
  );
};

// ─── 05 · quote: „nu e cel mai simplu… dar e esențial” → „Viața ta se întâmplă aici și acum.” ───
const QuoteCard: React.FC = () => {
  const t = useT();
  const s = SEG[10] + 0.1, e = SEG[13] - 0.05, swap = SEG[12];
  const a = 1 - p(t, swap - 0.2, swap + 0.1), b = p(t, swap, swap + 0.35);
  const ess = p(t, M.esential - 0.1, M.esential + 0.3), aici = p(t, M.aici - 0.1, M.aici + 0.3);
  return (
    <Card s={s} e={e} top={1100} h={240} pad="30px 44px">
      <GoldBar />
      <div style={{ position: 'relative', marginTop: 16 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: a }}>
          <div style={display(50, B.c.navy)}>Nu e cel mai simplu lucru,</div>
          <div style={{ ...display(50, B.c.navy), marginTop: 6, ...enter(ess) }}>dar este <span style={{ color: B.c.goldDark }}>esențial.</span></div>
        </div>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: b }}>
          <div style={display(50, B.c.navy)}>Viața ta se întâmplă</div>
          <div style={{ ...display(50, B.c.navy), marginTop: 6 }}><span style={{ color: colorMix(aici, B.c.navy, B.c.goldDark) }}>aici și acum.</span></div>
        </div>
      </div>
    </Card>
  );
};

export const R3: React.FC<{ variant: 'full' | 'ad' }> = ({ variant }) => {
  useFonts();
  const frame = useCurrentFrame();
  const end = variant === 'ad' ? R3_AD_END : R3_VIDEO_END;
  const footage = <Footage src="r3.mp4" cams={CAMS} videoEnd={R3_VIDEO_END} />;
  return (
    <AbsoluteFill style={{ background: B.c.navy }}>
      {variant === 'ad' && frame >= AD_LAST ? <Freeze frame={AD_LAST}>{footage}</Freeze> : footage}
      <Insert s={INS.s} e={INS.e}><SceneTimeline /></Insert>
      <TopCard hideAt={INS.s + 0.05} icon={<HookIcon />} phases={[
        { in: -0.4, out: SEG[1] - 0.05, lines: [['Unde', 'îți', 'este'], ['gândul', 'acum?']], gold: { 'acum?': M.acum1 } },
        { in: SEG[1] - 0.02, out: 99, lines: [['Nici', 'măcar', 'nu'], ['trăim', 'în', 'prezent.']], gold: { 'prezent.': M.prezent } },
      ]} />
      {variant === 'full' && <StepsCard />}
      {variant === 'full' && <NoiseCard />}
      {variant === 'full' && <QuoteCard />}
      {variant === 'full' && <ClinicPill s={M.scrie - 0.1} s2={M.asteptam} />}
      <Subtitles phrases={PH} navy={[[INS.s + 0.2, INS.e]]} hideFrom={end} />
      <EndCard s={end} />
    </AbsoluteFill>
  );
};

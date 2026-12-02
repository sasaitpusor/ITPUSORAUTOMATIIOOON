// R4 · „Epuizat stând pe scaun” (clip 0304). Full organic cut (~61 s) and an ad cut (~23 s, ends after „are o limită”).
// In 0304 Rebeca sits low in the frame (face ≈ y 790–1140 after the camera push-in), so the cards live in the free
// upper zone (y 192–700, over the painting) and the clinic pill sits on her chest, between chin and subtitles.
import React from 'react';
import { AbsoluteFill, Freeze, useCurrentFrame } from 'remotion';
import { B, FPS, H, W } from '../brand';
import {
  Card, ClinicPill, EndCard, Footage, GoldBar, IconBattery, IconCheck, IconCross, Insert, Subtitles, TopCard,
  colorMix, display, enter, label, lin, mix, p, useFonts, useT, type Cam, type Word,
} from '../lib';
import subs from '../data/r4_subs.json';
import camera from '../data/r4_camera.json';
import edl from '../data/r4_edl.json';

const M = (subs as { marks: Record<string, number> }).marks;
const PH = (subs as { phrases: Word[][] }).phrases;
const CAMS = camera as Cam[];
export const R4_VIDEO_END = (edl as { total: number }).total;
const SEG = (edl as { segments: { out_in: number }[] }).segments.map((g) => g.out_in);
// segments: 0 hook · 1 „Creierul consumă…” · 2 „…nicio muncă fizică” · 3 discuții… · 4 decizii · 5 „Le facem pe toate…” ·
// 6 „Iar atenția… limită” · 7 „De aceea…” · 8 „și extenuat” · 9 „Deși…” · 10 alergat/greutăți · 11 „mare lucru” · 12 „În schimb” ·
// 13 „ai făcut altceva… care” · 14 „prelucrează absolut tot” · 15 „La Synaptica… brainmapping” · 16 neurofeedback ·
// 17 „claritatea și energia” · 18 „Dacă vrei…” · 19 „dă click…” · 20 „Te așteptăm…”
export const R4_AD_END = SEG[7] + 0.05;
// the ad's footage and camera hold the last frame of segment 6 (no flash of the „De aceea…” take under the end-card wipe)
const AD_LAST = Math.round(SEG[7] * FPS) - 1;
const INS = { s: SEG[3] - 0.15, e: SEG[7] + 0.03 };
const TOP = B.y.top;                                                        // upper card zone: 192 … ≤ 700

/** Line-drawing stroke (lib keeps its own private). */
const sk = (k: number, color: string, w = 4) => ({
  fill: 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  pathLength: 1, strokeDasharray: '1', strokeDashoffset: 1 - Math.max(0, Math.min(1, k)),
});
const lerp = (x: number) => x;

// ─── 01 · hook icon: a battery that drains (epuizat… and the brain keeps spending) ───
const HookIcon: React.FC = () => {
  const t = useT();
  const k = p(t, 0.05, 0.65);
  const level = 1 - 0.42 * p(t, M.epuizat1 - 0.3, M.scaun1 + 0.3, lerp) - 0.46 * p(t, M.consuma - 0.2, M.fizica + 0.4, lerp);
  return <g transform="translate(4 0) scale(1.6)"><IconBattery k={k} level={level} /></g>;
};

// ─── 02 · brain keeps drawing energy · body on the chair stays still ─────────
const BRAIN = 'M-50 10 C-62 -10 -50 -38 -24 -42 C-14 -56 14 -56 24 -44 C46 -46 60 -26 54 -6 C64 8 54 30 34 30 C28 42 10 44 0 36 C-10 46 -34 42 -38 28 C-54 30 -60 20 -50 10 Z';
const FOLDS = 'M-24 -42 C-20 -26 -6 -24 0 -32 M0 -32 C4 -16 16 -12 26 -18 M-42 2 C-28 0 -22 12 -10 6 M8 10 C18 2 32 6 42 -4 M-2 36 C0 24 -6 16 2 6';
const EA = { s: SEG[1] + 0.05, e: INS.s + 0.35, top: TOP + 212, h: 306 };
const EnergyCard: React.FC = () => {
  const t = useT();
  const brain = p(t, EA.s + 0.1, EA.s + 0.9);
  const flow = p(t, M.consuma - 0.25, M.consuma + 0.35);
  const capL = p(t, M.consuma - 0.15, M.consuma + 0.3), en = p(t, M.energie - 0.05, M.energie + 0.3);
  const body = p(t, M.corpul - 0.2, M.corpul + 0.5), capR = p(t, M.corpul - 0.1, M.corpul + 0.3), still = p(t, M.nicio - 0.15, M.nicio + 0.3);
  const cx = 238, cy = 122;
  const lanes = Array.from({ length: 10 }, (_, i) => i);
  return (
    <Card s={EA.s} e={EA.e} top={EA.top} h={EA.h} pad="28px 40px">
      <GoldBar />
      <svg width={952} height={EA.h} viewBox={`0 0 952 ${EA.h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={476} y1={50} x2={476} y2={250} stroke={B.c.line} strokeWidth={2} opacity={brain} />
        {/* energy drawn in from all around (upper half, never into the captions) */}
        {flow > 0 && lanes.map((i) => {
          const a = ((150 + i * 26) * Math.PI) / 180;
          const u = (((t - EA.s) / 1.15 + i * 0.373) % 1 + 1) % 1;
          const r = mix(150, 26, u * u);
          const o = flow * Math.min(lin(u, 0, 0.18), 1 - lin(u, 0.78, 1));
          return <circle key={i} cx={cx + Math.cos(a) * r * 1.25} cy={cy + Math.sin(a) * r * 0.62} r={6} fill={B.c.gold} opacity={o} />;
        })}
        <g transform={`translate(${cx} ${cy}) scale(1.45)`}>
          <path d={BRAIN} fill={B.c.gold} fillOpacity={0.16 * flow} stroke="none" />
          <path d={BRAIN} {...sk(brain, B.c.goldDark, 3.6)} />
          <path d={FOLDS} {...sk(p(t, EA.s + 0.5, EA.s + 1.2), B.c.goldDark, 3)} />
        </g>
        {/* seated body + chair: drawn once, then perfectly still */}
        <g transform="translate(700 146) scale(1.25)">
          <path d="M-36 -50 V42 M-36 8 H28 M28 8 V42" {...sk(body, B.c.sage, 4)} />
          <circle cx={-8} cy={-60} r={13} {...sk(body, B.c.navy, 4)} />
          <path d="M-12 -44 L-18 2 H22 L26 40 H40 M-14 -34 L4 -12 L20 -12" {...sk(body, B.c.navy, 4)} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 0, width: 476, top: 210, textAlign: 'center', ...enter(capL) }}>
        <div style={{ ...label, fontSize: 20, color: B.c.sage }}>Creierul</div>
        <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 34, color: B.c.navy, marginTop: 4 }}>
          consumă <span style={{ color: colorMix(en, B.c.navy, B.c.goldDark) }}>energie</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 476, width: 476, top: 210, textAlign: 'center', ...enter(capR) }}>
        <div style={{ ...label, fontSize: 20, color: B.c.sage }}>Corpul</div>
        <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 34, color: B.c.navy, marginTop: 4, ...enter(still) }}>nicio muncă fizică</div>
      </div>
      <div style={{ position: 'absolute', right: 100, top: 22, fontFamily: B.f.sans, fontSize: 18, color: B.c.charcoal, opacity: 0.55 * brain }}>
        Reprezentare ilustrativă
      </div>
    </Card>
  );
};

// ─── 03 · full-screen: each demand pours into „atenție” until it meets the limit ───
const BAR = { x: 470, w: 140, top: 640, bot: 1240, lim: 712 };
const ROW_Y = 452;
const ICONS = [
  { key: 'discutii', name: 'discuții' },
  { key: 'mesaje', name: 'mesaje' },
  { key: 'emailuri', name: 'e-mailuri' },
  { key: 'notificari', name: 'notificări' },
  { key: 'decizii', name: 'decizii' },
].map((ic, i) => ({ ...ic, x: 540 + (i - 2) * 176, at: M[ic.key] }));
const DemandIcon: React.FC<{ i: number; k: number }> = ({ i, k }) => {
  const c = B.c.cream;
  switch (i) {
    case 0: return (                                                        // conversation: two bubbles
      <g>
        <path d="M2 -6 H34 V22 H26 V32 L16 22 H2 Z" {...sk(k, c)} />
        <path d="M-34 -28 H12 V6 H-12 L-24 18 V6 H-34 Z" fill={B.c.navy} {...sk(k, c)} />
      </g>);
    case 1: return (                                                        // message: bubble with typing dots
      <g>
        <path d="M-32 -24 H32 V14 H-6 L-20 28 V14 H-32 Z" {...sk(k, c)} />
        {[-14, 0, 14].map((x) => <circle key={x} cx={x} cy={-5} r={3.8} fill={c} opacity={lin(k, 0.6, 1)} />)}
      </g>);
    case 2: return (                                                        // e-mail: envelope
      <g>
        <rect x={-34} y={-23} width={68} height={46} rx={6} {...sk(k, c)} />
        <path d="M-32 -20 L0 4 L32 -20" {...sk(k, c)} />
      </g>);
    case 3: return (                                                        // notification: bell
      <g>
        <path d="M-22 14 V-2 A22 22 0 0 1 22 -2 V14 L29 21 H-29 Z" {...sk(k, c)} />
        <path d="M-8 27 A8 8 0 0 0 8 27 M0 -24 V-31" {...sk(k, c)} />
      </g>);
    default: return (                                                       // decision: a fork
      <path d="M0 32 V6 L-24 -20 M0 6 L24 -20 M-11 -20 H-24 V-7 M11 -20 H24 V-7" {...sk(k, c)} />);
  }
};
const SceneAttention: React.FC = () => {
  const t = useT();
  const s = INS.s + 0.2;
  const bar = p(t, s, s + 0.8);
  // fill level: 1.0 = the limit line. Each demand adds a step when its drops land; the last rise meets the line on „limită”.
  const land = (w: number) => w + 0.25 + 0.55;
  const level = ICONS.reduce((a, ic) => a + 0.13 * p(t, land(ic.at) - 0.1, land(ic.at) + 0.35), 0)
    + 0.08 * p(t, land(M.toate) - 0.1, land(M.toate) + 0.35)
    + 0.13 * p(t, land(M.foarte) - 0.1, land(M.foarte) + 0.4)
    + 0.14 * p(t, M.noastra - 0.1, M.limita + 0.25);
  const fillTop = BAR.bot - 12 - level * (BAR.bot - 12 - BAR.lim);
  const limLine = p(t, M.atentia - 0.1, M.atentia + 0.5), limLab = p(t, M.limita - 0.12, M.limita + 0.3);
  const hit = p(t, M.limita + 0.1, M.limita + 0.4);
  const t1 = Math.min(p(t, M.insa - 0.15, M.insa + 0.25), 1 - p(t, M.iar1 - 0.3, M.iar1));
  const t2 = p(t, M.iar1 - 0.05, M.iar1 + 0.35);
  // drops: three per demand on its word, one per demand on „toate”, two per demand on „foarte multă atenție”
  const drops: { x: number; t0: number }[] = [];
  ICONS.forEach((ic) => {
    for (let j = 0; j < 3; j++) drops.push({ x: ic.x, t0: ic.at + 0.25 + j * 0.09 });
    drops.push({ x: ic.x, t0: M.toate + 0.25 + (ic.x % 7) * 0.02 });
    for (let j = 0; j < 2; j++) drops.push({ x: ic.x, t0: M.foarte + 0.25 + j * 0.1 + (ic.x % 5) * 0.02 });
  });
  return (
    <AbsoluteFill>
      {[{ k: t1, text: 'Ne cer multă ', gold: 'atenție.', at: M.atentie }, { k: t2, text: 'Atenția are o ', gold: 'limită.', at: M.limita }].map((ti) => ti.k > 0 && (
        <div key={ti.gold} style={{ position: 'absolute', left: 0, width: W, top: 286, textAlign: 'center', ...display(76), ...enter(ti.k) }}>
          {ti.text}<span style={{ color: colorMix(p(t, ti.at - 0.05, ti.at + 0.3), B.c.cream, B.c.gold) }}>{ti.gold}</span>
        </div>
      ))}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        {ICONS.map((ic, i) => {
          const k = p(t, ic.at - 0.12, ic.at + 0.32);
          if (k <= 0) return null;
          return (
            <g key={ic.key} opacity={Math.min(1, k * 1.6)} transform={`translate(${ic.x} ${ROW_Y + (1 - k) * 16})`}>
              <g transform="scale(1.3)"><DemandIcon i={i} k={k} /></g>
              <text y={96} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={31} fill={B.c.cream}>{ic.name}</text>
            </g>
          );
        })}
        {drops.map((d, j) => {
          const u = (t - d.t0) / 0.55;
          if (u <= 0 || u >= 1) return null;
          const e = u * u * (3 - 2 * u);
          const x0 = d.x, y0 = ROW_Y + 60, x1 = 540, y1 = Math.max(BAR.top + 30, fillTop - 6), cxq = mix(d.x, 540, 0.65), cyq = ROW_Y + 150;
          const x = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * cxq + e * e * x1, y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * cyq + e * e * y1;
          return <circle key={j} cx={x} cy={y} r={9} fill={B.c.gold} opacity={Math.min(lin(u, 0, 0.12), 1 - lin(u, 0.85, 1))} />;
        })}
        {/* the attention bar */}
        <rect x={BAR.x} y={BAR.top} width={BAR.w} height={BAR.bot - BAR.top} rx={28} {...sk(bar, B.c.cream, 4)} strokeOpacity={0.6} />
        {level > 0.001 && <rect x={BAR.x + 12} y={fillTop} width={BAR.w - 24} height={BAR.bot - 12 - fillTop} rx={18} fill={B.c.gold} />}
        {/* the limit */}
        <line x1={392} y1={BAR.lim} x2={688} y2={BAR.lim} {...sk(limLine, B.c.gold, 6)} />
        <text x={708} y={BAR.lim + 12} fontFamily="Inter" fontWeight={600} fontSize={36} fill={B.c.gold} opacity={limLab}
          transform={`translate(${(1 - limLab) * -16} 0)`}>limită</text>
        <rect x={BAR.x - 6} y={BAR.top - 6} width={BAR.w + 12} height={BAR.bot - BAR.top + 12} rx={32} fill="none" stroke={B.c.gold} strokeWidth={3}
          opacity={0.7 * hit} />
      </svg>
      <div style={{ ...label, fontSize: 28, position: 'absolute', left: 0, width: W, top: BAR.bot + 30, textAlign: 'center', color: B.c.gold, opacity: bar }}>
        Atenție
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: BAR.bot + 86, textAlign: 'center', fontFamily: B.f.sans, fontSize: 20, color: B.c.cream,
        opacity: 0.5 * bar }}>Reprezentare ilustrativă</div>
    </AbsoluteFill>
  );
};

// ─── 04 · ✕ n-ai alergat · ✕ n-ai cărat greutăți → ✓ ai suprasolicitat mecanismul care prelucrează tot ───
const XC = { s: M.epuizat2 - 0.5, e: SEG[15] - 0.05, h: 458 };            // in 0.35 s before „Epuizat” (its first line)
const txt = (size: number, color: string = B.c.navy): React.CSSProperties => ({ fontFamily: B.f.sans, fontWeight: 600, fontSize: size, color });
const ExhaustCard: React.FC = () => {
  const t = useT();
  const w1 = p(t, M.epuizat2 - 0.15, M.epuizat2 + 0.25), w2 = p(t, M.extenuat - 0.15, M.extenuat + 0.25);
  const x1 = p(t, M.alergat - 0.3, M.alergat + 0.1), x2 = p(t, M.carat - 0.3, M.carat + 0.1);
  const off = p(t, M.altceva - 0.1, M.altceva + 0.4), ds = p(t, M.desi - 0.15, M.desi + 0.3);
  const rule = p(t, M.schimb - 0.25, M.schimb + 0.35);
  const ck = p(t, M.altceva - 0.15, M.altceva + 0.25), l1 = p(t, M.suprasolicitat - 0.2, M.suprasolicitat + 0.2), l2 = p(t, M.prelucreaza - 0.2, M.prelucreaza + 0.2);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 18, height: 64 };
  return (
    <Card s={XC.s} e={XC.e} top={TOP} h={XC.h} pad="32px 44px">
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 14 }}>Seara, acasă</div>
      <div style={{ ...display(64, B.c.navy), marginTop: 10, whiteSpace: 'nowrap' }}>
        <span style={{ display: 'inline-block', ...enter(w1) }}>Epuizat</span>{' '}
        <span style={{ display: 'inline-block', ...enter(w2) }}>și <span style={{ color: B.c.goldDark }}>extenuat</span></span>
      </div>
      <div style={{ fontFamily: B.f.sans, fontSize: 34, color: B.c.charcoal, marginTop: 6, ...enter(ds) }}>deși n-ai făcut nimic fizic</div>
      <div style={{ display: 'flex', gap: 40, marginTop: 20, opacity: mix(1, 0.42, off) }}>
        <div style={{ ...row, ...enter(x1) }}>
          <IconCross k={p(t, M.alergat - 0.2, M.alergat + 0.35)} size={50} />
          <span style={txt(36)}>n-ai alergat</span>
        </div>
        <div style={{ ...row, ...enter(x2) }}>
          <IconCross k={p(t, M.carat - 0.2, M.carat + 0.35)} size={50} />
          <span style={txt(36)}>n-ai cărat greutăți</span>
        </div>
      </div>
      <div style={{ height: 2, background: B.c.line, marginTop: 16, width: `${rule * 100}%` }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18, marginTop: 18, opacity: ck }}>
        <div style={{ marginTop: -3 }}><IconCheck k={ck} size={50} /></div>
        <div>
          <div style={{ ...txt(36), lineHeight: '44px', ...enter(l1) }}>ai suprasolicitat mecanismul</div>
          <div style={{ ...txt(36), lineHeight: '44px', ...enter(l2) }}>care prelucrează tot</div>
        </div>
      </div>
    </Card>
  );
};

// ─── 05 · La Synaptica Cluj: 01 brainmapping → 02 neurofeedback, and the battery refills ───
const ST = { s: M.brainmapping - 0.55, e: M.oboseala + 0.6, h: 490 };   // in 0.35 s before step 01
const StepsCard: React.FC = () => {
  const t = useT();
  const steps = [
    { n: '01', title: 'Brainmapping', sub: 'unde s-a oprit mintea', at: M.brainmapping - 0.1, subAt: M.brainmapping - 0.1 },
    { n: '02', title: 'Neurofeedback', sub: 'o învățăm să se relaxeze', at: M.neurofeedback - 0.15, subAt: M.invatam - 0.1 },
  ];
  const link = p(t, M.iar2, M.neurofeedback);
  const batt = p(t, ST.s + 0.3, ST.s + 0.9);
  const level = mix(0.12, 1, p(t, M.recapeti - 0.1, M.energia + 0.45, lerp));
  const cap = p(t, M.recapeti - 0.15, M.recapeti + 0.25), en = p(t, M.energia - 0.05, M.energia + 0.3);
  return (
    <Card s={ST.s} e={ST.e} top={TOP} h={ST.h} pad="32px 44px">
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 14 }}>La Synaptica Cluj</div>
      <svg width={952} height={ST.h} viewBox={`0 0 952 ${ST.h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={74} y1={168} x2={74} y2={262} {...sk(link, B.c.goldDark, 3)} />
      </svg>
      {steps.map((st, i) => {
        const k = p(t, st.at - 0.1, st.at + 0.3), ks = p(t, st.subAt - 0.1, st.subAt + 0.3);
        return (
          <div key={st.n} style={{ position: 'absolute', left: 44, top: 108 + i * 124, display: 'flex', alignItems: 'flex-start', gap: 22, ...enter(k) }}>
            <div style={{ width: 60, height: 60, borderRadius: 30, background: B.c.navy, color: B.c.gold, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontFamily: B.f.sans, fontWeight: 600, fontSize: 24, flex: 'none' }}>{st.n}</div>
            <div>
              <div style={{ ...txt(40), lineHeight: '50px' }}>{st.title}</div>
              <div style={{ fontFamily: B.f.sans, fontSize: 30, color: B.c.charcoal, lineHeight: '38px', ...enter(ks) }}>{st.sub}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 44, right: 44, top: 372, display: 'flex', alignItems: 'center', gap: 26 }}>
        <svg width={150} height={84} viewBox="-75 -42 150 84" style={{ flex: 'none', opacity: batt }}>
          <g transform="translate(4 0) scale(1.45)"><IconBattery k={batt} level={level} color={B.c.navy} /></g>
        </svg>
        <span style={{ ...txt(36), ...enter(cap) }}>
          claritatea și <span style={{ color: colorMix(en, B.c.navy, B.c.goldDark) }}>energia</span>
        </span>
      </div>
    </Card>
  );
};

export const R4: React.FC<{ variant: 'full' | 'ad' }> = ({ variant }) => {
  useFonts();
  const frame = useCurrentFrame();
  const end = variant === 'ad' ? R4_AD_END : R4_VIDEO_END;
  const footage = <Footage src="r4.mp4" cams={CAMS} videoEnd={R4_VIDEO_END} />;
  return (
    <AbsoluteFill style={{ background: B.c.navy }}>
      {variant === 'ad' && frame >= AD_LAST ? <Freeze frame={AD_LAST}>{footage}</Freeze> : footage}
      <Insert s={INS.s} e={INS.e}><SceneAttention /></Insert>
      <TopCard hideAt={INS.s + 0.05} icon={<HookIcon />} phases={[
        { in: -0.4, out: 99, lines: [['Epuizat…'], ['stând', 'pe', 'scaun?']], gold: { 'Epuizat…': M.epuizat1 } },
      ]} />
      <EnergyCard />
      {variant === 'full' && <ExhaustCard />}
      {variant === 'full' && <StepsCard />}
      {variant === 'full' && <ClinicPill s={M.da - 0.1} s2={M.asteptam} top={1250} />}
      {/* the ad only gets the phrases that are fully spoken before its cut (no dangling „De aceea…” before the CTA) */}
      <Subtitles phrases={variant === 'ad' ? PH.filter((ph) => ph[ph.length - 1].e <= SEG[7]) : PH}
        navy={[[INS.s + 0.2, INS.e]]} hideFrom={end} />
      <EndCard s={end} />
    </AbsoluteFill>
  );
};

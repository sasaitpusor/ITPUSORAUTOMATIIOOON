// R1 · „Telefonul și ochelarii” (clip 0309). Full organic cut (~41 s) and a short ad cut (~28 s, ends after „antrenament”).
import React from 'react';
import { AbsoluteFill, Freeze, Img, staticFile, useCurrentFrame } from 'remotion';
import { B, FPS, H, W } from '../brand';
import {
  Card, EndCard, Footage, GoldBar, IconBattery, IconCheck, IconCross, IconGlasses, IconMagnifier, IconPhone, Insert, MiniIcon,
  Rise, Slot, Subtitles, colorMix, display, enter, label, lin, mix, p, useFonts, useT, type Cam, type Word,
} from '../lib';
import subs from '../data/r1_subs.json';
import camera from '../data/r1_camera.json';
import edl from '../data/r1_edl.json';

const M = (subs as { marks: Record<string, number> }).marks;
const PH = (subs as { phrases: Word[][] }).phrases;
const CAMS = camera as Cam[];
export const R1_VIDEO_END = (edl as { total: number }).total;          // seconds of footage
const SEG = (edl as { segments: { out_in: number }[] }).segments.map((g) => g.out_in);   // segment starts (output s)
// segments: 0 phone · 1 glasses · 2 „Aici…oboseală” · 3 „Este…informații” · 4 „Gândește-te…drumuri” · 5 narrowing ·
// 6 „Partea bună…antrenament” · 7 „mintea limpede” · 8 „impuls rapid” · 9 „Vino la Synaptica” · 10 „Te așteptăm”
export const R1_AD_END = SEG[7] + 0.05;                                 // ad cut: end card right after „antrenament”
// the ad's footage and camera hold the last frame of segment 6 (no flash of the „mintea limpede” take under the end-card wipe)
const AD_LAST = Math.round(SEG[7] * FPS) - 1;
const INS = { s: SEG[3] - 0.12, e: SEG[4] + 0.03 };                      // full-screen „creier bombardat”

// ─── 01 · HOOK (top band, above the head) ────────────────────────────────────
const HK = { top: B.y.top, h: 196, size: 70, lh: 78, padX: 36, padY: 20, icon: 176 };
const PHASES = [
  { in: -0.4, out: SEG[1] - 0.05, lines: [['Cauți', 'telefonul'], ['vorbind', 'la', 'el?']] },
  { in: SEG[1] - 0.02, out: SEG[2] - 0.05, lines: [['Sau', 'ochelarii,'], ['cu', 'ei', 'pe', 'ochi?']] },
  { in: SEG[2] - 0.02, out: 99, lines: [['Nu', 'e', 'doar'], ['oboseală.']] },
];
const HookCard: React.FC = () => {
  const t = useT();
  if (t > INS.s + 0.4) return null;
  const vis = 1 - p(t, INS.s - 0.05, INS.s + 0.25);
  const gold = (w: string) =>
    (w === 'telefonul' && t >= M.telefonul - 0.05) ? p(t, M.telefonul - 0.05, M.telefonul + 0.25) :
    (w === 'ochelarii,' && t >= M.ochelarii - 0.05) ? p(t, M.ochelarii - 0.05, M.ochelarii + 0.25) : 0;
  const strike = p(t, M.oboseala, M.oboseala + 0.4);
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: HK.top, width: B.x.right - B.x.left, height: HK.h, background: B.c.navy,
      borderRadius: B.r.card, overflow: 'hidden', opacity: vis }}>
      <div style={{ position: 'absolute', left: HK.padX, top: HK.padY, right: HK.icon + 20, height: HK.h - 2 * HK.padY, ...display(HK.size) }}>
        {PHASES.map((ph, pi) => ph.lines.map((ln, li) => {
          const a = ph.in + li * 0.08, b = ph.out + li * 0.06;
          const shift = (1 - p(t, a, a + 0.34)) * 110 - p(t, b, b + 0.3) * 110;
          if (shift >= 110 || shift <= -110) return null;
          return (
            <Slot key={`${pi}-${li}`} y={li * HK.lh} h={HK.lh} shift={shift}>
              {ln.map((w, wi) => {
                const isOb = w === 'oboseală.';
                return (
                  <Rise key={wi} t={t} at={a + wi * 0.05} style={{ color: colorMix(gold(w), B.c.cream, B.c.gold), position: 'relative',
                    opacity: isOb ? mix(1, 0.45, p(t, M.oboseala + 0.25, M.oboseala + 0.6)) : 1 }}>
                    {w}
                    {isOb && <span style={{ position: 'absolute', left: -4, top: '55%', height: 6, marginTop: -3, borderRadius: 3,
                      width: `calc(${strike} * (100% + 8px))`, background: B.c.gold }} />}
                  </Rise>
                );
              })}
            </Slot>
          );
        }))}
      </div>
      <HookIcon />
    </div>
  );
};
const HookIcon: React.FC = () => {
  const t = useT();
  const b1 = SEG[1], b2 = SEG[2];
  const phone = p(t, 0.05, 0.6) * (1 - p(t, b1 - 0.1, b1 + 0.2));
  const ring = t > 0.5 && t < b1 - 0.1 ? (((t - 0.5) * 1.6) % 1) : -1;              // ringing arcs, no shake
  const search = p(t, M.telefonul - 0.1, M.telefonul + 0.3) * (1 - p(t, b1 - 0.2, b1 + 0.05));
  const ang = (t - M.telefonul) * 3.1;
  const glasses = p(t, b1 + 0.25, b1 + 1.1) * (1 - p(t, b2 - 0.05, b2 + 0.2));
  const q = p(t, M.ochi - 0.1, M.ochi + 0.25) * (1 - p(t, b2 - 0.05, b2 + 0.2));
  const batt = p(t, b2 + 0.05, b2 + 0.7) * mix(1, 0.45, p(t, M.oboseala + 0.25, M.oboseala + 0.6));
  return (
    <svg width={HK.icon} height={HK.icon} viewBox="-88 -88 176 176" style={{ position: 'absolute', right: 18, top: (HK.h - HK.icon) / 2 }}>
      {phone > 0 && <g opacity={Math.min(1, phone * 1.5)}><IconPhone k={phone} />
        {ring >= 0 && [1, 2].map((i) => {
          const r = 30 + i * 13 + ring * 8, o = (1 - ring) * 0.85;
          return <g key={i} opacity={o}>
            <path d={`M${-r} -14 A${r} ${r} 0 0 1 ${-r} 14`} fill="none" stroke={B.c.gold} strokeWidth="3.5" strokeLinecap="round" transform="translate(-4 0)" />
            <path d={`M${r} -14 A${r} ${r} 0 0 0 ${r} 14`} fill="none" stroke={B.c.gold} strokeWidth="3.5" strokeLinecap="round" transform="translate(4 0)" />
          </g>;
        })}
      </g>}
      {search > 0 && <g opacity={search} transform={`translate(${Math.cos(ang) * 50} ${Math.sin(ang) * 40}) scale(0.9)`}><IconMagnifier k={search} /></g>}
      {glasses > 0 && <g opacity={Math.min(1, glasses * 1.5)} transform="translate(0 6)"><IconGlasses k={glasses} /></g>}
      {q > 0 && <text x="46" y="-26" textAnchor="middle" fontFamily="Fraunces Variable" fontSize={64} fill={B.c.gold}
        opacity={q} transform={`translate(46 -26) scale(${0.7 + 0.3 * q}) translate(-46 26)`}>?</text>}
      {batt > 0 && <g opacity={batt}><IconBattery k={p(t, b2 + 0.05, b2 + 0.7)} level={0.2 * p(t, b2 + 0.4, b2 + 0.8)} /></g>}
    </svg>
  );
};

// ─── 02 · Full-screen: „un creier bombardat zilnic cu prea multe informații” ──
const BC = { x: 540, y: 1010, k: 1.38 };                               // brain centre + scale
const BRAIN = 'M-232 36 C-252 -62 -176 -168 -64 -182 C14 -232 150 -204 200 -126 C258 -96 272 8 232 62 C220 124 150 152 82 142 C40 172 -40 172 -82 142 C-150 162 -232 122 -232 36 Z';
const SULCI = [
  'M-152 -84 C-104 -62 -80 -124 -30 -112', 'M-44 -32 C8 -64 60 -12 112 -52', 'M-174 38 C-122 16 -82 70 -20 50',
  'M38 62 C80 40 122 92 172 60', 'M2 -176 C-10 -122 22 -84 0 -36', 'M120 -150 C110 -104 152 -70 196 -78',
];
const HITS = (() => {                                                   // accelerating volley of notifications
  const out: { at: number; ang: number; kind: number }[] = [];
  let at = M.creier - 0.25, gap = 0.3, i = 0;
  while (at < INS.e - 0.75) {
    const u = ((i * 0.6180339) % 1);                                   // in from the left/right only (−45°…30° / 150°…225°):
    const deg = i % 2 ? 150 + 75 * u : -45 + 75 * u;                   // paths stay between the title and the subtitles
    out.push({ at, ang: deg * Math.PI / 180, kind: i });
    at += gap; gap = Math.max(0.06, gap * 0.87); i++;
  }
  return out;
})();
const SceneBombarded: React.FC = () => {
  const t = useT();
  const draw = p(t, INS.s + 0.25, INS.s + 1.2);
  const title = p(t, M.este, M.este + 0.4);
  const zil = p(t, M.zilnic - 0.05, M.zilnic + 0.3), inf = p(t, M.informatii - 0.75, M.informatii - 0.35);
  const hitsDone = HITS.filter((h) => t > h.at + 0.75).length;
  const glow = Math.min(1, hitsDone / HITS.length);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, width: W, top: 318, textAlign: 'center', ...display(84), ...enter(title) }}>
        Un creier <span style={{ display: 'inline-block', color: B.c.gold, ...enter(p(t, M.bombardat - 0.05, M.bombardat + 0.35)) }}>bombardat</span>
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 432, textAlign: 'center', fontFamily: B.f.sans, fontWeight: 600, fontSize: 34,
        color: B.c.cream, letterSpacing: '0.02em' }}>
        <span style={{ display: 'inline-block', ...enter(zil) }}>zilnic</span>
        <span style={{ display: 'inline-block', opacity: 0.85, ...enter(inf) }}>&nbsp;· cu prea multe informații</span>
      </div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${BC.x} ${BC.y}) scale(${BC.k})`}>
          <path d={BRAIN} fill="none" stroke={B.c.gold} strokeWidth={4.2 + 1.6 * glow} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
          {SULCI.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={B.c.gold} strokeOpacity={0.7} strokeWidth="3.5" strokeLinecap="round"
              pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p(t, INS.s + 0.6 + i * 0.08, INS.s + 1.3 + i * 0.08)} />
          ))}
          <path d="M120 142 C172 152 214 122 222 80" fill="none" stroke={B.c.gold} strokeWidth="4" strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p(t, INS.s + 0.9, INS.s + 1.4)} />
          <path d="M40 152 C46 192 50 220 60 252" fill="none" stroke={B.c.gold} strokeWidth="4" strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p(t, INS.s + 1.0, INS.s + 1.5)} />
          {HITS.map((h, i) => {
            const k = lin(t, h.at, h.at + 0.75);
            if (k <= 0) return null;
            const tx = Math.cos(h.ang) * 250, ty = Math.sin(h.ang) * 190 - 10;
            const sx = Math.cos(h.ang) * 470, sy = Math.sin(h.ang) * 470;    // starts just off-frame at the sides (scaled ×1.38)
            const e = k;                                                // steady flight: icons stay readable on the way in
            const x = mix(sx, tx, e), y = mix(sy, ty, e);
            const ring = lin(t, h.at + 0.75, h.at + 1.2);
            return (
              <g key={i}>
                {k < 1 && <g transform={`translate(${x} ${y})`} opacity={Math.min(1, k * 5)}>
                  <circle r="36" fill={B.c.navy} stroke={B.c.cream} strokeOpacity={0.55} strokeWidth="2.2" />
                  <MiniIcon kind={h.kind} />
                </g>}
                {ring > 0 && ring < 1 && <circle cx={tx} cy={ty} r={10 + 50 * ring} fill="none" stroke={B.c.gold} strokeWidth="3" opacity={0.9 * (1 - ring)} />}
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ─── 03 · Roads card: memory and attention as roads (chest zone) ─────────────
const RD = { s: SEG[4] + 0.3, e: SEG[7] + 0.12, top: B.y.chest, h: 340, x0: 44, x1: 908 };
const ROADS = [{ name: 'Memorie', y: 160, ph: 0.4, at: M.memoria }, { name: 'Atenție', y: 266, ph: 2.1, at: M.atentia }];
const roadY = (r: { y: number; ph: number }, x: number) => r.y + 11 * Math.sin(((x - RD.x0) / 430) * 2 * Math.PI + r.ph);
const roadPath = (r: { y: number; ph: number }) => {
  let d = '';
  for (let x = RD.x0; x <= RD.x1; x += 12) d += `${x === RD.x0 ? 'M' : 'L'}${x} ${roadY(r, x).toFixed(1)} `;
  return d;
};
// dot spawn times along each road: steady → rare (narrowing) → frequent (training)
const SPAWN = (() => {
  const out: number[] = [];
  for (let s = M.circulam - 0.2; s < M.regulat + 0.2; s += 0.32) out.push(s);
  for (let s = M.regulat + 0.6; s < M.reface - 0.3; s += 1.35) out.push(s);
  for (let s = M.reface - 0.15; s < RD.e; s += 0.17) out.push(s);
  return out;
})();
const SPEED = 560;
const RoadsCard: React.FC = () => {
  const t = useT();
  const width = mix(mix(30, 9, p(t, M.regulat, M.ingusteaza + 0.35)), 36, p(t, M.reface, M.reface + 0.8));
  const col = colorMix(p(t, M.reface, M.reface + 0.8), B.c.goldDark, B.c.gold);
  const ghost = p(t, M.regulat, M.regulat + 0.3) * (1 - p(t, M.reface + 0.4, M.reface + 0.9));
  const draw = p(t, M.drumuri1 - 0.3, M.drumuri1 + 0.6);
  const pill = p(t, M.antrenament - 0.1, M.antrenament + 0.3);
  return (
    <Card s={RD.s} e={RD.e} h={RD.h} pad="28px 40px">
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 14 }}>Memoria și atenția</div>
      <svg width={952} height={RD.h} viewBox={`0 0 952 ${RD.h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        {ROADS.map((r, i) => {
          const lab = p(t, r.at - 0.1, r.at + 0.3);
          const d = roadPath(r);
          return (
            <g key={r.name}>
 <text x={RD.x0} y={r.y - 30} fontFamily="Inter" fontWeight={600} fontSize={28} fill={B.c.navy} opacity={lab}
                transform={`translate(0 ${(1 - lab) * 10})`}>{r.name}</text>
              <path d={d} fill="none" stroke={B.c.sage} strokeOpacity={0.16 * ghost} strokeWidth={30} strokeLinecap="round" />
              <path d={d} fill="none" stroke={col} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
              <path d={d} fill="none" stroke={B.c.cream} strokeWidth={3} strokeDasharray="16 12" opacity={draw >= 1 ? lin(width, 14, 22) : 0} />
              {draw >= 1 && SPAWN.map((s0, j) => {
                const x = RD.x0 + (t - s0 - i * 0.11) * SPEED;
                if (x < RD.x0 || x > RD.x1) return null;
                const edge = Math.min(lin(x, RD.x0, RD.x0 + 40), 1 - lin(x, RD.x1 - 40, RD.x1));
                return <circle key={j} cx={x} cy={roadY(r, x)} r={Math.min(9, width * 0.42 + 3)} fill={B.c.navy} opacity={edge} />;
              })}
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', right: B.x.right - B.x.safeRight, top: 22, display: 'flex', alignItems: 'center', gap: 10, ...enter(pill) }}>
        <IconCheck k={p(t, M.antrenament, M.antrenament + 0.5)} size={44} />
        <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 28, color: B.c.navy }}>antrenament</span>
      </div>
      <div style={{ position: 'absolute', right: B.x.right - B.x.safeRight, bottom: 12, fontFamily: B.f.sans, fontSize: 18, color: B.c.charcoal, opacity: 0.55 * draw }}>
        Reprezentare ilustrativă
      </div>
    </Card>
  );
};

// ─── 04 · ✕ un moft → ✓ o necesitate ─────────────────────────────────────────
const MoftCard: React.FC = () => {
  const t = useT();
  const s = M.moft - 0.45, e = SEG[8] - 0.08;
  const a = p(t, M.moft - 0.45, M.moft - 0.05), aOff = p(t, M.moft + 0.45, M.moft + 0.85);
  const b = p(t, M.necesitate - 0.12, M.necesitate + 0.3);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 22, height: 78 };
  return (
    <Card s={s} e={e} h={318}>
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 14 }}>
        Mintea limpede
      </div>
      <div style={{ marginTop: 22 }}>
        <div style={{ ...row, ...enter(a), opacity: a * mix(1, 0.5, aOff) }}>
          <IconCross k={p(t, M.moft, M.moft + 0.5)} size={60} />
          <span style={{ position: 'relative', ...display(56, B.c.navy) }}>un moft
            <span style={{ position: 'absolute', left: -4, top: '55%', height: 5, marginTop: -2.5, borderRadius: 3, background: B.c.charcoal,
              width: `calc(${aOff} * (100% + 8px))` }} />
          </span>
        </div>
        <div style={{ ...row, marginTop: 14, ...enter(b) }}>
          <IconCheck k={p(t, M.necesitate, M.necesitate + 0.5)} size={60} />
          <span style={display(56, B.c.navy)}>o <span style={{ color: B.c.goldDark }}>necesitate</span></span>
        </div>
      </div>
    </Card>
  );
};

// ─── 05 · Synaptica Cluj · Neurofeedback pill ─────────────────────────────────
const ClinicPill: React.FC = () => {
  const t = useT();
  const s = M.vino - 0.1;
  if (t < s) return null;
  const k = p(t, s, s + 0.45), k2 = p(t, M.neurofeedback - 0.15, M.neurofeedback + 0.3);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: 1150, display: 'flex', justifyContent: 'center', ...enter(k) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, height: 84, padding: '0 34px 0 20px', borderRadius: 999, background: B.c.navy }}>
        <Img src={staticFile('logo_symbol.png')} style={{ height: 52, width: 'auto' }} />
        <span style={{ ...label, fontSize: 26, color: B.c.cream }}>Synaptica Cluj</span>
        <span style={{ ...label, fontSize: 26, color: B.c.gold, display: 'inline-block', whiteSpace: 'nowrap', overflow: 'hidden',
          maxWidth: 330 * k2, opacity: k2, marginLeft: -18 * (1 - k2) }}>· Neurofeedback</span>
      </div>
    </div>
  );
};

export const R1: React.FC<{ variant: 'full' | 'ad' }> = ({ variant }) => {
  useFonts();
  const frame = useCurrentFrame();
  const end = variant === 'ad' ? R1_AD_END : R1_VIDEO_END;
  const footage = <Footage src="r1.mp4" cams={CAMS} videoEnd={R1_VIDEO_END} />;
  return (
    <AbsoluteFill style={{ background: B.c.navy }}>
      {variant === 'ad' && frame >= AD_LAST ? <Freeze frame={AD_LAST}>{footage}</Freeze> : footage}
      <Insert s={INS.s} e={INS.e}><SceneBombarded /></Insert>
      <HookCard />
      <RoadsCard />
      {variant === 'full' && <MoftCard />}
      {variant === 'full' && <ClinicPill />}
      <Subtitles phrases={PH} navy={[[INS.s + 0.2, INS.e]]} hideFrom={end} />
      <EndCard s={end} />
    </AbsoluteFill>
  );
};

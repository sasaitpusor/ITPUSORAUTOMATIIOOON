// R6 · „Secretul productivității” (clip 0311). Full organic cut (~72.5 s) and an ad cut (~21.3 s + end card, ends after „…și o minte limpede.”).
// Subtitles: words from tools/words.py on public/r6_voice.wav, with the positional fix in data/r6_subs_spec.json („fix_at”:
// „la” → „-l” at 56.22 s, i.e. „să-l antrenăm”) applied to that words file before tools/subs.py.
import React from 'react';
import { AbsoluteFill, Freeze, useCurrentFrame } from 'remotion';
import { B, FPS, H, W } from '../brand';
import {
  Card, ClinicPill, EndCard, Footage, GoldBar, IconCheck, IconCross, Insert, MiniIcon, Subtitles, TopCard,
  colorMix, display, enter, label, lin, mix, p, useFonts, useT, type Cam, type Word,
} from '../lib';
import subs from '../data/r6_subs.json';
import camera from '../data/r6_camera.json';
import edl from '../data/r6_edl.json';

const M = (subs as { marks: Record<string, number> }).marks;
const PH = (subs as { phrases: Word[][] }).phrases;
const CAMS = camera as Cam[];
export const R6_VIDEO_END = (edl as { total: number }).total;
const SEG = (edl as { segments: { out_in: number }[] }).segments.map((g) => g.out_in);
// segments: 0 „Secretul productivității” · 1 „Oamenii productivi… decât tine” · 2 „ci au mai puține distrageri” · 3 „Ca să fii productiv…” ·
// 4 „Dar această concentrare… pe listă” · 5 „ci să scoți…” · 6 „Să rămână doar lucrul…” · 7 „Normal, este ușor de spus” · 8 „Dar problema este că” ·
// 9 zgomot/telefonul · 10 griji · 11 „creierul refuză…” · 12 „Merită să știi…” · 13 „Iar ca să afli… haosul” · 14 „La Synaptica… brainmapping” ·
// 15 cartografiere · 16 „și care este blocajul” (voice/subtitles only) · 17 „Iar pe baza ei… neurofeedback” · 18 „Ca să-l antrenăm…” · 19 „natural…” · 20 „Dacă vrei…” ·
// 21 „sprijin real” · 22 „Dă click…” · 23 „Te așteptăm…”
// ad: end card in the pause after „…și o minte limpede.” (the list demo's payoff), before „Normal…” (segment 7). On public/r6_voice.wav
// „limpede” decays below −45 dBFS RMS at 21.04 s and „Normal” starts at 21.27 s, so SEG[7] + 0.05 = 21.25 s sits in that silence.
export const R6_AD_END = SEG[7] + 0.05;
// the ad's footage and camera hold the last frame of segment 6 (no flash of the „Normal…” take under the end-card wipe)
const AD_LAST = Math.round(SEG[7] * FPS) - 1;
const INS = { s: SEG[8] - 0.15, e: SEG[12] + 0.03 };                    // full-screen: noise → the brain refuses

// ─── 01 · hook icons: a focus target · ✕ (voință / ambiție) · ✓ (mai puține distrageri) ───
const P2_IN = M.nu1 - 0.3;                                               // „Nu voința.” rolls in as she says „nu au”
const L2_IN = M.sau - 0.1;                                               // „Nu ambiția.” rolls in as she says „sau ambiție”
const HOOK_HIDE = SEG[4] - 0.05;
const HookIcon: React.FC = () => {
  const t = useT();
  const target = p(t, 0.0, 0.7) * (1 - p(t, P2_IN - 0.1, P2_IN + 0.2));
  const cross = p(t, M.nu1 - 0.1, M.nu1 + 0.6) * (1 - p(t, SEG[2] - 0.12, SEG[2] + 0.15));     // ✕ on „nu au”
  const check = p(t, M.putine - 0.15, M.putine + 0.45);
  return (
    <>
      {target > 0 && <g opacity={Math.min(1, target * 1.4)}>
        {[60, 40, 20].map((r, i) => (
          <circle key={r} r={r} fill="none" stroke={i === 2 ? B.c.gold : B.c.cream} strokeOpacity={i === 2 ? 1 : 0.7} strokeWidth={i === 2 ? 4 : 3}
            transform="rotate(-90)" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p(t, 0.05 + i * 0.12, 0.6 + i * 0.12)} />
        ))}
        <circle r={7 * p(t, 0.5, 0.8)} fill={B.c.gold} />
      </g>}
      {cross > 0 && <g opacity={cross} transform="translate(-58 -58) scale(1.6)"><IconCross k={cross} size={72} color={B.c.cream} /></g>}
      {check > 0 && <g opacity={Math.min(1, check * 1.5)} transform="translate(-58 -58) scale(1.6)"><IconCheck k={check} size={72} color={B.c.gold} /></g>}
    </>
  );
};

// ─── 02 · chest card: the list fills up, every distraction is struck out, one thing remains (+ a clear mind) ───
const TD = { s: SEG[4] + 0.05, h: 320 };
const ITEMS = [
  { t: 'Lucrul important', add: -1, cut: 1e9 },
  { t: 'Notificări', add: M.adaugi - 0.1, cut: M.scoti },
  { t: 'E-mailuri', add: M.mereu - 0.1, cut: M.absolut },
  { t: 'Încă o sarcină', add: M.ceva - 0.1, cut: M.tot1 },
  { t: 'Mesaje', add: M.nou - 0.05, cut: M.ceea },
  { t: 'Rețele sociale', add: M.lista - 0.1, cut: M.distrage - 0.05 },
];
const TodoCard: React.FC<{ e: number }> = ({ e }) => {
  const t = useT();
  const gone = p(t, M.ramana - 0.3, M.ramana + 0.1);                     // struck items leave on „rămână”
  const listO = 1 - p(t, M.doar - 0.25, M.doar + 0.05);
  const fin = p(t, M.doar - 0.15, M.doar + 0.3);
  const mind = p(t, M.minte1 - 0.3, M.minte1 + 0.1), lim = p(t, M.limpede - 0.05, M.limpede + 0.3);
  const ck = p(t, M.faci - 0.2, M.faci + 0.4);                         // (not drawn at 0: a round cap would leave a dot)
  return (
    <Card s={TD.s} e={e} h={TD.h} top={1100} pad="26px 40px">
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Concentrare</div>
      {listO > 0 && ITEMS.map((it, i) => {
        const k = it.add < 0 ? 1 : p(t, it.add, it.add + 0.3);
        if (k <= 0) return null;
        const st = p(t, it.cut, it.cut + 0.35);
        const o = it.add < 0 ? listO : listO * (1 - gone);
        const key = i === 0;
        return (
          <div key={it.t} style={{ position: 'absolute', left: 40 + (i % 2) * 446, top: 94 + Math.floor(i / 2) * 68, display: 'flex', alignItems: 'center',
            gap: 16, ...enter(k), opacity: k * o }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, boxSizing: 'border-box', border: `3px solid ${key ? B.c.goldDark : B.c.navy}`,
              opacity: mix(1, 0.4, st) }} />
            <span style={{ position: 'relative', fontFamily: B.f.sans, fontWeight: 600, fontSize: 34, color: B.c.navy, whiteSpace: 'nowrap' }}>
              <span style={{ opacity: mix(1, 0.4, st) }}>{it.t}</span>
              {st > 0 && <span style={{ position: 'absolute', left: -4, top: '54%', height: 4, marginTop: -2, borderRadius: 2, background: B.c.charcoal,
                width: `calc(${st} * (100% + 8px))` }} />}
            </span>
          </div>
        );
      })}
      {fin > 0 && <div style={{ position: 'absolute', left: 40, top: 114, ...enter(fin) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 62, height: 62 }}>{ck > 0 && <IconCheck k={ck} size={62} />}</div>
          <span style={display(54, B.c.navy)}>Doar lucrul important</span>
        </div>
        <div style={{ ...display(54, B.c.navy), marginLeft: 80, marginTop: 14, ...enter(mind) }}>
          și o minte <span style={{ color: colorMix(lim, B.c.navy, B.c.goldDark) }}>limpede.</span>
        </div>
      </div>}
    </Card>
  );
};

// ─── 03 · full-screen: the phone pings, worries pile up, the brain dims („refuză să mai coopereze”) ───
const BC = { x: 560, y: 940, k: 1.05 };                                  // brain centre + scale
const BRAIN = 'M-232 36 C-252 -62 -176 -168 -64 -182 C14 -232 150 -204 200 -126 C258 -96 272 8 232 62 C220 124 150 152 82 142 C40 172 -40 172 -82 142 C-150 162 -232 122 -232 36 Z';
const SULCI = [
  'M-152 -84 C-104 -62 -80 -124 -30 -112', 'M-44 -32 C8 -64 60 -12 112 -52', 'M-174 38 C-122 16 -82 70 -20 50',
  'M38 62 C80 40 122 92 172 60', 'M2 -176 C-10 -122 22 -84 0 -36', 'M120 -150 C110 -104 152 -70 196 -78',
];
const CEREBELLUM = 'M120 142 C172 152 214 122 222 80', STEM = 'M40 152 C46 192 50 220 60 252';
const PHONE = { x: 172, y: 700 };
const SLOTS = [[330, 618], [462, 572], [612, 566], [756, 600], [872, 690], [222, 858], [905, 830], [196, 1010]];
const PINGS = (() => {                                                   // a ping every ~0.6 s from „telefonul” until „creierul”
  const out: number[] = [];
  for (let a = M.telefonul - 0.15; a < M.creierul1 - 0.5 && out.length < SLOTS.length; a += 0.62) out.push(a);
  return out;
})();
// worries are thought clouds with a „?” or „…” (no app icons, so they don't read as more notifications)
const WORRIES = [[900, 990, 0], [848, 1150, 1], [700, 1262, 0], [532, 1292, 1], [366, 1262, 0], [232, 1160, 1]] as const;
const CLOUD = 'M-34 20 A14 14 0 0 1 -40 -6 A17 17 0 0 1 -16 -26 A19 19 0 0 1 18 -28 A17 17 0 0 1 40 -4 A14 14 0 0 1 32 20 A70 70 0 0 1 -34 20 Z';
const Worry: React.FC<{ kind: number; flip: boolean }> = ({ kind, flip }) => (
  <g>
    <path d={CLOUD} transform={`scale(${flip ? -0.9 : 0.9} 0.9)`} fill={B.c.navy} stroke={B.c.cream} strokeOpacity={0.75} strokeWidth={2.8}
      strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    {kind === 0
      ? <text y="10" textAnchor="middle" fontFamily="Fraunces Variable" fontSize={38} fill={B.c.gold}>?</text>
      : <g>{[-12, 0, 12].map((x) => <circle key={x} cx={x} cy={-4} r={3.5} fill={B.c.gold} />)}</g>}
  </g>
);
const SceneNoise: React.FC = () => {
  const t = useT();
  const draw = p(t, INS.s + 0.3, INS.s + 1.3);
  const dim = p(t, M.refuza - 0.1, M.refuza + 0.7);
  const tA = p(t, M.zgomotul - 0.25, M.zgomotul + 0.15) * (1 - p(t, M.creierul1 - 0.35, M.creierul1 - 0.05));
  const tB = p(t, M.creierul1 - 0.1, M.creierul1 + 0.3);
  const phone = p(t, M.telefonul - 0.45, M.telefonul - 0.05);
  const focus = p(t, M.oricat - 0.1, M.oricat + 0.5) * (1 - p(t, M.focusezi + 0.2, M.focusezi + 0.7));
  const focusR = mix(230, 150, p(t, M.oricat, M.focusezi + 0.6));
  const sub = (a: number) => enter(p(t, a - 0.1, a + 0.3));             // „· grijile” comes in on „o mie”, so it reads ≥ 1.2 s before „Creierul”
  return (
    <AbsoluteFill>
      {tA > 0 && <div style={{ position: 'absolute', left: 0, width: W, top: 300, textAlign: 'center', ...enter(tA) }}>
        <div style={display(84)}>Zgomotul <span style={{ color: colorMix(p(t, M.zilnic - 0.05, M.zilnic + 0.3), B.c.cream, B.c.gold) }}>zilnic</span></div>
        <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 34, color: B.c.cream, marginTop: 16 }}>
          <span style={{ display: 'inline-block', ...sub(M.telefonul) }}>telefonul</span>
          <span style={{ display: 'inline-block', ...sub(M.mie - 0.3) }}>&nbsp;· grijile</span>
        </div>
      </div>}
      {tB > 0 && <div style={{ position: 'absolute', left: 0, width: W, top: 300, textAlign: 'center', ...enter(tB) }}>
        <div style={display(84)}>Creierul <span style={{ color: colorMix(p(t, M.refuza - 0.05, M.refuza + 0.3), B.c.cream, B.c.gold) }}>refuză</span></div>
        <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 34, color: B.c.cream, marginTop: 16, ...sub(M.coopereze) }}>să mai coopereze</div>
      </div>}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        {/* the brain, dimmed when it „refuses” */}
        <g transform={`translate(${BC.x} ${BC.y}) scale(${BC.k})`} opacity={mix(1, 0.3, dim)}>
          <path d={BRAIN} fill="none" stroke={B.c.gold} strokeWidth={4.4} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
          {[...SULCI, CEREBELLUM, STEM].map((d, i) => {
            const k = i < SULCI.length ? p(t, INS.s + 0.7 + i * 0.08, INS.s + 1.4 + i * 0.08) : p(t, INS.s + 1.0 + (i - SULCI.length) * 0.1, INS.s + 1.5 + (i - SULCI.length) * 0.1);
            if (k <= 0) return null;                                         // round caps would leave a dot before the line draws
            return <path key={i} d={d} fill="none" stroke={B.c.gold} strokeOpacity={i < SULCI.length ? mix(0.7, 0.35, dim) : 1}
              strokeWidth={i < SULCI.length ? 3.5 : 4} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />;
          })}
        </g>
        {/* „oricât ai vrea să te focusezi”: a focus ring closes in, but fades before it settles */}
        {focus > 0 && <circle cx={BC.x} cy={BC.y - 20} r={focusR} fill="none" stroke={B.c.gold} strokeWidth="3" strokeDasharray="14 12"
          opacity={0.75 * focus} transform={`rotate(${(t - M.oricat) * 24} ${BC.x} ${BC.y - 20})`} />}
        {/* the phone: rings on each ping, a notification flies out and stays */}
        {phone > 0 && <g transform={`translate(${PHONE.x} ${PHONE.y}) scale(1.35)`} opacity={phone}>
          <rect x="-22" y="-40" width="44" height="80" rx="9" fill="none" stroke={B.c.cream} strokeWidth="4"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - phone} />
          <path d="M-7 -31 H7" stroke={B.c.cream} strokeWidth="4" strokeLinecap="round" />
          {PINGS.map((a, i) => {
            const r = lin(t, a, a + 0.55);
            if (r <= 0 || r >= 1) return null;
            return <g key={i} opacity={(1 - r) * 0.9}>
              {[1, 2].map((j) => {
                const rr = 28 + j * 12 + r * 10;
                return <g key={j}>
                  <path d={`M${-rr} -16 A${rr} ${rr} 0 0 1 ${-rr} 16`} fill="none" stroke={B.c.gold} strokeWidth="3.5" strokeLinecap="round" />
                  <path d={`M${rr} -16 A${rr} ${rr} 0 0 0 ${rr} 16`} fill="none" stroke={B.c.gold} strokeWidth="3.5" strokeLinecap="round" />
                </g>;
              })}
            </g>;
          })}
          <rect x="-15" y="-22" width="30" height="44" rx="4" fill={B.c.gold}
            opacity={PINGS.reduce((m, a) => Math.max(m, (1 - lin(t, a, a + 0.5)) * (t >= a ? 0.85 : 0)), 0)} />
        </g>}
        {PINGS.map((a, i) => {
          const k = p(t, a + 0.05, a + 0.7);
          if (k <= 0) return null;
          const [tx, ty] = SLOTS[i];
          const fl = Math.sin(t * 1.7 + i * 1.3) * 5;                      // slow float, no shake
          const x = mix(PHONE.x, tx, k), y = mix(PHONE.y, ty, k) + fl * k;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${mix(0.55, 1, k)})`} opacity={Math.min(1, k * 3)}>
              <circle r="34" fill={B.c.navy} stroke={B.c.cream} strokeOpacity={0.6} strokeWidth="2.4" />
              <MiniIcon kind={i} />
            </g>
          );
        })}
        {/* „o mie de griji pe cap”: worry clouds rise around the brain */}
        {WORRIES.map(([x, y, kind], i) => {
          const at = M.mie - 0.2 + i * 0.14;
          const k = p(t, at, at + 0.45);
          if (k <= 0) return null;
          const fy = Math.sin(t * 1.3 + i * 2.1) * 6 - (1 - k) * 24;
          const dx = (BC.x - x) * 0.12, dy = (BC.y - y) * 0.12;            // two small dots point to the brain
          return (
            <g key={i} transform={`translate(${x} ${y + fy})`} opacity={k}>
              <circle cx={dx * 1.6} cy={dy * 1.6} r="5" fill="none" stroke={B.c.cream} strokeOpacity={0.7} strokeWidth="2.2" />
              <circle cx={dx * 2.3} cy={dy * 2.3} r="3" fill="none" stroke={B.c.cream} strokeOpacity={0.7} strokeWidth="2" />
              <Worry kind={kind} flip={i % 2 === 1} />
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1362, textAlign: 'center', fontFamily: B.f.sans, fontSize: 20, color: B.c.cream,
        opacity: 0.5 * draw }}>Reprezentare ilustrativă</div>
    </AbsoluteFill>
  );
};

// ─── 04 · chest card: „De unde vine haosul?” → 01 Scanare · 02 Cum funcționează creierul tău · 03 Antrenament prin neurofeedback ───
const ST = { s: M.unde - 0.6, e: SEG[20] - 0.02, h: 320 };           // the card comes in 0.3 s before its first line („De unde vine”)
const STEPS = [
  { n: '01', a: 'Scanare', b: ' prin brainmapping', at: M.scanare - 0.15, bAt: M.brainmapping - 0.2 },
  { n: '02', a: 'Cum funcționează ', g: 'creierul tău', at: M.arata - 0.15, bAt: M.creierul2 - 0.1 },   // her words; never „blocaj” on screen (HANDOFF §7)
  { n: '03', a: 'Antrenament', b: ' prin neurofeedback', at: M.neurofeedback - 0.4, bAt: M.neurofeedback - 0.4 },
];
const DOTS = Array.from({ length: 12 }, (_, i) => ({ ph: i * 2.39, w1: 0.9 + (i % 5) * 0.23, w2: 1.3 + (i % 3) * 0.31, r: 6 + (i % 3) * 2 }));
const StepsCard: React.FC = () => {
  const t = useT();
  const q1 = p(t, M.unde - 0.3, M.unde + 0.1), q2 = p(t, M.haosul - 0.35, M.haosul + 0.05);
  const ha = p(t, M.haosul - 0.05, M.haosul + 0.3);
  const qOut = p(t, M.scanare - 0.45, M.scanare - 0.1);
  const order = p(t, M.incepem - 0.1, M.scanare - 0.3);                  // the scattered dots line up as she says „începem cu o scanare”
  const hi = p(t, M.antrenam - 0.15, M.antrenam + 0.3);                  // „antrenăm” lights step 03
  const rowY = (i: number) => 96 + i * 68;
  return (
    <Card s={ST.s} e={ST.e} h={ST.h} top={1100} pad="26px 40px">
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>La Synaptica Cluj</div>
      {qOut < 1 && <div style={{ position: 'absolute', left: 40, top: 100, opacity: 1 - qOut, transform: `translateY(${-qOut * 20}px)` }}>
        <div style={{ ...display(56, B.c.navy), ...enter(q1) }}>De unde vine</div>
        <div style={{ ...display(56, B.c.navy), marginTop: 6, ...enter(q2) }}>
          tot <span style={{ color: colorMix(ha, B.c.navy, B.c.goldDark) }}>haosul?</span>
        </div>
      </div>}
      {qOut < 1 && <svg width={952} height={ST.h} viewBox={`0 0 952 ${ST.h}`} style={{ position: 'absolute', left: 0, top: 0, opacity: q2 * (1 - qOut) }}>
        {DOTS.map((d, i) => {
          const cx = 760 + 110 * Math.sin(t * d.w1 + d.ph), cy = 190 + 70 * Math.sin(t * d.w2 + d.ph * 1.7);
          const gx = 640 + (i % 6) * 48, gy = 170 + Math.floor(i / 6) * 48;
          return <circle key={i} cx={mix(cx, gx, order)} cy={mix(cy, gy, order)} r={mix(d.r, 9, order)} fill={i % 3 ? B.c.navy : B.c.goldDark} />;
        })}
      </svg>}
      <svg width={952} height={ST.h} viewBox={`0 0 952 ${ST.h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 1].map((i) => {
          const k = p(t, STEPS[i + 1].at - 0.2, STEPS[i + 1].at + 0.25);
          return <line key={i} x1={64} y1={rowY(i) + 48} x2={64} y2={rowY(i) + 48 + 20 * k} stroke={B.c.gold} strokeWidth="4" strokeLinecap="round" opacity={k > 0 ? 1 : 0} />;
        })}
      </svg>
      {STEPS.map((s, i) => {
        const k = p(t, s.at, s.at + 0.35);
        if (k <= 0) return null;
        const g = p(t, s.bAt, s.bAt + 0.3);
        const lit = i === 2 ? hi : 0;
        return (
          <div key={s.n} style={{ position: 'absolute', left: 40, top: rowY(i), display: 'flex', alignItems: 'center', gap: 20, ...enter(k, 'left'),
            opacity: k * (i < 2 ? mix(1, 0.55, hi) : 1) }}>
            <div style={{ width: 48, height: 48, borderRadius: 24, background: colorMix(lit, B.c.navy, B.c.gold), color: colorMix(lit, B.c.gold, B.c.navy),
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: B.f.sans, fontWeight: 600, fontSize: 21 }}>{s.n}</div>
            <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 34, color: B.c.navy, whiteSpace: 'nowrap' }}>
              <span style={{ color: colorMix(lit, B.c.navy, B.c.goldDark) }}>{s.a}</span>
              {s.g && <span style={{ color: colorMix(g, B.c.navy, B.c.goldDark) }}>{s.g}</span>}
              {s.b && <span style={{ fontWeight: 400, color: B.c.sage, opacity: g }}>{s.b}</span>}
            </span>
          </div>
        );
      })}
    </Card>
  );
};

export const R6: React.FC<{ variant: 'full' | 'ad' }> = ({ variant }) => {
  useFonts();
  const frame = useCurrentFrame();
  const end = variant === 'ad' ? R6_AD_END : R6_VIDEO_END;
  const footage = <Footage src="r6.mp4" cams={CAMS} videoEnd={R6_VIDEO_END} />;
  return (
    <AbsoluteFill style={{ background: B.c.navy }}>
      {variant === 'ad' && frame >= AD_LAST ? <Freeze frame={AD_LAST}>{footage}</Freeze> : footage}
      {variant === 'full' && <Insert s={INS.s} e={INS.e}><SceneNoise /></Insert>}
      <TopCard hideAt={HOOK_HIDE} icon={<HookIcon />} phases={[
        { in: -0.4, out: P2_IN - 0.05, lines: [['Secretul'], ['productivității']], gold: { 'productivității': M.productivitatii } },
        { in: P2_IN, out: SEG[2] - 0.05, lines: [['Nu', 'voința.']] },
        { in: L2_IN - 0.08, out: SEG[2] - 0.05, lines: [[], ['Nu', 'ambiția.']] },          // line 2 only (TopCard staggers line 2 by 0.08 s)
        { in: SEG[2] - 0.02, out: 99, lines: [['Ci', 'mai', 'puține'], ['distrageri.']], gold: { 'distrageri.': M.distrageri1 } },
      ]} />
      <TodoCard e={variant === 'ad' ? R6_AD_END + 0.5 : INS.s + 0.35} />
      {variant === 'full' && <StepsCard />}
      {variant === 'full' && <ClinicPill s={SEG[20] + 0.25} s2={M.asteptam} />}
      {/* the ad only gets the phrases that are fully spoken before its cut (it ends on „…și o minte limpede.”) */}
      <Subtitles phrases={variant === 'ad' ? PH.filter((ph) => ph[ph.length - 1].e <= SEG[7]) : PH}
        navy={variant === 'full' ? [[INS.s + 0.2, INS.e]] : []} hideFrom={end} />
      <EndCard s={end} />
    </AbsoluteFill>
  );
};

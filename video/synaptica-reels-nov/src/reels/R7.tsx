// R7 · „Gândurile îți remodelează creierul” (clip 0312). Full organic cut (~68 s) and an ad cut (~21.6 s + end card,
// ends after „mintea se va obișnui să aleagă doar părțile bune.”).
import React from 'react';
import { AbsoluteFill, Freeze, useCurrentFrame } from 'remotion';
import { B, FPS, H, W } from '../brand';
import {
  Card, ClinicPill, EndCard, Footage, GoldBar, IconCheck, Insert, Subtitles, TopCard,
  colorMix, display, enter, label, lin, mix, p, useFonts, useT, type Cam, type Word,
} from '../lib';
import subs from '../data/r7_subs.json';
import camera from '../data/r7_camera.json';
import edl from '../data/r7_edl.json';

const M = (subs as { marks: Record<string, number> }).marks;
const PH = (subs as { phrases: Word[][] }).phrases;
const CAMS = camera as Cam[];
export const R7_VIDEO_END = (edl as { total: number }).total;
const SEG = (edl as { segments: { out_in: number }[] }).segments.map((g) => g.out_in);
// segments: 0 hook · 1 „86 de miliarde de neuroni” · 2 „Fiecare gând… conexiune” · 3 „atent doar la ce este rău” ·
// 4 „Dar dacă alegi… părțile bune” · 5 „Sigur…” · 6 „Un singur gând bun…” · 7 „Este o abilitate…” · 8 „Iar dacă cumva…” ·
// 9 „…un suport real” · 10 „La Synaptica Cluj…” · 11 „Această metodă…” · 12 „…tiparele pozitive” · 13 „Dacă vrei să lași…” ·
// 14 „…un sprijin real” · 15 „Dă click…” · 16 „Te așteptăm…” · 17 „Mintea ta devine…” · 18 „Hai de la Synaptica…”
export const R7_AD_END = SEG[5] + 0.05;
// the ad's footage and camera hold the last frame of segment 4 (no flash of the „Sigur…” take under the end-card wipe)
const AD_LAST = Math.round(SEG[5] * FPS) - 1;
const INS = { s: SEG[1] - 0.15, e: SEG[3] + 0.03 };

// text that must stay left of the Instagram button column (x ≤ 944) inside a card starting at x 64 with 40 px padding
const TXT: React.CSSProperties = { fontFamily: B.f.sans, fontWeight: 600, color: B.c.navy, whiteSpace: 'nowrap' };

// ─── 01 · hook icon: a small network that rewires on „remodela” ───────────────
const HN = {
  a: [[-54, -34], [26, -58], [60, 10], [6, 54], [-58, 30]],
  b: [[-46, -48], [44, -46], [52, 32], [-10, 58], [-62, 8]],
  keep: [[0, 1], [2, 3], [3, 4]],
  old: [[1, 2], [4, 0], [0, 2]],
  neu: [[1, 3], [4, 1], [0, 3]],
};
const HookIcon: React.FC = () => {
  const t = useT();
  const draw = p(t, 0.05, 0.9);
  const re = p(t, M.remodela - 0.1, M.remodela + 0.6);
  const pos = HN.a.map((q, i) => [mix(q[0], HN.b[i][0], re), mix(q[1], HN.b[i][1], re)]);
  const line = (e: number[], k: number, color: string, w: number, o = 1) => (
    <line key={e.join('-')} x1={pos[e[0]][0]} y1={pos[e[0]][1]} x2={pos[e[1]][0]} y2={pos[e[1]][1]} stroke={color} strokeWidth={w}
      strokeLinecap="round" opacity={o} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
  );
  return (
    <g opacity={p(t, 0, 0.3)}>
      {HN.keep.map((e) => line(e, draw, colorMix(re, B.c.cream, B.c.gold), 3.5, mix(0.55, 1, re)))}
      {HN.old.map((e) => line(e, draw, B.c.cream, 3.5, 0.55 * (1 - re)))}
      {HN.neu.map((e) => line(e, re, B.c.gold, 4))}
      {pos.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={8} fill={B.c.gold} opacity={p(t, 0.05 + i * 0.1, 0.35 + i * 0.1)} />)}
    </g>
  );
};

// ─── 02 · full-screen: a gold neural network („≈ 86 de miliarde de neuroni”), then one connection that thickens ───
const NA = { x: 420, y: 905 }, NB = { x: 660, y: 965 };                  // the connection that gets stronger
const NET = (() => {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const nodes: { x: number; y: number }[] = [NA, NB];
  const segDist = (x: number, y: number) => {                            // distance to the A–B segment
    const dx = NB.x - NA.x, dy = NB.y - NA.y, u = Math.max(0, Math.min(1, ((x - NA.x) * dx + (y - NA.y) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - NA.x - u * dx, y - NA.y - u * dy);
  };
  for (let i = 0; i < 8000 && nodes.length < 78; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
    const wob = 1 + 0.07 * Math.sin(3 * a + 0.6) + 0.05 * Math.cos(5 * a);
    const x = 530 + Math.cos(a) * r * 405 * wob, y = 950 + Math.sin(a) * r * 365 * wob;
    if (x < 120 || x > 930 || nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 74) || segDist(x, y) < 62) continue;
    nodes.push({ x, y });
  }
  const key = (i: number, j: number) => (i < j ? `${i}-${j}` : `${j}-${i}`);
  const seen = new Set<string>([key(0, 1)]);
  const edges: [number, number][] = [];
  nodes.forEach((n, i) => {
    nodes.map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) })).filter((q) => q.j !== i).sort((a, b) => a.d - b.d).slice(0, 3)
      .forEach(({ j, d }) => {
        if (d > 170 || seen.has(key(i, j))) return;
        seen.add(key(i, j)); edges.push([i, j]);
      });
  });
  // grow outwards from A
  const dA = (e: [number, number]) => Math.hypot((nodes[e[0]].x + nodes[e[1]].x) / 2 - NA.x, (nodes[e[0]].y + nodes[e[1]].y) / 2 - NA.y);
  edges.sort((a, b) => dA(a) - dA(b));
  return { nodes, edges };
})();

const SceneNetwork: React.FC = () => {
  const t = useT();
  const g0 = INS.s + 0.35, g1 = M.neuroni + 0.25;                       // network draws in while she counts the neurons
  const n = NET.edges.length;
  const eAt = (i: number) => g0 + ((g1 - g0) * i) / n;
  const nodeAt = NET.nodes.map((_, k) => {
    const i = NET.edges.findIndex((e) => e[0] === k || e[1] === k);
    return i < 0 ? g0 : eAt(i);
  });
  // phase 2 · one connection: the rest dims, the camera moves in on A–B, three pulses thicken it
  const dim = p(t, SEG[2] - 0.15, SEG[2] + 0.45);
  const z = p(t, SEG[2] - 0.1, SEG[2] + 1.0);
  const mx = (NA.x + NB.x) / 2, my = (NA.y + NB.y) / 2;
  const sc = mix(1, 1.45, z), cx = mix(mx, 540, z), cy = mix(my, 950, z);
  const PULSE = [M.gand - 0.15, M.repeti - 0.2, M.conexiune - 0.15];
  const grow = PULSE.reduce((s, a) => s + p(t, a + 0.42, a + 0.8), 0);   // 0 → 3
  const wAB = 4 + grow * 5.5, rAB = 11 + grow * 3;
  const talk = p(t, M.comunica - 0.15, M.comunica + 0.3) * (1 - dim);  // signals between neurons („comunică între ei”)
  const t1 = Math.min(p(t, M.n86 - 0.2, M.n86 + 0.25), 1 - p(t, SEG[2] - 0.35, SEG[2] - 0.05));
  const t1b = p(t, M.neuroni - 0.15, M.neuroni + 0.3);
  const top = Math.min(p(t, INS.s + 0.3, INS.s + 0.7), 1 - p(t, M.n86 - 0.3, M.n86));
  const t2 = p(t, SEG[2] - 0.05, SEG[2] + 0.35), t2b = p(t, M.intareste - 0.2, M.intareste + 0.2);
  const gold = p(t, M.conexiune - 0.05, M.conexiune + 0.3);
  const ab = p(t, INS.s + 0.35, INS.s + 0.7);
  return (
    <AbsoluteFill>
      {/* titles */}
      {top > 0 && <div style={{ ...label, position: 'absolute', left: 0, width: W, top: 330, textAlign: 'center', fontSize: 34, color: B.c.gold, ...enter(top) }}>
        Creierul tău</div>}
      {t1 > 0 && <div style={{ position: 'absolute', left: 0, width: W, top: 270, textAlign: 'center', ...enter(t1) }}>
        <div style={display(96)}>≈ <span style={{ color: B.c.gold }}>86</span> de miliarde</div>
        <div style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 46, color: B.c.gold, marginTop: 10, ...enter(t1b) }}>de neuroni</div>
      </div>}
      {t2 > 0 && <div style={{ position: 'absolute', left: 0, width: W, top: 270, textAlign: 'center', ...enter(t2) }}>
        <div style={display(76)}>Fiecare gând repetat</div>
        <div style={{ ...display(76), marginTop: 6, ...enter(t2b) }}>
          întărește o <span style={{ color: colorMix(gold, B.c.cream, B.c.gold) }}>conexiune.</span></div>
      </div>}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-mx} ${-my})`}>
          <g opacity={mix(1, 0.2, dim)}>
            {NET.edges.map(([i, j], k) => {
              const a = NET.nodes[i], b = NET.nodes[j], kk = p(t, eAt(k), eAt(k) + 0.45);
              if (kk <= 0) return null;
              return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={B.c.gold} strokeOpacity={0.5} strokeWidth={2.2}
                strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - kk} />;
            })}
            {NET.nodes.map((q, k) => k > 1 && (
              <circle key={k} cx={q.x} cy={q.y} r={6} fill={B.c.gold} opacity={p(t, nodeAt[k], nodeAt[k] + 0.3)} />
            ))}
            {talk > 0 && NET.edges.map(([i, j], k) => {
              if (k % 4 !== 1) return null;
              const u = ((t - M.comunica) * 1.3 + k * 0.137) % 1;
              if (u < 0) return null;
              const [a, b] = k % 8 === 1 ? [NET.nodes[i], NET.nodes[j]] : [NET.nodes[j], NET.nodes[i]];
              return <circle key={`s${k}`} cx={mix(a.x, b.x, u)} cy={mix(a.y, b.y, u)} r={5} fill={B.c.cream} opacity={talk * Math.sin(u * Math.PI)} />;
            })}
          </g>
          {/* the connection A–B */}
          <line x1={NA.x} y1={NA.y} x2={NB.x} y2={NB.y} stroke={B.c.gold} strokeWidth={wAB} strokeLinecap="round"
            strokeOpacity={mix(0.55, 1, dim)} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ab} />
          {PULSE.map((a, i) => {
            const u = lin(t, a, a + 0.5);
            if (u <= 0 || u >= 1) return null;
            const x = mix(NA.x, NB.x, u), y = mix(NA.y, NB.y, u);
            return <g key={i}><circle cx={x} cy={y} r={16 + i * 3} fill={B.c.gold} opacity={0.3} /><circle cx={x} cy={y} r={8 + i * 2} fill={B.c.cream} /></g>;
          })}
          {[NA, NB].map((q, i) => (
            <circle key={i} cx={q.x} cy={q.y} r={mix(7, rAB, dim)} fill={B.c.gold} opacity={p(t, INS.s + 0.3, INS.s + 0.6)} />
          ))}
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1378, textAlign: 'center', fontFamily: B.f.sans, fontSize: 22,
        color: B.c.cream, opacity: 0.6 * p(t, INS.s + 0.6, INS.s + 1.0) }}>Reprezentare ilustrativă</div>
    </AbsoluteFill>
  );
};

// ─── 03 · Ce alegi să vezi: atent la rău → probleme (dims) · atent la bine → părțile bune (gold, gets stronger) ───
const PathsCard: React.FC = () => {
  const t = useT();
  const s = M.atent - 0.6, e = SEG[5] - 0.05;                            // card enters 0.35 s before its first row
  const r1 = p(t, M.atent - 0.25, M.atent + 0.15), a1 = p(t, M.rau - 0.1, M.probleme + 0.1), e1 = p(t, M.probleme - 0.1, M.probleme + 0.3);
  const off = p(t, M.dar - 0.1, M.dar + 0.4);
  const r2 = p(t, M.alegi - 0.2, M.alegi + 0.2), a2 = p(t, M.bune1 - 0.1, M.aleaga + 0.1), e2 = p(t, M.partile - 0.1, M.partile + 0.3);
  const strong = p(t, M.obisnui - 0.1, M.aleaga + 0.4);
  const row = (y: number, k: number, o: number, left: string, right: string, ka: number, ke: number, gold: boolean) => (
    <div style={{ position: 'absolute', left: 40, top: y, width: 840, height: 60, opacity: k * o, transform: `translateY(${(1 - k) * B.slide}px)` }}>
      <span style={{ ...TXT, position: 'absolute', left: 0, top: 8, fontSize: 36 }}>{left}</span>
      <svg width={260} height={60} viewBox="0 0 260 60" style={{ position: 'absolute', left: 266, top: 0 }}>
        <circle cx={12} cy={30} r={7} fill={gold ? B.c.gold : B.c.charcoal} />
        <path d="M24 30 H232" fill="none" stroke={gold ? B.c.gold : B.c.charcoal} strokeWidth={gold ? mix(5, 11, strong) : 4} strokeLinecap="round"
          pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ka} />
        <path d="M222 18 L240 30 L222 42" fill="none" stroke={gold ? B.c.gold : B.c.charcoal} strokeWidth={gold ? 6 : 4} strokeLinecap="round"
          strokeLinejoin="round" opacity={ka >= 0.98 ? 1 : 0} />
      </svg>
      <span style={{ ...display(48, gold ? B.c.goldDark : B.c.charcoal), position: 'absolute', left: 548, top: 2, whiteSpace: 'nowrap', ...enter(ke, 'left') }}>{right}</span>
    </div>
  );
  return (
    <Card s={s} e={e} top={1100} h={300}>
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Ce alegi să vezi</div>
      {row(112, r1, mix(1, 0.42, off), 'atent la rău', 'probleme', a1, e1, false)}
      {row(196, r2, 1, 'atent la bine', 'părțile bune', a2, e2, true)}
    </Card>
  );
};

// ─── 04 · Zi de zi: „Nu dintr-o dată.” → „O abilitate care se antrenează.” · a row of days filling one by one ───
const DAYS = 14;
const DaysCard: React.FC = () => {
  const t = useT();
  const s = SEG[5] + 0.15, e = SEG[8] + 0.35;
  const swap = M.abilitate - 0.1;
  const a = 1 - p(t, swap - 0.2, swap + 0.05), b = p(t, swap, swap + 0.35);
  const ta = p(t, M.sigur - 0.1, M.sigur + 0.3);
  const f0 = M.mici - 0.2, f1 = M.zi_end - 0.1;
  const x = (i: number) => 60 + (i * (892 - 60)) / (DAYS - 1), y = 222;
  const fill = (i: number) => (i === 0 ? p(t, M.un_singur - 0.05, M.un_singur + 0.3) : p(t, mix(f0, f1, (i - 1) / (DAYS - 1)), mix(f0, f1, (i - 1) / (DAYS - 1)) + 0.25));
  return (
    <Card s={s} e={e} top={1100} h={290}>
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Zi de zi</div>
      <div style={{ position: 'relative', marginTop: 12, height: 60 }}>
        <div style={{ ...display(50, B.c.navy), position: 'absolute', left: 0, top: 0, opacity: a * ta, transform: `translateY(${(1 - ta) * B.slide}px)` }}>
          Nu dintr-o dată.</div>
        <div style={{ ...display(50, B.c.navy), position: 'absolute', left: 0, top: 0, ...enter(b) }}>
          O abilitate care se <span style={{ color: B.c.goldDark }}>antrenează.</span></div>
      </div>
      <svg width={952} height={290} viewBox="0 0 952 290" style={{ position: 'absolute', left: 0, top: 0 }}>
        {Array.from({ length: DAYS - 1 }, (_, i) => (
          <line key={`l${i}`} x1={x(i) + 15} y1={y} x2={x(i + 1) - 15} y2={y} stroke={B.c.gold} strokeWidth={4} strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(fill(i), fill(i + 1))} />
        ))}
        {Array.from({ length: DAYS }, (_, i) => {
          const k = fill(i);
          return (
            <g key={i}>
              <circle cx={x(i)} cy={y} r={15} fill={B.c.cream} stroke={colorMix(k, B.c.line, B.c.gold)} strokeWidth={3} />
              <circle cx={x(i)} cy={y} r={11 * k} fill={B.c.gold} />
            </g>
          );
        })}
      </svg>
    </Card>
  );
};

// ─── 05 · Echilibru: a tilted beam, an impulse, a real support → level ────────
const BalanceCard: React.FC = () => {
  const t = useT();
  const s = SEG[8] + 0.5, e = SEG[10] - 0.05;
  const imp = p(t, M.impuls - 0.15, M.impuls + 0.5), sup = p(t, M.suport - 0.15, M.suport + 0.5), lvl = p(t, M.echilibreze - 0.2, M.echilibreze + 0.7);
  const ang = 10 - 3 * imp - 3 * sup - 4 * lvl;                          // degrees; 0 = level
  const ta = Math.min(p(t, M.impuls - 0.25, M.impuls + 0.15), 1 - p(t, M.suport - 0.35, M.suport - 0.1));
  const tb = p(t, M.suport - 0.15, M.suport + 0.25);
  const px = 690, py = 196;                                               // pivot (card coords)
  const beam = colorMix(lvl, B.c.navy, B.c.gold);
  return (
    <Card s={s} e={e} top={1100} h={270}>
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Echilibru</div>
      <div style={{ position: 'relative', marginTop: 14, height: 60 }}>
        <div style={{ ...display(50, B.c.navy), position: 'absolute', left: 0, top: 0, ...enter(ta) }}>Un impuls…</div>
        <div style={{ ...display(50, B.c.navy), position: 'absolute', left: 0, top: 0, ...enter(tb) }}>
          Un suport <span style={{ color: colorMix(lvl, B.c.navy, B.c.goldDark) }}>real.</span></div>
      </div>
      <svg width={952} height={270} viewBox="0 0 952 270" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M${px} ${py} L${px - 26} ${py + 40} H${px + 26} Z`} fill={colorMix(sup, B.c.navy, B.c.gold)} />
        <g transform={`rotate(${ang} ${px} ${py})`}>
          <line x1={px - 190} y1={py} x2={px + 190} y2={py} stroke={beam} strokeWidth={8} strokeLinecap="round" />
          <circle cx={px - 160} cy={py - 26} r={20} fill={B.c.cream} stroke={beam} strokeWidth={5} />
          <circle cx={px + 160} cy={py - 26} r={20} fill={B.c.cream} stroke={beam} strokeWidth={5} />
        </g>
        {/* the impulse: an arrow lifting the low end */}
        <g opacity={imp * (1 - lvl)}>
          <path d={`M${px + 188} ${py + 62} V${py + 26}`} fill="none" stroke={B.c.gold} strokeWidth={6} strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - imp} />
          <path d={`M${px + 176} ${py + 36} L${px + 188} ${py + 22} L${px + 200} ${py + 36}`} fill="none" stroke={B.c.gold} strokeWidth={6}
            strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </Card>
  );
};

// ─── 06 · La Synaptica Cluj: antrenament prin neurofeedback · patterns re-forming ───
const STRIP = Array.from({ length: 10 }, (_, i) => ({ x: 64 + i * 91.6, y: i % 2 ? 252 : 206 }));
const NeuroCard: React.FC = () => {
  const t = useT();
  const s = M.neurofeedback - 0.85, e = SEG[13] - 0.05;                 // card enters 0.3 s before its title
  const ti = p(t, M.neurofeedback - 0.55, M.neurofeedback - 0.15), nf = p(t, M.neurofeedback - 0.05, M.neurofeedback + 0.4);
  const r0 = M.refaca - 0.1, r1 = M.pozitive + 0.5;
  const at = (i: number) => mix(r0, r1, i / (STRIP.length - 1));
  const faint = p(t, s + 0.2, s + 0.8);
  return (
    <Card s={s} e={e} top={1100} h={300}>
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>La Synaptica Cluj</div>
      <div style={{ ...display(50, B.c.navy), marginTop: 12, whiteSpace: 'nowrap', ...enter(ti) }}>
        Antrenament prin <span style={{ color: colorMix(nf, B.c.navy, B.c.goldDark) }}>neurofeedback</span></div>
      <svg width={952} height={300} viewBox="0 0 952 300" style={{ position: 'absolute', left: 0, top: 0 }}>
        {STRIP.slice(1).map((q, i) => {
          const a = STRIP[i], k = p(t, at(i), at(i) + 0.4);
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={q.x} y2={q.y} stroke={B.c.charcoal} strokeOpacity={0.3 * faint * (1 - k)} strokeWidth={3} strokeDasharray="6 9" />
              <line x1={a.x} y1={a.y} x2={q.x} y2={q.y} stroke={B.c.gold} strokeWidth={5} strokeLinecap="round"
                pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
            </g>
          );
        })}
        {STRIP.slice(2).map((q, i) => {                                   // second-order links appear after the chain
          const a = STRIP[i], k = p(t, at(i + 1) + 0.15, at(i + 1) + 0.55);
          return <line key={`x${i}`} x1={a.x} y1={a.y} x2={q.x} y2={q.y} stroke={B.c.gold} strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />;
        })}
        {STRIP.map((q, i) => {
          const k = p(t, at(i) - 0.05, at(i) + 0.3);
          return <circle key={i} cx={q.x} cy={q.y} r={11} fill={colorMix(k, B.c.cream, B.c.gold)} stroke={colorMix(k, B.c.line, B.c.gold)} strokeWidth={3}
            opacity={faint} />;
        })}
      </svg>
    </Card>
  );
};

// ─── 07 · leave behind the negative thoughts and stress · a real support ──────
const LetGoCard: React.FC = () => {
  const t = useT();
  const s = SEG[13] + 0.15, e = SEG[15] - 0.05;
  const c1 = p(t, M.ganduri_neg - 0.15, M.ganduri_neg + 0.25), c2 = p(t, M.stresul - 0.15, M.stresul + 0.25);
  const back = p(t, M.urma - 0.1, M.urma + 0.45);
  const ok = p(t, M.sprijin - 0.35, M.sprijin + 0.05);
  const chip = (k: number): React.CSSProperties => ({
    ...TXT, fontSize: 30, color: B.c.charcoal, padding: '8px 22px', borderRadius: 999, border: `3px solid ${B.c.line}`,
    opacity: k * mix(1, 0.38, back), transform: `translateX(${-back * B.slide}px) translateY(${(1 - k) * B.slide}px)`,
  });
  return (
    <Card s={s} e={e} top={1100} h={260}>
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Lași în urmă</div>
      <div style={{ display: 'flex', gap: 18, marginTop: 20 }}>
        <span style={chip(c1)}>gânduri negative</span>
        <span style={chip(c2)}>stres</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 22, ...enter(ok) }}>
        <IconCheck k={p(t, M.sprijin - 0.2, M.sprijin + 0.4)} size={48} />
        <span style={{ ...TXT, fontSize: 34 }}>un sprijin <span style={{ color: B.c.goldDark }}>real</span></span>
      </div>
    </Card>
  );
};

// ─── 08 · quote: „Mintea ta devine ceea ce gândești cel mai des.” (stays until the end card) ───
const QuoteCard: React.FC = () => {
  const t = useT();
  const s = SEG[17] + 0.05;
  const l2 = p(t, M.gandesti3 - 0.75, M.gandesti3 - 0.35), g = p(t, M.des - 0.1, M.des + 0.3);
  return (
    <Card s={s} e={99} top={1100} h={230} pad="30px 44px">
      <GoldBar />
      <div style={{ ...display(54, B.c.navy), marginTop: 18 }}>Mintea ta devine</div>
      <div style={{ ...display(54, B.c.navy), marginTop: 6, whiteSpace: 'nowrap', ...enter(l2) }}>
        ceea ce gândești <span style={{ color: colorMix(g, B.c.navy, B.c.goldDark) }}>cel mai des.</span></div>
    </Card>
  );
};

export const R7: React.FC<{ variant: 'full' | 'ad' }> = ({ variant }) => {
  useFonts();
  const t = useT();
  const frame = useCurrentFrame();
  const end = variant === 'ad' ? R7_AD_END : R7_VIDEO_END;
  const footage = <Footage src="r7.mp4" cams={CAMS} videoEnd={R7_VIDEO_END} />;
  const pillOut = 1 - p(t, SEG[17] - 0.3, SEG[17] - 0.02);                // the pill gives way to the quote card
  return (
    <AbsoluteFill style={{ background: B.c.navy }}>
      {variant === 'ad' && frame >= AD_LAST ? <Freeze frame={AD_LAST}>{footage}</Freeze> : footage}
      <Insert s={INS.s} e={INS.e}><SceneNetwork /></Insert>
      <TopCard hideAt={INS.s + 0.05} icon={<HookIcon />} phases={[
        { in: -0.4, out: M.iti - 0.1, lines: [['Felul', 'în', 'care'], ['gândești…']], gold: { 'gândești…': M.gandesti } },
        { in: M.iti - 0.06, out: 99, lines: [['…îți', 'poate'], ['remodela', 'creierul?']], gold: { remodela: M.remodela } },
      ]} />
      <PathsCard />
      {variant === 'full' && <DaysCard />}
      {variant === 'full' && <BalanceCard />}
      {variant === 'full' && <NeuroCard />}
      {variant === 'full' && <LetGoCard />}
      {variant === 'full' && pillOut > 0 && (
        <AbsoluteFill style={{ opacity: pillOut }}><ClinicPill s={M.te_asteptam - 0.1} s2={M.synaptica2} /></AbsoluteFill>
      )}
      {variant === 'full' && <QuoteCard />}
      <Subtitles phrases={PH} navy={[[INS.s + 0.2, INS.e]]} hideFrom={end} />
      <EndCard s={end} />
    </AbsoluteFill>
  );
};

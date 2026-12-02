// R5 · „Timp de utilizare și dopamina” (clips 0302 + 0303). Full organic cut (~89 s) and an ad recut (~23.3 s + end card) from
// organic segments 0 + 10–12 + 26: hook → conținut scurt vs atenție prelungită → „Vestea bună… prin neurofeedback.” → end card.
// The ad has its own media (public/r5ad.mp4 + r5ad_voice.wav, src/data/r5ad_*.json); its subtitles and marks are the organic ones remapped.
import React, { createContext, useContext } from 'react';
import { AbsoluteFill } from 'remotion';
import { B, H, W } from '../brand';
import {
  Card, ClinicPill, EndCard, Footage, GoldBar, IconCross, IconPhone, Insert, Subtitles, TopCard,
  colorMix, display, enter, label, lin, mix, p, useFonts, useT, type Cam, type Word,
} from '../lib';
import subs from '../data/r5_subs.json';
import camera from '../data/r5_camera.json';
import edl from '../data/r5_edl.json';
import adCamera from '../data/r5ad_camera.json';
import adEdl from '../data/r5ad_edl.json';

const M = (subs as { marks: Record<string, number> }).marks;
// Word groups kept on one subtitle line: the balanced two-line wrap would otherwise break inside them („consumi mai / mult”).
// Joined with a no-break space into one token that lights up on its first word.
const KEEP = ['genul acesta', 'mai mult conținut'];
const glue = (ph: Word[]): Word[] => {
  const out: Word[] = [];
  for (let i = 0; i < ph.length; i++) {
    const g = KEEP.map((k) => k.split(' ')).find((k) => k.every((x, j) => ph[i + j]?.t === x));
    if (!g) { out.push(ph[i]); continue; }
    const ws = ph.slice(i, i + g.length);
    out.push({ t: ws.map((w) => w.t).join(' '), s: ws[0].s, e: ws[ws.length - 1].e, a: ws.some((w) => w.a) });
    i += g.length - 1;
  }
  return out;
};
const PH = (subs as { phrases: Word[][] }).phrases.map(glue);
const CAMS = camera as Cam[];
export const R5_VIDEO_END = (edl as { total: number }).total;
const SEG = (edl as { segments: { out_in: number }[] }).segments.map((g) => g.out_in);
// segments: 0 hook (walk-in, then her phone on „Timp de utilizare”) · 1 „Mulți spun… prăjește creierul” · 2 „Însă… și de ce” ·
// 3 „Atunci când stai pe Instagram… reel nou văzut” · 4 „…sistemul de recompensă… dopamină” · 5 „Hormonul plăcerii” · 6 „În scurt timp… noutatea” ·
// 7 dependent · 8 „vrea… mai mult” · 9 „Și exact aici apare problema” · 10–12 conținut scurt → atenție prelungită · 13–16 feed („De exemplu…
// amestecate continuu”) · 17 „ce urmează după” · 18 „scroll din nou” · 19 „Încă un scroll…” · 20 „Iar la final…” · 21 „…nefăcând ceva productiv” ·
// 22 „viața reală… lentă” · 23 task · 24 conversație · 25 „ți-ai antrenat creierul…” · 26 „Vestea bună… neurofeedback” · 27 „Te așteptăm…”
const INS = { s: SEG[3] - 0.15, e: SEG[7] + 0.03 };
// During the walk-in her face fills the top band; it is clear once she turns to the phone, ~0.3 s after „configurări”.
const HOOK_IN = M.configurari + 0.3;
// In the 0303 framing her chin sits at y ≈ 1100–1130 once the camera punches in: chest cards start at 1150 and end above the subtitles (≈ 1415).
const CARD_TOP = 1150;

// ─── ad timeline: organic time → ad time, per block of organic segments that stay contiguous in the ad ───
type AdSeg = { out_in: number; full_in: number; full_index: number; src_in: number; src_out: number };
const AD_SEGS = (adEdl as { segments: AdSeg[] }).segments;
export const R5_AD_END = (adEdl as { total: number }).total;
const AD_BLOCKS = AD_SEGS.reduce<{ full_in: number; out_in: number; dur: number; last: number }[]>((bl, g) => {
  const dur = g.src_out - g.src_in, b = bl[bl.length - 1];
  if (b && g.full_index === b.last + 1 && Math.abs(g.full_in - (b.full_in + b.dur)) < 0.002) { b.dur += dur; b.last = g.full_index; }
  else bl.push({ full_in: g.full_in, out_in: g.out_in, dur, last: g.full_index });
  return bl;
}, []);
const blockOf = (s: number, e: number) => AD_BLOCKS.find((b) => s >= b.full_in - 0.3 && e <= b.full_in + b.dur + 0.15);
const toAd = (t: number, b: (typeof AD_BLOCKS)[number]) => b.out_in + Math.min(b.dur, Math.max(0, t - b.full_in));
const AD_PH: Word[][] = PH.flatMap((ph) => {                                   // whole phrases only: a phrase is in the ad if all of it is
  const b = blockOf(ph[0].s, ph[ph.length - 1].e);
  return b ? [ph.map((w) => ({ ...w, s: toAd(w.s, b), e: toAd(w.e, b) }))] : [];
});
const AD_M: Record<string, number> = Object.fromEntries(Object.entries(M).flatMap(([k, v]) => {
  const b = AD_BLOCKS.find((x) => v >= x.full_in - 0.3 && v < x.full_in + x.dur - 0.02);   // marks are word starts
  return b ? [[k, toAd(v, b)]] : [];
}));

// What differs between the organic cut and the ad: marks, phrases, and the few segment-based times the shared cards use.
type TL = { M: Record<string, number>; PH: Word[][]; next: number; attS: number; attE: number; stepsE: number; end: number };
const FULL: TL = { M, PH, next: SEG[1], attS: SEG[10] + 0.1, attE: SEG[13] - 0.05, stepsE: M.asteptam - 0.25, end: R5_VIDEO_END };
const AD: TL = {
  M: AD_M, PH: AD_PH, next: AD_SEGS[1].out_in, attS: AD_SEGS[1].out_in + 0.1, attE: AD_SEGS[4].out_in - 0.05,
  stepsE: R5_AD_END + 0.5,                                                     // stays solid until the end card covers it
  end: R5_AD_END,
};
const TLx = createContext<TL>(FULL);
const useTL = () => useContext(TLx);

const sans = (size: number, color: string, weight = 600): React.CSSProperties => ({ fontFamily: B.f.sans, fontWeight: weight, fontSize: size, color });
const dash = (k: number) => ({ pathLength: 1, strokeDasharray: '1', strokeDashoffset: 1 - k });
// „Reprezentare ilustrativă” on cream cards: 21 px at 0.75 (≈ 5:1 on cream). Card padding 40 + 46 keeps it at x ≤ 930 (Reels icons at 950+).
const illus: React.CSSProperties = { ...sans(21, B.c.charcoal, 400), opacity: 0.75, paddingRight: 46, whiteSpace: 'nowrap' };

// ─── 01 · hook. 0–1.5 s (walk-in, her face high in the frame): lower card „Hai să-ți arăt / un truc.” over her legs.
// From HOOK_IN (face clear, she is in the settings): top card „Configurări › / Timp de utilizare” → „Cât timp petreci / pe telefon?”
// on „cât”; icon gear (Configurări) → hourglass on „utilizare”. Segment 0 is the same in both cuts, so its marks are shared. ───
const GEAR = (() => {
  const d: string[] = [];
  for (let j = 0; j < 8; j++) {
    const a = (j / 8) * 2 * Math.PI;
    const P = (r: number, da: number) => `${(Math.cos(a + da) * r).toFixed(1)} ${(Math.sin(a + da) * r).toFixed(1)}`;
    d.push(`${j ? 'L' : 'M'}${P(33, -0.3)}`, `L${P(45, -0.16)}`, `L${P(45, 0.16)}`, `L${P(33, 0.3)}`);
  }
  return d.join(' ') + ' Z';
})();
const glassW = (y: number) => 3 + 17 * Math.pow(Math.min(1, Math.abs(y) / 46), 1.4);       // inner half-width of the hourglass at height y
const HookIcon: React.FC = () => {
  const t = useT();
  const { next } = useTL();
  const gear = p(t, HOOK_IN + 0.1, HOOK_IN + 0.8) * (1 - p(t, M.utilizare - 0.25, M.utilizare + 0.05));
  const glass = p(t, M.utilizare - 0.05, M.utilizare + 0.6);
  const d = lin(t, M.utilizare + 0.4, next);                                                    // sand run out
  const yt = mix(-40, -6, d), h = mix(0, 30, d);
  return (
    <>
      {gear > 0 && <g opacity={Math.min(1, gear * 1.4)} transform={`rotate(${(t - HOOK_IN) * 38}) scale(${mix(0.85, 1, gear)})`}>
        <path d={GEAR} fill="none" stroke={B.c.gold} strokeWidth="4" strokeLinejoin="round" {...dash(gear)} />
        <circle r="13" fill="none" stroke={B.c.cream} strokeWidth="4" {...dash(gear)} />
      </g>}
      {glass > 0 && <g>
        <path d="M-30 -52 H30 M-30 52 H30" fill="none" stroke={B.c.gold} strokeWidth="5" strokeLinecap="round" {...dash(glass)} />
        <path d="M-24 -52 C-24 -16 -5 -10 -5 0 C-5 10 -24 16 -24 52 M24 -52 C24 -16 5 -10 5 0 C5 10 24 16 24 52" fill="none"
          stroke={B.c.gold} strokeWidth="4" strokeLinecap="round" {...dash(glass)} />
        <g opacity={p(t, M.utilizare + 0.2, M.utilizare + 0.5)}>
          {d < 1 && <path d={`M${-glassW(yt)} ${yt} L${glassW(yt)} ${yt} L2 -4 L-2 -4 Z`} fill={B.c.cream} />}
          {d > 0 && d < 1 && <line x1="0" y1="-3" x2="0" y2={46 - h} stroke={B.c.cream} strokeWidth="2.5" />}
          <path d={`M-19 47 Q0 ${47 - 2 * h} 19 47 Z`} fill={B.c.cream} />
        </g>
      </g>}
    </>
  );
};
const LOW_TOP = 1180;                                                         // her face is at y ≈ 160–610 during the walk-in
const LowHookIcon: React.FC = () => {
  const t = useT();
  return <g transform={`scale(1.35) rotate(${mix(-8, 0, p(t, 0, 0.7))})`}><IconPhone k={p(t, 0, 0.7)} /></g>;
};
const LowHook: React.FC = () => (
  <AbsoluteFill style={{ transform: `translateY(${LOW_TOP - B.y.top}px)` }}>
    <TopCard hideAt={M.deschide} size={80} icon={<LowHookIcon />} phases={[
      { in: -0.2, out: 99, lines: [['Hai', 'să-ți', 'arăt'], ['un', 'truc.']], gold: { 'truc.': M.truc } },
    ]} />
  </AbsoluteFill>
);
const HookCard: React.FC = () => {
  const t = useT();
  const { next } = useTL();
  if (t < HOOK_IN - 0.02) return null;
  const k = p(t, HOOK_IN, HOOK_IN + 0.4);
  return (
    <AbsoluteFill style={{ opacity: k, transform: `translateY(${(1 - k) * -B.slide}px)` }}>
      <TopCard hideAt={next + 0.05} icon={<HookIcon />} phases={[
        { in: HOOK_IN + 0.05, out: M.cat - 0.12, lines: [['Configurări', '›'], ['Timp', 'de', 'utilizare']], gold: { '›': HOOK_IN + 0.3, utilizare: M.utilizare } },
        { in: M.cat - 0.06, out: 99, lines: [['Cât', 'timp', 'petreci'], ['pe', 'telefon?']], gold: { 'telefon?': M.telefon } },
      ]} />
    </AbsoluteFill>
  );
};

// ─── 02 · myth: ✕ „îți prăjește creierul” → „o să-ți explic de ce” ─────────────
const MythCard: React.FC = () => {
  const t = useT();
  const s = Math.max(SEG[1] + 0.02, M.multi - 0.06), e = INS.s + 0.1;       // card + label come in on „Mulți” (segment 1 starts just before)
  const r1 = p(t, M.prajeste - 0.43, M.prajeste - 0.03);                     // the ✕ row comes in with „îți prăjește creierul”
  const cross = p(t, M.prajeste - 0.3, M.prajeste + 0.3);                     // the whole ✕ (ring + both strokes) draws on „prăjește”
  const strike = p(t, M.nu_stau, M.nu_stau + 0.45);
  const r2 = p(t, M.o_sa - 0.15, M.o_sa + 0.25);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 18, height: 60 };
  return (
    <Card s={s} e={e} top={CARD_TOP} h={244} pad="28px 40px">
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Mulți spun că…</div>
      <div style={{ ...row, marginTop: 12, ...enter(r1) }}>
        <IconCross k={cross} size={50} />
        <span style={{ ...sans(34, B.c.navy), position: 'relative', opacity: mix(1, 0.45, strike) }}>
          „îți prăjește creierul”
          {strike > 0 && <span style={{ position: 'absolute', left: -4, top: '52%', height: 5, marginTop: -2.5, borderRadius: 3,
            width: `calc(${strike} * (100% + 8px))`, background: B.c.gold }} />}
        </span>
      </div>
      <div style={{ ...row, marginTop: 6, ...enter(r2, 'left') }}>
        <svg width={50} height={50} viewBox="0 0 50 50">
          <path d="M9 25 H39 M29 15 L39 25 L29 35" fill="none" stroke={B.c.goldDark} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"
            {...dash(p(t, M.o_sa - 0.05, M.o_sa + 0.45))} />
        </svg>
        <span style={sans(34, B.c.navy)}>o să-ți explic de ce</span>
      </div>
    </Card>
  );
};

// ─── 03 · full-screen: the reward loop — un reel nou → dopamină → încă un reel, faster and faster ───
const L = { x: 540, y: 1000, r: 270 };
const ACC = 0.5;                                                              // exponential speed-up of the loop (1/s)
const C0 = 120 / (Math.exp(ACC * (M.dopamina - M.reel1)) - 1);              // the runner reaches „dopamină” (120°) on the word
const phi = (t: number) => (t <= M.reel1 ? 0 : C0 * (Math.exp(ACC * (t - M.reel1)) - 1));   // degrees travelled from the top node
const passAt = (deg: number) => M.reel1 + Math.log(1 + deg / C0) / ACC;
const onLoop = (deg: number) => { const a = ((deg - 90) * Math.PI) / 180; return [L.x + Math.cos(a) * L.r, L.y + Math.sin(a) * L.r]; };
const lastPass = (t: number, at: number) => {                                 // time of the latest pass over the node at `at` degrees
  const n = Math.floor((phi(t) - at) / 360);
  return n < 0 ? -1 : passAt(at + n * 360);
};
const Node: React.FC<{ deg: number; k: number; children: React.ReactNode }> = ({ deg, k, children }) => {
  const [x, y] = onLoop(deg);
  return <g transform={`translate(${x} ${y}) scale(${mix(0.6, 1, k)})`} opacity={k}>{children}</g>;
};
const SceneLoop: React.FC = () => {
  const t = useT();
  const s = INS.s + 0.25;
  const draw = p(t, s, s + 0.9);
  const phone = p(t, M.instagram1 - 0.25, M.instagram1 + 0.35);
  const titleA = Math.min(p(t, M.fiecare - 0.25, M.fiecare + 0.15), 1 - p(t, M.sistemul - 0.4, M.sistemul - 0.15));
  const titleB = p(t, M.sistemul - 0.15, M.sistemul + 0.25), gold = p(t, M.recompensa - 0.05, M.recompensa + 0.3);
  const nTop = p(t, M.reel1 - 0.2, M.reel1 + 0.2), nDop = p(t, M.recompensa - 0.1, M.recompensa + 0.3), nNext = p(t, M.dopamina + 0.2, M.dopamina + 0.55);
  const lDop = p(t, M.dopamina - 0.15, M.dopamina + 0.2);
  const f = phi(t);
  const [rx, ry] = onLoop(f);
  // reels in the phone: a new one slides up each time the runner passes the top node
  const tp = lastPass(t, 0), n = t >= M.reel1 ? Math.floor(f / 360) + 1 : 0, slide = tp < 0 ? 1 : p(t, tp, tp + Math.min(0.35, 160 / (C0 * ACC * Math.exp(ACC * (t - M.reel1)))));   // ≤ ~45% of a lap
  // dopamine rings each time it passes „dopamină”
  const td = lastPass(t, 120), age = td < 0 ? 9 : t - td;
  const ring = age < 0.8 ? age / 0.8 : 1;
  const tile = (i: number, y: number) => (
    <g key={i} transform={`translate(0 ${y})`}>
      <rect x="-38" y="-66" width="76" height="132" rx="10" fill={i % 2 ? B.c.cream : B.c.gold} opacity={i % 2 ? 0.9 : 1} />
      <path d="M-9 -14 L15 0 L-9 14 Z" fill={B.c.navy} />
    </g>
  );
  return (
    <AbsoluteFill>
      {titleA > 0 && <div style={{ position: 'absolute', left: 0, width: W, top: 300, textAlign: 'center', ...display(84), ...enter(titleA) }}>
        Cu fiecare<br />reel nou…
      </div>}
      {titleB > 0 && <div style={{ position: 'absolute', left: 0, width: W, top: 300, textAlign: 'center', ...display(84), ...enter(titleB) }}>
        Sistemul de<br /><span style={{ color: colorMix(gold, B.c.cream, B.c.gold) }}>recompensă</span>
      </div>}
      <div style={{ position: 'absolute', left: 0, width: W, top: 520, textAlign: 'center', ...sans(22, B.c.cream, 400), opacity: 0.55 * p(t, M.fiecare - 0.25, M.fiecare + 0.15) }}>
        Reprezentare ilustrativă
      </div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="r5screen"><rect x="-44" y="-80" width="88" height="160" rx="8" /></clipPath></defs>
        <circle cx={L.x} cy={L.y} r={L.r} fill="none" stroke={B.c.gold} strokeOpacity={0.55} strokeWidth="5" transform={`rotate(-90 ${L.x} ${L.y})`} {...dash(draw)} />
        {[60, 180, 300].map((deg) => {                                         // arrowheads between the nodes, clockwise
          const [x, y] = onLoop(deg);
          return <path key={deg} d="M-13 -12 L5 0 L-13 12" fill="none" stroke={B.c.gold} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
            transform={`translate(${x} ${y}) rotate(${deg})`} opacity={p(t, s + 0.8, s + 1.1) * 0.8} />;
        })}
        {/* phone in the middle of the loop */}
        <g transform={`translate(${L.x} ${L.y}) scale(1.15)`} opacity={phone}>
          <rect x="-54" y="-96" width="108" height="192" rx="18" fill="none" stroke={B.c.cream} strokeWidth="4" {...dash(phone)} />
          <g clipPath="url(#r5screen)">
            {n > 0 && tile(n, mix(150, 0, slide))}
            {n > 1 && tile(n - 1, mix(0, -150, slide))}
          </g>
        </g>
        {/* nodes */}
        <Node deg={0} k={nTop}>
          <circle r="30" fill={B.c.navy} stroke={B.c.gold} strokeWidth="4" />
          <path d="M-8 -12 L13 0 L-8 12 Z" fill={B.c.cream} />
        </Node>
        <Node deg={120} k={nDop}>
          {ring < 1 && <circle r={30 + 64 * ring} fill="none" stroke={B.c.gold} strokeWidth="4" opacity={0.85 * (1 - ring)} />}
          <circle r="30" fill={B.c.gold} />
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1="0" y1="-11" x2="0" y2="-19" stroke={B.c.navy} strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45})`} />
          ))}
          <circle r="6" fill={B.c.navy} />
        </Node>
        <Node deg={240} k={nNext}>
          <circle r="30" fill={B.c.navy} stroke={B.c.gold} strokeWidth="4" />
          <path d="M-10 2 L0 -8 L10 2 M-10 12 L0 2 L10 12" fill="none" stroke={B.c.cream} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </Node>
        {/* the runner, with a short trail once it is fast */}
        {t >= M.reel1 && [3, 2, 1, 0].map((i) => {
          const [x, y] = i ? onLoop(phi(t - i * 0.035)) : [rx, ry];
          return <circle key={i} cx={x} cy={y} r={14 - i * 2.5} fill={B.c.gold} opacity={(i ? 0.22 * (4 - i) * lin(f, 200, 500) : 1) * nTop} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: 672, width: 320, top: 1196, textAlign: 'center', ...sans(42, B.c.gold), ...enter(lDop) }}>dopamină</div>
      <div style={{ position: 'absolute', left: 55, width: 320, top: 1200, textAlign: 'center', ...sans(36, B.c.cream), ...enter(nNext) }}>încă un reel</div>
    </AbsoluteFill>
  );
};

// ─── 04 · conținut scurt ↑ → atenție prelungită ↓ ─────────────────────────────
const AttentionCard: React.FC = () => {
  const t = useT();
  const { M, attS: s, attE: e } = useTL();
  const a = p(t, M.consumi - 0.3, M.consumi + 0.1);
  const nb = mix(2, 15, lin(t, M.consumi, M.atat - 0.15));
  const b = p(t, M.atat - 0.25, M.atat + 0.15);
  const shrink = p(t, M.greu1 - 0.1, M.concentrezi + 0.8);
  const hl = p(t, M.atentie - 0.1, M.atentie + 0.3);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', height: 62 };
  return (
    <Card s={s} e={e} top={CARD_TOP} h={250} pad="24px 40px">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 26 }}>
        <GoldBar />
        <span style={illus}>Reprezentare ilustrativă</span>
      </div>
      <div style={{ ...row, marginTop: 14, ...enter(a) }}>
        <span style={{ ...sans(30, B.c.navy), width: 320 }}>conținut scurt</span>
        <svg width={552} height={44} viewBox="0 0 552 44">
          {Array.from({ length: 15 }, (_, i) => (
            <rect key={i} x={i * 37 + 2} y={2} width={25} height={40} rx={6} fill={B.c.navy} opacity={Math.max(0, Math.min(1, nb - i))} />
          ))}
        </svg>
      </div>
      <div style={{ ...row, marginTop: 14, ...enter(b) }}>
        <span style={{ ...sans(30, colorMix(hl, B.c.navy, B.c.goldDark)), width: 320 }}>atenție prelungită</span>
        <svg width={552} height={44} viewBox="0 0 552 44">
          <rect x={2} y={12} width={548} height={20} rx={10} fill={B.c.line} />
          <rect x={2} y={12} width={mix(548, 86, shrink)} height={20} rx={10} fill={B.c.gold} />
        </svg>
      </div>
    </Card>
  );
};

// ─── 05 · the feed: „pe placul tău” and „neașteptat” mixed, scrolling faster (illustrative) ───
const FD = { s: SEG[13] + 0.12, e: SEG[20] - 0.05, h: 262, top: 84, winH: 152, tileH: 64, gap: 12, colW: 430 };
const PITCH = FD.tileH + FD.gap;
// Tiles fade out over 18 px at the window's top and bottom edges: cream gradients over the window, equivalent to a mask on the cream card
// (a CSS mask-image on the window dropped all tiles on random frames in renderMedia).
const EDGE = 18, CREAM0 = 'rgba(250,247,241,0)';
const speedAt = (t: number) => 70 * p(t, M.scroll1 - 0.2, M.scroll1 + 0.4) + 80 * p(t, M.urmeaza - 0.2, M.urmeaza + 0.4)
  + 160 * p(t, M.scroll2 - 0.2, M.scroll2 + 0.3) + 240 * p(t, M.scroll3 - 0.2, M.scroll3 + 0.3);
const offsetAt = (t: number) => { let o = 0; for (let x = FD.s; x < t; x += 1 / 60) o += speedAt(x) / 60; return o; };
const MIX_Y = offsetAt(M.dar - 0.3) + FD.winH;                                // tiles entering after „dar și…” can be „neașteptat”
const isOdd = (c: number, i: number) => (i * 7 + c * 3) % 5 === 1 || (i * 7 + c * 3) % 5 === 3;
const Heart: React.FC = () => (
  <svg width={34} height={34} viewBox="0 0 34 34"><path d="M17 29 C6 21 3 15 3 11 A7 7 0 0 1 17 8 A7 7 0 0 1 31 11 C31 15 28 21 17 29 Z"
    fill="none" stroke={B.c.goldDark} strokeWidth="3.5" strokeLinejoin="round" /></svg>
);
const FeedCard: React.FC = () => {
  const t = useT();
  if (t < FD.s || t > FD.e) return null;
  const off = offsetAt(t);
  const liked = p(t, M.placul - 0.25, M.placul + 0.2);
  const tiles: React.ReactNode[] = [];
  for (let c = 0; c < 2; c++) {
    const y0 = c * PITCH * 0.5;
    const i0 = Math.max(0, Math.floor((off - y0 - FD.tileH) / PITCH)), i1 = Math.ceil((off - y0 + FD.winH) / PITCH);
    for (let i = i0; i <= i1; i++) {
      const Y = y0 + i * PITCH, y = Y - off;
      if (y > FD.winH || y < -FD.tileH) continue;
      const odd = Y + FD.tileH > MIX_Y && isOdd(c, i);
      tiles.push(
        <div key={`${c}-${i}`} style={{ position: 'absolute', left: c * (FD.colW + FD.gap), top: y, width: FD.colW, height: FD.tileH, borderRadius: 16,
          background: odd ? B.c.navy : B.c.line, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', boxSizing: 'border-box' }}>
          {odd ? <>
            <span style={{ ...display(44, B.c.gold), width: 34, textAlign: 'center' }}>?</span>
            <span style={sans(27, B.c.cream)}>neașteptat</span>
          </> : <div style={{ position: 'relative', flex: 1, height: '100%' }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 16, opacity: 1 - liked }}>
              <svg width={34} height={34} viewBox="0 0 34 34"><path d="M10 6 L28 17 L10 28 Z" fill={B.c.navy} opacity={0.35} /></svg>
              <div><div style={{ width: 190, height: 10, borderRadius: 5, background: B.c.charcoal, opacity: 0.16 }} />
                <div style={{ width: 120, height: 10, borderRadius: 5, background: B.c.charcoal, opacity: 0.16, marginTop: 10 }} /></div>
            </div>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 16, opacity: liked }}>
              <Heart /><span style={sans(27, B.c.navy)}>pe placul tău</span>
            </div>
          </div>}
        </div>,
      );
    }
  }
  return (
    <Card s={FD.s} e={FD.e} top={CARD_TOP} h={FD.h} pad="28px 40px">
      <GoldBar />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 12 }}>
        <span style={{ ...label, color: B.c.sage }}>Când dai scroll</span>
        <span style={illus}>Reprezentare ilustrativă</span>
      </div>
      <div style={{ position: 'absolute', left: 40, right: 40, top: FD.top, height: FD.winH, overflow: 'hidden' }}>
        {tiles}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: EDGE, background: `linear-gradient(${B.c.cream}, ${CREAM0})` }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: EDGE, background: `linear-gradient(${CREAM0}, ${B.c.cream})` }} />
      </div>
    </Card>
  );
};

// ─── 06 · viața reală pare prea lentă: un task · o conversație, with a slow clock ───
const LifeCard: React.FC = () => {
  const t = useT();
  const s = SEG[22] + 0.12, e = M.si_asta + 0.5;
  const title = p(t, M.viata - 0.25, M.viata + 0.15), lenta = p(t, M.lenta - 0.1, M.lenta + 0.3);
  const rows = [
    { a: 'un task', b: 'greu de început', k: p(t, M.task - 0.2, M.task + 0.2), kb: p(t, M.greu2 - 0.15, M.greu2 + 0.25) },
    { a: 'o conversație', b: 'prea lungă', k: p(t, M.conversatie - 0.2, M.conversatie + 0.2), kb: p(t, M.prea2 - 0.15, M.prea2 + 0.25) },
  ];
  const clock = p(t, s + 0.1, s + 0.8), mins = (t - s) * 16, hrs = (t - s) * 1.3;
  return (
    <Card s={s} e={e} top={CARD_TOP} h={250} pad="26px 40px">
      <GoldBar />
      <div style={{ ...display(50, B.c.navy), marginTop: 16, ...enter(title) }}>
        Viața reală pare <span style={{ color: colorMix(lenta, B.c.navy, B.c.goldDark) }}>prea lentă</span>
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, height: 48, marginTop: i ? 4 : 16, ...enter(r.k) }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: B.c.gold }} />
          <span style={sans(32, B.c.navy)}>{r.a}</span>
          <span style={{ ...sans(30, B.c.charcoal, 400), ...enter(r.kb, 'left') }}>· {r.b}</span>
        </div>
      ))}
      <svg width={116} height={116} viewBox="-58 -58 116 116" style={{ position: 'absolute', right: 40, top: 30, opacity: clock }}>
        <circle r="50" fill="none" stroke={B.c.navy} strokeWidth="4" transform="rotate(-90)" {...dash(clock)} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="0" y1="-42" x2="0" y2={i % 3 ? -38 : -34} stroke={B.c.navy} strokeWidth="3" transform={`rotate(${i * 30})`} />
        ))}
        <line x1="0" y1="0" x2="0" y2="-26" stroke={B.c.goldDark} strokeWidth="5" strokeLinecap="round" transform={`rotate(${120 + hrs})`} />
        <line x1="0" y1="0" x2="0" y2="-38" stroke={B.c.navy} strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${mins})`} />
        <circle r="5" fill={B.c.goldDark} />
      </svg>
    </Card>
  );
};

// ─── 07 · vestea bună: antrenament prin neurofeedback, puțin câte puțin (rising steps) ───
const STEPS = 5, SW = 168, RISE = 15, BASE = 104;
const StepsCard: React.FC = () => {
  const t = useT();
  const { M, stepsE: e } = useTL();
  const s = M.vestea - 0.06;                                                 // card + label come in on „Vestea”, the title on „antrenezi”
  const title = p(t, M.antrenezi - 0.2, M.antrenezi + 0.2), nf = p(t, M.neurofeedback - 0.05, M.neurofeedback + 0.3);
  const t0 = M.atentia, dt = (M.prin + 0.1 - M.atentia) / STEPS;
  const ks = Array.from({ length: STEPS }, (_, j) => p(t, t0 + j * dt, t0 + (j + 1) * dt));
  const q = ks.reduce((a, b) => a + b, 0);
  const g = Math.max(0, Math.min(STEPS - 1, q - 0.6)), fr = g - Math.floor(g);
  const dotX = 16 + SW / 2 + g * SW, dotY = BASE - RISE * (1 + g) - 13 - Math.sin(fr * Math.PI) * 6;
  return (
    <Card s={s} e={e} top={CARD_TOP} h={262} pad="26px 40px">
      <GoldBar />
      <div style={{ ...label, color: B.c.sage, marginTop: 12 }}>Vestea bună</div>
      <div style={{ ...display(46, B.c.navy), marginTop: 8, ...enter(title) }}>
        Antrenament prin <span style={{ color: colorMix(nf, B.c.navy, B.c.goldDark) }}>neurofeedback</span>
      </div>
      <svg width={872} height={108} viewBox="0 0 872 108" style={{ marginTop: 4 }}>
        {ks.map((k, j) => {
          const x = 16 + j * SW, y = BASE - RISE * j;
          return <path key={j} d={`M${x} ${y} V${y - RISE} H${x + SW}`} fill="none" stroke={B.c.navy} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
            {...dash(k)} />;
        })}
        {q > 0.6 && <circle cx={dotX} cy={dotY} r="11" fill={B.c.gold} opacity={p(t, t0 + 0.5 * dt, t0 + 0.8 * dt)} />}
      </svg>
    </Card>
  );
};

export const R5: React.FC<{ variant: 'full' | 'ad' }> = ({ variant }) => {
  useFonts();
  const ad = variant === 'ad', tl = ad ? AD : FULL;
  // „Hai să-ți arăt un truc.” is written by the lower hook card (same words, same moment): no duplicate subtitle under it.
  const phrases = tl.PH.filter((ph) => ph[0].s >= M.deschide - 0.1);
  return (
    <TLx.Provider value={tl}>
      <AbsoluteFill style={{ background: B.c.navy }}>
        {ad ? <Footage src="r5ad.mp4" cams={adCamera as Cam[]} videoEnd={R5_AD_END} />
          : <Footage src="r5.mp4" cams={CAMS} videoEnd={R5_VIDEO_END} />}
        <LowHook />
        <HookCard />
        {!ad && <MythCard />}
        {!ad && <Insert s={INS.s} e={INS.e}><SceneLoop /></Insert>}
        <AttentionCard />
        {!ad && <FeedCard />}
        {!ad && <LifeCard />}
        <StepsCard />
        {!ad && <ClinicPill s={M.asteptam - 0.2} s2={M.synaptica} />}
        {/* ad: the last subtitle stays solid until the end-card wipe has covered it (it used to vanish one frame before the wipe reached it) */}
        <Subtitles phrases={phrases} navy={ad ? [] : [[INS.s + 0.2, INS.e]]} hideFrom={ad ? tl.end + 0.4 : tl.end} />
        <EndCard s={tl.end} />
      </AbsoluteFill>
    </TLx.Provider>
  );
};

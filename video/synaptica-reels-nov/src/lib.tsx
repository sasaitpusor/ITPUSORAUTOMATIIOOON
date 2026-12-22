// Shared building blocks for the Synaptica reels. All times are OUTPUT SECONDS.
import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill, Easing, Freeze, Img, OffthreadVideo, continueRender, delayRender, interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-ext-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-ext-600.css';
import { B, FPS, H, W } from './brand';

// ─── time + easing ───────────────────────────────────────────────────────────
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
/** Current time in output seconds (+2 ms: cut times are rounded, cuts sit on frame boundaries). */
export const useT = () => useCurrentFrame() / FPS + 0.0021;
const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const p = (t: number, a: number, b: number, e = ease) => interpolate(t, [a, b], [0, 1], { ...CL, easing: e });
export const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], CL);
/** Visibility window: fades in after `s`, out before `e`. */
export const win = (t: number, s: number, e: number, i = 0.4, o = 0.3) => Math.min(p(t, s, s + i), 1 - p(t, e - o, e));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const colorMix = (k: number, a: string, b: string) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [A, C] = [h(a), h(b)];
  return `rgb(${A.map((v, i) => Math.round(v + (C[i] - v) * k)).join(',')})`;
};
/** Enter/exit style: fade + short slide (≤ 24 px, per the motion rules). */
export const enter = (k: number, from: 'up' | 'down' | 'left' = 'up'): React.CSSProperties => ({
  opacity: k,
  transform: from === 'left' ? `translateX(${(1 - k) * -B.slide}px)` : `translateY(${(1 - k) * (from === 'up' ? B.slide : -B.slide)}px)`,
});

// ─── font gate (Romanian diacritics must be loaded before any frame renders) ──
export const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const test = 'ĂÂÎȘȚ ăâîșț „”';
    Promise.all([
      document.fonts.load(`400 64px 'Fraunces Variable'`, test),
      document.fonts.load(`400 24px 'Inter'`, test),
      document.fonts.load(`600 46px 'Inter'`, test),
    ]).then(() => document.fonts.ready).then(() => continueRender(handle));
  }, [handle]);
};

// ─── footage + virtual camera ────────────────────────────────────────────────
export type Cam = { s: number; e: number; f: number; t: number; ax: number; ay: number };
export const Footage: React.FC<{ src: string; cams: Cam[]; videoEnd: number }> = ({ src, cams, videoEnd }) => {
  const t = useT();
  const frame = useCurrentFrame();
  const last = Math.round(videoEnd * FPS) - 1;
  const c = cams.find((k) => t >= k.s - 0.0021 && t < k.e - 0.0021) ?? cams[cams.length - 1];
  const k = interpolate(t, [c.s, c.e], [0, 1], { ...CL, easing: Easing.inOut(Easing.sin) });
  const video = <OffthreadVideo src={staticFile(src)} muted />;
  return (
    <AbsoluteFill style={{ transform: `scale(${c.f + (c.t - c.f) * k})`, transformOrigin: `${c.ax}px ${c.ay}px` }}>
      {frame > last ? <Freeze frame={last}>{video}</Freeze> : video}
    </AbsoluteFill>
  );
};

// ─── type + small parts ──────────────────────────────────────────────────────
export const label: React.CSSProperties = {
  fontFamily: B.f.sans, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', textTransform: 'uppercase',
};
export const display = (size: number, color: string = B.c.cream): React.CSSProperties => ({
  fontFamily: B.f.serif, fontVariationSettings: B.f.display, fontWeight: 400, fontSize: size, lineHeight: 1.08,
  color, letterSpacing: '-0.01em',
});
export const GoldBar: React.FC<{ k?: number; style?: React.CSSProperties }> = ({ k = 1, style }) => (
  <div style={{ width: 32 * k, height: 4, background: B.c.gold, borderRadius: 2, ...style }} />
);
/** One text line in a masked slot: `shift` 0 = in place, +100 = below (hidden), −100 = above (hidden). */
export const Slot: React.FC<{ y: number; h: number; shift: number; children: React.ReactNode }> = ({ y, h, shift, children }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y - 10, height: h + 26, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 0, top: 10, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateY(${shift}%)` }}>
      {children}
    </div>
  </div>
);
/** Word rising out of its slot at time `at`. */
export const Rise: React.FC<{ t: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, at, children, style }) => {
  const k = p(t, at, at + 0.3);
  return <span style={{ display: 'inline-block', transform: `translateY(${(1 - k) * 110}%)`, marginRight: '0.24em', ...style }}>{children}</span>;
};

/** Cream card in the chest zone (below the face). */
export const Card: React.FC<{ s: number; e: number; top?: number; h?: number; pad?: string; children: React.ReactNode }> = ({ s, e, top = B.y.chest, h, pad = '30px 40px', children }) => {
  const t = useT();
  if (t < s || t > e) return null;
  const i = p(t, s, s + 0.4), o = p(t, e - 0.3, e);
  return (
    <div style={{ position: 'absolute', left: B.x.left, top, width: B.x.right - B.x.left, height: h, boxSizing: 'border-box',
      background: B.c.cream, borderRadius: B.r.card, padding: pad, overflow: 'hidden',
      opacity: Math.min(i, 1 - o), transform: `translateY(${(1 - i) * B.slide + o * 12}px)` }}>
      {children}
    </div>
  );
};

/** Full-screen scene that rises in from below and continues up and out. */
export const Insert: React.FC<{ s: number; e: number; bg?: string; children: React.ReactNode }> = ({ s, e, bg = B.c.navy, children }) => {
  const t = useT();
  if (t < s || t > e + 0.35) return null;
  const y = (1 - p(t, s, s + 0.32)) * H - p(t, e, e + 0.32) * H;
  return <AbsoluteFill style={{ background: bg, overflow: 'hidden', transform: `translateY(${y}px)` }}>{children}</AbsoluteFill>;
};

// ─── line icons (stroke draws in with k: 0→1) ────────────────────────────────
const stroke = (k: number, color: string, w = 3) => ({
  fill: 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  pathLength: 1, strokeDasharray: '1', strokeDashoffset: 1 - k,
});
export const IconCheck: React.FC<{ k: number; size?: number; color?: string }> = ({ k, size = 64, color = B.c.goldDark }) => (
  <svg width={size} height={size} viewBox="0 0 72 72">
    <circle cx="36" cy="36" r="29" {...stroke(Math.min(1, k * 1.5), color, 4.5)} transform="rotate(-90 36 36)" />
    <path d="M23 37 L32 46 L50 27" {...stroke(Math.max(0, k * 2.5 - 1.5), color, 5)} />
  </svg>
);
export const IconCross: React.FC<{ k: number; size?: number; color?: string }> = ({ k, size = 64, color = B.c.charcoal }) => (
  <svg width={size} height={size} viewBox="0 0 72 72">
    <circle cx="36" cy="36" r="29" {...stroke(Math.min(1, k * 1.5), color, 4)} transform="rotate(-90 36 36)" />
    <path d="M26 26 L46 46 M46 26 L26 46" {...stroke(Math.max(0, k * 2.5 - 1.5), color, 4.5)} />
  </svg>
);
export const IconPhone: React.FC<{ k: number; color?: string }> = ({ k, color = B.c.gold }) => (
  <g>
    <rect x="-22" y="-40" width="44" height="80" rx="9" {...stroke(k, color, 4)} />
    <path d="M-7 -31 H7" {...stroke(k, color, 4)} />
    <circle cx="0" cy="31" r="3.5" fill={color} opacity={k} />
  </g>
);
export const IconGlasses: React.FC<{ k: number; color?: string }> = ({ k, color = B.c.gold }) => (
  <g>
    <rect x="-56" y="-16" width="44" height="34" rx="14" {...stroke(k, color, 4)} />
    <rect x="12" y="-16" width="44" height="34" rx="14" {...stroke(k, color, 4)} />
    <path d="M-12 -4 Q0 -12 12 -4 M-56 -6 L-66 -14 M56 -6 L66 -14" {...stroke(k, color, 4)} />
  </g>
);
export const IconMagnifier: React.FC<{ k: number; color?: string }> = ({ k, color = B.c.cream }) => (
  <g>
    <circle cx="0" cy="0" r="17" {...stroke(Math.min(1, k * 1.4), color, 4)} />
    <path d="M12 12 L26 26" {...stroke(Math.max(0, k * 2.5 - 1.5), color, 5)} />
  </g>
);
export const IconBattery: React.FC<{ k: number; level: number; color?: string }> = ({ k, level, color = B.c.cream }) => (
  <g>
    <rect x="-44" y="-22" width="80" height="44" rx="8" {...stroke(k, color, 4)} />
    <path d="M42 -8 V8" {...stroke(k, color, 5)} />
    <rect x="-37" y="-15" width={Math.max(0, 66 * level)} height="30" rx="4" fill={B.c.gold} opacity={k} />
  </g>
);
/** Small notification-style icons (cream strokes), drawn around (0,0) within ±22 px. */
export const MiniIcon: React.FC<{ kind: number; color?: string }> = ({ kind, color = B.c.cream }) => {
  const s = stroke(1, color, 3.2);
  switch (kind % 6) {
    case 0: return <path d="M-20 -14 H20 V10 H-4 L-14 20 V10 H-20 Z" {...s} />;                                   // chat bubble
    case 1: return <g><rect x="-21" y="-14" width="42" height="28" rx="4" {...s} /><path d="M-21 -12 L0 4 L21 -12" {...s} /></g>; // e-mail
    case 2: return <g><path d="M-16 10 V-2 A16 16 0 0 1 16 -2 V10 L20 14 H-20 Z" {...s} /><path d="M-5 18 A5 5 0 0 0 5 18" {...s} /></g>; // bell
    case 3: return <g><rect x="-19" y="-15" width="38" height="34" rx="4" {...s} /><path d="M-19 -4 H19 M-9 -21 V-11 M9 -21 V-11" {...s} /></g>; // calendar
    case 4: return <g><rect x="-13" y="-21" width="26" height="42" rx="5" {...s} /><path d="M-4 -15 H4" {...s} /></g>; // phone
    default: return <g><circle cx="0" cy="0" r="20" {...s} /><path d="M-6 -10 L11 0 L-6 10 Z" {...s} /></g>;   // video
  }
};

// ─── subtitles: Inter Semibold, white on semi-transparent navy, word-synced ────
export type Word = { t: string; s: number; e: number; a: boolean };
/** `bg` / `dim` default to the reel look; the animated series passes a denser band (0.85) and lighter dimming (0.6). */
export const Subtitles: React.FC<{ phrases: Word[][]; navy?: Array<[number, number]>; hideFrom?: number; bg?: string; dim?: number }> = ({ phrases, navy = [], hideFrom = 1e9, bg = B.c.subBg, dim = 0.45 }) => {
  const t = useT();
  if (t >= hideFrom) return null;
  const i = phrases.findIndex((ph, j) => {
    const next = phrases[j + 1];
    const end = next ? Math.min(next[0].s, ph[ph.length - 1].e + 0.9) : ph[ph.length - 1].e + 0.6;
    return t >= ph[0].s - 0.05 && t < end;
  });
  if (i < 0) return null;
  const ph = phrases[i];
  const onNavy = navy.some(([a, b]) => t >= a && t < b);
  const o = p(t, ph[0].s - 0.08, ph[0].s + 0.04);
  return (
    <div style={{ position: 'absolute', left: B.x.left + 8, width: B.x.safeRight - B.x.left - 8, bottom: H - B.y.subBottom, textAlign: 'center',
      opacity: o, textWrap: 'balance' } as React.CSSProperties}>
      <span style={{ fontFamily: B.f.sans, fontWeight: 600, fontSize: 46, lineHeight: 1.42, color: B.c.white,
        background: onNavy ? 'transparent' : bg, padding: '6px 16px', borderRadius: B.r.sub,
        boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' } as React.CSSProperties}>
        {ph.map((w, j) => (
          <React.Fragment key={j}>
            {(() => {
              // a gold keyword keeps its trailing punctuation white („Mărgeaua,” → gold word, white comma)
              const m = w.a ? /^(.*?)([.,:;…?]+)$/.exec(w.t) : null;
              return (
                <span style={{ whiteSpace: 'nowrap', color: w.a ? B.c.gold : B.c.white, opacity: t >= w.s - 0.04 ? 1 : dim }}>
                  {m ? <>{m[1]}<span style={{ color: B.c.white }}>{m[2]}</span></> : w.t}
                </span>
              );
            })()}
            {j < ph.length - 1 ? ' ' : ''}
          </React.Fragment>
        ))}
      </span>
    </div>
  );
};

// ─── end card: full-screen cream, gold logo, single terracotta CTA, golden rule ─
export const EndCard: React.FC<{ s: number }> = ({ s }) => {
  const t = useT();
  if (t < s) return null;
  const wipe = p(t, s, s + 0.36);
  const logo = p(t, s + 0.25, s + 0.75), tag = p(t, s + 0.45, s + 0.95), btn = p(t, s + 0.65, s + 1.15), rule = p(t, s + 0.9, s + 1.4);
  const chev = p(t, s + 1.3, s + 1.6), bob = Math.sin((t - s) * 4.3) * 4;
  return (
    <AbsoluteFill style={{ background: B.c.cream, transform: `translateY(${(1 - wipe) * H}px)` }}>
      <Img src={staticFile('logo_full.png')} style={{ position: 'absolute', left: (W - 560) / 2, top: 560, width: 560, height: 'auto', ...enter(logo) }} />
      <div style={{ ...label, position: 'absolute', left: 0, width: W, top: 880, textAlign: 'center', color: B.c.sage, ...enter(tag) }}>
        Neurofeedback &amp; brainmapping · Cluj-Napoca
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 980, display: 'flex', justifyContent: 'center', ...enter(btn) }}>
        <div style={{ padding: '26px 52px', borderRadius: 999, background: B.c.terracotta, fontFamily: B.f.sans, fontWeight: 600,
          fontSize: 40, color: B.c.cream, whiteSpace: 'nowrap' }}>Programează-ți scanarea creierului</div>
      </div>
      <svg width="48" height="32" viewBox="0 0 44 30" style={{ position: 'absolute', left: (W - 48) / 2, top: 1130, opacity: chev, transform: `translateY(${bob}px)` }}>
        <path d="M6 8 L22 22 L38 8" fill="none" stroke={B.c.goldDark} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: 120, width: W - 240, top: 1330, textAlign: 'center', fontFamily: B.f.sans, fontSize: 24,
        lineHeight: 1.45, color: B.c.charcoal, opacity: 0.72 * rule, textWrap: 'balance' } as React.CSSProperties}>
        Neurofeedback-ul este antrenament cerebral non-invaziv și nu înlocuiește consultul, diagnosticul sau tratamentul medical.
      </div>
    </AbsoluteFill>
  );
};

// ─── generic top-band hook card: phases of two lines rolling through masked slots, plus an icon zone ───
export type HookPhase = { in: number; out: number; lines: string[][]; gold?: Record<string, number>; strike?: Record<string, number> };
export const TopCard: React.FC<{ phases: HookPhase[]; hideAt: number; icon?: React.ReactNode; size?: number }> = ({ phases, hideAt, icon, size = 70 }) => {
  const t = useT();
  if (t > hideAt + 0.3) return null;
  const vis = 1 - p(t, hideAt - 0.2, hideAt + 0.1);
  const lh = Math.round(size * 1.12), h = 2 * lh + 40, iconW = icon ? 196 : 0;
  return (
    <div style={{ position: 'absolute', left: B.x.left, top: B.y.top, width: B.x.right - B.x.left, height: h, background: B.c.navy,
      borderRadius: B.r.card, overflow: 'hidden', opacity: vis }}>
      <div style={{ position: 'absolute', left: 36, top: 20, right: iconW + 20, height: h - 40, ...display(size) }}>
        {phases.map((ph, pi) => ph.lines.map((ln, li) => {
          const a = ph.in + li * 0.08, b = ph.out + li * 0.06;
          const shift = (1 - p(t, a, a + 0.34)) * 110 - p(t, b, b + 0.3) * 110;
          if (shift >= 110 || shift <= -110) return null;
          return (
            <Slot key={`${pi}-${li}`} y={li * lh} h={lh} shift={shift}>
              {ln.map((w, wi) => {
                const g = ph.gold?.[w] !== undefined ? p(t, ph.gold[w] - 0.05, ph.gold[w] + 0.25) : 0;
                const st = ph.strike?.[w] !== undefined ? p(t, ph.strike[w], ph.strike[w] + 0.4) : 0;
                return (
                  <Rise key={wi} t={t} at={a + wi * 0.05} style={{ color: colorMix(g, B.c.cream, B.c.gold), position: 'relative', opacity: mix(1, 0.45, st) }}>
                    {w}
                    {st > 0 && <span style={{ position: 'absolute', left: -4, top: '55%', height: 6, marginTop: -3, borderRadius: 3,
                      width: `calc(${st} * (100% + 8px))`, background: B.c.gold }} />}
                  </Rise>
                );
              })}
            </Slot>
          );
        }))}
      </div>
      {icon && <svg width={176} height={176} viewBox="-88 -88 176 176" style={{ position: 'absolute', right: 18, top: (h - 176) / 2 }}>{icon}</svg>}
    </div>
  );
};

/** Navy pill „Synaptica Cluj · Neurofeedback”, centred in the chest zone; the second half grows in at `s2`. */
export const ClinicPill: React.FC<{ s: number; s2: number; top?: number }> = ({ s, s2, top = 1150 }) => {
  const t = useT();
  if (t < s) return null;
  const k = p(t, s, s + 0.45), k2 = p(t, s2, s2 + 0.45);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top, display: 'flex', justifyContent: 'center', ...enter(k) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, height: 84, padding: '0 34px 0 20px', borderRadius: 999, background: B.c.navy }}>
        <Img src={staticFile('logo_symbol.png')} style={{ height: 52, width: 'auto' }} />
        <span style={{ ...label, fontSize: 26, color: B.c.cream }}>Synaptica Cluj</span>
        <span style={{ ...label, fontSize: 26, color: B.c.gold, display: 'inline-block', whiteSpace: 'nowrap', overflow: 'hidden',
          maxWidth: 330 * k2, opacity: k2, marginLeft: -18 * (1 - k2) }}>· Neurofeedback</span>
      </div>
    </div>
  );
};

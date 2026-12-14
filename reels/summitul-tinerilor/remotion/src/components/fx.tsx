// Ajutoare comune pentru reel-urile cu b-roll animat (de la R12).
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {T} from '../tokens';

const C = T.color;
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// 0 → 1 între cadrele a și a + d
export const ease = (f: number, a: number, d: number, e = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, a + d], [0, 1], {...clamp, easing: e});

export const pill = (bg: string, fg: string, size = 34): React.CSSProperties => ({
  background: bg, color: fg, borderRadius: 999, padding: '2px 20px', fontFamily: T.font.body, fontWeight: 800, fontSize: size,
  whiteSpace: 'nowrap', display: 'inline-block',
});

export const plate = (size: number, bg: string = C.yellow, fg: string = C.violet): React.CSSProperties => ({
  transform: 'rotate(-2deg)', background: bg, color: fg, borderRadius: 4, padding: '4px 28px', fontFamily: T.font.display,
  fontWeight: 900, fontStyle: 'italic', fontSize: size, textTransform: 'uppercase', whiteSpace: 'nowrap',
});

// Element centrat pe (x, y); „max-content” ca să nu se rupă lângă marginea din dreapta.
export const Centered: React.FC<{x: number; y: number; children: React.ReactNode; opacity?: number; scale?: number; rot?: number}> =
  ({x, y, children, opacity = 1, scale = 1, rot = 0}) => (
    <div style={{position: 'absolute', left: x, top: y, width: 'max-content', opacity,
      transform: `translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`}}>{children}</div>
  );

// Raze și sclipire pe primul cadru (impactul de pe hook)
export const ImpactBurst: React.FC<{f: number; cx?: number; cy?: number}> = ({f, cx = 380, cy = 1100}) => {
  if (f >= 14) return null;
  const pr = ease(f, 0, 12);
  const sweep = interpolate(f, [2, 16], [-500, 1500], clamp);
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - pr}}>
        {Array.from({length: 16}, (_, i) => {
          const a = (i / 16) * Math.PI * 2 + 0.2;
          const r1 = 230 + 210 * pr;
          const r2 = 290 + 190 * pr;
          return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2}
            stroke={[C.yellow, C.white, C.pink][i % 3]} strokeWidth={10} strokeLinecap="round" />;
        })}
      </svg>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: sweep, width: 220, transform: 'skewX(-18deg)',
        background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0) 100%)'}} />
    </div>
  );
};

// Linie desenată progresiv (k: 0 → 1)
export const Draw: React.FC<{d: string; k: number; stroke: string; w?: number; fill?: string; dash?: string}> = ({d, k, stroke, w = 8, fill = 'none'}) => (
  <path d={d} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} stroke={stroke} strokeWidth={w} fill={fill}
    strokeLinecap="round" strokeLinejoin="round" />
);

// Ochi (punct de vedere)
export const Eye: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 0 Q0 -30 34 0 Q0 30 -34 0 Z" fill={color} />
    <circle r={12} fill={C.violet} />
    <circle cx={4} cy={-4} r={4} fill={C.white} />
  </g>
);

// Om văzut de sus (cap + umeri)
export const TopPerson: React.FC<{x: number; y: number; color: string; s?: number}> = ({x, y, color, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={30} ry={18} fill={color} opacity={0.75} />
    <circle cx={0} cy={0} r={15} fill={color} />
  </g>
);

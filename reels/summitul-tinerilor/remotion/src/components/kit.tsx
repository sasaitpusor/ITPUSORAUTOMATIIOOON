import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {T} from '../tokens';
import {pop} from '../util';

// Etichetă-sticker rotită, cu intrare „pop”.
export const Sticker: React.FC<{
  text: string; bg: string; fg: string; x: number; y: number; rot?: number; size?: number;
  frame: number; start: number; end?: number; font?: 'display' | 'body' | 'fun'; italic?: boolean;
}> = ({text, bg, fg, x, y, rot = 0, size = 72, frame, start, end, font = 'display', italic = true}) => {
  const a = pop(frame, start, end);
  if (a.opacity <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${a.scale})`,
      transformOrigin: '50% 50%', opacity: a.opacity, background: bg, color: fg, borderRadius: T.plate.radius,
      padding: `${T.plate.padY}px ${T.plate.padX}px`, whiteSpace: 'nowrap', lineHeight: 1.05,
      fontFamily: font === 'display' ? T.font.display : font === 'fun' ? T.font.fun : T.font.body,
      fontWeight: font === 'body' ? 800 : 900, fontStyle: italic && font === 'display' ? 'italic' : 'normal',
      fontSize: size, textTransform: font === 'display' ? 'uppercase' : 'none',
      boxShadow: '0 10px 30px rgba(17,17,17,0.25)'}}>
      {text}
    </div>
  );
};

// Marcaj obligatoriu pentru scheme care nu sunt date reale.
export const Illustrative: React.FC<{x: number; y: number; opacity?: number}> = ({x, y, opacity = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity, fontFamily: T.font.body, fontWeight: 600, fontSize: 26,
    color: T.color.white, background: 'rgba(17,17,17,0.55)', padding: '2px 10px', borderRadius: 4, letterSpacing: 1, whiteSpace: 'nowrap'}}>
    schemă ilustrativă
  </div>
);

export const Panel: React.FC<{x: number; y: number; w: number; h: number; opacity: number; scale: number; children: React.ReactNode; bg?: string}> =
  ({x, y, w, h, opacity, scale, children, bg = 'rgba(17,10,30,0.72)'}) => (
    // panourile mari nu depășesc scala 1 (fără „overshoot”), ca să nu iasă din banda sigură în timpul intrării
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity, transform: `scale(${Math.min(scale, 1)})`,
      transformOrigin: '50% 50%', background: bg, borderRadius: 24, overflow: 'hidden',
      boxShadow: '0 16px 40px rgba(0,0,0,0.3)'}}>
      {children}
    </div>
  );

export const Person: React.FC<{cx: number; cy: number; color: string; s?: number}> = ({cx, cy, color, s = 1}) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <circle cx={0} cy={-58} r={30} fill={color} />
    <path d="M -50 40 C -50 -10, -28 -22, 0 -22 C 28 -22, 50 -10, 50 40 Z" fill={color} />
  </g>
);

export const Laptop: React.FC<{cx: number; cy: number; s?: number}> = ({cx, cy, s = 1}) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <rect x={-70} y={-70} width={140} height={92} rx={8} fill={T.color.white} />
    <rect x={-60} y={-60} width={120} height={72} rx={4} fill={T.color.indigo} />
    <path d="M -92 26 L 92 26 L 80 40 L -80 40 Z" fill={T.color.white} />
  </g>
);

export const CheckMark: React.FC<{ok: boolean; size?: number}> = ({ok, size = 44}) => (
  <svg width={size} height={size} viewBox="0 0 44 44">
    <circle cx={22} cy={22} r={21} fill={ok ? T.color.cyan : T.color.pink} />
    {ok
      ? <path d="M12 23 L19 30 L33 15" stroke={T.color.violet} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M14 14 L30 30 M30 14 L14 30" stroke={T.color.white} strokeWidth={5} strokeLinecap="round" />}
  </svg>
);

export const usePop = pop;

export const HEART = 'M0 14 C -26 -4, -18 -30, 0 -15 C 18 -30, 26 -4, 0 14 Z';

// B-roll animat pe tot ecranul: intră cu o deschidere circulară și iese la fel; subtitrările rămân deasupra.
export const BRoll: React.FC<{f: number; a: number; b: number; children: React.ReactNode}> = ({f, a, b, children}) => {
  if (f < a || f >= b) return null;
  const r = Math.min(interpolate(f, [a, a + 8], [0, 1500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), interpolate(f, [b - 6, b], [1500, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)}));
  const drift = (f - a) * 0.6;
  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 800px)`}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #4A4CF0 0%, #8016E2 50%, #2B0A57 100%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 0.14}}>
        {Array.from({length: 13 * 22}, (_, i) => {
          const x = (i % 13) * 90 + 20;
          const y = ((Math.floor(i / 13) * 90 + drift) % 1980) - 30;
          return <circle key={i} cx={x} cy={y} r={4} fill={T.color.white} />;
        })}
      </svg>
      {children}
    </AbsoluteFill>
  );
};


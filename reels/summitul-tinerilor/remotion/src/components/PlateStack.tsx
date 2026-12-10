import React from 'react';
import {T} from '../tokens';
import type {PlateLine} from '../types';
import {pop, textWidth} from '../util';

const family = (f?: PlateLine['font']) => (f === 'body' ? T.font.body : f === 'fun' ? T.font.fun : T.font.display);
const weight = (f?: PlateLine['font']) => (f === 'body' ? 800 : 900);

// „*cuvânt*” = italic, ca la ei („MEET *THE*”)
const parts = (text: string) => text.split(/(\*[^*]+\*)/).filter(Boolean).map((p) =>
  p.startsWith('*') ? {t: p.slice(1, -1), it: true} : {t: p, it: false});

export const fitSize = (line: PlateLine, maxWidth: number) => {
  const size = line.size ?? T.hook.size;
  const ff = family(line.font);
  const w = parts(line.text).reduce((acc, p) =>
    acc + textWidth(p.t, `${p.it ? 'italic ' : ''}${weight(line.font)} ${size}px ${ff}`), 0);
  const avail = maxWidth - 2 * T.plate.padX;
  return w > avail ? Math.floor((size * avail) / w) : size;
};

export const PlateStack: React.FC<{
  lines: PlateLine[]; frame: number; start: number; end?: number; instant?: boolean;
  maxWidth: number; align?: 'left' | 'center'; rotate?: number; stagger?: number;
}> = ({lines, frame, start, end = Infinity, instant, maxWidth, align = 'left', rotate = T.hook.rotate, stagger = 3}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: align === 'left' ? 'flex-start' : 'center',
    gap: T.hook.gap, transform: `rotate(${rotate}deg)`, transformOrigin: align === 'left' ? '0 50%' : '50% 50%'}}>
    {lines.map((l, i) => {
      const s = start + i * stagger;
      const a = instant && frame < end - T.motion.exit ? {scale: 1, opacity: 1} : pop(frame, s, end);
      const size = fitSize(l, maxWidth);
      return (
        <div key={i} style={{
          transform: `translateX(${l.shift ?? 0}px) scale(${a.scale})`, opacity: a.opacity,
          transformOrigin: align === 'left' ? '0 50%' : '50% 50%',
          background: l.bg, color: l.fg, padding: `${T.plate.padY}px ${T.plate.padX}px`, borderRadius: T.plate.radius,
          fontFamily: family(l.font), fontWeight: weight(l.font), fontSize: size, lineHeight: 1.04,
          textTransform: l.font === 'fun' || l.font === 'body' ? 'none' : 'uppercase', whiteSpace: 'nowrap',
          letterSpacing: l.font ? 0 : -0.5,
        }}>
          {parts(l.text).map((p, k) => <span key={k} style={{fontStyle: p.it ? 'italic' : 'normal'}}>{p.t}</span>)}
        </div>
      );
    })}
  </div>
);

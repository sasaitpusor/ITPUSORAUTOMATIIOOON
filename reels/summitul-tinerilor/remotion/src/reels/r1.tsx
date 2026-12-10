import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {CheckMark, Illustrative, Laptop, Panel, Person, Sticker} from '../components/kit';
import {T} from '../tokens';
import type {OverlayProps} from '../types';
import {fr, pop} from '../util';

const C = T.color;
const B = T.band;

// Reel 1 — „Una dintre cele mai mari tragedii ale generației voastre”
export const R1: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();
  const out = fr(cue('sOut'));
  const stickers = [
    {k: 's1', text: 'căldura', bg: C.yellow, fg: C.pink, x: 72, y: 948, rot: -6},
    {k: 's2', text: 'răceala', bg: C.cyan, fg: C.violet, x: 440, y: 932, rot: 4},
    {k: 's3', text: 'supărarea', bg: C.pink, fg: C.white, x: 104, y: 1072, rot: 3},
    {k: 's4', text: 'nervii', bg: C.white, fg: C.violet, x: 520, y: 1064, rot: -5},
    {k: 's5', text: 'dracii', bg: C.violet, fg: C.yellow, x: 296, y: 1184, rot: -2},
  ];

  // Schema „contact autentic”: doi oameni legați de o linie; laptopul intră între ei și rupe linia.
  const dIn = fr(cue('diaIn'));
  const dOut = fr(cue('diaOut'));
  const lap = fr(cue('laptop'));
  const d = pop(f, dIn, dOut);
  const lapY = interpolate(f, [lap, lap + 8], [-120, 150], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lapO = interpolate(f, [lap, lap + 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const broken = f >= lap + 6;

  // Cardul „Tehnologia”: ✓ unde aduce contribuție · ✕ în zona emoțională
  const cIn = fr(cue('card'));
  const r2 = fr(cue('row2'));
  const cEnd = fr(cue('end'));
  const c = pop(f, cIn, cEnd);
  const row2 = pop(f, r2, cEnd);

  return (
    <>
      {stickers.map((s) => (
        <Sticker key={s.k} text={s.text} bg={s.bg} fg={s.fg} x={s.x} y={s.y} rot={s.rot} size={84}
          frame={f} start={fr(cue(s.k))} end={out} />
      ))}

      {d.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={B.right - B.left} h={344} opacity={d.opacity} scale={d.scale}>
          <svg width={B.right - B.left} height={344}>
            <Person cx={150} cy={210} color={C.cyan} />
            <Person cx={738} cy={210} color={C.yellow} />
            <line x1={210} y1={170} x2={678} y2={170} stroke={C.pink} strokeWidth={8} strokeDasharray="18 14"
              opacity={broken ? 0.25 : 1} />
            <g opacity={lapO}><Laptop cx={444} cy={lapY} s={1.05} /></g>
            <text x={444} y={74} textAnchor="middle" fill={C.white} style={{fontFamily: T.font.display, fontWeight: 900,
              fontStyle: 'italic', fontSize: 52, textTransform: 'uppercase'}}>contact autentic</text>
          </svg>
          <Illustrative x={B.right - B.left - 316} y={344 - 52} />
        </Panel>
      )}

      {c.opacity > 0 && (
        <div style={{position: 'absolute', left: B.left, top: B.top + 8, width: B.right - B.left, opacity: c.opacity,
          transform: `scale(${Math.min(c.scale, 1)})`, transformOrigin: '0 0', display: 'flex', flexDirection: 'column', gap: 14}}>
          <div style={{alignSelf: 'flex-start', background: C.violet, color: C.white, fontFamily: T.font.display,
            fontWeight: 900, fontStyle: 'italic', fontSize: 64, textTransform: 'uppercase', padding: '2px 24px',
            borderRadius: 4, transform: 'rotate(-2deg)'}}>Tehnologia</div>
          <Row ok text="folosită unde aduce cea mai bună contribuție" />
          <div style={{opacity: row2.opacity, transform: `scale(${row2.scale})`, transformOrigin: '0 50%'}}>
            <Row ok={false} text="nu poate înlocui zona emoțională" />
          </div>
        </div>
      )}
    </>
  );
};

const Row: React.FC<{ok: boolean; text: string}> = ({ok, text}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(17,10,30,0.72)', borderRadius: 16,
    padding: '12px 20px', alignSelf: 'flex-start', maxWidth: T.band.right - T.band.left}}>
    <CheckMark ok={ok} size={48} />
    <span style={{fontFamily: T.font.body, fontWeight: 700, fontSize: 38, lineHeight: 1.2, color: C.white}}>{text}</span>
  </div>
);

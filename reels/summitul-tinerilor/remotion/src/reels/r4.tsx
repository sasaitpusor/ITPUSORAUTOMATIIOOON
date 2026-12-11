import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Illustrative, Panel, Sticker} from '../components/kit';
import {T} from '../tokens';
import type {OverlayProps} from '../types';
import {fr, pop} from '../util';

const C = T.color;
const B = T.band;
const W = B.right - B.left;
const H = 372;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Chip: React.FC<{text: string; frame: number; start: number; bg?: string; fg?: string; size?: number}> =
  ({text, frame, start, bg = C.white, fg = C.violet, size = 38}) => {
    const a = pop(frame, start);
    if (a.opacity <= 0) return null;
    return (
      <div style={{opacity: a.opacity, transform: `scale(${Math.min(a.scale, 1)})`, transformOrigin: '0 50%', background: bg,
        color: fg, fontFamily: T.font.body, fontWeight: 800, fontSize: size, padding: '2px 16px', borderRadius: 999,
        whiteSpace: 'nowrap', alignSelf: 'flex-start'}}>{text}</div>
    );
  };

const Dumbbell: React.FC = () => (
  <svg width={150} height={80} viewBox="-75 -40 150 80">
    <rect x={-44} y={-6} width={88} height={12} rx={6} fill={C.white} />
    <rect x={-62} y={-30} width={18} height={60} rx={6} fill={C.pink} />
    <rect x={-74} y={-20} width={12} height={40} rx={5} fill={C.pink} />
    <rect x={44} y={-30} width={18} height={60} rx={6} fill={C.pink} />
    <rect x={62} y={-20} width={12} height={40} rx={5} fill={C.pink} />
  </svg>
);

// Reel 4 — „Creștem doar când începe să doară”
export const R4: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();
  const cx = 190;
  const cy = H / 2 + 6;

  // 1) Zona de confort, așa cum o descrie el: activități de două ori pe zi, apoi plimbare, băut, jocuri
  const zIn = fr(cue('zoneIn'));
  const zOut = fr(cue('zoneOut'));
  const z = pop(f, zIn, zOut);

  // 2) Ca la sală: organismul crește când începe să doară (inel „creștere” în jurul zonei de confort)
  const gIn = fr(cue('growIn'));
  const gEnd = fr(cue('end'));
  const g = pop(f, gIn, gEnd);
  const ring = interpolate(f, [gIn + 4, gIn + 20], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const outAt = fr(cue('out'));
  const arrow = interpolate(f, [outAt, outAt + 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const bedAt = fr(cue('bed'));
  const bed = interpolate(f, [bedAt, bedAt + 8], [0, 1], clamp);

  return (
    <>
      {z.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={H} opacity={z.opacity} scale={z.scale}>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <circle cx={cx} cy={cy} r={150} fill={C.cyan} fillOpacity={0.16} stroke={C.cyan} strokeWidth={6} />
          </svg>
          <div style={{position: 'absolute', left: cx - 130, top: cy - 50, width: 260, textAlign: 'center', color: C.white,
            fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic', fontSize: 52, lineHeight: 1, textTransform: 'uppercase'}}>
            zona de confort
          </div>
          <div style={{position: 'absolute', left: 380, top: 36, display: 'flex', flexDirection: 'column', gap: 14}}>
            <Chip text="2 activități pe zi" frame={f} start={fr(cue('acts'))} bg={C.cyan} fg={C.violet} />
            <Chip text="plimbare" frame={f} start={fr(cue('walk'))} />
            <Chip text="băut" frame={f} start={fr(cue('drink'))} />
            <Chip text="jocuri" frame={f} start={fr(cue('games'))} />
          </div>
        </Panel>
      )}

      <Sticker text="ca la sală" bg={C.yellow} fg={C.violet} x={B.left + 16} y={B.top + 40} rot={-4} size={72}
        frame={f} start={fr(cue('gym'))} end={gIn} />
      {(() => {
        const d = pop(f, fr(cue('gym')) + 4, gIn);
        return d.opacity > 0 ? (
          <div style={{position: 'absolute', left: B.left + 420, top: B.top + 30, opacity: d.opacity,
            transform: `rotate(-8deg) scale(${d.scale})`}}><Dumbbell /></div>
        ) : null;
      })()}

      {g.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={H} opacity={g.opacity} scale={g.scale}>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <circle cx={cx} cy={cy} r={170 * ring} fill={C.pink} fillOpacity={0.14 * (1 - 0.6 * bed)} stroke={C.pink}
              strokeWidth={6} strokeDasharray="16 12" opacity={1 - 0.6 * bed} />
            <circle cx={cx} cy={cy} r={96} fill={C.cyan} fillOpacity={0.18 + 0.3 * bed} stroke={C.cyan} strokeWidth={6} />
            <g opacity={arrow * (1 - bed)}>
              <line x1={cx + 70} y1={cy - 70} x2={cx + 70 + 70 * arrow} y2={cy - 70 - 70 * arrow} stroke={C.yellow}
                strokeWidth={10} strokeLinecap="round" />
              <path d={`M ${cx + 140 * arrow + 8} ${cy - 140 * arrow - 8} l -34 4 l 30 30 Z`} fill={C.yellow} />
            </g>
          </svg>
          <div style={{position: 'absolute', left: cx - 90, top: cy - 22, width: 180, textAlign: 'center', color: C.white,
            fontFamily: T.font.body, fontWeight: 800, fontSize: 30, lineHeight: 1.1}}>confort</div>
          <div style={{position: 'absolute', left: cx - 100, top: 2, width: 200, textAlign: 'center', opacity: ring * (1 - 0.6 * bed),
            color: C.pink, fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic', fontSize: 40, textTransform: 'uppercase'}}>
            creștere
          </div>
          <div style={{position: 'absolute', left: 400, top: 52, display: 'flex', flexDirection: 'column', gap: 8}}>
            <Chip text="„simțim că ne doare”" frame={f} start={gIn + 2} bg={C.pink} fg={C.white} size={34} />
            <Chip text="mușchii se tonifiază" frame={f} start={fr(cue('tone'))} size={34} />
            <Chip text="mai puternici" frame={f} start={fr(cue('strong'))} size={34} />
            <Chip text="mai rezistenți" frame={f} start={fr(cue('tough'))} size={34} />
            {bed > 0 && <Chip text="vs. în pat toată ziua" frame={f} start={bedAt} bg={C.cyan} fg={C.violet} size={34} />}
          </div>
          <Illustrative x={W - 316} y={10} />
        </Panel>
      )}
    </>
  );
};

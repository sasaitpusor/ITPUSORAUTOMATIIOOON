import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {CheckMark, Illustrative, Panel, Sticker} from '../components/kit';
import {T} from '../tokens';
import type {OverlayProps} from '../types';
import {fr, pop} from '../util';

const C = T.color;
const B = T.band;
const W = B.right - B.left;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Pictograme 2D: coș de gunoi, avizier
const Bin: React.FC<{s?: number; color?: string}> = ({s = 1, color = C.cyan}) => (
  <g transform={`scale(${s})`}>
    <rect x={-30} y={-46} width={60} height={10} rx={4} fill={color} />
    <rect x={-10} y={-54} width={20} height={8} rx={3} fill={color} />
    <path d="M -26 -32 L 26 -32 L 20 40 L -20 40 Z" fill={color} />
    {[-10, 0, 10].map((x) => <rect key={x} x={x - 2} y={-22} width={4} height={52} rx={2} fill={C.violet} opacity={0.6} />)}
  </g>
);
const Board: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-46} y={-40} width={92} height={64} rx={6} fill={C.yellow} />
    <rect x={-36} y={-30} width={34} height={24} fill={C.white} transform="rotate(-4)" />
    <rect x={4} y={-28} width={30} height={30} fill={C.white} transform="rotate(5)" />
    <circle cx={-19} cy={-30} r={4} fill={C.pink} />
    <circle cx={19} cy={-28} r={4} fill={C.pink} />
    <rect x={-40} y={24} width={8} height={26} fill={C.yellow} />
    <rect x={32} y={24} width={8} height={26} fill={C.yellow} />
  </g>
);

const Row: React.FC<{icon: React.ReactNode; text: string; frame: number; start: number; done: boolean}> =
  ({icon, text, frame, start, done}) => {
    const a = pop(frame, start);
    if (a.opacity <= 0) return null;
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: a.opacity, transform: `scale(${Math.min(a.scale, 1)})`,
        transformOrigin: '0 50%', background: 'rgba(17,10,30,0.72)', borderRadius: 16, padding: '8px 20px 8px 8px',
        alignSelf: 'flex-start'}}>
        <svg width={96} height={96} viewBox="-60 -62 120 120">{icon}</svg>
        <span style={{fontFamily: T.font.body, fontWeight: 700, fontSize: 40, color: C.white, whiteSpace: 'nowrap'}}>{text}</span>
        {done && <CheckMark ok size={48} />}
      </div>
    );
  };

// Reel 3 — „Primul meu voluntariat: un protest”
export const R3: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();

  // 1) Ce cerea protestul: coș de gunoi + aviziere (listă care se completează pe măsură ce vorbește)
  const lIn = fr(cue('listIn'));
  const lOut = fr(cue('listOut'));
  const title = pop(f, lIn, lOut);

  // 2) Linia de timp liceu → azi: coșul „încă există”
  const tIn = fr(cue('timeIn'));
  const tEnd = fr(cue('end'));
  const exists = fr(cue('exists'));
  const tl = pop(f, tIn, tEnd);
  const run = interpolate(f, [tIn + 4, exists], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const okP = pop(f, exists, tEnd);
  const H = 320;
  const xa = 120;
  const xb = W - 160;
  const yl = 178;

  return (
    <>
      <Sticker text="protest la primărie" bg={C.pink} fg={C.white} x={B.left + 8} y={B.top + 16} rot={-3} size={64}
        frame={f} start={fr(cue('protest'))} end={lIn} />

      {f >= lIn && f < lOut && (
        <div style={{position: 'absolute', left: B.left, top: B.top, width: W, display: 'flex', flexDirection: 'column', gap: 12}}>
          <div style={{alignSelf: 'flex-start', opacity: title.opacity, transform: `rotate(-2deg) scale(${Math.min(title.scale, 1)})`,
            transformOrigin: '0 50%', background: C.violet, color: C.white, fontFamily: T.font.display, fontWeight: 900,
            fontStyle: 'italic', fontSize: 56, textTransform: 'uppercase', padding: '2px 24px', borderRadius: 4}}>
            protestul cerea
          </div>
          <Row icon={<Bin s={1.1} />} text="coș de gunoi în sat" frame={f} start={fr(cue('bin'))} done={false} />
          <Row icon={<Board s={1} />} text="aviziere pentru anunțuri" frame={f} start={fr(cue('board'))} done={false} />
        </div>
      )}

      {tl.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={H} opacity={tl.opacity} scale={tl.scale}>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <line x1={xa} y1={yl} x2={xb} y2={yl} stroke={C.white} strokeOpacity={0.25} strokeWidth={8} strokeLinecap="round" />
            <line x1={xa} y1={yl} x2={xa + (xb - xa) * run} y2={yl} stroke={C.pink} strokeWidth={10} strokeLinecap="round" />
            <circle cx={xa} cy={yl} r={18} fill={C.cyan} stroke={C.white} strokeWidth={4} />
            <circle cx={xb} cy={yl} r={18} fill={C.yellow} stroke={C.white} strokeWidth={4} opacity={0.35 + 0.65 * run} />
            <g transform={`translate(${xa} ${yl - 70})`}><Bin s={0.8} /></g>
            <g transform={`translate(${xb} ${yl - 70})`} opacity={okP.opacity}><Bin s={0.8} color={C.yellow} /></g>
          </svg>
          <div style={{position: 'absolute', left: xa - 60, top: yl + 30, width: 120, textAlign: 'center', color: C.white,
            fontFamily: T.font.body, fontWeight: 800, fontSize: 36}}>liceu</div>
          <div style={{position: 'absolute', left: xb - 60, top: yl + 30, width: 120, textAlign: 'center', color: C.white,
            fontFamily: T.font.body, fontWeight: 800, fontSize: 36}}>azi</div>
          <div style={{position: 'absolute', left: xb - 410, top: 24, display: 'flex', alignItems: 'center', gap: 10,
            opacity: okP.opacity, transform: `scale(${Math.min(okP.scale, 1)})`, transformOrigin: '100% 50%',
            background: C.yellow, color: C.violet, borderRadius: 4, padding: '2px 16px', fontFamily: T.font.display,
            fontWeight: 900, fontStyle: 'italic', fontSize: 48, textTransform: 'uppercase'}}>
            încă există <CheckMark ok size={40} />
          </div>
          <Illustrative x={W - 316} y={H - 52} />
        </Panel>
      )}
    </>
  );
};

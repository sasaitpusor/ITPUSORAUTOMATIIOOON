import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Illustrative, Panel, Sticker} from '../components/kit';
import {T} from '../tokens';
import type {OverlayProps} from '../types';
import {fr, pop} from '../util';

const C = T.color;
const B = T.band;
const W = B.right - B.left;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Pictograme 2D simple (nu sunt hărți sau date): casă, cap de bou, ciorchine.
const House: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -56 -6 L 0 -58 L 56 -6 Z" fill={C.pink} />
    <rect x={-42} y={-8} width={84} height={64} rx={4} fill={C.white} />
    <rect x={-12} y={18} width={24} height={38} rx={3} fill={C.violet} />
  </g>
);
const Ox: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -34 -30 C -70 -34, -80 -62, -66 -78 C -62 -56, -48 -46, -26 -44 Z" fill={C.white} />
    <path d="M 34 -30 C 70 -34, 80 -62, 66 -78 C 62 -56, 48 -46, 26 -44 Z" fill={C.white} />
    <path d="M -36 -44 C -40 0, -26 40, 0 52 C 26 40, 40 0, 36 -44 C 20 -52, -20 -52, -36 -44 Z" fill={C.yellow} />
    <ellipse cx={0} cy={36} rx={22} ry={14} fill={C.pink} />
    <circle cx={-15} cy={-12} r={5} fill={C.ink} />
    <circle cx={15} cy={-12} r={5} fill={C.ink} />
  </g>
);
const Grapes: React.FC<{s?: number}> = ({s = 1}) => {
  const dots = [[-24, -20], [0, -20], [24, -20], [-12, 2], [12, 2], [-24, 24], [0, 24], [24, 24], [-12, 46], [12, 46], [0, 66]];
  return (
    <g transform={`scale(${s})`}>
      <path d="M 0 -36 C 4 -52, 16 -60, 30 -62" stroke={C.cyan} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M 6 -46 C 26 -72, 58 -64, 56 -40 C 36 -32, 18 -34, 6 -46 Z" fill={C.cyan} />
      {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y - 8} r={13} fill={C.violet} stroke={C.white} strokeWidth={3} />)}
    </g>
  );
};

const Label: React.FC<{x: number; y: number; text: string; bg: string; fg: string; size?: number; anchor?: 'start' | 'middle' | 'end'}> =
  ({x, y, text, bg, fg, size = 34, anchor = 'middle'}) => (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateX(${anchor === 'middle' ? '-50%' : anchor === 'end' ? '-100%' : '0'})`,
      background: bg, color: fg, fontFamily: T.font.body, fontWeight: 800, fontSize: size, padding: '2px 14px',
      borderRadius: 4, whiteSpace: 'nowrap'}}>{text}</div>
  );

// Reel 2 — „Am vrut să renunț vreo trei ori”
export const R2: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();

  // 1) Traseul „Republica Moldova → România” (schemă, nu hartă)
  const mIn = fr(cue('mapIn'));
  const mOut = fr(cue('mapOut'));
  const arrowAt = fr(cue('mapArrow'));
  const m = pop(f, mIn, mOut);
  const prog = interpolate(f, [mIn + 6, arrowAt], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const H = 300;
  const x0 = 200;
  const x1 = W - 170;
  const yLine = 150;
  const path = `M ${x0} ${yLine} C ${x0 + 200} ${yLine - 90}, ${x1 - 200} ${yLine - 90}, ${x1} ${yLine}`;
  const len = 640;
  const headO = interpolate(prog, [0.9, 1], [0, 1], clamp);

  // 2) Contorul 1-2-3 și ce l-ar fi așteptat acasă
  const n = [fr(cue('n1')), fr(cue('n2')), fr(cue('n3'))];
  const farmOut = fr(cue('farmOut'));
  const icons = [
    {k: 'home', label: 'acasă', el: <House s={1} />},
    {k: 'ox', label: 'boii', el: <Ox s={1} />},
    {k: 'vine', label: '5 ha de vie', el: <Grapes s={1} />},
  ];

  // 3) Bifurcația: ce și-ar fi dorit tata · ce și-a dorit el
  const fIn = fr(cue('fork'));
  const fEnd = fr(cue('end'));
  const fk = pop(f, fIn, fEnd);
  const grow = interpolate(f, [fIn + 4, fIn + 18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

  return (
    <>
      {m.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={H} opacity={m.opacity} scale={m.scale}>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <path d={path} stroke={C.white} strokeOpacity={0.25} strokeWidth={8} strokeDasharray="14 14" fill="none" />
            <path d={path} stroke={C.pink} strokeWidth={10} fill="none" strokeLinecap="round"
              strokeDasharray={len} strokeDashoffset={len * (1 - prog)} />
            <path d={`M ${x1 - 30} ${yLine - 26} L ${x1 + 4} ${yLine + 2} L ${x1 - 36} ${yLine + 14} Z`} fill={C.pink} opacity={headO} />
            <circle cx={x0} cy={yLine} r={22} fill={C.cyan} stroke={C.white} strokeWidth={5} />
            <circle cx={x1} cy={yLine} r={22} fill={C.yellow} stroke={C.white} strokeWidth={5} opacity={0.35 + 0.65 * headO} />
          </svg>
          <Label x={x0} y={yLine + 40} text="Republica Moldova" bg={C.cyan} fg={C.violet} anchor="middle" />
          <Label x={x1} y={yLine + 40} text="România" bg={C.yellow} fg={C.violet} anchor="middle" />
          <div style={{position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', color: C.white,
            fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic', fontSize: 48, textTransform: 'uppercase'}}>
            la facultate
          </div>
          <Illustrative x={W - 316} y={H - 52} />
        </Panel>
      )}
      <Sticker text="visul de-o viață" bg={C.pink} fg={C.white} x={B.right - 400} y={B.top + H + 20} rot={-3} size={48}
        frame={f} start={fr(cue('dream'))} end={mOut} />

      {/* contor: de câte ori a vrut să renunțe */}
      {n.map((start, i) => (
        <Sticker key={i} text={`${i + 1}`} bg={[C.white, C.yellow, C.pink][i]} fg={[C.violet, C.pink, C.white][i]}
          x={B.left + 8 + i * 132} y={B.top + 8} rot={[-6, 4, -3][i]} size={96} frame={f} start={start} end={farmOut} />
      ))}
      <Sticker text="în primele 2–3 luni" bg={C.violet} fg={C.white} x={B.left + 420} y={B.top + 36} rot={-2} size={48}
        frame={f} start={n[0]} end={farmOut} />

      {icons.map((ic, i) => {
        const a = pop(f, fr(cue(ic.k)), farmOut);
        if (a.opacity <= 0) return null;
        const cx = B.left + 148 + i * 296;
        return (
          <div key={ic.k} style={{position: 'absolute', left: cx - 120, top: B.top + 150, width: 240, height: 230,
            opacity: a.opacity, transform: `scale(${Math.min(a.scale, 1)})`, transformOrigin: '50% 60%'}}>
            <div style={{position: 'absolute', inset: 0, background: 'rgba(17,10,30,0.72)', borderRadius: 24}} />
            <svg width={240} height={170} viewBox="-120 -90 240 170" style={{position: 'absolute', left: 0, top: 4}}>{ic.el}</svg>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', color: C.white,
              fontFamily: T.font.body, fontWeight: 800, fontSize: 34}}>{ic.label}</div>
          </div>
        );
      })}

      {fk.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={340} opacity={fk.opacity} scale={fk.scale}>
          <svg width={W} height={340} style={{position: 'absolute', left: 0, top: 0}}>
            <path d={`M ${W / 2} 320 L ${W / 2} 220`} stroke={C.white} strokeWidth={12} strokeLinecap="round" />
            <path d={`M ${W / 2} 222 C ${W / 2} 170, ${W / 2 - 60 - 160 * grow} ${200 - 40 * grow}, ${W / 2 - 40 - 200 * grow} ${210 - 110 * grow}`}
              stroke={C.cyan} strokeWidth={12} fill="none" strokeLinecap="round" />
            <path d={`M ${W / 2} 222 C ${W / 2} 170, ${W / 2 + 60 + 160 * grow} ${200 - 40 * grow}, ${W / 2 + 40 + 200 * grow} ${210 - 110 * grow}`}
              stroke={C.yellow} strokeWidth={12} fill="none" strokeLinecap="round" />
          </svg>
          <div style={{opacity: grow}}>
            <Label x={W / 2 - 250} y={30} text="tata: acasă, la vie" bg={C.cyan} fg={C.violet} size={32} />
            <Label x={W / 2 + 250} y={30} text="Mircea: România" bg={C.yellow} fg={C.violet} size={32} />
          </div>
          <Illustrative x={W - 316} y={340 - 52} />
        </Panel>
      )}
    </>
  );
};

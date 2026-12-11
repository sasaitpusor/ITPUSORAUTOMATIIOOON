import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Illustrative, Panel, Sticker} from '../components/kit';
import {T} from '../tokens';
import type {OverlayProps} from '../types';
import {fr, pop} from '../util';

const C = T.color;
const B = T.band;
const W = B.right - B.left;
const H = 370;
const CX = W / 2;
const CY = H / 2;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const N = 8;
const DIRS = Array.from({length: N}, (_, i) => ((i * 360) / N + 22.5) * (Math.PI / 180));
const COLS = [C.cyan, C.yellow, C.pink, C.white, C.cyan, C.yellow, C.pink, C.white];
const at = (a: number, rx: number, ry: number) => [CX + Math.cos(a) * rx, CY + Math.sin(a) * ry];

// Reel 7 — „Orice comunitate are nevoie de un liant”
export const R7: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();
  const sIn = fr(cue('scatter'));
  const sOut = fr(cue('scatterOut'));
  const someone = fr(cue('someone'));
  const qIn = fr(cue('quote'));
  const qOut = fr(cue('quoteOut'));
  const lIn = fr(cue('liant'));
  const hook = fr(cue('hook'));
  const lOut = fr(cue('liantOut'));

  // 1) fiecare punct fuge în altă parte; în mijloc rămâne un loc gol: „cineva?”
  const pA = pop(f, sIn, sOut);
  const spread = interpolate(f, [sIn, sIn + 24], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const drift = (i: number) => 1 + 0.04 * Math.sin(f / 9 + i);
  const ring = pop(f, someone, sOut);

  // 3) punctul central „liantul” le leagă pe toate
  const pC = pop(f, lIn, lOut);
  const gather = interpolate(f, [lIn - 4, lIn + 16], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const lineLen = (i: number) => interpolate(f, [lIn + 8 + i * 2, lIn + 20 + i * 2], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const center = pop(f, lIn, lOut);
  const hookTag = pop(f, hook, lOut);

  return (
    <>
      {pA.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={H} opacity={pA.opacity} scale={pA.scale}>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            {DIRS.map((a, i) => {
              const [x, y] = at(a, 380 * spread * drift(i), 150 * spread * drift(i));
              return (
                <g key={i}>
                  <line x1={CX} y1={CY} x2={x} y2={y} stroke={COLS[i]} strokeWidth={3} strokeDasharray="6 10" opacity={0.45 * spread} />
                  <circle cx={x} cy={y} r={22} fill={COLS[i]} stroke={C.violet} strokeWidth={4} />
                </g>
              );
            })}
            {ring.opacity > 0 && (
              <circle cx={CX} cy={CY} r={70 * Math.min(ring.scale, 1.07)} fill="none" stroke={C.white} strokeWidth={5}
                strokeDasharray="14 10" opacity={ring.opacity} />
            )}
          </svg>
          {ring.opacity > 0 && (
            <div style={{position: 'absolute', left: CX - 70, top: CY - 26, width: 140, textAlign: 'center', opacity: ring.opacity,
              fontFamily: T.font.body, fontWeight: 800, fontSize: 34, color: C.white, lineHeight: '52px'}}>cineva?</div>
          )}
        </Panel>
      )}
      {pA.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 12} opacity={pA.opacity} />}

      {/* 2) citatul ei, cât timp descrie ce face „cineva” */}
      <Sticker text="„hai să vedem cum o rezolvăm”" bg={C.yellow} fg={C.violet} x={B.left + 90} y={B.top + 150}
        rot={-2} size={44} font="body" frame={f} start={qIn} end={qOut} />

      {pC.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={H} opacity={pC.opacity} scale={pC.scale}>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            {DIRS.map((a, i) => {
              const [x0, y0] = at(a, 400, 160);
              const [x1, y1] = at(a, 270, 128);
              const x = interpolate(gather, [0, 1], [x0, x1]);
              const y = interpolate(gather, [0, 1], [y0, y1]);
              const L = Math.hypot(x1 - CX, y1 - CY);
              return (
                <g key={i}>
                  <line x1={CX} y1={CY} x2={x} y2={y} stroke={C.pink} strokeWidth={5} strokeLinecap="round"
                    strokeDasharray={L} strokeDashoffset={L * (1 - lineLen(i))} />
                  <circle cx={x} cy={y} r={22} fill={COLS[i]} stroke={C.violet} strokeWidth={4} />
                </g>
              );
            })}
            {center.opacity > 0 && (
              <circle cx={CX} cy={CY} r={78 * Math.min(center.scale, 1.07)} fill={C.violet} stroke={C.white} strokeWidth={5}
                opacity={center.opacity} />
            )}
          </svg>
          {center.opacity > 0 && (
            <div style={{position: 'absolute', left: CX - 90, top: CY - 30, width: 180, textAlign: 'center', opacity: center.opacity,
              fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic', fontSize: 48, color: C.white,
              textTransform: 'uppercase', lineHeight: '60px'}}>liantul</div>
          )}
          {hookTag.opacity > 0 && (
            <div style={{position: 'absolute', left: CX + 60, top: CY - 92, opacity: hookTag.opacity,
              transform: `rotate(6deg) scale(${hookTag.scale})`, background: C.yellow, color: C.violet, borderRadius: 999,
              padding: '6px 20px', fontFamily: T.font.body, fontWeight: 800, fontSize: 34, whiteSpace: 'nowrap',
              border: `3px solid ${C.violet}`}}>= „hook”</div>
          )}
        </Panel>
      )}
      {pC.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 12} opacity={pC.opacity} />}
    </>
  );
};

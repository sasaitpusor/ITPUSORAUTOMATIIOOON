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

// Reel 5 — „Acum câțiva ani refuzam orice oportunitate”
export const R5: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();

  // 1) Cursor între „introvertă, închisă” și „deschisă, vorbăreață, happy”: azi → acum câțiva ani → încetul cu încetul
  const sIn = fr(cue('sliderIn'));
  const sOut = fr(cue('sliderOut'));
  const past = fr(cue('past'));
  const back = fr(cue('back'));
  const ong = fr(cue('ong'));
  const oIn0 = fr(cue('refuse'));
  const oOut0 = fr(cue('back'));
  const s1 = pop(f, sIn, oIn0);
  const s2 = pop(f, oOut0, sOut);
  const s = s1.opacity > 0 ? s1 : s2;
  const toPast = interpolate(f, [past, past + 14], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const toNow = interpolate(f, [back, ong + 10], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const pos = 0.92 - 0.84 * toPast + 0.84 * toNow; // 0 = stânga, 1 = dreapta
  const H = 300;
  const x0 = 70;
  const x1 = W - 70;
  const yTrack = 150;
  const kx = x0 + (x1 - x0) * pos;
  const tag = f < past ? 'azi' : f < back ? 'acum câțiva ani' : 'încetul cu încetul';

  // 2) Oportunități refuzate (bife roșii), între „refuz” și „dar lucrurile”
  const oIn = fr(cue('refuse'));
  const oOut = fr(cue('back'));
  const opp = [fr(cue('refuse')), fr(cue('any')), fr(cue('anyType'))];

  return (
    <>
      {s.opacity > 0 ? (
        <Panel x={B.left} y={B.top} w={W} h={H} opacity={s.opacity} scale={s.scale}>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <defs>
              <linearGradient id="trk" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor={C.indigo} />
                <stop offset="1" stopColor={C.yellow} />
              </linearGradient>
            </defs>
            <rect x={x0} y={yTrack - 8} width={x1 - x0} height={16} rx={8} fill="url(#trk)" />
            <circle cx={kx} cy={yTrack} r={30} fill={C.white} stroke={C.pink} strokeWidth={8} />
          </svg>
          <div style={{position: 'absolute', left: x0 - 10, top: yTrack + 44, color: C.white, fontFamily: T.font.body,
            fontWeight: 800, fontSize: 34, lineHeight: 1.1}}>introvertă,<br />închisă</div>
          <div style={{position: 'absolute', right: 60, top: yTrack + 44, textAlign: 'right', color: C.white,
            fontFamily: T.font.body, fontWeight: 800, fontSize: 34, lineHeight: 1.1}}>deschisă, vorbăreață,<br />happy</div>
          <div style={{position: 'absolute', left: Math.min(Math.max(kx - 160, 16), W - 336), top: 28, width: 320, textAlign: 'center'}}>
            <span style={{background: C.pink, color: C.white, fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic',
              fontSize: 44, textTransform: 'uppercase', padding: '2px 16px', borderRadius: 4, whiteSpace: 'nowrap'}}>{tag}</span>
          </div>
        </Panel>
      ) : null}
      {s.opacity > 0 && <Illustrative x={B.left + W / 2 - 135} y={B.top + H - 40} opacity={s.opacity} />}

      {f >= oIn && f < oOut && (
        <div style={{position: 'absolute', left: B.left, top: B.top + 8, width: W, display: 'flex', flexDirection: 'column', gap: 14}}>
          {opp.map((st, i) => {
            const a = pop(f, st, oOut);
            if (a.opacity <= 0) return null;
            return (
              <div key={i} style={{alignSelf: 'flex-start', marginLeft: i * 56, display: 'flex', alignItems: 'center', gap: 14,
                opacity: a.opacity, transform: `rotate(${[-2, 1.5, -1][i]}deg) scale(${Math.min(a.scale, 1)})`,
                transformOrigin: '0 50%', background: C.white, borderRadius: 8, padding: '6px 18px 6px 10px'}}>
                <CheckMark ok={false} size={52} />
                <span style={{fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic', fontSize: 60, color: C.violet,
                  textTransform: 'uppercase', textDecoration: 'line-through', textDecorationColor: C.pink,
                  textDecorationThickness: 6}}>oportunitate</span>
              </div>
            );
          })}
        </div>
      )}

      <Sticker text="primul ONG · clasa a VI-a" bg={C.yellow} fg={C.violet} x={B.left + 24} y={B.top + 310} rot={-3}
        size={52} frame={f} start={ong} end={sOut} />
      <Sticker text="voluntariatul" bg={C.pink} fg={C.white} x={B.left + 200} y={B.top + 120} rot={-4} size={88}
        frame={f} start={fr(cue('vol'))} end={fr(cue('end'))} />
    </>
  );
};

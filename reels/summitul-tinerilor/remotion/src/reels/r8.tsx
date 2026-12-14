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
const draw = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
const label = (size: number, color: string, weight = 800): React.CSSProperties => ({
  position: 'absolute', fontFamily: T.font.body, fontWeight: weight, fontSize: size, color, lineHeight: 1.1, whiteSpace: 'nowrap',
});

// Ceașcă simplă (2D) pentru „o discuție într-o pauză”
const Cup: React.FC<{s?: number}> = ({s = 1}) => (
  <svg width={46 * s} height={44 * s} viewBox="0 0 46 44">
    <path d="M10 4 C 8 8, 14 9, 12 13 M19 3 C 17 7, 23 8, 21 12 M28 4 C 26 8, 32 9, 30 13" stroke={C.violet} strokeWidth={3} fill="none" strokeLinecap="round" />
    <path d="M4 17 H36 V30 C36 37, 30 41, 20 41 C10 41, 4 37, 4 30 Z" fill={C.violet} />
    <path d="M36 21 C 44 21, 44 31, 36 31" stroke={C.violet} strokeWidth={4} fill="none" />
  </svg>
);

// Reel 8 — „O discuție într-o pauză i-a schimbat cariera”
export const R8: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();

  // 1) Bifurcația din sfatul de atunci: „renunț” vs. „o duc până la capăt și ratez niște ani”
  const fkIn = fr(cue('pause'));
  const quit = fr(cue('quit'));
  const finish = fr(cue('finish'));
  const waste = fr(cue('waste'));
  const fkOut = fr(cue('forkOut'));
  const pF = pop(f, fkIn, fkOut);
  const FH = 360;
  const up = draw(f, quit);
  const down = draw(f, finish - 4);
  const chosen = interpolate(f, [waste + 6, waste + 18], [0, 1], clamp);
  const upLbl = pop(f, quit + 6, fkOut);
  const downLbl = pop(f, finish + 2, fkOut);
  const wasteLbl = pop(f, waste, fkOut);
  const tick = pop(f, waste + 14, fkOut);

  // 2) Traseul ei, cu cuvintele ei: economie → drept → examenul de aderare în Barou
  const eco = fr(cue('eco'));
  const law = fr(cue('law'));
  const bar = fr(cue('bar'));
  const rOut = fr(cue('routeOut'));
  const pR = pop(f, eco - 6, rOut);
  const RH = 360;
  const rows = [64, 182, 300];
  const stops = [
    {head: 'am plecat de la', text: 'economie și administrarea afacerilor', at: eco - 2, col: C.white},
    {head: 'am dat la', text: 'drept', at: law, col: C.cyan},
    {head: 'și acum am trecut de', text: 'examenul de aderare în Barou', at: bar, col: C.yellow},
  ];
  const seg1 = draw(f, law - 8, 10);
  const seg2 = draw(f, bar - 10, 12);

  // 3) „un moment definitoriu” — citatul ei, spus de el
  const defIn = fr(cue('defining'));
  const defOut = fr(cue('definingOut'));

  // 4) „cel mai încărcător de emoții” — bateria se umple
  const chIn = fr(cue('charge'));
  const good = fr(cue('good'));
  const chOut = fr(cue('end'));
  const pB = pop(f, chIn - 4, chOut);
  const fill = interpolate(f, [chIn, chIn + 40], [0.08, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const full = pop(f, good, chOut);
  const BH = 250;

  return (
    <>
      {pF.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={FH} opacity={pF.opacity} scale={pF.scale}>
          <div style={{position: 'absolute', left: 24, top: 18, display: 'flex', alignItems: 'center', gap: 10, background: C.yellow,
            borderRadius: 999, padding: '4px 22px 4px 14px'}}>
            <Cup />
            <span style={{fontFamily: T.font.body, fontWeight: 800, fontSize: 30, color: C.violet}}>o discuție într-o pauză</span>
          </div>
          <svg width={W} height={FH} style={{position: 'absolute', left: 0, top: 0}}>
            <path d="M150 214 C 330 214, 420 132, 600 132 L 812 132" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - up}
              stroke={chosen > 0 ? C.pink : C.white} strokeWidth={8 + 4 * chosen} fill="none" strokeLinecap="round" />
            <path d="M150 214 C 330 214, 420 292, 600 292 L 812 292" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - down}
              stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - 0.65 * chosen} />
            {up > 0.98 && tick.opacity <= 0 && <circle cx={828} cy={132} r={16} fill={chosen > 0 ? C.pink : C.white} />}
            {down > 0.98 && <circle cx={828} cy={292} r={16} fill={C.white} opacity={1 - 0.65 * chosen} />}
          </svg>
          <div style={{position: 'absolute', left: 40, top: 190, width: 112, height: 48, borderRadius: 999, background: C.violet,
            border: `3px solid ${C.white}`, color: C.white, fontFamily: T.font.body, fontWeight: 800, fontSize: 26, textAlign: 'center',
            lineHeight: '42px'}}>acum</div>
          {upLbl.opacity > 0 && (
            <div style={{...label(52, C.white, 900), left: 600, top: 62, opacity: upLbl.opacity, transform: `scale(${upLbl.scale})`,
              fontFamily: T.font.display, fontStyle: 'italic', textTransform: 'uppercase', color: chosen > 0 ? C.pink : C.white}}>renunț</div>
          )}
          {downLbl.opacity > 0 && (
            <div style={{...label(32, C.white), left: 200, top: 310, opacity: downLbl.opacity * (1 - 0.4 * chosen)}}>
              o duc până la capăt{wasteLbl.opacity > 0 && <span style={{opacity: wasteLbl.opacity}}> și ratez niște ani</span>}
            </div>
          )}
          {tick.opacity > 0 && (
            <div style={{position: 'absolute', left: 800, top: 104, opacity: tick.opacity, transform: `scale(${tick.scale})`}}>
              <CheckMark ok size={56} />
            </div>
          )}
        </Panel>
      )}
      {pF.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + FH + 10} opacity={pF.opacity} />}

      {pR.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={RH} opacity={pR.opacity} scale={pR.scale}>
          <svg width={W} height={RH} style={{position: 'absolute', left: 0, top: 0}}>
            <line x1={64} y1={rows[0]} x2={64} y2={rows[0] + (rows[1] - rows[0]) * seg1} stroke={C.cyan} strokeWidth={8} strokeLinecap="round" />
            <line x1={64} y1={rows[1]} x2={64} y2={rows[1] + (rows[2] - rows[1]) * seg2} stroke={C.yellow} strokeWidth={8} strokeLinecap="round" />
          </svg>
          {stops.map((s, i) => {
            const p = pop(f, s.at, rOut);
            if (p.opacity <= 0) return null;
            const last = i === stops.length - 1;
            return (
              <React.Fragment key={i}>
                <div style={{position: 'absolute', left: 64 - 25, top: rows[i] - 25, opacity: p.opacity, transform: `scale(${p.scale})`}}>
                  {last ? <CheckMark ok size={50} /> : (
                    <div style={{width: 50, height: 50, borderRadius: 25, background: s.col, border: `5px solid ${C.violet}`, boxSizing: 'border-box'}} />
                  )}
                </div>
                <div style={{...label(24, 'rgba(255,255,255,0.75)', 600), left: 116, top: rows[i] - 44, opacity: p.opacity}}>{s.head}</div>
                <div style={{...label(i === 1 ? 44 : 34, s.col), left: 116, top: rows[i] - 16, opacity: p.opacity,
                  transform: `translateX(${(1 - Math.min(p.scale, 1)) * -20}px)`}}>{s.text}</div>
              </React.Fragment>
            );
          })}
        </Panel>
      )}

      <Sticker text="„un moment definitoriu”" bg={C.yellow} fg={C.violet} x={B.left + 110} y={B.top + 150}
        rot={-2} size={50} font="body" frame={f} start={defIn} end={defOut} />

      {pB.opacity > 0 && (
        <Panel x={B.left} y={B.top + 40} w={W} h={BH} opacity={pB.opacity} scale={pB.scale}>
          <svg width={W} height={BH} style={{position: 'absolute', left: 0, top: 0}}>
            <defs>
              <linearGradient id="bat" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor={C.pink} />
                <stop offset="1" stopColor={C.yellow} />
              </linearGradient>
            </defs>
            <rect x={170} y={34} width={520} height={120} rx={22} fill="none" stroke={C.white} strokeWidth={8} />
            <rect x={698} y={70} width={24} height={48} rx={6} fill={C.white} />
            <rect x={186} y={50} width={488 * fill} height={88} rx={12} fill="url(#bat)" />
            {full.opacity > 0 && (
              <path d="M446 56 L404 100 H436 L420 134 L466 86 H432 Z" fill={C.violet} opacity={full.opacity}
                transform={`translate(${435 * (1 - Math.min(full.scale, 1))} ${95 * (1 - Math.min(full.scale, 1))}) scale(${Math.min(full.scale, 1)})`} />
            )}
          </svg>
          <div style={{...label(34, C.white), left: 0, width: W, textAlign: 'center', top: 176}}>
            cel mai <span style={{color: C.yellow}}>încărcător de emoții</span>
          </div>
        </Panel>
      )}
      {pB.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 40 + BH + 10} opacity={pB.opacity} />}
    </>
  );
};

import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {BRoll, Illustrative, Panel, Person} from '../components/kit';
import {T} from '../tokens';
import type {OverlayProps} from '../types';
import {fr, pop} from '../util';

const C = T.color;
const B = T.band;
const W = B.right - B.left;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (f: number, a: number, d: number, e = Easing.out(Easing.cubic)) => interpolate(f, [a, a + d], [0, 1], {...clamp, easing: e});
const pill = (bg: string, fg: string, size = 34): React.CSSProperties => ({
  background: bg, color: fg, borderRadius: 999, padding: '2px 20px', fontFamily: T.font.body, fontWeight: 800, fontSize: size,
  whiteSpace: 'nowrap', display: 'inline-block',
});
const plate = (size: number): React.CSSProperties => ({
  transform: 'rotate(-2deg)', background: C.yellow, color: C.violet, borderRadius: 4, padding: '4px 28px', fontFamily: T.font.display,
  fontWeight: 900, fontStyle: 'italic', fontSize: size, textTransform: 'uppercase', whiteSpace: 'nowrap',
});
const Centered: React.FC<{x: number; y: number; children: React.ReactNode; opacity?: number; scale?: number; rot?: number}> =
  ({x, y, children, opacity = 1, scale = 1, rot = 0}) => (
    <div style={{position: 'absolute', left: x, top: y, width: 'max-content', transform: `translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`, opacity}}>{children}</div>
  );

// Pictograme desenate în cod
const Bulb: React.FC<{x: number; y: number; s?: number; on?: number}> = ({x, y, s = 1, on = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: 7}, (_, i) => {
      const a = -Math.PI + (i / 6) * Math.PI;
      return <line key={i} x1={Math.cos(a) * 40} y1={-12 + Math.sin(a) * 40} x2={Math.cos(a) * (40 + 14 * on)} y2={-12 + Math.sin(a) * (40 + 14 * on)}
        stroke={C.yellow} strokeWidth={6} strokeLinecap="round" opacity={on} />;
    })}
    <circle cx={0} cy={-12} r={28} fill={C.yellow} />
    <rect x={-13} y={12} width={26} height={16} rx={4} fill={C.white} />
  </g>
);
const Crack: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-44} y={-44} width={88} height={88} rx={14} fill={C.pink} />
    <path d="M-6 -44 L6 -14 L-10 4 L8 22 L-2 44" stroke={C.white} strokeWidth={7} fill="none" strokeLinejoin="round"
      pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
  </g>
);
const Coin: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 22}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={C.yellow} stroke={C.violet} strokeWidth={4} />
    <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke={C.violet} strokeWidth={3} opacity={0.6} />
  </g>
);
const Trophy: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 -40 H30 V-10 Q30 18 0 22 Q-30 18 -30 -10 Z" fill={C.yellow} />
    <path d="M-30 -32 Q-52 -32 -48 -12 Q-44 4 -26 4 M30 -32 Q52 -32 48 -12 Q44 4 26 4" stroke={C.yellow} strokeWidth={7} fill="none" />
    <rect x={-6} y={22} width={12} height={14} fill={C.yellow} />
    <rect x={-24} y={36} width={48} height={10} rx={3} fill={C.yellow} />
  </g>
);

// Reel 11 — „Acum greșelile te costă puțin”
export const R11: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();
  const c = (n: string) => fr(cue(n));

  // 0) impact pe hook
  const pr = ease(f, 0, 12);
  const sweep = interpolate(f, [2, 16], [-500, 1500], clamp);

  // 1) B-roll: „spațiul în care noi creștem, la vârstele la care sunteți, mai ales voi”
  const b1 = [c('b1In'), c('b1Out')];
  const head1 = pop(f, b1[0] + 3, b1[1]);
  const box = ease(f, b1[0], 12);
  const me = pop(f, c('afterHook'), b1[1]);
  const growS = interpolate(f, [c('afterHook'), c('voi')], [1.5, 2.8], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const GROUND1 = 1120;
  const voi = c('voi');
  const others = [
    {x: 340, col: C.yellow, at: voi, s: 2.0},
    {x: 790, col: C.cyan, at: voi + 4, s: 2.1},
  ];

  // 2) Panou: „această inițiativă se transformă într-o greșeală pentru care nu plătim sau plătim foarte puțin”
  const p1 = pop(f, c('idea') - 4, c('p1Out'));
  const idea = ease(f, c('idea'), 10, Easing.out(Easing.back(2)));
  const arrow1 = ease(f, c('idea') + 8, 12);
  const err1 = ease(f, c('err1'), 10, Easing.out(Easing.back(2)));
  const shake = f >= c('err1') && f < c('err1') + 8 ? Math.sin((f - c('err1')) * 2.4) * 8 * (1 - (f - c('err1')) / 8) : 0;
  const tag = ease(f, c('pay1'), 14, Easing.out(Easing.back(1.6)));
  const little = ease(f, c('little'), 10, Easing.out(Easing.back(2)));
  const swing = f >= c('pay1') ? Math.sin((f - c('pay1')) / 5) * 10 * Math.exp(-(f - c('pay1')) / 18) : 0;

  // 3) B-roll: cântarul — aceeași greșeală, în câmpul muncii
  const b2 = [c('b2In'), c('b2Out')];
  const drops = [c('err2'), c('salary'), c('job')];
  const angleAt = [-6, 6, 13, 20];
  let ang = angleAt[0];
  drops.forEach((t, i) => {
    const k = ease(f, t + 8, 14, Easing.out(Easing.back(2.2)));
    ang += (angleAt[i + 1] - angleAt[i]) * k;
  });
  const PX = 540, PY = 640, ARM = 300;
  const rad = (ang * Math.PI) / 180;
  const L = {x: PX - ARM * Math.cos(rad), y: PY - ARM * Math.sin(rad)};
  const R = {x: PX + ARM * Math.cos(rad), y: PY + ARM * Math.sin(rad)};
  const HANG = 210;
  const BLOCKS = [
    {label: 'greșeală', bg: C.pink, fg: C.white},
    {label: 'reducere de salariu', bg: C.white, fg: C.violet},
    {label: 'pierderea job-ului', bg: C.yellow, fg: C.violet},
  ];
  const scale2 = pop(f, b2[0], b2[1]);
  const head2 = pop(f, drops[0], b2[1]);
  const lastLand = Math.max(...drops.map((t) => t + 8).filter((t) => t <= f), -999);
  const thud = lastLand > 0 ? 1 - ease(f, lastLand, 10) : 0;

  // 4) Panou: „sau orice altceva mai complicat de atât”
  const p2 = pop(f, c('knot') - 4, c('p2Out'));
  const knot = ease(f, c('knot'), 30, Easing.inOut(Easing.cubic));
  const complex = pop(f, c('complex'), c('p2Out'));

  // 5) Panou: „atunci când m-am simțit blazat într-o comunitate”
  const p3 = pop(f, c('bored') - 6, c('p3Out'));
  const slump = ease(f, c('bored'), 14);

  // 6) B-roll: „ori am luat inițiativa, ori am ieșit din zona de confort … tot eu la final să fiu câștigat”
  const b3 = [c('b3In'), c('b3Out')];
  const pathA = ease(f, c('init'), 16, Easing.inOut(Easing.cubic));
  const pathB = ease(f, c('exit'), 16, Easing.inOut(Easing.cubic));
  const rise = ease(f, c('rise'), 16, Easing.inOut(Easing.cubic));
  const win = pop(f, c('win'), b3[1]);
  const eu3 = pop(f, b3[0] + 4, b3[1]);
  const euY = 1180 - 330 * rise;
  const confetti = f >= c('win') ? (f - c('win')) / 30 : -1;

  // 7) Panou: „nu puteam să fac asta decât cu ajutorul comunității întregi”
  const p4 = pop(f, c('help') - 6, c('end'));
  const ring = [0, 1, 2, 3, 4, 5];
  const commT = c('comm');

  return (
    <>
      {f < 14 && (
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
          <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - pr}}>
            {Array.from({length: 16}, (_, i) => {
              const a = (i / 16) * Math.PI * 2 + 0.2;
              const r1 = 230 + 210 * pr;
              const r2 = 290 + 190 * pr;
              return <line key={i} x1={380 + Math.cos(a) * r1} y1={1100 + Math.sin(a) * r1} x2={380 + Math.cos(a) * r2} y2={1100 + Math.sin(a) * r2}
                stroke={[C.yellow, C.white, C.pink][i % 3]} strokeWidth={10} strokeLinecap="round" />;
            })}
          </svg>
          <div style={{position: 'absolute', top: 0, bottom: 0, left: sweep, width: 220, transform: 'skewX(-18deg)',
            background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0) 100%)'}} />
        </div>
      )}

      <BRoll f={f} a={b1[0]} b={b1[1]}>
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <rect x={120} y={500} width={840} height={700} rx={48} fill="rgba(255,255,255,0.08)" stroke={C.white} strokeWidth={6}
            strokeDasharray="22 16" opacity={box} />
          <line x1={150} y1={GROUND1} x2={930} y2={GROUND1} stroke={C.white} strokeWidth={6} opacity={0.5 * box} />
          {/* rigla de creștere */}
          <g opacity={me.opacity}>
            <line x1={190} y1={GROUND1} x2={190} y2={560} stroke={C.white} strokeWidth={5} opacity={0.6} />
            {Array.from({length: 11}, (_, i) => (
              <line key={i} x1={190} y1={GROUND1 - i * 52} x2={i % 2 ? 210 : 226} y2={GROUND1 - i * 52} stroke={C.white} strokeWidth={4} opacity={0.6} />
            ))}
            <path d={`M 236 ${GROUND1 - 128 * growS} l 34 -20 v 40 Z`} fill={C.yellow} />
            <line x1={236} y1={GROUND1 - 128 * growS} x2={460} y2={GROUND1 - 128 * growS} stroke={C.yellow} strokeWidth={4} strokeDasharray="10 10" opacity={0.8} />
          </g>
          {others.map((o, i) => {
            const p = pop(f, o.at, b1[1]);
            const g = interpolate(f, [o.at, o.at + 20], [0.9, o.s], {...clamp, easing: Easing.out(Easing.cubic)});
            return p.opacity > 0 && (
              <g key={i} opacity={p.opacity}><Person cx={o.x} cy={GROUND1 - 40 * g} color={o.col} s={g} /></g>
            );
          })}
          {me.opacity > 0 && (
            <g opacity={me.opacity}>
              <Person cx={565} cy={GROUND1 - 40 * growS} color={C.white} s={growS} />
              {[0, 1, 2].map((i) => {
                const k = ((f - c('afterHook')) / 18 + i / 3) % 1;
                return <path key={i} d={`M ${730 + i * 30} ${GROUND1 - 160 - 300 * k} l -18 22 m 18 -22 l 18 22`} stroke={C.yellow} strokeWidth={8}
                  fill="none" strokeLinecap="round" opacity={Math.sin(Math.PI * k) * (f < voi + 10 ? 1 : 0)} />;
              })}
            </g>
          )}
        </svg>
        {head1.opacity > 0 && (
          <Centered x={540} y={360} opacity={head1.opacity} scale={head1.scale}><div style={plate(78)}>spațiul în care creștem</div></Centered>
        )}
        {f >= voi && <Centered x={540} y={1260} opacity={pop(f, voi + 4, b1[1]).opacity}><span style={pill(C.yellow, C.violet, 44)}>mai ales voi</span></Centered>}
        <Illustrative x={760} y={200} />
      </BRoll>

      {p1.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={300} opacity={p1.opacity} scale={p1.scale}>
          <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 0}}>
            <g opacity={Math.min(idea, 1)}><Bulb x={160} y={128} s={1.6 * Math.max(idea, 0.01)} on={idea} /></g>
            <path d="M 290 130 L 520 130" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - arrow1} stroke={C.white} strokeWidth={10}
              strokeLinecap="round" />
            {arrow1 > 0.95 && <path d="M 520 130 l -26 -20 m 26 20 l -26 20" stroke={C.white} strokeWidth={10} strokeLinecap="round" />}
            {err1 > 0 && <g transform={`translate(${shake} 0)`}><Crack x={640} y={128} s={1.55 * err1} k={err1} /></g>}
          </svg>
          {idea > 0 && <div style={{position: 'absolute', left: 160 - 130, width: 260, textAlign: 'center', top: 222, fontFamily: T.font.body,
            fontWeight: 800, fontSize: 40, color: C.yellow, opacity: Math.min(idea, 1)}}>inițiativă</div>}
          {err1 > 0 && <div style={{position: 'absolute', left: 640 - 130, width: 260, textAlign: 'center', top: 222, fontFamily: T.font.body,
            fontWeight: 800, fontSize: 40, color: C.pink, opacity: Math.min(err1, 1)}}>greșeală</div>}
          {tag > 0 && (
            <div style={{position: 'absolute', left: 700, top: 34, transformOrigin: '0 50%', transform: `rotate(${-8 + swing}deg) scale(${tag})`}}>
              <div style={{background: C.yellow, color: C.violet, fontFamily: T.font.body, fontWeight: 800, fontSize: 34, padding: '8px 18px 8px 36px', lineHeight: 1.1,
                clipPath: 'polygon(18px 0, 100% 0, 100% 100%, 18px 100%, 0 50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10}}>
                <span style={{textAlign: 'left'}}>{little > 0 ? <>foarte<br />puțin</> : <>nu<br />plătim</>}</span>
                {little > 0 && <svg width={44} height={44} style={{transform: `scale(${little})`}}><Coin x={22} y={22} r={19} /></svg>}
              </div>
            </div>
          )}
        </Panel>
      )}
      {p1.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 310} opacity={p1.opacity} />}

      <BRoll f={f} a={b2[0]} b={b2[1]}>
        {head2.opacity > 0 && (
          <Centered x={540} y={300} opacity={head2.opacity} scale={head2.scale}><div style={plate(92)}>orice greșeală</div></Centered>
        )}
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}} opacity={scale2.opacity}>
          {/* suportul */}
          <line x1={PX} y1={PY} x2={PX} y2={1150} stroke={C.white} strokeWidth={14} strokeLinecap="round" />
          <path d={`M ${PX - 150} 1180 L ${PX + 150} 1180 L ${PX + 110} 1140 L ${PX - 110} 1140 Z`} fill={C.white} />
          <path d={`M ${PX - 26} ${PY + 30} L ${PX} ${PY - 10} L ${PX + 26} ${PY + 30} Z`} fill={C.yellow} />
          {/* brațul */}
          <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke={C.white} strokeWidth={14} strokeLinecap="round" />
          <circle cx={PX} cy={PY} r={14} fill={C.yellow} />
          {[L, R].map((e, i) => (
            <g key={i}>
              <line x1={e.x} y1={e.y} x2={e.x - 140} y2={e.y + HANG} stroke={C.white} strokeWidth={4} opacity={0.8} />
              <line x1={e.x} y1={e.y} x2={e.x + 140} y2={e.y + HANG} stroke={C.white} strokeWidth={4} opacity={0.8} />
              <path d={`M ${e.x - 160} ${e.y + HANG} Q ${e.x} ${e.y + HANG + 70} ${e.x + 160} ${e.y + HANG} Z`} fill={C.white} />
            </g>
          ))}
          {/* talerul stâng: greșeala de acum */}
          <Coin x={L.x} y={L.y + HANG - 26} r={26} />
          {/* talerul drept: blocurile cad unul câte unul */}
          {BLOCKS.map((b, k) => {
            const t = drops[k];
            if (f < t) return null;
            const fall = interpolate(f, [t, t + 8], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
            const yLand = R.y + HANG - 8 - (k + 1) * 80;
            const y = yLand - 700 * (1 - fall);
            return (
              <g key={k} transform={`translate(${R.x} ${y})`}>
                <rect x={-175} y={0} width={350} height={74} rx={12} fill={b.bg} />
              </g>
            );
          })}
          {thud > 0 && Array.from({length: 8}, (_, i) => {
            const a = Math.PI + (i / 7) * Math.PI;
            const cy = R.y + HANG;
            return <line key={i} x1={R.x + Math.cos(a) * 170} y1={cy + Math.sin(a) * 20} x2={R.x + Math.cos(a) * (170 + 60 * (1 - thud))}
              y2={cy + Math.sin(a) * (20 + 50 * (1 - thud))} stroke={C.yellow} strokeWidth={7} strokeLinecap="round" opacity={thud} />;
          })}
        </svg>
        {BLOCKS.map((b, k) => {
          const t = drops[k];
          if (f < t) return null;
          const fall = interpolate(f, [t, t + 8], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
          const yLand = R.y + HANG - 8 - (k + 1) * 80;
          const y = yLand - 700 * (1 - fall) + 37;
          return (
            <Centered key={k} x={R.x} y={y}>
              <span style={{fontFamily: T.font.body, fontWeight: 800, fontSize: 31, color: b.fg, whiteSpace: 'nowrap'}}>{b.label}</span>
            </Centered>
          );
        })}
        <Centered x={Math.max(L.x, 190)} y={L.y + HANG + 80} opacity={scale2.opacity}><span style={pill(C.yellow, C.violet, 38)}>la vârsta voastră</span></Centered>
        <Centered x={Math.min(R.x, 860)} y={R.y + HANG + 80} opacity={scale2.opacity}><span style={pill(C.white, C.violet, 38)}>în câmpul muncii</span></Centered>
        <Illustrative x={760} y={200} />
      </BRoll>

      {p2.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={300} opacity={p2.opacity} scale={p2.scale}>
          <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 0}}>
            <path d="M 120 150 C 220 40, 300 260, 380 140 S 520 40, 470 170 S 300 230, 420 90 S 640 120, 560 210 S 700 260, 780 120"
              pathLength={1} strokeDasharray="1" strokeDashoffset={1 - knot} stroke={C.pink} strokeWidth={10} fill="none" strokeLinecap="round" />
          </svg>
          {complex.opacity > 0 && (
            <Centered x={W / 2} y={250} opacity={complex.opacity} scale={complex.scale}><span style={pill(C.yellow, C.violet, 40)}>mai complicat de atât</span></Centered>
          )}
        </Panel>
      )}
      {p2.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 310} opacity={p2.opacity} />}

      {p3.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={300} opacity={p3.opacity} scale={p3.scale}>
          <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 0}}>
            {[120, 260, 628, 768].map((x, i) => <Person key={i} cx={x} cy={200} color={C.white} s={0.7} />)}
            <g transform={`translate(444 ${200 + 14 * slump}) rotate(${-10 * slump}) scale(1, ${1 - 0.12 * slump})`}>
              <Person cx={0} cy={0} color={slump > 0 ? '#B9B2C8' : C.white} s={1} />
            </g>
            {slump > 0 && [0, 1, 2].map((i) => {
              const k = ((f - c('bored')) / 24 + i / 3) % 1;
              return <text key={i} x={500 + 30 * k + i * 6} y={110 - 70 * k} fill={C.white} opacity={Math.sin(Math.PI * k)} fontFamily="Poppins"
                fontWeight={800} fontSize={30 + 10 * k}>z</text>;
            })}
          </svg>
          {slump > 0 && <Centered x={444} y={270} opacity={Math.min(slump, 1)}><span style={pill('#B9B2C8', C.violet, 34)}>blazat</span></Centered>}
        </Panel>
      )}
      {p3.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 310} opacity={p3.opacity} />}

      <BRoll f={f} a={b3[0]} b={b3[1]}>
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {/* cele două drumuri */}
          <path d="M 470 1120 C 260 1050, 170 840, 260 700 S 420 520, 480 470" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pathA}
            stroke={C.yellow} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M 610 1120 C 820 1050, 910 840, 820 700 S 660 520, 600 470" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pathB}
            stroke={C.cyan} strokeWidth={12} fill="none" strokeLinecap="round" />
          {pathA > 0.3 && <g opacity={Math.min((pathA - 0.3) / 0.3, 1)}>
            <circle cx={215} cy={760} r={92} fill={C.violet} stroke={C.yellow} strokeWidth={7} />
            <Bulb x={215} y={770} s={1.45} />
          </g>}
          {pathB > 0.3 && <g opacity={Math.min((pathB - 0.3) / 0.3, 1)}>
            <circle cx={865} cy={760} r={92} fill={C.violet} stroke={C.cyan} strokeWidth={7} />
            <circle cx={845} cy={770} r={52} fill="none" stroke={C.white} strokeWidth={5} strokeDasharray="12 9" />
            <Person cx={845 + 62 * Math.min((pathB - 0.3) / 0.7, 1)} cy={772} color={C.cyan} s={0.55} />
          </g>}
          {/* trofeul */}
          {win.opacity > 0 && <g opacity={win.opacity}><Trophy x={540} y={450} s={2.1 * Math.min(win.scale, 1.1)} /></g>}
          {confetti >= 0 && confetti < 1 && Array.from({length: 18}, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            const r = 80 + 260 * confetti;
            return <rect key={i} x={540 + Math.cos(a) * r - 7} y={450 + Math.sin(a) * r * 0.8 + 120 * confetti * confetti - 7} width={14} height={14}
              rx={3} fill={[C.yellow, C.pink, C.cyan, C.white][i % 4]} opacity={1 - confetti}
              transform={`rotate(${i * 40 + confetti * 300} ${540 + Math.cos(a) * r} ${450 + Math.sin(a) * r * 0.8 + 120 * confetti * confetti})`} />;
          })}
          {eu3.opacity > 0 && <g opacity={eu3.opacity}><Person cx={540} cy={euY - 40 * 1.8} color={C.white} s={1.8 * Math.min(eu3.scale, 1.04)} /></g>}
        </svg>
        {eu3.opacity > 0 && <Centered x={540} y={euY + 44} opacity={eu3.opacity}><span style={pill(C.white, C.violet, 40)}>eu</span></Centered>}
        {pathA > 0.5 && <Centered x={215} y={945} opacity={Math.min((pathA - 0.5) * 2, 1)}>
          <div style={{textAlign: 'center', background: C.violet, borderRadius: 18, padding: '8px 18px 10px'}}><span style={pill(C.yellow, C.violet, 30)}>ori</span>
            <div style={{fontFamily: T.font.body, fontWeight: 800, fontSize: 38, color: C.white, lineHeight: 1.15, marginTop: 6}}>am luat<br />inițiativa</div></div>
        </Centered>}
        {pathB > 0.5 && <Centered x={865} y={945} opacity={Math.min((pathB - 0.5) * 2, 1)}>
          <div style={{textAlign: 'center', background: C.violet, borderRadius: 18, padding: '8px 18px 10px'}}><span style={pill(C.cyan, C.violet, 30)}>ori</span>
            <div style={{fontFamily: T.font.body, fontWeight: 800, fontSize: 38, color: C.white, lineHeight: 1.15, marginTop: 6}}>am ieșit din<br />zona de confort</div></div>
        </Centered>}
        {win.opacity > 0 && <Centered x={540} y={300} opacity={win.opacity} scale={win.scale}><div style={plate(80)}>la final: câștigat</div></Centered>}
        <Illustrative x={760} y={200} />
      </BRoll>

      {p4.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={320} opacity={p4.opacity} scale={p4.scale}>
          <svg width={W} height={320} style={{position: 'absolute', left: 0, top: 0}}>
            {ring.map((i) => {
              const a = Math.PI + (i / 5) * Math.PI;
              const x = W / 2 + Math.cos(a) * 330;
              const y = 230 + Math.sin(a) * 150;
              const at = commT - 12 + i * 3;
              const p = pop(f, at, c('end'));
              const ln = ease(f, at + 4, 8);
              return p.opacity > 0 && (
                <g key={i} opacity={p.opacity}>
                  <line x1={x} y1={y - 20} x2={x + (W / 2 - x) * 0.55 * ln} y2={y - 20 + (170 - (y - 20)) * 0.55 * ln} stroke={C.yellow}
                    strokeWidth={5} strokeLinecap="round" opacity={0.8} />
                  <Person cx={x} cy={y} color={[C.yellow, C.cyan, C.pink][i % 3]} s={0.62 * Math.min(p.scale, 1.05)} />
                </g>
              );
            })}
            <Person cx={W / 2} cy={200} color={C.white} s={0.95} />
            <Trophy x={W / 2} y={60} s={0.8} />
          </svg>
          {f >= commT && <Centered x={W / 2} y={290} opacity={pop(f, commT + 4, c('end')).opacity}>
            <span style={pill(C.yellow, C.violet, 34)}>comunitatea întreagă</span></Centered>}
        </Panel>
      )}
      {p4.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 330} opacity={p4.opacity} />}
    </>
  );
};

import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Illustrative, Panel, Person} from '../components/kit';
import {Centered, clamp, Draw, ease, ImpactBurst, pill, plate} from '../components/fx';
import {T} from '../tokens';
import type {OverlayProps} from '../types';
import {fr, pop} from '../util';

const C = T.color;
const B = T.band;
const W = B.right - B.left;

// Palmă (aplauze), desenată simplu
const PALM = 'M -14 30 L -18 -6 Q -18 -14 -12 -14 L -10 -30 Q -9 -38 -3 -37 L 0 -40 Q 4 -46 9 -40 L 12 -34 Q 18 -36 19 -28 L 18 -6 Q 26 -12 28 -4 L 16 22 Q 10 32 0 32 Z';
const Clap: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => {
  const gap = 18 * Math.abs(Math.cos(k * Math.PI * 3));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`translate(${-gap} 0) rotate(-14)`}><path d={PALM} fill={C.yellow} stroke={C.violet} strokeWidth={3} /></g>
      <g transform={`translate(${gap} 0) rotate(14) scale(-1 1)`}><path d={PALM} fill={C.yellow} stroke={C.violet} strokeWidth={3} /></g>
      {gap < 6 && [0, 1, 2].map((i) => <line key={i} x1={-30 + i * 30} y1={-52} x2={-40 + i * 40} y2={-70} stroke={C.white} strokeWidth={5} strokeLinecap="round" />)}
    </g>
  );
};
const Hand: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-9} y={0} width={18} height={50} rx={9} fill={color} />
    <path d={PALM} fill={color} transform="translate(0 -18) scale(0.9)" />
  </g>
);

// Reel 14 — „Ce nu s-a văzut la panel”
export const R14: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();
  const c = (n: string) => fr(cue(n));

  // capitole: etichetă mică sus
  const chapters: [string, string, string][] = [['icebreaker', 'ch1', 'ch2'], ['caietul lui Mircea', 'ch2', 'ch3'], ['votul', 'ch3', 'ch4'], ['timpul', 'ch4', 'end']];

  // 1) „Ridică-te și aplaudă dacă ești din alt oraș…”
  const p1 = pop(f, c('stand') - 4, c('p1Out'));
  const stand = ease(f, c('stand'), 12, Easing.out(Easing.back(1.6)));
  const clap = ease(f, c('clap'), 30, Easing.linear);
  const city = ease(f, c('city'), 18, Easing.inOut(Easing.cubic));
  const claps = [c('claps'), c('ch2')];

  // 2) caietul: poem → carte → cel puțin una
  const p2 = pop(f, c('note'), c('ch3'));
  const write = interpolate(f, [c('note'), c('poem')], [0, 1], clamp);
  const poem = pop(f, c('poem'), c('book'));
  const strike = ease(f, c('nopoem') + 4, 10);
  const book = ease(f, c('book'), 14, Easing.out(Easing.back(1.6)));
  const more = c('more');

  // 3) votul
  const p3 = pop(f, c('ch3'), c('p3Out'));
  const wedge = ease(f, c('min15'), 16);
  const meter = pop(f, c('major'), c('p3Out'));
  const hands = c('hands');
  const ask = pop(f, hands, c('p3Out'));
  const wave = f >= hands ? Math.sin((f - hands) / 4) * 12 : 0;

  // 4) „împotriva curentului”
  const p4 = pop(f, c('current'), c('ch4'));
  const against = ease(f, c('against'), 10);
  const flip = ease(f, c('against') + 18, 10, Easing.inOut(Easing.cubic));

  // 5) timpul
  const p5 = pop(f, c('ch4') + 2, c('end'));
  const talk = c('talk');
  const tm = ease(f, c('time'), 30, Easing.inOut(Easing.cubic));

  const clockAt = (cx: number, cy: number, r: number, extra: number, spin: number) => {
    const a0 = -Math.PI / 2;
    const a1 = a0 + extra * Math.PI * 2;
    const large = extra > 0.5 ? 1 : 0;
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.12)" stroke={C.white} strokeWidth={8} />
        {extra > 0.001 && <path d={`M ${cx} ${cy} L ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`}
          fill={C.pink} opacity={0.85} />}
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={cx + Math.cos(a) * r * 0.8} y1={cy + Math.sin(a) * r * 0.8} x2={cx + Math.cos(a) * r * 0.92} y2={cy + Math.sin(a) * r * 0.92}
            stroke={C.white} strokeWidth={4} />;
        })}
        <line x1={cx} y1={cy} x2={cx + Math.cos(a0 + spin * 12) * r * 0.5} y2={cy + Math.sin(a0 + spin * 12) * r * 0.5} stroke={C.white} strokeWidth={8} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={cx + Math.cos(a0 + spin) * r * 0.75} y2={cy + Math.sin(a0 + spin) * r * 0.75} stroke={C.yellow} strokeWidth={6} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={8} fill={C.yellow} />
      </g>
    );
  };

  return (
    <>
      <ImpactBurst f={f} />

      {chapters.map(([label, a, b], i) => {
        const p = pop(f, c(a), c(b));
        if (p.opacity <= 0) return null;
        return (
          <div key={label} style={{position: 'absolute', right: 1080 - B.right, top: 214, opacity: p.opacity, transform: `scale(${p.scale})`, transformOrigin: '100% 50%',
            display: 'flex', alignItems: 'center', gap: 12}}>
            <span style={{...pill(C.yellow, C.violet, 34), padding: '2px 16px'}}>{i + 1}/4</span>
            <span style={pill(C.violet, C.white, 34)}>{label}</span>
          </div>
        );
      })}

      {p1.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={290} opacity={p1.opacity} scale={p1.scale}>
          <svg width={W} height={290} style={{position: 'absolute', left: 0, top: 0}}>
            {/* scaunul și omul care se ridică */}
            <path d="M 80 250 L 80 150 M 80 200 L 170 200 L 170 250" stroke="rgba(255,255,255,0.6)" strokeWidth={8} fill="none" strokeLinecap="round" />
            <Person cx={140} cy={interpolate(stand, [0, 1], [210, 170])} color={C.cyan} s={0.9} />
            {clap > 0 && <Clap x={330} y={150} k={clap} s={1.5} />}
            {/* alt oraș: două repere și drumul dintre ele */}
            {city > 0 && <>
              <Draw d="M 520 200 Q 640 60 780 170" k={city} stroke={C.white} w={6} />
              <g transform="translate(520 200)"><circle r={18} fill={C.pink} /><circle r={7} fill={C.white} /></g>
              <g transform={`translate(780 170) scale(${city})`}><circle r={18} fill={C.yellow} /><circle r={7} fill={C.violet} /></g>
            </>}
          </svg>
          {city > 0.5 && <Centered x={660} y={256} opacity={Math.min((city - 0.5) * 2, 1)}><span style={pill(C.white, C.violet, 32)}>alt oraș</span></Centered>}
        </Panel>
      )}

      {f >= claps[0] && f < claps[1] && [[150, 1150, 0], [850, 1190, 6], [300, 1260, 12], [700, 1280, 3]].map(([x, y, d], i) => {
        if (x > 900 && y > 1000) return null; // zona butoanelor din dreapta
        const p = pop(f, claps[0] + d, claps[1]);
        return (
          <svg key={i} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: p.opacity}}>
            <Clap x={x} y={y} k={(f - claps[0] - d) / 24} s={1.1 * Math.min(p.scale, 1.05)} />
          </svg>
        );
      })}

      {p2.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={300} opacity={p2.opacity} scale={p2.scale}>
          <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 0}}>
            {book <= 0 ? (
              <g>
                {/* caiet deschis, rânduri scrise pe rând */}
                <rect x={80} y={50} width={380} height={220} rx={10} fill={C.white} />
                <line x1={270} y1={50} x2={270} y2={270} stroke="rgba(128,22,226,0.35)" strokeWidth={4} />
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const k = interpolate(write, [i / 6, (i + 1) / 6], [0, 1], clamp);
                  const x0 = i < 3 ? 105 : 295;
                  const y = 95 + (i % 3) * 55;
                  return k > 0 && <path key={i} d={`M ${x0} ${y} q 12 -12 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0`} pathLength={1} strokeDasharray="1"
                    strokeDashoffset={1 - k} stroke={C.violet} strokeWidth={5} fill="none" strokeLinecap="round" />;
                })}
                <g transform={`translate(${write < 0.5 ? 110 + 300 * write * 2 : 300 + 300 * (write - 0.5)} ${95 + ((Math.floor(write * 6) % 3) * 55) - 30}) rotate(30)`}>
                  <rect x={-6} y={-60} width={12} height={60} rx={3} fill={C.pink} />
                  <path d="M -6 0 L 0 14 L 6 0 Z" fill={C.indigo} />
                </g>
              </g>
            ) : (
              <g>
                {/* cartea, apoi încă una, încă una (coperți văzute din față) */}
                {[0, 1, 2].map((i) => {
                  const at = i === 0 ? c('book') : more + (i - 1) * 6;
                  if (f < at) return null;
                  const k = i === 0 ? book : ease(f, at, 10, Easing.out(Easing.back(2)));
                  const x = 120 + i * 120;
                  const y = 50 + (1 - Math.min(k, 1)) * 60;
                  return (
                    <g key={i} opacity={Math.min(k * 2, 1)} transform={`rotate(${[-4, 3, -2][i]} ${x + 85} ${y + 110})`}>
                      <rect x={x} y={y} width={170} height={225} rx={8} fill={[C.yellow, C.cyan, C.pink][i]} stroke={C.violet} strokeWidth={5} />
                      <rect x={x} y={y} width={24} height={225} rx={6} fill={C.violet} opacity={0.55} />
                      <rect x={x + 46} y={y + 40} width={100} height={12} rx={6} fill={C.violet} opacity={0.7} />
                      <rect x={x + 46} y={y + 64} width={70} height={10} rx={5} fill={C.violet} opacity={0.45} />
                    </g>
                  );
                })}
              </g>
            )}
          </svg>
          {poem.opacity > 0 && <Centered x={680} y={150} opacity={poem.opacity} scale={poem.scale} rot={-4}>
            <div style={{position: 'relative'}}>
              <span style={pill(C.pink, C.white, 48)}>un poem?</span>
              <div style={{position: 'absolute', left: -10, top: '50%', height: 8, width: `${strike * 100 + 6}%`, background: C.white, transform: 'rotate(-8deg)', borderRadius: 4}} />
            </div>
          </Centered>}
          {book > 0 && <Centered x={680} y={120} opacity={Math.min(book, 1)} scale={Math.min(book, 1.05)} rot={-3}><div style={plate(68)}>o carte</div></Centered>}
          {f >= more && <Centered x={680} y={220} opacity={pop(f, more).opacity} scale={pop(f, more).scale}><span style={pill(C.white, C.violet, 36)}>cel puțin una</span></Centered>}
        </Panel>
      )}

      {p3.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={320} opacity={p3.opacity} scale={p3.scale}>
          <svg width={W} height={320} style={{position: 'absolute', left: 0, top: 0}}>
            {clockAt(150, 150, 100, 0.25 * wedge, 0)}
            {/* sala: cine vrea să terminăm mai repede? (fără rezultat) */}
            {meter.opacity > 0 && Array.from({length: 7}, (_, i) => (
              <g key={i} opacity={meter.opacity}><Person cx={360 + i * 74} cy={262} color={i % 2 ? C.cyan : C.white} s={0.55 * Math.min(meter.scale, 1.05)} /></g>
            ))}
            {ask.opacity > 0 && (
              <g opacity={ask.opacity} transform={`translate(640 150) rotate(${wave}) scale(${1.7 * Math.min(ask.scale, 1.06)})`}>
                <Hand x={0} y={0} s={1} color={C.yellow} />
              </g>
            )}
          </svg>
          {wedge > 0 && <Centered x={150} y={286} opacity={Math.min(wedge, 1)}><span style={pill(C.pink, C.white, 34)}>−15 minute</span></Centered>}
          {meter.opacity > 0 && <Centered x={470} y={44} opacity={meter.opacity} scale={meter.scale}><span style={pill(C.white, C.violet, 34)}>majoritatea?</span></Centered>}
          {ask.opacity > 0 && <Centered x={790} y={170} opacity={ask.opacity} scale={ask.scale} rot={8}><span style={pill(C.pink, C.white, 40)}>cine vrea?</span></Centered>}
        </Panel>
      )}
      {p3.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 330} opacity={p3.opacity} />}

      {p4.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={280} opacity={p4.opacity} scale={p4.scale}>
          <svg width={W} height={280} style={{position: 'absolute', left: 0, top: 0}}>
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M 40 ${70 + i * 50} q 50 -20 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0`}
                stroke={C.cyan} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="60 40" strokeDashoffset={-((f * 4 + i * 30) % 100)} opacity={0.6} />
            ))}
            <path d="M 760 140 l 50 0 m -20 -20 l 20 20 l -20 20" stroke={C.cyan} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* omul: întâi împotriva curentului, apoi se întoarce */}
            <g transform={`translate(${440 + 60 * flip} 150) scale(${1 - 2 * flip} 1)`}>
              <ellipse cx={0} cy={0} rx={70} ry={26} fill={C.yellow} />
              <circle cx={-82} cy={-6} r={24} fill={C.yellow} />
              <path d="M -60 -18 L -110 -50" stroke={C.yellow} strokeWidth={14} strokeLinecap="round" />
            </g>
          </svg>
          {against > 0 && <Centered x={300} y={40} opacity={Math.min(against, 1) * (1 - 0.5 * flip)} scale={interpolate(against, [0, 1], [0.8, 1], clamp)}>
            <div style={{position: 'relative'}}>
              <span style={pill(C.pink, C.white, 38)}>împotriva curentului</span>
              <div style={{position: 'absolute', left: -8, top: '50%', height: 7, width: `${flip * 100 + 4}%`, background: C.white, transform: 'rotate(-4deg)', borderRadius: 4}} />
            </div>
          </Centered>}
        </Panel>
      )}

      {p5.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={300} opacity={p5.opacity} scale={p5.scale}>
          <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 0}}>
            {/* bula cu „multe lucruri de spus” */}
            {f >= talk && (
              <g opacity={pop(f, talk).opacity}>
                <path d="M 60 60 Q 60 30 90 30 H 400 Q 430 30 430 60 V 150 Q 430 180 400 180 H 150 L 100 220 L 112 180 H 90 Q 60 180 60 150 Z" fill={C.white} />
                {Array.from({length: Math.min(9, 1 + Math.floor((f - talk) / 5))}, (_, i) => (
                  <circle key={i} cx={110 + (i % 5) * 70} cy={i < 5 ? 82 : 132} r={16} fill={[C.violet, C.pink, C.indigo][i % 3]} />
                ))}
              </g>
            )}
            {f >= c('time') - 6 && clockAt(660, 150, 110, 0.12 + 0.3 * tm, (f - c('time')) / 3)}
          </svg>
          {f >= c('time') && <Centered x={660} y={284} opacity={pop(f, c('time')).opacity} scale={pop(f, c('time')).scale}>
            <span style={pill(C.yellow, C.violet, 34)}>respectarea timpului</span></Centered>}
        </Panel>
      )}
    </>
  );
};

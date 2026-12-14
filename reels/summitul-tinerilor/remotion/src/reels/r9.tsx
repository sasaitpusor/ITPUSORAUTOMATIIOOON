import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {CheckMark, Illustrative, Panel, Person} from '../components/kit';
import {T} from '../tokens';
import type {OverlayProps} from '../types';
import {fr, pop} from '../util';

const C = T.color;
const B = T.band;
const W = B.right - B.left;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (f: number, a: number, d: number, from = 0, to = 1) =>
  interpolate(f, [a, a + d], [from, to], {...clamp, easing: Easing.out(Easing.cubic)});
const txt = (size: number, color: string, weight = 800): React.CSSProperties => ({
  position: 'absolute', fontFamily: T.font.body, fontWeight: weight, fontSize: size, color, lineHeight: 1.1, whiteSpace: 'nowrap',
});
const HEART = 'M0 14 C -26 -4, -18 -30, 0 -15 C 18 -30, 26 -4, 0 14 Z';

// B-roll animat pe tot ecranul: intră cu o deschidere circulară și iese la fel; subtitrările rămân deasupra.
const BRoll: React.FC<{f: number; a: number; b: number; children: React.ReactNode}> = ({f, a, b, children}) => {
  if (f < a || f >= b) return null;
  const r = Math.min(ease(f, a, 8, 0, 1500), interpolate(f, [b - 6, b], [1500, 0], {...clamp, easing: Easing.in(Easing.cubic)}));
  const drift = (f - a) * 0.6;
  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 800px)`}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #4A4CF0 0%, #8016E2 50%, #2B0A57 100%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 0.14}}>
        {Array.from({length: 13 * 22}, (_, i) => {
          const x = (i % 13) * 90 + 20;
          const y = ((Math.floor(i / 13) * 90 + drift) % 1980) - 30;
          return <circle key={i} cx={x} cy={y} r={4} fill={C.white} />;
        })}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

// Reel 9 — „Comunitatea e o oglindă”
export const R9: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();
  const c = (n: string) => fr(cue(n));

  // 0) impact pe hook: raze care pleacă din hook + o sclipire de oglindă peste tot cadrul
  const pr = ease(f, 0, 12);
  const sweep = interpolate(f, [2, 16], [-500, 1500], clamp);

  // 1) B-roll: „recunosc că am greșit. Să îmi cer iertare de la cei față de care am greșit.”
  const b1 = [c('b1In'), c('b1Out')];
  const wrong = c('wrong');
  const others = c('others');
  const sorry = c('sorry');
  const bubble = pop(f, wrong, b1[1]);
  const crack = ease(f, others + 4, 10) * (1 - ease(f, sorry, 8));
  const bridge = ease(f, sorry + 2, 14);
  const heart = pop(f, sorry + 12, b1[1]);
  const me = pop(f, c('afterHook'), b1[1]);

  // 2) B-roll: „tipul ăsta de a ne construi unii pe alții personalitățile”
  const b2 = [c('b2In'), c('b2Out')];
  const build = c('build');
  const pers = c('pers');
  const swap = (i: number) => ease(f, build + i * 4, 16);
  const arrows = ease(f, build - 2, 14);
  const tag = pop(f, pers, b2[1]);

  // 3) Panou: „principiul cunoașterii de sine prin celălalt”
  const soc = c('soc');
  const socOut = c('socOut');
  const pS = pop(f, soc - 2, socOut);
  const know = c('know');
  const other = c('other');
  const loopA = ease(f, know, 14);
  const loopB = ease(f, other, 14);

  // 4) Panou: „interacționez cu voi … cele mai urâte părți din mine”
  const inter = c('interact');
  const ugly = c('ugly');
  const uglyOut = c('uglyOut');
  const pE = pop(f, inter - 2, uglyOut);
  const shade = ease(f, ugly, 10);

  // 5) Panou: aprecierea voastră → „eu pot și asta” ✓, „eu știu să fac și asta” ✓, „asta n-ar trebui să fac” ✗
  const appr = c('appr');
  const listOut = c('listOut');
  const pF = pop(f, appr - 2, listOut);
  const rows = [
    {at: c('can'), text: 'eu pot și asta', ok: true},
    {at: c('know2'), text: 'eu știu să fac și asta', ok: true},
    {at: c('shouldnt'), text: 'asta n-ar trebui să fac', ok: false},
  ];

  // 6) B-roll: „E o oglindă în care mă uit. Ori tehnologia nu poate…”
  const b3 = [c('b3In'), c('b3Out')];
  const mirror = c('mirror');
  const tech = c('tech');
  const techX = c('techX');
  const mIn = ease(f, b3[0] + 2, 12);
  const shine = interpolate(f, [mirror, mirror + 18], [-420, 420], clamp);
  const phoneX = interpolate(f, [tech - 2, tech + 10], [1300, 820], {...clamp, easing: Easing.out(Easing.back(1.4))});
  const xMark = pop(f, techX, b3[1]);

  const MX = 540;
  const MY = 700;
  const RX = 270;
  const RY = 350;

  return (
    <>
      {f < 14 && (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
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
        </AbsoluteFill>
      )}

      <BRoll f={f} a={b1[0]} b={b1[1]}>
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {me.opacity > 0 && (
            <g opacity={me.opacity}>
              <Person cx={280} cy={960} color={C.white} s={2.5 * Math.min(me.scale, 1.04)} />
            </g>
          )}
          {[0, 1, 2].map((i) => {
            const p = pop(f, others + i * 3, b1[1]);
            return p.opacity > 0 && (
              <g key={i} opacity={p.opacity}>
                <Person cx={660 + i * 125} cy={985} color={[C.cyan, C.yellow, C.pink][i]} s={1.6 * Math.min(p.scale, 1.05)} />
              </g>
            );
          })}
          {crack > 0 && (
            <path d="M520 720 L486 800 L548 880 L494 960 L544 1040 L510 1110" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - crack}
              stroke={C.pink} strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={crack > 0.02 ? 1 : 0} />
          )}
          {bridge > 0 && (
            <path d="M380 800 Q 525 580 670 800" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - bridge}
              stroke={C.yellow} strokeWidth={18} fill="none" strokeLinecap="round" />
          )}
          {heart.opacity > 0 && (
            <path d={HEART} fill={C.pink} stroke={C.white} strokeWidth={4} opacity={heart.opacity}
              transform={`translate(525 690) scale(${3 * heart.scale})`} />
          )}
        </svg>
        {me.opacity > 0 && <div style={{...txt(52, C.white), left: 280 - 60, width: 120, textAlign: 'center', top: 1080, opacity: me.opacity}}>eu</div>}
        {bubble.opacity > 0 && (
          <div style={{position: 'absolute', left: 80, top: 520, opacity: bubble.opacity, transform: `scale(${bubble.scale})`,
            transformOrigin: '30% 100%'}}>
            <div style={{background: C.white, color: C.violet, borderRadius: 32, padding: '12px 40px', fontFamily: T.font.body,
              fontWeight: 800, fontSize: 76, whiteSpace: 'nowrap'}}>am greșit.</div>
            <svg width={70} height={46} style={{position: 'absolute', left: 150, top: '100%'}}>
              <path d="M0 0 L70 0 L20 42 Z" fill={C.white} />
            </svg>
          </div>
        )}
        <Illustrative x={760} y={200} />
      </BRoll>

      <BRoll f={f} a={b2[0]} b={b2[1]}>
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {[0, 1].map((side) => {
            const cx = side === 0 ? 300 : 780;
            return <circle key={side} cx={cx} cy={640} r={70} fill={C.white} />;
          })}
          {[0, 1, 2, 3].map((i) => [0, 1].map((side) => {
            // blocurile 1 și 3 trec la celălalt: fiecare ajunge construit și din bucăți ale celuilalt
            const moves = i === 1 || i === 3;
            const p = moves ? swap(i) : 0;
            const x0 = side === 0 ? 300 : 780;
            const x1 = side === 0 ? 780 : 300;
            const y = 740 + i * 112;
            const x = x0 + (x1 - x0) * p;
            const lift = Math.sin(Math.PI * p) * (side === 0 ? -150 : 150);
            const col = side === 0 ? C.pink : C.cyan;
            return <rect key={`${i}-${side}`} x={x - 95} y={y + lift} width={190} height={100} rx={14} fill={col}
              stroke={C.violet} strokeWidth={6} />;
          }))}
          {arrows > 0 && (
            <g opacity={arrows}>
              <path d="M410 690 Q 540 600 670 690" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - arrows} stroke={C.yellow} strokeWidth={10} fill="none" strokeLinecap="round" />
              <path d="M670 690 l -32 -2 l 12 -26" stroke={C.yellow} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={arrows > 0.95 ? 1 : 0} />
              <path d="M670 1210 Q 540 1290 410 1210" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - arrows} stroke={C.yellow} strokeWidth={10} fill="none" strokeLinecap="round" />
              <path d="M410 1210 l 32 2 l -12 26" stroke={C.yellow} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={arrows > 0.95 ? 1 : 0} />
            </g>
          )}
        </svg>
        {tag.opacity > 0 && (
          <div style={{position: 'absolute', left: 0, width: 1080, top: 400, display: 'flex', justifyContent: 'center', opacity: tag.opacity}}>
            <div style={{transform: `scale(${tag.scale}) rotate(-2deg)`, background: C.yellow, color: C.violet, borderRadius: 4,
              padding: '4px 30px', fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic', fontSize: 96, textTransform: 'uppercase'}}>
              unii pe alții
            </div>
          </div>
        )}
        <Illustrative x={760} y={200} />
      </BRoll>

      {pS.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={340} opacity={pS.opacity} scale={pS.scale}>
          <div style={{position: 'absolute', left: 24, top: 18, background: C.yellow, color: C.violet, borderRadius: 999,
            padding: '2px 20px', fontFamily: T.font.body, fontWeight: 800, fontSize: 28}}>sociologie</div>
          <svg width={W} height={340} style={{position: 'absolute', left: 0, top: 0}}>
            <path d="M300 170 Q 444 90 588 170" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - loopA} stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M588 262 Q 444 342 300 262" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - loopB} stroke={C.pink} strokeWidth={8} fill="none" strokeLinecap="round" />
            {loopA > 0.95 && <path d="M588 170 l -28 -4 l 14 -22" stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            {loopB > 0.95 && <path d="M300 262 l 28 4 l -14 22" stroke={C.pink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            <circle cx={230} cy={216} r={70} fill={C.pink} stroke={C.white} strokeWidth={5} />
            <circle cx={668} cy={216} r={92} fill={C.cyan} stroke={C.white} strokeWidth={5} />
          </svg>
          <div style={{...txt(40, C.white), left: 230 - 70, width: 140, textAlign: 'center', top: 192}}>eu</div>
          <div style={{...txt(32, C.violet), left: 668 - 92, width: 184, textAlign: 'center', top: 198}}>celălalt</div>
          {loopA > 0 && <div style={{...txt(26, C.white, 600), left: 0, width: W, textAlign: 'center', top: 296, opacity: loopB}}>
            cunoașterea de sine prin celălalt</div>}
        </Panel>
      )}
      {pS.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 350} opacity={pS.opacity} />}

      {pE.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={340} opacity={pE.opacity} scale={pE.scale}>
          <svg width={W} height={340} style={{position: 'absolute', left: 0, top: 0}}>
            {[[120, 120], [190, 250], [700, 110], [770, 250], [444, 300]].map(([x, y], i) => {
              const p = pop(f, inter + 3 + i * 3, uglyOut);
              const pulse = 0.5 + 0.5 * Math.sin((f - inter) / 5 + i);
              return p.opacity > 0 && (
                <g key={i} opacity={p.opacity}>
                  <line x1={444} y1={180} x2={x} y2={y - 30} stroke={C.cyan} strokeWidth={4} strokeDasharray="8 10" opacity={0.4 + 0.5 * pulse} />
                  <Person cx={x} cy={y} color={i % 2 ? C.yellow : C.cyan} s={0.55 * Math.min(p.scale, 1.05)} />
                </g>
              );
            })}
            <Person cx={444} cy={200} color={C.white} s={1.05} />
            {/* „părțile urâte”: jumătate din siluetă intră în umbră */}
            <g opacity={shade}>
              <clipPath id="half"><rect x={444} y={0} width={200} height={340} /></clipPath>
              <g clipPath="url(#half)"><Person cx={444} cy={200} color="#2B0A57" s={1.05} /></g>
            </g>
          </svg>
          {[[540, 60], [350, 40], [560, 190]].map(([x, y], i) => {
            const p = pop(f, ugly + 4 + i * 4, uglyOut);
            return p.opacity > 0 && (
              <div key={i} style={{...txt(56, C.pink, 900), left: x, top: y, opacity: p.opacity, transform: `scale(${p.scale}) rotate(${(i - 1) * 12}deg)`}}>?</div>
            );
          })}
        </Panel>
      )}
      {pE.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 350} opacity={pE.opacity} />}

      {pF.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={340} opacity={pF.opacity} scale={pF.scale}>
          <svg width={W} height={340} style={{position: 'absolute', left: 0, top: 0}}>
            {Array.from({length: 10}, (_, i) => {
              const t0 = appr + i * 5;
              const k = (f - t0) / 45;
              if (k < 0 || k > 1) return null;
              const x = 60 + ((i * 173) % 780);
              const y = 330 - k * 300;
              return <path key={i} d={HEART} fill={i % 2 ? C.pink : C.yellow} opacity={Math.sin(Math.PI * k)}
                transform={`translate(${x + 18 * Math.sin(k * 6 + i)} ${y}) scale(${1.1 + (i % 3) * 0.3})`} />;
            })}
          </svg>
          {rows.map((r, i) => {
            const p = pop(f, r.at, listOut);
            if (p.opacity <= 0) return null;
            return (
              <div key={i} style={{position: 'absolute', left: 40, top: 40 + i * 98, display: 'flex', alignItems: 'center', gap: 22,
                opacity: p.opacity, transform: `translateX(${(1 - Math.min(p.scale, 1)) * -30}px)`}}>
                <div style={{transform: `scale(${p.scale})`}}><CheckMark ok={r.ok} size={62} /></div>
                <span style={{fontFamily: T.font.body, fontWeight: 800, fontSize: 44, color: r.ok ? C.white : C.pink}}>{r.text}</span>
              </div>
            );
          })}
        </Panel>
      )}

      <BRoll f={f} a={b3[0]} b={b3[1]}>
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <radialGradient id="glass" cx="45%" cy="35%" r="75%">
              <stop offset="0" stopColor="#CFFEFF" />
              <stop offset="0.55" stopColor={C.blue} />
              <stop offset="1" stopColor={C.indigo} />
            </radialGradient>
            <clipPath id="mirrorClip"><ellipse cx={MX} cy={MY} rx={RX} ry={RY} /></clipPath>
          </defs>
          <g transform={`translate(${MX} ${MY}) scale(${0.6 + 0.4 * mIn}) translate(${-MX} ${-MY})`} opacity={mIn}>
            <ellipse cx={MX} cy={MY} rx={RX + 18} ry={RY + 18} fill={C.white} />
            <ellipse cx={MX} cy={MY} rx={RX + 4} ry={RY + 4} fill={C.yellow} />
            <ellipse cx={MX} cy={MY} rx={RX} ry={RY} fill="url(#glass)" />
            <g clipPath="url(#mirrorClip)">
              {Array.from({length: 8}, (_, i) => {
                const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
                const p = pop(f, mirror + 2 + i * 2, b3[1]);
                return p.opacity > 0 && (
                  <g key={i} opacity={p.opacity}>
                    <Person cx={MX + Math.cos(a) * 180} cy={MY + 40 + Math.sin(a) * 240} color={[C.pink, C.yellow, C.violet, C.white][i % 4]}
                      s={0.55 * Math.min(p.scale, 1.05)} />
                  </g>
                );
              })}
              <Person cx={MX} cy={MY + 60} color={C.violet} s={1.4} />
              <rect x={MX + shine - 60} y={MY - RY - 40} width={90} height={2 * RY + 80} fill="rgba(255,255,255,0.55)"
                transform={`rotate(20 ${MX} ${MY})`} />
            </g>
          </g>
          {tech > 0 && f >= tech - 2 && (
            <g transform={`translate(${phoneX} 1010) rotate(10)`} opacity={xMark.opacity > 0 ? 0.75 : 1}>
              <rect x={-80} y={-145} width={160} height={290} rx={26} fill="#111111" stroke={C.white} strokeWidth={8} />
              <rect x={-62} y={-118} width={124} height={226} rx={10} fill={C.indigo} />
              <rect x={-22} y={-136} width={44} height={8} rx={4} fill={C.white} opacity={0.6} />
            </g>
          )}
        </svg>
        {f >= tech && (
          <div style={{...txt(32, C.violet), left: phoneX - 120, width: 240, textAlign: 'center', top: 1178}}>
            <span style={{background: C.white, borderRadius: 999, padding: '2px 18px'}}>tehnologia</span>
          </div>
        )}
        {xMark.opacity > 0 && (
          <div style={{position: 'absolute', left: phoneX - 50, top: 960, opacity: xMark.opacity, transform: `scale(${xMark.scale})`}}>
            <CheckMark ok={false} size={100} />
          </div>
        )}
        <Illustrative x={760} y={200} />
      </BRoll>
    </>
  );
};

import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {BRoll, Illustrative, Panel, Person} from '../components/kit';
import {Centered, clamp, Draw, ease, ImpactBurst, pill, plate} from '../components/fx';
import {T} from '../tokens';
import type {OverlayProps} from '../types';
import {fr, pop} from '../util';

const C = T.color;
const B = T.band;
const W = B.right - B.left;

const EGG = 'M 0 -46 C 30 -46 40 4 36 20 C 32 44 -32 44 -36 20 C -40 4 -30 -46 0 -46 Z';
// Pată de ou spart: contur neregulat, determinist
const splatPath = (r: number, seed: number) => {
  const n = 14;
  const pts = Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + 0.32 * Math.sin(i * 2.7 + seed) + 0.18 * Math.cos(i * 4.1 + seed * 2);
    return [Math.cos(a) * r * k, Math.sin(a) * r * k * 0.85];
  });
  return `M ${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L ')} Z`;
};
const Splat: React.FC<{x: number; y: number; k: number; r?: number; seed?: number}> = ({x, y, k, r = 46, seed = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${Math.min(k, 1)})`}>
    <path d={splatPath(r, seed)} fill={C.white} opacity={0.92} />
    {[0, 1, 2, 3].map((i) => {
      const a = seed + i * 1.7;
      return <circle key={i} cx={Math.cos(a) * r * 1.5} cy={Math.sin(a) * r * 1.2} r={r * 0.11} fill={C.white} opacity={0.9} />;
    })}
    <circle cx={4} cy={2} r={r * 0.42} fill={C.yellow} />
    <circle cx={-2} cy={-4} r={r * 0.12} fill="#FFF7C2" />
  </g>
);
// Ou în zbor pe un arc: din (x0,y0) în (x1,y1), k 0 → 1
const FlyingEgg: React.FC<{x0: number; y0: number; x1: number; y1: number; k: number; h?: number; s?: number}> = ({x0, y0, x1, y1, k, h = 160, s = 1}) => {
  const x = x0 + (x1 - x0) * k;
  const y = y0 + (y1 - y0) * k - h * 4 * k * (1 - k);
  return <g transform={`translate(${x} ${y}) rotate(${k * 300}) scale(${s * 0.55})`}><path d={EGG} fill={C.white} stroke={C.violet} strokeWidth={4} /></g>;
};

// Reel 13 — „Am intrat în voluntariat aruncând cu ouă în perete”
export const R13: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();
  const c = (n: string) => fr(cue(n));

  // 1) Panou: „fun fact … eram șase Alexandre … trebuia să fim diferențiate cumva”
  const p1 = pop(f, c('p1In'), c('p1Out'));
  const board = pop(f, c('board1'), c('p1Out'));
  const six = c('six');
  const diff = ease(f, c('diff'), 12, Easing.out(Easing.back(2.2)));
  const ALE = 2;

  // 2) Panou: „am intrat în primul ONG, în clasa a șasea”
  const p2 = pop(f, c('door'), c('b1In'));
  const open = ease(f, c('door') + 6, 14, Easing.inOut(Easing.cubic));
  const walkIn = ease(f, c('door') + 4, Math.max(c('ong') - c('door') + 6, 20), Easing.inOut(Easing.cubic));
  const ong = pop(f, c('ong'), c('b1In'));
  const grade = pop(f, c('grade'), c('b1In'));

  // 3) B-roll: zilele colegiului
  const b1 = [c('b1In'), c('b1Out')];
  const banal = pop(f, b1[0] + 6, b1[1]);
  const build = ease(f, c('banal') - 4, 18);
  const days = pop(f, c('days'), b1[1]);
  const school = pop(f, c('school'), b1[1]);

  // 4) Panou: oul aruncat în perete
  const pE = pop(f, c('b1Out') + 2, c('pEOut'));
  const fly = ease(f, c('throw'), Math.max(c('splat') - c('throw'), 8), Easing.linear);
  const splat = ease(f, c('splat'), 6, Easing.out(Easing.back(2)));

  // 5) B-roll: concursul, pancarta, cel mai înalt nivel
  const b2 = [c('b2In'), c('b2Out')];
  const pan = ease(f, c('board'), 14, Easing.out(Easing.back(1.4)));
  const contest = pop(f, c('contest'), b2[1]);
  const most = pop(f, c('most'), b2[1]);
  const high = ease(f, c('high'), 12);
  // aruncări: [momentul, nivelul atins (0–4), cine aruncă]
  const throws: [number, number, number][] = [
    [c('contest') + 2, 1, 0], [c('contest') + 10, 2, 1], [c('most') - 4, 2, 0], [c('most') + 4, 3, 1], [c('most') + 12, 3, 0], [c('high') - 14, 4, 1],
  ];
  const LV = (lv: number) => 1130 - lv * 130 - 65; // mijlocul nivelului
  const shakeB = throws.reduce((a, [t]) => a + (f >= t + 12 && f < t + 18 ? Math.sin((f - t - 12) * 2.4) * 5 * (1 - (f - t - 12) / 6) : 0), 0);

  // 6) Panou: de acolo a început toată nebunia → voluntariatul → foarte multe comunități
  const pC = pop(f, c('start'), c('end'));
  const crack = ease(f, c('start') + 6, 14);
  const boom = ease(f, c('boom'), 18, Easing.out(Easing.cubic));
  const vol = pop(f, c('vol'), c('end'));
  const comm = ease(f, c('comm'), 16, Easing.out(Easing.back(1.6)));
  const DOTS = 14;

  return (
    <>
      <ImpactBurst f={f} />

      {p1.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={320} opacity={p1.opacity} scale={p1.scale}>
          <svg width={W} height={320} style={{position: 'absolute', left: 0, top: 0}}>
            {/* tabla clasei */}
            {board.opacity > 0 && (
              <g opacity={board.opacity} transform={`translate(165 160) scale(${board.scale}) translate(-165 -160)`}>
                <rect x={36} y={80} width={258} height={160} rx={10} fill="rgba(30,8,70,0.85)" stroke={C.yellow} strokeWidth={8} />
                <line x1={70} y1={250} x2={260} y2={250} stroke={C.yellow} strokeWidth={8} strokeLinecap="round" />
              </g>
            )}
            {/* șase Alexandre */}
            {Array.from({length: 6}, (_, i) => {
              const at = six + i * 3;
              if (f < at) return null;
              const p = pop(f, at);
              const isAle = i === ALE;
              const s = 0.78 * Math.min(p.scale, 1.06) * (isAle ? 1 + 0.22 * diff : 1);
              const lift = isAle ? -26 * diff : 0;
              return (
                <g key={i} opacity={p.opacity * (isAle ? 1 : 1 - 0.55 * Math.min(diff, 1))}>
                  <Person cx={370 + i * 88} cy={214 + lift} color={isAle && diff > 0 ? C.yellow : C.white} s={s} />
                </g>
              );
            })}
          </svg>
          {board.opacity > 0 && (
            <div style={{position: 'absolute', left: 36, width: 258, top: 118, textAlign: 'center', opacity: board.opacity, fontFamily: T.font.fun,
              fontWeight: 800, fontSize: 52, color: C.white, lineHeight: 1}}>clasa<br />I–IV</div>
          )}
          {f >= six + 15 && (
            <Centered x={590} y={292} opacity={pop(f, six + 15).opacity * (diff > 0 ? 0.6 : 1)}>
              <span style={pill(C.white, C.violet, 32)}>șase Alexandre</span></Centered>
          )}
          {diff > 0 && <Centered x={370 + ALE * 88} y={46} opacity={Math.min(diff, 1)} scale={diff}>
            <span style={pill(C.yellow, C.violet, 40)}>Ale</span></Centered>}
        </Panel>
      )}

      {f >= c('fun') && f < c('p1Out') && (
        <Centered x={B.left + 150} y={B.top + 44} opacity={pop(f, c('fun'), c('p1Out')).opacity} scale={pop(f, c('fun'), c('p1Out')).scale} rot={-7}>
          <span style={pill(C.pink, C.white, 38)}>fun fact</span></Centered>
      )}

      {p2.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={300} opacity={p2.opacity} scale={p2.scale}>
          <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 0}}>
            {/* ușa: lumina din spate, cadrul, foaia care se deschide */}
            <rect x={470} y={70} width={150} height={210} fill={C.yellow} opacity={0.25 + 0.6 * open} />
            <g transform={`translate(470 0) scale(${1 - 0.78 * open} 1) translate(-470 0)`}>
              <rect x={470} y={70} width={150} height={210} fill={C.indigo} />
              <circle cx={598} cy={180} r={8} fill={C.yellow} />
            </g>
            <rect x={462} y={62} width={166} height={226} rx={6} fill="none" stroke={C.white} strokeWidth={10} />
            <line x1={60} y1={290} x2={830} y2={290} stroke="rgba(255,255,255,0.4)" strokeWidth={4} />
            {walkIn < 0.98 && (
              <g opacity={1 - interpolate(walkIn, [0.8, 0.98], [0, 1], clamp)}>
                <Person cx={140 + 405 * walkIn} cy={244 + Math.abs(Math.sin(walkIn * Math.PI * 6)) * -8} color={C.cyan} s={0.85} />
              </g>
            )}
          </svg>
          {ong.opacity > 0 && <Centered x={545} y={30} opacity={ong.opacity} scale={ong.scale}><span style={pill(C.yellow, C.violet, 40)}>primul ONG</span></Centered>}
          {grade.opacity > 0 && <Centered x={230} y={150} opacity={grade.opacity} scale={grade.scale} rot={-4}><div style={plate(56, C.pink, C.white)}>clasa a VI-a</div></Centered>}
        </Panel>
      )}

      <BRoll f={f} a={b1[0]} b={b1[1]}>
        {banal.opacity > 0 && <Centered x={540} y={340} opacity={banal.opacity} scale={banal.scale}><div style={plate(72, C.white, C.violet)}>o chestie foarte banală</div></Centered>}
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <line x1={90} y1={1250} x2={990} y2={1250} stroke="rgba(255,255,255,0.5)" strokeWidth={6} />
          {build > 0 && (
            <g opacity={Math.min(build * 1.5, 1)} transform={`translate(540 1250) scale(1 ${build}) translate(-540 -1250)`}>
              {/* clădirea școlii (schemă) */}
              <path d="M 170 760 L 540 600 L 910 760 Z" fill={C.indigo} stroke={C.white} strokeWidth={8} strokeLinejoin="round" />
              <rect x={200} y={760} width={680} height={490} fill="rgba(255,255,255,0.10)" stroke={C.white} strokeWidth={8} />
              {[0, 1, 2].map((r) => [0, 1, 2, 3].map((k) => (
                (r === 2 && (k === 1 || k === 2)) ? null :
                  <rect key={`${r}-${k}`} x={250 + k * 155} y={800 + r * 140} width={110} height={96} rx={6} fill="rgba(158,253,255,0.25)" stroke={C.white} strokeWidth={5} />
              )))}
              <rect x={470} y={1080} width={140} height={170} rx={8} fill={C.violet} stroke={C.white} strokeWidth={6} />
            </g>
          )}
          {/* ghirlanda zilelor colegiului */}
          {days.opacity > 0 && <g opacity={days.opacity}>
            <path d="M 200 770 Q 540 860 880 770" fill="none" stroke={C.white} strokeWidth={4} />
            {Array.from({length: 11}, (_, i) => {
              const t = (i + 0.5) / 11;
              const x = 200 + 680 * t;
              const y = 770 + 4 * 90 * t * (1 - t);
              const sw = Math.sin((f - c('days')) / 7 + i) * 6;
              const k = Math.min(1, Math.max(0, (f - c('days') - i) / 6));
              return <path key={i} d={`M ${x - 22} ${y} L ${x + 22} ${y} L ${x + sw} ${y + 46 * k} Z`} fill={[C.pink, C.yellow, C.cyan][i % 3]} />;
            })}
            {Array.from({length: 18}, (_, i) => {
              const t = (f - c('days')) / 30;
              const x = 140 + ((i * 137) % 800);
              const y = 560 + ((i * 89) % 160) + t * (60 + (i % 5) * 30);
              return <rect key={i} x={x} y={y} width={14} height={8} rx={2} fill={[C.yellow, C.pink, C.cyan, C.white][i % 4]}
                transform={`rotate(${(i * 47 + f * 6) % 360} ${x + 7} ${y + 4})`} opacity={Math.max(0, 1 - t * 0.4)} />;
            })}
          </g>}
          {school.opacity > 0 && <g opacity={school.opacity}><Person cx={400} cy={1210} color={C.yellow} s={0.95 * Math.min(school.scale, 1.06)} /></g>}
        </svg>
        {days.opacity > 0 && <Centered x={540} y={520} opacity={days.opacity} scale={days.scale}><div style={plate(78)}>zilele colegiului</div></Centered>}
        {school.opacity > 0 && <Centered x={400} y={1060} opacity={school.opacity} scale={school.scale}><span style={pill(C.yellow, C.violet, 34)}>liceul ei</span></Centered>}
        <Illustrative x={760} y={200} />
      </BRoll>

      {pE.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={290} opacity={pE.opacity} scale={pE.scale}>
          <svg width={W} height={290} style={{position: 'absolute', left: 0, top: 0}}>
            {/* zidul */}
            {Array.from({length: 5}, (_, r) => Array.from({length: 3}, (_, k) => {
              const x = 560 + k * 100 - (r % 2 ? 50 : 0);
              const xa = Math.max(x, 560), xb = Math.min(x + 94, 850);
              return <rect key={`${r}-${k}`} x={xa} y={20 + r * 52} width={xb - xa} height={46} rx={5} fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.45)" strokeWidth={3} />;
            }))}
            <Person cx={120} cy={230} color={C.cyan} s={0.95} />
            {fly > 0 && fly < 1 && <FlyingEgg x0={170} y0={150} x1={690} y1={120} k={fly} h={110} s={1.3} />}
            {f < c('throw') && <g transform="translate(176 150) scale(0.7)"><path d={EGG} fill={C.white} stroke={C.violet} strokeWidth={4} /></g>}
            {splat > 0 && <Splat x={690} y={120} k={splat} r={58} seed={2} />}
          </svg>
        </Panel>
      )}
      {pE.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 300} opacity={pE.opacity} />}

      <BRoll f={f} a={b2[0]} b={b2[1]}>
        {contest.opacity > 0 && <Centered x={540} y={330} opacity={contest.opacity} scale={contest.scale}><div style={plate(96)}>concurs</div></Centered>}
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {/* pancarta mare cu niveluri */}
          {pan > 0 && (
            <g transform={`translate(${shakeB} 0) translate(540 1130) scale(${Math.min(pan, 1.04)}) translate(-540 -1130)`}>
              <rect x={300} y={470} width={480} height={660} rx={14} fill="rgba(255,255,255,0.12)" stroke={C.white} strokeWidth={10} />
              {[1, 2, 3, 4].map((lv) => <line key={lv} x1={300} y1={1130 - lv * 130} x2={780} y2={1130 - lv * 130} stroke="rgba(255,255,255,0.45)" strokeWidth={4} strokeDasharray="18 14" />)}
              {[0, 1, 2, 3, 4].map((lv) => (
                <text key={lv} x={330} y={LV(lv) + 16} fontFamily={T.font.display} fontWeight={900} fontSize={48} fill={lv === 4 ? C.yellow : 'rgba(255,255,255,0.7)'}>{lv + 1}</text>
              ))}
              {throws.map(([t, lv, who], i) => f >= t + 12 && <Splat key={i} x={who ? 640 + (i % 2) * 40 : 470 + (i % 3) * 30} y={LV(lv)} k={ease(f, t + 12, 6, Easing.out(Easing.back(2)))} r={40} seed={i + 1} />)}
            </g>
          )}
          {/* cei care aruncă */}
          {pan > 0 && <>
            <Person cx={170} cy={1250} color={C.cyan} s={1.1} />
            <Person cx={900} cy={1250} color={C.pink} s={1.1} />
          </>}
          {throws.map(([t, lv, who], i) => {
            const k = interpolate(f, [t, t + 12], [0, 1], clamp);
            if (k <= 0 || k >= 1) return null;
            const x0 = who ? 880 : 200, x1 = who ? 640 + (i % 2) * 40 : 470 + (i % 3) * 30;
            return <FlyingEgg key={i} x0={x0} y0={1120} x1={x1} y1={LV(lv)} k={k} h={120} s={1.1} />;
          })}
          {high > 0 && <>
            <Draw d="M 830 1100 L 830 540" k={high} stroke={C.yellow} w={12} />
            {high > 0.95 && <path d="M 806 572 L 830 536 L 854 572" stroke={C.yellow} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </>}
        </svg>
        {most.opacity > 0 && <Centered x={540} y={1200} opacity={most.opacity} scale={most.scale}><span style={pill(C.white, C.violet, 40)}>cele mai multe</span></Centered>}
        {high > 0 && <Centered x={540} y={436} opacity={Math.min(high, 1)} scale={interpolate(high, [0, 1], [0.8, 1], clamp)}>
          <span style={pill(C.yellow, C.violet, 40)}>cel mai înalt nivel</span></Centered>}
        <Illustrative x={760} y={200} />
      </BRoll>

      {pC.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={320} opacity={pC.opacity} scale={pC.scale}>
          <svg width={W} height={320} style={{position: 'absolute', left: 0, top: 0}}>
            {/* comunitățile care ies din ou */}
            {boom > 0 && Array.from({length: DOTS}, (_, i) => {
              const a = (i / DOTS) * Math.PI * 2 + 0.3;
              const ring = i % 2 ? 1 : 0.78;
              const extra = i >= 8 ? comm : 1;
              const r = (130 + 150 * ring) * boom;
              const x = 444 + Math.cos(a) * r * 1.35;
              const y = 160 + Math.sin(a) * r * 0.42;
              return <circle key={i} cx={x} cy={y} r={(12 + (i % 3) * 5) * Math.min(extra, 1.1)} fill={[C.yellow, C.cyan, C.pink, C.white][i % 4]}
                opacity={i >= 8 && comm <= 0 ? 0 : 0.95} />;
            })}
            {boom > 0 && boom < 1 && Array.from({length: 12}, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <line key={i} x1={444 + Math.cos(a) * (60 + 120 * boom)} y1={160 + Math.sin(a) * (60 + 120 * boom)} x2={444 + Math.cos(a) * (90 + 140 * boom)}
                y2={160 + Math.sin(a) * (90 + 140 * boom)} stroke={C.yellow} strokeWidth={8} strokeLinecap="round" opacity={1 - boom} />;
            })}
            {/* oul: întreg, crăpat, apoi cojile zboară */}
            {boom <= 0 ? (
              <g transform="translate(444 160) scale(1.6)">
                <path d={EGG} fill={C.white} stroke={C.violet} strokeWidth={3} />
                <Draw d="M -34 0 L -18 -10 L -6 6 L 8 -8 L 20 6 L 34 -4" k={crack} stroke={C.violet} w={4} />
              </g>
            ) : (
              <g opacity={1 - boom}>
                <g transform={`translate(${444 - 120 * boom} ${160 - 60 * boom}) rotate(${-40 * boom}) scale(1.6)`}>
                  <path d="M -36 0 C -38 -24 -24 -46 0 -46 C 24 -46 38 -24 36 0 L 20 6 L 8 -8 L -6 6 L -18 -10 Z" fill={C.white} />
                </g>
                <g transform={`translate(${444 + 120 * boom} ${160 + 50 * boom}) rotate(${40 * boom}) scale(1.6)`}>
                  <path d="M -36 0 L -18 -10 L -6 6 L 8 -8 L 20 6 L 36 0 C 34 30 20 44 0 44 C -20 44 -34 30 -36 0 Z" fill={C.white} />
                </g>
              </g>
            )}
          </svg>
          {vol.opacity > 0 && <Centered x={444} y={160} opacity={vol.opacity} scale={vol.scale}><div style={plate(70)}>voluntariatul</div></Centered>}
          {comm > 0 && <Centered x={444} y={290} opacity={Math.min(comm, 1)}><span style={pill(C.white, C.violet, 36)}>foarte multe comunități</span></Centered>}
        </Panel>
      )}
      {pC.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 330} opacity={pC.opacity} />}
    </>
  );
};

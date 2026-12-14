import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {BRoll, HEART, Illustrative, Panel, Person} from '../components/kit';
import {Centered, clamp, Draw, ease, Eye, ImpactBurst, pill, plate, TopPerson} from '../components/fx';
import {T} from '../tokens';
import type {OverlayProps} from '../types';
import {fr, pop} from '../util';

const C = T.color;
const B = T.band;
const W = B.right - B.left;

// Camera văzută de sus: colțuri și „realitatea” din mijloc
const X0 = 150, Y0 = 430, S = 780;
const TL = {x: X0 + 80, y: Y0 + 80}, TR = {x: X0 + S - 80, y: Y0 + 80}, BL = {x: X0 + 80, y: Y0 + S - 80}, BR = {x: X0 + S - 90, y: Y0 + S - 90};
const MID = {x: X0 + S / 2, y: Y0 + S / 2};
const D = 135; // jumătate din diagonala rombului
const N = {x: MID.x, y: MID.y - D}, E = {x: MID.x + D, y: MID.y}, So = {x: MID.x, y: MID.y + D}, Wp = {x: MID.x - D, y: MID.y};
const CLUSTER = [[0, 0], [-84, -14], [-27, -81], [40, -70], [-95, -95], [14, -150], [-150, -40]];
const cone = (o: {x: number; y: number}, a: {x: number; y: number}, b: {x: number; y: number}) => `M ${o.x} ${o.y} L ${a.x} ${a.y} L ${b.x} ${b.y} Z`;
const FLASK = 'M -20 -72 V -22 L -68 56 Q -74 72 -56 72 H 56 Q 74 72 68 56 L 20 -22 V -72 Z';
const BRICK_H = 64, BRICK_W = 150;

// Reel 12 — „Mergi în celălalt colț”
export const R12: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();
  const c = (n: string) => fr(cue(n));

  // 1) Panou: „o comunitate este … punctul cel mai mic la care se poate testa inovația”
  const p0 = pop(f, c('p0In'), c('p0Out'));
  const small = ease(f, c('small'), 14, Easing.inOut(Easing.cubic));
  const test = ease(f, c('test'), 12, Easing.out(Easing.back(2)));
  const inov = pop(f, c('inov'), c('p0Out'));

  // 2) B-roll: camera, punctul de vedere al comunității și membrii din colț
  const r1 = [c('b1In'), c('b1Out')];
  const r2 = [c('b1bIn'), c('b1bOut')];
  const inRoom2 = f >= r2[0];
  const room = inRoom2 ? 1 : ease(f, r1[0], 16);
  const diamond = inRoom2 ? {opacity: 1, scale: 1} : pop(f, r1[0] + 10, r2[1]);
  const view = inRoom2 ? 1 : ease(f, c('view'), 12, Easing.out(Easing.back(2)));
  const members = c('members');
  const walk = ease(f, c('walk'), 24, Easing.inOut(Easing.cubic));
  const newView = ease(f, c('newView'), 12);
  const reveal = ease(f, c('reveal'), 14);
  const persp = pop(f, c('newView'), r2[1]);
  const walkers = [
    {from: {x: BR.x - 84, y: BR.y - 14}, to: TR, col: C.cyan},
    {from: {x: BR.x - 95, y: BR.y - 95}, to: BL, col: C.pink},
  ];

  // 3) Panou: „nu e că o să fim împotriva comunității … pe care ne sprijinim”
  const pF = pop(f, c('against') - 6, c('pFOut'));
  const against = ease(f, c('against'), 8);
  const strike = ease(f, c('against') + 10, 8);
  const support = ease(f, c('support'), 14, Easing.out(Easing.back(1.6)));

  // 4) B-roll: zidul, riduri, fisuri, reparat
  const b2 = [c('b2In'), c('b2Out')];
  const head2 = pop(f, b2[0] + 4, b2[1]);
  const wrinkles = ease(f, c('wrinkles'), 16);
  const crack = ease(f, c('cracks'), 16, Easing.inOut(Easing.cubic));
  const repair = pop(f, c('repair'), b2[1]);
  const shakeX = f >= c('cracks') && f < c('cracks') + 8 ? Math.sin((f - c('cracks')) * 2.6) * 9 * (1 - (f - c('cracks')) / 8) : 0;

  // 5) Panou: „ceilalți nu le văd pentru că au un singur unghi”
  const pG = pop(f, b2[1], c('end'));
  const others = pop(f, c('others'), c('end'));
  const angle = ease(f, c('angle'), 12);

  const roomState = (show2: boolean) => (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <Draw d={`M ${X0} ${Y0} H ${X0 + S} V ${Y0 + S} H ${X0} Z`} k={room} stroke={C.white} w={12} fill="rgba(255,255,255,0.06)" />
      {/* conul comunității: din colțul de sus-stânga și din colțul membrilor, pe aceeași diagonală */}
      {view > 0 && <path d={cone(TL, {x: N.x - 30, y: N.y - 10}, {x: Wp.x - 10, y: Wp.y - 30})} fill={C.white} opacity={0.16 * Math.min(view, 1)} />}
      {f >= members + 8 && <path d={cone({x: BR.x - 40, y: BR.y - 40}, {x: E.x + 10, y: E.y + 30}, {x: So.x + 30, y: So.y + 10})} fill={C.white}
        opacity={0.12 * ease(f, members + 8, 10)} />}
      {show2 && newView > 0 && <>
        <path d={cone(TR, {x: N.x + 30, y: N.y - 10}, {x: E.x + 10, y: E.y - 30})} fill={C.cyan} opacity={0.22 * newView} />
        <path d={cone(BL, {x: Wp.x - 10, y: Wp.y + 30}, {x: So.x - 30, y: So.y + 10})} fill={C.pink} opacity={0.22 * newView} />
      </>}
      {/* realitatea: rombul din mijloc */}
      {diamond.opacity > 0 && (
        <g opacity={diamond.opacity} transform={`translate(${MID.x} ${MID.y}) scale(${Math.min(diamond.scale, 1.06)}) translate(${-MID.x} ${-MID.y})`}>
          <path d={`M ${N.x} ${N.y} L ${E.x} ${E.y} L ${So.x} ${So.y} L ${Wp.x} ${Wp.y} Z`} fill="rgba(40,10,90,0.7)" />
          <line x1={Wp.x} y1={Wp.y} x2={N.x} y2={N.y} stroke={C.yellow} strokeWidth={14} strokeLinecap="round" />
          <line x1={E.x} y1={E.y} x2={So.x} y2={So.y} stroke={C.yellow} strokeWidth={14} strokeLinecap="round" />
          <line x1={N.x} y1={N.y} x2={E.x} y2={E.y} stroke={show2 && reveal > 0 ? C.cyan : C.white} strokeWidth={14} strokeLinecap="round"
            opacity={0.25 + 0.75 * (show2 ? reveal : 0)} />
          <line x1={So.x} y1={So.y} x2={Wp.x} y2={Wp.y} stroke={show2 && reveal > 0 ? C.pink : C.white} strokeWidth={14} strokeLinecap="round"
            opacity={0.25 + 0.75 * (show2 ? reveal : 0)} />
          {show2 && reveal > 0 && <>
            <Draw d={`M ${N.x + 30} ${N.y + 30} l 18 6 l -4 18 l 20 8 l -2 16`} k={reveal} stroke={C.cyan} w={6} />
            <Draw d={`M ${Wp.x + 34} ${Wp.y + 34} l -6 20 l 18 4 l -6 22`} k={reveal} stroke={C.pink} w={6} />
          </>}
        </g>
      )}
      {view > 0 && <Eye x={TL.x} y={TL.y} s={1.9 * view} />}
      {CLUSTER.map(([dx, dy], i) => {
        const at = members + i * 3;
        if (f < at) return null;
        const isWalker = show2 && (i === 1 || i === 4);
        if (isWalker) return null;
        const p = inRoom2 ? {opacity: 1, scale: 1} : pop(f, at, r2[1]);
        return <g key={i} opacity={p.opacity}><TopPerson x={BR.x + dx} y={BR.y + dy} color={C.white} s={1.8 * Math.min(p.scale, 1.06)} /></g>;
      })}
      {show2 && walkers.map((w, i) => {
        const x = w.from.x + (w.to.x - w.from.x) * walk;
        const y = w.from.y + (w.to.y - w.from.y) * walk;
        const bob = Math.sin(walk * Math.PI * 8) * 6 * (walk > 0 && walk < 1 ? 1 : 0);
        return <TopPerson key={i} x={x} y={y + bob} color={w.col} s={1.9} />;
      })}
    </svg>
  );

  return (
    <>
      <ImpactBurst f={f} />

      {p0.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={310} opacity={p0.opacity} scale={p0.scale}>
          <svg width={W} height={310} style={{position: 'absolute', left: 0, top: 0}}>
            <circle cx={200} cy={140} r={110 - 84 * small} fill={C.yellow} opacity={0.9} />
            {[0, 1, 2, 3, 4].map((i) => {
              const a = (i / 5) * Math.PI * 2;
              const r = 60 * (1 - small);
              return <circle key={i} cx={200 + Math.cos(a) * r} cy={140 + Math.sin(a) * r} r={14 * (1 - small) + 0.01} fill={C.violet} />;
            })}
            {test > 0 && <Draw d="M 290 140 L 540 140" k={test} stroke={C.white} w={10} />}
            {test > 0.95 && <path d="M 540 140 l -26 -20 m 26 20 l -26 20" stroke={C.white} strokeWidth={10} strokeLinecap="round" />}
            {test > 0 && (
              <g transform={`translate(680 150) scale(${1.15 * test})`}>
                <path d={FLASK} fill="rgba(255,255,255,0.15)" stroke={C.white} strokeWidth={6} />
                <path d="M -50 30 L 50 30 L 66 58 Q 70 70 56 70 H -56 Q -70 70 -66 58 Z" fill={C.cyan} />
                {[0, 1, 2, 3].map((i) => {
                  const k = ((f - c('test')) / 26 + i / 4) % 1;
                  return <circle key={i} cx={-18 + i * 12} cy={50 - 130 * k} r={6 + 4 * k} fill={C.cyan} opacity={1 - k} />;
                })}
              </g>
            )}
          </svg>
          <div style={{position: 'absolute', left: 200 - 160, width: 320, textAlign: 'center', top: small > 0.5 ? 190 : 250, fontFamily: T.font.body,
            fontWeight: 800, fontSize: small > 0.5 ? 36 : 34, color: C.yellow, lineHeight: 1.1}}>
            {small > 0.5 ? <>punctul<br />cel mai mic</> : 'comunitate'}
          </div>
          {inov.opacity > 0 && <Centered x={680} y={268} opacity={inov.opacity} scale={inov.scale}><span style={pill(C.cyan, C.violet, 36)}>inovația</span></Centered>}
        </Panel>
      )}
      {p0.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 320} opacity={p0.opacity} />}

      <BRoll f={f} a={r1[0]} b={r1[1]}>
        {roomState(false)}
        {view > 0 && <Centered x={TL.x + 270} y={TL.y - 4} opacity={Math.min(view, 1)}><span style={pill(C.white, C.violet, 34)}>cum vede comunitatea</span></Centered>}
        {f >= members && <Centered x={BR.x - 160} y={Y0 + S + 50} opacity={pop(f, members + 4, r1[1]).opacity}>
          <span style={pill(C.yellow, C.violet, 36)}>toți membrii, în celălalt colț</span></Centered>}
        <Illustrative x={760} y={200} />
      </BRoll>

      <BRoll f={f} a={r2[0]} b={r2[1]}>
        {roomState(true)}
        {persp.opacity > 0 && <Centered x={540} y={330} opacity={persp.opacity} scale={persp.scale}><div style={plate(80)}>schimbăm perspectiva</div></Centered>}
        {walk > 0.9 && <>
          <Centered x={TR.x - 10} y={TR.y + 84}><span style={pill(C.cyan, C.violet, 36)}>noi</span></Centered>
          <Centered x={BL.x + 10} y={BL.y - 80}><span style={pill(C.pink, C.white, 36)}>noi</span></Centered>
        </>}
        {reveal > 0 && <Centered x={MID.x} y={MID.y + D + 56} opacity={Math.min(reveal, 1)}><span style={pill(C.white, C.violet, 36)}>realitatea</span></Centered>}
        <Illustrative x={760} y={200} />
      </BRoll>

      {pF.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={300} opacity={pF.opacity} scale={pF.scale}>
          <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 0}}>
            <Person cx={170} cy={210} color={C.cyan} s={1} />
            {[600, 700, 800].map((x, i) => <Person key={i} cx={x} cy={210} color={C.white} s={0.85} />)}
            {support > 0 && <>
              <Draw d="M 240 150 Q 444 0 620 150" k={Math.min(support, 1)} stroke={C.yellow} w={9} />
              <g transform={`translate(430 82) scale(${2 * Math.min(support, 1.1)})`}><path d={HEART} fill={C.pink} /></g>
            </>}
          </svg>
          <div style={{position: 'absolute', left: 170 - 60, width: 120, textAlign: 'center', top: 254, fontFamily: T.font.body, fontWeight: 800,
            fontSize: 30, color: C.cyan}}>noi</div>
          {against > 0 && (
            <Centered x={410} y={support > 0 ? 250 : 120} opacity={support > 0 ? 0.55 : against}>
              <div style={{position: 'relative'}}>
                <span style={pill(C.pink, C.white, 40)}>împotriva</span>
                <div style={{position: 'absolute', left: -8, top: '50%', height: 7, width: `${(strike * 100) + 4}%`, background: C.white,
                  transform: 'rotate(-6deg)', borderRadius: 4}} />
              </div>
            </Centered>
          )}
          {support > 0 && <Centered x={700} y={60} opacity={Math.min(support, 1)}><span style={pill(C.yellow, C.violet, 34)}>ne sprijinim</span></Centered>}
        </Panel>
      )}
      {pF.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 310} opacity={pF.opacity} />}

      <BRoll f={f} a={b2[0]} b={b2[1]}>
        {head2.opacity > 0 && <Centered x={540} y={330} opacity={head2.opacity} scale={head2.scale}><div style={plate(80)}>o altă perspectivă</div></Centered>}
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <g transform={`translate(${shakeX} 0)`}>
            {Array.from({length: 9}, (_, r) => Array.from({length: 8}, (_, k) => {
              const x = 90 + k * BRICK_W - (r % 2 ? BRICK_W / 2 : 0);
              const y = 560 + r * BRICK_H;
              const xa = Math.max(x, 90), xb = Math.min(x + BRICK_W - 8, 990);
              if (xb - xa < 20) return null;
              return <rect key={`${r}-${k}`} x={xa} y={y} width={xb - xa} height={BRICK_H - 8} rx={6} fill="rgba(255,255,255,0.10)"
                stroke="rgba(255,255,255,0.35)" strokeWidth={3} />;
            }))}
            {/* lumina din alt unghi */}
            <path d="M 900 1190 L 170 640 L 560 1100 Z" fill={C.cyan} opacity={0.14 * ease(f, b2[0] + 6, 14)} />
            {wrinkles > 0 && [0, 1, 2].map((i) => (
              <Draw key={i} d={`M ${200 + i * 130} ${690 + i * 100} q 22 -16 44 0 t 44 0 t 44 0 t 44 0`} k={wrinkles} stroke={C.white} w={8} />
            ))}
            {crack > 0 && <>
              <Draw d="M 330 590 L 372 680 L 338 760 L 420 850 L 386 940 L 470 1040 L 452 1130" k={crack} stroke={C.pink} w={12} />
              <Draw d="M 420 850 L 500 830 M 338 760 L 280 790" k={crack} stroke={C.pink} w={8} />
            </>}
            {repair.opacity > 0 && (
              <g transform={`translate(400 880) rotate(-24) scale(${Math.min(repair.scale, 1.08)})`} opacity={repair.opacity}>
                <rect x={-120} y={-34} width={240} height={68} rx={20} fill={C.yellow} />
                <rect x={-40} y={-34} width={80} height={68} fill="#FFF3A8" />
                {[-24, 0, 24].map((dx) => <circle key={dx} cx={dx} cy={0} r={4} fill={C.violet} opacity={0.5} />)}
              </g>
            )}
          </g>
          <Person cx={900} cy={1240} color={C.cyan} s={1.3} />
        </svg>
        {wrinkles > 0 && <Centered x={250} y={470} opacity={Math.min(wrinkles, 1)}><span style={pill(C.white, C.violet, 36)}>riduri</span></Centered>}
        {crack > 0 && <Centered x={470} y={470} opacity={Math.min(crack * 2, 1)}><span style={pill(C.pink, C.white, 36)}>fisuri</span></Centered>}
        {repair.opacity > 0 && <Centered x={760} y={470} opacity={repair.opacity} scale={repair.scale}><span style={pill(C.yellow, C.violet, 36)}>trebuie reparate</span></Centered>}
        <Illustrative x={760} y={200} />
      </BRoll>

      {pG.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={300} opacity={pG.opacity} scale={pG.scale}>
          <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 0}}>
            {/* zidul cu fisura */}
            {[0, 1, 2, 3].map((r) => <rect key={r} x={700} y={30 + r * 62} width={140} height={54} rx={6} fill="rgba(255,255,255,0.14)"
              stroke="rgba(255,255,255,0.4)" strokeWidth={3} />)}
            <path d="M 760 160 L 784 200 L 762 230 L 790 270" stroke={C.pink} strokeWidth={8} fill="none" opacity={0.85} strokeLinecap="round" />
            {/* un singur con, îngust, care trece pe lângă fisură */}
            <path d="M 300 120 L 700 50 L 700 110 Z" fill={C.white} opacity={0.22 * pG.opacity} />
            {[130, 200, 270].map((x, i) => <Person key={i} cx={x} cy={200} color={C.white} s={0.85} />)}
            {angle > 0 && <Draw d="M 380 106 A 80 80 0 0 0 376 92" k={angle} stroke={C.yellow} w={8} />}
            {angle > 0 && <Draw d="M 300 120 L 700 50 M 300 120 L 700 110" k={angle} stroke={C.yellow} w={4} />}
          </svg>
          {others.opacity > 0 && <Centered x={200} y={270} opacity={others.opacity}><span style={pill(C.white, C.violet, 32)}>ceilalți</span></Centered>}
          {angle > 0 && <Centered x={500} y={210} opacity={Math.min(angle, 1)} scale={interpolate(angle, [0, 1], [0.8, 1], clamp)}>
            <span style={pill(C.yellow, C.violet, 38)}>un singur unghi</span></Centered>}
        </Panel>
      )}
      {pG.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 310} opacity={pG.opacity} />}
    </>
  );
};

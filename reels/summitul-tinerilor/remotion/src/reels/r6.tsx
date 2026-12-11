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
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// poziții fixe (determinist): bulele „grupulețe / activități / zone” care se înmulțesc
const SPOTS = [
  [120, 110, 56], [300, 70, 44], [470, 120, 60], [650, 80, 46], [790, 150, 50],
  [200, 260, 48], [390, 280, 40], [570, 250, 54], [740, 290, 44],
];
const COLORS = [C.cyan, C.yellow, C.pink, C.white, C.cyan, C.pink, C.yellow, C.white, C.pink];

// Reel 6 — „Trebuie să fiu în toate comunitățile?”
export const R6: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();
  const t0 = [fr(cue('groups')), fr(cue('acts')), fr(cue('zones'))];
  const named = fr(cue('namedIn'));
  const ov = fr(cue('over'));
  const give = fr(cue('give'));
  const learn = fr(cue('learn'));
  const end = fr(cue('end'));
  const cool = fr(cue('cool'));
  const merge = interpolate(f, [give - 4, give + 10], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const shake = f >= ov ? 2.4 : 1;
  const wob = (i: number) => Math.sin(f / 6 + i * 1.7) * 4 * shake;

  const p1 = pop(f, t0[0], named); // bulele anonime
  const p2 = pop(f, named, end); // comunitățile cu nume
  const names = [
    {k: 'debate', text: 'debate', x: 190, y: 120, c: C.cyan},
    {k: 'red', text: 'Crucea Roșie', x: 470, y: 220, c: C.pink},
    {k: 'design', text: 'graphic design', x: 670, y: 110, c: C.yellow},
  ];
  const boxes = [
    {at: give, text: 'ce poți să dai', bg: C.yellow, x: 24},
    {at: learn, text: 'ce poți să înveți', bg: C.cyan, x: W - 24 - 380},
  ];

  return (
    <>
      {/* 1) bulele se înmulțesc odată cu „grupulețe, activități, zone”, apoi apare „overwhelming” */}
      {p1.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={H} opacity={p1.opacity} scale={p1.scale}>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            {SPOTS.map(([x, y, r], i) => {
              const a = pop(f, t0[Math.floor(i / 3)] + (i % 3) * 3, named);
              if (a.opacity <= 0) return null;
              return <circle key={i} cx={x + wob(i)} cy={y + wob(i + 3)} r={r * Math.min(a.scale, 1.07)} fill={COLORS[i]}
                fillOpacity={0.9} stroke={C.violet} strokeWidth={4} opacity={a.opacity} />;
            })}
          </svg>
          {(() => {
            const m = pop(f, ov, named);
            const fill = interpolate(f, [ov, ov + 30], [0.1, 1], {...clamp, easing: Easing.out(Easing.cubic)});
            return m.opacity > 0 ? (
              <div style={{position: 'absolute', left: 190, top: 120, opacity: m.opacity, transform: `rotate(-3deg) scale(${m.scale})`,
                background: C.violet, borderRadius: 8, padding: '8px 22px 16px', boxShadow: '0 10px 30px rgba(17,17,17,0.35)'}}>
                <div style={{fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic', fontSize: 72, color: C.white,
                  textTransform: 'uppercase', lineHeight: 1}}>overwhelming</div>
                <div style={{marginTop: 10, height: 16, width: 440, background: 'rgba(255,255,255,0.25)', borderRadius: 8}}>
                  <div style={{height: 16, width: 440 * fill, background: C.pink, borderRadius: 8}} />
                </div>
              </div>
            ) : null;
          })()}
        </Panel>
      )}

      {/* 2) bulele primesc nume; 3) se strâng în „ce poți să dai” + „ce poți să înveți” */}
      {p2.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={H} opacity={p2.opacity} scale={p2.scale}>
          {names.map((n) => {
            const a = pop(f, fr(cue(n.k)), end);
            if (a.opacity <= 0 || merge >= 1) return null;
            const x = interpolate(merge, [0, 1], [n.x, W / 2]);
            const y = interpolate(merge, [0, 1], [n.y, 150]);
            return (
              <div key={n.k} style={{position: 'absolute', left: x, top: y, whiteSpace: 'nowrap',
                transform: `translate(-50%, -50%) scale(${a.scale * (1 - 0.5 * merge)})`, opacity: a.opacity * (1 - merge),
                background: n.c, color: C.violet, borderRadius: 999, padding: '10px 28px', border: `4px solid ${C.violet}`,
                fontFamily: T.font.body, fontWeight: 800, fontSize: 42}}>
                {n.text}
              </div>
            );
          })}
          {boxes.map((b) => {
            const a = pop(f, b.at, end);
            if (a.opacity <= 0) return null;
            return (
              <div key={b.text} style={{position: 'absolute', left: b.x, top: 110, width: 380, textAlign: 'center',
                opacity: a.opacity, transform: `scale(${Math.min(a.scale, 1)})`, background: b.bg, color: C.violet,
                borderRadius: 16, padding: '22px 0', fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic',
                fontSize: 50, textTransform: 'uppercase', lineHeight: 1, whiteSpace: 'nowrap',
                boxShadow: '0 10px 30px rgba(17,17,17,0.3)'}}>{b.text}</div>
            );
          })}
          {f >= learn && (
            <div style={{position: 'absolute', left: W / 2 - 30, top: 116, width: 60, textAlign: 'center', color: C.white,
              fontFamily: T.font.display, fontWeight: 900, fontSize: 80, lineHeight: 1, opacity: pop(f, learn, end).opacity}}>+</div>
          )}
        </Panel>
      )}
      <Sticker text="„mult mai mult de a fi cool”" bg={C.white} fg={C.violet} x={B.left + 150} y={B.top + H - 100}
        rot={-2} size={40} font="body" frame={f} start={cool} end={give} />
      {p1.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 12} opacity={p1.opacity} />}
    </>
  );
};

import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {BRoll, HEART, Illustrative, Panel, Person, Sticker} from '../components/kit';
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
const Centered: React.FC<{x: number; y: number; children: React.ReactNode; opacity?: number; scale?: number}> = ({x, y, children, opacity = 1, scale = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${scale})`, opacity}}>{children}</div>
);
const BOLT = 'M8 -30 L-16 4 H0 L-8 30 L16 -4 H0 Z';
const BOOK = 'M-26 -16 Q-13 -24 0 -16 V20 Q-13 12 -26 20 Z M26 -16 Q13 -24 0 -16 V20 Q13 12 26 20 Z';
const STAR = 'M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7 Z';

// Reel 10 — „Ai nevoie de un buddy”
export const R10: React.FC<OverlayProps> = ({cue}) => {
  const f = useCurrentFrame();
  const c = (n: string) => fr(cue(n));

  // 0) impact pe hook (aceleași raze și sclipire ca la R9)
  const pr = ease(f, 0, 12);
  const sweep = interpolate(f, [2, 16], [-500, 1500], clamp);

  // 1) B-roll: „m-a împins cumva în anumite momente de la spate” — buddy împinge „eu” în sus pe pantă, în trei reprize
  const b1 = [c('b1In'), c('b1Out')];
  const pushes = [c('push1'), c('push2'), c('push3')];
  const slopeY = (x: number) => 1300 - 0.62 * x;
  const hill = ease(f, b1[0], 12);
  const figs = pop(f, c('afterHook'), b1[1]);
  const prog = pushes.reduce((acc, t, i) => acc + [0.36, 0.32, 0.32][i] * ease(f, t, 12, Easing.out(Easing.back(1.8))), 0);
  const xe = 400 + 400 * prog;
  const xb = xe - 215;
  const S1 = 2.2;
  const cye = slopeY(xe) - 40 * S1;
  const cyb = slopeY(xb) - 40 * S1;
  const lastPush = Math.max(...pushes.filter((t) => t <= f), -999);
  const burst = lastPush > 0 ? 1 - ease(f, lastPush, 10) : 0;

  // 2) Panou: „cineva a avut încredere în mine” → „m-a crescut”
  const tIn = c('trustIn');
  const tOut = c('trustOut');
  const pT = pop(f, tIn, tOut);
  const beam = ease(f, c('trust'), 12);
  const grow = ease(f, c('grow'), 12, Easing.out(Easing.back(2)));

  // 3) B-roll: „a investit în mine cu încredere, cu energie și cu resurse informaționale”
  const b2 = [c('b2In'), c('b2Out')];
  const inv = [c('inv1'), c('inv2'), c('inv3')];
  const ITEMS = [
    {label: 'încredere', icon: <path d={HEART} fill={C.pink} transform="scale(1.7)" />},
    {label: 'energie', icon: <path d={BOLT} fill={C.violet} transform="scale(1.3)" />},
    {label: 'resurse informaționale', icon: <path d={BOOK} fill={C.indigo} transform="scale(1.2)" />},
  ];
  const landed = inv.filter((t) => f >= t + 16).length;
  const header = pop(f, b2[0] + 4, b2[1]);

  // 4) B-roll: „pot să întorc chestia asta … eu să fiu acel buddy pentru o altă persoană” — lanțul de buddy
  const b3 = [c('b3In'), c('b3Out')];
  const turn = c('turn');
  const become = c('become');
  const other = c('other');
  const chain = c('chain');
  const pan = -350 * ease(f, chain, 26, Easing.inOut(Easing.cubic));
  const GROUND = 1080;
  const SP = 270;
  const CHAIN = [
    {x: 180, col: C.yellow, at: -1, badge: -1, label: 'buddy'},
    {x: 180 + SP, col: C.white, at: -1, badge: become, label: 'eu'},
    {x: 180 + 2 * SP, col: C.cyan, at: other, badge: chain + 8, label: 'o altă persoană'},
    {x: 180 + 3 * SP, col: C.pink, at: chain + 10, badge: chain + 18, label: ''},
    {x: 180 + 4 * SP, col: C.yellow, at: chain + 18, badge: -2, label: ''},
  ];
  const fly = ease(f, become, 12, Easing.inOut(Easing.cubic));
  const spin = interpolate(f, [turn, turn + 22], [0, 360], clamp);
  const spinO = pop(f, turn, turn + 30);

  // 5) Panou: „să îl ajut, să-i însuflu un lucru” — scânteia trece la cealaltă persoană
  const pS = pop(f, b3[1], c('end'));
  const spark = c('spark');
  const sp = ease(f, spark, 18, Easing.inOut(Easing.cubic));
  const glow = c('glow');
  const rings = f >= glow ? ((f - glow) % 24) / 24 : -1;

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
          <path d={`M0 1300 L1080 ${slopeY(1080)} L1080 1920 L0 1920 Z`} fill="rgba(20,6,50,0.55)" opacity={hill} />
          <path d={`M0 1300 L1080 ${slopeY(1080)}`} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - hill} stroke={C.white} strokeWidth={8} />
          {/* steagul din vârf */}
          <g opacity={hill}>
            <line x1={990} y1={slopeY(990)} x2={990} y2={slopeY(990) - 170} stroke={C.white} strokeWidth={8} />
            <path d={`M990 ${slopeY(990) - 170} L1060 ${slopeY(990) - 140} L990 ${slopeY(990) - 110} Z`} fill={C.pink} />
          </g>
          {figs.opacity > 0 && (
            <g opacity={figs.opacity}>
              {/* liniile de viteză în spatele lui buddy, după fiecare împingere */}
              {[0, 1, 2].map((i) => (
                <line key={i} x1={xb - 120 - i * 14} y1={cyb - 60 + i * 44} x2={xb - 120 - i * 14 - 160 * burst} y2={cyb - 60 + i * 44 + 100 * burst * 0.62}
                  stroke={C.white} strokeWidth={8} strokeLinecap="round" opacity={burst} />
              ))}
              <g transform={`rotate(16 ${xb} ${slopeY(xb)})`}><Person cx={xb} cy={cyb} color={C.yellow} s={S1 * Math.min(figs.scale, 1.04)} /></g>
              <g transform={`rotate(8 ${xe} ${slopeY(xe)})`}><Person cx={xe} cy={cye} color={C.white} s={S1 * Math.min(figs.scale, 1.04)} /></g>
              {/* brațele lui buddy pe spatele lui „eu” */}
              <line x1={xb + 60} y1={cyb - 50} x2={xe - 92} y2={cye - 40} stroke={C.yellow} strokeWidth={24} strokeLinecap="round" />
              {burst > 0 && Array.from({length: 7}, (_, i) => {
                const a = -Math.PI / 2 + (i - 3) * 0.42;
                const cx = (xb + xe) / 2 + 10;
                const cy = (cyb + cye) / 2 - 150;
                return <line key={i} x1={cx + Math.cos(a) * 30} y1={cy + Math.sin(a) * 30} x2={cx + Math.cos(a) * (30 + 60 * burst)}
                  y2={cy + Math.sin(a) * (30 + 60 * burst)} stroke={C.yellow} strokeWidth={8} strokeLinecap="round" opacity={burst} />;
              })}
            </g>
          )}
        </svg>
        {figs.opacity > 0 && (
          <>
            <Centered x={xb - 30} y={cyb - 250} opacity={figs.opacity}><span style={pill(C.yellow, C.violet, 46)}>buddy</span></Centered>
            <Centered x={xe} y={cye - 250} opacity={figs.opacity}><span style={pill(C.white, C.violet, 46)}>eu</span></Centered>
          </>
        )}
        <Illustrative x={760} y={200} />
      </BRoll>

      {pT.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={330} opacity={pT.opacity} scale={pT.scale}>
          <svg width={W} height={330} style={{position: 'absolute', left: 0, top: 0}}>
            <Person cx={190} cy={220} color={C.yellow} s={1} />
            <Person cx={690} cy={220 + 26 * grow} color={C.white} s={1 + 0.42 * grow} />
            <path d="M270 150 Q 440 70 600 150" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - beam} stroke={C.pink}
              strokeWidth={10} fill="none" strokeLinecap="round" />
            {beam > 0.95 && <path d="M600 150 l -30 -6 l 14 -24" stroke={C.pink} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            {grow > 0 && [0, 1].map((i) => (
              <path key={i} d={`M${800 + i * 40} ${200 - 30 * grow} l 0 -46 m -16 16 l 16 -16 l 16 16`} stroke={C.cyan} strokeWidth={7}
                fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(grow, 1)} />
            ))}
          </svg>
          <div style={{position: 'absolute', left: 190 - 80, width: 160, textAlign: 'center', top: 270, fontFamily: T.font.body, fontWeight: 800,
            fontSize: 30, color: C.yellow}}>cineva</div>
          <div style={{position: 'absolute', left: 560, width: 260, textAlign: 'center', top: 22, fontFamily: T.font.body, fontWeight: 800,
            fontSize: 30, color: C.white, opacity: 1 - grow}}>eu</div>
          {beam > 0 && <Centered x={435} y={60} opacity={beam}><span style={pill(C.pink, C.white, 32)}>încredere</span></Centered>}
        </Panel>
      )}
      {pT.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 340} opacity={pT.opacity} />}

      <Sticker text="„nu pot să-l dezamăgesc pe omul ăla”" bg={C.yellow} fg={C.violet} x={B.left + 10} y={B.top + 120}
        rot={-2} size={40} font="body" frame={f} start={c('quote')} end={c('quoteOut')} />

      <BRoll f={f} a={b2[0]} b={b2[1]}>
        {header.opacity > 0 && (
          <Centered x={540} y={330} opacity={header.opacity} scale={header.scale}>
            <div style={{transform: 'rotate(-2deg)', background: C.yellow, color: C.violet, borderRadius: 4, padding: '4px 28px',
              fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic', fontSize: 88, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
              a investit în mine
            </div>
          </Centered>
        )}
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <circle cx={850} cy={700} r={150 + 16 * landed} fill={C.yellow} opacity={0.12 + 0.1 * landed} />
          <Person cx={230} cy={780} color={C.yellow} s={2.1} />
          <Person cx={850} cy={780} color={C.white} s={2.1 * (1 + 0.05 * landed)} />
          {ITEMS.map((it, k) => {
            const t = inv[k];
            if (f < t) return null;
            const q = ease(f, t, 16, Easing.inOut(Easing.cubic));
            const r = ease(f, t + 16, 10);
            // zbor în arc de la buddy la „eu”, apoi intră în lista de jos
            const bx = (1 - q) * (1 - q) * 330 + 2 * (1 - q) * q * 545 + q * q * 760;
            const by = (1 - q) * (1 - q) * 640 + 2 * (1 - q) * q * 400 + q * q * 640;
            const x = bx + (150 - bx) * r;
            const y = by + (1010 + k * 96 - by) * r;
            const rad = 52 - 16 * r;
            return (
              <g key={k} transform={`translate(${x} ${y})`}>
                <circle r={rad} fill={C.white} stroke={C.violet} strokeWidth={5} />
                <g transform={`scale(${rad / 52})`}>{it.icon}</g>
              </g>
            );
          })}
        </svg>
        <Centered x={230} y={540}><span style={pill(C.yellow, C.violet, 38)}>buddy</span></Centered>
        <Centered x={850} y={540}><span style={pill(C.white, C.violet, 38)}>eu</span></Centered>
        {ITEMS.map((it, k) => {
          const p = pop(f, inv[k] + 18, b2[1]);
          return p.opacity > 0 && (
            <div key={k} style={{position: 'absolute', left: 210, top: 1010 + k * 96 - 30, opacity: p.opacity,
              transform: `translateX(${(1 - Math.min(p.scale, 1)) * -30}px)`, fontFamily: T.font.body, fontWeight: 800, fontSize: 48,
              color: C.white, whiteSpace: 'nowrap', lineHeight: '60px'}}>{it.label}</div>
          );
        })}
        <Illustrative x={760} y={200} />
      </BRoll>

      <BRoll f={f} a={b3[0]} b={b3[1]}>
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={C.white} strokeWidth={6} opacity={0.5} />
          <g transform={`translate(${pan} 0)`}>
            {CHAIN.map((m, i) => {
              const p = m.at < 0 ? {opacity: 1, scale: 1} : pop(f, m.at, b3[1]);
              if (p.opacity <= 0) return null;
              const next = CHAIN[i + 1];
              const arrowAt = next ? (next.at < 0 ? -1 : next.at + 4) : -2;
              const ar = !next ? 0 : arrowAt < 0 ? 1 : ease(f, arrowAt, 10);
              return (
                <g key={i} opacity={p.opacity}>
                  <Person cx={m.x} cy={GROUND - 80} color={m.col} s={2 * Math.min(p.scale, 1.05)} />
                  {next && ar > 0 && (
                    <g opacity={ar}>
                      <line x1={m.x + 98} y1={GROUND - 120} x2={m.x + 98 + 68 * ar} y2={GROUND - 120} stroke={C.yellow} strokeWidth={12} strokeLinecap="round" />
                      {ar > 0.95 && <path d={`M${m.x + 166} ${GROUND - 120} l -24 -18 m 24 18 l -24 18`} stroke={C.yellow} strokeWidth={12} strokeLinecap="round" />}
                    </g>
                  )}
                </g>
              );
            })}
            {spinO.opacity > 0 && (
              <g transform={`rotate(${spin} ${180 + SP} ${GROUND - 170})`} opacity={spinO.opacity}>
                <path d={`M ${180 + SP + 160} ${GROUND - 170} A 160 160 0 1 1 ${180 + SP} ${GROUND - 330}`} stroke={C.cyan} strokeWidth={12} fill="none" strokeLinecap="round" />
                <path d={`M ${180 + SP} ${GROUND - 330} l 28 -18 m -28 18 l 28 18`} stroke={C.cyan} strokeWidth={12} strokeLinecap="round" />
              </g>
            )}
          </g>
        </svg>
        {CHAIN.map((m, i) => {
          const shown = m.at < 0 || f >= m.at;
          if (!shown) return null;
          const hasBadge = m.badge === -1 || (m.badge >= 0 && f >= m.badge + (i === 1 ? 12 : 0));
          const bp = m.badge === -1 ? {opacity: 1, scale: 1} : pop(f, m.badge + (i === 1 ? 12 : 0), b3[1]);
          return (
            <React.Fragment key={i}>
              {hasBadge && <Centered x={m.x + pan} y={GROUND - 390} opacity={bp.opacity} scale={bp.scale}>
                <span style={pill(C.yellow, C.violet, 42)}>BUDDY</span></Centered>}
              {m.label && <Centered x={m.x + pan} y={GROUND + 56}>
                <span style={{fontFamily: T.font.body, fontWeight: 800, fontSize: 40, color: C.white, whiteSpace: 'nowrap'}}>{m.label}</span></Centered>}
            </React.Fragment>
          );
        })}
        {f >= become + 10 && (() => {
          const h = pop(f, become + 10, b3[1]);
          return (
            <Centered x={540} y={560} opacity={h.opacity} scale={h.scale}>
              <div style={{transform: 'rotate(-2deg)', background: C.yellow, color: C.violet, borderRadius: 4, padding: '4px 28px',
                fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic', fontSize: 80, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
                eu să fiu acel buddy
              </div>
            </Centered>
          );
        })()}
        {/* eticheta BUDDY zboară de la buddy la „eu” */}
        {f >= become && f < become + 12 && (
          <Centered x={180 + SP * fly + pan} y={GROUND - 390 - 110 * Math.sin(Math.PI * fly)}>
            <span style={pill(C.yellow, C.violet, 42)}>BUDDY</span>
          </Centered>
        )}
        <Illustrative x={760} y={200} />
      </BRoll>

      {pS.opacity > 0 && (
        <Panel x={B.left} y={B.top} w={W} h={300} opacity={pS.opacity} scale={pS.scale}>
          <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 0}}>
            {rings >= 0 && [0, 0.5].map((o) => {
              const k = (rings + o) % 1;
              return <circle key={o} cx={690} cy={180} r={70 + 90 * k} fill="none" stroke={C.yellow} strokeWidth={6} opacity={1 - k} />;
            })}
            <Person cx={210} cy={200} color={C.white} s={1} />
            <Person cx={690} cy={200} color={rings >= 0 ? C.yellow : C.cyan} s={1} />
            {f >= spark && sp < 1 && Array.from({length: 5}, (_, i) => {
              const q = Math.max(0, sp - i * 0.06);
              const x = (1 - q) * (1 - q) * 270 + 2 * (1 - q) * q * 450 + q * q * 630;
              const y = (1 - q) * (1 - q) * 110 + 2 * (1 - q) * q * 10 + q * q * 110;
              return <path key={i} d={STAR} fill={C.yellow} transform={`translate(${x} ${y}) scale(${1 - i * 0.17})`} opacity={1 - i * 0.18} />;
            })}
          </svg>
          <Centered x={210} y={50}><span style={pill(C.yellow, C.violet, 28)}>BUDDY</span></Centered>
          <div style={{position: 'absolute', left: 210 - 60, width: 120, textAlign: 'center', top: 252, fontFamily: T.font.body, fontWeight: 800,
            fontSize: 30, color: C.white}}>eu</div>
          <div style={{position: 'absolute', left: 690 - 160, width: 320, textAlign: 'center', top: 252, fontFamily: T.font.body, fontWeight: 800,
            fontSize: 30, color: C.white}}>o altă persoană</div>
        </Panel>
      )}
      {pS.opacity > 0 && <Illustrative x={B.left + W - 290} y={B.top + 310} opacity={pS.opacity} />}
    </>
  );
};

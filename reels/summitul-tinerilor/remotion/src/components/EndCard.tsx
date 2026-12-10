import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {T} from '../tokens';
import type {Spec} from '../types';
import {pop} from '../util';
import {PlateStack} from './PlateStack';

// CTA: un singur îndemn pe reel, peste un voal violet→roz, în ultimele cadre (după ultima frază).
export const EndCard: React.FC<{spec: Spec; frame: number; start: number; bare?: boolean}> = ({spec, frame, start, bare}) => {
  const f = frame - start;
  if (f < 0) return null;
  const veil = interpolate(f, [0, 6], [0, 0.94], {extrapolateRight: 'clamp'});
  const sub = pop(frame, start + 8);
  const handle = pop(frame, start + 11);
  return (
    <AbsoluteFill>
      {!bare && <AbsoluteFill style={{opacity: veil, background: `linear-gradient(160deg, ${T.color.violet} 0%, ${T.color.indigo} 45%, ${T.color.pink} 100%)`}} />}
      <div style={{position: 'absolute', left: T.safe.left, top: 640, width: 896, display: 'flex', flexDirection: 'column',
        alignItems: 'flex-start', gap: 32}}>
        <PlateStack lines={spec.cta.lines} frame={frame} start={start + 2} maxWidth={896} rotate={-2} />
        <div style={{transform: `scale(${sub.scale})`, opacity: sub.opacity, transformOrigin: '0 50%', color: T.color.white,
          fontFamily: T.font.body, fontWeight: 700, fontSize: 40, marginLeft: 8}}>{spec.cta.sub}</div>
        <div style={{transform: `scale(${handle.scale})`, opacity: handle.opacity, transformOrigin: '0 50%', marginLeft: 8,
          background: T.color.white, color: T.color.violet, fontFamily: T.font.body, fontWeight: 800, fontSize: 36,
          padding: '6px 20px', borderRadius: 999}}>{spec.cta.handle}</div>
      </div>
    </AbsoluteFill>
  );
};

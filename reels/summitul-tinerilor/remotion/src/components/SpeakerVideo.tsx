import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {T} from '../tokens';
import type {Prep} from '../types';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// Decupaj vertical pe vorbitor: fața ajunge în (faceX, faceY), cu împingere lentă și punch-in la fiecare tăietură.
export const frameTransform = (prep: Prep, f: number) => {
  const segs = prep.segments;
  let i = segs.length - 1;
  for (let k = 0; k < segs.length; k++) {
    if (f < segs[k].start_frame + segs[k].frames) {
      i = k;
      break;
    }
  }
  const s = segs[i];
  const local = f - s.start_frame;
  const push = 1 + T.frame.pushPerSegment * clamp(local / Math.max(1, s.frames), 0, 1);
  const punch = i > 0
    ? interpolate(local, [0, T.frame.punchFrames], [T.frame.punchFrom, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
    })
    : 1;
  const z = (s.zoom ?? 1.1) * push * punch;
  const fx = s.focusOverride?.x ?? s.focus?.x ?? 540;
  const fy = s.focusOverride?.y ?? s.focus?.y ?? 640;
  const tx = clamp(T.frame.faceX - fx * z, T.canvas.w - T.canvas.w * z, 0);
  const ty = clamp(T.frame.faceY - fy * z, T.canvas.h - T.canvas.h * z, 0);
  return {z, tx, ty, seg: i};
};

export const SpeakerVideo: React.FC<{prep: Prep}> = ({prep}) => {
  const f = useCurrentFrame();
  const {z, tx, ty} = frameTransform(prep, f);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: T.color.ink}}>
      <OffthreadVideo
        src={staticFile(`${prep.id}/base.mp4`)}
        muted
        style={{
          position: 'absolute', left: 0, top: 0, width: T.canvas.w, height: T.canvas.h,
          transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})`,
        }}
      />
    </AbsoluteFill>
  );
};

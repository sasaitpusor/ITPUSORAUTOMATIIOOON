// Entry for R4 only (own bundle): COMP=R4 | R4Ad ENTRY=src/entry_R4.tsx node render.mjs …
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { R4, R4_AD_END, R4_VIDEO_END } from './reels/R4';

const END_CARD = 3.6;   // seconds

const Root: React.FC = () => (
  <>
    <Composition id="R4" component={R4} defaultProps={{ variant: 'full' as const }}
      durationInFrames={Math.round((R4_VIDEO_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R4Ad" component={R4} defaultProps={{ variant: 'ad' as const }}
      durationInFrames={Math.round((R4_AD_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
  </>
);
registerRoot(Root);

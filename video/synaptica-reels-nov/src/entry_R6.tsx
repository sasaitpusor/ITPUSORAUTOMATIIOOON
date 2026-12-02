// Entry for R6 only (own bundle): COMP=R6 | R6Ad ENTRY=src/entry_R6.tsx node render.mjs …
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { R6, R6_AD_END, R6_VIDEO_END } from './reels/R6';

const END_CARD = 3.6;   // seconds

const Root: React.FC = () => (
  <>
    <Composition id="R6" component={R6} defaultProps={{ variant: 'full' as const }}
      durationInFrames={Math.round((R6_VIDEO_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R6Ad" component={R6} defaultProps={{ variant: 'ad' as const }}
      durationInFrames={Math.round((R6_AD_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
  </>
);
registerRoot(Root);

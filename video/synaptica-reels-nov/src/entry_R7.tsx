// Entry for R7 only (own bundle): COMP=R7 | R7Ad ENTRY=src/entry_R7.tsx node render.mjs …
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { R7, R7_AD_END, R7_VIDEO_END } from './reels/R7';

const END_CARD = 3.6;   // seconds

const Root: React.FC = () => (
  <>
    <Composition id="R7" component={R7} defaultProps={{ variant: 'full' as const }}
      durationInFrames={Math.round((R7_VIDEO_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R7Ad" component={R7} defaultProps={{ variant: 'ad' as const }}
      durationInFrames={Math.round((R7_AD_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
  </>
);
registerRoot(Root);

// Entry for R8 only (own bundle): COMP=R8 | R8Ad ENTRY=src/entry_R8.tsx node render.mjs …
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { R8, R8_AD_END, R8_VIDEO_END } from './reels/R8';

const END_CARD = 3.6;   // seconds

const Root: React.FC = () => (
  <>
    <Composition id="R8" component={R8} defaultProps={{ variant: 'full' as const }}
      durationInFrames={Math.round((R8_VIDEO_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R8Ad" component={R8} defaultProps={{ variant: 'ad' as const }}
      durationInFrames={Math.round((R8_AD_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
  </>
);
registerRoot(Root);

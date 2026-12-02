// Entry for R5 only (own bundle): COMP=R5 | R5Ad ENTRY=src/entry_R5.tsx node render.mjs …
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { R5, R5_AD_END, R5_VIDEO_END } from './reels/R5';

const END_CARD = 3.6;   // seconds

const Root: React.FC = () => (
  <>
    <Composition id="R5" component={R5} defaultProps={{ variant: 'full' as const }}
      durationInFrames={Math.round((R5_VIDEO_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R5Ad" component={R5} defaultProps={{ variant: 'ad' as const }}
      durationInFrames={Math.round((R5_AD_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
  </>
);
registerRoot(Root);

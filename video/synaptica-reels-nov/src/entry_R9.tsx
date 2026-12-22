// Entry for R9 only (own bundle): COMP=R9 | R9Ad ENTRY=src/entry_R9.tsx node render.mjs …
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { R9, R9_AD_END, R9_VIDEO_END } from './reels/R9';

const END_CARD = 3.6;   // seconds

const Root: React.FC = () => (
  <>
    <Composition id="R9" component={R9} defaultProps={{ variant: 'full' as const }}
      durationInFrames={Math.round((R9_VIDEO_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R9Ad" component={R9} defaultProps={{ variant: 'ad' as const }}
      durationInFrames={Math.round((R9_AD_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
  </>
);
registerRoot(Root);

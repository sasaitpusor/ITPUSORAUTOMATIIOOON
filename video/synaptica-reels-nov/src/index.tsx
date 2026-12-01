import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { R1, R1_AD_END, R1_VIDEO_END } from './reels/R1';

const END_CARD = 3.6;   // seconds

const Root: React.FC = () => (
  <>
    <Composition id="R1" component={R1} defaultProps={{ variant: 'full' as const }}
      durationInFrames={Math.round((R1_VIDEO_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R1Ad" component={R1} defaultProps={{ variant: 'ad' as const }}
      durationInFrames={Math.round((R1_AD_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
  </>
);
registerRoot(Root);

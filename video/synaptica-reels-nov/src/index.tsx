import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { R1, R1_AD_END, R1_VIDEO_END } from './reels/R1';
import { R2, R2_AD_END, R2_VIDEO_END } from './reels/R2';
import { R3, R3_AD_END, R3_VIDEO_END } from './reels/R3';

const END_CARD = 3.6;   // seconds

const Root: React.FC = () => (
  <>
    <Composition id="R1" component={R1} defaultProps={{ variant: 'full' as const }}
      durationInFrames={Math.round((R1_VIDEO_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R1Ad" component={R1} defaultProps={{ variant: 'ad' as const }}
      durationInFrames={Math.round((R1_AD_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R2" component={R2} defaultProps={{ variant: 'full' as const }}
      durationInFrames={Math.round((R2_VIDEO_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R2Ad" component={R2} defaultProps={{ variant: 'ad' as const }}
      durationInFrames={Math.round((R2_AD_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R3" component={R3} defaultProps={{ variant: 'full' as const }}
      durationInFrames={Math.round((R3_VIDEO_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="R3Ad" component={R3} defaultProps={{ variant: 'ad' as const }}
      durationInFrames={Math.round((R3_AD_END + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
  </>
);
registerRoot(Root);

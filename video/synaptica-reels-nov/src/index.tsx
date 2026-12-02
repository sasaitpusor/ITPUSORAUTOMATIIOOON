import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { R1, R1_AD_END, R1_VIDEO_END } from './reels/R1';
import { R2, R2_AD_END, R2_VIDEO_END } from './reels/R2';
import { R3, R3_AD_END, R3_VIDEO_END } from './reels/R3';
import { R4, R4_AD_END, R4_VIDEO_END } from './reels/R4';
import { R5, R5_AD_END, R5_VIDEO_END } from './reels/R5';
import { R6, R6_AD_END, R6_VIDEO_END } from './reels/R6';
import { R7, R7_AD_END, R7_VIDEO_END } from './reels/R7';
import { R8, R8_AD_END, R8_VIDEO_END } from './reels/R8';
import { R9, R9_AD_END, R9_VIDEO_END } from './reels/R9';

const END_CARD = 3.6;   // seconds

type Reel = React.FC<{ variant: 'full' | 'ad' }>;
// All nine reels, organic (RN) and ad (RNAd). Each also has its own lighter entry
// (src/entry_RN.tsx) for rendering one reel at a time: ENTRY=src/entry_R4.tsx COMP=R4 node render.mjs …
const REELS: [string, Reel, number, number][] = [
  ['R1', R1, R1_VIDEO_END, R1_AD_END],
  ['R2', R2, R2_VIDEO_END, R2_AD_END],
  ['R3', R3, R3_VIDEO_END, R3_AD_END],
  ['R4', R4, R4_VIDEO_END, R4_AD_END],
  ['R5', R5, R5_VIDEO_END, R5_AD_END],
  ['R6', R6, R6_VIDEO_END, R6_AD_END],
  ['R7', R7, R7_VIDEO_END, R7_AD_END],
  ['R8', R8, R8_VIDEO_END, R8_AD_END],
  ['R9', R9, R9_VIDEO_END, R9_AD_END],
];

const Root: React.FC = () => (
  <>
    {REELS.map(([id, C, videoEnd, adEnd]) => (
      <React.Fragment key={id}>
        <Composition id={id} component={C} defaultProps={{ variant: 'full' as const }}
          durationInFrames={Math.round((videoEnd + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
        <Composition id={`${id}Ad`} component={C} defaultProps={{ variant: 'ad' as const }}
          durationInFrames={Math.round((adEnd + END_CARD) * FPS)} fps={FPS} width={W} height={H} />
      </React.Fragment>
    ))}
  </>
);
registerRoot(Root);

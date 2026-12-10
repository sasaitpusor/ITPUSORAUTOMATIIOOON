import React from 'react';
import {Composition} from 'remotion';
import {Reel, type ReelProps} from './Reel';

const empty = {
  spec: {id: 'none', hook: {lines: [], until: {t: 0}}, name: {text: '', sub: '', from: {t: 0}, to: {t: 0}}, accents: [],
    cta: {lines: [], sub: '', handle: ''}, cues: {}},
  prep: {id: 'none', fps: 30, speechFrames: 30, tailFrames: 0, durationInFrames: 30, segments: [], words: [], faces: []},
} as unknown as ReelProps;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Reel"
    component={Reel}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={30}
    defaultProps={empty}
    calculateMetadata={({props}) => ({durationInFrames: props.prep.durationInFrames})}
  />
);

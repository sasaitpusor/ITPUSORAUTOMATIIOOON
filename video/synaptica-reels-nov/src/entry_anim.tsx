// Entry for the animated series (own bundle): COMP=TestStil|Pilot01|Pilot01Categoric ENTRY=src/entry_anim.tsx node render.mjs …
// Needs the AI images in public/anim_test/ (M1.jpg, book.jpg, lid.jpg, bead.png) and the cut-outs in public/anim_pilot/ (both gitignored).
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { QUOTE_CAUTIOUS, TEST_END, TestStil } from './anim/TestStil';
import { PILOT_END, Pilot01 } from './anim/Pilot01';

// TestStilVariantaPrudenta: same test with the cautious quote line, the one the client chose on 20 Dec 2026.
const Root: React.FC = () => (
  <>
    <Composition id="TestStil" component={TestStil} durationInFrames={Math.round(TEST_END * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="TestStilVariantaPrudenta" component={TestStil} defaultProps={{ quote: QUOTE_CAUTIOUS }}
      durationInFrames={Math.round(TEST_END * FPS)} fps={FPS} width={W} height={H} />
    {/* Episode 01, internal draft: prudent quote line, chosen by the client on 20 Dec 2026. Pilot01Categoric stays only as an archive. */}
    <Composition id="Pilot01" component={Pilot01} durationInFrames={Math.round(PILOT_END * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="Pilot01Categoric" component={Pilot01} defaultProps={{ variant: 'categoric' as const }}
      durationInFrames={Math.round(PILOT_END * FPS)} fps={FPS} width={W} height={H} />
  </>
);
registerRoot(Root);

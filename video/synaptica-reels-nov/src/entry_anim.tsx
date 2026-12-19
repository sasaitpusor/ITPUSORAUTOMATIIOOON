// Entry for the animated-series style test (own bundle): COMP=TestStil ENTRY=src/entry_anim.tsx node render.mjs …
// Needs the AI test images in public/anim_test/ (gitignored: M1.jpg, book.jpg, lid.jpg, bead.png).
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, H, W } from './brand';
import { QUOTE_CAUTIOUS, TEST_END, TestStil } from './anim/TestStil';

// TestStilVariantaPrudenta: same test with the cautious quote line, until the client settles which one is used.
const Root: React.FC = () => (
  <>
    <Composition id="TestStil" component={TestStil} durationInFrames={Math.round(TEST_END * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="TestStilVariantaPrudenta" component={TestStil} defaultProps={{ quote: QUOTE_CAUTIOUS }}
      durationInFrames={Math.round(TEST_END * FPS)} fps={FPS} width={W} height={H} />
  </>
);
registerRoot(Root);

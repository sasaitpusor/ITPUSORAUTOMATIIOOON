// Synaptica brand tokens (Manual de brand v1, oct. 2026) for 9:16 reels.
export const W = 1080, H = 1920, FPS = 30;

export const B = {
  c: {
    navy: '#0E1D33', gold: '#CDB360', goldDark: '#9F8A3F', cream: '#FAF7F1',
    sage: '#4E6E60', terracotta: '#C1633B', charcoal: '#3B3631', white: '#FFFFFF',
    subBg: 'rgba(14,29,51,0.72)', line: '#E6DFD2',
  },
  f: {
    serif: "'Fraunces Variable', serif",
    sans: "'Inter', sans-serif",
    display: '"opsz" 144, "SOFT" 0, "WONK" 0',
    text: '"SOFT" 0, "WONK" 0',
  },
  r: { card: 24, pill: 36, sub: 12 },
  // Safe area for Reels/TikTok: top UI ≈ 0–190, bottom caption/buttons ≈ 1600+, right icon column ≈ 950+.
  x: { left: 64, right: 1016, safeRight: 944 },
  y: { top: 192, chest: 1080, subBottom: 1572 },
  slide: 24,
} as const;

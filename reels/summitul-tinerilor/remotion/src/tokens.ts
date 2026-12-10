// Toate elementele de brand și stil ale reel-urilor ST11, într-un singur loc.
// Culorile sunt eșantionate din grila @summitul.tinerilor (vezi STYLE.md).
export const T = {
  canvas: {w: 1080, h: 1920, fps: 30},
  // Zone sigure: nimic important la y < 180 sau y > 1600, nici la x > 960 pentru 1000 < y < 1700.
  safe: {top: 184, bottom: 1600, right: 1016, left: 64, uiRightX: 960, uiFromY: 1000, uiToY: 1700},
  color: {
    violet: '#8016E2',
    pink: '#E05CD7',
    yellow: '#FCE651',
    cyan: '#9EFDFF',
    blue: '#28B4EA',
    indigo: '#4A4CF0',
    white: '#FFFFFF',
    ink: '#111111',
  },
  font: {
    display: '"Barlow Condensed", "Arial Narrow", sans-serif',
    body: 'Poppins, Arial, sans-serif',
    fun: '"Baloo 2", Poppins, sans-serif',
  },
  // Fonturi care trebuie încărcate înainte de randare (latin + latin-ext).
  fontFaces: [
    '800 64px "Barlow Condensed"',
    'italic 800 64px "Barlow Condensed"',
    '900 64px "Barlow Condensed"',
    'italic 900 64px "Barlow Condensed"',
    '600 48px Poppins',
    '700 48px Poppins',
    '800 48px Poppins',
    '800 48px "Baloo 2"',
  ],
  fontTest: 'ĂÂÎȘȚ ăâîșț Aa0',
  // Cadrul pe vorbitor: fața ajunge aici în imaginea finală.
  frame: {faceX: 540, faceY: 680, pushPerSegment: 0.03, punchFrames: 6, punchFrom: 1.05},
  caption: {
    font: 'Poppins',
    weight: 700,
    size: 58,
    lineHeight: 1.22,
    top: 1336, // blocul de 2 rânduri se termină înainte de y = 1600
    left: 96, // 96 + 856 = 952 < 960: nu intră sub butoanele din dreapta
    width: 856,
    maxChars: 46,
    maxLines: 2,
    dim: 0.5,
    stroke: 'rgba(17,17,17,0.55)',
    accentBg: '#E05CD7',
    accentFg: '#FFFFFF',
    scrimFrom: 1180,
  },
  plate: {padX: 24, padY: 4, radius: 4},
  hook: {top: 936, left: 64, maxWidth: 880, size: 96, kickerSize: 34, rotate: -2, gap: 8},
  band: {top: 920, bottom: 1304, left: 64, right: 952}, // banda pentru hook și animații
  topBand: {top: 184, bottom: 480},
  name: {top: 216, size: 56, subSize: 32},
  motion: {pop: 8, overshoot: 1.07, exit: 6},
  sfx: {popDb: -20, whooshDb: -22},
} as const;

export type Color = keyof typeof T.color;

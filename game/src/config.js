export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  mazeArea: {
    x: 24,
    y: 72,
    width: 872,
    height: 624
  },
  panelArea: {
    x: 920,
    y: 24,
    width: 336,
    height: 672
  },
  difficulties: {
    1: { name: 'Mudah', cols: 15, rows: 11, label: '15x11 (Mudah)' },
    2: { name: 'Sedang', cols: 21, rows: 15, label: '21x15 (Sedang)' },
    3: { name: 'Sulit', cols: 27, rows: 19, label: '27x19 (Sulit)' }
  },
  fireflyCount: 5,
  keeperSpeed: 185, // pixels per sec
  dashMultiplier: 2.2,
  dashStaminaMax: 100,
  dashDrainRate: 50,
  dashRegenRate: 35,
  lanternRadiusBase: 125, // pixels
  colors: {
    bgSkyStart: '#432874',
    bgSkyEnd: '#1e1b4b',
    hedgeTop: '#2e8b4f',
    hedgeBody: '#1e6b3a',
    hedgeDark: '#0f3d1f',
    hedgeHighlight: '#4ade80',
    pathStone: '#d9c49a',
    pathStoneAlt: '#cbb489',
    pathExplore: '#fbbf24',
    pathExploreGlow: '#fde047',
    fogColor: 'rgba(30, 27, 75, 0.35)',
    goldMoon: '#fbbf24',
    goldGlow: '#fef08a',
    firefly: '#fde047',
    textMain: '#ffffff',
    textMuted: '#cbd5e1',
    panelBg: '#1e1b4b',
    panelBorder: '#432874',
  }
};

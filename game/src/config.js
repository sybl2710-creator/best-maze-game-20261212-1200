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
    hedgeSide: '#1f5e34',
    hedgeShadow: '#11381e',
    pathGround: '#231f20',
    pathExplored: '#3d3054',
    keeperBody: '#fef08a',
    keeperLantern: '#fbbf24',
    firefly: '#fde047',
    exitGate: '#c084fc',
    panelBg: '#1e1b4b',
    panelBorder: '#432874',
    textMain: '#f8fafc',
    textMuted: '#94a3b8'
  }
};

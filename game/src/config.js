// Lentera — The Lighthouse Keeper's Last Night.
// One clear job: the game's fixed numbers (canvas size, layout, palette, timings).
// Nothing here reads the network or the clock for game logic; the clock only drives
// rain and shimmer, and screenshot mode freezes those at fixed values.

export const VIEW = { width: 1280, height: 720 };
export const SCENE = { height: 560 };
export const DIALOGUE = { y: 560, height: 80 };
export const INVENTORY = { y: 640, height: 80, slot: 72, gap: 10 };

// The storm night, in paint. Dawn arrives only when the lamp is lit.
export const PALETTE = {
  nightSkyTop: '#0b1026',
  nightSkyBottom: '#1d2b4a',
  dawnSkyTop: '#f7b267',
  dawnSkyBottom: '#f4845f',
  sea: '#12283d',
  seaLight: '#1e4a66',
  rock: '#23282f',
  rockLight: '#3a414c',
  tower: '#e8e0cc',
  towerStripe: '#a63d2f',
  lampGlass: '#ffd97a',
  lampDark: '#2c3242',
  gold: '#e8b64c',
  goldDim: '#8a6d2f',
  ink: '#10131c',
  paper: '#f2ead8',
  dialogueBg: '#141824',
  dialogueLine: '#2a3040',
  inventoryBg: '#0e1119',
  hotspot: '#ffd97a',
};

export const SEED_DEFAULT = 1;
export const RAIN_COUNT = 90;

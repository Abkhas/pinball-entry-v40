// TIDEWHEEL constants: playfield size, palette, and every tuning number the
// other modules share. Nothing here depends on any other module.
export const VIEW_W = 1024;
export const VIEW_H = 640;

// Golden-hour tide-mill palette. The field is lit mid-tone on purpose: the
// cover must read at contact-sheet size, so near-black is kept under a quarter
// of the pixels and every target is a bright insert, never a dark hole.
export const PALETTE = {
  skyTop: '#ffd98a',
  skyMid: '#f7a94b',
  skyLow: '#e2703a',
  wood: '#b98a3e',
  woodDark: '#8a6428',
  woodLight: '#d9ab5e',
  stone: '#9c8a6d',
  stoneDark: '#6e5f49',
  brass: '#e8b64c',
  brassBright: '#ffe08a',
  water: '#2e7f8f',
  waterDeep: '#155e6e',
  waterGlow: '#7fe3ef',
  ink: '#2a1a08',
  cream: '#fff6dd',
  red: '#d94f30',
  green: '#7fc24a',
  litDim: '#7a5a22',
  litGold: '#ffd94d',
  litWhite: '#fffbe8',
  lockedCyan: '#7fe3ef',
};

export const BALL_R = 9;
export const FLIPPER_LEN = 82;
export const FLIPPER_R = 11;
export const BUMPER_R = 27;
export const MAX_BALLS = 3;
export const BALL_SAVE_SECONDS = 12;
export const TIDE_MAX = 99;

// One contested resource, four spenders: every cost is a real decision.
export const COST = {
  millstone: 10,
  beacon: 15,
  floodgate: 20,
  wheelLock: 25,
};

export const AWARD = {
  bumper: 250,
  sling: 100,
  rollover: 1000,
  dropTarget: 500,
  orbit: 2500,
  sluice: 5000,
  millrace: 4000,
  millstone: 10000,
  beaconJackpot: 250000,
  mission: 25000,
  tideBankFull: 15000,
  lock: 20000,
};

export const MULT_MAX = 5;
export const LOCKS_NEEDED = 3;
export const TILT_LIMIT = 3;

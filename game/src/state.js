// TIDEWHEEL game state: one factory, one shape, every field every module
// reads or writes. Missions are the six named tide chores; the high-score
// ladder is seeded so the proof shot can show a real chase.
import { BALL_SAVE_SECONDS, LOCKS_NEEDED, MAX_BALLS, TIDE_MAX } from './constants.js';

export const MISSION_DEFS = [
  { id: 'grind', name: 'GRIND 50,000', hint: 'Millstone grind' },
  { id: 'beacon', name: 'LIGHT THE BEACON', hint: 'Beacon lane, 15 tide' },
  { id: 'lock', name: 'LOCK A BALL', hint: 'Wheel lock, 25 tide' },
  { id: 'tide', name: 'DROP T-I-D-E', hint: 'Drop bank, all five' },
  { id: 'buoys', name: 'WAKE ALL 3 BUOYS', hint: 'Hit every pop bumper' },
  { id: 'mult', name: 'REACH x5', hint: 'Floodgate to x5' },
];

export function makeHighScores() {
  return [
    { name: 'MARLOWE', score: 1480000 },
    { name: 'YOU', score: 812900 },
    { name: 'VOSS', score: 512000 },
    { name: 'KETTLE', score: 128400 },
    { name: 'BRINE', score: 64200 },
    { name: 'PEBBLE', score: 12800 },
  ];
}

export function makeState(seed) {
  return {
    seed,
    phase: 'title', // title | serve | play | bonus | gameover
    score: 0,
    highScores: makeHighScores(),
    ballNumber: 1,
    ballsLeft: MAX_BALLS,
    ballsInPlay: 0,
    balls: [],
    tide: 0,
    tideMax: TIDE_MAX,
    multiplier: 1,
    multProgress: 0,
    locks: 0,
    locksNeeded: LOCKS_NEEDED,
    jackpot: 250000,
    jackpotLit: false,
    jackpotArmed: false,
    floodActive: false,
    floodBallsLeft: 0,
    ballSave: 0,
    ballSaveMax: BALL_SAVE_SECONDS,
    tilt: 0,
    tiltWarnings: 0,
    tilted: false,
    tiltTimer: 0,
    nudgeMeter: 0,
    missions: MISSION_DEFS.map((m) => ({ ...m, done: false })),
    missionProgress: { grind: 0, buoys: new Set(), tideDrops: 0 },
    dropBank: [false, false, false, false], // T I D E down?
    rollovers: [false, false, false],
    lanes: { leftOut: false, leftIn: false, rightIn: false, rightOut: false },
    spinner: 0,
    grindTotal: 0,
    sluiceHits: 0,
    millraceHits: 0,
    orbitHits: 0,
    bumperHits: [0, 0, 0],
    lockHits: 0,
    beaconHits: 0,
    floodgateHits: 0,
    longestBall: 0,
    ballTime: 0,
    ballsSaved: 0,
    totalHits: 0,
    popups: [],
    flashes: [],
    message: 'PRESS SPACE TO LAUNCH',
    messageTimer: 0,
    bonus: null,
    bonusTimer: 0,
    shake: 0,
    time: 0,
    plunger: { charge: 0, charging: false, ballReady: false },
    flippers: {
      left: { angle: 0.45, target: 0.45, flipping: false },
      right: { angle: Math.PI - 0.45, target: Math.PI - 0.45, flipping: false },
    },
    rampRun: null,
    stats: { drains: 0, nudges: 0 },
  };
}

export function missionDone(state, id) {
  const m = state.missions.find((x) => x.id === id);
  return m ? m.done : false;
}

export function completeMission(state, id) {
  const m = state.missions.find((x) => x.id === id);
  if (!m || m.done) return false;
  m.done = true;
  return true;
}

export function missionsDoneCount(state) {
  return state.missions.filter((m) => m.done).length;
}

export function addPopup(state, x, y, text, color) {
  state.popups.push({ x, y, text, color: color || '#ffd94d', life: 1.2, max: 1.2 });
}

export function addFlash(state, x, y, r, color) {
  state.flashes.push({ x, y, r, color, life: 0.35, max: 0.35 });
}

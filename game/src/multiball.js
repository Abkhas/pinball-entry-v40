// Multiball: three WHEEL locks (25 tide each) start FLOOD multiball — three
// balls on the table, jackpot lit, every jackpot paying at the multiplier.
// Locks persist across balls; the flood ends when two of the three drain.
import { LOCKS_NEEDED } from './constants.js';
import { makeBall } from './physics.js';
import { addPopup } from './state.js';

export const FLOOD_BALLS = 3;
export const FLOOD_JACKPOT_BONUS = 50000;

// Called when a ball reaches the WHEEL lock while pendingLock is set.
export function applyLock(state, ball) {
  if (!state.pendingLock) return false;
  state.pendingLock = false;
  state.locks = Math.min(LOCKS_NEEDED, state.locks + 1);
  // The locked ball leaves the table into the wheelhouse.
  const idx = state.balls.indexOf(ball);
  if (idx !== -1) state.balls.splice(idx, 1);
  state.ballsInPlay = state.balls.length;
  if (state.locks >= LOCKS_NEEDED) {
    startFlood(state);
  } else {
    state.message = 'BALL LOCKED ' + state.locks + '/' + LOCKS_NEEDED + ' — LOCK ' + (LOCKS_NEEDED - state.locks) + ' MORE';
    state.messageTimer = 2.5;
    serveNextBall(state);
  }
  return true;
}

export function startFlood(state) {
  state.floodActive = true;
  state.floodBallsLeft = FLOOD_BALLS;
  state.jackpotLit = true;
  state.jackpotArmed = true;
  state.score += FLOOD_JACKPOT_BONUS;
  state.message = 'FLOOD MULTIBALL — JACKPOT LIT AT x' + state.multiplier;
  state.messageTimer = 3;
  addPopup(state, 512, 300, 'FLOOD! JACKPOT LIT', '#fffbe8');
  const spots = [
    { x: 950, y: 560, vx: 0, vy: -1500 },
    { x: 300, y: 200, vx: 180, vy: 60 },
    { x: 700, y: 200, vx: -180, vy: 60 },
  ];
  for (const s of spots) {
    state.balls.push(makeBall(s.x, s.y, s.vx, s.vy));
  }
  state.ballsInPlay = state.balls.length;
  state.ballSave = state.ballSaveMax;
}

// A serve after a lock: a fresh ball in the plunger lane, ready to launch.
export function serveNextBall(state) {
  if (state.balls.length > 0) return;
  state.phase = 'serve';
  state.plunger.ballReady = true;
  state.ballSave = 0;
  state.message = 'PRESS SPACE TO LAUNCH';
}

// Drain during flood: the flood ends when only one ball is left.
export function floodDrain(state) {
  if (!state.floodActive) return;
  if (state.balls.length <= 1) {
    state.floodActive = false;
    state.locks = 0;
    state.message = 'FLOOD OVER — LOCKS RESET';
    state.messageTimer = 2.5;
  }
}

// Ball save: for BALL_SAVE_SECONDS after each launch, a drain returns the
// ball to the plunger instead of ending the ball. The HUD counts it down.
import { makeBall } from './physics.js';

export function startBallSave(state) {
  state.ballSave = state.ballSaveMax;
}

export function stepBallSave(state, dt) {
  if (state.ballSave > 0) state.ballSave = Math.max(0, state.ballSave - dt);
}

// A drain with save active: the ball is returned, the save is spent.
export function saveBall(state, ball) {
  if (state.ballSave <= 0) return false;
  const idx = state.balls.indexOf(ball);
  if (idx !== -1) state.balls.splice(idx, 1);
  state.ballsSaved += 1;
  state.ballSave = 0;
  state.message = 'BALL SAVED';
  state.messageTimer = 2;
  state.phase = 'serve';
  state.plunger.ballReady = true;
  state.ballsInPlay = 0;
  return true;
}

// Ball-save countdown label for the HUD (blank when inactive).
export function ballSaveLabel(state) {
  if (state.ballSave <= 0) return '';
  return 'BALL SAVE ' + state.ballSave.toFixed(0) + 's';
}

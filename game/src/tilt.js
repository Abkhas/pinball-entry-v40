// Nudge and tilt: N / M (or arrow keys) shove the table a few pixels and
// give the ball a sideways kick. Each nudge fills the meter; three nudges
// inside the window tilt the table — flippers die for two seconds and the
// ball is left to drain.
import { TILT_LIMIT } from './constants.js';

export const NUDGE_KICK = 260;
export const NUDGE_METER_MAX = 100;
export const NUDGE_FILL = 38;
export const NUDGE_DECAY = 22;
export const TILT_SECONDS = 2;

export function nudge(state, dir) {
  if (state.tilted || state.phase !== 'play') return;
  state.nudgeMeter = Math.min(NUDGE_METER_MAX, state.nudgeMeter + NUDGE_FILL);
  state.stats.nudges += 1;
  state.shake = 6;
  for (const ball of state.balls) {
    ball.vx += dir * NUDGE_KICK;
    ball.vy -= 40;
  }
  state.tiltWarnings += 1;
  if (state.tiltWarnings >= TILT_LIMIT) {
    state.tilted = true;
    state.tiltTimer = TILT_SECONDS;
    state.nudgeMeter = NUDGE_METER_MAX;
    state.message = 'TILT! FLIPPERS DEAD';
    state.messageTimer = TILT_SECONDS;
  } else if (state.tiltWarnings === TILT_LIMIT - 1) {
    state.message = 'CAREFUL — ONE MORE NUDGE TILTS';
    state.messageTimer = 1.5;
  }
}

export function stepTilt(state, dt) {
  if (state.nudgeMeter > 0) {
    state.nudgeMeter = Math.max(0, state.nudgeMeter - NUDGE_DECAY * dt);
  }
  if (state.tilted) {
    state.tiltTimer -= dt;
    if (state.tiltTimer <= 0) {
      state.tilted = false;
      state.tiltWarnings = 0;
      state.message = 'TILT OVER — PLAY ON';
      state.messageTimer = 1.5;
    }
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 22);
}

export function tiltLabel(state) {
  if (state.tilted) return 'TILT!';
  if (state.tiltWarnings === 2) return 'DANGER';
  if (state.tiltWarnings === 1) return 'WARNING';
  return '';
}

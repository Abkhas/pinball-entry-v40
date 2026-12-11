// Plunger: hold to charge, release to launch. Launch strength picks the
// skill-shot rollover: soft lands the 1,000 star, full power the 5,000 star.
import { PLUNGER } from './table.js';
import { makeBall } from './physics.js';

export const PLUNGER_MAX_CHARGE = 1;
export const PLUNGER_CHARGE_RATE = 1.4; // charges per second held
export const PLUNGER_MIN_VY = -620;
export const PLUNGER_MAX_VY = -1980;

export function startCharge(state) {
  state.plunger.charging = true;
  state.plunger.charge = 0;
}

export function stepCharge(state, dt) {
  if (!state.plunger.charging) return;
  state.plunger.charge = Math.min(
    PLUNGER_MAX_CHARGE,
    state.plunger.charge + PLUNGER_CHARGE_RATE * dt,
  );
}

// Release: spawn the ball in the lane with a velocity from the charge.
export function releasePlunger(state) {
  if (!state.plunger.charging) return null;
  const c = state.plunger.charge;
  state.plunger.charging = false;
  state.plunger.charge = 0;
  const vy = PLUNGER_MIN_VY + (PLUNGER_MAX_VY - PLUNGER_MIN_VY) * c;
  const ball = makeBall(PLUNGER.x, PLUNGER.restY, 0, vy);
  state.balls.push(ball);
  state.ballsInPlay = state.balls.length;
  state.ballSave = state.ballSaveMax;
  state.phase = 'play';
  return ball;
}

// Which skill-shot star a launch of this strength is aiming at.
export function skillShotTier(charge) {
  if (charge > 0.82) return { star: 1, value: 5000, label: 'SKILL SHOT 5,000' };
  if (charge > 0.45) return { star: 0, value: 1000, label: 'SKILL SHOT 1,000' };
  return { star: 2, value: 1000, label: 'SKILL SHOT 1,000' };
}

export function plungerSpringY(state) {
  // Spring compresses as charge grows: the plunger head drops.
  return PLUNGER.restY - state.plunger.charge * 0; // head stays; coil draws compressed below
}

export function plungerCoilHeight(state) {
  return 46 - state.plunger.charge * 30;
}

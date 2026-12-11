// Ramps and orbit: SLUICE feeds tide, MILLRACE builds multiplier, the ORBIT
// pays and feeds a little tide. A ramp run is a scripted arc: the ball rides
// the raised lane for a beat, then drops back to the table at the exit.
// While riding, the ball ignores walls and flippers.
import { RAMPS, inBox } from './table.js';
import { addPopup } from './state.js';

export const RAMP_RUN_SECONDS = 0.85;

function arcPoint(entry, exit, t) {
  // Quadratic bezier with a control point lifted above the straight line,
  // so the run reads as a raised ramp, not a teleport.
  const cx = (entry.x + exit.x) / 2;
  const cy = Math.min(entry.y, exit.y) - 120;
  const u = 1 - t;
  return {
    x: u * u * entry.x + 2 * u * t * cx + t * t * exit.x,
    y: u * u * entry.y + 2 * u * t * cy + t * t * exit.y,
  };
}

// Trigger check: a ball rising into a ramp mouth starts the run.
export function checkRampTriggers(state, ball, award) {
  if (ball.onRamp) return;
  const s = RAMPS.sluice;
  if (inBox(ball, s.mouth) && ball.vy < -120) {
    startRampRun(state, ball, 'sluice');
    award(state, 'sluice', s.entry.x, s.entry.y);
    state.tide = Math.min(99, state.tide + s.tide);
    state.sluiceHits += 1;
    addPopup(state, s.entry.x, s.entry.y - 20, '+10 TIDE', '#7fe3ef');
    return;
  }
  const m = RAMPS.millrace;
  if (inBox(ball, m.mouth) && ball.vy < -120) {
    startRampRun(state, ball, 'millrace');
    award(state, 'millrace', m.entry.x, m.entry.y);
    state.millraceHits += 1;
    state.multProgress += 1;
    if (state.multProgress >= 3 && state.multiplier < 5) {
      state.multProgress = 0;
      state.multiplier += 1;
      addPopup(state, m.entry.x, m.entry.y - 20, 'MULTIPLIER x' + state.multiplier, '#ffd94d');
    }
    return;
  }
  const o = RAMPS.orbit;
  if (inBox(ball, o.mouth) && ball.vx > 260) {
    award(state, 'orbit', 760, 130);
    state.tide = Math.min(99, state.tide + o.tide);
    state.orbitHits += 1;
    addPopup(state, 760, 130, '+5 TIDE', '#7fe3ef');
  }
}

function startRampRun(state, ball, which) {
  const ramp = RAMPS[which];
  ball.onRamp = { which, t: 0, from: { ...ramp.entry }, to: { ...ramp.exit } };
  ball.vx = 0;
  ball.vy = 0;
  state.rampRun = which;
}

export function stepRampRun(state, ball, dt) {
  if (!ball.onRamp) return;
  ball.onRamp.t += dt / RAMP_RUN_SECONDS;
  const t = Math.min(1, ball.onRamp.t);
  const p = arcPoint(ball.onRamp.from, ball.onRamp.to, t);
  ball.x = p.x;
  ball.y = p.y;
  ball.trail.push({ x: p.x, y: p.y, life: 0.45 });
  if (ball.trail.length > 26) ball.trail.shift();
  if (t >= 1) {
    ball.onRamp = null;
    state.rampRun = null;
    ball.vy = 120;
  }
}

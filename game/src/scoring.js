// Scoring: every award flows through award(), which applies the multiplier
// and posts the floating popup, so the HUD and the proof panel always agree
// with the score. The jackpot pays only while lit, and pays at the current
// multiplier — lighting it at x5 is the table's biggest single decision.
import { AWARD, MULT_MAX } from './constants.js';
import { addPopup } from './state.js';

export const BASE_POINTS = {
  bumper: AWARD.bumper,
  sling: AWARD.sling,
  drop: AWARD.dropTarget,
  rollover: AWARD.rollover,
  orbit: AWARD.orbit,
  sluice: AWARD.sluice,
  millrace: AWARD.millrace,
  millstone: AWARD.millstone,
  beacon: 5000,
  floodgate: 15000,
  lock: AWARD.lock,
  tideBankFull: AWARD.tideBankFull,
};

export function award(state, kind, x, y, value) {
  const base = value !== undefined ? value : BASE_POINTS[kind] || 0;
  const paid = base * state.multiplier;
  state.score += paid;
  if (x !== undefined) {
    addPopup(state, x, y, '+' + paid.toLocaleString('en-US'), kind === 'bumper' ? '#fff6dd' : '#ffd94d');
  }
  return paid;
}

// Jackpot: the BEACON shot pays it while lit, then the lamp goes dark and
// must be re-lit with 15 more tide. During FLOOD multiball it pays per ball.
export function collectJackpot(state, x, y) {
  if (!state.jackpotLit) return 0;
  const paid = state.jackpot * state.multiplier;
  state.score += paid;
  state.jackpotLit = false;
  state.jackpotArmed = false;
  addPopup(state, x, y, 'JACKPOT +' + paid.toLocaleString('en-US'), '#fffbe8');
  return paid;
}

// End-of-ball bonus. The proof panel prints exactly this math.
export function computeBonus(state) {
  const tideBonus = state.tide * 1000;
  const missionsDone = state.missions.filter((m) => m.done).length;
  const missionBonus = missionsDone * 5000;
  const timeBonus = Math.round(state.longestBall) * 100;
  return {
    tide: state.tide,
    tideBonus,
    missionsDone,
    missionBonus,
    ballSeconds: Math.round(state.longestBall),
    timeBonus,
    total: tideBonus + missionBonus + timeBonus,
  };
}

export function formatScore(n) {
  return Math.floor(n).toLocaleString('en-US');
}

export function multiplierLabel(state) {
  return 'x' + Math.min(state.multiplier, MULT_MAX);
}

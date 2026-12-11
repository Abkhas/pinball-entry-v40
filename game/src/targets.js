// Targets: the T-I-D-E drop bank, the three skill-shot rollovers, the
// inlane/outlane lights, and the four tide spenders. A spender hit with
// enough tide spends it and pays big; without tide it pays a pittance and
// flashes NEED TIDE — the spend is the decision, not the hit.
import { DROP_BANK, ROLLOVERS, SPENDERS } from './table.js';
import { COST } from './constants.js';
import { collectJackpot } from './scoring.js';
import { addFlash, addPopup, completeMission } from './state.js';

export const DROP_TARGET_W = 26;
export const DROP_TARGET_H = 30;
export const SPENDER_COOLDOWN = 0.9;

export function stepDropBank(state, ball, award) {
  for (let i = 0; i < DROP_BANK.length; i++) {
    if (state.dropBank[i]) continue;
    const t = DROP_BANK[i];
    if (
      Math.abs(ball.x - t.x) < DROP_TARGET_W / 2 + ball.r &&
      Math.abs(ball.y - t.y) < DROP_TARGET_H / 2 + ball.r &&
      ball.vy < 60
    ) {
      state.dropBank[i] = true;
      state.totalHits += 1;
      state.missionProgress.tideDrops += 1;
      award(state, 'drop', t.x, t.y);
      addFlash(state, t.x, t.y, 26, '#ffd94d');
      ball.vy = Math.abs(ball.vy) * 0.4 + 60;
      if (state.dropBank.every(Boolean)) {
        award(state, 'tideBankFull', 180, 330);
        addPopup(state, 180, 300, 'T-I-D-E COMPLETE', '#ffd94d');
        completeMission(state, 'tide');
        state.dropBank = [false, false, false, false];
      }
    }
  }
}

export function stepRollovers(state, ball, award) {
  for (let i = 0; i < ROLLOVERS.length; i++) {
    if (state.rollovers[i]) continue;
    const r = ROLLOVERS[i];
    if (Math.hypot(ball.x - r.x, ball.y - r.y) < 22) {
      state.rollovers[i] = true;
      state.totalHits += 1;
      award(state, 'rollover', r.x, r.y, r.value);
      addFlash(state, r.x, r.y, 24, '#fffbe8');
      if (state.rollovers.every(Boolean)) {
        state.rollovers = [false, false, false];
        state.tide = Math.min(99, state.tide + 5);
        addPopup(state, 486, 110, 'STARS +5 TIDE', '#7fe3ef');
      }
    }
  }
}

// Inlane / outlane lights: passing a lane lights it; all four lit banks a bonus.
export function stepLanes(state, ball) {
  const lanes = [
    { key: 'leftOut', x: 123, y: 500 },
    { key: 'leftIn', x: 231, y: 500 },
    { key: 'rightIn', x: 715, y: 500 },
    { key: 'rightOut', x: 826, y: 500 },
  ];
  for (const lane of lanes) {
    if (state.lanes[lane.key]) continue;
    if (Math.abs(ball.x - lane.x) < 18 && Math.abs(ball.y - lane.y) < 40) {
      state.lanes[lane.key] = true;
      if (Object.values(state.lanes).every(Boolean)) {
        state.lanes = { leftOut: false, leftIn: false, rightIn: false, rightOut: false };
        state.score += 5000 * state.multiplier;
        addPopup(state, 486, 470, 'LANES +5,000', '#ffd94d');
      }
    }
  }
}

// Spender shots. `now` is the game clock; a per-spender cooldown stops a
// single pass from spending twice.
export function stepSpenders(state, ball, award, now) {
  state._spenderCd = state._spenderCd || {};
  trySpender(state, ball, 'millstone', SPENDERS.millstone, award, now);
  trySpender(state, ball, 'beacon', SPENDERS.beacon, award, now);
  trySpender(state, ball, 'floodgate', SPENDERS.floodgate, award, now);
  trySpender(state, ball, 'wheel', SPENDERS.wheel, award, now);
}

function trySpender(state, ball, key, def, award, now) {
  if (state._spenderCd[key] && now - state._spenderCd[key] < SPENDER_COOLDOWN) return;
  if (Math.hypot(ball.x - def.x, ball.y - def.y) > def.r + ball.r + 2) return;
  if (Math.abs(ball.vy) < 40 && Math.abs(ball.vx) < 40) return;
  state._spenderCd[key] = now;
  // A lit BEACON pays the jackpot on the next hit — collecting costs no tide.
  if (key === 'beacon' && state.jackpotLit) {
    collectJackpot(state, def.x, def.y);
    return;
  }
  const cost = COST[key === 'wheel' ? 'wheelLock' : key];
  if (state.tide < cost) {
    addPopup(state, def.x, def.y - def.r - 8, 'NEED ' + cost + ' TIDE', '#d94f30');
    state.score += 100;
    return;
  }
  state.tide -= cost;
  if (key === 'millstone') {
    state.grindTotal += 10000;
    state.missionProgress.grind += 10000;
    award(state, 'millstone', def.x, def.y);
    addPopup(state, def.x, def.y - 60, 'GRIND 10,000', '#ffd94d');
    if (state.missionProgress.grind >= 50000) completeMission(state, 'grind');
  } else if (key === 'beacon') {
    state.jackpotArmed = true;
    state.jackpotLit = true;
    state.beaconHits += 1;
    award(state, 'beacon', def.x, def.y);
    addPopup(state, def.x, def.y - 44, 'BEACON LIT', '#fffbe8');
    completeMission(state, 'beacon');
  } else if (key === 'floodgate') {
    state.floodgateHits += 1;
    if (state.multiplier < 5) {
      state.multiplier += 1;
      award(state, 'floodgate', def.x, def.y);
      addPopup(state, def.x, def.y - 48, 'MULTIPLIER x' + state.multiplier, '#ffd94d');
      if (state.multiplier >= 5) completeMission(state, 'mult');
    } else {
      state.score += 25000;
      addPopup(state, def.x, def.y - 48, 'MAX x5 +25,000', '#ffd94d');
    }
  } else if (key === 'wheel') {
    state.lockHits += 1;
    award(state, 'lock', def.x, def.y);
    addPopup(state, def.x, def.y - 48, 'BALL LOCKED ' + Math.min(state.locks + 1, 3) + '/3', '#7fe3ef');
    completeMission(state, 'lock');
    // The actual lock count is applied by multiball.js (it removes the ball).
    state.pendingLock = true;
  }
}

// Bonus: the between-balls bill. The ball's tide, finished missions and
// longest ball time are counted out, then the total joins the score. The
// proof shot prints this same math as a big-number panel.
import { computeBonus } from './scoring.js';

export const BONUS_COUNT_SECONDS = 2.4;

export function startBonus(state) {
  state.bonus = computeBonus(state);
  state.bonusTimer = BONUS_COUNT_SECONDS;
  state.phase = 'bonus';
  state.message = 'BALL BONUS';
  state.messageTimer = BONUS_COUNT_SECONDS;
}

export function stepBonus(state, dt) {
  if (state.phase !== 'bonus' || !state.bonus) return;
  state.bonusTimer -= dt;
  if (state.bonusTimer <= 0) {
    state.score += state.bonus.total;
    state.bonus = null;
    state.ballTime = 0;
    state.longestBall = 0;
    nextBall(state);
  }
}

function nextBall(state) {
  state.ballNumber += 1;
  state.balls = [];
  state.ballsInPlay = 0;
  state.tide = 0;
  state.ballSave = 0;
  if (state.ballNumber > 3) {
    state.phase = 'gameover';
    state.message = 'GAME OVER — PRESS R TO PLAY AGAIN';
    state.messageTimer = 0;
    return;
  }
  state.plunger.ballReady = true;
  state.phase = 'serve';
  state.message = 'BALL ' + state.ballNumber + ' — PRESS SPACE';
  state.messageTimer = 2;
}

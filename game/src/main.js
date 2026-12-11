// TIDEWHEEL main: fixed-timestep loop, collision pipeline, drains, locks,
// bonus and game over. Demo shots (?shot=cover|aim|proof|flood) stage one
// deterministic frame of this same code and render it once.
import { VIEW_W, VIEW_H, BALL_SAVE_SECONDS } from './constants.js';
import { makeRng } from './rng.js';
import { makeState } from './state.js';
import { FIXED_DT, SUBSTEPS, stepBall, decayTrail, collideSegment } from './physics.js';
import { buildWalls } from './table.js';
import { stepFlippers, collideFlipper } from './flippers.js';
import { stepBumpers, stepSlings } from './bumpers.js';
import { checkRampTriggers, stepRampRun } from './ramps.js';
import { stepDropBank, stepRollovers, stepLanes, stepSpenders } from './targets.js';
import { award, collectJackpot } from './scoring.js';
import { checkMissionProgress } from './modes.js';
import { applyLock, floodDrain } from './multiball.js';
import { startBallSave, stepBallSave, saveBall } from './ballsave.js';
import { stepTilt } from './tilt.js';
import { startBonus, stepBonus } from './bonus.js';
import { bindInput } from './input.js';
import { sfx } from './audio.js';
import { drawTable, drawBall } from './render.js';
import { drawHud, drawProof, drawTitle, drawGameOver, drawBonusPanel } from './hud.js';
import { stageShot, shotFromUrl } from './demo.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 4242);
const rng = makeRng(seed);
let state = makeState(seed);
let walls = buildWalls();
let accumulator = 0;
let last = performance.now();
let paused = false;

function reset() {
  state = makeState(seed);
  walls = buildWalls();
  accumulator = 0;
}

function awardFx(kind, x, y, value) {
  const paid = award(state, kind, x, y, value);
  if (kind === 'bumper') sfx.bumper();
  else if (kind === 'ramp' || kind === 'sluice' || kind === 'millrace') sfx.ramp();
  else sfx.target();
  return paid;
}

bindInput(canvas, state, {
  onStart() {
    if (state.phase === 'title') {
      state.phase = 'serve';
      state.plunger.ballReady = true;
      state.message = 'PRESS SPACE TO LAUNCH';
    }
  },
  onRestart() { reset(); state.phase = 'title'; },
  onLaunch(ball) {
    startBallSave(state);
    state.ballTime = 0;
    state.message = '';
  },
  onFlipper() { sfx.flipper(); },
  onPause() { paused = !paused; },
});

function drainBall(ball) {
  const idx = state.balls.indexOf(ball);
  if (idx === -1) return;
  // Ball save first: the ball comes back.
  if (saveBall(state, ball)) {
    sfx.save();
    return;
  }
  state.balls.splice(idx, 1);
  state.ballsInPlay = state.balls.length;
  state.stats.drains += 1;
  sfx.drain();
  floodDrain(state);
  if (state.balls.length === 0 && !state.floodActive) {
    startBonus(state);
  } else if (state.balls.length === 0) {
    state.phase = 'serve';
    state.plunger.ballReady = true;
  }
}

function stepPhysics(dt) {
  stepFlippers(state, dt);
  stepBallSave(state, dt);
  stepTilt(state, dt);
  if (state.floodActive && state.floodTimer > 0) state.floodTimer -= dt;
  if (state.ballTime !== undefined && state.phase === 'play') {
    state.ballTime += dt;
    if (state.ballTime > state.longestBall) state.longestBall = state.ballTime;
  }
  for (const ball of [...state.balls]) {
    if (ball.onRamp) {
      stepRampRun(state, ball, dt);
      continue;
    }
    const sub = dt / SUBSTEPS;
    for (let s = 0; s < SUBSTEPS; s++) {
      stepBall(ball, sub);
      for (const w of walls) collideSegment(ball, w[0], w[1], w[2], w[3]);
      collideFlipper(state, ball, 'left');
      collideFlipper(state, ball, 'right');
    }
    decayTrail(ball, dt);
    stepBumpers(state, ball, awardFx);
    stepSlings(state, ball, awardFx);
    checkRampTriggers(state, ball, awardFx);
    stepDropBank(state, ball, awardFx);
    stepRollovers(state, ball, awardFx);
    stepLanes(state, ball);
    stepSpenders(state, ball, awardFx, state.time);
    // Collect a lit jackpot by hitting the BEACON insert again.
    if (state.jackpotLit && Math.hypot(ball.x - 486, ball.y - 165) < 40) {
      collectJackpot(state, 486, 165);
      sfx.jackpot();
    }
    if (state.pendingLock) {
      applyLock(state, ball);
      sfx.lock();
    }
    // Ball fell back into the plunger lane: it rests, ready to re-launch.
    if (ball.x > 920 && ball.y > 596 && Math.abs(ball.vy) < 80 && state.phase === 'play') {
      const idx = state.balls.indexOf(ball);
      if (idx !== -1) state.balls.splice(idx, 1);
      state.ballsInPlay = state.balls.length;
      if (state.balls.length === 0) {
        state.phase = 'serve';
        state.plunger.ballReady = true;
        state.message = 'PRESS SPACE TO LAUNCH';
      }
      continue;
    }
    // Drain: below the flippers, outside the plunger lane.
    if (ball.y > 628 && ball.x < 910) {
      drainBall(ball);
    }
  }
  checkMissionProgress(state);
}

function stepFrame(dt) {
  state.time += dt;
  if (state.messageTimer > 0) state.messageTimer -= dt;
  for (const p of state.popups) { p.life -= dt; p.y -= 22 * dt; }
  state.popups = state.popups.filter((p) => p.life > 0);
  for (const f of state.flashes) f.life -= dt;
  state.flashes = state.flashes.filter((f) => f.life > 0);
  if (state.plunger.charging) {
    // Charge is advanced by input timing; keep it visible while held.
  }
  if (state.phase === 'play') stepPhysics(dt);
  else if (state.phase === 'bonus') stepBonus(state, dt);
  else if (state.phase === 'serve') {
    stepFlippers(state, dt);
    stepBallSave(state, dt);
  }
}

function render() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((rng() - 0.5) * state.shake, (rng() - 0.5) * state.shake);
  }
  drawTable(ctx, state, state.time);
  for (const ball of state.balls) drawBall(ctx, ball);
  // Awaiting launch: a ball sits in the plunger lane.
  if (state.phase === 'serve' && state.plunger.ballReady) {
    drawBall(ctx, { x: 950, y: 600, r: 9, trail: [] });
  }
  if (state.phase !== 'proof') drawHud(ctx, state);
  ctx.restore();
  if (state.phase === 'title') drawTitle(ctx, state);
  else if (state.phase === 'proof') drawProof(ctx, state);
  else if (state.phase === 'bonus') drawBonusPanel(ctx, state);
  else if (state.phase === 'gameover') drawGameOver(ctx, state);
}

function frame(now) {
  requestAnimationFrame(frame);
  if (paused) { last = now; return; }
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  accumulator += dt;
  while (accumulator >= FIXED_DT) {
    stepFrame(FIXED_DT);
    accumulator -= FIXED_DT;
  }
  render();
}

// Demo shot: stage one deterministic frame and render it once, no loop.
const shot = shotFromUrl();
if (shot) {
  const staged = stageShot(state, shot);
  state.time = 12;
  render();
  window.__tidewheel = { state, shot, staged };
  document.getElementById('status').textContent =
    `TIDEWHEEL ${shot} shot: score ${state.score}, ball ${state.ballNumber}`;
} else {
  window.__tidewheel = { state };
  requestAnimationFrame(frame);
}

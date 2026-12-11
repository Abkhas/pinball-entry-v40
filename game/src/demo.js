// Demo staging: ?shot=cover|aim|proof|flood&seed=4242 renders one
// deterministic frame of the same game code the player plays. One consistent
// save state across all four shots: the score grows, the ball count advances
// 1 -> 2 -> 2 -> 3, and multiplier / missions / locks only move forward.
import { makeBall } from './physics.js';
import { addPopup, addFlash } from './state.js';

function trailFor(x, y, vx, vy, n) {
  const pts = [];
  for (let i = n; i >= 1; i--) {
    pts.push({ x: x - vx * 0.008 * i, y: y - vy * 0.008 * i, life: 0.45 - i * 0.012 });
  }
  return pts;
}

function stageCommon(state, opts) {
  state.phase = 'play';
  state.score = opts.score;
  state.ballNumber = opts.ball;
  state.multiplier = opts.mult;
  state.tide = opts.tide;
  state.locks = opts.locks;
  state.ballSave = opts.ballSave || 0;
  state.nudgeMeter = opts.nudge || 0;
  state.longestBall = opts.longestBall || 0;
  state.ballsSaved = opts.ballsSaved || 0;
  state.sluiceHits = opts.sluice || 0;
  state.millraceHits = opts.millrace || 0;
  state.orbitHits = opts.orbit || 0;
  state.bumperHits = opts.bumpers || [0, 0, 0];
  state.jackpotLit = !!opts.jackpotLit;
  state.jackpotArmed = !!opts.jackpotLit;
  state.floodActive = !!opts.flood;
  state.floodTimer = opts.floodTimer || 0;
  state.message = opts.message || '';
  state.messageTimer = 0;
  state.missions.forEach((m, i) => { m.done = i < (opts.missions || 0); });
  state.dropBank = opts.drops || [false, false, false, false];
  state.rollovers = opts.stars || [false, false, false];
  state.lanes = opts.lanes || { leftOut: false, leftIn: false, rightIn: false, rightOut: false };
  state.plunger.charge = opts.plunger || 0;
  state.plunger.charging = (opts.plunger || 0) > 0;
  state.time = 12;
}

export function stageShot(state, shot) {
  state.balls = [];
  state.popups = [];
  state.flashes = [];
  if (shot === 'cover') {
    stageCommon(state, {
      score: 128400, ball: 1, mult: 2, tide: 34, locks: 1, missions: 1,
      drops: [true, true, false, false], sluice: 2, millrace: 1, orbit: 1,
      bumpers: [2, 1, 0], longestBall: 21, ballsSaved: 0, jackpotLit: true,
      message: 'SLUICE FEEDS THE TIDE',
    });
    // Ball mid-flight toward the lit SLUICE ramp, trail behind it.
    const ball = makeBall(238, 250, -260, -420);
    ball.trail = trailFor(238, 250, -260, -420, 16);
    state.balls = [ball];
    state.ballsInPlay = 1;
    // Left flipper mid-snap (~15-25 deg up from rest), right at rest.
    state.flippers.left.angle = 0.05;
    state.flippers.left.flipping = true;
    state.flippers.right.angle = Math.PI - 0.45;
    addFlash(state, 486, 220, 40, '#ffe08a');
    addPopup(state, 545, 195, '+250', '#fff6dd');
    state.messageTimer = 2;
    return { proof: false };
  }
  if (shot === 'aim') {
    stageCommon(state, {
      score: 308000, ball: 2, mult: 3, tide: 41, locks: 1, missions: 2,
      drops: [true, true, true, false], sluice: 4, millrace: 2, orbit: 2,
      bumpers: [3, 2, 1], longestBall: 38, ballsSaved: 1, ballSave: 8, nudge: 40,
      plunger: 0.65, stars: [true, false, true],
      lanes: { leftOut: false, leftIn: true, rightIn: true, rightOut: false },
      message: 'PICK A LANE — SLUICE 25,000 OR MILLRACE 4,000',
    });
    // Ball cradled on the left flipper, aimed up the lit SLUICE lane.
    const ball = makeBall(478, 552, 0, 0);
    ball.trail = trailFor(478, 552, 0, 0, 4);
    ball.cradled = true;
    state.balls = [ball];
    state.ballsInPlay = 1;
    state.flippers.left.angle = 0.45;
    state.flippers.right.angle = Math.PI - 0.45;
    addPopup(state, 478, 510, '+5,000', '#ffd94d');
    state.messageTimer = 2;
    return { proof: false };
  }
  if (shot === 'proof') {
    stageCommon(state, {
      score: 512000, ball: 2, mult: 3, tide: 42, locks: 2, missions: 3,
      drops: [true, true, true, false], sluice: 4, millrace: 3, orbit: 2,
      bumpers: [4, 3, 2], longestBall: 48, ballsSaved: 2,
      stars: [true, true, false],
    });
    // A quiet table behind the panel: one ball resting low, flippers at rest.
    const ball = makeBall(500, 420, 0, 0);
    ball.trail = trailFor(500, 420, 0, 0, 3);
    state.balls = [ball];
    state.ballsInPlay = 1;
    state.phase = 'proof';
    return { proof: true };
  }
  // flood
  stageCommon(state, {
    score: 812900, ball: 3, mult: 5, tide: 58, locks: 3, missions: 4,
    drops: [true, true, true, true], sluice: 7, millrace: 6, orbit: 4,
    bumpers: [6, 5, 4], longestBall: 52, ballsSaved: 2, ballSave: 9,
    jackpotLit: true, flood: true, floodTimer: 12,
    stars: [true, true, true],
    message: 'FLOOD MULTIBALL — JACKPOT LIT AT x5',
  });
  const b1 = makeBall(300, 220, 320, 180);
  b1.trail = trailFor(300, 220, 320, 180, 18);
  const b2 = makeBall(720, 380, -280, -320);
  b2.trail = trailFor(720, 380, -280, -320, 18);
  state.balls = [b1, b2];
  state.ballsInPlay = 2;
  state.flippers.left.angle = -0.2;
  state.flippers.left.flipping = true;
  state.flippers.right.angle = Math.PI - 0.45;
  addFlash(state, 486, 165, 46, '#fffbe8');
  addPopup(state, 486, 245, 'JACKPOT 1,250,000', '#fffbe8');
  state.messageTimer = 3;
  return { proof: false };
}

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  if (shot === 'cover' || shot === 'aim' || shot === 'proof' || shot === 'flood') return shot;
  return null;
}

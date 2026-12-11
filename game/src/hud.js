// TIDEWHEEL HUD: score, ball, multiplier and jackpot at the top corners,
// tide meter + mission pips + save/nudge/flood countdowns along the bottom,
// and the big-number proof panel. Type stays 13px or larger everywhere.
import { PALETTE } from './constants.js';
import { formatScore, computeBonus } from './scoring.js';
import { missionsDoneCount } from './state.js';

function label(ctx, text, x, y, size, color, weight, align) {
  ctx.font = `${weight || 'bold'} ${size}px Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function outlined(ctx, text, x, y, size, color, align) {
  ctx.font = `bold ${size}px Verdana, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(40, 20, 0, 0.85)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawHud(ctx, state) {
  // Top-left: score.
  outlined(ctx, 'SCORE', 64, 18, 13, PALETTE.brassBright, 'left');
  outlined(ctx, formatScore(state.score), 64, 42, 30, PALETTE.cream, 'left');
  // Top-right: ball, multiplier, jackpot.
  outlined(ctx, `BALL ${state.ballNumber}/3`, 960, 18, 16, PALETTE.cream, 'right');
  outlined(ctx, `x${state.multiplier}  MULTIPLIER`, 960, 40, 14, PALETTE.brassBright, 'right');
  const jack = state.jackpotLit
    ? `JACKPOT ${formatScore(state.jackpot * state.multiplier)} LIT`
    : `JACKPOT ${formatScore(state.jackpot)}`;
  outlined(ctx, jack, 960, 60, 13, state.jackpotLit ? '#fffbe8' : PALETTE.cream, 'right');

  // Bottom strip: tide meter, missions, countdowns.
  ctx.fillStyle = 'rgba(30, 15, 0, 0.72)';
  ctx.fillRect(40, 600, 944, 40);
  // Tide meter.
  label(ctx, 'TIDE', 64, 620, 14, PALETTE.waterGlow, 'bold', 'left');
  ctx.fillStyle = '#0e4a56';
  ctx.fillRect(120, 612, 180, 16);
  ctx.fillStyle = PALETTE.waterGlow;
  ctx.fillRect(120, 612, 180 * (state.tide / 99), 16);
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.brass;
  ctx.strokeRect(120, 612, 180, 16);
  label(ctx, `${state.tide}`, 308, 620, 14, PALETTE.cream, 'bold', 'left');
  // Mission pips.
  const done = missionsDoneCount(state);
  label(ctx, `MISSIONS ${done}/6`, 380, 620, 14, PALETTE.cream, 'bold', 'left');
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(500 + i * 22, 620, 7, 0, Math.PI * 2);
    ctx.fillStyle = state.missions[i].done ? '#7fc24a' : '#5a3c14';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.brass;
    ctx.stroke();
  }
  // Countdowns, right side.
  let rx = 960;
  if (state.floodActive) {
    outlined(ctx, `FLOOD ${Math.ceil(state.floodTimer)}s`, rx, 620, 15, '#fffbe8', 'right');
    rx -= 130;
  }
  if (state.ballSave > 0) {
    outlined(ctx, `BALL SAVE ${state.ballSave.toFixed(0)}s`, rx, 620, 15, '#7fe3ef', 'right');
    rx -= 170;
  }
  if (state.nudgeMeter > 4) {
    label(ctx, 'NUDGE', rx - 60, 620, 13, PALETTE.cream, 'bold', 'right');
    ctx.fillStyle = '#5a3c14';
    ctx.fillRect(rx - 56, 613, 52, 14);
    ctx.fillStyle = state.nudgeMeter > 70 ? '#d94f30' : '#ffd94d';
    ctx.fillRect(rx - 56, 613, 52 * (state.nudgeMeter / 100), 14);
  }
  if (state.tilted) {
    outlined(ctx, 'TILT!', 700, 620, 18, '#d94f30', 'center');
  }

  // Centre message line — mid-table, clear of the flippers and the HUD.
  if (state.message && state.messageTimer > 0) {
    outlined(ctx, state.message, 512, 440, 17, PALETTE.cream, 'center');
  }
}

// The big-number proof panel: score, the ladder with the target to beat,
// multiplier ladder, named missions, per-shot counts, and bonus math that
// adds up. It reads the same state the game itself uses.
export function drawProof(ctx, state) {
  ctx.fillStyle = 'rgba(20, 10, 0, 0.74)';
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = '#f7cf7d';
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(172, 30, 680, 580, 16);
  ctx.fill();
  ctx.stroke();
  label(ctx, 'BALL BONUS — PROOF', 512, 62, 24, '#2a1a08', 'bold');
  label(ctx, 'SCORE', 512, 96, 15, '#5a3c14', 'bold');
  label(ctx, formatScore(state.score), 512, 128, 40, '#2a1a08', 'bold');
  // High-score ladder with the target to beat.
  label(ctx, 'HIGH SCORES — TO BEAT', 512, 170, 15, '#5a3c14', 'bold');
  const sorted = [...state.highScores].sort((a, b) => b.score - a.score);
  sorted.forEach((row, i) => {
    const y = 196 + i * 26;
    const you = row.score === state.score;
    label(ctx, `${i + 1}. ${row.name}`, 330, y, 16, you ? '#0e4a56' : '#2a1a08', 'bold', 'left');
    label(ctx, formatScore(row.score) + (you ? '  ← YOUR RUN' : ''), 700, y, 16, you ? '#0e4a56' : '#2a1a08', 'bold', 'right');
    if (you) {
      ctx.strokeStyle = '#0e4a56';
      ctx.lineWidth = 2;
      ctx.strokeRect(300, y - 12, 424, 24);
    }
  });
  // The target is the smallest ladder entry still above this run.
  const above = [...sorted].reverse().find((r) => r.score > state.score);
  if (above) {
    label(ctx, `TARGET TO BEAT: ${above.name} — ${formatScore(above.score)}`, 512, 360, 15, '#d94f30', 'bold');
  }
  // Multiplier ladder.
  label(ctx, 'MULTIPLIER', 512, 390, 15, '#5a3c14', 'bold');
  for (let m = 2; m <= 5; m++) {
    const x = 372 + (m - 2) * 92;
    ctx.beginPath();
    ctx.roundRect(x - 38, 404, 76, 30, 8);
    ctx.fillStyle = m === state.multiplier ? '#2a1a08' : '#d9ab5e';
    ctx.fill();
    label(ctx, 'x' + m, x, 419, 16, m === state.multiplier ? '#ffd94d' : '#2a1a08', 'bold');
  }
  // Missions.
  label(ctx, `MISSIONS ${missionsDoneCount(state)}/6`, 512, 458, 15, '#5a3c14', 'bold');
  state.missions.forEach((m, i) => {
    const x = i < 3 ? 300 : 300;
    const y = 480 + (i % 3) * 22;
    const col = i < 3 ? 0 : 1;
    label(ctx, `${m.done ? '✓' : '·'} ${m.name}`, 300 + col * 300, y, 14, m.done ? '#0e4a56' : '#5a3c14', 'bold', 'left');
  });
  // Per-shot counts + ball stats.
  label(ctx, `SLUICE ${state.sluiceHits}   MILLRACE ${state.millraceHits}   ORBIT ${state.orbitHits}   BUMPERS ${state.bumperHits.reduce((a, b) => a + b, 0)}`, 512, 544, 13, '#2a1a08', 'bold');
  label(ctx, `LONGEST BALL ${Math.round(state.longestBall)}s   BALLS SAVED ${state.ballsSaved}`, 512, 566, 13, '#2a1a08', 'bold');
  // Bonus math — must add up.
  const b = computeBonus(state);
  label(ctx, `BONUS: TIDE ${b.tide} x 1,000 = ${formatScore(b.tideBonus)}  +  MISSIONS ${b.missionsDone} x 5,000 = ${formatScore(b.missionBonus)}  +  TIME ${b.ballSeconds}s x 100 = ${formatScore(b.timeBonus)}  =  ${formatScore(b.total)}`, 512, 592, 13, '#2a1a08', 'bold');
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20, 10, 0, 0.55)';
  ctx.fillRect(0, 0, 1024, 640);
  outlined(ctx, 'TIDEWHEEL', 512, 200, 64, PALETTE.brassBright, 'center');
  outlined(ctx, 'THE TIDE-MILL TABLE', 512, 252, 24, PALETTE.cream, 'center');
  outlined(ctx, 'ONE TIDE. FOUR SPENDERS. EVERY BALL A DECISION.', 512, 300, 17, PALETTE.cream, 'center');
  outlined(ctx, 'SLUICE feeds tide — MILLSTONE grinds it — BEACON lights the jackpot', 512, 330, 15, PALETTE.cream, 'center');
  outlined(ctx, 'FLOODGATE raises the multiplier — WHEEL LOCK starts FLOOD multiball', 512, 354, 15, PALETTE.cream, 'center');
  outlined(ctx, 'PRESS SPACE TO LAUNCH', 512, 420, 22, '#fffbe8', 'center');
  outlined(ctx, 'Z / LEFT flipper    / / RIGHT flipper    N M nudge    SPACE plunger', 512, 462, 14, PALETTE.cream, 'center');
}

export function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(20, 10, 0, 0.72)';
  ctx.fillRect(0, 0, 1024, 640);
  outlined(ctx, 'GAME OVER', 512, 180, 52, PALETTE.brassBright, 'center');
  outlined(ctx, 'FINAL SCORE  ' + formatScore(state.score), 512, 250, 26, PALETTE.cream, 'center');
  const top = [...state.highScores].sort((a, b) => b.score - a.score).slice(0, 3);
  top.forEach((row, i) => {
    outlined(ctx, `${i + 1}. ${row.name} — ${formatScore(row.score)}`, 512, 300 + i * 34, 18, PALETTE.cream, 'center');
  });
  outlined(ctx, 'PRESS R TO PLAY AGAIN', 512, 440, 20, '#fffbe8', 'center');
}

export function drawBonusPanel(ctx, state) {
  if (!state.bonus) return;
  const b = state.bonus;
  ctx.fillStyle = 'rgba(20, 10, 0, 0.6)';
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = '#f7cf7d';
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(262, 180, 500, 280, 16);
  ctx.fill();
  ctx.stroke();
  label(ctx, 'BALL BONUS', 512, 214, 26, '#2a1a08', 'bold');
  label(ctx, `TIDE ${b.tide} x 1,000 = ${formatScore(b.tideBonus)}`, 512, 258, 17, '#2a1a08', 'bold');
  label(ctx, `MISSIONS ${b.missionsDone} x 5,000 = ${formatScore(b.missionBonus)}`, 512, 290, 17, '#2a1a08', 'bold');
  label(ctx, `BALL TIME ${b.ballSeconds}s x 100 = ${formatScore(b.timeBonus)}`, 512, 322, 17, '#2a1a08', 'bold');
  label(ctx, `TOTAL +${formatScore(b.total)}`, 512, 366, 22, '#d94f30', 'bold');
  label(ctx, 'COUNTING DOWN…', 512, 412, 14, '#5a3c14', 'bold');
}

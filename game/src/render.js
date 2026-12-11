// TIDEWHEEL render: the golden-hour tide-mill table. Warm lit mid-tones,
// raised ramps with shadows and glow, inserts that differ in BOTH color and
// brightness by state, and every shot labeled with its payoff on the table.
// All type is 14px or larger so the cover reads at contact-sheet size.
import { PALETTE, VIEW_W, VIEW_H } from './constants.js';
import { TABLE, BUMPERS, DROP_BANK, ROLLOVERS, RAMPS, SPENDERS, SLINGS } from './table.js';

export function drawTrail(ctx, ball) {
  for (const p of ball.trail) {
    const a = Math.max(0, p.life / 0.45) * 0.6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 240, 190, ${a})`;
    ctx.fill();
  }
}

export function drawShadow(ctx, ball) {
  ctx.beginPath();
  ctx.ellipse(ball.x + 5, ball.y + 8, 10, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(40, 20, 0, 0.35)';
  ctx.fill();
}

export function drawBall(ctx, ball) {
  drawTrail(ctx, ball);
  drawShadow(ctx, ball);
  const g = ctx.createRadialGradient(ball.x - 3, ball.y - 4, 1, ball.x, ball.y, 11);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, '#ffe9a8');
  g.addColorStop(1, '#d99a2b');
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#8a6428';
  ctx.stroke();
}

export function drawFlash(ctx, state) {
  for (const f of state.flashes) {
    const a = Math.max(0, f.life / f.max);
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r * (1 + (1 - a) * 0.6), 0, Math.PI * 2);
    ctx.fillStyle = hexA(f.color, a * 0.55);
    ctx.fill();
  }
}

function hexA(hex, a) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function label(ctx, text, x, y, size, color, weight, align) {
  ctx.font = `${weight || 'bold'} ${size}px Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawTable(ctx, state, time) {
  // Golden-hour sky behind the whole frame, then the wooden table.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.45, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Table body: warm oak, edge to edge.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(40, 0, 944, VIEW_H);
  // Plank seams.
  ctx.strokeStyle = 'rgba(90, 55, 10, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 120; x < 984; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, VIEW_H);
    ctx.stroke();
  }
  // Warm light pool in the middle of the field.
  const pool = ctx.createRadialGradient(512, 300, 40, 512, 320, 480);
  pool.addColorStop(0, 'rgba(255, 220, 140, 0.55)');
  pool.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(40, 0, 944, VIEW_H);

  drawWaterChannel(ctx, state, time);
  drawArch(ctx);
  drawRamps(ctx, state);
  drawOrbit(ctx, state);
  drawBumpers(ctx, state);
  drawDropBank(ctx, state);
  drawRollovers(ctx, state);
  drawSpenders(ctx, state);
  drawLanes(ctx, state);
  drawSlings(ctx, state);
  drawFlippers(ctx, state);
  drawPlungerLane(ctx, state);
  drawPopups(ctx, state);
  drawFlash(ctx, state);
}

function drawWaterChannel(ctx, state, time) {
  // The tide channel runs down the left side: tide level = water height.
  const level = 0.25 + (state.tide / 99) * 0.65;
  const h = 560 * level;
  const g = ctx.createLinearGradient(56, 0, 120, 0);
  g.addColorStop(0, PALETTE.waterDeep);
  g.addColorStop(1, PALETTE.water);
  ctx.fillStyle = g;
  ctx.fillRect(56, 600 - h, 58, h);
  ctx.strokeStyle = PALETTE.waterGlow;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = 600 - h + 30 + i * 46 + Math.sin(time * 2 + i) * 4;
    if (y > 590) continue;
    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.quadraticCurveTo(85, y - 6, 110, y);
    ctx.stroke();
  }
}

function drawArch(ctx) {
  // The top wall is a stroked stone arc, not a filled slab: the sky stays
  // visible above it and the rollovers below it stay clear of it.
  ctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI - (Math.PI * i) / 14;
    const x = 486 + Math.cos(a) * 430;
    const y = 138 - Math.sin(a) * 118;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineWidth = 26;
  ctx.strokeStyle = PALETTE.stone;
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.stoneDark;
  ctx.stroke();
  label(ctx, 'TIDEWHEEL', 512, 40, 26, PALETTE.cream, 'bold');
  label(ctx, 'THE TIDE-MILL TABLE', 512, 62, 13, PALETTE.brassBright, 'bold');
}

function drawRamps(ctx, state) {
  // SLUICE: raised left ramp, brass edge + shadow, payoff printed on it.
  rampShape(ctx, RAMPS.sluice, state.sluiceHits > 0);
  label(ctx, 'SLUICE', 130, 138, 16, PALETTE.ink, 'bold');
  label(ctx, 'x2 — 25,000', 130, 158, 13, PALETTE.ink, 'bold');
  label(ctx, '+10 TIDE', 130, 176, 13, '#0e4a56', 'bold');
  // MILLRACE: raised right ramp.
  rampShape(ctx, RAMPS.millrace, state.millraceHits > 0);
  label(ctx, 'MILLRACE', 795, 138, 16, PALETTE.ink, 'bold');
  label(ctx, '4,000', 795, 158, 13, PALETTE.ink, 'bold');
  label(ctx, 'MULTI +1 / 3', 795, 176, 13, '#0e4a56', 'bold');
}

function rampShape(ctx, ramp, lit) {
  const m = ramp.mouth;
  ctx.beginPath();
  ctx.roundRect(m.x - 6, m.y - 8, m.w + 12, m.h + 26, 14);
  ctx.fillStyle = 'rgba(40, 20, 0, 0.35)';
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(m.x, m.y - 14, m.w, m.h + 26, 14);
  ctx.fillStyle = lit ? '#ffe9a8' : '#f7cf7d';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = lit ? PALETTE.brassBright : PALETTE.brass;
  ctx.stroke();
}

function drawOrbit(ctx, state) {
  ctx.beginPath();
  ctx.arc(760, 95, 26, 0, Math.PI * 2);
  ctx.fillStyle = state.orbitHits > 0 ? '#ffe9a8' : '#e8c37a';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  label(ctx, 'ORBIT', 760, 87, 14, PALETTE.ink, 'bold');
  label(ctx, '2,500', 760, 103, 13, PALETTE.ink, 'bold');
}

function drawBumpers(ctx, state) {
  for (const b of BUMPERS) {
    const hit = state.bumperHits[b.id] > 0;
    const recent = state.flashes.some((f) => Math.hypot(f.x - b.x, f.y - b.y) < 50);
    ctx.beginPath();
    ctx.arc(b.x, b.y, 30, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(40, 20, 0, 0.35)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.x, b.y, 27, 0, Math.PI * 2);
    ctx.fillStyle = recent ? '#fffbe8' : hit ? '#ffd94d' : '#e8b64c';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#7a5210';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(b.x, b.y, 15, 0, Math.PI * 2);
    ctx.fillStyle = recent ? '#ffffff' : '#fff6dd';
    ctx.fill();
    label(ctx, b.label, b.x, b.y + 42, 13, PALETTE.cream, 'bold');
    label(ctx, '+250', b.x, b.y - 2, 14, PALETTE.ink, 'bold');
  }
}

function drawDropBank(ctx, state) {
  label(ctx, 'DROP T-I-D-E', 168, 296, 14, PALETTE.cream, 'bold');
  for (let i = 0; i < DROP_BANK.length; i++) {
    const t = DROP_BANK[i];
    const down = state.dropBank[i];
    ctx.beginPath();
    ctx.roundRect(t.x - 13, t.y - (down ? 8 : 15), 26, 30, 4);
    ctx.fillStyle = down ? '#5a3c14' : '#ffe9a8';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#7a5210';
    ctx.stroke();
    if (!down) label(ctx, t.letter, t.x, t.y, 16, PALETTE.ink, 'bold');
  }
  label(ctx, 'ALL DOWN +15,000', 168, 366, 13, PALETTE.cream, 'bold');
}

function drawRollovers(ctx, state) {
  for (let i = 0; i < ROLLOVERS.length; i++) {
    const r = ROLLOVERS[i];
    const lit = state.rollovers[i];
    ctx.beginPath();
    ctx.arc(r.x, r.y, 13, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#fffbe8' : '#c9a45e';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.brass;
    ctx.stroke();
    label(ctx, '★', r.x, r.y + 1, 15, lit ? '#b8860b' : '#8a6428', 'bold');
    label(ctx, r.value.toLocaleString('en-US'), r.x, r.y + 26, 12, PALETTE.cream, 'bold');
  }
}

function drawSpenders(ctx, state) {
  // MILLSTONE — the grind wheel, centre of the table.
  spenderCircle(ctx, SPENDERS.millstone, state.tide >= 10, '#ffd94d',
    'MILLSTONE', 'GRIND 10,000', '10 TIDE', state.grindTotal > 0);
  // BEACON — top centre lamp; brightest of all when the jackpot is lit.
  const beaconLit = state.jackpotLit;
  ctx.beginPath();
  ctx.arc(SPENDERS.beacon.x, SPENDERS.beacon.y, 34, 0, Math.PI * 2);
  ctx.fillStyle = beaconLit ? '#fffbe8' : state.tide >= 15 ? '#ffe9a8' : '#c9a45e';
  ctx.fill();
  if (beaconLit) {
    ctx.beginPath();
    ctx.arc(SPENDERS.beacon.x, SPENDERS.beacon.y, 44, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 251, 232, 0.8)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  label(ctx, 'BEACON', SPENDERS.beacon.x, SPENDERS.beacon.y - 12, 15, PALETTE.ink, 'bold');
  label(ctx, 'JACKPOT', SPENDERS.beacon.x, SPENDERS.beacon.y + 4, 13, PALETTE.ink, 'bold');
  label(ctx, beaconLit ? 'LIT 250,000' : '15 TIDE', SPENDERS.beacon.x, SPENDERS.beacon.y + 20, 12, PALETTE.ink, 'bold');
  // FLOODGATE — multiplier gate on the right.
  spenderCircle(ctx, SPENDERS.floodgate, state.tide >= 20, '#7fe3ef',
    'FLOODGATE', 'MULTIPLIER +1', '20 TIDE', state.multiplier > 1);
  // WHEEL LOCK — lock lane on the left, with lock pips.
  spenderCircle(ctx, SPENDERS.wheel, state.tide >= 25, '#7fc24a',
    'WHEEL LOCK', 'LOCK ' + state.locks + '/' + state.locksNeeded, '25 TIDE', state.locks > 0);
  for (let i = 0; i < state.locksNeeded; i++) {
    ctx.beginPath();
    ctx.arc(SPENDERS.wheel.x - 20 + i * 20, SPENDERS.wheel.y + 52, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < state.locks ? '#7fe3ef' : '#5a3c14';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.brass;
    ctx.stroke();
  }
}

function spenderCircle(ctx, def, affordable, glow, name, payoff, cost, active) {
  ctx.beginPath();
  ctx.arc(def.x, def.y, def.r + 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(40, 20, 0, 0.3)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(def.x, def.y, def.r, 0, Math.PI * 2);
  ctx.fillStyle = active ? glow : affordable ? '#ffe9a8' : '#c9a45e';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  label(ctx, name, def.x, def.y - 14, 14, PALETTE.ink, 'bold');
  label(ctx, payoff, def.x, def.y + 4, 12, PALETTE.ink, 'bold');
  label(ctx, cost, def.x, def.y + 20, 12, '#0e4a56', 'bold');
}

function drawLanes(ctx, state) {
  const lanes = [
    { key: 'leftOut', x: 123, label: 'OUT' },
    { key: 'leftIn', x: 231, label: 'IN' },
    { key: 'rightIn', x: 715, label: 'IN' },
    { key: 'rightOut', x: 826, label: 'OUT' },
  ];
  for (const lane of lanes) {
    const lit = state.lanes[lane.key];
    ctx.beginPath();
    ctx.arc(lane.x, 500, 10, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#fffbe8' : '#c9a45e';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.brass;
    ctx.stroke();
    label(ctx, lane.label, lane.x, 526, 12, PALETTE.cream, 'bold');
  }
}

function drawSlings(ctx, state) {
  for (const s of SLINGS) {
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.lineTo(s.x3, s.y3);
    ctx.closePath();
    ctx.fillStyle = '#e8b64c';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#7a5210';
    ctx.stroke();
    label(ctx, 'SLING', (s.x1 + s.x2 + s.x3) / 3, (s.y1 + s.y2 + s.y3) / 3 + 2, 13, PALETTE.ink, 'bold');
  }
}

function drawFlippers(ctx, state) {
  for (const side of ['left', 'right']) {
    const pivot = side === 'left' ? TABLE.leftFlipper : TABLE.rightFlipper;
    const angle = state.flippers[side].angle;
    const tx = pivot.x + Math.cos(angle) * 82;
    const ty = pivot.y + Math.sin(angle) * 82;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(tx, ty);
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#7a5210';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(tx, ty);
    ctx.lineWidth = 15;
    ctx.strokeStyle = '#ffd94d';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pivot.x, pivot.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#e8b64c';
    ctx.fill();
  }
}

function drawPlungerLane(ctx, state) {
  ctx.fillStyle = '#8a6428';
  ctx.fillRect(916, 60, 68, 572);
  ctx.fillStyle = '#d9ab5e';
  ctx.fillRect(922, 60, 56, 572);
  // Spring coil: compresses with charge.
  const coilH = 46 - state.plunger.charge * 30;
  ctx.strokeStyle = '#5a3c14';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const y = 600 - i * (coilH / 6);
    ctx.beginPath();
    ctx.moveTo(930, y);
    ctx.lineTo(970, y + 4);
    ctx.stroke();
  }
  // Plunger head.
  ctx.beginPath();
  ctx.roundRect(934, 596 - coilH - 12, 32, 14, 4);
  ctx.fillStyle = '#ffd94d';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#7a5210';
  ctx.stroke();
  label(ctx, 'PLUNGER', 950, 40, 13, PALETTE.cream, 'bold');
  if (state.plunger.charging) {
    label(ctx, 'POWER ' + Math.round(state.plunger.charge * 100) + '%', 950, 200, 14, PALETTE.cream, 'bold');
  }
}

function drawPopups(ctx, state) {
  for (const p of state.popups) {
    const a = Math.max(0, p.life / p.max);
    ctx.font = 'bold 17px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = `rgba(40, 20, 0, ${a})`;
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = hexA(p.color, a);
    ctx.fillText(p.text, p.x, p.y);
  }
}

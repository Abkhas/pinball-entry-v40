// Flippers: two paddles with a real snap() — a fast angular swing that
// throws the ball, not a teleport. Collision is a swept capsule: the segment
// from pivot to tip, thickened by the flipper radius.
import { FLIPPER_LEN, FLIPPER_R } from './constants.js';
import { TABLE } from './table.js';
import { BALL_R } from './constants.js';

export const FLIPPER_REST_LEFT = 0.45;
export const FLIPPER_UP_LEFT = -0.5;
export const FLIPPER_REST_RIGHT = Math.PI - 0.45;
export const FLIPPER_UP_RIGHT = Math.PI + 0.5;
export const FLIPPER_SWING_SPEED = 14; // radians per second while snapping
export const FLIPPER_RETURN_SPEED = 9;
export const FLIPPER_TIP_KICK = 620; // extra ball speed from a live snap

export function flipperTip(side) {
  const pivot = side === 'left' ? TABLE.leftFlipper : TABLE.rightFlipper;
  const angle = side === 'left' ? FLIPPER_REST_LEFT : FLIPPER_REST_RIGHT;
  return {
    px: pivot.x, py: pivot.y,
    tx: pivot.x + Math.cos(angle) * FLIPPER_LEN,
    ty: pivot.y + Math.sin(angle) * FLIPPER_LEN,
  };
}

// snap() starts a flipper swing. Held input keeps it up; release lets it fall.
export function snap(state, side) {
  const f = state.flippers[side];
  if (state.tilted) return;
  f.flipping = true;
  f.target = side === 'left' ? FLIPPER_UP_LEFT : FLIPPER_UP_RIGHT;
}

export function releaseFlipper(state, side) {
  const f = state.flippers[side];
  f.flipping = false;
  f.target = side === 'left' ? FLIPPER_REST_LEFT : FLIPPER_REST_RIGHT;
}

export function stepFlippers(state, dt) {
  for (const side of ['left', 'right']) {
    const f = state.flippers[side];
    const speed = f.flipping ? FLIPPER_SWING_SPEED : FLIPPER_RETURN_SPEED;
    const diff = f.target - f.angle;
    const step = Math.max(-speed * dt, Math.min(speed * dt, diff));
    f.angle += step;
    f.angular = step / dt;
  }
}

function tipPoint(side, angle) {
  const pivot = side === 'left' ? TABLE.leftFlipper : TABLE.rightFlipper;
  return {
    px: pivot.x, py: pivot.y,
    tx: pivot.x + Math.cos(angle) * FLIPPER_LEN,
    ty: pivot.y + Math.sin(angle) * FLIPPER_LEN,
  };
}

// Capsule collision: closest point on the flipper segment to the ball.
export function collideFlipper(state, ball, side) {
  const f = state.flippers[side];
  const { px, py, tx, ty } = tipPoint(side, f.angle);
  const dx = tx - px;
  const dy = ty - py;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 0 ? ((ball.x - px) * dx + (ball.y - py) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  const cx = px + dx * t;
  const cy = py + dy * t;
  let nx = ball.x - cx;
  let ny = ball.y - cy;
  const d = Math.hypot(nx, ny);
  const min = BALL_R + FLIPPER_R;
  if (d >= min || d === 0) return false;
  nx /= d;
  ny /= d;
  ball.x = cx + nx * min;
  ball.y = cy + ny * min;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= 1.45 * vn * nx;
    ball.vy -= 1.45 * vn * ny;
  }
  // A live snap throws the ball off the moving tip.
  if (f.flipping && Math.abs(f.angular) > 4) {
    const kick = FLIPPER_TIP_KICK * t;
    const perpX = -Math.sin(f.angle);
    const perpY = Math.cos(f.angle);
    const dir = side === 'left' ? 1 : -1;
    ball.vx += perpX * kick * dir * 0.55;
    ball.vy += perpY * kick * dir * 0.55 - kick * 0.45;
    ball.vy = Math.min(ball.vy, -260);
  }
  return true;
}

// Is the ball resting on a flipper (cradled)? Used by the aim shot and by
// the skill-shot hold.
export function ballOnFlipper(state, ball) {
  for (const side of ['left', 'right']) {
    const f = state.flippers[side];
    const { px, py, tx, ty } = tipPoint(side, f.angle);
    const dx = tx - px;
    const dy = ty - py;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((ball.x - px) * dx + (ball.y - py) * dy) / len2)) : 0;
    const cx = px + dx * t;
    const cy = py + dy * t;
    if (Math.hypot(ball.x - cx, ball.y - cy) < BALL_R + FLIPPER_R + 3 && Math.abs(ball.vy) < 120) {
      return side;
    }
  }
  return null;
}

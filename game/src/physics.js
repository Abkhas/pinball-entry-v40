// TIDEWHEEL physics: fixed timestep, substeps, gravity, restitution, and
// circle-vs-segment collision. Every number a tuning constant at the top.
export const GRAVITY = 1500;
export const RESTITUTION = 0.42;
export const WALL_FRICTION = 0.995;
export const AIR_DRAG = 0.9995;
export const SUBSTEPS = 3;
export const FIXED_DT = 1 / 120;
export const MAX_SPEED = 2400;
export const BALL_MASS = 1;

export function makeBall(x, y, vx, vy) {
  return {
    x, y, vx: vx || 0, vy: vy || 0,
    r: 9, trail: [], onRamp: null, cradled: false, id: Math.random(),
  };
}

export function stepBall(ball, dt) {
  ball.vy += GRAVITY * dt;
  ball.vx *= AIR_DRAG;
  ball.vy *= AIR_DRAG;
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > MAX_SPEED) {
    ball.vx = (ball.vx / sp) * MAX_SPEED;
    ball.vy = (ball.vy / sp) * MAX_SPEED;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.trail.push({ x: ball.x, y: ball.y, life: 0.45 });
  if (ball.trail.length > 26) ball.trail.shift();
}

export function decayTrail(ball, dt) {
  for (const p of ball.trail) p.life -= dt;
  while (ball.trail.length && ball.trail[0].life <= 0) ball.trail.shift();
}

// Circle vs line segment. Pushes the ball out and reflects velocity along the
// segment normal. Returns true when a bounce happened.
export function collideSegment(ball, x1, y1, x2, y2, restitution) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = 0;
  if (len2 > 0) t = ((ball.x - x1) * dx + (ball.y - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + dx * t;
  const cy = y1 + dy * t;
  let nx = ball.x - cx;
  let ny = ball.y - cy;
  const d = Math.hypot(nx, ny);
  if (d >= ball.r || d === 0) return false;
  nx /= d;
  ny /= d;
  ball.x = cx + nx * ball.r;
  ball.y = cy + ny * ball.r;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    const rest = restitution === undefined ? RESTITUTION : restitution;
    ball.vx -= (1 + rest) * vn * nx;
    ball.vy -= (1 + rest) * vn * ny;
    ball.vx *= WALL_FRICTION;
    ball.vy *= WALL_FRICTION;
  }
  return true;
}

// Circle vs circle (pop bumpers, spinner post). Returns true on contact.
export function collideCircle(ball, cx, cy, cr, restitution, kick) {
  let nx = ball.x - cx;
  let ny = ball.y - cy;
  const d = Math.hypot(nx, ny);
  const min = ball.r + cr;
  if (d >= min || d === 0) return false;
  nx /= d;
  ny /= d;
  ball.x = cx + nx * min;
  ball.y = cy + ny * min;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    const rest = restitution === undefined ? RESTITUTION : restitution;
    ball.vx -= (1 + rest) * vn * nx;
    ball.vy -= (1 + rest) * vn * ny;
    if (kick) {
      ball.vx += nx * kick;
      ball.vy += ny * kick;
    }
  }
  return true;
}

export function clampSpeed(ball, max) {
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > max) {
    ball.vx = (ball.vx / sp) * max;
    ball.vy = (ball.vy / sp) * max;
  }
}

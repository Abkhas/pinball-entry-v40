// Pop bumpers (the three BUOYS) and slingshots. A bumper hit pays, flashes,
// kicks the ball hard, and marks the buoy for the WAKE ALL 3 BUOYS mission.
import { BUMPERS, SLINGS } from './table.js';
import { BUMPER_R } from './constants.js';
import { collideCircle } from './physics.js';
import { addFlash, addPopup, completeMission } from './state.js';

export const BUMPER_KICK = 520;
export const BUMPER_REST = 1.35;
export const SLING_KICK = 420;

export function stepBumpers(state, ball, award) {
  for (const b of BUMPERS) {
    if (collideCircle(ball, b.x, b.y, BUMPER_R, BUMPER_REST, BUMPER_KICK)) {
      state.bumperHits[b.id] += 1;
      state.totalHits += 1;
      state.missionProgress.buoys.add(b.id);
      award(state, 'bumper', ball.x, ball.y);
      addFlash(state, b.x, b.y, BUMPER_R + 14, '#ffe08a');
      if (state.missionProgress.buoys.size === 3) {
        completeMission(state, 'buoys');
      }
    }
  }
}

// Point-in-triangle test for a slingshot face; a hit kicks the ball away
// from the table centre and pays a little.
export function stepSlings(state, ball, award) {
  for (const s of SLINGS) {
    if (!pointInTriangle(ball.x, ball.y, s)) continue;
    // Push out along the triangle normal and kick downward-outward.
    ball.vx += s.dir * SLING_KICK * 0.7;
    ball.vy += SLING_KICK * 0.55;
    ball.y += 6;
    award(state, 'sling', ball.x, ball.y);
    addFlash(state, (s.x1 + s.x2 + s.x3) / 3, (s.y1 + s.y2 + s.y3) / 3, 30, '#ffd94d');
  }
}

function pointInTriangle(x, y, s) {
  const d = (x2, y2, x3, y3) => (x - x3) * (y2 - y3) - (x2 - x3) * (y - y3);
  const d1 = d(s.x2, s.y2, s.x3, s.y3);
  const d2 = d(s.x3, s.y3, s.x1, s.y1);
  const d3 = d(s.x1, s.y1, s.x2, s.y2);
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

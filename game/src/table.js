// TIDEWHEEL table geometry: every wall segment, lane, ramp mouth, bumper,
// target and insert position in playfield coordinates (1024 x 640). The
// render module draws from these same tables, so geometry and art agree.
export const TABLE = {
  left: 56,
  right: 984,
  top: 8,
  bottom: 632,
  laneDivider: 916, // plunger lane divider x
  flipperY: 566,
  leftFlipper: { x: 416, y: 566 },
  rightFlipper: { x: 608, y: 566 },
};

// Outer walls, walked clockwise from the top-left arch. The arch is a
// polyline so the ball rolls around the top instead of bouncing off a flat.
export function buildWalls() {
  const walls = [];
  const arch = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI - (Math.PI * i) / 14; // left -> right over the top
    arch.push({
      x: 486 + Math.cos(a) * 430,
      y: 138 - Math.sin(a) * 118,
    });
  }
  for (let i = 0; i < arch.length - 1; i++) {
    walls.push([arch[i].x, arch[i].y, arch[i + 1].x, arch[i + 1].y]);
  }
  // Left wall down to the slingshot, then the outlane guide.
  walls.push([56, 138, 56, 470]);
  walls.push([56, 470, 96, 512]);
  walls.push([96, 512, 96, 560]);
  // Left outlane / inlane guides.
  walls.push([150, 470, 150, 540]);
  walls.push([150, 540, 210, 566]);
  walls.push([252, 470, 252, 540]);
  walls.push([252, 540, 330, 566]);
  // Right inlane / outlane guides (mirror).
  walls.push([694, 470, 694, 540]);
  walls.push([694, 540, 772, 566]);
  walls.push([796, 470, 796, 540]);
  walls.push([796, 540, 856, 566]);
  walls.push([856, 512, 856, 470]);
  walls.push([856, 470, 916, 470]);
  // Plunger lane: divider stops at y=200, leaving a gap under the arch end
  // for a launched ball to cross into the playfield. The ceiling slopes
  // down-right, so its underside throws a rising ball left, over the divider
  // top and into the upper-right playfield — never over the dome.
  walls.push([916, 200, 916, 560]);
  walls.push([916, 130, 984, 180]);
  walls.push([984, 8, 984, 632]);
  walls.push([916, 632, 984, 632]);
  // Bottom apron under the flippers (drain gap is between the flipper tips).
  walls.push([56, 632, 380, 632]);
  walls.push([644, 632, 916, 632]);
  // Slingshot faces (kickers handled in bumpers.js; walls give the shape).
  walls.push([300, 470, 396, 500]);
  walls.push([396, 500, 330, 548]);
  walls.push([624, 500, 720, 470]);
  walls.push([720, 470, 690, 548]);
  return walls;
}

// Slingshot triangles for the kicker test (point-in-triangle via barycentric).
export const SLINGS = [
  { x1: 300, y1: 470, x2: 396, y2: 500, x3: 330, y3: 548, dir: -1 },
  { x1: 624, y1: 500, x2: 720, y2: 470, x3: 690, y3: 548, dir: 1 },
];

// Pop bumpers: the three BUOYS.
export const BUMPERS = [
  { id: 0, x: 330, y: 210, label: 'BUOY 1' },
  { id: 1, x: 486, y: 225, label: 'BUOY 2' },
  { id: 2, x: 610, y: 210, label: 'BUOY 3' },
];

// The drop bank: five T-I-D-E targets in a row, mid-left.
export const DROP_BANK = [
  { letter: 'T', x: 120, y: 330 },
  { letter: 'I', x: 152, y: 330 },
  { letter: 'D', x: 184, y: 330 },
  { letter: 'E', x: 216, y: 330 },
];
export const DROP_LETTERS = ['T', 'I', 'D', 'E'];

// Top rollovers (skill-shot stars).
export const ROLLOVERS = [
  { x: 380, y: 100, value: 1000 },
  { x: 486, y: 88, value: 5000 },
  { x: 592, y: 100, value: 1000 },
];

// Ramps: SLUICE (left, feeds tide) and MILLRACE (right, builds multiplier),
// plus the top orbit lane. A mouth is the trigger box; the run is an arc the
// ball rides in ramps.js.
export const RAMPS = {
  sluice: {
    name: 'SLUICE',
    mouth: { x: 92, y: 150, w: 78, h: 46 },
    entry: { x: 130, y: 168 },
    exit: { x: 250, y: 500 },
    payoff: 'SLUICE x2 — 25,000',
    tide: 10,
    award: 5000,
  },
  millrace: {
    name: 'MILLRACE',
    mouth: { x: 756, y: 150, w: 78, h: 46 },
    entry: { x: 795, y: 168 },
    exit: { x: 700, y: 500 },
    payoff: 'MILLRACE — 4,000',
    tide: 0,
    award: 4000,
  },
  orbit: {
    name: 'ORBIT',
    mouth: { x: 700, y: 70, w: 120, h: 50 },
    payoff: 'ORBIT — 2,500',
    tide: 5,
    award: 2500,
  },
};

// The four tide spenders, drawn on the table with their price on them.
export const SPENDERS = {
  millstone: { name: 'MILLSTONE', x: 486, y: 300, r: 46, cost: 10, payoff: 'GRIND 10,000' },
  beacon: { name: 'BEACON', x: 486, y: 165, r: 30, cost: 15, payoff: 'JACKPOT 250,000' },
  floodgate: { name: 'FLOODGATE', x: 820, y: 300, r: 34, cost: 20, payoff: 'MULTIPLIER +1' },
  wheel: { name: 'WHEEL LOCK', x: 150, y: 420, r: 34, cost: 25, payoff: 'LOCK 1/3' },
};

// Plunger lane geometry.
export const PLUNGER = { x: 950, restY: 600, topY: 60, springMax: 46 };

export function inBox(ball, box) {
  return (
    ball.x > box.x && ball.x < box.x + box.w &&
    ball.y > box.y && ball.y < box.y + box.h
  );
}

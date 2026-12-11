// Input: keyboard + mouse + touch. Z / Left = left flipper, Slash / Right =
// right flipper, Space = plunger (hold to charge, release to launch), N / M =
// nudge, R = restart after game over, P = pause. Clicking the left or right
// half of the canvas flips that flipper; dragging in the plunger lane charges.
import { snap, releaseFlipper } from './flippers.js';
import { startCharge, releasePlunger } from './plunger.js';
import { nudge } from './tilt.js';
import { ensureAudio } from './audio.js';

export function bindInput(canvas, state, hooks) {
  const keys = new Set();

  function press(code) {
    if (code === 'KeyZ' || code === 'ArrowLeft') {
      snap(state, 'left');
      hooks.onFlipper && hooks.onFlipper('left');
    }
    if (code === 'Slash' || code === 'ArrowRight') {
      snap(state, 'right');
      hooks.onFlipper && hooks.onFlipper('right');
    }
    if (code === 'Space') {
      if (state.phase === 'serve' && state.plunger.ballReady) startCharge(state);
      else if (state.phase === 'title') hooks.onStart && hooks.onStart();
    }
    if (code === 'KeyN') nudge(state, -1);
    if (code === 'KeyM') nudge(state, 1);
    if (code === 'KeyR' && state.phase === 'gameover') hooks.onRestart && hooks.onRestart();
    if (code === 'KeyP') hooks.onPause && hooks.onPause();
  }

  function release(code) {
    if (code === 'KeyZ' || code === 'ArrowLeft') releaseFlipper(state, 'left');
    if (code === 'Slash' || code === 'ArrowRight') releaseFlipper(state, 'right');
    if (code === 'Space' && state.plunger.charging) {
      const ball = releasePlunger(state);
      if (ball) hooks.onLaunch && hooks.onLaunch(ball);
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (['Space', 'ArrowLeft', 'ArrowRight', 'Slash'].includes(e.code)) e.preventDefault();
    ensureAudio();
    keys.add(e.code);
    press(e.code);
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    release(e.code);
  });

  // Mouse / touch: left half flips left, right half flips right; a press in
  // the plunger lane starts a charge.
  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  }
  canvas.addEventListener('pointerdown', (e) => {
    ensureAudio();
    const p = canvasPos(e);
    if (state.phase === 'title') { hooks.onStart && hooks.onStart(); return; }
    if (p.x > 916 && state.phase === 'serve' && state.plunger.ballReady) { startCharge(state); return; }
    if (p.x < 512) { snap(state, 'left'); hooks.onFlipper && hooks.onFlipper('left'); }
    else { snap(state, 'right'); hooks.onFlipper && hooks.onFlipper('right'); }
  });
  canvas.addEventListener('pointerup', (e) => {
    const p = canvasPos(e);
    releaseFlipper(state, 'left');
    releaseFlipper(state, 'right');
    if (state.plunger.charging) {
      const ball = releasePlunger(state);
      if (ball) hooks.onLaunch && hooks.onLaunch(ball);
    }
  });
  return keys;
}

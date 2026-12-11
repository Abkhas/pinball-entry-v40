// Audio: tiny WebAudio blips, synthesized on the fly — no audio assets, no
// network. Created lazily on the first user gesture; silent in demo shots.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  } catch {
    ctx = null;
  }
}

export function setMuted(m) {
  muted = m;
}

export function blip(freq, dur, type, gain) {
  if (!ctx || muted) return;
  try {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.04, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (dur || 0.08));
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (dur || 0.08));
  } catch {
    // Audio is garnish; a failure never breaks the game.
  }
}

export const sfx = {
  flipper() { blip(220, 0.05, 'square', 0.03); },
  bumper() { blip(520, 0.07, 'triangle', 0.05); },
  target() { blip(660, 0.06, 'square', 0.04); },
  ramp() { blip(440, 0.12, 'sine', 0.05); blip(660, 0.12, 'sine', 0.04); },
  lock() { blip(330, 0.15, 'triangle', 0.06); },
  jackpot() { blip(880, 0.2, 'sine', 0.06); blip(1320, 0.25, 'sine', 0.05); },
  drain() { blip(160, 0.3, 'sawtooth', 0.05); },
  save() { blip(740, 0.12, 'sine', 0.05); },
};

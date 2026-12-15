// Every sound is synthesised in WebAudio — no audio files, no network.
// A soft two-note chime for a find (rising with the streak), a low buzz for
// a wrong click, a shimmer for a hint, and a small fanfare for a scene.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(gain, t + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0, 0.08, 'triangle', 0.06); },
  found(streak = 1) {
    const base = 523 * Math.pow(2, Math.min(streak - 1, 7) / 12);
    tone(base, 0, 0.22, 'sine', 0.14);
    tone(base * 1.5, 0.09, 0.3, 'sine', 0.12);
    tone(base * 2, 0.18, 0.36, 'triangle', 0.07);
  },
  wrong() { tone(150, 0, 0.24, 'sawtooth', 0.07); tone(118, 0.05, 0.26, 'sawtooth', 0.06); },
  hint() { for (let i = 0; i < 4; i++) tone(880 + i * 220, i * 0.07, 0.2, 'sine', 0.06); },
  complete() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.12)); },
  fail() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.17, 0.4, 'triangle', 0.1)); },
};

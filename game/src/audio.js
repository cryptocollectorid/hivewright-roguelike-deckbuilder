// Synthesized sound: no audio files, just WebAudio oscillators shaped into stings, thuds and chimes.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.06); },
  draw() { tone(440, 0.08, 'sine', 0.05, 720); },
  play() { tone(520, 0.12, 'triangle', 0.1, 880); },
  hit() { tone(180, 0.16, 'sawtooth', 0.12, 70); tone(90, 0.2, 'sine', 0.16, 45); },
  block() { tone(300, 0.14, 'square', 0.05, 210); },
  hurt() { tone(240, 0.22, 'sawtooth', 0.1, 90); },
  venom() { tone(880, 0.25, 'sine', 0.07, 320); },
  heal() { tone(523, 0.18, 'sine', 0.08); tone(784, 0.24, 'sine', 0.08, null, 0.09); },
  gold() { tone(988, 0.1, 'triangle', 0.08); tone(1319, 0.16, 'triangle', 0.08, null, 0.07); },
  relic() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, null, i * 0.09)); },
  death() { tone(392, 0.4, 'triangle', 0.1, 98); },
  victory() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.13)); },
  defeat() { [330, 262, 196, 131].forEach((f, i) => tone(f, 0.42, 'sine', 0.1, null, i * 0.17)); },
  turn() { tone(392, 0.1, 'triangle', 0.06, 523); },
};

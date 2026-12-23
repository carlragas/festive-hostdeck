let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone({ freq = 440, duration = 0.18, type = 'sine', gain = 0.2, delay = 0 }) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  vol.gain.setValueAtTime(gain, now);
  vol.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export function playBuzzSound(isFirst = true) {
  if (isFirst) {
    // Festive bright double-ding for #1 buzzer
    playTone({ freq: 587.33, duration: 0.14, type: 'triangle', gain: 0.28, delay: 0 });
    playTone({ freq: 880, duration: 0.3, type: 'triangle', gain: 0.3, delay: 0.08 });
  } else {
    // Soft lower blip for subsequent buzzes
    playTone({ freq: 392, duration: 0.12, type: 'sine', gain: 0.16, delay: 0 });
  }
}

export function playUnlockSound() {
  playTone({ freq: 523.25, duration: 0.1, type: 'sine', gain: 0.18, delay: 0 });
  playTone({ freq: 659.25, duration: 0.1, type: 'sine', gain: 0.18, delay: 0.07 });
  playTone({ freq: 783.99, duration: 0.18, type: 'sine', gain: 0.2, delay: 0.14 });
}

export function playRevealSound() {
  playTone({ freq: 523.25, duration: 0.12, type: 'triangle', gain: 0.2, delay: 0 });
  playTone({ freq: 659.25, duration: 0.12, type: 'triangle', gain: 0.2, delay: 0.09 });
  playTone({ freq: 783.99, duration: 0.12, type: 'triangle', gain: 0.2, delay: 0.18 });
  playTone({ freq: 1046.5, duration: 0.32, type: 'triangle', gain: 0.24, delay: 0.27 });
}

export function playTileSelectSound() {
  // Classic Jeopardy board chime / sweep
  playTone({ freq: 440, duration: 0.09, type: 'triangle', gain: 0.2, delay: 0 });
  playTone({ freq: 587.33, duration: 0.1, type: 'triangle', gain: 0.22, delay: 0.05 });
  playTone({ freq: 880, duration: 0.22, type: 'sine', gain: 0.24, delay: 0.1 });
}

export function playCorrectSound() {
  // Festive cash / winnings chime
  playTone({ freq: 587.33, duration: 0.1, type: 'triangle', gain: 0.22, delay: 0 });
  playTone({ freq: 739.99, duration: 0.1, type: 'triangle', gain: 0.22, delay: 0.07 });
  playTone({ freq: 880, duration: 0.12, type: 'triangle', gain: 0.24, delay: 0.14 });
  playTone({ freq: 1174.66, duration: 0.35, type: 'sine', gain: 0.28, delay: 0.21 });
}

export function playWrongSound() {
  // Game-show low double buzz
  playTone({ freq: 185, duration: 0.2, type: 'sawtooth', gain: 0.18, delay: 0 });
  playTone({ freq: 145, duration: 0.32, type: 'sawtooth', gain: 0.2, delay: 0.16 });
}

export function playTickSound(freq = 540) {
  // Crisp roulette / spotlight jump tick
  playTone({ freq, duration: 0.055, type: 'triangle', gain: 0.16, delay: 0 });
}

export function playFanfareSound() {
  // Festive Christmas winner fanfare!
  playTone({ freq: 523.25, duration: 0.14, type: 'triangle', gain: 0.22, delay: 0 });
  playTone({ freq: 659.25, duration: 0.14, type: 'triangle', gain: 0.24, delay: 0.1 });
  playTone({ freq: 783.99, duration: 0.16, type: 'triangle', gain: 0.26, delay: 0.2 });
  playTone({ freq: 1046.5, duration: 0.48, type: 'triangle', gain: 0.3, delay: 0.32 });
  playTone({ freq: 783.99, duration: 0.45, type: 'sine', gain: 0.18, delay: 0.32 });
}

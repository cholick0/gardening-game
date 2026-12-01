// audio.js — tiny WebAudio sound effects, written by hand: a soft pop for
// planting, a splash for watering, a chime for harvest, coins for selling.

let ctx = null;

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playPlantSound() {
  tone(320, 0.12, 'triangle', 0.14, 520);
}

export function playWaterSound() {
  tone(700, 0.18, 'sine', 0.08, 240);
  tone(980, 0.14, 'sine', 0.05, 360, 0.05);
}

export function playHarvestSound() {
  tone(660, 0.12, 'triangle', 0.12);
  tone(880, 0.16, 'triangle', 0.12, null, 0.08);
  tone(1320, 0.2, 'sine', 0.08, null, 0.16);
}

export function playCoinSound() {
  tone(1245, 0.08, 'square', 0.05);
  tone(1865, 0.14, 'square', 0.05, null, 0.07);
}

export function playCompostSound() {
  tone(180, 0.16, 'triangle', 0.12, 120);
}

export function playSleepSound() {
  tone(392, 0.25, 'sine', 0.08);
  tone(523, 0.3, 'sine', 0.08, null, 0.18);
  tone(659, 0.4, 'sine', 0.07, null, 0.36);
}

export function playDeniedSound() {
  tone(160, 0.15, 'sawtooth', 0.06, 110);
}

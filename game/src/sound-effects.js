// Procedural WebAudio sounds: deal snap, play thump, strikes, win chimes, loss toll.
let audioContext = null;
let muted = false;
export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}
function ensureAudio() {
  if (muted) return null;
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (err) {
      return null;
    }
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}
function tone(freq, startOffset, duration, type, volume, slideTo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}
function noiseBurst(startOffset, duration, volume, filterFreq) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + startOffset;
  const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * duration)), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}
export function playDealSnap() { noiseBurst(0, 0.07, 0.16, 2600); }
export function playCardThump() { tone(120, 0, 0.16, 'sine', 0.28, 55); noiseBurst(0, 0.05, 0.1, 900); }
export function playSelectTick() { tone(660, 0, 0.05, 'triangle', 0.08); }
export function playStrikeHit() { noiseBurst(0, 0.12, 0.24, 700); tone(190, 0, 0.12, 'square', 0.07, 90); }
export function playLanternHit() { tone(880, 0, 0.35, 'sine', 0.2, 440); noiseBurst(0, 0.18, 0.14, 1800); }
export function playHealChime() { tone(523, 0, 0.22, 'sine', 0.12); tone(784, 0.09, 0.28, 'sine', 0.12); }
export function playSurgeArpeggio() { [440, 554, 659, 880].forEach((f, i) => tone(f, i * 0.06, 0.18, 'triangle', 0.13)); }
export function playRiteZap() { tone(1200, 0, 0.22, 'sawtooth', 0.08, 180); }
export function playWinFanfare() {
  [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.4, 'triangle', 0.16));
  noiseBurst(0.1, 0.5, 0.05, 5200);
}
export function playLossToll() {
  tone(196, 0, 1.1, 'sine', 0.24, 185);
  tone(147, 0.45, 1.3, 'sine', 0.22, 139);
  tone(98, 0.95, 1.6, 'sine', 0.2, 92);
}
export function playTurnBell() { tone(1175, 0, 0.3, 'sine', 0.1); tone(1760, 0, 0.18, 'sine', 0.05); }

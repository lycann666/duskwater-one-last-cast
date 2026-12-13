// Original WebAudio synth: no audio files, everything is oscillators and filtered noise.
let ctx = null, master = null, muted = false, ambienceOn = false;
export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    startLakeAmbience();
  } catch { ctx = null; }
}
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }
function tone(freqA, freqB, seconds, type = 'sine', volume = 0.18, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freqA, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t0 + seconds);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain); gain.connect(master); osc.start(t0); osc.stop(t0 + seconds + 0.02);
}
function noiseBurst(seconds, filterFreq, volume = 0.2, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay, len = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = filterFreq;
  const gain = ctx.createGain(); gain.gain.value = volume;
  src.connect(filter); filter.connect(gain); gain.connect(master); src.start(t0);
}
function startLakeAmbience() {
  if (!ctx || ambienceOn) return; ambienceOn = true;
  const len = ctx.sampleRate * 2, buffer = ctx.createBuffer(1, len, ctx.sampleRate), data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.02 * white) / 1.02; data[i] = last * 3; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const gain = ctx.createGain(); gain.gain.value = 0.05;
  const lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
  lfo.frequency.value = 0.13; lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain); lfoGain.connect(gain.gain);
  src.connect(filter); filter.connect(gain); gain.connect(master); src.start(); lfo.start();
  const chirp = () => { if (ctx && !muted) { tone(2400, 3100, 0.12, 'sine', 0.03); tone(2800, 2200, 0.1, 'sine', 0.025, 0.16); } setTimeout(chirp, 5000 + Math.random() * 9000); };
  setTimeout(chirp, 2500);
}
export const sfx = {
  castWhoosh() { noiseBurst(0.35, 900, 0.16); },
  bobberPlip() { tone(620, 240, 0.14, 'sine', 0.2); noiseBurst(0.08, 1800, 0.06); },
  nibbleTick() { tone(900, 700, 0.05, 'triangle', 0.06); },
  biteSplash() { noiseBurst(0.3, 700, 0.3); tone(300, 90, 0.25, 'sine', 0.2); },
  hookSet() { tone(500, 980, 0.12, 'triangle', 0.2); },
  reelClick() { noiseBurst(0.03, 2600, 0.08); },
  lineSnap() { tone(1400, 200, 0.2, 'sawtooth', 0.12); noiseBurst(0.15, 3000, 0.12); },
  catchChime() { [660, 880, 1320].forEach((f, i) => tone(f, f, 0.35, 'triangle', 0.16, i * 0.11)); },
  coinClink() { tone(1900, 1900, 0.09, 'square', 0.05); tone(2500, 2500, 0.14, 'square', 0.04, 0.07); },
  shopBell() { tone(1200, 1200, 0.4, 'sine', 0.1); },
};

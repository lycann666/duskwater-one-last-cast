// Duskwater tuning: canvas size, the day clock, spots, and palette keyframes.
export const VIEW = { width: 1280, height: 720, horizon: 338, dockY: 528 };
export const DAY = { startHour: 6.2, endHour: 22, secondsPerHour: 55, coinGoal: 250 };
export const SPOTS = [
  { id: 'reeds', name: 'The Reeds', key: '1', hint: 'small, quick fish', castX: [560, 860], depth: 'shallow' },
  { id: 'dock', name: 'Old Dock', key: '2', hint: 'steady all-rounders', castX: [640, 1020], depth: 'mid' },
  { id: 'deep', name: 'Deep Hole', key: '3', hint: 'big fish, hard fights', castX: [820, 1180], depth: 'deep' },
];
// Sky/water colours at dawn, noon, dusk and night; lerped by the clock.
export const PALETTES = [
  { hour: 6,  skyTop: '#7fb2d9', skyMid: '#f6c99b', skyLow: '#ffe3b3', sun: '#fff3c4', waterTop: '#5f9db8', waterDeep: '#24506e', hillFar: '#6d8aa8', hillNear: '#33506b', glow: 0.55 },
  { hour: 12, skyTop: '#4fa8e0', skyMid: '#a8d8f0', skyLow: '#e8f6ff', sun: '#fffbe8', waterTop: '#3f9db8', waterDeep: '#175a78', hillFar: '#7aa8a0', hillNear: '#2e5f52', glow: 0.35 },
  { hour: 18.6, skyTop: '#3a2a6e', skyMid: '#c94f6d', skyLow: '#ff9e57', sun: '#ffd76e', waterTop: '#7a4a7e', waterDeep: '#1d2447', hillFar: '#5a3d6e', hillNear: '#241a3e', glow: 1 },
  { hour: 21.5, skyTop: '#0a1030', skyMid: '#1d2a5e', skyLow: '#3a4a7e', sun: '#f4f0d8', waterTop: '#1d3460', waterDeep: '#081226', hillFar: '#1a2447', hillNear: '#0a1026', glow: 0.25 },
];
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function mixHex(c1, c2, t) {
  const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}
export function paletteAtHour(hour) {
  const k = PALETTES;
  if (hour <= k[0].hour) return k[0];
  for (let i = 1; i < k.length; i++) {
    if (hour <= k[i].hour) {
      const t = (hour - k[i - 1].hour) / (k[i].hour - k[i - 1].hour), out = { hour };
      for (const key of Object.keys(k[i])) if (key !== 'hour' && key !== 'glow') out[key] = mixHex(k[i - 1][key], k[i][key], t);
      out.glow = lerp(k[i - 1].glow, k[i].glow, t);
      return out;
    }
  }
  return k[k.length - 1];
}
export function phaseName(hour) {
  return hour < 9 ? 'Dawn' : hour < 16 ? 'Midday' : hour < 19.6 ? 'Dusk' : 'Night';
}
export function clockLabel(hour) {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
// Deterministic RNG so ?seed= and the screenshot states always render alike.
export function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

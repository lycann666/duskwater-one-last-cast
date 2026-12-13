// Cast flight, landing quality, and the nibble-versus-bite reading game.
import { SPOTS, clamp, lerp, phaseName } from './config.js';
import { pickSpecies, rollWeightKg } from './species-table.js';
import { equippedGear } from './shop-and-log.js';

export function sweetSpotFor(spotIndex) {
  return [[0.42, 0.64], [0.54, 0.76], [0.68, 0.9]][spotIndex];
}
export function castTargetFor(state, power) {
  const gear = equippedGear(state);
  const reach = clamp(power * gear.rod.cast, 0, 1.12);
  const x = clamp(lerp(520, 1170, reach) + state.wind * 64, 500, 1206);
  const y = 652 - (x - 500) * 0.29; // farther casts land higher (deeper water)
  return { x, y, reach };
}
// How well the cast landed inside the chosen spot's ring: 0..1.
export function landingQuality(state, x, y) {
  const centres = { reeds: [712, 560], dock: [824, 508], deep: [1010, 452] };
  const [cx, cy] = centres[SPOTS[state.spotIndex].id];
  const dist = Math.hypot(x - cx, (y - cy) * 2.6);
  return clamp(1 - dist / 260, 0, 1);
}
export function beginCastFlight(state, power, rodTip) {
  const target = castTargetFor(state, power);
  state.bobber = { x: rodTip.x, y: rodTip.y, fromX: rodTip.x, fromY: rodTip.y, toX: target.x, toY: target.y, fly: 0 };
  state.mode = 'flying';
  return target;
}
export function updateCastFlight(state, dt) {
  const b = state.bobber;
  b.fly += dt / 0.92;
  const u = clamp(b.fly, 0, 1);
  b.x = lerp(b.fromX, b.toX, u);
  b.y = lerp(b.fromY, b.toY, u) - Math.sin(u * Math.PI) * 168;
  return u >= 1;
}
// On splashdown the lake decides who is down there: spot, hour, bait, landing.
export function settleBobberAndWait(state, rng) {
  const gear = equippedGear(state);
  const spot = SPOTS[state.spotIndex];
  const quality = landingQuality(state, state.bobber.x, state.bobber.y);
  const species = pickSpecies(rng, spot.id, phaseName(state.hour), gear.bait);
  const kg = rollWeightKg(rng, species, quality + (spot.id === 'deep' ? 0.35 : 0));
  state.hooked = { species, kg };
  state.landingQuality = quality;
  const waitSeconds = (2.6 + rng() * 3.6) / gear.bait.biteRate / (0.65 + quality * 0.6);
  const nibbles = [];
  const nibbleCount = 1 + Math.floor(rng() * 3);
  for (let i = 0; i < nibbleCount; i++) nibbles.push(waitSeconds * (0.22 + 0.62 * rng()));
  state.wait = { elapsed: 0, biteAt: waitSeconds, nibbles: nibbles.sort((a, b) => a - b), dip: 0, dipTimer: 0, biteLeft: 0 };
  state.mode = 'waiting';
  return quality;
}
// Returns 'nibble' | 'bite' | 'escaped' | null for the main loop to announce.
export function updateWaitingBobber(state, dt) {
  const w = state.wait;
  w.elapsed += dt;
  if (w.dipTimer > 0) { w.dipTimer -= dt; w.dip = Math.max(0, Math.sin((0.34 - w.dipTimer) / 0.34 * Math.PI)) * 0.45; }
  else if (state.mode === 'waiting') w.dip = Math.max(0, w.dip - dt * 3);
  if (state.mode === 'waiting') {
    if (w.nibbles.length && w.elapsed >= w.nibbles[0]) {
      w.nibbles.shift(); w.dipTimer = 0.34;
      return 'nibble';
    }
    if (w.elapsed >= w.biteAt) {
      state.mode = 'bite'; w.biteLeft = 1.05; w.dip = 1;
      return 'bite';
    }
  } else if (state.mode === 'bite') {
    w.biteLeft -= dt; w.dip = 1;
    if (w.biteLeft <= 0) { state.mode = 'idle'; return 'escaped'; }
  }
  return null;
}
export function waterYForX(x) { return 652 - (x - 500) * 0.29; }

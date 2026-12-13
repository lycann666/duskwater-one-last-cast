// The fight: reel against a surging fish without holding the red zone too long.
import { clamp } from './config.js';
import { equippedGear } from './shop-and-log.js';
import { waterYForX } from './cast-and-bite.js';

export function beginFight(state, rng) {
  const startDistance = clamp((state.bobber.x - 372) / 27, 8, 30);
  state.fight = {
    tension: 0.42, stamina: 1, distance: startDistance, startDistance,
    fishX: state.bobber.x, fishY: state.bobber.y, dir: rng() < 0.5 ? -1 : 1,
    lean: 0, redTime: 0, leap: 0, surge: 0, surgeTimer: 0.8 + rng() * 1.2,
    runOffset: 0,
  };
  state.mode = 'fight';
}
// One fight tick. Returns 'caught' | 'snapped' | null.
export function updateFight(state, dt, input, rng) {
  const f = state.fight, gear = equippedGear(state);
  const strength = state.hooked.species.fight * (0.65 + state.hooked.kg / 9);
  f.lean += ((input.lean || 0) - f.lean) * Math.min(1, dt * 7);
  // The fish surges in bursts; between bursts it can be pumped toward the dock.
  f.surgeTimer -= dt;
  if (f.surgeTimer <= 0) {
    f.surge = rng() < 0.72 ? 0.55 + rng() * 0.75 : 0;
    if (rng() < 0.45) f.dir *= -1;
    f.surgeTimer = 0.7 + rng() * 1.5;
    if (f.tension > 0.62 && rng() < 0.5) f.leap = 0.001; // a loaded fish jumps
  }
  f.surge = Math.max(0, f.surge - dt * 0.55);
  const leanBonus = Math.sign(f.dir) === Math.sign(f.lean) && Math.abs(f.lean) > 0.3 ? 1.45 : 1;
  if (input.reeling) {
    f.tension += dt * (0.34 + strength * 0.42 + f.surge * 0.5) / gear.line.tolerance;
    const gain = (2.5 + (1 - f.stamina) * 2.4) * leanBonus;
    if (f.tension < 0.94) f.distance -= dt * gain * (1.15 - f.tension * 0.55);
    // Stamina only drains in the honest working band of the meter.
    if (f.tension > 0.3 && f.tension < 0.88) f.stamina -= dt * 0.085 * leanBonus / strength;
    state.reelClickTimer = (state.reelClickTimer || 0) - dt;
  } else {
    f.tension -= dt * (0.85 + (1 - f.stamina) * 0.5);
    f.distance += dt * f.surge * strength * 1.7; // it runs while you rest
  }
  f.tension = clamp(f.tension, 0.04, 1.05);
  f.stamina = clamp(f.stamina, 0, 1);
  f.distance = clamp(f.distance, 0, f.startDistance + 7);
  if (f.stamina <= 0) f.tension = Math.min(f.tension, 0.72); // a tired fish cannot snap you
  // Holding the deep red is what breaks line, and better line buys more time.
  if (f.tension > 0.94) {
    f.redTime += dt;
    if (f.redTime > 0.75 * gear.line.tolerance) return 'snapped';
  } else f.redTime = Math.max(0, f.redTime - dt * 1.6);
  // Position: distance maps back to lake x, runs swing it sideways, leaps arc it.
  f.runOffset += (f.dir * f.surge * 46 - f.runOffset) * Math.min(1, dt * 2.2);
  f.fishX = clamp(372 + f.distance * 27 + f.runOffset, 392, 1190);
  const surfaceY = waterYForX(f.fishX);
  if (f.leap > 0) {
    f.leap += dt / 0.78;
    if (f.leap >= 1) { f.leap = 0; f.fishY = surfaceY; state.leapLanded = true; }
    else f.fishY = surfaceY - Math.sin(f.leap * Math.PI) * 118;
  } else {
    f.fishY = surfaceY + Math.sin(state.t * 5.2) * 5 - f.tension * 7;
  }
  if (f.distance <= 1.1) return 'caught';
  return null;
}
export function fishLengthForKg(kg) { return clamp(96 + kg * 30, 110, 330); }

// Deterministic screenshot states (?shot=cover|bite|shop|dusk&seed=1): real game
// states posed at the exact moment each frame should show, never composited art.
import { speciesById } from './species-table.js';

function splashParticles(x, y, count, spread) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = -Math.PI * (0.12 + 0.76 * ((i * 37 % 100) / 100));
    const speed = spread * (0.45 + ((i * 53 % 100) / 100));
    const flight = 0.25 + ((i * 29 % 100) / 100) * 0.7;
    out.push({
      x: x + Math.cos(a) * spread * flight * 0.9,
      y: y + Math.sin(a) * spread * flight - flight * (1 - flight) * spread * 0.85,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      life: 0.55 + (i % 5) * 0.09, maxLife: 1, r: 2.4 + (i % 4),
      color: i % 3 ? 'rgba(225,248,255,0.95)' : 'rgba(255,214,150,0.95)',
    });
  }
  return out;
}
function seedDayLog(state, entries) {
  state.dayLog = entries.map(([id, kg, coins]) => {
    const sp = speciesById(id);
    return { name: sp.name, kg, coins, color: sp.body };
  });
  state.logBook = {};
  for (const [id] of entries) state.logBook[id] = (state.logBook[id] || 0) + 1;
}
export function applyShotState(state, shot) {
  state.shot = shot;
  state.t = 12.35;
  if (shot === 'cover') {
    // Mid-fight at dusk: a Moon Koi leaps on a taut line, log rail shows the day.
    state.hour = 18.62; state.spotIndex = 2; state.coins = 214; state.dayCoins = 184;
    state.caughtCount = 7; state.wind = 0.12; state.mode = 'fight';
    seedDayLog(state, [
      ['ember-perch', 0.72, 10], ['copper-trout', 1.44, 35], ['storm-bass', 2.31, 44],
      ['dock-bream', 1.18, 14], ['dusk-pike', 3.62, 65],
    ]);
    state.logBook['silver-minnow'] = 1; state.logBook['reed-darter'] = 1;
    const koi = speciesById('moon-koi');
    state.hooked = { species: koi, kg: 6.2 };
    state.fight = {
      tension: 0.78, stamina: 0.42, distance: 9.4, startDistance: 24,
      fishX: 828, fishY: 386, dir: 1, lean: 0.6, redTime: 0, leap: 0.62, surge: 0.4,
    };
    state.bobber = { x: 828, y: 452 };
    state.particles = splashParticles(828, 458, 64, 190);
    state.ripples = [{ x: 828, y: 460, r: 54, alpha: 0.85 }, { x: 828, y: 460, r: 96, alpha: 0.5 }];
    state.banner = { text: '🌕 Moon Koi on the line — 6.2 kg!', sub: 'Ease off in the red · lean A/D with the fish' };
  } else if (shot === 'bite') {
    // Dawn at the reeds: the bobber plunges, a perch closes in underneath.
    state.hour = 7.35; state.spotIndex = 0; state.coins = 64; state.dayCoins = 48;
    state.caughtCount = 3; state.wind = -0.08; state.mode = 'bite';
    seedDayLog(state, [['reed-darter', 0.34, 5], ['ember-perch', 0.61, 9], ['silver-minnow', 0.22, 4]]);
    state.hooked = { species: speciesById('ember-perch'), kg: 0.84 };
    state.bobber = { x: 742, y: 552 };
    state.wait = { dip: 1, biteLeft: 0.8 };
    state.particles = splashParticles(742, 556, 30, 110);
    state.ripples = [{ x: 742, y: 558, r: 42, alpha: 0.9 }, { x: 742, y: 558, r: 78, alpha: 0.55 }, { x: 742, y: 558, r: 118, alpha: 0.3 }];
    state.banner = { text: 'STRIKE! Press SPACE now!', sub: 'That plunge is a real bite — small dips are only nibbles' };
  } else if (shot === 'shop') {
    // Dusk tackle shop beside the log book: gear that changes the cast.
    state.hour = 18.15; state.spotIndex = 1; state.coins = 326; state.dayCoins = 262;
    state.caughtCount = 9; state.wind = 0.05; state.mode = 'idle'; state.overlay = 'shop';
    state.gear = { rod: 'cedar', line: 'silk', bait: 'glowgrub' };
    state.owned = new Set(['willow', 'cedar', 'twine', 'silk', 'worm', 'corn', 'glowgrub']);
    seedDayLog(state, [
      ['ember-perch', 0.72, 10], ['copper-trout', 1.44, 35], ['storm-bass', 2.31, 44],
      ['sunscale', 1.02, 41], ['moon-koi', 4.86, 107],
    ]);
    state.logBook['silver-minnow'] = 2; state.logBook['dock-bream'] = 1;
    state.logBook['dusk-pike'] = 1; state.logBook['reed-darter'] = 1;
    state.bobber = { x: 824, y: 508 };
  } else if (shot === 'dusk') {
    // Nightfall: the legendary Old Grandmother lands, day goal beaten.
    state.hour = 20.55; state.spotIndex = 2; state.coins = 486; state.dayCoins = 438;
    state.caughtCount = 11; state.wind = 0.02; state.mode = 'caught';
    seedDayLog(state, [
      ['copper-trout', 1.44, 35], ['storm-bass', 2.31, 44], ['dusk-pike', 3.62, 65],
      ['moon-koi', 4.86, 107], ['grandmother', 8.4, 252],
    ]);
    state.logBook['ember-perch'] = 2; state.logBook['silver-minnow'] = 2;
    state.logBook['dock-bream'] = 1; state.logBook['lantern-eel'] = 1;
    const gran = speciesById('grandmother');
    state.card = { species: gran, kg: 8.4, coins: 252, isNewSpecies: true, age: 1.2 };
    state.bobber = { x: 700, y: 520 };
    state.particles = splashParticles(430, 540, 36, 130);
    state.ripples = [{ x: 430, y: 546, r: 60, alpha: 0.7 }];
  }
  return state;
}
export const SHOT_NAMES = ['cover', 'bite', 'shop', 'dusk'];

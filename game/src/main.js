// Duskwater: One Last Cast — game state, the day loop, and the render pipeline.
import { VIEW, DAY, SPOTS, clamp, paletteAtHour, seededRandom } from './config.js';
import { SPECIES, priceOfCatch } from './species-table.js';
import { drawSkyAndSun, drawHillLayers, drawWater, drawRippleRing } from './sky-and-water.js';
import { drawDockAndBoat, drawReedsAndLilies, drawDeepHoleMarker, drawSpotMarkers } from './lake-world.js';
import { drawAngler, rodTipFor, drawFishingLine, drawBobber } from './angler-and-rod.js';
import { drawFish, drawUnderwaterShadow } from './fish-painter.js';
import { sweetSpotFor, beginCastFlight, updateCastFlight, settleBobberAndWait, updateWaitingBobber, waterYForX } from './cast-and-bite.js';
import { beginFight, updateFight, fishLengthForKg } from './fight-tension.js';
import { drawShopPanel, drawLogBookPanel, drawCatchLogRail, equippedGear } from './shop-and-log.js';
import { drawTopHud, drawSpotTabs, drawPromptBanner, drawPowerMeter, drawTensionMeter, drawCatchCard, drawDaySummary, drawHelpOverlay, drawBiteExclaim } from './hud-panels.js';
import { createInput } from './input-controls.js';
import { unlockAudio, toggleMute, isMuted, sfx } from './sound-synth.js';
import { applyShotState } from './shot-states.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const rng = seededRandom(Number(params.get('seed')) || 20261213);

function freshState() {
  return {
    t: 0, hour: DAY.startHour, mode: 'idle', overlay: null, paused: false, shot: null,
    spotIndex: 1, coins: 30, dayCoins: 0, coinGoal: DAY.coinGoal, caughtCount: 0,
    wind: 0.1, windTimer: 9, power: 0, powerDir: 1, banner: null, bannerTimer: 0,
    bobber: { x: 824, y: 508 }, wait: { dip: 0 }, hooked: null, fight: null, card: null,
    particles: [], ripples: [], dayLog: [], logBook: {}, landingQuality: 0,
    gear: { rod: 'willow', line: 'twine', bait: 'worm' },
    owned: new Set(['willow', 'twine', 'worm']),
    muted: false, shopRows: [], hoverRow: null, reelClickTimer: 0, leapLanded: false,
    ambientFish: Array.from({ length: 8 }, (_, i) => ({
      species: SPECIES[(i * 5 + 2) % SPECIES.length],
      x: 470 + i * 96, y: 452 + (i % 4) * 52, speed: 13 + (i % 3) * 7, dir: i % 2 ? -1 : 1,
      length: 56 + (i % 4) * 15,
    })),
  };
}
let state = freshState();
if (params.get('shot')) applyShotState(state, params.get('shot'));
else state.banner = { text: '🌅 Dawn at Duskwater', sub: 'Hold SPACE to charge your cast — earn 🪙 250 before dark' };

function announce(text, sub, seconds = 3.2) {
  state.banner = { text, sub }; state.bannerTimer = seconds;
}
function splash(x, y, count, spread, color) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI * (0.08 + rng() * 0.84), speed = spread * (0.35 + rng() * 0.9);
    state.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      life: 0.45 + rng() * 0.55, maxLife: 1, r: 1.8 + rng() * 3.4,
      color: color || (rng() < 0.25 ? 'rgba(255,214,150,0.95)' : 'rgba(225,248,255,0.95)'),
    });
  }
  state.ripples.push({ x, y: y + 4, r: 12, alpha: 0.85 });
}
function currentBend() {
  const gear = equippedGear(state);
  let bend = 0.14;
  if (state.mode === 'charging') bend = 0.2 + state.power * 0.42;
  else if (state.mode === 'waiting') bend = 0.24;
  else if (state.mode === 'bite') bend = 0.5;
  else if (state.mode === 'fight' && state.fight) bend = 0.3 + state.fight.tension * 0.66;
  else if (state.mode === 'flying') bend = 0.1;
  return clamp(bend * gear.rod.bend + (state.mode === 'fight' ? 0.14 : 0), 0, 1);
}
function currentLean() {
  return state.mode === 'fight' && state.fight ? state.fight.lean : 0;
}

// ---- player actions -------------------------------------------------------
function onPress() {
  unlockAudio();
  if (state.shot || state.paused || state.overlay) return;
  if (state.mode === 'idle') { state.mode = 'charging'; state.power = 0; state.powerDir = 1; }
  else if (state.mode === 'bite') hookTheFish();
  else if (state.mode === 'waiting') {
    state.mode = 'idle';
    announce('Too soon — you scared it off!', 'Small dips are nibbles. Strike only on the plunge + “!”');
    splash(state.bobber.x, state.bobber.y, 10, 70);
  } else if (state.mode === 'caught') { state.mode = 'idle'; state.card = null; }
  else if (state.mode === 'summary') startNewDay();
}
function onRelease() {
  if (state.shot || state.paused || state.overlay) return;
  if (state.mode !== 'charging') return;
  const tip = rodTipFor(currentBend(), 0);
  beginCastFlight(state, state.power, tip);
  sfx.castWhoosh();
}
function hookTheFish() {
  beginFight(state, rng);
  sfx.hookSet(); sfx.biteSplash();
  splash(state.bobber.x, state.bobber.y, 34, 150);
  announce(`🎣 ${state.hooked.species.name} on the line!`, 'Hold to reel — ease off in the red, lean A/D with the fish', 2.6);
}
function landTheCatch() {
  const { species, kg } = state.hooked;
  const coins = priceOfCatch(species, kg);
  const isNewSpecies = !state.logBook[species.id];
  state.coins += coins; state.dayCoins += coins; state.caughtCount += 1;
  state.logBook[species.id] = (state.logBook[species.id] || 0) + 1;
  state.dayLog.push({ name: species.name, kg, coins, color: species.body });
  state.card = { species, kg, coins, isNewSpecies, age: 0 };
  state.mode = 'caught'; state.fight = null; state.banner = null;
  splash(408, 536, 46, 190);
  sfx.catchChime(); setTimeout(() => sfx.coinClink(), 420);
}
function startNewDay() {
  const keep = { coins: state.coins, gear: state.gear, owned: state.owned, logBook: state.logBook, caughtCount: state.caughtCount };
  state = freshState();
  Object.assign(state, keep);
  announce('🌅 A new dawn at Duskwater', 'Hold SPACE to cast — earn 🪙 250 before dark');
}
function onKey(key) {
  unlockAudio();
  if (key === 'm') { state.muted = toggleMute(); return; }
  if (key === 'p') { state.paused = !state.paused; return; }
  if (key === 'escape') { state.overlay = null; return; }
  if (key === 'b') { state.overlay = state.overlay === 'shop' ? null : 'shop'; if (state.overlay) sfx.shopBell(); return; }
  if (key === 'l') { state.overlay = state.overlay === 'log' ? null : 'log'; return; }
  if (key === 'h') { state.overlay = state.overlay === 'help' ? null : 'help'; return; }
  if (state.overlay || state.paused) return;
  if (key === '1' || key === '2' || key === '3') chooseSpot(Number(key) - 1);
  if (key === 'r' && state.mode === 'summary') startNewDay();
}
function chooseSpot(index) {
  if (state.mode !== 'idle' && state.mode !== 'charging') return;
  state.spotIndex = index;
  const spot = SPOTS[index];
  announce(`📍 ${spot.name}`, `${spot.hint} — hold SPACE to cast`, 2.2);
}
function onPointerDown(x, y) {
  unlockAudio();
  if (state.overlay === 'shop') {
    const row = state.shopRows.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (row) { buyOrEquip(row); return true; }
    return true;
  }
  if (state.overlay) { state.overlay = null; return true; }
  if (y >= 668 && y <= 708) {
    for (let i = 0; i < 3; i++) {
      const tx = 356 + i * 196;
      if (x >= tx && x <= tx + 186) { chooseSpot(i); return true; }
    }
  }
  return false;
}
function buyOrEquip(row) {
  const { group, item } = row;
  if (state.owned.has(item.id)) {
    state.gear[group] = item.id;
    announce(`${item.name} equipped`, item.blurb, 1.8);
  } else if (state.coins >= item.price) {
    state.coins -= item.price; state.owned.add(item.id); state.gear[group] = item.id;
    sfx.coinClink();
    announce(`Bought the ${item.name}!`, item.blurb, 2.2);
  } else {
    announce(`Need 🪙 ${item.price} for the ${item.name}`, 'Sell more fish first — dusk pays best', 2.2);
  }
}
const input = createInput(canvas, {
  onPress, onRelease, onKey, onPointerDown,
  onHover(x, y) {
    state.hoverRow = state.shopRows.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) || null;
  },
});

// ---- simulation -----------------------------------------------------------
function update(dt) {
  state.t += dt;
  if (state.bannerTimer > 0) { state.bannerTimer -= dt; if (state.bannerTimer <= 0 && state.mode !== 'bite') state.banner = null; }
  if (state.mode !== 'summary' && state.mode !== 'caught') {
    state.hour += dt / DAY.secondsPerHour;
    if (state.hour >= DAY.endHour && (state.mode === 'idle' || state.mode === 'waiting' || state.mode === 'charging')) {
      state.mode = 'summary'; state.banner = null;
    }
    state.hour = Math.min(state.hour, DAY.endHour);
  }
  state.windTimer -= dt;
  if (state.windTimer <= 0) { state.wind = (rng() * 2 - 1) * 0.55; state.windTimer = 8 + rng() * 9; }
  for (const fish of state.ambientFish) {
    fish.x += fish.dir * fish.speed * dt;
    if (fish.x > 1260) { fish.x = -40; } if (fish.x < -60) { fish.x = 1240; }
  }
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const r of state.ripples) { r.r += dt * 46; r.alpha -= dt * 0.5; }
  state.ripples = state.ripples.filter((r) => r.alpha > 0.02);

  if (state.mode === 'charging') {
    state.power += state.powerDir * dt * 0.95;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.mode === 'flying') {
    if (updateCastFlight(state, dt)) {
      const quality = settleBobberAndWait(state, rng);
      sfx.bobberPlip();
      splash(state.bobber.x, state.bobber.y, 16, 90);
      announce(quality > 0.72 ? '🎯 Perfect cast — right in the ring!' : quality > 0.4 ? 'Good cast. Now read the bobber…' : 'Off the ring — fewer fish here',
        'Small dips = nibbles (fake). Plunge + “!” = strike!', 2.8);
    }
  } else if (state.mode === 'waiting' || state.mode === 'bite') {
    const event = updateWaitingBobber(state, dt);
    if (event === 'nibble') { sfx.nibbleTick(); state.ripples.push({ x: state.bobber.x, y: state.bobber.y + 4, r: 9, alpha: 0.6 }); }
    if (event === 'bite') {
      sfx.biteSplash(); splash(state.bobber.x, state.bobber.y, 30, 140);
      announce('STRIKE! Press SPACE now!', 'That plunge is a real bite', 1.1);
    }
    if (event === 'escaped') announce('It got away…', 'Strike the instant the bobber plunges', 2.4);
  } else if (state.mode === 'fight') {
    const result = updateFight(state, dt, { reeling: input.held, lean: input.lean }, rng);
    if (input.held && state.reelClickTimer <= 0) { sfx.reelClick(); state.reelClickTimer = 0.09; }
    if (state.leapLanded) {
      state.leapLanded = false;
      splash(state.fight.fishX, waterYForX(state.fight.fishX), 30, 150);
      sfx.biteSplash();
    }
    if (result === 'caught') landTheCatch();
    else if (result === 'snapped') {
      sfx.lineSnap(); state.mode = 'idle'; state.fight = null;
      announce('💥 The line snapped!', 'Ease off in the red — or buy stronger line (B)', 3);
    }
  } else if (state.mode === 'caught' && state.card) {
    state.card.age += dt;
  }
}

// ---- rendering ------------------------------------------------------------
function render() {
  const pal = paletteAtHour(state.hour);
  const { sunX } = drawSkyAndSun(ctx, pal, state.hour, state.t);
  drawHillLayers(ctx, pal);
  drawWater(ctx, pal, sunX, state.t, state.wind);
  drawDeepHoleMarker(ctx, state.t, state.spotIndex === 2);
  drawSpotMarkers(ctx, SPOTS[state.spotIndex].id, state.t);
  for (const fish of state.ambientFish) {
    drawUnderwaterShadow(ctx, fish.species, fish.x, fish.y + Math.sin(state.t + fish.x * 0.01) * 4,
      fish.length, fish.dir < 0, state.t);
  }
  drawDockAndBoat(ctx, state.t);
  const bend = currentBend(), lean = currentLean();
  const tip = rodTipFor(bend, lean);
  // Line + whatever is on the end of it.
  if (state.mode === 'fight' && state.fight) {
    const f = state.fight, sp = state.hooked.species;
    const len = fishLengthForKg(state.hooked.kg);
    const angle = f.leap > 0 ? -0.55 + f.leap * 1.15 : Math.sin(state.t * 6) * 0.14;
    drawFishingLine(ctx, tip, f.fishX + len * 0.42, f.fishY - 4, 0.35 + f.tension * 0.65, state.t);
    drawRippleRing(ctx, f.fishX, waterYForX(f.fishX) + 8, 44 + Math.sin(state.t * 6) * 8, 0.7);
    drawFish(ctx, sp, f.fishX, f.fishY, len, angle, f.dir < 0, state.t * 13);
  } else if (['flying', 'waiting', 'bite'].includes(state.mode)) {
    const dip = state.wait ? state.wait.dip : 0;
    drawFishingLine(ctx, tip, state.bobber.x, state.bobber.y - 12, state.mode === 'bite' ? 0.75 : 0.18, state.t);
    if (state.mode === 'bite' && state.hooked) {
      // The biter closes in under the surface, readable before you strike.
      drawUnderwaterShadow(ctx, state.hooked.species, state.bobber.x - 86, state.bobber.y + 38, 150, false, state.t);
      drawFish(ctx, state.hooked.species, state.bobber.x - 64, state.bobber.y + 34, 124, -0.3, false, state.t * 12, 0.92);
    } else if (state.mode === 'waiting' && state.hooked) {
      const approach = clamp(state.wait.elapsed / Math.max(0.1, state.wait.biteAt), 0, 1);
      drawUnderwaterShadow(ctx, state.hooked.species,
        state.bobber.x - 190 + approach * 120, state.bobber.y + 44, 128, false, state.t);
    }
    drawBobber(ctx, state.bobber.x, state.bobber.y, dip, state.t);
    if (state.mode === 'bite') drawBiteExclaim(ctx, state.bobber.x, state.bobber.y, state.t);
  } else if (state.mode === 'charging' || state.mode === 'idle') {
    // Lure dangling from the tip, swaying, ready to cast.
    const lureX = tip.x + Math.sin(state.t * 2.2) * 7, lureY = tip.y + 44 + state.power * 10;
    drawFishingLine(ctx, tip, lureX, lureY, 0.05, state.t);
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath(); ctx.ellipse(lureX, lureY + 6, 5, 9, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lureX + 3, lureY + 16, 5, 0.4, 2.6); ctx.stroke();
  }
  drawAngler(ctx, bend, lean, state.t, state.mode === 'fight' && input.held);
  drawReedsAndLilies(ctx, state.t, state.wind);
  for (const r of state.ripples) drawRippleRing(ctx, r.x, r.y, r.r, clamp(r.alpha, 0, 1));
  for (const p of state.particles) {
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawTopHud(ctx, state);
  if (state.mode === 'fight') drawCatchLogRail(ctx, state);
  if (state.banner && state.mode !== 'caught') drawPromptBanner(ctx, state.banner.text, state.banner.sub, state.mode === 'bite');
  if (state.mode === 'charging') {
    const [lo, hi] = sweetSpotFor(state.spotIndex);
    drawPowerMeter(ctx, state.power, lo, hi);
  }
  if (state.mode === 'fight' && state.fight) drawTensionMeter(ctx, state.fight);
  if (state.mode === 'idle' && !state.overlay) {
    ctx.textAlign = 'center'; ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.shadowColor = 'rgba(10,6,30,0.8)'; ctx.shadowBlur = 8;
    ctx.fillText('HOLD Space / mouse to cast  ·  B shop  ·  L log book', 640, 650);
    ctx.shadowBlur = 0; ctx.textAlign = 'left';
  }
  drawSpotTabs(ctx, state);
  if (state.mode === 'caught' && state.card) {
    drawCatchLogRail(ctx, state);
    drawCatchCard(ctx, state.card, state.t);
  }
  if (state.mode === 'summary') drawDaySummary(ctx, state);
  if (state.overlay === 'shop') {
    state.shopRows = drawShopPanel(ctx, state, state.hoverRow);
    drawLogBookPanel(ctx, state);
  } else if (state.overlay === 'log') {
    drawLogBookPanel(ctx, state, 452, 84, 400, 560);
  } else if (state.overlay === 'help') {
    drawHelpOverlay(ctx);
  }
  if (state.paused) drawPromptBanner(ctx, '⏸ Paused', 'Press P to return to the lake');
}

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW.width, innerHeight / VIEW.height);
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
  canvas.style.left = `${(innerWidth - VIEW.width * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - VIEW.height * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.shot && !state.paused && !state.overlay) update(dt);
  else if (state.card && !state.shot) state.card.age += dt;
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
document.getElementById('status').textContent =
  'Duskwater fishing game. Hold space to cast, strike on the bite, hold to reel against the tension.';

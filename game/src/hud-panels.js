// HUD, prompts, meters, catch card and day summary — big type that reads when shrunk.
import { SPOTS, clockLabel, phaseName, clamp } from './config.js';
import { RARITY_COLOR } from './species-table.js';
import { panel, roundRect } from './shop-and-log.js';
import { drawFish } from './fish-painter.js';

export function drawTopHud(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(18,12,40,0.72)'; ctx.fillRect(0, 0, 1280, 62);
  ctx.fillStyle = 'rgba(255,215,140,0.6)'; ctx.fillRect(0, 62, 1280, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76e'; ctx.font = '800 27px Georgia, serif';
  ctx.fillText('Duskwater', 20, 40);
  ctx.font = 'italic 600 15px Georgia, serif'; ctx.fillStyle = '#e8d8ff';
  ctx.fillText('one last cast', 158, 40);
  const phaseIcon = { Dawn: '🌅', Midday: '☀️', Dusk: '🌇', Night: '🌙' }[phaseName(state.hour)];
  ctx.font = '800 23px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(`${phaseIcon} ${clockLabel(state.hour)} ${phaseName(state.hour)}`, 300, 41);
  ctx.fillStyle = '#ffd76e';
  ctx.fillText(`🪙 ${state.coins}`, 560, 41);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`🎣 Caught ${state.caughtCount}`, 690, 41);
  const spot = SPOTS[state.spotIndex];
  ctx.fillStyle = '#8fd8ff'; ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(`📍 ${spot.name}`, 892, 41);
  const windArrow = state.wind > 0.15 ? '→→' : state.wind > 0 ? '→' : state.wind < -0.15 ? '←←' : '←';
  ctx.textAlign = 'right'; ctx.fillStyle = '#b8c8e8'; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(state.muted ? '🔇 muted · M' : `wind ${windArrow} · B shop · H help`, 1262, 41);
  ctx.restore();
}
export function drawSpotTabs(ctx, state) {
  SPOTS.forEach((spot, i) => {
    const x = 356 + i * 196, y = 668, active = i === state.spotIndex;
    ctx.fillStyle = active ? 'rgba(255,190,80,0.92)' : 'rgba(20,16,48,0.78)';
    roundRect(ctx, x, y, 186, 40, 11); ctx.fill();
    if (active) { ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2; roundRect(ctx, x, y, 186, 40, 11); ctx.stroke(); }
    ctx.textAlign = 'center';
    ctx.fillStyle = active ? '#3a2410' : '#ffffff'; ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(`${spot.key}  ${spot.name}`, x + 93, y + 19);
    ctx.font = '600 12.5px system-ui, sans-serif';
    ctx.fillStyle = active ? '#6e4526' : '#b8c8e8';
    ctx.fillText(spot.hint, x + 93, y + 35);
  });
  ctx.textAlign = 'left';
}
export function drawPromptBanner(ctx, text, sub, urgent = false) {
  ctx.save(); ctx.textAlign = 'center';
  const w = Math.min(760, Math.max(430, text.length * 15.2 + 64, (sub ? sub.length * 9.6 + 56 : 0)));
  ctx.fillStyle = urgent ? 'rgba(150,30,40,0.88)' : 'rgba(20,16,48,0.82)';
  roundRect(ctx, 640 - w / 2, 76, w, sub ? 76 : 54, 14); ctx.fill();
  ctx.strokeStyle = urgent ? '#ffb0a0' : 'rgba(255,215,140,0.65)'; ctx.lineWidth = 2;
  roundRect(ctx, 640 - w / 2, 76, w, sub ? 76 : 54, 14); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '800 29px system-ui, sans-serif';
  ctx.fillText(text, 640, 114);
  if (sub) { ctx.font = '600 17px system-ui, sans-serif'; ctx.fillStyle = '#ffe9b8'; ctx.fillText(sub, 640, 140); }
  ctx.restore();
}
export function drawPowerMeter(ctx, power, sweetLo, sweetHi) {
  const x = 430, y = 606, w = 420, h = 30;
  panel(ctx, x - 16, y - 40, w + 32, 86, 'rgba(20,16,48,0.85)');
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText('CAST POWER — release in the gold!', 640, y - 14);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#3a9db8'); grad.addColorStop(0.6, '#7ef0a8'); grad.addColorStop(1, '#ff7a57');
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x, y, w, h, 9); ctx.fill();
  ctx.fillStyle = grad; roundRect(ctx, x, y, w * clamp(power, 0, 1), h, 9); ctx.fill();
  ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 3.4;
  roundRect(ctx, x + w * sweetLo, y - 3, w * (sweetHi - sweetLo), h + 6, 9); ctx.stroke();
  ctx.fillStyle = '#3a2410'; ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('SWEET SPOT', x + w * (sweetLo + sweetHi) / 2, y + 20);
  ctx.textAlign = 'left';
}
// The fight readout: tension with its red snap zone, plus fish stamina and distance.
export function drawTensionMeter(ctx, fight) {
  const x = 370, y = 592, w = 540;
  panel(ctx, x - 20, y - 44, w + 40, 112, 'rgba(20,16,48,0.86)');
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('LINE TENSION', x, y - 16);
  ctx.textAlign = 'right';
  ctx.fillStyle = fight.tension > 0.82 ? '#ff8a7a' : '#ffe9b8';
  ctx.fillText(fight.tension > 0.82 ? 'EASE OFF — IT WILL SNAP!' : 'hold SPACE / mouse to reel', x + w, y - 16);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x, y, w, 26, 8); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#3a9db8'); grad.addColorStop(0.55, '#7ef0a8'); grad.addColorStop(0.8, '#ffd76e'); grad.addColorStop(1, '#ff4a3a');
  ctx.fillStyle = grad; roundRect(ctx, x, y, w * clamp(fight.tension, 0, 1), 26, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,60,40,0.5)'; ctx.fillRect(x + w * 0.86, y, w * 0.14, 26);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('SNAP', x + w * 0.9, y + 18);
  ctx.font = '700 16px system-ui, sans-serif'; ctx.fillStyle = '#b8c8e8';
  ctx.fillText(`Fish stamina`, x, y + 50);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x + 128, y + 36, 170, 14, 7); ctx.fill();
  ctx.fillStyle = '#6ec8ff'; roundRect(ctx, x + 128, y + 36, 170 * clamp(fight.stamina, 0, 1), 14, 7); ctx.fill();
  ctx.fillStyle = '#b8c8e8'; ctx.fillText(`Distance ${Math.max(0, fight.distance).toFixed(0)} m`, x + 322, y + 50);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x + 448, y + 36, 92, 14, 7); ctx.fill();
  ctx.fillStyle = '#ffd76e'; roundRect(ctx, x + 448, y + 36, 92 * clamp(1 - fight.distance / fight.startDistance, 0, 1), 14, 7); ctx.fill();
}
export function drawCatchCard(ctx, card, t) {
  const pop = clamp(card.age * 3.2, 0, 1), ease = 1 - Math.pow(1 - pop, 3);
  const w = 520, h = 330, x = 640 - w / 2, y = 196 + (1 - ease) * 46;
  ctx.save(); ctx.globalAlpha = ease;
  panel(ctx, x, y, w, h, 'rgba(26,20,56,0.95)');
  ctx.textAlign = 'center';
  ctx.fillStyle = RARITY_COLOR[card.species.rarity]; ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText(`✦ ${card.species.rarity.toUpperCase()} CATCH ✦`, 640, y + 42);
  drawFish(ctx, card.species, 640, y + 142, 272, Math.sin(t * 5) * 0.07, false, t * 11);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 40px Georgia, serif';
  ctx.fillText(card.species.name, 640, y + 238);
  ctx.font = '800 25px system-ui, sans-serif'; ctx.fillStyle = '#ffe9b8';
  ctx.fillText(`${card.kg.toFixed(2)} kg   ·   🪙 +${card.coins} coins`, 640, y + 276);
  ctx.font = '600 16.5px system-ui, sans-serif'; ctx.fillStyle = '#b8c8e8';
  ctx.fillText(card.isNewSpecies ? 'New species for the log book!  Press SPACE to cast again' : 'Sold at the dock.  Press SPACE to cast again', 640, y + 306);
  ctx.restore(); ctx.textAlign = 'left';
}
export function drawDaySummary(ctx, state) {
  panel(ctx, 340, 130, 600, 430, 'rgba(22,16,50,0.95)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76e'; ctx.font = '800 38px Georgia, serif';
  ctx.fillText('🌙 Day at Duskwater', 640, 196);
  const met = state.dayCoins >= state.coinGoal;
  ctx.font = '800 24px system-ui, sans-serif'; ctx.fillStyle = met ? '#7ef0a8' : '#ffe9b8';
  ctx.fillText(met ? `Goal smashed: 🪙 ${state.dayCoins} / ${state.coinGoal}` : `Earned 🪙 ${state.dayCoins} of ${state.coinGoal} goal`, 640, 240);
  ctx.font = '600 20px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  const speciesSeen = Object.keys(state.logBook).length;
  ctx.fillText(`${state.caughtCount} fish caught  ·  ${speciesSeen} of 12 species in the log`, 640, 282);
  let cy = 316;
  for (const entry of state.dayLog.slice(-5)) {
    cy += 32;
    ctx.textAlign = 'left'; ctx.font = '600 19px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
    ctx.fillText(`${entry.name}  ${entry.kg.toFixed(2)} kg`, 440, cy);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffd76e'; ctx.font = '800 19px system-ui, sans-serif';
    ctx.fillText(`+${entry.coins} 🪙`, 840, cy);
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#b8c8e8'; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('Press R for a new dawn — gear and coins carry over', 640, 530);
  ctx.textAlign = 'left';
}
export function drawHelpOverlay(ctx) {
  panel(ctx, 330, 108, 620, 492, 'rgba(22,16,50,0.96)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76e'; ctx.font = '800 32px Georgia, serif';
  ctx.fillText('How to fish Duskwater', 372, 162);
  const lines = [
    ['1 · Pick a spot', 'Keys 1/2/3 or click a tab. Reeds = quick small fish,'],
    ['', 'Deep Hole = monsters that fight back.'],
    ['2 · Cast', 'HOLD Space / mouse to charge, RELEASE in the gold'],
    ['', 'sweet spot. Wind pushes your cast — watch the arrow.'],
    ['3 · Read the bobber', 'Small dips are nibbles — fake! When it plunges'],
    ['', 'with a “!” and a splash, STRIKE at once (Space).'],
    ['4 · Fight', 'HOLD to reel, ease off in the red or the line snaps.'],
    ['', 'Lean with A/D toward the fish to tire it faster.'],
    ['5 · Spend the day', 'B = tackle shop, L = log book, M = mute, P = pause.'],
    ['', 'Dawn, noon, dusk and night each bring different fish.'],
    ['', 'Earn 🪙 250 before dark to beat the day goal.'],
  ];
  let cy = 196;
  for (const [head, body] of lines) {
    cy += 30;
    ctx.font = '800 18px system-ui, sans-serif'; ctx.fillStyle = '#8fd8ff';
    ctx.fillText(head, 372, cy);
    ctx.font = '600 17.5px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
    ctx.fillText(body, 540, cy);
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9b8'; ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('Press H or Esc to return to the lake', 640, 576);
  ctx.textAlign = 'left';
}
export function drawBiteExclaim(ctx, x, y, t) {
  const bounce = Math.abs(Math.sin(t * 9)) * 12;
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '900 74px system-ui, sans-serif';
  ctx.lineWidth = 10; ctx.strokeStyle = '#7a1020';
  ctx.strokeText('!', x, y - 44 - bounce);
  ctx.fillStyle = '#ffd76e'; ctx.fillText('!', x, y - 44 - bounce);
  ctx.restore(); ctx.textAlign = 'left';
}

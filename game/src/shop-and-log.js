// Gear shop and catch log: rods change the cast, line forgives tension, bait tilts the pool.
import { SPECIES, RARITY_COLOR } from './species-table.js';

export const RODS = [
  { id: 'willow', name: 'Willow Wand', price: 0, cast: 1.0, bend: 1.0, blurb: 'casts true, bends deep' },
  { id: 'cedar', name: 'Cedar Caster', price: 90, cast: 1.18, bend: 0.82, blurb: '+18% cast distance' },
  { id: 'moonwood', name: 'Moonwood Rod', price: 240, cast: 1.38, bend: 0.66, blurb: '+38% cast, stiff backbone' },
];
export const LINES = [
  { id: 'twine', name: 'Hemp Twine', price: 0, tolerance: 1.0, blurb: 'snaps if you bully it' },
  { id: 'silk', name: 'River Silk', price: 70, tolerance: 1.35, blurb: '+35% tension tolerance' },
  { id: 'starline', name: 'Starline', price: 190, tolerance: 1.8, blurb: '+80% tension tolerance' },
];
export const BAITS = [
  { id: 'worm', name: 'Garden Worm', price: 0, loves: 'Common', biteRate: 1.0, blurb: 'common fish love it' },
  { id: 'corn', name: 'Sweet Corn', price: 40, loves: 'Uncommon', biteRate: 1.15, blurb: 'draws uncommon fish' },
  { id: 'glowgrub', name: 'Glow Grub', price: 110, loves: 'Rare', biteRate: 1.1, blurb: 'rare fish cannot resist' },
  { id: 'moonmoth', name: 'Moon Moth', price: 220, loves: 'Legendary', biteRate: 0.95, blurb: 'whispers to legends' },
];
export const GEAR_GROUPS = [
  { key: 'rod', title: 'RODS — cast farther', items: RODS },
  { key: 'line', title: 'LINE — forgive tension', items: LINES },
  { key: 'bait', title: 'BAIT — choose your fish', items: BAITS },
];
export function equippedGear(state) {
  return {
    rod: RODS.find((r) => r.id === state.gear.rod),
    line: LINES.find((l) => l.id === state.gear.line),
    bait: BAITS.find((b) => b.id === state.gear.bait),
  };
}
// Returns clickable rows so mouse and keyboard shop use share one layout.
export function shopRowLayout(x, y) {
  const rows = [];
  let cy = y;
  for (const group of GEAR_GROUPS) {
    cy += 24;
    for (const item of group.items) { rows.push({ group: group.key, item, x, y: cy, w: 470, h: 34 }); cy += 38; }
    cy += 6;
  }
  return rows;
}
export function drawShopPanel(ctx, state, hoverRow) {
  panel(ctx, 56, 76, 540, 576, 'rgba(24,18,48,0.93)');
  ctx.fillStyle = '#ffd76e'; ctx.font = '800 30px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('Tackle Shop', 84, 120);
  ctx.font = '700 19px system-ui, sans-serif'; ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'right'; ctx.fillText(`🪙 ${state.coins} coins`, 568, 120); ctx.textAlign = 'left';
  ctx.font = '600 15px system-ui, sans-serif'; ctx.fillStyle = '#b8c8e8';
  ctx.fillText('Click a row to buy / equip.  B or Esc closes.', 84, 144);
  const rows = shopRowLayout(84, 150);
  let lastGroup = null;
  for (const row of rows) {
    if (row.group !== lastGroup) {
      lastGroup = row.group;
      ctx.fillStyle = '#8fd8ff'; ctx.font = '800 15px system-ui, sans-serif';
      ctx.fillText(GEAR_GROUPS.find((g) => g.key === row.group).title, 84, row.y - 8);
    }
    const owned = state.owned.has(row.item.id), equipped = state.gear[row.group] === row.item.id;
    ctx.fillStyle = equipped ? 'rgba(255,190,80,0.28)' : hoverRow === row ? 'rgba(140,180,255,0.22)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, row.x, row.y, row.w, row.h, 9); ctx.fill();
    if (equipped) { ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 2; roundRect(ctx, row.x, row.y, row.w, row.h, 9); ctx.stroke(); }
    ctx.fillStyle = '#ffffff'; ctx.font = '700 19px system-ui, sans-serif';
    ctx.fillText(row.item.name, row.x + 14, row.y + 23);
    ctx.fillStyle = '#b8c8e8'; ctx.font = '600 13.5px system-ui, sans-serif';
    ctx.fillText(row.item.blurb, row.x + 198, row.y + 23);
    ctx.textAlign = 'right'; ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillStyle = equipped ? '#ffd76e' : owned ? '#7ef0a8' : state.coins >= row.item.price ? '#ffe9b8' : '#ff9e9e';
    ctx.fillText(equipped ? 'EQUIPPED' : owned ? 'OWNED' : `🪙 ${row.item.price}`, row.x + row.w - 14, row.y + 23);
    ctx.textAlign = 'left';
  }
  return rows;
}
export function drawLogBookPanel(ctx, state, x = 856, y = 84, w = 368, h = 560) {
  panel(ctx, x, y, w, h, 'rgba(24,18,48,0.93)');
  ctx.fillStyle = '#ffd76e'; ctx.font = '800 26px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('Log Book', x + 22, y + 40);
  ctx.font = '700 16px system-ui, sans-serif'; ctx.fillStyle = '#ffe9b8';
  ctx.fillText(`${state.caughtCount} caught  ·  🪙 ${state.dayCoins} today`, x + 22, y + 66);
  let cy = y + 96;
  ctx.font = '800 14px system-ui, sans-serif'; ctx.fillStyle = '#8fd8ff';
  ctx.fillText('SPECIES SEEN', x + 22, cy); cy += 6;
  for (const sp of SPECIES) {
    cy += 21;
    const n = state.logBook[sp.id] || 0;
    ctx.fillStyle = n ? sp.body : 'rgba(150,160,190,0.5)';
    ctx.beginPath(); ctx.ellipse(x + 34, cy - 5, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 23, cy - 5); ctx.lineTo(x + 15, cy - 11); ctx.lineTo(x + 15, cy + 1); ctx.closePath(); ctx.fill();
    ctx.font = '600 15.5px system-ui, sans-serif';
    ctx.fillStyle = n ? '#ffffff' : 'rgba(170,180,205,0.65)';
    ctx.fillText(n ? sp.name : '???', x + 56, cy);
    ctx.textAlign = 'right';
    ctx.fillStyle = RARITY_COLOR[sp.rarity]; ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(n ? `×${n}  ${sp.rarity}` : sp.rarity, x + w - 20, cy);
    ctx.textAlign = 'left';
  }
  cy += 34;
  ctx.fillStyle = '#8fd8ff'; ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText("TODAY'S CATCH", x + 22, cy);
  for (const entry of state.dayLog.slice(-5)) {
    cy += 24;
    ctx.font = '600 15.5px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
    ctx.fillText(`${entry.name}  ${entry.kg.toFixed(2)} kg`, x + 22, cy);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffd76e'; ctx.font = '800 15.5px system-ui, sans-serif';
    ctx.fillText(`+${entry.coins} 🪙`, x + w - 20, cy); ctx.textAlign = 'left';
  }
  if (!state.dayLog.length) {
    ctx.font = '600 15px system-ui, sans-serif'; ctx.fillStyle = '#b8c8e8';
    ctx.fillText('Nothing yet — the lake is waiting.', x + 22, cy + 26);
  }
}
// Compact right-side log shown during the fight: what the day was worth so far.
export function drawCatchLogRail(ctx, state) {
  const x = 962, y = 92, w = 300, h = 276;
  panel(ctx, x, y, w, h, 'rgba(22,16,46,0.82)');
  ctx.fillStyle = '#ffd76e'; ctx.font = '800 21px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText("Today's Catch", x + 18, y + 34);
  ctx.font = '800 17px system-ui, sans-serif'; ctx.fillStyle = '#ffe9b8';
  ctx.fillText(`${state.caughtCount} fish  ·  🪙 ${state.dayCoins} earned`, x + 18, y + 60);
  let cy = y + 74;
  for (const entry of state.dayLog.slice(-5)) {
    cy += 26;
    ctx.fillStyle = entry.color;
    ctx.beginPath(); ctx.ellipse(x + 30, cy - 6, 12, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 18, cy - 6); ctx.lineTo(x + 9, cy - 12); ctx.lineTo(x + 9, cy); ctx.closePath(); ctx.fill();
    ctx.font = '600 16.5px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
    ctx.fillText(`${entry.name} ${entry.kg.toFixed(1)}kg`, x + 52, cy);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffd76e'; ctx.font = '800 16.5px system-ui, sans-serif';
    ctx.fillText(`+${entry.coins}`, x + w - 16, cy); ctx.textAlign = 'left';
  }
  cy += 34;
  ctx.font = '700 15px system-ui, sans-serif'; ctx.fillStyle = '#b8c8e8';
  ctx.fillText(`Goal: 🪙 ${state.coinGoal} before dark`, x + 18, cy);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x + 18, cy + 10, w - 36, 10, 5); ctx.fill();
  ctx.fillStyle = '#ffd76e';
  roundRect(ctx, x + 18, cy + 10, (w - 36) * Math.min(1, state.dayCoins / state.coinGoal), 10, 5); ctx.fill();
}
export function panel(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = fill; roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,215,140,0.55)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.restore();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

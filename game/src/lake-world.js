// The near shore: wooden dock, rowboat, reeds, lily pads and the deep-hole marker.
import { VIEW } from './config.js';

export function drawDockAndBoat(ctx, t) {
  const y = VIEW.dockY;
  // Pilings down into the water with soft reflections.
  ctx.fillStyle = '#3a2418';
  for (const x of [36, 150, 268, 352]) {
    ctx.fillRect(x, y + 8, 17, 118);
    ctx.fillStyle = 'rgba(40,24,16,0.35)'; ctx.fillRect(x - 3, y + 126, 23, 34);
    ctx.fillStyle = '#3a2418';
  }
  // Planks with warm sunset tops and dark gaps.
  for (let i = 0; i < 7; i++) {
    const px = -10 + i * 58;
    ctx.fillStyle = i % 2 ? '#7a4a2c' : '#8a5634';
    ctx.fillRect(px, y, 54, 15);
    ctx.fillStyle = 'rgba(255,190,120,0.5)'; ctx.fillRect(px, y, 54, 3);
    ctx.fillStyle = '#4a2c18'; ctx.fillRect(px, y + 15, 54, 7);
  }
  // Crate, bucket and a lantern that glows as the light fades.
  ctx.fillStyle = '#6e4526'; ctx.fillRect(52, y - 38, 46, 38);
  ctx.strokeStyle = '#452a14'; ctx.lineWidth = 3; ctx.strokeRect(52, y - 38, 46, 38);
  ctx.beginPath(); ctx.moveTo(52, y - 38); ctx.lineTo(98, y); ctx.moveTo(98, y - 38); ctx.lineTo(52, y); ctx.stroke();
  ctx.fillStyle = '#546e7e';
  ctx.beginPath(); ctx.moveTo(112, y - 30); ctx.lineTo(146, y - 30); ctx.lineTo(141, y); ctx.lineTo(117, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(160,220,240,0.8)'; ctx.fillRect(114, y - 30, 30, 5);
  drawLantern(ctx, 336, y - 52, t);
  // Rowboat bobbing beside the dock.
  const bob = Math.sin(t * 1.4) * 3, tilt = Math.sin(t * 1.1) * 0.02;
  ctx.save(); ctx.translate(452, y + 58 + bob); ctx.rotate(tilt);
  ctx.fillStyle = '#5e3a22';
  ctx.beginPath();
  ctx.moveTo(-96, -16); ctx.quadraticCurveTo(-70, 22, -28, 28); ctx.lineTo(62, 28);
  ctx.quadraticCurveTo(96, 20, 108, -18); ctx.lineTo(88, -22); ctx.quadraticCurveTo(0, -8, -78, -22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-84, -24, 186, 7);
  ctx.fillStyle = '#a87344'; ctx.fillRect(-40, -16, 62, 6);
  ctx.strokeStyle = '#6e4526'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, -14); ctx.lineTo(96, 16); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(220,245,255,0.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(452, y + 92 + bob, 112, 9, 0, 0, Math.PI * 2); ctx.stroke();
}
function drawLantern(ctx, x, y, t) {
  const flicker = 0.85 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23) * 0.05;
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 74);
  glow.addColorStop(0, `rgba(255,205,110,${0.75 * flicker})`); glow.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = glow; ctx.fillRect(x - 76, y - 76, 152, 152);
  ctx.fillStyle = '#2a1c12'; ctx.fillRect(x - 3, y + 12, 6, 42);
  ctx.fillRect(x - 11, y - 20, 22, 5); ctx.fillRect(x - 11, y + 12, 22, 5);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 8, y - 15, 16, 27);
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(x, y, 4.5, 8, 0, 0, Math.PI * 2); ctx.fill();
}
export function drawReedsAndLilies(ctx, t, wind) {
  // Reed bed on the right shore.
  for (let i = 0; i < 34; i++) {
    const x = 1086 + ((i * 47) % 186), base = 612 + ((i * 31) % 86), hgt = 92 + ((i * 57) % 96);
    const sway = Math.sin(t * 1.6 + i * 1.3) * (3 + wind * 7);
    ctx.strokeStyle = i % 3 ? '#2e5f46' : '#3f7a54'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + sway * 0.4, base - hgt * 0.6, x + sway, base - hgt); ctx.stroke();
    if (i % 4 === 0) { ctx.fillStyle = '#6e4526'; ctx.beginPath(); ctx.ellipse(x + sway, base - hgt - 8, 4.5, 13, sway * 0.02, 0, Math.PI * 2); ctx.fill(); }
  }
  // Lily pads with two lotus blooms.
  const pads = [[600, 648, 30], [668, 672, 22], [548, 686, 18], [980, 660, 26], [1044, 690, 19], [760, 694, 16]];
  for (const [x, y, r] of pads) {
    ctx.fillStyle = '#2e6e4a';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.34, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(x, y); ctx.fill();
    ctx.fillStyle = 'rgba(140,220,160,0.5)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - 2, r * 0.45, r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const [x, y] of [[612, 640], [992, 652]]) {
    ctx.fillStyle = '#f6a8c8';
    for (let p = -2; p <= 2; p++) {
      ctx.beginPath(); ctx.ellipse(x + p * 6, y - Math.abs(p) * -2, 5.5, 10, p * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd76e'; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
  }
}
export function drawDeepHoleMarker(ctx, t, active) {
  // A dark deep pool ringed by a slow swirl, marked by a red buoy.
  const x = 1010, y = 452;
  const pool = ctx.createRadialGradient(x, y, 8, x, y, 128);
  pool.addColorStop(0, active ? 'rgba(6,14,40,0.62)' : 'rgba(6,14,40,0.3)'); pool.addColorStop(1, 'rgba(6,14,40,0)');
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.ellipse(x, y, 132, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = active ? 'rgba(255,215,110,0.75)' : 'rgba(200,230,255,0.35)';
  ctx.lineWidth = 2.4; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -t * 14;
  ctx.beginPath(); ctx.ellipse(x, y, 122, 36, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  const bob = Math.sin(t * 2) * 3;
  ctx.fillStyle = '#d84a3a';
  ctx.beginPath(); ctx.moveTo(x + 118, y - 16 + bob); ctx.lineTo(x + 132, y + 6 + bob); ctx.lineTo(x + 104, y + 6 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(x + 112, y - 4 + bob, 12, 5);
}
export function drawSpotMarkers(ctx, spotId, t) {
  // Gentle dashed target rings show where each spot's cast should land.
  const zones = { reeds: [712, 560, 120], dock: [824, 508, 150], deep: [1010, 452, 122] };
  const [x, y, r] = zones[spotId];
  if (spotId !== 'deep') {
    ctx.strokeStyle = 'rgba(255,235,190,0.5)'; ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 10]); ctx.lineDashOffset = -t * 10;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
}

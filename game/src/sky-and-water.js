// Sunset sky, layered hills, glittering water: the mood of Duskwater lake.
import { VIEW, clamp, lerp } from './config.js';

export function drawSkyAndSun(ctx, pal, hour, t) {
  const { width: W, horizon } = VIEW;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 30);
  sky.addColorStop(0, pal.skyTop); sky.addColorStop(0.55, pal.skyMid); sky.addColorStop(1, pal.skyLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon + 30);
  // Stars fade in after dusk.
  const starAlpha = clamp((hour - 19.4) / 1.6, 0, 1);
  if (starAlpha > 0) {
    ctx.fillStyle = `rgba(255,250,230,${0.85 * starAlpha})`;
    for (let i = 0; i < 90; i++) {
      const x = (i * 173.3) % W, y = (i * 97.7) % 210;
      ctx.globalAlpha = starAlpha * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i)));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Sun (or moon) rides an arc across the day.
  const dayT = clamp((hour - 6) / 15.5, 0, 1);
  const sunX = lerp(180, 1050, dayT), sunY = horizon - 26 - Math.sin(dayT * Math.PI) * 215;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,220,140,0.85)'); halo.addColorStop(0.35, 'rgba(255,160,90,0.32)'); halo.addColorStop(1, 'rgba(255,140,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, hour > 20 ? 26 : 34, 0, Math.PI * 2); ctx.fill();
  if (hour > 20) { ctx.fillStyle = pal.skyMid; ctx.beginPath(); ctx.arc(sunX + 13, sunY - 7, 22, 0, Math.PI * 2); ctx.fill(); }
  drawCloudBands(ctx, pal, t);
  drawBirdFlock(ctx, t, hour);
  return { sunX, sunY };
}
function drawCloudBands(ctx, pal, t) {
  ctx.save();
  const bands = [[150, 84, 300, 15], [560, 58, 380, 13], [940, 110, 340, 17], [330, 150, 260, 11], [1080, 66, 240, 12]];
  for (const [x, y, w, h] of bands) {
    const drift = ((t * 4 + x) % 1500) - 120;
    ctx.fillStyle = 'rgba(255,214,190,0.26)';
    ctx.beginPath(); ctx.ellipse(drift, y, w / 2, h, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(90,50,110,0.17)';
    ctx.beginPath(); ctx.ellipse(drift + 18, y + h * 0.75, w / 2.4, h * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function drawBirdFlock(ctx, t, hour) {
  if (hour > 20) return;
  ctx.strokeStyle = 'rgba(30,20,55,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = ((t * 22 + i * 64) % 1450) - 80, y = 92 + (i % 3) * 26 + Math.sin(t * 2 + i) * 5;
    const flap = Math.sin(t * 9 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap); ctx.quadraticCurveTo(x - 4, y - 4, x, y);
    ctx.quadraticCurveTo(x + 4, y - 4, x + 13, y + flap);
    ctx.stroke();
  }
}
export function drawHillLayers(ctx, pal) {
  const { width: W, horizon } = VIEW;
  ridge(ctx, pal.hillFar, horizon - 88, [0, 60, 210, 18, 430, 66, 640, 6, 860, 52, 1060, 22, 1280, 58], 0.75);
  ridge(ctx, pal.hillNear, horizon - 34, [0, 40, 180, 4, 380, 42, 590, 12, 800, 46, 1010, 8, 1280, 38], 1);
  // Pine silhouettes along the near shore.
  ctx.fillStyle = pal.hillNear;
  for (let i = 0; i < 46; i++) {
    const x = (i * 61.7) % W, base = horizon - 6 - ((i * 37) % 26), hgt = 30 + ((i * 53) % 42);
    pine(ctx, x, base, hgt);
  }
  // Mist band hugging the far shore.
  const mist = ctx.createLinearGradient(0, horizon - 46, 0, horizon + 8);
  mist.addColorStop(0, 'rgba(255,225,200,0)'); mist.addColorStop(0.7, 'rgba(255,225,200,0.34)'); mist.addColorStop(1, 'rgba(255,225,200,0)');
  ctx.fillStyle = mist; ctx.fillRect(0, horizon - 46, W, 54);
}
function ridge(ctx, color, baseY, points, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, VIEW.horizon + 4);
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], baseY + points[i + 1]);
  ctx.lineTo(VIEW.width, VIEW.horizon + 4); ctx.closePath(); ctx.fill(); ctx.restore();
}
function pine(ctx, x, base, hgt) {
  ctx.beginPath();
  ctx.moveTo(x, base - hgt);
  ctx.lineTo(x + hgt * 0.24, base - hgt * 0.42); ctx.lineTo(x + hgt * 0.1, base - hgt * 0.42);
  ctx.lineTo(x + hgt * 0.3, base); ctx.lineTo(x - hgt * 0.3, base);
  ctx.lineTo(x - hgt * 0.1, base - hgt * 0.42); ctx.lineTo(x - hgt * 0.24, base - hgt * 0.42);
  ctx.closePath(); ctx.fill();
}
export function drawWater(ctx, pal, sunX, t, wind) {
  const { width: W, height: H, horizon } = VIEW;
  const water = ctx.createLinearGradient(0, horizon, 0, H);
  water.addColorStop(0, pal.waterTop); water.addColorStop(0.35, pal.waterDeep); water.addColorStop(1, pal.waterDeep);
  ctx.fillStyle = water; ctx.fillRect(0, horizon, W, H - horizon);
  // Sky sheen just under the horizon.
  const sheen = ctx.createLinearGradient(0, horizon, 0, horizon + 90);
  sheen.addColorStop(0, 'rgba(255,190,130,0.4)'); sheen.addColorStop(1, 'rgba(255,190,130,0)');
  ctx.fillStyle = sheen; ctx.fillRect(0, horizon, W, 90);
  // Sun glitter path: broken dashes widening toward the viewer.
  for (let row = 0; row < 30; row++) {
    const y = horizon + 8 + row * 12.5, spread = 26 + row * 7;
    for (let i = 0; i < 7; i++) {
      const wob = Math.sin(t * 2.6 + row * 1.9 + i * 2.4) * spread * 0.55;
      const x = sunX + wob + (i - 3) * spread * 0.42;
      const len = 14 + row * 2.2 + Math.sin(t * 3.4 + i * 3.1 + row) * 8;
      ctx.fillStyle = `rgba(255,${205 - row * 2},130,${Math.max(0.05, 0.62 - row * 0.018)})`;
      ctx.beginPath(); ctx.ellipse(x, y, Math.max(4, len / 2), 2.1, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Wind ripples drifting across the whole lake.
  ctx.strokeStyle = 'rgba(220,240,255,0.16)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 42; i++) {
    const y = horizon + 18 + ((i * 83) % 340);
    const x = ((i * 197 + t * (14 + wind * 26)) % 1400) - 60;
    const len = 26 + (i % 5) * 13;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len / 2, y - 3, x + len, y); ctx.stroke();
  }
}
export function drawRippleRing(ctx, x, y, radius, alpha) {
  ctx.save();
  ctx.strokeStyle = `rgba(230,248,255,${alpha})`; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(x, y, radius, radius * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = `rgba(230,248,255,${alpha * 0.55})`;
  ctx.beginPath(); ctx.ellipse(x, y, radius * 0.62, radius * 0.19, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

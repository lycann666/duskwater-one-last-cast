// The angler on the dock and a rod that bends with cast power and line tension.
export const ANGLER = { x: 228, feetY: 528, handX: 262, handY: 428 };
// Rod tip position for a given bend (0 = straight up-right, 1 = fully loaded).
export function rodTipFor(bend, lean) {
  const baseAngle = -0.92 + lean * 0.22;           // radians from horizontal
  const length = 252;
  const tipAngle = baseAngle + bend * 0.85;        // tip pulls toward the fish
  return {
    x: ANGLER.handX + Math.cos(tipAngle) * length * (1 - bend * 0.16),
    y: ANGLER.handY + Math.sin(tipAngle) * length * (1 - bend * 0.1),
    baseAngle, tipAngle,
  };
}
export function drawAngler(ctx, bend, lean, t, reeling) {
  const { x, feetY } = ANGLER;
  const sway = Math.sin(t * 1.8) * 1.6 + lean * 7;
  ctx.save(); ctx.translate(sway, 0);
  // Legs and boots.
  ctx.strokeStyle = '#26304e'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 4, feetY - 74); ctx.lineTo(x - 14, feetY - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, feetY - 74); ctx.lineTo(x + 24, feetY - 6); ctx.stroke();
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(x - 26, feetY - 9, 26, 9); ctx.fillRect(x + 14, feetY - 9, 27, 9);
  // Coat with a warm sunset rim on the lake side.
  const coat = ctx.createLinearGradient(x - 26, 0, x + 30, 0);
  coat.addColorStop(0, '#31456e'); coat.addColorStop(0.8, '#3f5a86'); coat.addColorStop(1, '#e88a57');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 24, feetY - 66);
  ctx.quadraticCurveTo(x - 28, feetY - 138, x - 6, feetY - 152);
  ctx.quadraticCurveTo(x + 22, feetY - 156, x + 28, feetY - 128);
  ctx.quadraticCurveTo(x + 32, feetY - 92, x + 26, feetY - 66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6c832'; ctx.fillRect(x - 24, feetY - 78, 52, 7); // belt
  // Head, wide-brim hat, scarf tail in the wind.
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(x + 4, feetY - 168, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a2c';
  ctx.beginPath(); ctx.ellipse(x + 4, feetY - 180, 34, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 2, feetY - 188, 19, 13, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94f6d'; ctx.fillRect(x - 15, feetY - 186, 38, 6);
  ctx.strokeStyle = '#c94f6d'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x - 8, feetY - 148);
  ctx.quadraticCurveTo(x - 34, feetY - 138 + Math.sin(t * 3) * 4, x - 46, feetY - 118 + Math.sin(t * 3.6) * 6); ctx.stroke();
  // Arms reaching to the rod grip; the reel hand cranks while reeling.
  const crank = reeling ? Math.sin(t * 16) * 7 : 0;
  ctx.strokeStyle = '#31456e'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x + 18, feetY - 138); ctx.lineTo(ANGLER.handX - sway + 4, ANGLER.handY - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14, feetY - 126); ctx.lineTo(ANGLER.handX - sway - 16, ANGLER.handY + 22 + crank); ctx.stroke();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(ANGLER.handX - sway + 4, ANGLER.handY - 6, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ANGLER.handX - sway - 16, ANGLER.handY + 22 + crank, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawBentRod(ctx, bend, lean);
}
// Quadratic rod curve: the control point lags so the blank visibly loads up.
export function rodCurvePoints(bend, lean) {
  const tip = rodTipFor(bend, lean);
  const butt = { x: ANGLER.handX - 34, y: ANGLER.handY + 30 };
  const mid = {
    x: ANGLER.handX + Math.cos(tip.baseAngle) * 150,
    y: ANGLER.handY + Math.sin(tip.baseAngle) * 150 + bend * 26,
  };
  return { butt, grip: { x: ANGLER.handX, y: ANGLER.handY }, mid, tip };
}
function drawBentRod(ctx, bend, lean) {
  const { butt, grip, mid, tip } = rodCurvePoints(bend, lean);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#4a2c18'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(butt.x, butt.y); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  // Reel under the grip.
  ctx.fillStyle = '#c8ccd8'; ctx.beginPath(); ctx.arc(grip.x - 12, grip.y + 20, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#546e7e'; ctx.beginPath(); ctx.arc(grip.x - 12, grip.y + 20, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd76e'; ctx.beginPath(); ctx.arc(grip.x - 12, grip.y + 20, 3.4, 0, Math.PI * 2); ctx.fill();
  // Blank tapers from grip to tip in three strokes.
  const seg = (p0, p1, p2, w, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y); ctx.stroke();
  };
  const onCurve = (u) => ({
    x: (1 - u) * (1 - u) * grip.x + 2 * (1 - u) * u * mid.x + u * u * tip.x,
    y: (1 - u) * (1 - u) * grip.y + 2 * (1 - u) * u * mid.y + u * u * tip.y,
  });
  seg(grip, onCurve(0.25), onCurve(0.5), 6.5, '#7a4a2c');
  seg(onCurve(0.5), onCurve(0.75), onCurve(0.86), 4.2, '#96603a');
  seg(onCurve(0.86), onCurve(0.95), tip, 2.6, '#b87a48');
  // Guide rings.
  ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 1.8;
  for (const u of [0.3, 0.55, 0.78, 0.94]) {
    const p = onCurve(u);
    ctx.beginPath(); ctx.arc(p.x, p.y + 5, 4.2 - u * 1.6, 0, Math.PI * 2); ctx.stroke();
  }
  return tip;
}
// Fishing line: slack catenary when waiting, a taut singing straight line in a fight.
export function drawFishingLine(ctx, tip, endX, endY, tautness, t) {
  const sag = (1 - tautness) * 74;
  const midX = (tip.x + endX) / 2, midY = (tip.y + endY) / 2 + sag;
  ctx.save();
  ctx.strokeStyle = tautness > 0.7 ? 'rgba(255,246,220,0.98)' : 'rgba(240,248,255,0.85)';
  ctx.lineWidth = tautness > 0.7 ? 2.6 : 1.9;
  if (tautness > 0.82) { ctx.shadowColor = 'rgba(255,220,150,0.9)'; ctx.shadowBlur = 6; }
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY + Math.sin(t * 7) * tautness * 1.6, endX, endY);
  ctx.stroke();
  ctx.restore();
}
export function drawBobber(ctx, x, y, dip, t) {
  const bobY = y + Math.sin(t * 2.4) * 2.4 + dip * 15;
  ctx.save(); ctx.translate(x, bobY); ctx.rotate(Math.sin(t * 2) * 0.12 + dip * 0.4);
  ctx.strokeStyle = '#f2e8d8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, -4); ctx.stroke();
  ctx.fillStyle = '#e83a3a'; ctx.beginPath(); ctx.arc(0, -17, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e83a3a'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-3.4, -4, 3, 2, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return bobY;
}

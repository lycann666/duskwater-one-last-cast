// Painterly procedural fish: each species gets its own silhouette, pattern and fins.
export function drawFish(ctx, species, x, y, length, angle, flip, tailWag, alpha = 1) {
  const h = length * species.shape;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(flip ? -1 : 1, 1);
  ctx.globalAlpha = alpha;
  const wag = Math.sin(tailWag) * length * 0.08;
  // Forked tail fin, wagging with the swim/fight cycle.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.42, 0);
  ctx.quadraticCurveTo(-length * 0.66, -h * 0.55 + wag, -length * 0.72, -h * 0.62 + wag);
  ctx.quadraticCurveTo(-length * 0.58, wag * 0.6, -length * 0.72, h * 0.62 + wag);
  ctx.quadraticCurveTo(-length * 0.66, h * 0.52 + wag, -length * 0.42, 0);
  ctx.fill();
  // Body: pointed snout, deep belly, gradient from back to belly.
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, species.body); grad.addColorStop(0.55, species.body); grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(length * 0.52, 0);
  ctx.quadraticCurveTo(length * 0.28, -h * 0.62, -length * 0.05, -h * 0.52);
  ctx.quadraticCurveTo(-length * 0.38, -h * 0.4, -length * 0.48, 0);
  ctx.quadraticCurveTo(-length * 0.38, h * 0.42, -length * 0.02, h * 0.55);
  ctx.quadraticCurveTo(length * 0.3, h * 0.6, length * 0.52, 0);
  ctx.fill();
  ctx.save(); ctx.clip();
  paintPattern(ctx, species, length, h);
  // Wet highlight along the back.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(length * 0.05, -h * 0.34, length * 0.34, h * 0.13, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Dorsal + pectoral fins.
  ctx.fillStyle = species.fin; ctx.globalAlpha = alpha * 0.92;
  ctx.beginPath();
  ctx.moveTo(-length * 0.28, -h * 0.42);
  ctx.quadraticCurveTo(-length * 0.02, -h * 0.8, length * 0.16, -h * 0.5);
  ctx.quadraticCurveTo(-length * 0.05, -h * 0.38, -length * 0.28, -h * 0.42);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(length * 0.12, h * 0.18);
  ctx.quadraticCurveTo(-length * 0.05, h * 0.72, -length * 0.18, h * 0.68);
  ctx.quadraticCurveTo(-length * 0.02, h * 0.3, length * 0.12, h * 0.18);
  ctx.fill();
  ctx.globalAlpha = alpha;
  // Gill curve, eye, mouth.
  ctx.strokeStyle = 'rgba(20,16,40,0.4)'; ctx.lineWidth = Math.max(1.5, length * 0.012);
  ctx.beginPath(); ctx.arc(length * 0.24, 0, h * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#14102a';
  ctx.beginPath(); ctx.arc(length * 0.36, -h * 0.12, Math.max(2.2, length * 0.032), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(length * 0.375, -h * 0.16, Math.max(0.9, length * 0.012), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,16,40,0.55)';
  ctx.beginPath(); ctx.arc(length * 0.47, h * 0.05, length * 0.05, 0.4, 2.2); ctx.stroke();
  if (species.whiskers) {
    ctx.strokeStyle = species.belly; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(length * 0.48, h * 0.08);
      ctx.quadraticCurveTo(length * 0.66, h * 0.3 * s, length * 0.72, h * 0.5 * s); ctx.stroke();
    }
  }
  ctx.restore();
}
function paintPattern(ctx, species, length, h) {
  ctx.save();
  if (species.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(20,20,50,0.35)';
    for (let i = 0; i < 5; i++) {
      const x = length * (0.28 - i * 0.16);
      ctx.beginPath(); ctx.ellipse(x, 0, length * 0.035, h * 0.55, 0.25, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'stripe') {
    ctx.fillStyle = species.fin;
    ctx.beginPath(); ctx.ellipse(-length * 0.02, 0, length * 0.46, h * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(255,240,210,0.75)';
    for (let i = 0; i < 14; i++) {
      const x = length * (0.32 - (i % 7) * 0.12), y = Math.sin(i * 2.7) * h * 0.28;
      ctx.beginPath(); ctx.arc(x, y, length * 0.022, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = species.fin;
    for (const [px, py, r] of [[0.22, -0.18, 0.13], [-0.12, 0.16, 0.16], [-0.34, -0.1, 0.1], [0.02, -0.3, 0.09]]) {
      ctx.beginPath(); ctx.ellipse(length * px, h * py, length * r, h * r * 1.15, 0.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(90,50,10,0.35)'; ctx.lineWidth = 1.6;
    for (let row = -2; row <= 2; row++) for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.arc(length * (0.3 - i * 0.11), h * row * 0.2, length * 0.055, 0.2, Math.PI - 0.2); ctx.stroke();
    }
  } else if (species.pattern === 'glow') {
    ctx.fillStyle = species.belly;
    ctx.shadowColor = species.belly; ctx.shadowBlur = 14;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(length * (0.3 - i * 0.14), h * 0.12, length * 0.028, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
// A soft dark silhouette for fish cruising just under the surface.
export function drawUnderwaterShadow(ctx, species, x, y, length, flip, t) {
  drawFish(ctx, { ...species, body: 'rgba(16,30,58,0.85)', belly: 'rgba(16,30,58,0.6)', fin: 'rgba(16,30,58,0.8)', pattern: 'plain', whiskers: false },
    x, y, length, Math.sin(t * 0.8 + x) * 0.05, flip, t * 6 + x, 0.34);
}

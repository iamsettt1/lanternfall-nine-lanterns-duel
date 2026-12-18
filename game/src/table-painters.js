// The shrine table itself: dusk sky, torii, hanging lanterns, flooded reflection.
import { SUITS, VIEW_H, VIEW_W } from './config.js';
import { drawCreatureSilhouette } from './card-art-painters.js';

export function roundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
export function paintShrineTable(ctx, timeMs) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#171038');
  sky.addColorStop(0.34, '#3b1d63');
  sky.addColorStop(0.58, '#8f2d5e');
  sky.addColorStop(0.74, '#e86a3d');
  sky.addColorStop(1, '#0d2f45');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // stars in the upper sky
  ctx.fillStyle = 'rgba(255,246,220,0.85)';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % VIEW_W;
    const sy = (i * 97) % 300;
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(timeMs * 0.001 + i));
    ctx.globalAlpha = twinkle * (1 - sy / 340);
    ctx.fillRect(sx, sy, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  // huge low moon behind the lanes
  const moonGlow = ctx.createRadialGradient(640, 330, 30, 640, 330, 430);
  moonGlow.addColorStop(0, 'rgba(255,226,160,0.55)');
  moonGlow.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(180, 0, 920, 720);
  ctx.fillStyle = 'rgba(255,233,184,0.6)';
  ctx.beginPath();
  ctx.arc(640, 296, 84, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,170,90,0.3)';
  ctx.beginPath(); ctx.arc(606, 276, 17, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(680, 332, 12, 0, Math.PI * 2); ctx.fill();
  paintShrineRoof(ctx, 640, 128, 560);
  // flooded table: dark water with lantern reflections
  const water = ctx.createLinearGradient(0, 500, 0, VIEW_H);
  water.addColorStop(0, 'rgba(10,44,66,0.25)');
  water.addColorStop(1, 'rgba(5,22,44,0.88)');
  ctx.fillStyle = water;
  ctx.fillRect(0, 500, VIEW_W, VIEW_H - 500);
  ctx.strokeStyle = 'rgba(140,230,235,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const wy = 528 + i * 30;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 64) {
      const yy = wy + Math.sin(timeMs * 0.0016 + x * 0.02 + i) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  paintHangingLanterns(ctx, timeMs);
  // mist bands
  ctx.fillStyle = 'rgba(220,210,255,0.10)';
  for (let i = 0; i < 4; i++) {
    const my = 440 + i * 84 + Math.sin(timeMs * 0.0004 + i * 2) * 8;
    ctx.beginPath();
    ctx.ellipse(300 + i * 230, my, 330, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // vignette
  const vignette = ctx.createRadialGradient(640, 400, 380, 640, 400, 860);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(4,2,16,0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
export function paintToriiSilhouette(ctx, cx, baseY, height, color) {
  ctx.fillStyle = color;
  const w = height * 0.86;
  ctx.fillRect(cx - w / 2, baseY - height, w, height * 0.09);
  ctx.fillRect(cx - w * 0.38, baseY - height * 0.78, w * 0.76, height * 0.07);
  ctx.fillRect(cx - w * 0.34, baseY - height, height * 0.11, height);
  ctx.fillRect(cx + w * 0.23, baseY - height, height * 0.11, height);
  ctx.fillRect(cx - height * 0.035, baseY - height * 0.78, height * 0.07, height * 0.4);
}
export function paintShrineRoof(ctx, cx, topY, width) {
  ctx.fillStyle = 'rgba(20,9,40,0.9)';
  ctx.beginPath();
  ctx.moveTo(cx - width / 2, topY + 44);
  ctx.quadraticCurveTo(cx, topY - 34, cx + width / 2, topY + 44);
  ctx.quadraticCurveTo(cx, topY + 8, cx - width / 2, topY + 44);
  ctx.fill();
  ctx.fillRect(cx - 5, topY - 30, 10, 26);
}
export function paintHangingLanterns(ctx, timeMs) {
  const colors = ['#ff5a3d', '#ffb03a', '#17c3c8', '#a06bff', '#35d461', '#ff5a3d', '#ffb03a'];
  for (let i = 0; i < 7; i++) {
    const lx = 70 + i * 190;
    const sway = Math.sin(timeMs * 0.0011 + i * 1.7) * 7;
    const ly = 44 + (i % 2) * 26;
    ctx.strokeStyle = 'rgba(10,6,26,0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx + sway, ly - 22);
    ctx.stroke();
    paintGlowingLantern(ctx, lx + sway, ly, 21, colors[i]);
  }
}
export function paintGlowingLantern(ctx, x, y, r, color) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 3.1);
  glow.addColorStop(0, color + 'cc');
  glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,246,214,0.92)';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.42, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1748';
  ctx.fillRect(x - r * 0.45, y - r - 4, r * 0.9, 6);
  ctx.fillRect(x - r * 0.45, y + r - 2, r * 0.9, 6);
  ctx.strokeStyle = 'rgba(42,23,72,0.65)';
  ctx.lineWidth = 1.6;
  for (const off of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(off) < 0.01 ? r * 0.2 : r * 0.62, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}
// Rival portrait: suit-coloured disc, creature face, gold ring.
export function paintRivalPortrait(ctx, rival, x, y, r) {
  const suit = SUITS[rival.suit];
  ctx.save();
  ctx.shadowColor = suit.color;
  ctx.shadowBlur = 18;
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 4, x, y, r);
  grad.addColorStop(0, suit.soft);
  grad.addColorStop(0.55, suit.color);
  grad.addColorStop(1, suit.deep);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r - 3, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(x + r * 0.42, y - r * 0.42, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  drawCreatureSilhouette(ctx, rival.face, x, y + r * 0.16, r * 1.45, '#160d36', suit.soft);
  ctx.restore();
  ctx.strokeStyle = '#ffd977';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = suit.color;
  ctx.beginPath();
  ctx.arc(x + r * 0.78, y + r * 0.78, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff6da';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${r * 0.42}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(suit.glyph, x + r * 0.78, y + r * 0.8);
}

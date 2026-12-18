// Procedural card art: origami-style creature silhouettes, moon, water and glow.
// Every card's picture is drawn from its `art` kind plus its suit colours — no images.
import { SUITS } from './config.js';

function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, rot) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  ctx.fill();
}
// Paints the art window of a card: dusk gradient, big moon, suit glyph, silhouette.
export function paintCardArtWindow(ctx, card, x, y, w, h) {
  const suit = SUITS[card.suit];
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, suit.deep);
  grad.addColorStop(0.55, suit.color);
  grad.addColorStop(1, '#1b1440');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  // moon disc with halo
  const moonX = x + w * 0.72;
  const moonY = y + h * 0.3;
  const halo = ctx.createRadialGradient(moonX, moonY, 2, moonX, moonY, w * 0.55);
  halo.addColorStop(0, 'rgba(255,240,200,0.85)');
  halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(moonX, moonY, w * 0.17, 0, Math.PI * 2);
  ctx.fill();
  // giant suit glyph watermark
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${h * 0.95}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(suit.glyph, x + w * 0.24, y + h * 0.52);
  ctx.restore();
  // distant shrine roof + water lines
  ctx.fillStyle = 'rgba(16,10,38,0.55)';
  poly(ctx, [[x, y + h * 0.86], [x + w * 0.3, y + h * 0.74], [x + w * 0.62, y + h * 0.86], [x + w, y + h * 0.78], [x + w, y + h], [x, y + h]]);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = Math.max(1, w * 0.012);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const wy = y + h * (0.88 + i * 0.045);
    ctx.moveTo(x + w * 0.08, wy);
    ctx.bezierCurveTo(x + w * 0.35, wy - h * 0.03, x + w * 0.6, wy + h * 0.03, x + w * 0.92, wy);
    ctx.stroke();
  }
  drawCreatureSilhouette(ctx, card.art, x + w / 2, y + h * 0.56, Math.min(w, h) * 0.92, '#140d33', suit.soft);
}
export function drawCreatureSilhouette(ctx, kind, cx, cy, s, color, accent) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  const u = s / 100;
  if (kind === 'fox') {
    poly(ctx, [[-38 * u, 18 * u], [-8 * u, -6 * u], [22 * u, -2 * u], [34 * u, 14 * u], [8 * u, 26 * u], [-24 * u, 28 * u]]);
    poly(ctx, [[14 * u, -4 * u], [18 * u, -34 * u], [30 * u, -12 * u], [44 * u, -26 * u], [42 * u, 2 * u], [54 * u, 10 * u], [34 * u, 16 * u]]);
    poly(ctx, [[-36 * u, 16 * u], [-58 * u, -16 * u], [-44 * u, 30 * u]]);
    ctx.fillStyle = accent;
    poly(ctx, [[-58 * u, -16 * u], [-48 * u, 2 * u], [-44 * u, 30 * u], [-52 * u, 6 * u]]);
    ellipse(ctx, 38 * u, -2 * u, 3 * u, 3 * u);
  } else if (kind === 'crane') {
    ellipse(ctx, -6 * u, 12 * u, 34 * u, 17 * u, -0.25);
    poly(ctx, [[18 * u, 2 * u], [34 * u, -34 * u], [44 * u, -30 * u], [30 * u, 10 * u]]);
    poly(ctx, [[40 * u, -34 * u], [62 * u, -26 * u], [42 * u, -22 * u]]);
    poly(ctx, [[-34 * u, 4 * u], [-62 * u, -22 * u], [-46 * u, 18 * u]]);
    ctx.fillRect(-4 * u, 24 * u, 4 * u, 26 * u);
    ctx.fillRect(8 * u, 24 * u, 4 * u, 26 * u);
    ctx.fillStyle = accent;
    ellipse(ctx, 40 * u, -30 * u, 4 * u, 4 * u);
    poly(ctx, [[-24 * u, 2 * u], [10 * u, -10 * u], [2 * u, 14 * u]]);
  } else if (kind === 'turtle') {
    ellipse(ctx, -4 * u, 8 * u, 42 * u, 26 * u);
    ellipse(ctx, 42 * u, 2 * u, 13 * u, 11 * u);
    poly(ctx, [[-30 * u, 26 * u], [-16 * u, 26 * u], [-20 * u, 42 * u], [-34 * u, 40 * u]]);
    poly(ctx, [[14 * u, 26 * u], [28 * u, 26 * u], [32 * u, 42 * u], [16 * u, 42 * u]]);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3 * u;
    ctx.beginPath(); ctx.arc(-4 * u, 8 * u, 24 * u, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-28 * u, 8 * u); ctx.lineTo(20 * u, 8 * u); ctx.stroke();
    ctx.fillStyle = accent;
    ellipse(ctx, 46 * u, -2 * u, 3 * u, 3 * u);
  } else if (kind === 'moth') {
    ellipse(ctx, -30 * u, -12 * u, 30 * u, 17 * u, -0.6);
    ellipse(ctx, 30 * u, -12 * u, 30 * u, 17 * u, 0.6);
    ctx.fillStyle = accent;
    ellipse(ctx, -26 * u, 20 * u, 24 * u, 14 * u, 0.5);
    ellipse(ctx, 26 * u, 20 * u, 24 * u, 14 * u, -0.5);
    ctx.fillStyle = color;
    ellipse(ctx, 0, 4 * u, 9 * u, 30 * u);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.4 * u;
    ctx.beginPath(); ctx.moveTo(0, -24 * u); ctx.quadraticCurveTo(-22 * u, -44 * u, -34 * u, -40 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -24 * u); ctx.quadraticCurveTo(22 * u, -44 * u, 34 * u, -40 * u); ctx.stroke();
    ctx.fillStyle = accent;
    ellipse(ctx, -30 * u, -12 * u, 7 * u, 7 * u);
    ellipse(ctx, 30 * u, -12 * u, 7 * u, 7 * u);
  } else if (kind === 'koi') {
    ctx.beginPath();
    ctx.moveTo(-46 * u, 18 * u);
    ctx.bezierCurveTo(-20 * u, -26 * u, 26 * u, -30 * u, 46 * u, -4 * u);
    ctx.bezierCurveTo(24 * u, 22 * u, -18 * u, 34 * u, -46 * u, 18 * u);
    ctx.fill();
    poly(ctx, [[-42 * u, 16 * u], [-64 * u, -8 * u], [-58 * u, 26 * u], [-66 * u, 40 * u]]);
    poly(ctx, [[-2 * u, 24 * u], [14 * u, 42 * u], [26 * u, 18 * u]]);
    ctx.fillStyle = accent;
    ellipse(ctx, 34 * u, -8 * u, 4 * u, 4 * u);
    ellipse(ctx, -8 * u, -6 * u, 10 * u, 7 * u, 0.4);
    ellipse(ctx, 14 * u, 8 * u, 8 * u, 5 * u, -0.3);
  } else if (kind === 'stag') {
    ellipse(ctx, -8 * u, 16 * u, 36 * u, 19 * u, -0.12);
    poly(ctx, [[20 * u, 6 * u], [38 * u, -22 * u], [52 * u, -14 * u], [40 * u, 14 * u]]);
    poly(ctx, [[46 * u, -18 * u], [64 * u, -10 * u], [50 * u, -4 * u]]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 5 * u;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(38 * u, -22 * u); ctx.lineTo(26 * u, -48 * u); ctx.lineTo(12 * u, -42 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(32 * u, -34 * u); ctx.lineTo(18 * u, -56 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(44 * u, -20 * u); ctx.lineTo(46 * u, -50 * u); ctx.lineTo(60 * u, -44 * u); ctx.stroke();
    ctx.fillRect(-34 * u, 28 * u, 6 * u, 24 * u);
    ctx.fillRect(16 * u, 28 * u, 6 * u, 24 * u);
    ctx.fillStyle = accent;
    ellipse(ctx, 48 * u, -13 * u, 3.4 * u, 3.4 * u);
  } else if (kind === 'serpent') {
    ctx.strokeStyle = color;
    ctx.lineWidth = 17 * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-52 * u, 30 * u);
    ctx.bezierCurveTo(-30 * u, -22 * u, 6 * u, 34 * u, 24 * u, -8 * u);
    ctx.bezierCurveTo(32 * u, -26 * u, 40 * u, -30 * u, 48 * u, -28 * u);
    ctx.stroke();
    ctx.fillStyle = color;
    poly(ctx, [[36 * u, -42 * u], [66 * u, -30 * u], [62 * u, -16 * u], [38 * u, -16 * u]]);
    poly(ctx, [[40 * u, -40 * u], [30 * u, -58 * u], [50 * u, -46 * u]]);
    ctx.fillStyle = accent;
    ellipse(ctx, 52 * u, -30 * u, 4 * u, 4 * u);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3 * u;
    ctx.beginPath(); ctx.moveTo(64 * u, -24 * u); ctx.lineTo(78 * u, -20 * u); ctx.stroke();
  } else if (kind === 'owl') {
    ellipse(ctx, 0, 8 * u, 30 * u, 38 * u);
    poly(ctx, [[-28 * u, -22 * u], [-34 * u, -46 * u], [-12 * u, -32 * u]]);
    poly(ctx, [[28 * u, -22 * u], [34 * u, -46 * u], [12 * u, -32 * u]]);
    ellipse(ctx, -34 * u, 14 * u, 12 * u, 26 * u, 0.35);
    ellipse(ctx, 34 * u, 14 * u, 12 * u, 26 * u, -0.35);
    ctx.fillStyle = accent;
    ellipse(ctx, -13 * u, -12 * u, 10 * u, 10 * u);
    ellipse(ctx, 13 * u, -12 * u, 10 * u, 10 * u);
    ctx.fillStyle = color;
    ellipse(ctx, -13 * u, -12 * u, 4.6 * u, 4.6 * u);
    ellipse(ctx, 13 * u, -12 * u, 4.6 * u, 4.6 * u);
    poly(ctx, [[-6 * u, 0], [6 * u, 0], [0, 10 * u]]);
  } else if (kind === 'cat') {
    ellipse(ctx, -6 * u, 20 * u, 32 * u, 20 * u);
    ellipse(ctx, 28 * u, -6 * u, 20 * u, 18 * u);
    poly(ctx, [[14 * u, -18 * u], [12 * u, -40 * u], [28 * u, -24 * u]]);
    poly(ctx, [[34 * u, -22 * u], [44 * u, -40 * u], [46 * u, -16 * u]]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 9 * u;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34 * u, 22 * u); ctx.quadraticCurveTo(-58 * u, 6 * u, -50 * u, -26 * u); ctx.stroke();
    ctx.fillStyle = accent;
    ellipse(ctx, 22 * u, -8 * u, 3.4 * u, 4.4 * u);
    ellipse(ctx, 38 * u, -8 * u, 3.4 * u, 4.4 * u);
  } else if (kind === 'frog') {
    ellipse(ctx, 0, 16 * u, 38 * u, 24 * u);
    ellipse(ctx, -20 * u, -12 * u, 13 * u, 13 * u);
    ellipse(ctx, 20 * u, -12 * u, 13 * u, 13 * u);
    ellipse(ctx, -40 * u, 32 * u, 18 * u, 10 * u, 0.4);
    ellipse(ctx, 40 * u, 32 * u, 18 * u, 10 * u, -0.4);
    ctx.fillStyle = accent;
    ellipse(ctx, -20 * u, -14 * u, 6 * u, 6 * u);
    ellipse(ctx, 20 * u, -14 * u, 6 * u, 6 * u);
    ctx.fillStyle = color;
    ellipse(ctx, -20 * u, -14 * u, 2.8 * u, 2.8 * u);
    ellipse(ctx, 20 * u, -14 * u, 2.8 * u, 2.8 * u);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.4 * u;
    ctx.beginPath(); ctx.arc(0, 8 * u, 20 * u, 0.25, Math.PI - 0.25); ctx.stroke();
  } else if (kind === 'bear') {
    ellipse(ctx, -4 * u, 14 * u, 40 * u, 30 * u);
    ellipse(ctx, 34 * u, -14 * u, 22 * u, 20 * u);
    ellipse(ctx, 20 * u, -32 * u, 9 * u, 9 * u);
    ellipse(ctx, 46 * u, -32 * u, 9 * u, 9 * u);
    ctx.fillRect(-36 * u, 34 * u, 13 * u, 20 * u);
    ctx.fillRect(14 * u, 34 * u, 13 * u, 20 * u);
    ctx.fillStyle = accent;
    ellipse(ctx, 46 * u, -8 * u, 9 * u, 7 * u);
    ctx.fillStyle = color;
    ellipse(ctx, 30 * u, -18 * u, 3.4 * u, 3.4 * u);
    ellipse(ctx, 50 * u, -11 * u, 3.6 * u, 3 * u);
  } else if (kind === 'lantern') {
    ctx.fillStyle = accent;
    ellipse(ctx, 0, 2 * u, 32 * u, 40 * u);
    ctx.fillStyle = '#fff6da';
    ellipse(ctx, 0, 2 * u, 17 * u, 27 * u);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.2 * u;
    for (const rx of [12, 22, 32]) {
      ctx.beginPath();
      ctx.ellipse(0, 2 * u, rx * u, 40 * u, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = color;
    ctx.fillRect(-17 * u, -48 * u, 34 * u, 10 * u);
    ctx.fillRect(-17 * u, 40 * u, 34 * u, 10 * u);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.moveTo(0, -48 * u); ctx.lineTo(0, -62 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 50 * u); ctx.lineTo(0, 64 * u); ctx.stroke();
    ctx.fillStyle = color;
    poly(ctx, [[-7 * u, 62 * u], [7 * u, 62 * u], [0, 80 * u]]);
  } else if (kind === 'drum') {
    ellipse(ctx, 0, -16 * u, 40 * u, 15 * u);
    ctx.fillRect(-40 * u, -16 * u, 80 * u, 44 * u);
    ellipse(ctx, 0, 28 * u, 40 * u, 15 * u);
    ctx.fillStyle = accent;
    ellipse(ctx, 0, -16 * u, 30 * u, 10 * u);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.moveTo(-40 * u, -8 * u); ctx.lineTo(40 * u, 20 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40 * u, -8 * u); ctx.lineTo(-40 * u, 20 * u); ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 6 * u;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-46 * u, -48 * u); ctx.lineTo(-14 * u, -22 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(46 * u, -48 * u); ctx.lineTo(14 * u, -22 * u); ctx.stroke();
  } else if (kind === 'wave') {
    ctx.beginPath();
    ctx.moveTo(-56 * u, 38 * u);
    ctx.bezierCurveTo(-52 * u, -30 * u, 10 * u, -52 * u, 44 * u, -34 * u);
    ctx.bezierCurveTo(20 * u, -20 * u, 26 * u, 2 * u, 52 * u, 6 * u);
    ctx.bezierCurveTo(24 * u, 22 * u, -30 * u, 44 * u, -56 * u, 38 * u);
    ctx.fill();
    ctx.fillStyle = accent;
    ellipse(ctx, 38 * u, -34 * u, 9 * u, 7 * u);
    ellipse(ctx, 14 * u, -42 * u, 7 * u, 6 * u);
    ellipse(ctx, -14 * u, -34 * u, 6 * u, 5 * u);
  } else {
    ellipse(ctx, 0, 0, 34 * u, 26 * u);
  }
  ctx.restore();
}

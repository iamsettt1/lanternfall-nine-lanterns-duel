// Card faces and backs: cost orb, suit shape, art window, ability, power/health shields.
import { ABILITIES, SUITS } from './config.js';
import { paintCardArtWindow } from './card-art-painters.js';
import { roundedRectPath } from './table-painters.js';

export function drawShieldBadge(ctx, x, y, r, value, fill, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.92, y - r * 0.55);
  ctx.lineTo(x + r * 0.92, y + r * 0.25);
  ctx.quadraticCurveTo(x + r * 0.9, y + r * 0.85, x, y + r * 1.15);
  ctx.quadraticCurveTo(x - r * 0.9, y + r * 0.85, x - r * 0.92, y + r * 0.25);
  ctx.lineTo(x - r * 0.92, y - r * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#fff6da';
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${r * 1.25}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(value), x, y + r * 0.06);
  if (label) {
    ctx.font = `900 ${r * 0.42}px Verdana, sans-serif`;
    ctx.fillText(label, x, y - r * 0.72);
  }
}
export function drawCostOrb(ctx, x, y, r, cost, affordable) {
  ctx.save();
  ctx.shadowColor = affordable ? '#ffd977' : 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = affordable ? 14 : 5;
  const grad = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 2, x, y, r);
  grad.addColorStop(0, '#fff6c9');
  grad.addColorStop(0.55, '#ffb03a');
  grad.addColorStop(1, '#e0641e');
  ctx.fillStyle = affordable ? grad : '#8b8199';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#fff6da';
  ctx.lineWidth = Math.max(2, r * 0.13);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#4a1e05';
  ctx.font = `900 ${r * 1.3}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(cost), x, y + r * 0.05);
}
// card: catalogue card; creature overrides power/health when on the table.
export function drawCardFace(ctx, card, x, y, w, h, opts) {
  const o = opts || {};
  const suit = SUITS[card.suit];
  const power = o.creature ? o.creature.power : card.power;
  const health = o.creature ? o.creature.health : card.health;
  const damaged = o.creature && o.creature.health < o.creature.maxHealth;
  ctx.save();
  if (o.rotation) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(o.rotation);
    ctx.translate(-w / 2, -h / 2);
    x = 0;
    y = 0;
  }
  ctx.shadowColor = o.selected ? '#ffd977' : 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = o.selected ? 26 : 12;
  ctx.shadowOffsetY = o.selected ? 4 : 7;
  const frameGrad = ctx.createLinearGradient(x, y, x, y + h);
  frameGrad.addColorStop(0, suit.color);
  frameGrad.addColorStop(1, suit.deep);
  ctx.fillStyle = frameGrad;
  roundedRectPath(ctx, x, y, w, h, w * 0.09);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (o.selected || o.surgeGlow) {
    ctx.strokeStyle = o.surgeGlow && !o.selected ? '#ffe066' : '#ffd977';
    ctx.lineWidth = 4;
    roundedRectPath(ctx, x + 2, y + 2, w - 4, h - 4, w * 0.09);
    ctx.stroke();
  }
  const pad = w * 0.055;
  ctx.fillStyle = '#fff8e6';
  roundedRectPath(ctx, x + pad, y + pad, w - pad * 2, h - pad * 2, w * 0.07);
  ctx.fill();
  // art window
  const artX = x + pad * 1.5;
  const artY = y + h * 0.155;
  const artW = w - pad * 3;
  const artH = h * 0.47;
  ctx.save();
  roundedRectPath(ctx, artX, artY, artW, artH, w * 0.05);
  ctx.clip();
  paintCardArtWindow(ctx, card, artX, artY, artW, artH);
  ctx.restore();
  ctx.strokeStyle = suit.deep;
  ctx.lineWidth = Math.max(2, w * 0.016);
  roundedRectPath(ctx, artX, artY, artW, artH, w * 0.05);
  ctx.stroke();
  // name banner
  ctx.fillStyle = suit.ink;
  ctx.font = `900 ${Math.max(10, w * 0.098)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitText(ctx, card.name, w * 0.6);
  ctx.fillText(card.name, x + w * 0.53, y + h * 0.085);
  // suit glyph chip top-right
  ctx.fillStyle = suit.color;
  ctx.beginPath();
  ctx.arc(x + w - pad * 2.1, y + h * 0.085, w * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${w * 0.11}px Georgia, serif`;
  ctx.fillText(suit.glyph, x + w - pad * 2.1, y + h * 0.09);
  // ability pill + text
  const ability = ABILITIES[card.ability] || ABILITIES.none;
  if (ability.name) {
    const pillW = Math.min(w * 0.72, ability.name.length * w * 0.085 + w * 0.16);
    ctx.fillStyle = suit.deep;
    roundedRectPath(ctx, x + w / 2 - pillW / 2, y + h * 0.645, pillW, h * 0.085, h * 0.04);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `900 ${Math.max(10, w * 0.095)}px Verdana, sans-serif`;
    ctx.fillText(`${suit.glyph} ${ability.name}`, x + w / 2, y + h * 0.69);
  }
  if (o.showText !== false && w >= 118) {
    ctx.fillStyle = '#4a3a5e';
    ctx.font = `${Math.max(10, w * 0.072)}px Verdana, sans-serif`;
    wrapText(ctx, ability.text, x + w / 2, y + h * 0.775, w - pad * 4, h * 0.062, 2);
  }
  // cost orb overlapping top-left corner
  drawCostOrb(ctx, x + w * 0.1, y + h * 0.055, w * 0.115, card.cost, o.affordable !== false);
  if (card.rite) {
    ctx.fillStyle = suit.deep;
    roundedRectPath(ctx, x + w * 0.18, y + h * 0.855, w * 0.64, h * 0.1, h * 0.05);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `900 ${Math.max(11, w * 0.1)}px Verdana, sans-serif`;
    ctx.fillText(`${suit.glyph} RITE SPELL`, x + w / 2, y + h * 0.91);
  } else {
    drawShieldBadge(ctx, x + w * 0.17, y + h * 0.905, w * 0.125, power, '#e63b2e', '⚔');
    drawShieldBadge(ctx, x + w * 0.83, y + h * 0.905, w * 0.125, health, damaged ? '#e0641e' : '#1d9e4b', '♥');
  }
  if (o.creature && o.creature.wardUp) {
    ctx.strokeStyle = 'rgba(140,220,255,0.95)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 6]);
    roundedRectPath(ctx, x + 4, y + 4, w - 8, h - 8, w * 0.09);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (o.flash > 0) {
    ctx.fillStyle = `rgba(255,70,50,${0.45 * o.flash})`;
    roundedRectPath(ctx, x, y, w, h, w * 0.09);
    ctx.fill();
  }
  if (o.dim) {
    ctx.fillStyle = 'rgba(16,10,38,0.45)';
    roundedRectPath(ctx, x, y, w, h, w * 0.09);
    ctx.fill();
  }
  ctx.restore();
}
export function fitText(ctx, text, maxWidth) {
  let size = parseFloat(ctx.font.match(/([\d.]+)px/)[1]);
  while (ctx.measureText(text).width > maxWidth && size > 9) {
    size -= 0.5;
    ctx.font = ctx.font.replace(/[\d.]+px/, `${size}px`);
  }
}
export function wrapText(ctx, text, cx, startY, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => ctx.fillText(l, cx, startY + i * lineHeight));
}
export function drawCardBack(ctx, x, y, w, h, suitKey, rotation) {
  const suit = SUITS[suitKey || 'star'];
  ctx.save();
  if (rotation) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(rotation);
    ctx.translate(-w / 2, -h / 2);
    x = 0;
    y = 0;
  }
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#2b1a5e');
  grad.addColorStop(0.5, suit.deep);
  grad.addColorStop(1, '#170f3d');
  ctx.fillStyle = grad;
  roundedRectPath(ctx, x, y, w, h, w * 0.09);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#ffd977';
  ctx.lineWidth = Math.max(2, w * 0.03);
  roundedRectPath(ctx, x + w * 0.06, y + h * 0.045, w * 0.88, h * 0.91, w * 0.07);
  ctx.stroke();
  // nine lantern dots in a ring
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 - Math.PI / 2;
    const dx = x + w / 2 + Math.cos(angle) * w * 0.3;
    const dy = y + h / 2 + Math.sin(angle) * h * 0.3;
    ctx.fillStyle = i % 2 ? '#ffb03a' : suit.color;
    ctx.beginPath();
    ctx.ellipse(dx, dy, w * 0.055, h * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.font = `900 ${w * 0.34}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(suit.glyph, x + w / 2, y + h / 2);
  ctx.font = `900 ${Math.max(8, w * 0.09)}px Verdana, sans-serif`;
  ctx.fillStyle = 'rgba(255,233,168,0.85)';
  ctx.fillText('LANTERNFALL', x + w / 2, y + h * 0.9);
  ctx.restore();
}

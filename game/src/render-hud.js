// HUD pieces: lantern counters, light orbs, buttons, banners, suit legend chips.
import { SUITS, SUIT_KEYS } from './config.js';
import { paintGlowingLantern, roundedRectPath } from './table-painters.js';

export function drawPanel(ctx, x, y, w, h, fill, stroke) {
  ctx.save();
  ctx.fillStyle = fill || 'rgba(18,11,44,0.82)';
  roundedRectPath(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = stroke || 'rgba(255,217,119,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}
// Huge lantern life total: glowing lantern + ♥ number, readable at thumbnail size.
export function drawLanternCounter(ctx, x, y, value, label, color, big) {
  const r = big ? 30 : 22;
  paintGlowingLantern(ctx, x + r, y + r + 4, r * 0.78, color);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${big ? 58 : 42}px Georgia, serif`;
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(10,6,24,0.9)';
  const text = `♥ ${value}`;
  ctx.strokeText(text, x + r * 2 + 8, y + r + 4);
  ctx.fillStyle = value <= 5 ? '#ff5a4d' : '#ffffff';
  ctx.fillText(text, x + r * 2 + 8, y + r + 4);
  if (label) {
    ctx.font = '900 15px Verdana, sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, x + r * 2 + 10, y + r * 2 + 16);
  }
  ctx.restore();
}
export function drawLightOrbs(ctx, x, y, light, maxLight) {
  ctx.save();
  ctx.font = '900 15px Verdana, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('LIGHT', x, y - 18);
  for (let i = 0; i < 6; i++) {
    const ox = x + 15 + i * 31;
    const lit = i < light;
    const available = i < maxLight;
    if (lit) paintGlowingLantern(ctx, ox, y + 8, 13, '#ffb03a');
    else {
      ctx.fillStyle = available ? 'rgba(255,176,58,0.28)' : 'rgba(255,255,255,0.13)';
      ctx.beginPath();
      ctx.ellipse(ox, y + 8, 11, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,233,168,0.5)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }
  ctx.font = '900 24px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${light}/${maxLight}`, x + 202, y + 8);
  ctx.restore();
}
export function drawButton(ctx, button, hovered) {
  const { x, y, w, h, label, color, disabled } = button;
  ctx.save();
  ctx.shadowColor = disabled ? 'rgba(0,0,0,0.5)' : (color || '#ffb03a');
  ctx.shadowBlur = hovered && !disabled ? 22 : 10;
  ctx.shadowOffsetY = 4;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (disabled) {
    grad.addColorStop(0, '#5c5470');
    grad.addColorStop(1, '#3a3350');
  } else {
    grad.addColorStop(0, color || '#ffb03a');
    grad.addColorStop(1, shadeColor(color || '#ffb03a', -45));
  }
  ctx.fillStyle = grad;
  roundedRectPath(ctx, x, y, w, h, h * 0.32);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#fff6da';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = disabled ? '#cfc8e0' : '#ffffff';
  ctx.font = `900 ${Math.min(26, h * 0.44)}px Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(20,10,40,0.55)';
  ctx.strokeText(label, x + w / 2, y + h / 2 + 1);
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}
export function shadeColor(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amount));
  return `rgb(${r},${g},${b})`;
}
export function drawSuitLegend(ctx, x, y, chipW) {
  ctx.save();
  SUIT_KEYS.forEach((key, i) => {
    const suit = SUITS[key];
    const cx = x + i * (chipW + 8);
    ctx.fillStyle = suit.deep;
    roundedRectPath(ctx, cx, y, chipW, 34, 17);
    ctx.fill();
    ctx.strokeStyle = suit.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = suit.color;
    ctx.beginPath();
    ctx.arc(cx + (chipW >= 90 ? 19 : chipW / 2), y + 17, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(suit.glyph, cx + (chipW >= 90 ? 19 : chipW / 2), y + 18);
    if (chipW >= 90) {
      ctx.textAlign = 'left';
      ctx.font = '900 15px Verdana, sans-serif';
      ctx.fillText(suit.name.toUpperCase(), cx + 38, y + 18);
    }
  });
  ctx.restore();
}
export function drawIntentBanner(ctx, x, y, w, text, pulse) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, 'rgba(143,29,44,0.92)');
  grad.addColorStop(0.5, 'rgba(64,16,66,0.94)');
  grad.addColorStop(1, 'rgba(143,29,44,0.92)');
  ctx.fillStyle = grad;
  roundedRectPath(ctx, x, y, w, 40, 20);
  ctx.fill();
  ctx.strokeStyle = `rgba(255,217,119,${0.55 + 0.4 * pulse})`;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 21);
  ctx.restore();
}
export function drawTurnBanner(ctx, text, subtext, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(12,7,34,0.72)';
  ctx.fillRect(0, 330, 1280, 140);
  ctx.strokeStyle = '#ffd977';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(1280, 330); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(1280, 470); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '900 64px Georgia, serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(10,6,24,0.9)';
  ctx.strokeText(text, 640, 392);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(text, 640, 392);
  if (subtext) {
    ctx.font = '700 24px Verdana, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(subtext, 640, 440);
  }
  ctx.restore();
}
export function drawDeckPile(ctx, x, y, count, suitKey, label) {
  ctx.save();
  for (let i = 2; i >= 0; i--) {
    ctx.fillStyle = i === 0 ? '#2b1a5e' : 'rgba(20,12,48,0.9)';
    roundedRectPath(ctx, x + i * 4, y - i * 4, 56, 76, 8);
    ctx.fill();
    ctx.strokeStyle = SUITS[suitKey].color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.fillStyle = SUITS[suitKey].color;
  ctx.font = '900 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(SUITS[suitKey].glyph, x + 28, y + 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 20px Verdana, sans-serif';
  ctx.fillText(String(count), x + 28, y + 94);
  ctx.font = '700 12px Verdana, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, x + 28, y + 112);
  ctx.restore();
}

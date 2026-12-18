// Particles (embers, fireflies, confetti), floating numbers, and screen shake.
export const particles = [];
export const floatingTexts = [];
let shakeAmount = 0;

export function spawnEmberBurst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 170;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.55 + Math.random() * 0.7,
      age: 0,
      size: 2 + Math.random() * 4,
      color,
      gravity: -40,
      shape: 'circle',
    });
  }
}
export function spawnConfettiRain(width) {
  const colors = ['#ffb03a', '#ff4d3d', '#17c3c8', '#35d461', '#a06bff', '#ffe9a8'];
  for (let i = 0; i < 150; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * 560 - 180,
      vx: (Math.random() - 0.5) * 60,
      vy: 90 + Math.random() * 150,
      life: 2.6 + Math.random() * 1.6,
      age: 0,
      size: 4 + Math.random() * 6,
      color: colors[i % colors.length],
      gravity: 30,
      shape: 'rect',
      spin: Math.random() * 9,
    });
  }
}
export function spawnFireflies(width, height, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.5) * 12,
      life: 999,
      age: Math.random() * 6,
      size: 1.6 + Math.random() * 2.2,
      color: '#ffe9a8',
      gravity: 0,
      shape: 'firefly',
    });
  }
}
export function addFloatingText(x, y, text, color, size) {
  floatingTexts.push({ x, y, text, color, size: size || 30, age: 0, life: 1.05 });
}
export function kickScreenShake(amount) {
  shakeAmount = Math.min(16, shakeAmount + amount);
}
export function currentShakeOffset(timeMs) {
  if (shakeAmount <= 0.1) return { x: 0, y: 0 };
  return {
    x: Math.sin(timeMs * 0.09) * shakeAmount,
    y: Math.cos(timeMs * 0.11) * shakeAmount * 0.7,
  };
}
export function updateParticles(dt) {
  shakeAmount = Math.max(0, shakeAmount - dt * 42);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age > p.life) {
      if (p.shape === 'firefly') { p.age = 0; continue; }
      particles.splice(i, 1);
      continue;
    }
    p.vy += (p.gravity || 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.shape === 'firefly') {
      p.x += Math.sin(p.age * 1.7 + p.y * 0.02) * 22 * dt;
      if (p.x < -10) p.x = 1290;
      if (p.x > 1290) p.x = -10;
      if (p.y < -10) p.y = 810;
      if (p.y > 810) p.y = -10;
    }
  }
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const f = floatingTexts[i];
    f.age += dt;
    f.y -= 52 * dt;
    if (f.age > f.life) floatingTexts.splice(i, 1);
  }
}
export function drawParticles(ctx) {
  for (const p of particles) {
    const fade = p.shape === 'firefly'
      ? 0.35 + 0.4 * Math.abs(Math.sin(p.age * 2.1))
      : Math.max(0, 1 - p.age / p.life);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = p.color;
    if (p.shape === 'rect') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.age * (p.spin || 4));
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.shape === 'firefly' ? 9 : 7;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
export function drawFloatingTexts(ctx) {
  for (const f of floatingTexts) {
    const alpha = Math.max(0, 1 - f.age / f.life);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${f.size}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(10,6,24,0.9)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }
}

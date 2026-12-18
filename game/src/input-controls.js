// Mouse hit-testing and keyboard mapping: 1-5 select, Q/W/E lanes, Space ends turn.
export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}
export function findClickedButton(buttons, px, py) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const button = buttons[i];
    if (!button.disabled && pointInRect(px, py, button)) return button;
  }
  return null;
}
export function findClickedRect(rects, px, py) {
  for (let i = rects.length - 1; i >= 0; i--) {
    if (pointInRect(px, py, rects[i])) return rects[i];
  }
  return null;
}
export function keyboardActionFor(event) {
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= '7') return { type: 'select-card', index: Number(key) - 1 };
  if (key === 'q') return { type: 'play-lane', lane: 0 };
  if (key === 'w') return { type: 'play-lane', lane: 1 };
  if (key === 'e') return { type: 'play-lane', lane: 2 };
  if (key === ' ' || key === 'enter') return { type: 'end-turn' };
  if (key === 'h') return { type: 'help' };
  if (key === 'm') return { type: 'mute' };
  if (key === 'r') return { type: 'restart' };
  if (key === 'escape') return { type: 'back' };
  return null;
}
export function canvasPointFromEvent(canvas, event, viewW, viewH) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * viewW,
    y: ((event.clientY - rect.top) / rect.height) * viewH,
  };
}
export const CONTROLS_HELP = [
  'Click a card, then click a lane to play it (Q / W / E work too).',
  'Keys 1–7 select a hand card · Space ends your turn.',
  'H help · M mute · R restart · Esc back to title.',
  'Read the INTENT banner: it telegraphs the rival plan — counter it!',
  'GUARD must be struck first · PIERCE spills to lanterns · SPLASH chips a lane.',
  'BLOOM heals · SPARK draws · SURGE combos same-suit · WARD blocks one hit.',
  'ECHO returns to hand on death · SNARE stops the strongest rival striking.',
  'Lanes: Dawn Steps first card +1 ⚔ · Mirror Pool Tide heals · Bell Tower Star draws.',
];

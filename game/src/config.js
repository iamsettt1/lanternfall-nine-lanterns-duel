// LANTERNFALL shared constants: canvas, suits (colour AND shape), lanes, abilities.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const START_LANTERNS = 20;
export const HAND_LIMIT = 7;
export const LANE_LIMIT = 3;
export const MAX_LIGHT = 6;
export const ROUND_CAP = 14;

export const SUITS = {
  ember: { key: 'ember', name: 'Ember', glyph: '▲', color: '#ff4d3d', deep: '#8f1d2c', soft: '#ffb199', ink: '#3d0a12' },
  tide: { key: 'tide', name: 'Tide', glyph: '●', color: '#17c3c8', deep: '#0b5e73', soft: '#a5f0ee', ink: '#06323d' },
  grove: { key: 'grove', name: 'Grove', glyph: '◆', color: '#35d461', deep: '#14663a', soft: '#b6f2c0', ink: '#0a3319' },
  star: { key: 'star', name: 'Star', glyph: '✦', color: '#a06bff', deep: '#4b2a8f', soft: '#ddc9ff', ink: '#24104d' },
};
export const SUIT_KEYS = ['ember', 'tide', 'grove', 'star'];

export const LANES = [
  { key: 'dawn', name: 'DAWN STEPS', icon: '☀', rule: 'First card here +1 ⚔', tint: '#ff9a3d' },
  { key: 'pool', name: 'MIRROR POOL', icon: '≈', rule: 'Tide ● cards heal 2 ♥', tint: '#22d3d8' },
  { key: 'bell', name: 'BELL TOWER', icon: '♪', rule: 'Star ✦ cards draw 1', tint: '#b78bff' },
];

export const ABILITIES = {
  guard: { name: 'GUARD', text: 'Rivals must strike this first.' },
  pierce: { name: 'PIERCE', text: 'Excess damage hits lanterns.' },
  splash: { name: 'SPLASH', text: 'On play: 1 damage to rival lane.' },
  bloom: { name: 'BLOOM', text: 'On play: heal your lanterns 3.' },
  spark: { name: 'SPARK', text: 'On play: draw a card.' },
  surge: { name: 'SURGE', text: 'Combo: +2/+2 after same suit.' },
  ward: { name: 'WARD', text: 'Blocks the first damage.' },
  echo: { name: 'ECHO', text: 'On death: returns to your hand.' },
  snare: { name: 'SNARE', text: 'On play: strongest rival there cannot strike next turn.' },
  bolt: { name: 'RITE', text: 'Rite: 4 damage to strongest rival.' },
  mend: { name: 'RITE', text: 'Rite: heal 5 lanterns, draw 1.' },
  rally: { name: 'RITE', text: 'Rite: your lane gains +2/+2.' },
  snarerite: { name: 'RITE', text: 'Rite: strongest rival there cannot strike next turn.' },
  kindle: { name: 'RITE', text: 'Rite: gain +2 light this turn.' },
  tidecall: { name: 'RITE', text: 'Rite: draw 2 cards, heal 2 lanterns.' },
  veil: { name: 'RITE', text: 'Rite: all your creatures gain WARD.' },
  shatter: { name: 'RITE', text: 'Rite: 2 damage to every rival in that lane.' },
  none: { name: '', text: 'A steady lantern-keeper.' },
};

export const MODES = [
  { key: 'campaign', name: 'CAMPAIGN', icon: '♛', blurb: 'Climb 12 rivals', color: '#ffb03a' },
  { key: 'quick', name: 'QUICK DUEL', icon: '⚔', blurb: 'One rival, now', color: '#ff4d3d' },
  { key: 'draft', name: 'DRAFT', icon: '✎', blurb: 'Pick 1 of 3 ×8', color: '#17c3c8' },
  { key: 'puzzle', name: 'PUZZLE', icon: '♞', blurb: '6 lethal boards', color: '#a06bff' },
  { key: 'siege', name: 'ENDLESS SIEGE', icon: '♜', blurb: 'Waves + score', color: '#35d461' },
  { key: 'mirror', name: 'MIRROR MATCH', icon: '◐', blurb: 'Fight your own deck', color: '#ff7ad9' },
];

export function clampNumber(value, low, high) {
  return Math.max(low, Math.min(high, value));
}
export function lerpNumber(a, b, t) {
  return a + (b - a) * t;
}
export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}
export function easeOutBack(t) {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}

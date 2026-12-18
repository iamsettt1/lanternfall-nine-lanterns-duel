// Ember ▲ cards: crimson triangles, aggression, Pierce and Splash.
export const EMBER_CARDS = [
  { id: 'ember-fox', name: 'Cinder Fox', suit: 'ember', cost: 1, power: 2, health: 1, ability: 'pierce', art: 'fox' },
  { id: 'ember-moth', name: 'Ash Moth', suit: 'ember', cost: 1, power: 1, health: 2, ability: 'splash', art: 'moth' },
  { id: 'ember-cat', name: 'Coal Cat', suit: 'ember', cost: 2, power: 3, health: 2, ability: 'none', art: 'cat' },
  { id: 'ember-crane', name: 'Flame Crane', suit: 'ember', cost: 2, power: 2, health: 3, ability: 'surge', art: 'crane' },
  { id: 'ember-bolt', name: 'Lantern Burst', suit: 'ember', cost: 2, power: 0, health: 0, ability: 'bolt', art: 'lantern', rite: true },
  { id: 'ember-stag', name: 'Ember Stag', suit: 'ember', cost: 3, power: 4, health: 3, ability: 'pierce', art: 'stag' },
  { id: 'ember-owl', name: 'Kiln Owl', suit: 'ember', cost: 3, power: 3, health: 4, ability: 'splash', art: 'owl' },
  { id: 'ember-serpent', name: 'Magma Serpent', suit: 'ember', cost: 4, power: 5, health: 4, ability: 'pierce', art: 'serpent' },
  { id: 'ember-turtle', name: 'Forge Turtle', suit: 'ember', cost: 4, power: 3, health: 7, ability: 'guard', art: 'turtle' },
  { id: 'ember-koi', name: 'Blaze Koi', suit: 'ember', cost: 5, power: 6, health: 5, ability: 'surge', art: 'koi' },
  { id: 'ember-rally', name: 'War Drums', suit: 'ember', cost: 3, power: 0, health: 0, ability: 'rally', art: 'drum', rite: true },
  { id: 'ember-dragon', name: 'Nine-Lantern Wyrm', suit: 'ember', cost: 6, power: 8, health: 7, ability: 'splash', art: 'serpent' },
  { id: 'ember-hound', name: 'Ember Hound', suit: 'ember', cost: 2, power: 3, health: 2, ability: 'echo', art: 'fox' },
  { id: 'ember-ashcrane', name: 'Ashen Crane', suit: 'ember', cost: 3, power: 3, health: 3, ability: 'echo', art: 'crane' },
  { id: 'ember-sootowl', name: 'Soot Owl', suit: 'ember', cost: 4, power: 4, health: 4, ability: 'snare', art: 'owl' },
  { id: 'ember-magmabear', name: 'Magma Bear', suit: 'ember', cost: 5, power: 7, health: 6, ability: 'pierce', art: 'bear' },
  { id: 'ember-snare', name: 'Cinder Snare', suit: 'ember', cost: 2, power: 0, health: 0, ability: 'snarerite', art: 'wave', rite: true },
  { id: 'ember-kindle', name: 'Kindle the Wick', suit: 'ember', cost: 1, power: 0, health: 0, ability: 'kindle', art: 'lantern', rite: true },
];
export function emberCardById(id) {
  return EMBER_CARDS.find((card) => card.id === id) || null;
}

// Star ✦ cards: violet four-point stars, Spark draw and Surge combos.
export const STAR_CARDS = [
  { id: 'star-moth', name: 'Comet Moth', suit: 'star', cost: 1, power: 2, health: 1, ability: 'spark', art: 'moth' },
  { id: 'star-cat', name: 'Astral Cat', suit: 'star', cost: 1, power: 1, health: 2, ability: 'surge', art: 'cat' },
  { id: 'star-owl', name: 'Oracle Owl', suit: 'star', cost: 2, power: 2, health: 3, ability: 'spark', art: 'owl' },
  { id: 'star-fox', name: 'Nebula Fox', suit: 'star', cost: 2, power: 3, health: 2, ability: 'ward', art: 'fox' },
  { id: 'star-bolt', name: 'Falling Star', suit: 'star', cost: 3, power: 0, health: 0, ability: 'bolt', art: 'lantern', rite: true },
  { id: 'star-crane', name: 'Void Crane', suit: 'star', cost: 3, power: 4, health: 3, ability: 'surge', art: 'crane' },
  { id: 'star-frog', name: 'Moon Frog', suit: 'star', cost: 3, power: 3, health: 4, ability: 'ward', art: 'frog' },
  { id: 'star-serpent', name: 'Eclipse Serpent', suit: 'star', cost: 4, power: 5, health: 4, ability: 'pierce', art: 'serpent' },
  { id: 'star-stag', name: 'Aurora Stag', suit: 'star', cost: 4, power: 4, health: 6, ability: 'spark', art: 'stag' },
  { id: 'star-koi', name: 'Galaxy Koi', suit: 'star', cost: 5, power: 6, health: 5, ability: 'surge', art: 'koi' },
  { id: 'star-rally', name: 'Constellation', suit: 'star', cost: 4, power: 0, health: 0, ability: 'rally', art: 'drum', rite: true },
  { id: 'star-dragon', name: 'First Lantern', suit: 'star', cost: 6, power: 9, health: 6, ability: 'ward', art: 'serpent' },
  { id: 'star-gravitymoth', name: 'Gravity Moth', suit: 'star', cost: 3, power: 3, health: 3, ability: 'snare', art: 'moth' },
  { id: 'star-echoowl', name: 'Returning Owl', suit: 'star', cost: 2, power: 2, health: 3, ability: 'echo', art: 'owl' },
  { id: 'star-cometcrane', name: 'Comet Crane', suit: 'star', cost: 1, power: 2, health: 1, ability: 'pierce', art: 'crane' },
  { id: 'star-novacat', name: 'Nova Cat', suit: 'star', cost: 4, power: 5, health: 3, ability: 'surge', art: 'cat' },
  { id: 'star-starfall', name: 'Starfall Serpent', suit: 'star', cost: 5, power: 7, health: 5, ability: 'spark', art: 'serpent' },
  { id: 'star-shatter', name: 'Shatter the Dark', suit: 'star', cost: 4, power: 0, health: 0, ability: 'shatter', art: 'lantern', rite: true },
];
export function starCardById(id) {
  return STAR_CARDS.find((card) => card.id === id) || null;
}

// Tide ● cards: teal circles, healing, Ward and steady guards.
export const TIDE_CARDS = [
  { id: 'tide-koi', name: 'Mirror Koi', suit: 'tide', cost: 1, power: 1, health: 3, ability: 'bloom', art: 'koi' },
  { id: 'tide-frog', name: 'Pond Frog', suit: 'tide', cost: 1, power: 2, health: 2, ability: 'none', art: 'frog' },
  { id: 'tide-turtle', name: 'Reed Turtle', suit: 'tide', cost: 2, power: 1, health: 5, ability: 'guard', art: 'turtle' },
  { id: 'tide-crane', name: 'Mist Crane', suit: 'tide', cost: 2, power: 3, health: 3, ability: 'ward', art: 'crane' },
  { id: 'tide-mend', name: 'Moonwell Rite', suit: 'tide', cost: 2, power: 0, health: 0, ability: 'mend', art: 'lantern', rite: true },
  { id: 'tide-serpent', name: 'River Serpent', suit: 'tide', cost: 3, power: 4, health: 4, ability: 'ward', art: 'serpent' },
  { id: 'tide-cat', name: 'Harbour Cat', suit: 'tide', cost: 3, power: 3, health: 4, ability: 'bloom', art: 'cat' },
  { id: 'tide-owl', name: 'Tidepool Owl', suit: 'tide', cost: 4, power: 4, health: 5, ability: 'spark', art: 'owl' },
  { id: 'tide-stag', name: 'Lagoon Stag', suit: 'tide', cost: 4, power: 5, health: 5, ability: 'guard', art: 'stag' },
  { id: 'tide-moth', name: 'Foam Moth', suit: 'tide', cost: 5, power: 5, health: 6, ability: 'bloom', art: 'moth' },
  { id: 'tide-bolt', name: 'Undertow', suit: 'tide', cost: 3, power: 0, health: 0, ability: 'bolt', art: 'wave', rite: true },
  { id: 'tide-leviathan', name: 'Shrine Leviathan', suit: 'tide', cost: 6, power: 7, health: 9, ability: 'guard', art: 'serpent' },
  { id: 'tide-echokoi', name: 'Returning Koi', suit: 'tide', cost: 2, power: 2, health: 3, ability: 'echo', art: 'koi' },
  { id: 'tide-snareeel', name: 'Snare Eel', suit: 'tide', cost: 3, power: 3, health: 4, ability: 'snare', art: 'serpent' },
  { id: 'tide-moonfrog', name: 'Moonlit Frog', suit: 'tide', cost: 1, power: 1, health: 2, ability: 'spark', art: 'frog' },
  { id: 'tide-pearlstag', name: 'Pearl Stag', suit: 'tide', cost: 4, power: 5, health: 4, ability: 'ward', art: 'stag' },
  { id: 'tide-deepturtle', name: 'Deep Turtle', suit: 'tide', cost: 5, power: 4, health: 9, ability: 'guard', art: 'turtle' },
  { id: 'tide-tidecall', name: 'Tidecall', suit: 'tide', cost: 3, power: 0, health: 0, ability: 'tidecall', art: 'wave', rite: true },
];
export function tideCardById(id) {
  return TIDE_CARDS.find((card) => card.id === id) || null;
}

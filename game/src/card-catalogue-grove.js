// Grove ◆ cards: jade diamonds, Bloom healing and huge guards.
export const GROVE_CARDS = [
  { id: 'grove-frog', name: 'Moss Frog', suit: 'grove', cost: 1, power: 1, health: 2, ability: 'bloom', art: 'frog' },
  { id: 'grove-fox', name: 'Fern Fox', suit: 'grove', cost: 1, power: 2, health: 2, ability: 'none', art: 'fox' },
  { id: 'grove-owl', name: 'Bamboo Owl', suit: 'grove', cost: 2, power: 2, health: 4, ability: 'guard', art: 'owl' },
  { id: 'grove-cat', name: 'Garden Cat', suit: 'grove', cost: 2, power: 3, health: 3, ability: 'surge', art: 'cat' },
  { id: 'grove-mend', name: 'Rain Offering', suit: 'grove', cost: 1, power: 0, health: 0, ability: 'mend', art: 'lantern', rite: true },
  { id: 'grove-stag', name: 'Old-Growth Stag', suit: 'grove', cost: 3, power: 3, health: 6, ability: 'guard', art: 'stag' },
  { id: 'grove-moth', name: 'Pollen Moth', suit: 'grove', cost: 3, power: 4, health: 3, ability: 'bloom', art: 'moth' },
  { id: 'grove-turtle', name: 'Stone Turtle', suit: 'grove', cost: 4, power: 2, health: 8, ability: 'guard', art: 'turtle' },
  { id: 'grove-crane', name: 'Willow Crane', suit: 'grove', cost: 4, power: 5, health: 4, ability: 'surge', art: 'crane' },
  { id: 'grove-koi', name: 'Lily Koi', suit: 'grove', cost: 5, power: 6, health: 6, ability: 'bloom', art: 'koi' },
  { id: 'grove-rally', name: 'Root Chorus', suit: 'grove', cost: 2, power: 0, health: 0, ability: 'rally', art: 'drum', rite: true },
  { id: 'grove-bear', name: 'Lantern Bear', suit: 'grove', cost: 6, power: 8, health: 8, ability: 'guard', art: 'bear' },
  { id: 'grove-echomoth', name: 'Returning Moth', suit: 'grove', cost: 2, power: 2, health: 2, ability: 'echo', art: 'moth' },
  { id: 'grove-thorncat', name: 'Thorn Cat', suit: 'grove', cost: 3, power: 4, health: 3, ability: 'pierce', art: 'cat' },
  { id: 'grove-sapfrog', name: 'Sapling Frog', suit: 'grove', cost: 1, power: 1, health: 3, ability: 'guard', art: 'frog' },
  { id: 'grove-elderowl', name: 'Elder Owl', suit: 'grove', cost: 5, power: 5, health: 7, ability: 'bloom', art: 'owl' },
  { id: 'grove-vinesnare', name: 'Vine Snare', suit: 'grove', cost: 2, power: 0, health: 0, ability: 'snarerite', art: 'wave', rite: true },
  { id: 'grove-veil', name: 'Veil of Leaves', suit: 'grove', cost: 3, power: 0, health: 0, ability: 'veil', art: 'lantern', rite: true },
];
export function groveCardById(id) {
  return GROVE_CARDS.find((card) => card.id === id) || null;
}

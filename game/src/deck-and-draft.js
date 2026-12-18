// All 48 cards in one catalogue, deck building, and Draft-mode pick offers.
import { EMBER_CARDS } from './card-catalogue-ember.js';
import { TIDE_CARDS } from './card-catalogue-tide.js';
import { GROVE_CARDS } from './card-catalogue-grove.js';
import { STAR_CARDS } from './card-catalogue-star.js';
import { shuffleWithRandom } from './seeded-random.js';

export const ALL_CARDS = [...EMBER_CARDS, ...TIDE_CARDS, ...GROVE_CARDS, ...STAR_CARDS];
const CARD_BY_ID = new Map(ALL_CARDS.map((card) => [card.id, card]));

export function cardById(id) {
  return CARD_BY_ID.get(id) || null;
}
export function cardsOfSuit(suit) {
  return ALL_CARDS.filter((card) => card.suit === suit);
}
// A 24-card deck: the keeper's home suit twice over, splashed with the other three.
export function buildDeckForSuit(homeSuit, random) {
  const home = cardsOfSuit(homeSuit);
  const others = ALL_CARDS.filter((card) => card.suit !== homeSuit && card.cost <= 4);
  const splash = shuffleWithRandom(others, random).slice(0, 8);
  const ids = [...home.map((c) => c.id), ...home.slice(0, 4).map((c) => c.id), ...splash.map((c) => c.id)];
  return shuffleWithRandom(ids, random);
}
export function buildRivalDeck(rival, random) {
  const home = cardsOfSuit(rival.suit);
  const pool = rival.skill >= 4 ? ALL_CARDS : ALL_CARDS.filter((card) => card.cost <= 5);
  const splash = shuffleWithRandom(pool.filter((c) => c.suit !== rival.suit), random).slice(0, 6 + rival.skill);
  const ids = [...home.map((c) => c.id), ...home.slice(0, 6).map((c) => c.id), ...splash.map((c) => c.id)];
  return shuffleWithRandom(ids, random).slice(0, 24);
}
// Draft: eight rounds of pick-1-of-3, then the picks are tripled into a 24-card deck.
export function draftOffer(random, takenIds) {
  const pool = ALL_CARDS.filter((card) => !takenIds.includes(card.id));
  return shuffleWithRandom(pool, random).slice(0, 3);
}
export function deckFromDraftPicks(picks, random) {
  return shuffleWithRandom([...picks, ...picks, ...picks], random);
}
export function describeDeckCurve(deckIds) {
  const curve = [0, 0, 0, 0, 0, 0];
  for (const id of deckIds) {
    const card = cardById(id);
    if (card) curve[Math.min(5, card.cost - 1)] += 1;
  }
  return curve;
}

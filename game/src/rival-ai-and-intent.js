// Rival AI with a telegraphed INTENT: the banner tells you the plan so you can counter it.
import { LANES, SUITS } from './config.js';
import { cardById } from './deck-and-draft.js';
import { boardPower, playCardFromHand } from './duel-state.js';

// Reads the rival's hand and board, then announces next turn's plan in plain words.
export function computeRivalIntent(state) {
  const handCards = state.rivalHand.map(cardById).filter(Boolean);
  const affordable = handCards.filter((card) => card.cost <= Math.min(6, state.maxLight + 1));
  const lanePressure = [0, 1, 2].map((lane) => {
    const mine = state.rivalLanes[lane].reduce((s, c) => s + c.power, 0);
    const theirs = state.playerLanes[lane].reduce((s, c) => s + c.power, 0);
    return mine - theirs;
  });
  const weakestLane = lanePressure.indexOf(Math.max(...lanePressure));
  const openLane = [0, 1, 2].find((lane) => state.playerLanes[lane].length === 0 && state.rivalLanes[lane].length > 0);
  const hasRite = affordable.some((card) => card.rite && card.ability === 'bolt');
  const bigPlayerCreature = state.playerLanes.flat().some((c) => c.power >= 5);
  const guardInHand = affordable.find((card) => card.ability === 'guard');
  const floodCard = affordable.filter((c) => !c.rite).sort((a, b) => b.power - a.power)[0];

  const snareInHand = affordable.find((card) => card.ability === 'snare' || card.ability === 'snarerite');
  if (snareInHand && bigPlayerCreature) {
    return { kind: 'snare', lane: weakestLane, text: '⛓ INTENT: SNARE your strongest card — it will not strike!' };
  }
  if (hasRite && bigPlayerCreature) {
    return { kind: 'rite', lane: weakestLane, text: '⚡ INTENT: blast your strongest card — spread your power!' };
  }
  if (openLane !== undefined && boardPower(state.rivalLanes) >= 4) {
    return { kind: 'strike', lane: openLane, text: `♥ INTENT: strike your lanterns through ${LANES[openLane].name} — block it!` };
  }
  if (state.rivalLanterns <= 8 && guardInHand) {
    return { kind: 'guard', lane: weakestLane, text: `🛡 INTENT: raise a GUARD in ${LANES[weakestLane].name} — bring Pierce!` };
  }
  if (floodCard) {
    const suit = SUITS[floodCard.suit];
    return {
      kind: 'flood',
      lane: weakestLane,
      suit: floodCard.suit,
      text: `${suit.glyph} INTENT: flood ${LANES[weakestLane].name} with ${suit.name} — answer there!`,
    };
  }
  return { kind: 'wait', lane: weakestLane, text: '☾ INTENT: gather light and watch…' };
}
// The rival plays its turn card by card, following its announced intent when it can.
export function planRivalPlays(state) {
  const plays = [];
  const intent = state.intent || computeRivalIntent(state);
  let guard = 0;
  while (guard++ < 8) {
    const handCards = state.rivalHand.map((id, index) => ({ card: cardById(id), index })).filter((x) => x.card);
    const affordable = handCards.filter((x) => x.card.cost <= state.rivalLight);
    if (affordable.length === 0) break;
    affordable.sort((a, b) => scoreRivalPlay(state, b.card, intent) - scoreRivalPlay(state, a.card, intent));
    const choice = affordable[0];
    const lane = chooseRivalLane(state, choice.card, intent);
    const events = playCardFromHand(state, 'rival', choice.index, lane);
    if (!events) break;
    plays.push({ cardId: choice.card.id, lane, events });
  }
  return plays;
}
export function scoreRivalPlay(state, card, intent) {
  let score = card.power * 2 + card.health;
  if (card.rite && card.ability === 'bolt') {
    score = state.playerLanes.flat().some((c) => c.power >= 4) ? 14 : 2;
  }
  if (card.rite && card.ability === 'mend') score = state.rivalLanterns <= 10 ? 12 : 1;
  if (card.rite && card.ability === 'rally') score = state.rivalLanes.flat().length >= 2 ? 11 : 1;
  if (card.rite && card.ability === 'snarerite') score = state.playerLanes.flat().some((c) => c.power >= 4) ? 13 : 2;
  if (card.rite && card.ability === 'shatter') score = Math.max(...state.playerLanes.map((l) => l.length)) >= 2 ? 13 : 3;
  if (card.rite && card.ability === 'veil') score = state.rivalLanes.flat().length >= 2 ? 10 : 1;
  if (card.rite && card.ability === 'tidecall') score = 9;
  if (card.rite && card.ability === 'kindle') score = state.rivalHand.length >= 3 ? 8 : 1;
  if (card.ability === 'snare' && state.playerLanes.flat().some((c) => c.power >= 4)) score += 5;
  if (card.ability === 'echo') score += 2; // it comes back: cheap to trade
  if (intent.kind === 'snare' && (card.ability === 'snare' || card.ability === 'snarerite')) score += 6;
  if (intent.kind === 'guard' && card.ability === 'guard') score += 6;
  if (intent.kind === 'flood' && card.suit === intent.suit) score += 4;
  if (state.rival.skill >= 4 && card.ability === 'pierce') score += 3;
  return score;
}
export function chooseRivalLane(state, card, intent) {
  const open = [0, 1, 2].filter((lane) => state.rivalLanes[lane].length < 3);
  if (open.length === 0) return 0;
  // Lane-targeted rites and Snare creatures aim where your power is thickest.
  if (card.ability === 'shatter' || card.ability === 'snarerite' || card.ability === 'snare') {
    const byThreat = [0, 1, 2].sort((a, b) =>
      state.playerLanes[b].reduce((s, c) => s + c.power, 0) - state.playerLanes[a].reduce((s, c) => s + c.power, 0));
    const aimed = byThreat.find((lane) => card.rite || open.includes(lane));
    if (aimed !== undefined) return aimed;
  }
  if (card.suit === 'tide' && open.includes(1)) return 1;
  if (card.suit === 'star' && open.includes(2)) return 2;
  if (intent.lane !== undefined && open.includes(intent.lane) && (intent.kind === 'flood' || intent.kind === 'guard')) {
    return intent.lane;
  }
  // Prefer a lane the player left empty (free lantern damage), else the emptiest lane.
  const freeLane = open.find((lane) => state.playerLanes[lane].length === 0);
  if (freeLane !== undefined && state.rival.skill >= 2) return freeLane;
  return open.sort((a, b) => state.rivalLanes[a].length - state.rivalLanes[b].length)[0];
}

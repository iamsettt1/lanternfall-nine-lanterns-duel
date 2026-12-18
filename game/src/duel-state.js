// Duel state and rules: hands, light, playing cards, combat, fatigue, tiebreaks.
import { HAND_LIMIT, LANE_LIMIT, MAX_LIGHT, ROUND_CAP, START_LANTERNS } from './config.js';
import { cardById } from './deck-and-draft.js';
import { bellTowerDraws, countControlledLanes, dawnStepsBonus, mirrorPoolHeal } from './lane-rules.js';

let nextCreatureUid = 1;
export function makeCreature(card, laneIndex, isFirstInLane) {
  const dawnBonus = dawnStepsBonus(laneIndex, isFirstInLane);
  return {
    uid: nextCreatureUid++,
    cardId: card.id,
    name: card.name,
    suit: card.suit,
    cost: card.cost,
    power: card.power + dawnBonus,
    health: card.health,
    maxHealth: card.health,
    ability: card.ability,
    art: card.art,
    wardUp: card.ability === 'ward',
    snared: 0,
    surgeGlow: false,
    bornRound: 0,
    lunge: 0,
    flash: 0,
    shake: 0,
  };
}
export function createDuelState(options) {
  return {
    mode: options.mode,
    rival: options.rival,
    rivalIndex: options.rivalIndex || 0,
    round: 1,
    phase: 'mulligan',
    playerLanterns: options.playerLanterns ?? START_LANTERNS,
    rivalLanterns: options.rivalLanterns ?? options.rival.lanterns ?? START_LANTERNS,
    playerDeck: options.playerDeck.slice(),
    rivalDeck: options.rivalDeck.slice(),
    playerHand: [],
    rivalHand: [],
    playerLanes: [[], [], []],
    rivalLanes: [[], [], []],
    light: 1,
    maxLight: 1,
    rivalLight: 1,
    suitsPlayedThisTurn: [],
    firstInLane: { player: [true, true, true], rival: [true, true, true] },
    fatigue: { player: 0, rival: 0 },
    intent: null,
    log: [],
    score: options.score || 0,
    wave: options.wave || 1,
    puzzleIndex: options.puzzleIndex || 0,
    winner: null,
    winReason: '',
  };
}
export function drawCards(state, side, count, events) {
  const deck = side === 'player' ? state.playerDeck : state.rivalDeck;
  const hand = side === 'player' ? state.playerHand : state.rivalHand;
  for (let i = 0; i < count; i++) {
    if (deck.length === 0) {
      state.fatigue[side] += 1;
      const damage = state.fatigue[side];
      if (side === 'player') state.playerLanterns -= damage;
      else state.rivalLanterns -= damage;
      events.push({ type: 'fatigue', side, damage });
    } else if (hand.length < HAND_LIMIT) {
      hand.push(deck.pop());
      events.push({ type: 'draw', side });
    } else {
      deck.pop();
      events.push({ type: 'burn', side });
    }
  }
}
export function healLanterns(state, side, amount, events) {
  if (side === 'player') state.playerLanterns = Math.min(24, state.playerLanterns + amount);
  else state.rivalLanterns = Math.min(24, state.rivalLanterns + amount);
  events.push({ type: 'heal', side, amount });
}
export function damageCreature(state, side, laneIndex, creature, amount, events) {
  if (creature.wardUp && amount > 0) {
    creature.wardUp = false;
    events.push({ type: 'ward-block', side, laneIndex, uid: creature.uid });
    return 0;
  }
  creature.health -= amount;
  creature.flash = 1;
  events.push({ type: 'damage', side, laneIndex, uid: creature.uid, amount });
  if (creature.health <= 0) {
    const lanes = side === 'player' ? state.playerLanes : state.rivalLanes;
    lanes[laneIndex] = lanes[laneIndex].filter((c) => c.uid !== creature.uid);
    events.push({ type: 'death', side, laneIndex, uid: creature.uid, name: creature.name });
    // ECHO: the fallen creature returns to its keeper's hand (burned if hand is full).
    if (creature.ability === 'echo') {
      const hand = side === 'player' ? state.playerHand : state.rivalHand;
      if (hand.length < HAND_LIMIT) {
        hand.push(creature.cardId);
        events.push({ type: 'echo', side, laneIndex, uid: creature.uid, name: creature.name });
      } else {
        events.push({ type: 'echo-burn', side, laneIndex, uid: creature.uid, name: creature.name });
      }
    }
  }
  return amount;
}
// SNARE: the strongest enemy in the lane (else strongest anywhere) cannot strike next turn.
export function snareStrongestEnemy(state, side, laneIndex, events) {
  const enemyLanes = side === 'player' ? state.rivalLanes : state.playerLanes;
  const inLane = enemyLanes[laneIndex].slice().sort((a, b) => b.power - a.power)[0];
  const target = inLane ? { creature: inLane, lane: laneIndex } : strongestCreature(enemyLanes);
  if (!target) {
    events.push({ type: 'snare-whiff', side, laneIndex });
    return null;
  }
  target.creature.snared = Math.max(target.creature.snared || 0, 1);
  events.push({ type: 'snare', side, laneIndex: target.lane, uid: target.creature.uid, name: target.creature.name });
  return target.creature;
}
export function strongestCreature(lanes) {
  let best = null;
  for (let lane = 0; lane < 3; lane++) {
    for (const creature of lanes[lane]) {
      if (!best || creature.power > best.creature.power) best = { creature, lane };
    }
  }
  return best;
}
// Plays a card from a hand into a lane (or resolves a rite). Returns event list, or null if illegal.
export function playCardFromHand(state, side, handIndex, laneIndex) {
  const hand = side === 'player' ? state.playerHand : state.rivalHand;
  const card = cardById(hand[handIndex]);
  if (!card) return null;
  const light = side === 'player' ? state.light : state.rivalLight;
  if (card.cost > light) return null;
  const lanes = side === 'player' ? state.playerLanes : state.rivalLanes;
  if (!card.rite && lanes[laneIndex].length >= LANE_LIMIT) return null;
  const events = [];
  hand.splice(handIndex, 1);
  if (side === 'player') state.light -= card.cost;
  else state.rivalLight -= card.cost;
  const comboSuit = side === 'player' && state.suitsPlayedThisTurn.includes(card.suit);
  if (side === 'player') state.suitsPlayedThisTurn.push(card.suit);
  events.push({ type: 'play', side, laneIndex, cardId: card.id, name: card.name });

  if (card.rite) {
    resolveRite(state, side, laneIndex, card, events);
    return events;
  }
  const isFirst = state.firstInLane[side][laneIndex];
  state.firstInLane[side][laneIndex] = false;
  const creature = makeCreature(card, laneIndex, isFirst);
  creature.bornRound = state.round;
  if (card.ability === 'surge' && comboSuit) {
    creature.power += 2;
    creature.health += 2;
    creature.maxHealth += 2;
    creature.surgeGlow = true;
    events.push({ type: 'surge', side, laneIndex, uid: creature.uid });
  }
  lanes[laneIndex].push(creature);
  const poolHeal = mirrorPoolHeal(laneIndex, card);
  if (poolHeal > 0) healLanterns(state, side, poolHeal, events);
  if (bellTowerDraws(laneIndex, card)) drawCards(state, side, 1, events);
  if (card.ability === 'bloom') healLanterns(state, side, 3, events);
  if (card.ability === 'spark') drawCards(state, side, 1, events);
  if (card.ability === 'snare') snareStrongestEnemy(state, side, laneIndex, events);
  if (card.ability === 'splash') {
    const enemySide = side === 'player' ? 'rival' : 'player';
    const enemyLanes = side === 'player' ? state.rivalLanes : state.playerLanes;
    for (const target of enemyLanes[laneIndex].slice()) {
      damageCreature(state, enemySide, laneIndex, target, 1, events);
    }
  }
  return events;
}
export function resolveRite(state, side, laneIndex, card, events) {
  const enemySide = side === 'player' ? 'rival' : 'player';
  const enemyLanes = side === 'player' ? state.rivalLanes : state.playerLanes;
  const ownLanes = side === 'player' ? state.playerLanes : state.rivalLanes;
  if (card.ability === 'bolt') {
    const target = strongestCreature(enemyLanes);
    if (target) damageCreature(state, enemySide, target.lane, target.creature, 4, events);
    else if (enemySide === 'rival') state.rivalLanterns -= 4;
    else state.playerLanterns -= 4;
    events.push({ type: 'rite-bolt', side, laneIndex });
  } else if (card.ability === 'mend') {
    healLanterns(state, side, 5, events);
    drawCards(state, side, 1, events);
  } else if (card.ability === 'rally') {
    for (const creature of ownLanes[laneIndex]) {
      creature.power += 2;
      creature.health += 2;
      creature.maxHealth += 2;
      creature.surgeGlow = true;
    }
    events.push({ type: 'rite-rally', side, laneIndex });
  } else if (card.ability === 'snarerite') {
    snareStrongestEnemy(state, side, laneIndex, events);
    events.push({ type: 'rite-snare', side, laneIndex });
  } else if (card.ability === 'kindle') {
    if (side === 'player') state.light += 2;
    else state.rivalLight += 2;
    events.push({ type: 'rite-kindle', side, laneIndex });
  } else if (card.ability === 'tidecall') {
    drawCards(state, side, 2, events);
    healLanterns(state, side, 2, events);
    events.push({ type: 'rite-tidecall', side, laneIndex });
  } else if (card.ability === 'veil') {
    for (const lane of ownLanes) for (const creature of lane) creature.wardUp = true;
    events.push({ type: 'rite-veil', side, laneIndex });
  } else if (card.ability === 'shatter') {
    for (const target of enemyLanes[laneIndex].slice()) {
      damageCreature(state, enemySide, laneIndex, target, 2, events);
    }
    events.push({ type: 'rite-shatter', side, laneIndex });
  }
}
// One side's creatures strike: Guard first, else lane-opposite, else the lanterns.
export function resolveStrikes(state, side) {
  const events = [];
  const ownLanes = side === 'player' ? state.playerLanes : state.rivalLanes;
  const enemyLanes = side === 'player' ? state.rivalLanes : state.playerLanes;
  const enemySide = side === 'player' ? 'rival' : 'player';
  for (let lane = 0; lane < 3; lane++) {
    for (const attacker of ownLanes[lane].slice()) {
      if (attacker.health <= 0) continue;
      // SNARE: a snared creature misses this strike, then shakes free.
      if (attacker.snared > 0) {
        attacker.snared -= 1;
        events.push({ type: 'snared-skip', side, lane, uid: attacker.uid, name: attacker.name });
        continue;
      }
      attacker.lunge = 1;
      const defenders = enemyLanes[lane];
      const guard = defenders.find((c) => c.ability === 'guard');
      const target = guard || defenders[0] || null;
      if (target) {
        const excess = attacker.ability === 'pierce' ? Math.max(0, attacker.power - Math.max(0, target.health)) : 0;
        events.push({ type: 'strike', side, lane, uid: attacker.uid, targetUid: target.uid, amount: attacker.power });
        damageCreature(state, enemySide, lane, target, attacker.power, events);
        if (excess > 0) {
          if (enemySide === 'rival') state.rivalLanterns -= excess;
          else state.playerLanterns -= excess;
          events.push({ type: 'pierce', side, lane, amount: excess });
        }
      } else {
        if (enemySide === 'rival') state.rivalLanterns -= attacker.power;
        else state.playerLanterns -= attacker.power;
        events.push({ type: 'strike-lanterns', side, lane, uid: attacker.uid, amount: attacker.power });
      }
    }
  }
  return events;
}
export function checkDuelEnd(state) {
  if (state.rivalLanterns <= 0 && state.playerLanterns > 0) {
    state.winner = 'player';
    state.winReason = 'The rival lanterns went dark.';
    return true;
  }
  if (state.playerLanterns <= 0 && state.rivalLanterns > 0) {
    state.winner = 'rival';
    state.winReason = 'Your lanterns went dark.';
    return true;
  }
  if (state.rivalLanterns <= 0 && state.playerLanterns <= 0) {
    state.winner = state.rivalLanterns < state.playerLanterns ? 'player' : 'rival';
    state.winReason = 'Both shrines dark — deeper dark loses.';
    return true;
  }
  if (state.round > ROUND_CAP) {
    const control = countControlledLanes(state.playerLanes, state.rivalLanes);
    if (control.player !== control.rival) {
      state.winner = control.player > control.rival ? 'player' : 'rival';
      state.winReason = `Round ${ROUND_CAP}: lane control ${control.player}–${control.rival} decides.`;
    } else {
      state.winner = state.playerLanterns >= state.rivalLanterns ? 'player' : 'rival';
      state.winReason = `Round ${ROUND_CAP}: lanterns ${state.playerLanterns}–${state.rivalLanterns} decide.`;
    }
    return true;
  }
  return false;
}
export function startPlayerTurn(state, events) {
  state.round += 1;
  state.maxLight = Math.min(MAX_LIGHT, state.maxLight + 1);
  state.light = state.maxLight;
  state.suitsPlayedThisTurn = [];
  drawCards(state, 'player', 1, events);
}
export function boardPower(lanes) {
  return lanes.flat().reduce((sum, c) => sum + c.power, 0);
}

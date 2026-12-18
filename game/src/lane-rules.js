// The three lanes and their rules: Dawn Steps, Mirror Pool, Bell Tower.
import { LANES } from './config.js';

export function laneAt(index) {
  return LANES[index];
}
// Dawn Steps: the first card a keeper plays there each duel gains +1 power.
export function dawnStepsBonus(laneIndex, isFirstCardInLane) {
  return laneIndex === 0 && isFirstCardInLane ? 1 : 0;
}
// Mirror Pool: Tide cards played there heal their keeper's lanterns by 2.
export function mirrorPoolHeal(laneIndex, card) {
  return laneIndex === 1 && card.suit === 'tide' ? 2 : 0;
}
// Bell Tower: Star cards played there draw their keeper a card.
export function bellTowerDraws(laneIndex, card) {
  return laneIndex === 2 && card.suit === 'star';
}
export function laneControlWinner(playerLane, rivalLane) {
  const playerPower = playerLane.reduce((sum, c) => sum + c.power, 0);
  const rivalPower = rivalLane.reduce((sum, c) => sum + c.power, 0);
  if (playerPower > rivalPower) return 'player';
  if (rivalPower > playerPower) return 'rival';
  return 'tied';
}
export function countControlledLanes(playerLanes, rivalLanes) {
  let player = 0;
  let rival = 0;
  for (let i = 0; i < 3; i++) {
    const winner = laneControlWinner(playerLanes[i], rivalLanes[i]);
    if (winner === 'player') player += 1;
    if (winner === 'rival') rival += 1;
  }
  return { player, rival };
}
export function laneRuleHint(laneIndex, card) {
  if (!card) return LANES[laneIndex].rule;
  if (laneIndex === 0) return 'Dawn: first card +1 ⚔';
  if (laneIndex === 1 && card.suit === 'tide') return 'Pool: this Tide heals 2 ♥!';
  if (laneIndex === 2 && card.suit === 'star') return 'Bell: this Star draws 1!';
  return LANES[laneIndex].rule;
}

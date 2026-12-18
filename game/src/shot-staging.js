// Staged screenshot compositions (?shot=cover|title|win|loss): real game states,
// arranged so the cover shows a dense mid-duel against Rival 7 at a glance.
export const COVER_STAGING = {
  rivalIndex: 6, // Captain Runa Emberfall
  round: 6,
  playerLanterns: 14,
  rivalLanterns: 9,
  light: 3,
  maxLight: 6,
  hand: ['ember-stag', 'tide-echokoi', 'star-gravitymoth', 'grove-stag', 'ember-bolt'],
  selectedIndex: 2, // Gravity Moth raised: SNARE stops their strongest striking
  rivalHandCount: 5,
  playerLanes: [
    ['ember-cat', 'grove-fox'],
    ['tide-serpent', 'tide-turtle'],
    ['star-echoowl', 'star-owl'],
  ],
  rivalLanes: [
    ['ember-hound', 'ember-moth'],
    ['ember-owl'],
    ['star-fox', 'ember-sootowl'],
  ],
  intentText: '▲ INTENT: flood DAWN STEPS with Ember — answer there!',
  logLine: 'Gravity Moth SNAREs their strongest — it cannot strike!',
};
export const WIN_STAGING = {
  rivalIndex: 6,
  round: 8,
  playerLanterns: 14,
  rivalLanterns: 0,
  light: 2,
  maxLight: 6,
  hand: ['tide-crane', 'grove-fox', 'star-moth'],
  selectedIndex: -1,
  rivalHandCount: 2,
  playerLanes: [
    ['ember-stag', 'ember-cat'],
    ['tide-serpent'],
    ['star-crane', 'star-owl'],
  ],
  rivalLanes: [[], ['ember-moth'], []],
  intentText: 'The rival shrine is dark…',
  logLine: 'Pierce spilled through the Guard — lanterns out!',
  score: 1840,
  stars: 3,
};
export const LOSS_STAGING = {
  rivalIndex: 10, // Grandmother Ash
  round: 9,
  playerLanterns: 0,
  rivalLanterns: 7,
  light: 0,
  maxLight: 6,
  hand: ['grove-frog', 'tide-frog'],
  selectedIndex: -1,
  rivalHandCount: 4,
  playerLanes: [['grove-owl'], [], ['star-cat']],
  rivalLanes: [
    ['ember-serpent', 'ember-stag'],
    ['ember-owl', 'ember-cat'],
    ['ember-dragon'],
  ],
  intentText: '▲ INTENT: strike your lanterns — too late…',
  logLine: 'The wyrm came through Bell Tower unblocked.',
  score: 620,
};
export function stagingForShot(shot) {
  if (shot === 'cover') return COVER_STAGING;
  if (shot === 'win') return WIN_STAGING;
  if (shot === 'loss') return LOSS_STAGING;
  return null;
}

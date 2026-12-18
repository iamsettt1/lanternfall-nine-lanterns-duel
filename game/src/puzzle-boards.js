// Puzzle mode: six fixed "lethal this turn" boards. Find the line, or the lanterns die.
export const PUZZLES = [
  {
    name: 'Puzzle 1 · First Light',
    hint: 'Play the Fox where no one guards, then End Turn.',
    rivalLanterns: 4, playerLanterns: 12, light: 3,
    hand: ['ember-fox', 'tide-frog'],
    playerLanes: [['grove-fox'], [], []],
    rivalLanes: [['tide-turtle'], [], []],
  },
  {
    name: 'Puzzle 2 · Pierce the Guard',
    hint: 'Pierce spills past a wounded Guard.',
    rivalLanterns: 3, playerLanterns: 10, light: 4,
    hand: ['ember-stag', 'star-moth'],
    playerLanes: [[], ['ember-cat'], []],
    rivalLanes: [[], ['grove-owl'], []],
  },
  {
    name: 'Puzzle 3 · Surge Combo',
    hint: 'Same suit twice: the second card surges +2/+2.',
    rivalLanterns: 7, playerLanterns: 9, light: 5,
    hand: ['star-cat', 'star-crane', 'tide-frog'],
    playerLanes: [[], [], []],
    rivalLanes: [['tide-frog'], [], []],
  },
  {
    name: 'Puzzle 4 · Splash the Wall',
    hint: 'Splash chips the wall down to strike range.',
    rivalLanterns: 5, playerLanterns: 8, light: 5,
    hand: ['ember-owl', 'ember-fox'],
    playerLanes: [['ember-stag'], [], []],
    rivalLanes: [['tide-turtle'], [], []],
  },
  {
    name: 'Puzzle 5 · Falling Star',
    hint: 'The rite clears the Guard; your lane does the rest.',
    rivalLanterns: 3, playerLanterns: 7, light: 6,
    hand: ['star-bolt', 'ember-cat'],
    playerLanes: [[], ['star-crane'], []],
    rivalLanes: [[], ['grove-stag'], []],
  },
  {
    name: 'Puzzle 6 · Nine Lanterns',
    hint: 'Every lane, every trick: Dawn bonus, Surge, Pierce.',
    rivalLanterns: 11, playerLanterns: 6, light: 6,
    hand: ['ember-crane', 'ember-fox', 'star-moth'],
    playerLanes: [['grove-crane'], ['tide-serpent'], []],
    rivalLanes: [[], ['tide-turtle'], ['grove-frog']],
  },
];
export function puzzleAtIndex(index) {
  return PUZZLES[Math.max(0, Math.min(PUZZLES.length - 1, index))];
}

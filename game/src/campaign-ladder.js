// The 12 named rivals of the campaign ladder, weakest first, each with a suit and a face.
export const RIVALS = [
  { name: 'Pip the Wick-Trimmer', suit: 'grove', face: 'frog', skill: 1, lanterns: 16, taunt: 'Mind the puddles!' },
  { name: 'Sora of the Reed Gate', suit: 'tide', face: 'crane', skill: 1, lanterns: 17, taunt: 'The pool remembers.' },
  { name: 'Bram Coal-Fingers', suit: 'ember', face: 'cat', skill: 2, lanterns: 18, taunt: 'Hot hands, quick cards!' },
  { name: 'Yuki Bell-Ringer', suit: 'star', face: 'owl', skill: 2, lanterns: 18, taunt: 'I heard your move coming.' },
  { name: 'Old Marn the Ferryman', suit: 'tide', face: 'turtle', skill: 3, lanterns: 19, taunt: 'Pay the crossing toll.' },
  { name: 'Vex the Moth-Collector', suit: 'star', face: 'moth', skill: 3, lanterns: 19, taunt: 'Pretty lights. Mine now.' },
  { name: 'Captain Runa Emberfall', suit: 'ember', face: 'fox', skill: 4, lanterns: 20, taunt: 'Hold a lane against me!' },
  { name: 'Sister Wren of Roots', suit: 'grove', face: 'stag', skill: 4, lanterns: 20, taunt: 'The grove does not hurry.' },
  { name: 'The Drowned Cartographer', suit: 'tide', face: 'serpent', skill: 5, lanterns: 21, taunt: 'Every shore is mine.' },
  { name: 'Prince Hollow-Lantern', suit: 'star', face: 'cat', skill: 5, lanterns: 21, taunt: 'Bow to the empty light.' },
  { name: 'Grandmother Ash', suit: 'ember', face: 'bear', skill: 6, lanterns: 22, taunt: 'I lit the first shrine, child.' },
  { name: 'THE NINTH KEEPER', suit: 'star', face: 'serpent', skill: 7, lanterns: 24, taunt: 'Nine lanterns. One keeper.' },
];
export function rivalAtIndex(index) {
  return RIVALS[Math.max(0, Math.min(RIVALS.length - 1, index))];
}
export function loadCampaignProgress() {
  try {
    const raw = localStorage.getItem('lanternfall-campaign');
    if (raw) return JSON.parse(raw);
  } catch (err) { /* storage unavailable: fresh ladder */ }
  return { unlocked: 1, stars: {} };
}
export function saveCampaignProgress(progress) {
  try {
    localStorage.setItem('lanternfall-campaign', JSON.stringify(progress));
  } catch (err) { /* storage unavailable: progress lives in memory */ }
}
export function starsForVictory(lanternsLeft, rounds) {
  if (lanternsLeft >= 14 && rounds <= 7) return 3;
  if (lanternsLeft >= 8) return 2;
  return 1;
}

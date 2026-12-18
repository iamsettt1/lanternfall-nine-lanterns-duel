// LANTERNFALL — Nine Lanterns Duel: main loop, screens, modes, combat sequencing.
// 12 rivals · 72 cards · 6 modes · 3 lanes · telegraphed rival intent.
import { LANES, MODES, SUITS, VIEW_H, VIEW_W } from './config.js';
import { makeSeededRandom } from './seeded-random.js';
import { ALL_CARDS, buildDeckForSuit, buildRivalDeck, cardById, deckFromDraftPicks, describeDeckCurve, draftOffer } from './deck-and-draft.js';
import { checkDuelEnd, createDuelState, drawCards, makeCreature, playCardFromHand, resolveStrikes, startPlayerTurn } from './duel-state.js';
import { chooseRivalLane, computeRivalIntent, scoreRivalPlay } from './rival-ai-and-intent.js';
import { RIVALS, loadCampaignProgress, rivalAtIndex, saveCampaignProgress, starsForVictory } from './campaign-ladder.js';
import { PUZZLES, puzzleAtIndex } from './puzzle-boards.js';
import { paintGlowingLantern, paintRivalPortrait, paintShrineTable, roundedRectPath } from './table-painters.js';
import { drawCardBack, drawCardFace } from './render-cards.js';
import { drawButton, drawIntentBanner, drawLanternCounter, drawLightOrbs, drawPanel, drawSuitLegend, drawTurnBanner } from './render-hud.js';
import { addFloatingText, currentShakeOffset, drawFloatingTexts, drawParticles, kickScreenShake, spawnConfettiRain, spawnEmberBurst, spawnFireflies, updateParticles } from './animations-and-particles.js';
import { isMuted, playCardThump, playDealSnap, playHealChime, playLanternHit, playLossToll, playRiteZap, playSelectTick, playStrikeHit, playSurgeArpeggio, playTurnBell, playWinFanfare, setMuted } from './sound-effects.js';
import { CONTROLS_HELP, canvasPointFromEvent, findClickedButton, findClickedRect, keyboardActionFor, pointInRect } from './input-controls.js';
import { stagingForShot } from './shot-staging.js';
import { laneControlWinner } from './lane-rules.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const urlParams = new URLSearchParams(location.search);
const shotMode = urlParams.get('shot');
const seedBase = Number(urlParams.get('seed') || 7);
let duelCounter = 0;

const app = {
  screen: 'title',
  duel: null,
  selectedHand: -1,
  mulliganToss: new Set(),
  buttons: [],
  handRects: [],
  laneRects: [],
  modeRects: [],
  rivalRects: [],
  draftRects: [],
  mouse: { x: -99, y: -99 },
  banner: null,
  helpOpen: false,
  campaign: loadCampaignProgress(),
  draft: null,
  siegeScore: 0,
  lastTime: performance.now(),
  fixedTime: shotMode ? 4200 : null,
};

function randomForDuel() {
  duelCounter += 1;
  return makeSeededRandom(seedBase * 100003 + duelCounter * 7919 + Date.now() % 100000);
}
function announce(text) {
  statusLine.textContent = text;
}
function logLine(state, text) {
  state.log.push(text);
  if (state.log.length > 6) state.log.shift();
}
function modeLabel(state) {
  if (!state) return '12 RIVALS · 72 CARDS · 6 MODES';
  if (state.mode === 'campaign') return `CAMPAIGN · RIVAL ${state.rivalIndex + 1}/12`;
  if (state.mode === 'quick') return 'QUICK DUEL';
  if (state.mode === 'draft') return 'DRAFT DUEL';
  if (state.mode === 'puzzle') return `PUZZLE ${state.puzzleIndex + 1}/6`;
  if (state.mode === 'siege') return `ENDLESS SIEGE · WAVE ${state.wave}`;
  if (state.mode === 'mirror') return 'MIRROR MATCH · YOUR OWN DECK';
  return state.mode.toUpperCase();
}
// ---------- duel setup ----------
function beginDuel(options) {
  const random = randomForDuel();
  const rival = options.rival;
  const state = createDuelState({
    mode: options.mode,
    rival,
    rivalIndex: options.rivalIndex || 0,
    playerDeck: options.playerDeck || buildDeckForSuit('ember', random),
    rivalDeck: options.rivalDeck || buildRivalDeck(rival, random),
    playerLanterns: options.playerLanterns,
    rivalLanterns: options.rivalLanterns,
    score: options.score || 0,
    wave: options.wave || 1,
    puzzleIndex: options.puzzleIndex || 0,
  });
  state.rivalMaxLight = 1;
  const events = [];
  drawCards(state, 'player', 5, events);
  drawCards(state, 'rival', 5, events);
  state.intent = computeRivalIntent(state);
  logLine(state, `${rival.name}: “${rival.taunt}”`);
  app.duel = state;
  app.selectedHand = -1;
  app.mulliganToss = new Set();
  app.screen = 'duel';
  app.banner = { text: options.bannerText || 'DUEL!', sub: `${rival.name} guards ${state.rivalLanterns} lanterns`, until: performance.now() + 1400 };
  playDealSnap();
  announce(`Duel against ${rival.name}. ${state.intent.text}`);
  return state;
}
function startCampaignRival(index) {
  const rival = rivalAtIndex(index);
  beginDuel({ mode: 'campaign', rival, rivalIndex: index, bannerText: `RIVAL ${index + 1} OF 12` });
}
function startQuickDuel() {
  const random = randomForDuel();
  const index = Math.floor(random() * RIVALS.length);
  beginDuel({ mode: 'quick', rival: rivalAtIndex(index), rivalIndex: index, bannerText: 'QUICK DUEL!' });
}
function startDraft() {
  const random = randomForDuel();
  app.draft = { picks: [], offer: draftOffer(random, []), random };
  app.screen = 'draft';
  announce('Draft: pick one of three cards, eight times.');
}
function pickDraftCard(index) {
  const draft = app.draft;
  if (!draft || !draft.offer[index]) return;
  draft.picks.push(draft.offer[index].id);
  playCardThump();
  if (draft.picks.length >= 8) {
    const deck = deckFromDraftPicks(draft.picks, draft.random);
    const rivalIndex = 3 + Math.floor(draft.random() * 6);
    app.draft = null;
    beginDuel({ mode: 'draft', rival: rivalAtIndex(rivalIndex), rivalIndex, playerDeck: deck, bannerText: 'YOUR DRAFTED DECK!' });
  } else {
    draft.offer = draftOffer(draft.random, draft.picks);
  }
}
function startPuzzle(index) {
  const puzzle = puzzleAtIndex(index);
  const rival = rivalAtIndex(6);
  const random = randomForDuel();
  const state = createDuelState({
    mode: 'puzzle', rival, rivalIndex: 6,
    playerDeck: buildDeckForSuit('star', random),
    rivalDeck: buildRivalDeck(rival, random),
    playerLanterns: puzzle.playerLanterns,
    rivalLanterns: puzzle.rivalLanterns,
    puzzleIndex: index,
  });
  state.rivalMaxLight = 6;
  state.phase = 'play';
  state.light = puzzle.light;
  state.maxLight = puzzle.light;
  state.playerHand = puzzle.hand.slice();
  state.rivalHand = ['ember-cat', 'tide-frog', 'grove-fox'];
  puzzle.playerLanes.forEach((lane, i) => {
    state.playerLanes[i] = lane.map((id) => makeCreature(cardById(id), i, false));
    state.firstInLane.player[i] = lane.length === 0;
  });
  puzzle.rivalLanes.forEach((lane, i) => {
    state.rivalLanes[i] = lane.map((id) => makeCreature(cardById(id), i, false));
    state.firstInLane.rival[i] = lane.length === 0;
  });
  state.intent = { kind: 'puzzle', lane: 0, text: `♞ ${puzzle.name}: lethal THIS turn — ${puzzle.hint}` };
  logLine(state, puzzle.hint);
  app.duel = state;
  app.selectedHand = -1;
  app.screen = 'duel';
  app.banner = { text: puzzle.name.toUpperCase(), sub: 'Win this turn or the lanterns die', until: performance.now() + 1500 };
  announce(`${puzzle.name}. ${puzzle.hint}`);
}
function startSiegeWave(wave, score, playerLanterns) {
  const rivalIndex = Math.min(RIVALS.length - 1, wave - 1);
  const rival = { ...rivalAtIndex(rivalIndex), lanterns: 14 + wave * 3, skill: Math.min(7, 1 + wave) };
  beginDuel({
    mode: 'siege', rival, rivalIndex, wave, score,
    playerLanterns: playerLanterns || 20,
    rivalLanterns: rival.lanterns,
    bannerText: `SIEGE WAVE ${wave}`,
  });
}
// Mirror Match: the AI pilots an exact copy of your 24-card deck, intent and all.
function startMirrorMatch() {
  const random = randomForDuel();
  const suitKeys = Object.keys(SUITS);
  const suit = suitKeys[Math.floor(random() * suitKeys.length)];
  const deck = buildDeckForSuit(suit, random);
  const mirrorDeck = deck.slice().sort(() => random() - 0.5);
  const rival = {
    name: 'YOUR MIRROR', suit, face: 'cat', skill: 5, lanterns: 20,
    taunt: 'I play your exact deck — better.',
  };
  const state = beginDuel({
    mode: 'mirror', rival, rivalIndex: 6,
    playerDeck: deck, rivalDeck: mirrorDeck,
    bannerText: 'MIRROR MATCH!',
  });
  logLine(state, 'Mirror Match: same 24 cards both sides. Out-play yourself!');
}
function confirmMulligan() {
  const state = app.duel;
  if (!state || state.phase !== 'mulligan') return;
  const tossed = [...app.mulliganToss].sort((a, b) => b - a);
  const returned = [];
  for (const index of tossed) returned.push(state.playerHand.splice(index, 1)[0]);
  state.playerDeck.push(...returned);
  const random = randomForDuel();
  state.playerDeck.sort(() => random() - 0.5);
  const events = [];
  drawCards(state, 'player', returned.length, events);
  app.mulliganToss = new Set();
  state.phase = 'play';
  logLine(state, returned.length ? `Mulliganed ${returned.length} card${returned.length > 1 ? 's' : ''}. Your move!` : 'Kept the opening hand. Your move!');
  playDealSnap();
  playTurnBell();
}
// ---------- staged screenshots ----------
function stageShotDuel(shot) {
  const staging = stagingForShot(shot);
  if (!staging) return;
  const rival = rivalAtIndex(staging.rivalIndex);
  const random = makeSeededRandom(12345);
  const state = createDuelState({
    mode: 'campaign', rival, rivalIndex: staging.rivalIndex,
    playerDeck: buildDeckForSuit('ember', random).slice(0, 13),
    rivalDeck: buildRivalDeck(rival, random).slice(0, 11),
    playerLanterns: staging.playerLanterns,
    rivalLanterns: staging.rivalLanterns,
    score: staging.score || 0,
  });
  state.rivalMaxLight = 6;
  state.phase = 'play';
  state.round = staging.round;
  state.light = staging.light;
  state.maxLight = staging.maxLight;
  state.playerHand = staging.hand.slice();
  state.rivalHand = ['ember-cat', 'ember-fox', 'tide-frog', 'grove-fox', 'star-moth'].slice(0, staging.rivalHandCount);
  staging.playerLanes.forEach((lane, i) => {
    state.playerLanes[i] = lane.map((id) => makeCreature(cardById(id), i, false));
  });
  staging.rivalLanes.forEach((lane, i) => {
    state.rivalLanes[i] = lane.map((id) => makeCreature(cardById(id), i, false));
  });
  if (shot === 'cover') {
    const serpent = state.playerLanes[1][0];
    if (serpent) serpent.health = 3;
    const hound = state.rivalLanes[0][0];
    if (hound) hound.health = 1;
    // Kiln Owl is visibly SNARED: it will miss its next strike.
    const kilnOwl = state.rivalLanes[1][0];
    if (kilnOwl) kilnOwl.snared = 1;
    state.suitsPlayedThisTurn = ['star'];
  }
  state.intent = { kind: 'flood', lane: 0, text: staging.intentText };
  logLine(state, staging.logLine);
  app.duel = state;
  app.selectedHand = staging.selectedIndex;
  if (shot === 'win') {
    state.winner = 'player';
    state.winReason = 'The rival lanterns went dark.';
    state.stars = staging.stars;
    app.screen = 'win';
    spawnConfettiRain(VIEW_W);
    spawnEmberBurst(330, 240, '#ffd977', 40);
    spawnEmberBurst(950, 240, '#ffb03a', 40);
  } else if (shot === 'loss') {
    state.winner = 'rival';
    state.winReason = 'Your lanterns went dark.';
    app.screen = 'loss';
    spawnEmberBurst(300, 640, '#ff5a4d', 36);
  } else {
    app.screen = 'duel';
    spawnEmberBurst(640, 560, '#a06bff', 26);
  }
}
if (shotMode === 'title') {
  stageShotDuel('cover');
  app.screen = 'title';
} else if (shotMode) {
  stageShotDuel(shotMode);
}
if (!shotMode) spawnFireflies(VIEW_W, VIEW_H, 42);
// ---------- playing cards & combat ----------
function laneCenter(lane, side) {
  return { x: 36 + lane * 416 + 188, y: side === 'rival' ? 226 : 366 };
}
function applyEventFx(state, events) {
  for (const event of events) {
    const center = event.laneIndex !== undefined ? laneCenter(event.laneIndex, event.side)
      : event.lane !== undefined ? laneCenter(event.lane, event.side) : { x: 640, y: 400 };
    if (event.type === 'play') {
      const card = cardById(event.cardId);
      spawnEmberBurst(center.x, center.y, SUITS[card.suit].color, 22);
      playCardThump();
      logLine(state, `${event.side === 'player' ? 'You play' : state.rival.name.split(' ')[0] + ' plays'} ${event.name}.`);
    } else if (event.type === 'damage' || event.type === 'strike') {
      addFloatingText(center.x, center.y - 40, `-${event.amount}`, '#ff6a55', 34);
      spawnEmberBurst(center.x, center.y, '#ff8a5c', 14);
      playStrikeHit();
    } else if (event.type === 'strike-lanterns' || event.type === 'pierce' || event.type === 'fatigue') {
      const target = event.side === 'player' || event.type === 'fatigue' && event.side === 'rival'
        ? { x: 470, y: 60 } : { x: 150, y: 580 };
      addFloatingText(target.x, target.y, `♥ -${event.amount || event.damage}`, '#ff4d3d', 44);
      spawnEmberBurst(target.x, target.y, '#ffb03a', 30);
      kickScreenShake(7);
      playLanternHit();
    } else if (event.type === 'heal') {
      const target = event.side === 'player' ? { x: 150, y: 580 } : { x: 470, y: 60 };
      addFloatingText(target.x, target.y, `♥ +${event.amount}`, '#5ce88a', 36);
      playHealChime();
    } else if (event.type === 'surge') {
      addFloatingText(center.x, center.y - 60, 'SURGE +2/+2!', '#ffe066', 34);
      spawnEmberBurst(center.x, center.y, '#ffe066', 34);
      playSurgeArpeggio();
    } else if (event.type === 'ward-block') {
      addFloatingText(center.x, center.y - 50, 'WARD BLOCKS!', '#9fdcff', 28);
    } else if (event.type === 'echo') {
      addFloatingText(center.x, center.y - 56, `↺ ECHO! ${event.name} returns to hand`, '#9ff0d8', 27);
      spawnEmberBurst(center.x, center.y, '#9ff0d8', 26);
      logLine(state, `Echo: ${event.name} returns to ${event.side === 'player' ? 'your' : 'the rival'} hand.`);
    } else if (event.type === 'snare') {
      addFloatingText(center.x, center.y - 56, `⛓ SNARED! ${event.name} cannot strike`, '#ffb3e2', 27);
      spawnEmberBurst(center.x, center.y, '#ff7ad9', 24);
      logLine(state, `Snare: ${event.name} cannot strike next turn.`);
    } else if (event.type === 'snared-skip') {
      addFloatingText(center.x, center.y - 50, `⛓ ${event.name} is snared — no strike!`, '#ffb3e2', 25);
    } else if (event.type === 'rite-kindle') {
      addFloatingText(center.x, center.y - 50, '+2 LIGHT!', '#ffe066', 30);
    } else if (event.type === 'rite-veil') {
      addFloatingText(center.x, center.y - 50, 'WARD FOR ALL!', '#9fdcff', 30);
    } else if (event.type === 'rite-shatter') {
      addFloatingText(center.x, center.y - 50, 'SHATTER -2 TO LANE!', '#ddc9ff', 30);
      playRiteZap();
    } else if (event.type === 'death') {
      addFloatingText(center.x, center.y, `${event.name} falls`, '#e8ddff', 24);
      spawnEmberBurst(center.x, center.y, '#cfc4ff', 26);
    } else if (event.type === 'rite-bolt') {
      playRiteZap();
      kickScreenShake(5);
    } else if (event.type === 'draw' && event.side === 'player') {
      playDealSnap();
    }
  }
}
function tryPlaySelectedToLane(lane) {
  const state = app.duel;
  if (!state || state.phase !== 'play' || app.selectedHand < 0) return;
  const card = cardById(state.playerHand[app.selectedHand]);
  if (!card) return;
  if (card.cost > state.light) {
    logLine(state, `Not enough light: ${card.name} costs ${card.cost}, you have ${state.light}.`);
    return;
  }
  if (!card.rite && state.playerLanes[lane].length >= 3) {
    logLine(state, `${LANES[lane].name} is full (3 cards). Pick another lane.`);
    return;
  }
  const events = playCardFromHand(state, 'player', app.selectedHand, lane);
  if (!events) return;
  app.selectedHand = -1;
  applyEventFx(state, events);
  if (checkDuelEnd(state)) finishDuel();
}
function rivalPlayOneCard(state) {
  const intent = state.intent || computeRivalIntent(state);
  const options = state.rivalHand
    .map((id, index) => ({ card: cardById(id), index }))
    .filter((x) => x.card && x.card.cost <= state.rivalLight)
    .sort((a, b) => scoreRivalPlay(state, b.card, intent) - scoreRivalPlay(state, a.card, intent));
  if (options.length === 0) return false;
  const choice = options[0];
  const lane = chooseRivalLane(state, choice.card, intent);
  const events = playCardFromHand(state, 'rival', choice.index, lane);
  if (!events) return false;
  applyEventFx(state, events);
  return true;
}
function endPlayerTurn() {
  const state = app.duel;
  if (!state || state.phase !== 'play') return;
  app.selectedHand = -1;
  state.phase = 'busy';
  app.banner = { text: 'YOUR CREATURES STRIKE!', sub: 'Guard first · Pierce spills · empty lanes hit lanterns', until: performance.now() + 850 };
  setTimeout(() => {
    if (app.duel !== state) return;
    applyEventFx(state, resolveStrikes(state, 'player'));
    if (checkDuelEnd(state)) { finishDuel(); return; }
    if (state.mode === 'puzzle') {
      state.winner = 'rival';
      state.winReason = 'Not lethal — the puzzle lanterns died.';
      finishDuel();
      return;
    }
    rivalTurn(state);
  }, shotMode ? 0 : 880);
}
function rivalTurn(state) {
  state.rivalMaxLight = Math.min(6, (state.rivalMaxLight || 1) + 1);
  state.rivalLight = state.rivalMaxLight;
  const events = [];
  drawCards(state, 'rival', 1, events);
  app.banner = { text: `${state.rival.name.split(' ')[0].toUpperCase()} ANSWERS…`, sub: state.intent ? state.intent.text : '', until: performance.now() + 800 };
  playTurnBell();
  const step = () => {
    if (app.duel !== state) return;
    if (rivalPlayOneCard(state)) {
      if (checkDuelEnd(state)) { finishDuel(); return; }
      setTimeout(step, shotMode ? 0 : 720);
      return;
    }
    app.banner = { text: 'RIVAL CREATURES STRIKE!', sub: 'Hold your lanterns!', until: performance.now() + 800 };
    setTimeout(() => {
      if (app.duel !== state) return;
      applyEventFx(state, resolveStrikes(state, 'rival'));
      if (checkDuelEnd(state)) { finishDuel(); return; }
      const turnEvents = [];
      startPlayerTurn(state, turnEvents);
      applyEventFx(state, turnEvents);
      if (checkDuelEnd(state)) { finishDuel(); return; }
      state.phase = 'play';
      state.intent = computeRivalIntent(state);
      app.banner = { text: `ROUND ${state.round} — YOUR TURN`, sub: state.intent.text, until: performance.now() + 1100 };
      playTurnBell();
      announce(`Round ${state.round}. ${state.intent.text}`);
    }, shotMode ? 0 : 840);
  };
  setTimeout(step, shotMode ? 0 : 820);
}
function finishDuel() {
  const state = app.duel;
  state.phase = 'over';
  const boardPower = state.playerLanes.flat().reduce((s, c) => s + c.power, 0);
  if (state.winner === 'player') {
    state.score = (state.score || 0) + Math.max(200, state.playerLanterns * 40 + Math.max(0, 15 - state.round) * 60 + boardPower * 15);
    state.stars = starsForVictory(state.playerLanterns, state.round);
    if (state.mode === 'campaign') {
      app.campaign.unlocked = Math.max(app.campaign.unlocked, Math.min(12, state.rivalIndex + 2));
      app.campaign.stars[state.rivalIndex] = Math.max(app.campaign.stars[state.rivalIndex] || 0, state.stars);
      saveCampaignProgress(app.campaign);
    }
    app.screen = 'win';
    spawnConfettiRain(VIEW_W);
    spawnEmberBurst(640, 320, '#ffd977', 70);
    playWinFanfare();
  } else {
    state.score = (state.score || 0) + boardPower * 10 + state.round * 25;
    app.screen = 'loss';
    kickScreenShake(10);
    playLossToll();
  }
  announce(state.winner === 'player' ? 'Victory!' : 'Defeat.');
}

// ---------- layout ----------
const LANE_X = [36, 452, 868];
const LANE_W = 376;
function laneCardRect(lane, side, index, count) {
  const w = 104;
  const h = 132;
  const totalW = count * w + (count - 1) * 12;
  const startX = LANE_X[lane] + (LANE_W - totalW) / 2;
  return { x: startX + index * (w + 12), y: side === 'rival' ? 162 : 302, w, h };
}
function handCardRect(index, count, selected, hovered) {
  const w = selected ? 162 : 148;
  const h = selected ? 216 : 198;
  const step = count <= 5 ? 132 : 112;
  const totalW = (count - 1) * step + 148;
  const startX = 640 - totalW / 2;
  const lift = selected ? 30 : hovered ? 16 : 0;
  return { x: startX + index * step - (selected ? 7 : 0), y: 784 - h - lift, w, h };
}
function addButton(id, x, y, w, h, label, color, onClick, disabled) {
  const button = { id, x, y, w, h, label, color, onClick, disabled: !!disabled };
  app.buttons.push(button);
  drawButton(ctx, button, pointInRect(app.mouse.x, app.mouse.y, button));
  return button;
}
function drawOutlinedText(text, x, y, font, fill, align) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(10,6,24,0.92)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}
// ---------- duel rendering ----------
function renderLanes(state, timeMs) {
  app.laneRects = [];
  for (let lane = 0; lane < 3; lane++) {
    const x = LANE_X[lane];
    const info = LANES[lane];
    const canPlayHere = state.phase === 'play' && app.selectedHand >= 0;
    ctx.save();
    ctx.fillStyle = 'rgba(16,10,44,0.66)';
    roundedRectPath(ctx, x, 118, LANE_W, 344, 20);
    ctx.fill();
    ctx.strokeStyle = canPlayHere ? '#ffd977' : info.tint;
    ctx.lineWidth = canPlayHere ? 4.5 : 3;
    if (canPlayHere) {
      ctx.shadowColor = '#ffd977';
      ctx.shadowBlur = 16 + 8 * Math.sin(timeMs * 0.008);
    }
    ctx.stroke();
    ctx.restore();
    // lane header
    ctx.save();
    ctx.fillStyle = info.tint;
    roundedRectPath(ctx, x + 10, 126, LANE_W - 20, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#1c1038';
    ctx.font = '900 19px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${info.icon} ${info.name} · ${info.rule}`, x + LANE_W / 2, 144);
    ctx.restore();
    // giant lane watermark behind the cards
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = info.tint;
    ctx.font = '900 190px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(info.icon, x + LANE_W / 2, 300);
    ctx.restore();
    // side tags
    ctx.save();
    ctx.font = '900 13px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ff9a8a';
    ctx.fillText('RIVAL', x + 14, 176);
    ctx.fillStyle = '#8af0b0';
    ctx.fillText('YOU', x + 14, 322);
    ctx.restore();
    // empty slots
    for (const side of ['rival', 'player']) {
      const creatures = side === 'rival' ? state.rivalLanes[lane] : state.playerLanes[lane];
      if (creatures.length === 0) {
        const rect = laneCardRect(lane, side, 0, 1);
        ctx.save();
        ctx.strokeStyle = 'rgba(255,246,218,0.4)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([9, 8]);
        roundedRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 12);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,246,218,0.55)';
        ctx.font = '900 15px Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(side === 'rival' ? 'OPEN LANE!' : 'PLAY HERE', rect.x + rect.w / 2, rect.y + rect.h / 2);
        ctx.restore();
      }
      creatures.forEach((creature, i) => {
        const rect = laneCardRect(lane, side, i, creatures.length);
        const lungeY = creature.lunge > 0 ? (side === 'player' ? -16 : 16) * creature.lunge : 0;
        const card = cardById(creature.cardId);
        drawCardFace(ctx, card, rect.x, rect.y + lungeY, rect.w, rect.h, {
          creature, showText: false, surgeGlow: creature.surgeGlow, flash: creature.flash,
        });
        if (creature.snared > 0) {
          ctx.save();
          ctx.fillStyle = '#a4136e';
          roundedRectPath(ctx, rect.x + 6, rect.y + lungeY + rect.h * 0.38, rect.w - 12, 30, 15);
          ctx.fill();
          ctx.strokeStyle = '#ffd7f2';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 16px Verdana, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⛓ SNARED', rect.x + rect.w / 2, rect.y + lungeY + rect.h * 0.38 + 16);
          ctx.restore();
        }
      });
    }
    // lane control pips
    const control = laneControlWinner(state.playerLanes[lane], state.rivalLanes[lane]);
    const playerPower = state.playerLanes[lane].reduce((s, c) => s + c.power, 0);
    const rivalPower = state.rivalLanes[lane].reduce((s, c) => s + c.power, 0);
    ctx.save();
    ctx.font = '900 16px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = control === 'player' ? '#5ce88a' : control === 'rival' ? '#ff6a55' : '#cfc8e0';
    ctx.fillText(`⚔ YOU ${playerPower} — ${rivalPower} RIVAL ${control === 'tied' ? '· TIED' : control === 'player' ? '· YOUR LANE' : '· RIVAL LANE'}`, x + LANE_W / 2, 449);
    ctx.restore();
    app.laneRects.push({ x, y: 118, w: LANE_W, h: 344, lane });
  }
}
function renderTopBar(state) {
  ctx.save();
  ctx.fillStyle = 'rgba(14,8,38,0.78)';
  ctx.fillRect(0, 0, VIEW_W, 110);
  ctx.fillStyle = '#ffd977';
  ctx.fillRect(0, 108, VIEW_W, 2.5);
  ctx.restore();
  paintRivalPortrait(ctx, state.rival, 58, 55, 42);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '900 25px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(state.rival.name, 116, 30);
  ctx.font = '700 16px Verdana, sans-serif';
  ctx.fillStyle = '#ffd9a8';
  ctx.fillText(`“${state.rival.taunt}”`, 116, 58);
  ctx.fillStyle = SUITS[state.rival.suit].color;
  roundedRectPath(ctx, 116, 74, 308, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 16px Verdana, sans-serif';
  ctx.fillText(modeLabel(state), 132, 89);
  ctx.restore();
  drawLanternCounter(ctx, 436, 8, state.rivalLanterns, 'RIVAL LANTERNS', '#ff5a3d', true);
  // rival hand backs
  const backs = Math.min(7, state.rivalHand.length);
  for (let i = 0; i < backs; i++) {
    drawCardBack(ctx, 700 + i * 56, 6, 62, 84, state.rival.suit, (i - (backs - 1) / 2) * 0.045);
  }
  ctx.save();
  ctx.font = '900 14px Verdana, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.fillText(`RIVAL HAND ${state.rivalHand.length} · DECK ${state.rivalDeck.length}`, 702, 101);
  ctx.restore();
  addButton('help', 1152, 14, 52, 40, '?', '#4b2a8f', () => { app.helpOpen = !app.helpOpen; });
  addButton('mute', 1212, 14, 52, 40, isMuted() ? '✕♪' : '♪', '#0b5e73', () => setMuted(!isMuted()));
  addButton('title', 1152, 60, 112, 38, '☰ TITLE', '#8f1d2c', () => { app.screen = 'title'; });
}
function renderBottomBar(state) {
  // intent banner between lanes and hand
  if (state.intent) {
    drawIntentBanner(ctx, 190, 470, 900, state.intent.text, 0.5 + 0.5 * Math.sin(performance.now() * 0.005));
  }
  // left panel: your lanterns, light, deck, legend
  drawPanel(ctx, 22, 522, 268, 264);
  drawLanternCounter(ctx, 38, 532, state.playerLanterns, 'YOUR LANTERNS', '#ffb03a', true);
  drawLightOrbs(ctx, 42, 660, state.light, state.maxLight);
  ctx.save();
  ctx.font = '900 17px Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(`YOUR DECK ${state.playerDeck.length} · HAND ${state.playerHand.length}`, 42, 716);
  ctx.fillStyle = '#ffd9a8';
  ctx.font = '700 14px Verdana, sans-serif';
  ctx.fillText(`Round ${state.round} · Score ${state.score || 0}`, 42, 742);
  ctx.restore();
  drawSuitLegend(ctx, 34, 752 - 4, 58);
  // right panel: end turn, mode, log
  drawPanel(ctx, 990, 522, 268, 264);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '900 19px Verdana, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(modeLabel(state), 1124, 548);
  ctx.font = '700 14px Verdana, sans-serif';
  ctx.fillStyle = '#cfc8e0';
  ctx.fillText('12 RIVALS · 72 CARDS · 6 MODES', 1124, 572);
  ctx.restore();
  const canEnd = state.phase === 'play';
  addButton('end-turn', 1014, 588, 220, 64, state.phase === 'mulligan' ? 'KEEP / MULLIGAN ↓' : 'END TURN ▶', '#e63b2e',
    () => { if (state.phase === 'mulligan') confirmMulligan(); else endPlayerTurn(); }, !canEnd && state.phase !== 'mulligan');
  ctx.save();
  ctx.font = '700 14.5px Verdana, sans-serif';
  ctx.fillStyle = '#e8ddff';
  ctx.textAlign = 'left';
  const wrapped = [];
  for (const line of state.log.slice(-3)) {
    let rest = line;
    while (rest.length > 32) {
      let cut = rest.lastIndexOf(' ', 32);
      if (cut < 12) cut = 32;
      wrapped.push(rest.slice(0, cut));
      rest = rest.slice(cut + 1);
    }
    wrapped.push(rest);
  }
  wrapped.slice(-4).forEach((line, i) => {
    ctx.fillText(line, 1010, 684 + i * 24);
  });
  ctx.restore();
  // hand
  app.handRects = [];
  const count = state.playerHand.length;
  const order = state.playerHand.map((_, i) => i).sort((a, b) => (a === app.selectedHand ? 1 : 0) - (b === app.selectedHand ? 1 : 0));
  for (const i of order) {
    const card = cardById(state.playerHand[i]);
    const selected = i === app.selectedHand;
    const baseRect = handCardRect(i, count, selected, false);
    const hovered = pointInRect(app.mouse.x, app.mouse.y, baseRect) && state.phase === 'play';
    const rect = handCardRect(i, count, selected, hovered);
    const affordable = card.cost <= state.light;
    drawCardFace(ctx, card, rect.x, rect.y, rect.w, rect.h, {
      selected, affordable, dim: state.phase === 'play' && !affordable,
      rotation: selected ? 0 : (i - (count - 1) / 2) * 0.028,
    });
    if (selected && card.ability === 'surge' && state.suitsPlayedThisTurn.includes(card.suit)) {
      ctx.save();
      ctx.fillStyle = '#ffe066';
      roundedRectPath(ctx, rect.x + 18, rect.y - 31, rect.w - 36, 30, 15);
      ctx.fill();
      ctx.strokeStyle = '#8f5a00';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#4a2c00';
      ctx.font = '900 17px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦ SURGE READY +2/+2', rect.x + rect.w / 2, rect.y - 15);
      ctx.restore();
    }
    if (selected && (card.ability === 'snare' || card.ability === 'echo')) {
      ctx.save();
      ctx.fillStyle = card.ability === 'snare' ? '#ff7ad9' : '#3ddbb9';
      roundedRectPath(ctx, rect.x - 22, rect.y - 34, rect.w + 44, 32, 16);
      ctx.fill();
      ctx.strokeStyle = '#fff6da';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#2a0a2e';
      ctx.font = '900 16.5px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(card.ability === 'snare' ? '⛓ SNARE: rival cannot strike!' : '↺ ECHO: returns to hand on death!', rect.x + rect.w / 2, rect.y - 17);
      ctx.restore();
    }
    if (state.phase === 'mulligan' && app.mulliganToss.has(i)) {
      ctx.save();
      ctx.fillStyle = 'rgba(230,59,46,0.85)';
      roundedRectPath(ctx, rect.x + 14, rect.y + rect.h / 2 - 20, rect.w - 28, 40, 20);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 19px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TOSS ↺', rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle = 'rgba(14,8,38,0.85)';
    ctx.beginPath();
    ctx.arc(rect.x + rect.w - 14, rect.y + rect.h - 12, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '900 15px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), rect.x + rect.w - 14, rect.y + rect.h - 11);
    ctx.restore();
    app.handRects.push({ ...rect, index: i });
  }
  if (state.phase === 'play' && app.selectedHand >= 0) {
    const card = cardById(state.playerHand[app.selectedHand]);
    const surgeTagShown = card && ((card.ability === 'surge' && state.suitsPlayedThisTurn.includes(card.suit)) || card.ability === 'snare' || card.ability === 'echo');
    if (card && !surgeTagShown) {
      drawOutlinedText(`▼ Click a lane (Q/W/E) to play ${card.name} ${SUITS[card.suit].glyph} ▼`, 640, 514, '900 19px Verdana, sans-serif', '#ffe066');
    }
  }
}
function renderMulliganOverlay(state) {
  if (state.phase !== 'mulligan') return;
  drawPanel(ctx, 330, 196, 620, 150, 'rgba(18,11,44,0.94)');
  drawOutlinedText('MULLIGAN — click cards to toss them', 640, 238, '900 30px Georgia, serif', '#ffe9a8');
  ctx.save();
  ctx.font = '700 18px Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('Tossed cards shuffle back; you draw replacements. Then duel!', 640, 274);
  ctx.restore();
  addButton('mulligan-confirm', 500, 292, 280, 44, app.mulliganToss.size ? `TOSS ${app.mulliganToss.size} & BEGIN ▶` : 'KEEP HAND & BEGIN ▶', '#1d9e4b', confirmMulligan);
}
function renderHelpOverlay() {
  if (!app.helpOpen) return;
  ctx.save();
  ctx.fillStyle = 'rgba(8,5,26,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  drawPanel(ctx, 240, 120, 800, 520, 'rgba(20,12,50,0.97)');
  drawOutlinedText('HOW TO PLAY LANTERNFALL', 640, 172, '900 40px Georgia, serif', '#ffe9a8');
  ctx.save();
  ctx.font = '700 20px Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  CONTROLS_HELP.forEach((line, i) => ctx.fillText('• ' + line, 290, 232 + i * 44));
  ctx.restore();
  drawSuitLegend(ctx, 360, 560, 120);
  addButton('help-close', 540, 612 - 6, 200, 0 + 0, '', '#000', () => {});
  app.buttons.pop();
  addButton('help-close', 545, 604, 190, 44, 'CLOSE (H)', '#e63b2e', () => { app.helpOpen = false; });
}
function renderDuel(state, timeMs) {
  paintShrineTable(ctx, timeMs);
  renderLanes(state, timeMs);
  renderTopBar(state);
  renderBottomBar(state);
  renderMulliganOverlay(state);
  if (app.banner && performance.now() < app.banner.until && !shotMode) {
    const remaining = app.banner.until - performance.now();
    drawTurnBanner(ctx, app.banner.text, app.banner.sub, Math.min(1, remaining / 260));
  }
  renderHelpOverlay();
}
// ---------- title / draft / end screens ----------
function renderTitle(timeMs) {
  if (app.duel) {
    renderDuel(app.duel, timeMs);
  } else {
    paintShrineTable(ctx, timeMs);
  }
  ctx.save();
  const shade = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  shade.addColorStop(0, 'rgba(10,6,32,0.72)');
  shade.addColorStop(0.5, 'rgba(10,6,32,0.86)');
  shade.addColorStop(1, 'rgba(10,6,32,0.94)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  app.buttons = [];
  drawOutlinedText('LANTERNFALL', 640, 92, '900 96px Georgia, serif', '#ffe9a8');
  paintGlowingLantern(ctx, 178, 88, 34, '#ff5a3d');
  paintGlowingLantern(ctx, 1102, 88, 34, '#ffb03a');
  drawOutlinedText('NINE LANTERNS DUEL · 12 RIVALS · 72 CARDS · 6 MODES', 640, 156, '900 27px Verdana, sans-serif', '#ffffff');
  ctx.save();
  ctx.font = '700 19px Verdana, sans-serif';
  ctx.fillStyle = '#ffd9a8';
  ctx.textAlign = 'center';
  ctx.fillText('Guard your 20 lanterns across Dawn Steps, Mirror Pool and Bell Tower. Read the INTENT. Counter it.', 640, 190);
  ctx.restore();
  // six mode cards
  app.modeRects = [];
  MODES.forEach((mode, i) => {
    const x = 34 + i * 204;
    const y = 222;
    const w = 192;
    const h = 196;
    const hovered = pointInRect(app.mouse.x, app.mouse.y, { x, y, w, h });
    ctx.save();
    ctx.shadowColor = mode.color;
    ctx.shadowBlur = hovered ? 30 : 14;
    ctx.shadowOffsetY = 6;
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, mode.color);
    grad.addColorStop(1, '#24104d');
    ctx.fillStyle = grad;
    roundedRectPath(ctx, x, y, w, h, 20);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff6da';
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.stroke();
    ctx.restore();
    drawOutlinedText(mode.icon, x + w / 2, y + 50, '900 52px Georgia, serif', '#ffffff');
    drawOutlinedText(mode.name, x + w / 2, y + 110, `900 ${mode.name.length > 11 ? 19 : 24}px Verdana, sans-serif`, '#ffffff');
    ctx.save();
    ctx.font = '700 16px Verdana, sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(mode.blurb, x + w / 2, y + 144);
    ctx.font = '900 14.5px Verdana, sans-serif';
    ctx.fillStyle = '#ffffff';
    const extra = mode.key === 'campaign' ? `Rival ${Math.min(12, app.campaign.unlocked)}/12 unlocked`
      : mode.key === 'puzzle' ? 'Win in ONE turn'
      : mode.key === 'draft' ? 'Build your deck'
      : mode.key === 'siege' ? 'How long can you hold?'
      : mode.key === 'mirror' ? 'AI pilots your deck'
      : 'Instant duel';
    ctx.fillText(extra, x + w / 2, y + 174);
    ctx.restore();
    app.modeRects.push({ x, y, w, h, mode: mode.key });
  });
  // campaign ladder preview
  drawOutlinedText('CAMPAIGN LADDER — click an unlocked rival', 640, 462, '900 22px Verdana, sans-serif', '#ffe9a8');
  app.rivalRects = [];
  RIVALS.forEach((rival, i) => {
    const x = 88 + i * 94;
    const y = 540;
    const unlocked = i < app.campaign.unlocked;
    ctx.save();
    if (!unlocked) ctx.globalAlpha = 0.38;
    paintRivalPortrait(ctx, rival, x, y, 38);
    ctx.restore();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 15px Verdana, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(unlocked ? `${i + 1}` : '🔒', x, y + 58);
    const stars = app.campaign.stars[i] || 0;
    ctx.fillStyle = '#ffd977';
    ctx.font = '15px Verdana, sans-serif';
    ctx.fillText('★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), x, y + 80);
    ctx.restore();
    app.rivalRects.push({ x: x - 42, y: y - 42, w: 84, h: 104, index: i, unlocked });
  });
  drawSuitLegend(ctx, 330, 648, 140);
  ctx.save();
  ctx.font = '700 17px Verdana, sans-serif';
  ctx.fillStyle = '#e8ddff';
  ctx.textAlign = 'center';
  ctx.fillText('Click a card → click a lane · Keys 1–7 + Q/W/E · Space = End Turn · H = help · M = mute', 640, 716);
  ctx.fillStyle = '#ffd9a8';
  ctx.fillText('GUARD · PIERCE · SPLASH · BLOOM · SPARK · SURGE · WARD · ECHO · SNARE — colour AND shape ▲ ● ◆ ✦', 640, 746);
  ctx.restore();
  renderHelpOverlay();
}
function renderDraft(timeMs) {
  paintShrineTable(ctx, timeMs);
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,32,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  const draft = app.draft;
  drawOutlinedText('✎ DRAFT — PICK 1 OF 3', 640, 84, '900 54px Georgia, serif', '#ffe9a8');
  drawOutlinedText(`Pick ${draft.picks.length + 1} of 8 · your deck triples your picks into 24 cards`, 640, 134, '900 22px Verdana, sans-serif', '#ffffff');
  app.draftRects = [];
  draft.offer.forEach((card, i) => {
    const x = 262 + i * 268;
    const hovered = pointInRect(app.mouse.x, app.mouse.y, { x, y: 190, w: 226, h: 302 });
    drawCardFace(ctx, card, x, hovered ? 176 : 190, 226, 302, { selected: hovered });
    app.draftRects.push({ x, y: 176, w: 226, h: 316, index: i });
  });
  drawPanel(ctx, 190, 540, 900, 190);
  ctx.save();
  ctx.font = '900 20px Verdana, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.fillText(`YOUR PICKS (${draft.picks.length}/8)`, 222, 578);
  const curve = describeDeckCurve(draft.picks);
  ctx.font = '700 17px Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Cost curve  1:${curve[0]}  2:${curve[1]}  3:${curve[2]}  4:${curve[3]}  5:${curve[4]}  6:${curve[5]}`, 760, 578);
  ctx.restore();
  draft.picks.forEach((id, i) => {
    const card = cardById(id);
    drawCardFace(ctx, card, 222 + i * 104, 600, 92, 116, { showText: false });
  });
  addButton('draft-back', 52, 700, 170, 48, '☰ TITLE', '#8f1d2c', () => { app.screen = 'title'; app.draft = null; });
}
function renderEndScreen(state, timeMs, won) {
  renderDuel(state, timeMs);
  ctx.save();
  ctx.fillStyle = won ? 'rgba(20,14,8,0.45)' : 'rgba(6,4,22,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  app.buttons = [];
  drawPanel(ctx, 290, 150, 700, 470, won ? 'rgba(46,26,6,0.92)' : 'rgba(16,10,40,0.94)', won ? '#ffd977' : '#8f7fd0');
  for (let i = 0; i < 9; i++) {
    const lx = 400 + i * 60;
    if (won) paintGlowingLantern(ctx, lx, 182, 17, ['#ff5a3d', '#ffb03a', '#17c3c8', '#35d461', '#a06bff'][i % 5]);
    else paintGlowingLantern(ctx, lx, 182, 17, '#4a4266');
  }
  if (won) {
    drawOutlinedText('★ VICTORY ★', 640, 246, '900 76px Georgia, serif', '#ffe066');
    drawOutlinedText('THE NINE LANTERNS ARE YOURS', 640, 308, '900 30px Verdana, sans-serif', '#ffffff');
    const stars = state.stars || 1;
    drawOutlinedText('★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), 640, 360, '900 56px Georgia, serif', '#ffd977');
  } else {
    drawOutlinedText('☾ DEFEAT ☾', 640, 246, '900 76px Georgia, serif', '#b9a8e8');
    drawOutlinedText('YOUR LANTERNS GO DARK', 640, 308, '900 32px Verdana, sans-serif', '#ffffff');
    drawOutlinedText('The shrine keeps its secrets… this time.', 640, 360, '700 22px Verdana, sans-serif', '#cfc8e0');
  }
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '900 26px Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${state.rival.name} · ♥ ${Math.max(0, state.rivalLanterns)}   —   YOU · ♥ ${Math.max(0, state.playerLanterns)}`, 640, 424);
  ctx.font = '700 21px Verdana, sans-serif';
  ctx.fillStyle = '#ffd9a8';
  ctx.fillText(`${state.winReason}  Round ${state.round} · Score ${state.score || 0}`, 640, 462);
  ctx.restore();
  if (won && state.mode === 'campaign' && state.rivalIndex < 11) {
    addButton('next-rival', 420, 496, 440, 62, `NEXT RIVAL ${state.rivalIndex + 2}/12 ▶`, '#e63b2e', () => startCampaignRival(state.rivalIndex + 1));
  } else if (won && state.mode === 'puzzle' && state.puzzleIndex < PUZZLES.length - 1) {
    addButton('next-puzzle', 420, 496, 440, 62, `NEXT PUZZLE ${state.puzzleIndex + 2}/6 ▶`, '#a06bff', () => startPuzzle(state.puzzleIndex + 1));
  } else if (won && state.mode === 'siege') {
    addButton('next-wave', 420, 496, 440, 62, `SIEGE WAVE ${state.wave + 1} ▶`, '#1d9e4b',
      () => startSiegeWave(state.wave + 1, state.score, Math.min(24, state.playerLanterns + 6)));
  } else if (won) {
    addButton('play-again', 420, 496, 440, 62, 'PLAY AGAIN ▶', '#e63b2e', () => restartCurrentMode());
  } else {
    addButton('retry', 420, 496, 440, 62, '↺ RETRY THIS DUEL', '#e63b2e', () => restartCurrentMode());
  }
  addButton('end-title', 500, 572, 280, 46, '☰ TITLE / MODES', '#4b2a8f', () => { app.screen = 'title'; });
}
function restartCurrentMode() {
  const state = app.duel;
  if (!state) { app.screen = 'title'; return; }
  if (state.mode === 'campaign') startCampaignRival(state.rivalIndex);
  else if (state.mode === 'puzzle') startPuzzle(state.puzzleIndex);
  else if (state.mode === 'siege') startSiegeWave(1, 0, 20);
  else if (state.mode === 'draft') startDraft();
  else if (state.mode === 'mirror') startMirrorMatch();
  else startQuickDuel();
}
function startMode(mode) {
  playSelectTick();
  if (mode === 'campaign') startCampaignRival(Math.min(11, app.campaign.unlocked - 1));
  else if (mode === 'quick') startQuickDuel();
  else if (mode === 'draft') startDraft();
  else if (mode === 'puzzle') startPuzzle(0);
  else if (mode === 'siege') startSiegeWave(1, 0, 20);
  else if (mode === 'mirror') startMirrorMatch();
}
// ---------- input ----------
canvas.addEventListener('pointermove', (event) => {
  app.mouse = canvasPointFromEvent(canvas, event, VIEW_W, VIEW_H);
});
canvas.addEventListener('pointerdown', (event) => {
  const point = canvasPointFromEvent(canvas, event, VIEW_W, VIEW_H);
  app.mouse = point;
  const button = findClickedButton(app.buttons, point.x, point.y);
  if (button) { button.onClick(); return; }
  if (app.helpOpen) return;
  if (app.screen === 'title') {
    const modeRect = findClickedRect(app.modeRects, point.x, point.y);
    if (modeRect) { startMode(modeRect.mode); return; }
    const rivalRect = findClickedRect(app.rivalRects, point.x, point.y);
    if (rivalRect && rivalRect.unlocked) { playSelectTick(); startCampaignRival(rivalRect.index); }
    return;
  }
  if (app.screen === 'draft') {
    const draftRect = findClickedRect(app.draftRects, point.x, point.y);
    if (draftRect) pickDraftCard(draftRect.index);
    return;
  }
  if (app.screen !== 'duel' || !app.duel) return;
  const state = app.duel;
  const handRect = findClickedRect(app.handRects, point.x, point.y);
  if (handRect) {
    if (state.phase === 'mulligan') {
      if (app.mulliganToss.has(handRect.index)) app.mulliganToss.delete(handRect.index);
      else app.mulliganToss.add(handRect.index);
      playSelectTick();
    } else if (state.phase === 'play') {
      app.selectedHand = app.selectedHand === handRect.index ? -1 : handRect.index;
      playSelectTick();
    }
    return;
  }
  const laneRect = findClickedRect(app.laneRects, point.x, point.y);
  if (laneRect && state.phase === 'play' && app.selectedHand >= 0) tryPlaySelectedToLane(laneRect.lane);
});
window.addEventListener('keydown', (event) => {
  const action = keyboardActionFor(event);
  if (!action) return;
  if (action.type === 'help') { app.helpOpen = !app.helpOpen; return; }
  if (action.type === 'mute') { setMuted(!isMuted()); return; }
  if (action.type === 'back') { app.helpOpen = false; app.screen = 'title'; return; }
  if (action.type === 'restart') { restartCurrentMode(); return; }
  if (app.screen !== 'duel' || !app.duel) return;
  const state = app.duel;
  if (action.type === 'select-card' && state.phase === 'play' && action.index < state.playerHand.length) {
    app.selectedHand = action.index;
    playSelectTick();
  } else if (action.type === 'select-card' && state.phase === 'mulligan' && action.index < state.playerHand.length) {
    if (app.mulliganToss.has(action.index)) app.mulliganToss.delete(action.index);
    else app.mulliganToss.add(action.index);
  } else if (action.type === 'play-lane') {
    tryPlaySelectedToLane(action.lane);
  } else if (action.type === 'end-turn') {
    if (state.phase === 'mulligan') confirmMulligan();
    else endPlayerTurn();
  }
});
// ---------- main loop ----------
function resizeCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(VIEW_W * scale * dpr);
  canvas.height = Math.round(VIEW_H * scale * dpr);
  canvas.style.width = `${VIEW_W * scale}px`;
  canvas.style.height = `${VIEW_H * scale}px`;
  canvas.style.left = `${(window.innerWidth - VIEW_W * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - VIEW_H * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
function frame(now) {
  const dt = Math.min(0.05, (now - app.lastTime) / 1000);
  app.lastTime = now;
  updateParticles(dt);
  if (app.duel) {
    for (const lanes of [app.duel.playerLanes, app.duel.rivalLanes]) {
      for (const lane of lanes) {
        for (const creature of lane) {
          creature.lunge = Math.max(0, creature.lunge - dt * 2.4);
          creature.flash = Math.max(0, creature.flash - dt * 2.8);
        }
      }
    }
  }
  const scaleX = canvas.width / VIEW_W;
  const scaleY = canvas.height / VIEW_H;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  ctx.fillStyle = '#120a2e';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const shake = currentShakeOffset(now);
  ctx.translate(shake.x, shake.y);
  app.buttons = [];
  const timeMs = app.fixedTime !== null ? app.fixedTime : now;
  if (app.screen === 'title') renderTitle(timeMs);
  else if (app.screen === 'draft') renderDraft(timeMs);
  else if (app.screen === 'win' && app.duel) renderEndScreen(app.duel, timeMs, true);
  else if (app.screen === 'loss' && app.duel) renderEndScreen(app.duel, timeMs, false);
  else if (app.duel) renderDuel(app.duel, timeMs);
  drawParticles(ctx);
  drawFloatingTexts(ctx);
  window.__lanternfallState = {
    screen: app.screen,
    mode: app.duel ? app.duel.mode : null,
    round: app.duel ? app.duel.round : null,
    playerLanterns: app.duel ? app.duel.playerLanterns : null,
    rivalLanterns: app.duel ? app.duel.rivalLanterns : null,
    hand: app.duel ? app.duel.playerHand.length : null,
    cardsInCatalogue: ALL_CARDS.length,
    rivals: RIVALS.length,
    modes: MODES.length,
  };
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

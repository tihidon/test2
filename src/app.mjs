import { arenaOutcome, playDuelTurn, startDuel } from './game/arena.mjs';
import { breed, buyEgg, eggIncubationMs, hatch, newGame } from './game/game.mjs';
import { createGameClock, isDeadlineReady, remainingMs } from './game/clock.mjs';
import { hatchCosmicEgg, placeCosmicEgg } from './game/crater.mjs';
import {
  buildSecondHabitat, collectSliz, placeHabitatResident, placeParko, upgradeFirstHabitat,
} from './game/habitat.mjs';
import { startTraining } from './game/race.mjs';
import { enterShow } from './game/show.mjs';
import {
  claimExpedition, launchExpedition, nextFragmentWeekAt, solarCore, weeklyFragmentClaims,
} from './game/spaceport.mjs';
import { splitTimeToken, useTimeToken } from './game/timebreaker.mjs';
import { currencies, currencyBalance } from './game/wallet.mjs';
import { loadGame, saveGame } from './storage/save.mjs';
import { createArenaView } from './ui/arena.mjs';
import { createBreedingView } from './ui/breeding.mjs';
import { createCollectionView } from './ui/collection.mjs';
import { mountIslandObjects } from './ui/island-objects.mjs';
import { createHabitatView } from './ui/habitat.mjs';
import { createProgressionView } from './ui/progression.mjs';
import { createRaceView } from './ui/race.mjs';
import { createTimeBreakerView } from './ui/timebreaker.mjs';
import { createShowView } from './ui/show.mjs';
import { createShopView } from './ui/shop.mjs';
import { createSpaceView } from './ui/space.mjs';
import { createWalletView } from './ui/wallet.mjs';
import { bindScreenNavigation } from './ui/navigation.mjs';

// Create the shared views before wiring player actions.
const renderWallet = createWalletView();
const renderProgression = createProgressionView();
const collection = createCollectionView();
const main = document.querySelector('main');
mountIslandObjects(main);
const saveStatus = document.querySelector('#save-status');
const breeding = createBreedingView({ onBreed: startBreeding, onHatch: hatchEgg });
const habitat = createHabitatView({
  onPlace: placeResident,
  onCollect: collectProduction,
  onBuild: () => applyHabitatAction(buildSecondHabitat, 'Habitat 2 built.'),
  onUpgrade: () => applyHabitatAction(upgradeFirstHabitat, 'Habitat 1 upgraded.'),
  onPlaceResident: slot => applyHabitatAction(
    (state, now) => placeHabitatResident(state, now, slot), `Parko moved into Habitat ${slot}.`,
  ),
});

const shop = createShopView({ onBuy: purchaseEgg });
// Register navigation after the shop adds its Cosmic Crater shortcut.
const habitatScreen = main.querySelector('#habitat-screen');
const breedingScreen = main.querySelector('#breeding-screen');
const raceScreen = main.querySelector('#races-screen');
const craterScreen = main.querySelector('#crater-screen');
const expeditionScreen = main.querySelector('#expeditions-screen');
const openScreen = bindScreenNavigation(main, syncVisibleUpdates);
const race = createRaceView({ onStart: startRace });

const arena = createArenaView({ onStart: startArena, onTurn: playArenaTurn });

const timeBreaker = createTimeBreakerView({ onSplit: splitToken, onUse: applyToken });

const space = createSpaceView({
  onPlace: () => applySpaceAction(placeCosmicEgg, space.showCraterStatus, 'Cosmic Egg placed.', space.focusCrater),
  onHatch: hatchInCrater,
  onLaunch: entrant => applySpaceAction((state, now) => launchExpedition(state, entrant, now),
    space.showSpaceportStatus, 'Expedition launched.', space.focusSpaceport),
  onClaim: () => applySpaceAction(claimExpedition, space.showSpaceportStatus,
    `Collected ${solarCore.fragments} cosmic fragments.`, space.focusSpaceport),
});

const show = createShowView({ onEnter: enterExhibition });

let storage;
const spaceTimer = createViewTimeout();
const raceTimer = createViewTimeout();
const incubatorTimer = createViewTimeout();
let reservoirTimer;
let pageActive = true;
let game = newGame();

// Load progress saved in the current tab.
try {
  const tabStorage = window.sessionStorage;
  game = loadGame(tabStorage);
  storage = tabStorage;
  saveStatus.textContent = 'Progress is saved in this tab.';
} catch {
  saveStatus.textContent = 'The save is unavailable. Progress will not be saved.';
}

// Use the last known action time for older saves without a clock checkpoint.
const lastKnownTime = Math.max(
  game.clockAt ?? 0,
  game.habitat?.lastAt ?? 0,
  game.race?.startedAt ?? 0,
  game.egg ? game.egg.readyAt - eggIncubationMs(game.egg) : 0,
);
const gameNow = createGameClock(lastKnownTime);

// Save the game state and clock checkpoint for reload.
function persistGame(state) {
  if (storage) {
    try {
      saveGame(storage, { ...state, clockAt: gameNow() });
    } catch {
      storage = undefined;
      saveStatus.textContent = 'Saving failed. New progress will be lost on reload.';
    }
  }
}

// Accept or reject an intent once; render only after this transaction path returns.
function updateGame(action, showError) {
  const previous = game;
  try {
    const next = action(previous);
    persistGame(next);
    game = next;
    return previous;
  } catch (error) {
    showError(error.message);
    return null;
  }
}

// Initialize every view at boot; later refresh only consumers of changed state.
function renderGame(previous) {
  // Domain updates replace changed collections and objects; no second game state is kept.
  const changed = (...fields) => !previous || fields.some(field => previous[field] !== game[field]);
  const collectionChanged = changed('collection');
  const levelChanged = changed('level');
  const slizChanged = changed('sliz');
  const habitatChanged = changed('habitat');
  const eggSlotChanged = !previous || Boolean(previous.egg) !== Boolean(game.egg);
  const habitatPresenceChanged = !previous || Boolean(previous.habitat) !== Boolean(game.habitat);
  const now = gameNow();

  if (!previous || Object.keys(currencies).some(id => currencyBalance(previous, id) !== currencyBalance(game, id))) {
    renderWallet(game);
  }
  if (collectionChanged || levelChanged || changed('xp')) renderProgression(game);
  if (collectionChanged) collection.render(game.collection);
  if (collectionChanged || slizChanged || eggSlotChanged) breeding.render(game, now);
  if (collectionChanged || levelChanged || slizChanged || habitatChanged) habitat.render(game, now);
  if (levelChanged || slizChanged || eggSlotChanged || habitatPresenceChanged) shop.render(game);
  if (collectionChanged || changed('race')) race.render(game, now);
  if (collectionChanged || changed('duel')) arena.render(game);
  if (changed('timeTokens')) timeBreaker.render(game.timeTokens);
  if (changed('craterEgg', 'cosmicFragments')) space.renderCrater(game, now);
  if (collectionChanged || changed('expedition', 'spaceportClaims')) space.renderExpedition(game, now);
  if (collectionChanged || changed('showEntrant', 'showResult')) show.render(game);
  return now;
}

// Start breeding and move focus to the incubator.
function startBreeding(first, second) {
  const previous = updateGame(state => breed(state, first, second, gameNow()), breeding.showStatus);
  if (!previous) return;

  timeBreaker.showUseStatus('');
  breeding.showStatus('Breeding started. The egg is in the incubator.');
  const now = renderGame(previous);
  breeding.focusIncubator();
  scheduleIncubator(false, now);
}

// Buy an egg and take the player to the shared incubator.
function purchaseEgg(offerId) {
  const previous = updateGame(state => buyEgg(state, gameNow(), offerId), message => shop.showStatus(message, offerId));
  if (!previous) return;

  shop.showStatus('');
  timeBreaker.showUseStatus('');
  breeding.showStatus('Egg purchased. It is now in the incubator.');
  renderGame(previous);
  // Navigation synchronizes the newly visible incubator and its timeout.
  openScreen('breeding-screen');
  breeding.focusIncubator();
}

// Save token exchanges before updating both inventory displays.
function splitToken() {
  const previous = updateGame(splitTimeToken, timeBreaker.showSplitStatus);
  if (!previous) return;
  renderGame(previous);
  timeBreaker.showSplitStatus('One whole token was split into two halves.');
}

// Reschedule the incubator from the shortened deadline after spending a token.
function applyToken(type) {
  const now = gameNow();
  const previous = updateGame(state => useTimeToken(state, type, now), timeBreaker.showUseStatus);
  if (!previous) return;
  const previousDeadline = previous.egg.readyAt;

  const reduced = Math.ceil((previousDeadline - game.egg.readyAt) / 1000);
  renderGame(previous);
  scheduleIncubator();
  timeBreaker.showUseStatus(`Incubation shortened by ${reduced} s.`);
  // A token that finishes incubation makes hatching the next keyboard action.
  if (isDeadlineReady(game.egg, now)) breeding.focusHatch();
}

// Hatch the egg and open the collection.
function hatchEgg() {
  const previous = updateGame(state => hatch(state, gameNow()), breeding.showStatus);
  if (!previous) return;

  scheduleIncubator();
  renderGame(previous);
  breeding.showStatus('');
  timeBreaker.showUseStatus('');
  openHatchedCollection();
}

// Place Parko in the habitat and start updating production.
function placeResident() {
  const previous = updateGame(state => placeParko(state, gameNow()), habitat.showStatus);
  if (!previous) return;

  renderGame(previous);
  habitat.focusTitle();
  habitat.showStatus('Parko moved into the habitat.');
  syncReservoirUpdates(false);
}

// Apply habitat construction or placement through the existing save path.
function applyHabitatAction(action, message) {
  const previous = updateGame(state => action(state, gameNow()), habitat.showStatus);
  if (!previous) return;

  renderGame(previous);
  habitat.focusTitle();
  habitat.showStatus(message);
}

// Collect sliz and show how much was added to the balance.
function collectProduction() {
  const previous = updateGame(state => collectSliz(state, gameNow()), habitat.showStatus);
  if (!previous) return;
  const previousBalance = previous.sliz;

  renderGame(previous);
  habitat.showStatus(`Collected: ${game.sliz - previousBalance} sliz.`);
}

// Persist each space action before reporting progress or rewards.
function applySpaceAction(action, showStatus, message, focus) {
  const previous = updateGame(state => action(state, gameNow()), showStatus);
  if (!previous) return false;
  const now = renderGame(previous);
  scheduleSpace(false, now);
  focus?.();
  showStatus(message);
  return true;
}

// Navigate and announce the newly appended snail through one confirmation path.
function openHatchedCollection() {
  openScreen('collection-screen');
  collection.showStatus(`${game.collection.at(-1)} was added to your collection!`);
}

// Confirm the cosmic hatch through the same collection view as regular eggs.
function hatchInCrater() {
  if (!applySpaceAction(hatchCosmicEgg, space.showCraterStatus, '')) return;
  openHatchedCollection();
}

// Each timed view owns one replaceable timeout and rejects a stale callback.
function createViewTimeout() {
  let handle;
  function cancel() {
    if (handle !== undefined) clearTimeout(handle);
    handle = undefined;
  }
  return {
    cancel,
    schedule(callback, delay) {
      cancel();
      const timer = setTimeout(() => {
        if (handle !== timer) return;
        handle = undefined;
        callback();
      }, delay);
      handle = timer;
    },
  };
}

// A state render may have already refreshed the visible space panel at this time.
function scheduleSpace(refresh = true, now = gameNow()) {
  spaceTimer.cancel();
  let delay;
  if (isVisible(craterScreen)) {
    if (refresh) space.renderCrater(game, now);
    if (remainingMs(game.craterEgg, now) > 0) delay = 1000;
  } else if (isVisible(expeditionScreen)) {
    if (refresh) space.renderExpedition(game, now);
    if (remainingMs(game.expedition, now) > 0) delay = 1000;
    else if (weeklyFragmentClaims(game, now) > 0) delay = nextFragmentWeekAt(now) - now;
  }
  if (delay !== undefined) spaceTimer.schedule(scheduleSpace, delay);
}

// Submit the local exhibition entry and persist its rewards.
function enterExhibition(entrant) {
  const previous = updateGame(state => enterShow(state, entrant, gameNow()), show.showStatus);
  if (!previous) return;
  show.showStatus('');
  renderGame(previous);
}

// Open a training duel and save the selected participant.
function startArena(entrant) {
  const previous = updateGame(state => startDuel(state, entrant), arena.showStatus);
  if (!previous) return;

  arena.showStatus('');
  renderGame(previous);
  arena.focusTitle();
}

// Save each completed turn before showing the opponent's response.
function playArenaTurn(move) {
  const previous = updateGame(state => playDuelTurn(state, move), arena.showStatus);
  if (!previous) return;

  arena.showStatus('');
  renderGame(previous);
  if (arenaOutcome(game.duel)) arena.focusTitle();
}

// Start a training run; its existing scheduler owns the timed race display.
function startRace(entrant) {
  if (!updateGame(state => startTraining(state, entrant, gameNow()), race.showStatus)) return;

  race.showStatus('');
  race.focusTitle();
  scheduleRace();
}

// Refresh the race only while its screen is visible; elapsed time stays in the domain.
function scheduleRace() {
  raceTimer.cancel();
  if (isVisible(raceScreen) && race.render(game, gameNow())) {
    raceTimer.schedule(scheduleRace, 250);
  }
}

// Stop visual updates without changing the production clock or saved state.
function stopReservoirUpdates() {
  clearInterval(reservoirTimer);
  reservoirTimer = undefined;
}

// Keep one reservoir timer only while the habitat screen is visible.
function syncReservoirUpdates(refresh = true) {
  if (!game.habitat || !isVisible(habitatScreen)) {
    stopReservoirUpdates();
    return;
  }
  if (refresh) habitat.renderReserve(game.habitat, gameNow());
  if (reservoirTimer === undefined) {
    reservoirTimer = setInterval(() => {
      if (!isVisible(habitatScreen)) {
        stopReservoirUpdates();
        return;
      }
      habitat.renderReserve(game.habitat, gameNow());
    }, 1000);
  }
}

// Reschedule the visible egg; a state render can supply the same time snapshot.
function scheduleIncubator(refresh = true, now = gameNow()) {
  incubatorTimer.cancel();
  const egg = game.egg;
  if (!isVisible(breedingScreen) || !egg) return;

  const remaining = remainingMs(egg, now);
  if (refresh) breeding.renderIncubator(egg, now);
  if (remaining > 0) {
    incubatorTimer.schedule(() => {
      if (game.egg === egg) scheduleIncubator();
    }, Math.min(remaining, 1000));
  }
}

// Keep presentation work tied to the existing navigation and page lifecycle.
function isVisible(screen) {
  return pageActive && !document.hidden && !screen.hidden;
}

function syncVisibleUpdates() {
  syncReservoirUpdates();
  scheduleIncubator();
  scheduleRace();
  scheduleSpace();
}

// Save elapsed time on reload even when no new action was taken.
document.addEventListener('visibilitychange', syncVisibleUpdates);
window.addEventListener('pageshow', () => {
  pageActive = true;
  syncVisibleUpdates();
});
window.addEventListener('pagehide', () => {
  pageActive = false;
  syncVisibleUpdates();
  if (game.egg || game.habitat || game.race || game.craterEgg || game.expedition) persistGame(game);
});

renderGame();
syncVisibleUpdates();

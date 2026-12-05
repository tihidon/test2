import { arenaOutcome, playDuelTurn, startDuel } from './game/arena.mjs';
import { breed, buyEgg, eggIncubationMs, hatch, newGame } from './game/game.mjs';
import { createGameClock } from './game/clock.mjs';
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
let spaceTimer;
let raceTimer;
let incubatorTimer;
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

// Apply the new state after a successful action.
function updateGame(next) {
  persistGame(next);
  game = next;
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
  if (!previous) {
    space.render(game, now);
  } else {
    if (changed('craterEgg', 'cosmicFragments')) space.renderCrater(game, now);
    if (collectionChanged || changed('expedition', 'spaceportClaims')) space.renderExpedition(game, now);
  }
  if (collectionChanged || changed('showEntrant', 'showResult')) show.render(game);
}

// Start breeding and move focus to the incubator.
function startBreeding(first, second) {
  const previous = game;
  try {
    updateGame(breed(game, first, second, gameNow()));
  } catch (error) {
    breeding.showStatus(error.message);
    return;
  }

  timeBreaker.showUseStatus('');
  breeding.showStatus('Breeding started. The egg is in the incubator.');
  renderGame(previous);
  breeding.focusIncubator();
  scheduleIncubator();
}

// Buy an egg and take the player to the shared incubator.
function purchaseEgg(offerId) {
  const previous = game;
  try {
    updateGame(buyEgg(game, gameNow(), offerId));
  } catch (error) {
    shop.showStatus(error.message);
    return;
  }

  timeBreaker.showUseStatus('');
  breeding.showStatus('Egg purchased. It is now in the incubator.');
  renderGame(previous);
  openScreen('breeding-screen');
  breeding.focusIncubator();
  scheduleIncubator();
}

// Save token exchanges before updating both inventory displays.
function splitToken() {
  const previous = game;
  try {
    updateGame(splitTimeToken(game));
  } catch (error) {
    timeBreaker.showSplitStatus(error.message);
    return;
  }
  renderGame(previous);
  timeBreaker.showSplitStatus('One whole token was split into two halves.');
}

// Reschedule the incubator from the shortened deadline after spending a token.
function applyToken(type) {
  const previous = game;
  const now = gameNow();
  const previousDeadline = previous.egg?.readyAt;
  try {
    updateGame(useTimeToken(game, type, now));
  } catch (error) {
    timeBreaker.showUseStatus(error.message);
    return;
  }

  const reduced = Math.ceil((previousDeadline - game.egg.readyAt) / 1000);
  renderGame(previous);
  scheduleIncubator();
  timeBreaker.showUseStatus(`Incubation shortened by ${reduced} s.`);
  // A token that finishes incubation makes hatching the next keyboard action.
  if (game.egg.readyAt <= now) breeding.focusHatch();
}

// Hatch the egg and open the collection.
function hatchEgg() {
  const previous = game;
  try {
    updateGame(hatch(game, gameNow()));
  } catch (error) {
    breeding.showStatus(error.message);
    return;
  }

  scheduleIncubator();
  renderGame(previous);
  breeding.showStatus('');
  timeBreaker.showUseStatus('');
  openScreen('collection-screen');
  collection.showStatus(`${game.collection.at(-1)} was added to your collection!`);
}

// Place Parko in the habitat and start updating production.
function placeResident() {
  const previous = game;
  try {
    updateGame(placeParko(game, gameNow()));
  } catch (error) {
    habitat.showStatus(error.message);
    return;
  }

  renderGame(previous);
  habitat.focusTitle();
  habitat.showStatus('Parko moved into the habitat.');
  syncReservoirUpdates();
}

// Apply habitat construction or placement through the existing save path.
function applyHabitatAction(action, message) {
  const previous = game;
  try {
    updateGame(action(game, gameNow()));
  } catch (error) {
    habitat.showStatus(error.message);
    return;
  }

  renderGame(previous);
  habitat.focusTitle();
  habitat.showStatus(message);
}

// Collect sliz and show how much was added to the balance.
function collectProduction() {
  const previous = game;
  const previousBalance = previous.sliz;
  try {
    updateGame(collectSliz(game, gameNow()));
  } catch (error) {
    habitat.showStatus(error.message);
    return;
  }

  renderGame(previous);
  habitat.showStatus(`Collected: ${game.sliz - previousBalance} sliz.`);
}

// Persist each space action before reporting progress or rewards.
function applySpaceAction(action, showStatus, message, focus) {
  const previous = game;
  try {
    updateGame(action(game, gameNow()));
  } catch (error) {
    showStatus(error.message);
    return false;
  }
  renderGame(previous);
  scheduleSpace();
  focus?.();
  showStatus(message);
  return true;
}

function hatchInCrater() {
  if (!applySpaceAction(hatchCosmicEgg, space.showCraterStatus, '')) return;
  openScreen('collection-screen');
  collection.showStatus(`${game.collection.at(-1)} was added to your collection!`);
}

// Refresh only the visible space screen, including its idle weekly rollover.
function scheduleSpace() {
  clearTimeout(spaceTimer);
  spaceTimer = undefined;
  const now = gameNow();
  let delay;
  if (isVisible(craterScreen)) {
    if (space.renderCrater(game, now)) delay = 1000;
  } else if (isVisible(expeditionScreen)) {
    if (space.renderExpedition(game, now)) delay = 1000;
    else if (weeklyFragmentClaims(game, now) > 0) delay = nextFragmentWeekAt(now) - now;
  }
  if (delay !== undefined) {
    const timer = setTimeout(() => {
      if (spaceTimer === timer) scheduleSpace();
    }, delay);
    spaceTimer = timer;
  }
}

// Submit the local exhibition entry and persist its rewards.
function enterExhibition(entrant) {
  const previous = game;
  try {
    updateGame(enterShow(game, entrant, gameNow()));
  } catch (error) {
    show.showStatus(error.message);
    return;
  }
  show.showStatus('');
  renderGame(previous);
}

// Open a training duel and save the selected participant.
function startArena(entrant) {
  const previous = game;
  try {
    updateGame(startDuel(game, entrant));
  } catch (error) {
    arena.showStatus(error.message);
    return;
  }

  arena.showStatus('');
  renderGame(previous);
  arena.focusTitle();
}

// Save each completed turn before showing the opponent's response.
function playArenaTurn(move) {
  const previous = game;
  try {
    updateGame(playDuelTurn(game, move));
  } catch (error) {
    arena.showStatus(error.message);
    return;
  }

  arena.showStatus('');
  renderGame(previous);
  if (arenaOutcome(game.duel)) arena.focusTitle();
}

// Start a training run; its existing scheduler owns the timed race display.
function startRace(entrant) {
  try {
    updateGame(startTraining(game, entrant, gameNow()));
  } catch (error) {
    race.showStatus(error.message);
    return;
  }

  race.showStatus('');
  race.focusTitle();
  scheduleRace();
}

// Refresh the race only while its screen is visible; elapsed time stays in the domain.
function scheduleRace() {
  clearTimeout(raceTimer);
  raceTimer = undefined;
  if (isVisible(raceScreen) && race.render(game, gameNow())) {
    const timer = setTimeout(() => {
      if (raceTimer === timer) scheduleRace();
    }, 250);
    raceTimer = timer;
  }
}

// Stop visual updates without changing the production clock or saved state.
function stopReservoirUpdates() {
  clearInterval(reservoirTimer);
  reservoirTimer = undefined;
}

// Keep one reservoir timer only while the habitat screen is visible.
function syncReservoirUpdates() {
  if (!game.habitat || !isVisible(habitatScreen)) {
    stopReservoirUpdates();
    return;
  }
  habitat.renderReserve(game.habitat, gameNow());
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

// Replace pending refreshes and reject a callback from an earlier schedule.
function scheduleIncubator() {
  clearTimeout(incubatorTimer);
  incubatorTimer = undefined;
  const egg = game.egg;
  if (!isVisible(breedingScreen) || !egg) return;

  const now = gameNow();
  const remaining = egg.readyAt - now;
  breeding.renderIncubator(egg, now);
  if (remaining > 0) {
    const timer = setTimeout(() => {
      if (incubatorTimer === timer && game.egg === egg) scheduleIncubator();
    }, Math.min(remaining, 1000));
    incubatorTimer = timer;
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

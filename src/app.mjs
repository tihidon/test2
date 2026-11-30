import { breed, hatch, newGame, recipe } from './game/game.mjs';
import { createGameClock } from './game/clock.mjs';
import { collectSliz, placeParko } from './game/habitat.mjs';
import { loadGame, saveGame } from './storage/save.mjs';
import { createBreedingView } from './ui/breeding.mjs';
import { createCollectionView } from './ui/collection.mjs';
import { mountFacilityScreens } from './ui/facilities.mjs';
import { createHabitatView } from './ui/habitat.mjs';
import { bindScreenNavigation } from './ui/navigation.mjs';

const balance = document.querySelector('#balance');
const collection = createCollectionView();
const main = document.querySelector('main');
mountFacilityScreens(main);
const openScreen = bindScreenNavigation(main);
const saveStatus = document.querySelector('#save-status');
const breeding = createBreedingView({ onBreed: startBreeding, onHatch: hatchEgg });
const habitat = createHabitatView({ onPlace: placeResident, onCollect: collectProduction });

let storage;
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
  game.egg ? game.egg.readyAt - recipe.incubationMs : 0,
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

// Refresh the balance, collection and game screens.
function renderGame() {
  balance.textContent = `${game.sliz} sliz`;
  collection.render(game.collection);
  const now = gameNow();
  breeding.render(game, now);
  habitat.render(game, now);
}

// Start breeding and move focus to the incubator.
function startBreeding(first, second) {
  try {
    updateGame(breed(game, first, second, gameNow()));
  } catch (error) {
    breeding.showStatus(error.message);
    return;
  }

  breeding.showStatus('Breeding started. The egg is in the incubator.');
  renderGame();
  breeding.focusIncubator();
  scheduleIncubator();
}

// Hatch the egg and open the collection.
function hatchEgg() {
  try {
    updateGame(hatch(game, gameNow()));
  } catch (error) {
    breeding.showStatus(error.message);
    return;
  }

  renderGame();
  breeding.showStatus('');
  openScreen('collection-screen');
  collection.showStatus(`${recipe.offspring} was added to your collection!`);
}

// Place Parko in the habitat and start updating production.
function placeResident() {
  try {
    updateGame(placeParko(game, gameNow()));
  } catch (error) {
    habitat.showStatus(error.message);
    return;
  }

  renderGame();
  habitat.focusTitle();
  habitat.showStatus('Parko moved into the habitat.');
  startReservoirUpdates();
}

// Collect sliz and show how much was added to the balance.
function collectProduction() {
  const previousBalance = game.sliz;
  try {
    updateGame(collectSliz(game, gameNow()));
  } catch (error) {
    habitat.showStatus(error.message);
    return;
  }

  renderGame();
  habitat.showStatus(`Collected: ${game.sliz - previousBalance} sliz.`);
}

// Refresh the reservoir display and announce when the egg is ready.
function startReservoirUpdates() {
  setInterval(() => habitat.renderReserve(game.habitat, gameNow()), 1000);
}

function scheduleIncubator() {
  if (!game.egg) return;

  const now = gameNow();
  const remaining = game.egg.readyAt - now;
  if (remaining <= 0) {
    breeding.renderIncubator(game.egg, now);
    return;
  }
  setTimeout(scheduleIncubator, Math.min(remaining, recipe.incubationMs));
}

// Save elapsed time on reload even when no new action was taken.
window.addEventListener('pagehide', () => {
  if (game.egg || game.habitat) persistGame(game);
});

renderGame();
if (game.habitat) startReservoirUpdates();
scheduleIncubator();

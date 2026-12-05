import { recipe } from '../game/game.mjs';
import {
  availableSliz, buildHabitatBlock, firstHabitatCapacity, firstHabitatUpgrade, habitatProduction,
  nextHabitatResident, placeParkoBlock, reservoirCapacity, secondHabitat, upgradeHabitatBlock,
} from '../game/habitat.mjs';

// Controls for moving a snail into the habitat and collecting sliz.
export function createHabitatView({ onPlace, onCollect, onBuild, onUpgrade, onPlaceResident }) {
  const panel = document.querySelector('#habitat-screen');
  const title = panel.querySelector('#habitat-title');
  const resident = panel.querySelector('#habitat-resident');
  const rate = panel.querySelector('#habitat-rate');
  const reserve = panel.querySelector('#habitat-reserve');
  const placeButton = panel.querySelector('#place-parko');
  const collectButton = panel.querySelector('#collect-sliz');
  const construction = panel.querySelector('#habitat-construction');
  const buildButton = panel.querySelector('#build-habitat');
  const upgrade = panel.querySelector('#upgrade-habitat');
  const upgradeDetails = panel.querySelector('#habitat-upgrade-details');
  const placeFirstButton = panel.querySelector('#place-first-resident');
  const placeSecondButton = panel.querySelector('#place-second-resident');
  const status = panel.querySelector('#habitat-status');
  const numbers = new Intl.NumberFormat('en');

  placeButton.addEventListener('click', onPlace);
  collectButton.addEventListener('click', onCollect);
  buildButton.addEventListener('click', onBuild);
  upgrade.addEventListener('click', onUpgrade);
  placeFirstButton.addEventListener('click', () => onPlaceResident(1));
  placeSecondButton.addEventListener('click', () => onPlaceResident(2));

  // Explain the build requirements or show occupancy after construction.
  function renderConstruction(game) {
    const residents = game.habitat?.secondResidents;
    buildButton.hidden = Boolean(residents);
    buildButton.disabled = Boolean(buildHabitatBlock(game));
    const canPlace = nextHabitatResident(game, 2) !== -1;
    placeSecondButton.hidden = !canPlace;
    construction.textContent = residents
      ? `Habitat Level 1 · ${residents.length} / ${secondHabitat.capacity} slots occupied.`
        + (!canPlace && residents.length < secondHabitat.capacity ? ' Hatch another Parko to fill an open slot.' : '')
      : `Requires player Level ${secondHabitat.level}, Parko in Habitat 1 and ${numbers.format(secondHabitat.price)} sliz.`;
  }

  // Show occupied slots and explain the starter habitat upgrade.
  function renderUpgrade(game) {
    const { habitat } = game;
    const level = habitat?.firstLevel ?? 1;
    const occupied = habitat ? 1 + (habitat.firstResidents?.length ?? 0) : 0;
    const { level: requiredLevel, habitatLevel, price, bonusPercent } = firstHabitatUpgrade;
    upgrade.hidden = !habitat || level === habitatLevel;
    upgrade.disabled = Boolean(upgradeHabitatBlock(game));
    placeFirstButton.hidden = nextHabitatResident(game, 1) === -1;
    const occupancy = `Habitat Level ${level} · ${occupied} / ${firstHabitatCapacity(habitat)} slots occupied.`;
    const details = level === habitatLevel ? ` Production +${bonusPercent}%.`
      : ` Upgrade at player Level ${requiredLevel} for ${numbers.format(price)} sliz.`;
    upgradeDetails.textContent = occupancy + details;
  }

  // Show the current reserve and reservoir capacity.
  function renderReserve(habitat, now) {
    const amount = availableSliz(habitat, now);
    const label = `${numbers.format(amount)} / ${numbers.format(reservoirCapacity(habitat))} sliz`;
    if (reserve.textContent !== label) reserve.textContent = label;
  }

  return {
    render(game, now) {
      const occupied = Boolean(game.habitat);
      const hasParko = game.collection.includes(recipe.offspring);
      resident.textContent = occupied ? 'Parko lives here.'
        : hasParko ? 'The habitat is ready for Parko.' : 'Hatch Parko to populate the habitat.';
      rate.textContent = `${numbers.format(habitatProduction(game.habitat))} sliz/s`;
      placeButton.hidden = Boolean(placeParkoBlock(game));
      collectButton.hidden = !occupied;
      renderUpgrade(game);
      renderConstruction(game);
      renderReserve(game.habitat, now);
    },
    renderReserve,
    showStatus(message) {
      status.textContent = message;
    },
    focusTitle() {
      title.focus();
    },
  };
}

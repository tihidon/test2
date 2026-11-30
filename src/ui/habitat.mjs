import { recipe } from '../game/game.mjs';
import { availableSliz, productionRate, reservoirCapacity } from '../game/habitat.mjs';

// Controls for moving a snail into the habitat and collecting sliz.
export function createHabitatView({ onPlace, onCollect }) {
  const panel = document.querySelector('#habitat-screen');
  const title = panel.querySelector('#habitat-title');
  const resident = panel.querySelector('#habitat-resident');
  const rate = panel.querySelector('#habitat-rate');
  const reserve = panel.querySelector('#habitat-reserve');
  const placeButton = panel.querySelector('#place-parko');
  const collectButton = panel.querySelector('#collect-sliz');
  const status = panel.querySelector('#habitat-status');
  const numbers = new Intl.NumberFormat('en');

  placeButton.addEventListener('click', onPlace);
  collectButton.addEventListener('click', onCollect);

  // Show the current reserve and reservoir capacity.
  function renderReserve(habitat, now) {
    const amount = availableSliz(habitat, now);
    const label = `${numbers.format(amount)} / ${numbers.format(reservoirCapacity)} sliz`;
    if (reserve.textContent !== label) reserve.textContent = label;
  }

  return {
    render(game, now) {
      const occupied = Boolean(game.habitat);
      const hasParko = game.collection.includes(recipe.offspring);
      resident.textContent = occupied ? 'Parko lives here.'
        : hasParko ? 'The habitat is ready for Parko.' : 'Hatch Parko to populate the habitat.';
      rate.textContent = `${numbers.format(occupied ? productionRate : 0)} sliz/s`;
      placeButton.hidden = occupied || !hasParko;
      collectButton.hidden = !occupied;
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

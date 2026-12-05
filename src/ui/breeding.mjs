import { remainingMs } from '../game/clock.mjs';
import { breedingBlock, recipe } from '../game/game.mjs';
import { createSnailSelects, selectedSnail } from './snail-select.mjs';
import { setViewProperty } from './view-properties.mjs';

// Controls for parent selection, breeding and hatching.
export function createBreedingView({ onBreed, onHatch }) {
  const breeding = document.querySelector('#breeding');
  const firstParent = breeding.querySelector('[name="first"]');
  const secondParent = breeding.querySelector('[name="second"]');
  const breedButton = breeding.querySelector('#breed');
  const status = breeding.querySelector('#status');
  const incubator = document.querySelector('#incubator');
  const incubatorTitle = document.querySelector('#incubator-title');
  const hatchButton = document.querySelector('#hatch');

  const renderParents = createSnailSelects([firstParent, secondParent]);
  breeding.querySelector('#cost').textContent = `Breeding cost · ${recipe.price} sliz`;
  breeding.addEventListener('change', () => {
    if (!breedButton.disabled) status.textContent = '';
  });
  breedButton.addEventListener('click', () => onBreed(selectedSnail(firstParent), selectedSnail(secondParent)));
  hatchButton.addEventListener('click', onHatch);

  // Show readiness and reveal the hatch button.
  function renderIncubator(egg, now) {
    const seconds = Math.ceil(remainingMs(egg, now) / 1000);
    const ready = Boolean(egg && seconds === 0);
    const wasHidden = hatchButton.hidden;
    setViewProperty(hatchButton, 'hidden', !ready);
    setViewProperty(incubator, 'textContent', ready
      ? 'The egg is ready to hatch.'
      : egg ? `Hatches in ${seconds} s.` : 'The incubator is empty.');
    if (ready && wasHidden) status.textContent = incubator.textContent;
  }

  return {
    render(game, now) {
      renderParents(game.collection);
      setViewProperty(breedButton, 'disabled', Boolean(breedingBlock(game)));
      renderIncubator(game.egg, now);
    },
    renderIncubator,
    showStatus(message) {
      status.textContent = message;
    },
    focusIncubator() {
      incubatorTitle.focus();
    },
    focusHatch() {
      hatchButton.focus();
    },
  };
}

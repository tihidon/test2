import { recipe } from '../game/game.mjs';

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

  for (const select of [firstParent, secondParent]) {
    select.add(new Option('Choose a snail', ''));
    for (const parent of recipe.parents) select.add(new Option(parent, parent));
  }
  breeding.querySelector('#cost').textContent = `Breeding cost · ${recipe.price} sliz`;
  breeding.addEventListener('change', () => {
    if (!breedButton.disabled) status.textContent = '';
  });
  breedButton.addEventListener('click', () => onBreed(firstParent.value, secondParent.value));
  hatchButton.addEventListener('click', onHatch);

  // Show readiness and reveal the hatch button.
  function renderIncubator(egg, now) {
    const ready = Boolean(egg && now >= egg.readyAt);
    const wasHidden = hatchButton.hidden;
    hatchButton.hidden = !ready;
    incubator.textContent = ready
      ? 'The egg is ready to hatch.'
      : egg ? 'The egg is in the incubator.' : 'The incubator is empty.';
    if (ready && wasHidden) status.textContent = incubator.textContent;
  }

  return {
    render(game, now) {
      const completed = game.collection.includes(recipe.offspring);
      breedButton.disabled = completed || Boolean(game.egg) || game.sliz < recipe.price;
      renderIncubator(game.egg, now);
    },
    renderIncubator,
    showStatus(message) {
      status.textContent = message;
    },
    focusIncubator() {
      incubatorTitle.focus();
    },
  };
}

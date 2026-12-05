import { lastShowReward, showBeauty } from '../game/show.mjs';
import { createSnailSelects, selectedSnail, snailOptionLabel } from './snail-select.mjs';
import { setViewProperty } from './view-properties.mjs';

// Preview the entrant and show the persisted placement and reward.
export function createShowView({ onEnter }) {
  const panel = document.querySelector('#pageant-screen');
  const entrant = panel.querySelector('#show-entrant');
  const preview = panel.querySelector('#show-preview');
  const result = panel.querySelector('#show-result');
  const rewards = panel.querySelector('#show-rewards');
  const status = panel.querySelector('#show-status');
  const renderEntrants = createSnailSelects([entrant]);
  let collection = [];

  function renderPreview() {
    const beauty = showBeauty(collection[selectedSnail(entrant)]);
    setViewProperty(preview, 'textContent', beauty === null ? 'Choose a snail to preview its beauty.' : `Base beauty: ${beauty}`);
  }

  entrant.addEventListener('change', () => {
    status.textContent = '';
    renderPreview();
  });
  panel.querySelector('#enter-show').addEventListener('click', () => onEnter(selectedSnail(entrant)));

  return {
    render(game) {
      collection = game.collection;
      renderEntrants(collection);
      renderPreview();
      const last = game.showResult;
      let message = 'No entry yet.';
      if (game.showEntrant !== undefined) {
        const name = snailOptionLabel(entrant, game.showEntrant);
        message = last ? `Last entry: ${name} · Score: ${last.score} · Place: ${last.place}/4`
          : `Last practice entry: ${name}`;
      }
      setViewProperty(result, 'textContent', message);
      const reward = last && lastShowReward(last);
      setViewProperty(rewards, 'textContent', reward ? `Reward: ${reward.diamonds} diamonds · ${reward.dust} stardust · ${reward.xp} XP` : '');
    },
    showStatus(message) {
      status.textContent = message;
    },
  };
}

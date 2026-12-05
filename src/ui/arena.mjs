import { arenaOutcome, arenaTraining } from '../game/arena.mjs';
import { createSnailSelects, lockSnailSelect, selectedSnail, snailOptionLabel } from './snail-select.mjs';
import { setViewProperty } from './view-properties.mjs';

// Show the current duel and send move requests to the application.
export function createArenaView({ onStart, onTurn }) {
  const panel = document.querySelector('#arena-screen');
  const title = panel.querySelector('#arena-title');
  const entrant = panel.querySelector('#arena-entrant');
  const start = panel.querySelector('#arena-start');
  const moves = panel.querySelector('#arena-moves');
  const stats = panel.querySelector('#arena-stats');
  const result = panel.querySelector('#arena-result');
  const status = panel.querySelector('#arena-status');
  const renderEntrants = createSnailSelects([entrant]);

  start.addEventListener('click', () => onStart(selectedSnail(entrant)));
  for (const button of moves.querySelectorAll('button')) {
    button.addEventListener('click', () => onTurn(button.dataset.arenaMove));
  }

  return {
    render(game) {
      renderEntrants(game.collection);
      const duel = game.duel;
      const outcome = duel && arenaOutcome(duel);
      const active = Boolean(duel && !outcome);
      lockSnailSelect(entrant, duel, active);
      setViewProperty(start, 'disabled', active);
      setViewProperty(moves, 'hidden', !active);
      if (duel) {
        setViewProperty(stats, 'textContent', `${snailOptionLabel(entrant, duel.entrant)}: ${duel.playerHp} HP · Opponent: ${duel.opponentHp} HP · Energy: ${duel.energy}/${arenaTraining.maxEnergy}`);
      }
      if (outcome || !duel) {
        setViewProperty(result, 'textContent', outcome === 'win' ? 'Training won.'
          : outcome === 'loss' ? 'Training lost.' : 'Choose a snail to start training.');
      } else {
        setViewProperty(result, 'textContent', 'Choose your next move.');
      }
    },
    showStatus(message) {
      status.textContent = message;
    },
    focusTitle() {
      title.focus();
    },
  };
}

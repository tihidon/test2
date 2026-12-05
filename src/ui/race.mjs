import { raceElapsed, trainingTrack } from '../game/race.mjs';
import { createSnailSelects, lockSnailSelect, selectedSnail, snailOptionLabel } from './snail-select.mjs';
import { setViewProperty } from './view-properties.mjs';

// Draw the training run and expose player intent through native controls.
export function createRaceView({ onStart }) {
  const screen = document.querySelector('#races-screen');
  const entrant = screen.querySelector('#race-entrant');
  const start = screen.querySelector('#race-start');
  const title = screen.querySelector('#races-title');
  const progress = screen.querySelector('#race-progress');
  const result = screen.querySelector('#race-result');
  const status = screen.querySelector('#race-status');
  const renderEntrants = createSnailSelects([entrant]);

  screen.querySelector('#race-track').textContent = trainingTrack.name;
  progress.max = trainingTrack.durationMs;
  start.addEventListener('click', () => onStart(selectedSnail(entrant)));

  return {
    render(game, now) {
      renderEntrants(game.collection);
      const elapsed = game.race ? raceElapsed(game.race, now) : 0;
      const running = Boolean(game.race && elapsed < trainingTrack.durationMs);
      setViewProperty(start, 'disabled', running);
      lockSnailSelect(entrant, game.race, running);
      setViewProperty(progress, 'value', elapsed);

      const name = game.race && snailOptionLabel(entrant, game.race.entrant);
      const message = running ? `${name} is racing.`
        : name ? `${name} finished in ${elapsed / 1000} s.` : 'Choose a snail to start training.';
      setViewProperty(result, 'textContent', message);
      return running;
    },
    showStatus(message) {
      status.textContent = message;
    },
    focusTitle() {
      title.focus();
    },
  };
}

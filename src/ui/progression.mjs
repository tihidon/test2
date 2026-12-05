import { levelProgress } from '../game/progression.mjs';
import { setViewProperty } from './view-properties.mjs';

// Show level progress without changing the save or awarding XP from the UI.
export function createProgressionView() {
  const output = document.querySelector('#level-progress');

  return game => {
    const { level, xp, required, missingSpecies } = levelProgress(game);
    const progress = required === null ? 'Max level' : `${xp} / ${required} XP`;
    const gate = missingSpecies && xp >= required ? ` · Discover ${missingSpecies} more species` : '';
    const text = `Level ${level} · ${progress}${gate}`;
    setViewProperty(output, 'textContent', text);
  };
}

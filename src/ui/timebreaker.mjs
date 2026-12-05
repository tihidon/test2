import { tokenReductionMs } from '../game/timebreaker.mjs';
import { setViewProperty } from './view-properties.mjs';

// Show the shared token inventory in the workshop and the incubator.
export function createTimeBreakerView({ onSplit, onUse }) {
  const panel = document.querySelector('#timebreaker-screen');
  const split = panel.querySelector('#split-token');
  const workshopStatus = panel.querySelector('#timebreaker-status');
  const inventory = panel.querySelector('#time-token-inventory');
  const incubatorInventory = document.querySelector('#incubator-token-inventory');
  const incubatorStatus = document.querySelector('#incubator-token-status');

  split.addEventListener('click', onSplit);
  for (const button of document.querySelectorAll('[data-use-time-token]')) {
    const type = button.dataset.useTimeToken;
    button.textContent = `Use ${type} token (−${tokenReductionMs[type] / 1000} s)`;
    button.addEventListener('click', () => onUse(type));
  }

  return {
    render({ whole, half }) {
      const text = `Whole tokens: ${whole} · Half tokens: ${half}`;
      setViewProperty(inventory, 'textContent', text);
      setViewProperty(incubatorInventory, 'textContent', text);
    },
    showSplitStatus(message) {
      workshopStatus.textContent = message;
    },
    showUseStatus(message) {
      incubatorStatus.textContent = message;
    },
  };
}

import { cosmicEgg, fragmentCount } from '../game/crater.mjs';
import { solarCore, weeklyFragmentClaims } from '../game/spaceport.mjs';
import { createSnailSelects, selectedSnail, snailOptionLabel } from './snail-select.mjs';

// Display long waits in days and clock time, with a seconds fallback.
function waitingTime(ms) {
  const seconds = Math.ceil(ms / 1000);
  if (seconds < 60) return `${seconds} s`;

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  const clock = [hours, minutes, seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
  return days ? `${days} d ${clock}` : clock;
}

// Render the crater and spaceport against the same game time.
export function createSpaceView({ onPlace, onHatch, onLaunch, onClaim }) {
  const craterTitle = document.querySelector('#crater-title');
  const spaceportTitle = document.querySelector('#expeditions-title');
  const fragments = document.querySelector('#cosmic-fragments');
  const craterProgress = document.querySelector('#crater-progress');
  const place = document.querySelector('#place-cosmic-egg');
  const hatch = document.querySelector('#hatch-cosmic-egg');
  const launch = document.querySelector('#launch-expedition');
  const claim = document.querySelector('#claim-expedition');
  const entrant = document.querySelector('#expedition-entrant');
  const expeditionProgress = document.querySelector('#expedition-progress');
  const weekly = document.querySelector('#expedition-weekly');
  const craterStatus = document.querySelector('#crater-status');
  const spaceportStatus = document.querySelector('#spaceport-status');
  const renderEntrants = createSnailSelects([entrant]);

  place.textContent = `Place Cosmic Egg · ${cosmicEgg.price} fragments`;
  place.addEventListener('click', onPlace);
  hatch.addEventListener('click', onHatch);
  launch.addEventListener('click', () => onLaunch(selectedSnail(entrant)));
  claim.addEventListener('click', onClaim);

  // The two panels share domain data but can refresh independently.
  function renderCrater(game, now) {
    const craterWait = game.craterEgg ? Math.max(0, game.craterEgg.readyAt - now) : 0;
    fragments.textContent = `Cosmic fragments: ${fragmentCount(game)} / ${cosmicEgg.price}`;
    craterProgress.textContent = craterWait ? `Hatches in ${waitingTime(craterWait)}.`
      : game.craterEgg ? 'The cosmic egg is ready.' : 'The crater slot is empty.';
    place.hidden = Boolean(game.craterEgg);
    hatch.hidden = !game.craterEgg || craterWait > 0;
    return craterWait > 0;
  }

  function renderExpedition(game, now) {
    renderEntrants(game.collection);
    const expeditionWait = game.expedition ? Math.max(0, game.expedition.readyAt - now) : 0;
    if (game.expedition) entrant.value = String(game.expedition.entrant);
    entrant.disabled = Boolean(game.expedition);
    launch.hidden = Boolean(game.expedition);
    claim.hidden = !game.expedition || expeditionWait > 0;
    const name = game.expedition && snailOptionLabel(entrant, game.expedition.entrant);
    expeditionProgress.textContent = expeditionWait ? `${name} returns in ${waitingTime(expeditionWait)}.`
      : name ? `${name} has returned from Solar Core.` : 'No expedition is active.';
    weekly.textContent = `Weekly claims: ${weeklyFragmentClaims(game, now)} / ${solarCore.weeklyClaims} · ${solarCore.fragments} fragments per claim.`;
    return expeditionWait > 0;
  }

  return {
    render(game, now) {
      const craterRunning = renderCrater(game, now);
      const expeditionRunning = renderExpedition(game, now);
      return craterRunning || expeditionRunning;
    },
    renderCrater,
    renderExpedition,
    focusCrater() {
      craterTitle.focus();
    },
    focusSpaceport() {
      spaceportTitle.focus();
    },
    showCraterStatus(message) {
      craterStatus.textContent = message;
    },
    showSpaceportStatus(message) {
      spaceportStatus.textContent = message;
    },
  };
}

import { setViewProperty } from './view-properties.mjs';

// Use one native navigation control contract for dynamically mounted destinations.
export function createScreenButton(label, destination) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.dataset.openScreen = destination;
  button.setAttribute('aria-controls', destination);
  return button;
}

// Open screens from the menu, the island or a successful hatch.
export function bindScreenNavigation(root, onScreenChange = () => {}) {
  const screens = [...root.querySelectorAll('[data-screen]')];
  const menuButtons = root.querySelectorAll('.game-menu [data-open-screen]');

  let islandMarker;
  const island = root.querySelector('#island-screen');

  function openScreen(id, trigger) {
    const destination = screens.find(screen => screen.id === id);
    if (!destination || !destination.hidden) return;

    for (const screen of screens) setViewProperty(screen, 'hidden', screen !== destination);
    for (const button of menuButtons) {
      if (button.dataset.openScreen === id) {
        button.setAttribute('aria-current', 'page');
      } else {
        button.removeAttribute('aria-current');
      }
    }
    // Synchronize the newly visible screen before moving keyboard focus.
    onScreenChange(destination.id);
    // Returning from a map location restores focus to the same marker.
    const focusTarget = destination === island && islandMarker
      ? islandMarker : destination.querySelector('[data-screen-title]');
    islandMarker = trigger && island.contains(trigger) ? trigger : undefined;
    focusTarget.focus();
  }

  for (const button of root.querySelectorAll('[data-open-screen]')) {
    button.addEventListener('click', () => openScreen(button.dataset.openScreen, button));
  }

  return openScreen;
}

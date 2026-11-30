// Open screens from the menu, the island or a successful hatch.
export function bindScreenNavigation(root) {
  const screens = [...root.querySelectorAll('[data-screen]')];
  const menuButtons = root.querySelectorAll('.game-menu [data-open-screen]');

  function openScreen(id) {
    const destination = screens.find(screen => screen.id === id);
    if (!destination || !destination.hidden) return;

    for (const screen of screens) screen.hidden = screen !== destination;
    for (const button of menuButtons) {
      if (button.dataset.openScreen === id) {
        button.setAttribute('aria-current', 'page');
      } else {
        button.removeAttribute('aria-current');
      }
    }
    destination.querySelector('[data-screen-title]').focus();
  }

  for (const button of root.querySelectorAll('[data-open-screen]')) {
    button.addEventListener('click', () => openScreen(button.dataset.openScreen));
  }

  return openScreen;
}

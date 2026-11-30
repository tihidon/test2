// Locations from test1 and the planned features for their screens.
const shop = {
  id: 'shop',
  name: 'Shop',
  description: 'Buy eggs and items for your town here.',
};

const locations = [
  { id: 'races', name: 'Racetrack', description: 'This is where snails will race.' },
  { id: 'arena', name: 'Arena', description: 'This is where snails will battle.' },
  { id: 'crater', name: 'Cosmic Crater', description: 'A site for cosmic eggs.' },
  { id: 'expeditions', name: 'Spaceport', description: 'The starting point for space expeditions.' },
  { id: 'pageant', name: 'Snail Show', description: 'A venue for snail shows.' },
  { id: 'wheat', name: 'Wheat Field', description: 'Grow and harvest wheat here.' },
  { id: 'timebreaker', name: 'Time Breaker', description: 'A location for time tokens.' },
  { id: 'mine', name: 'Mine', description: 'A cave and island landmark.' },
  { id: 'fountain', name: 'Fountain and Waterfall', description: 'A decorative landmark by the shore.' },
];

function createScreenButton(label, destination) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.dataset.openScreen = destination;
  button.setAttribute('aria-controls', destination);
  return button;
}

// Shared layout for locations with gameplay still in development.
function createFacilityScreen(facility) {
  const screen = document.createElement('section');
  const title = document.createElement('h2');
  const heading = document.createElement('div');
  const description = document.createElement('p');
  const status = document.createElement('p');

  screen.id = `${facility.id}-screen`;
  screen.dataset.screen = '';
  screen.hidden = true;
  title.id = `${facility.id}-title`;
  title.tabIndex = -1;
  title.dataset.screenTitle = '';
  title.textContent = facility.name;
  screen.setAttribute('aria-labelledby', title.id);

  heading.className = 'screen-heading';
  heading.append(title, createScreenButton('Back to island', 'island-screen'));
  description.textContent = facility.description;
  status.textContent = 'Gameplay for this location is not available yet.';
  screen.append(heading, description, status);
  return screen;
}

// Add locations to the main menu before binding navigation.
export function mountFacilityScreens(root) {
  const menu = root.querySelector('.game-menu');
  const screens = root.querySelector('#facility-screens');
  screens.append(createFacilityScreen(shop));

  for (const facility of locations) {
    const screen = createFacilityScreen(facility);
    screens.append(screen);
    menu.append(createScreenButton(facility.name, screen.id));
  }
}

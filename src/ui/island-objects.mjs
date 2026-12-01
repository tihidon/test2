// Stable object keys and screen destinations shared by the menu and island map.
const islandObjects = [
  { id: 'breeding', name: 'Love House', menuLabel: 'Breeding', marker: 'house' },
  { id: 'habitat', name: 'Habitat', marker: 'shell' },
  { id: 'collection', name: 'Collection' },
  { id: 'shop', name: 'Shop' },
  { id: 'races', name: 'Racetrack' },
  { id: 'arena', name: 'Arena' },
  { id: 'timebreaker', name: 'Time Breaker' },
  { id: 'crater', name: 'Cosmic Crater' },
  { id: 'expeditions', name: 'Spaceport' },
  { id: 'pageant', name: 'Snail Show', description: 'A venue for snail shows.' },
  { id: 'wheat', name: 'Wheat Field', description: 'Grow and harvest wheat here.' },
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

// Render the existing island markers from the same objects as the menu.
function createMapMarker(object, destination) {
  const button = createScreenButton(object.name, destination);
  button.className = 'island-location';
  button.dataset.islandObject = object.id;

  const icon = document.createElement('span');
  icon.className = `island-icon island-icon--${object.marker}`;
  icon.setAttribute('aria-hidden', 'true');
  button.prepend(icon);
  return button;
}

// Attach every object to its screen before the shared navigation starts.
export function mountIslandObjects(root) {
  const menu = root.querySelector('.game-menu');
  const map = root.querySelector('.island-locations');
  const fallbackScreens = root.querySelector('#facility-screens');

  for (const object of islandObjects) {
    const destination = `${object.id}-screen`;
    let screen = root.querySelector(`#${destination}`);
    if (!screen) {
      if (!object.description) throw new Error(`Missing screen for island object: ${object.id}`);
      screen = createFacilityScreen(object);
      fallbackScreens.append(screen);
    }
    screen.dataset.islandObject = object.id;

    const button = createScreenButton(object.menuLabel ?? object.name, destination);
    button.dataset.islandObject = object.id;
    menu.append(button);
    if (object.marker) map.append(createMapMarker(object, destination));
  }
}

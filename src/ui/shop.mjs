import { shopEggs } from '../game/game.mjs';

// Display each offer and pass its purchase intent to the application.
export function createShopView({ onBuy }) {
  const panel = document.querySelector('#shop-screen');
  const availability = panel.querySelector('#shop-availability');
  const offers = panel.querySelector('#shop-offers');
  const status = panel.querySelector('#shop-status');

  for (const [id, offer] of Object.entries(shopEggs)) {
    const card = document.createElement('article');
    const name = document.createElement('h3');
    const details = document.createElement('p');
    const button = document.createElement('button');
    name.textContent = offer.name;
    details.textContent = `${offer.price} sliz · Hatches in ${offer.incubationMs / 1000} s`;
    button.type = 'button';
    button.textContent = `Buy ${offer.name}`;
    button.addEventListener('click', () => onBuy(id));
    card.append(name, details, button);
    offers.append(card);
  }

  return {
    render(game) {
      availability.textContent = game.habitat ? 'Buy one egg at a time using the shared incubator.'
        : 'Place Parko in the habitat to unlock egg purchases.';
      status.textContent = '';
    },
    showStatus(message) {
      status.textContent = message;
    },
  };
}

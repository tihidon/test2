import { eggCategories, shopEggs } from '../game/egg-catalog.mjs';
import { eggPurchaseBlock } from '../game/game.mjs';

// Use compact units for the catalog. The incubator still counts down in seconds.
function catalogDuration(ms) {
  const units = [[86_400_000, 'd'], [3_600_000, 'h'], [60_000, 'min'], [1000, 's']];
  const [size, label] = units.find(([size]) => ms % size === 0);
  return `${ms / size} ${label}`;
}

// Display the catalog and attach actions only to available offers and the crater shortcut.
export function createShopView({ onBuy }) {
  const panel = document.querySelector('#shop-screen');
  const availability = panel.querySelector('#shop-availability');
  const offers = panel.querySelector('#shop-offers');
  const status = panel.querySelector('#shop-status');

  const numbers = new Intl.NumberFormat('en');
  const cards = [];

  for (const [id, offer] of Object.entries(eggCategories)) {
    const card = document.createElement('article');
    const name = document.createElement('h3');
    const details = document.createElement('p');
    const reason = document.createElement('p');
    const button = document.createElement('button');
    name.textContent = offer.name;
    card.append(name, details);
    offers.append(card);

    if (offer.currency === 'cosmicFragments') {
      details.textContent = `${numbers.format(offer.price)} cosmic fragments · Cosmic Crater`;
      button.type = 'button';
      button.textContent = 'Open Cosmic Crater';
      button.dataset.openScreen = 'crater-screen';
      button.setAttribute('aria-controls', button.dataset.openScreen);
      card.append(button);
      continue;
    }

    const diamonds = offer.diamonds ? ` + ${numbers.format(offer.diamonds)} diamonds` : '';
    details.textContent = `${numbers.format(offer.price)} sliz${diamonds} · Level ${offer.unlockLevel}`
      + ` · Hatches in ${catalogDuration(offer.incubationMs)}`;
    if (!Object.hasOwn(shopEggs, id)) {
      reason.textContent = 'Species are not available for this category yet.';
      card.append(reason);
      continue;
    }
    reason.id = `shop-${id}-reason`;
    reason.hidden = true;
    button.setAttribute('aria-describedby', reason.id);
    button.type = 'button';
    button.textContent = `Buy ${offer.name}`;
    button.addEventListener('click', () => onBuy(id));
    card.append(reason, button);
    cards.push({ offer, reason, button });
  }

  return {
    render(game) {
      availability.textContent = 'Buy one egg at a time using the shared incubator.';
      for (const { offer, reason, button } of cards) {
        const message = eggPurchaseBlock(game, offer);
        reason.textContent = message;
        reason.hidden = !message;
        button.disabled = Boolean(message);
      }
      status.textContent = '';
    },
    showStatus(message) {
      status.textContent = message;
    },
  };
}

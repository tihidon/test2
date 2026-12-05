import { eggCategories, shopEggs } from '../game/egg-catalog.mjs';
import { eggPurchaseBlock } from '../game/game.mjs';
import { createScreenButton } from './navigation.mjs';
import { setViewProperty } from './view-properties.mjs';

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
  let failedOffer;
  availability.textContent = 'Buy one egg at a time using the shared incubator.';

  for (const [id, offer] of Object.entries(eggCategories)) {
    const card = document.createElement('article');
    const name = document.createElement('h3');
    const details = document.createElement('p');
    const reason = document.createElement('p');
    name.textContent = offer.name;
    card.append(name, details);
    offers.append(card);

    if (offer.currency === 'cosmicFragments') {
      details.textContent = `${numbers.format(offer.price)} cosmic fragments · Cosmic Crater`;
      card.append(createScreenButton('Open Cosmic Crater', 'crater-screen'));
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
    const button = document.createElement('button');
    reason.id = `shop-${id}-reason`;
    reason.hidden = true;
    button.setAttribute('aria-describedby', reason.id);
    button.type = 'button';
    button.textContent = `Buy ${offer.name}`;
    button.addEventListener('click', () => onBuy(id));
    card.append(reason, button);
    cards.push({ id, offer, reason, button });
  }

  return {
    render(game) {
      // Keep the domain's eligibility check, but write only changed card values.
      for (const { id, offer, reason, button } of cards) {
        const message = eggPurchaseBlock(game, offer);
        const disabled = Boolean(message);
        setViewProperty(reason, 'textContent', message);
        setViewProperty(reason, 'hidden', !disabled);
        setViewProperty(button, 'disabled', disabled);
        // Clear feedback only when that offer's previous rejection no longer applies.
        if (failedOffer === id && status.textContent !== message) {
          status.textContent = '';
          failedOffer = undefined;
        }
      }
    },
    showStatus(message, offerId) {
      status.textContent = message;
      failedOffer = message ? offerId : undefined;
    },
  };
}

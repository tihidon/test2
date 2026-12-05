import { isDeadlineReady } from './clock.mjs';
import { eggCategories, shopEggs } from './egg-catalog.mjs';
import { gainXp, hatchXp } from './progression.mjs';
import { startingTimeTokens } from './timebreaker.mjs';
import { changeBalances } from './wallet.mjs';

// Recipe 104 from the test1 catalog. Love House starts unlocked in this prototype.
export const recipe = Object.freeze({
  parents: Object.freeze(['Plamenko', 'Kapljica']),
  offspring: 'Parko',
  price: Math.round(eggCategories.standard.price * 1.5),
  incubationMs: 5000,
});

export { shopEggs };

// Older purchased eggs were always Basic and did not record an offer ID.
export function getShopEgg(offerId = 'basic') {
  return typeof offerId === 'string' && Object.hasOwn(shopEggs, offerId) ? shopEggs[offerId] : null;
}

// Starting balance and collection.
export function newGame() {
  return {
    level: 1,
    xp: 0,
    sliz: recipe.price,
    egg: null,
    collection: [...recipe.parents],
    habitat: null,
    timeTokens: { ...startingTimeTokens },
  };
}

// An entrant identifies a position in the append-only collection, not a species name.
export function isCollectionEntrant(index, collection) {
  return Number.isInteger(index) && index >= 0 && index < collection.length;
}

// An append-only extension preserves every existing collection index.
export function isCollectionExtension(previous, next) {
  return Boolean(previous && previous.length <= next.length
    && previous.every((name, index) => name === next[index]));
}

// Standard-tier offspring for pairs without a dedicated recipe in this prototype.
export const hybridOffspring = Object.freeze(['Leaf-Shell', 'Pebble-Creep', 'Moss-Back']);
const hybridIncubationMs = 60_000;

// Validate two distinct snails from the collection and create their egg.
export function breed(state, first, second, now) {
  if (state.egg) throw new Error('The incubator is occupied.');
  if (first === second || !isCollectionEntrant(first, state.collection)
    || !isCollectionEntrant(second, state.collection)) {
    throw new Error('Choose two different snails from your collection.');
  }

  const matchedRecipe = recipe.parents.every(parent =>
    [state.collection[first], state.collection[second]].includes(parent));
  const offspring = hybridOffspring.find(name => !state.collection.includes(name)) ?? hybridOffspring[0];
  const egg = matchedRecipe
    ? { readyAt: now + recipe.incubationMs }
    : { source: 'hybrid', offspring, readyAt: now + hybridIncubationMs };

  return { ...changeBalances(state, { sliz: -recipe.price }), egg };
}

// Share purchase restrictions between the domain and the offer cards.
export function eggPurchaseBlock(state, offer) {
  if ((state.level ?? 1) < offer.unlockLevel) return `Requires player Level ${offer.unlockLevel}.`;
  if (state.egg) return 'The incubator is occupied.';
  if (!state.habitat) return 'Place Parko in the habitat to unlock this egg.';
  if (state.sliz < offer.price) return 'Not enough sliz.';
  return '';
}

// Check availability before charging for the shop egg and filling the incubator.
export function buyEgg(state, now, offerId = 'basic') {
  const offer = getShopEgg(offerId);
  if (!offer) throw new Error('Choose an available egg.');
  const reason = eggPurchaseBlock(state, offer);
  if (reason) throw new Error(reason);

  return {
    ...changeBalances(state, { sliz: -offer.price }),
    egg: { source: 'shop', offerId, readyAt: now + offer.incubationMs },
  };
}

// Older breeding eggs have no source field.
export function eggIncubationMs(egg) {
  if (egg.source === 'shop') return getShopEgg(egg.offerId).incubationMs;
  if (egg.source === 'hybrid') return hybridIncubationMs;
  return recipe.incubationMs;
}

// Record an offspring and its award together, regardless of its incubation slot.
export function recordHatch(state, offspring, award) {
  return gainXp({ ...state, collection: [...state.collection, offspring] }, award);
}

// Replace the ready egg with a new snail in the collection.
export function hatch(state, now) {
  if (!isDeadlineReady(state.egg, now)) {
    throw new Error('The egg is not ready yet.');
  }

  const offer = state.egg.source === 'shop' ? getShopEgg(state.egg.offerId) : null;
  if (state.egg.source === 'shop' && !offer) throw new Error('Choose an available egg.');
  const offspring = offer ? offer.offspring : state.egg.offspring ?? recipe.offspring;
  const tier = offer ? offer.tier : 1;
  const award = hatchXp(tier, state.level ?? 1, state.egg.source === 'hybrid');
  return recordHatch({ ...state, egg: null }, offspring, award);
}

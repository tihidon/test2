import { startingTimeTokens } from './timebreaker.mjs';

// Recipe 104 from the test1 catalog. Love House starts unlocked in this prototype.
export const recipe = Object.freeze({
  parents: Object.freeze(['Plamenko', 'Kapljica']),
  offspring: 'Parko',
  price: Math.round(500 * 1.5),
  incubationMs: 5000,
});

// Prices and minimum incubation times for the first two egg tiers in test1.
export const shopEggs = Object.freeze({
  basic: Object.freeze({ name: 'Basic Egg', offspring: 'Twig-Tail', price: 100, incubationMs: 30_000 }),
  standard: Object.freeze({ name: 'Standard Egg', offspring: 'Spark-Shell', price: 500, incubationMs: 60_000 }),
});

// Older purchased eggs were always Basic and did not record an offer ID.
export function getShopEgg(offerId = 'basic') {
  return typeof offerId === 'string' && Object.hasOwn(shopEggs, offerId) ? shopEggs[offerId] : null;
}

// Starting balance and collection.
export function newGame() {
  return {
    sliz: recipe.price,
    egg: null,
    collection: [...recipe.parents],
    habitat: null,
    timeTokens: { ...startingTimeTokens },
  };
}

// Standard-tier offspring for pairs without a dedicated recipe in this prototype.
export const hybridOffspring = Object.freeze(['Leaf-Shell', 'Pebble-Creep', 'Moss-Back']);
const hybridIncubationMs = 60_000;

// Validate two distinct snails from the collection and create their egg.
export function breed(state, first, second, now) {
  if (state.egg) throw new Error('The incubator is occupied.');
  if (!Number.isInteger(first) || !Number.isInteger(second) || first === second
    || !state.collection[first] || !state.collection[second]) {
    throw new Error('Choose two different snails from your collection.');
  }
  if (state.sliz < recipe.price) throw new Error('Not enough sliz.');

  const matchedRecipe = recipe.parents.every(parent =>
    [state.collection[first], state.collection[second]].includes(parent));
  const offspring = hybridOffspring.find(name => !state.collection.includes(name)) ?? hybridOffspring[0];
  const egg = matchedRecipe
    ? { readyAt: now + recipe.incubationMs }
    : { source: 'hybrid', offspring, readyAt: now + hybridIncubationMs };

  return { ...state, sliz: state.sliz - recipe.price, egg };
}

// Check availability before charging for the shop egg and filling the incubator.
export function buyEgg(state, now, offerId = 'basic') {
  const offer = getShopEgg(offerId);
  if (!offer) throw new Error('Choose an available egg.');
  if (state.egg) throw new Error('The incubator is occupied.');
  if (!state.habitat) throw new Error('Place Parko in the habitat to unlock this egg.');
  if (state.sliz < offer.price) throw new Error('Not enough sliz.');

  return {
    ...state,
    sliz: state.sliz - offer.price,
    egg: { source: 'shop', offerId, readyAt: now + offer.incubationMs },
  };
}

// Older breeding eggs have no source field.
export function eggIncubationMs(egg) {
  if (egg.source === 'shop') return getShopEgg(egg.offerId).incubationMs;
  if (egg.source === 'hybrid') return hybridIncubationMs;
  return recipe.incubationMs;
}

// Replace the ready egg with a new snail in the collection.
export function hatch(state, now) {
  if (!state.egg || now < state.egg.readyAt) {
    throw new Error('The egg is not ready yet.');
  }

  const offspring = state.egg.source === 'shop' ? getShopEgg(state.egg.offerId).offspring
    : state.egg.offspring ?? recipe.offspring;
  return { ...state, egg: null, collection: [...state.collection, offspring] };
}

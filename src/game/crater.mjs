import { changeBalances, currencyBalance } from './wallet.mjs';

// Initial fragment cost and minimum Cosmic Fall incubation time from test1.
export const cosmicEgg = Object.freeze({
  price: 70,
  incubationMs: 432_000_000,
  offspring: 'Starfall-Infant',
});

export function fragmentCount(game) {
  return currencyBalance(game, 'cosmicFragments');
}

// Spend fragments on the crater's own slot, independent of regular incubation.
export function placeCosmicEgg(game, now) {
  if (game.craterEgg) throw new Error('The crater already holds an egg.');

  return {
    ...changeBalances(game, { cosmicFragments: -cosmicEgg.price }),
    craterEgg: { readyAt: now + cosmicEgg.incubationMs },
  };
}

// Release the crater slot and add the cosmic snail once the deadline passes.
export function hatchCosmicEgg(game, now) {
  if (!game.craterEgg || game.craterEgg.readyAt > now) throw new Error('The cosmic egg is not ready.');
  return { ...game, craterEgg: null, collection: [...game.collection, cosmicEgg.offspring] };
}

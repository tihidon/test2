// Initial fragment cost and minimum Cosmic Fall incubation time from test1.
export const cosmicEgg = Object.freeze({
  price: 70,
  incubationMs: 432_000_000,
  offspring: 'Starfall-Infant',
});

export function fragmentCount(game) {
  return game.cosmicFragments ?? 0;
}

// Spend fragments on the crater's own slot, independent of regular incubation.
export function placeCosmicEgg(game, now) {
  if (game.craterEgg) throw new Error('The crater already holds an egg.');
  if (fragmentCount(game) < cosmicEgg.price) throw new Error('Not enough cosmic fragments.');

  return {
    ...game,
    cosmicFragments: fragmentCount(game) - cosmicEgg.price,
    craterEgg: { readyAt: now + cosmicEgg.incubationMs },
  };
}

// Release the crater slot and add the cosmic snail once the deadline passes.
export function hatchCosmicEgg(game, now) {
  if (!game.craterEgg || game.craterEgg.readyAt > now) throw new Error('The cosmic egg is not ready.');
  return { ...game, craterEgg: null, collection: [...game.collection, cosmicEgg.offspring] };
}

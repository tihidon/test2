import { isDeadlineReady } from './clock.mjs';
import { eggCategories } from './egg-catalog.mjs';
import { recordHatch } from './game.mjs';
import { hatchXp } from './progression.mjs';
import { changeBalances, currencyBalance } from './wallet.mjs';

// Cosmic Fall uses the catalog entry but keeps its separate fragment transaction.
export const cosmicEgg = eggCategories.cosmic;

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
  if (!isDeadlineReady(game.craterEgg, now)) throw new Error('The cosmic egg is not ready.');
  const award = hatchXp(cosmicEgg.tier, game.level ?? 1);
  return recordHatch({ ...game, craterEgg: null }, cosmicEgg.offspring, award);
}

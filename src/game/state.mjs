import { recipe } from './game.mjs';
import { isValidHabitat } from './habitat.mjs';

// Validate the saved collection, egg, habitat and balance together.
export function isValidGame(game) {
  if (!game || !Array.isArray(game.collection)) return false;

  if (game.clockAt !== undefined
    && (!Number.isSafeInteger(game.clockAt) || game.clockAt <= 0)) return false;

  const [first, second] = recipe.parents;
  const [a, b, offspring] = game.collection;
  if (a !== first || b !== second) return false;

  if (game.collection.length === 3) {
    return offspring === recipe.offspring && game.egg === null
      && (game.habitat === null
        ? game.sliz === 0
        : isValidHabitat(game.habitat) && Number.isSafeInteger(game.sliz) && game.sliz >= 0);
  }
  if (game.collection.length !== 2 || game.habitat !== null) return false;
  if (game.egg === null) return game.sliz === recipe.price;

  return game.sliz === 0
    && Number.isSafeInteger(game.egg?.readyAt)
    && game.egg.readyAt > 0;
}

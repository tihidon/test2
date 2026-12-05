import { isValidDuel } from './arena.mjs';
import { hasValidDeadline } from './clock.mjs';
import { cosmicEgg } from './crater.mjs';
import { getShopEgg, hybridOffspring, recipe, shopEggs } from './game.mjs';
import { isValidHabitat } from './habitat.mjs';
import { isValidProgress } from './progression.mjs';
import { isValidRace } from './race.mjs';
import { isValidShow } from './show.mjs';
import { isValidSpaceProgress } from './spaceport.mjs';
import { isValidWallet } from './wallet.mjs';

// Recognize the legacy recipe egg and the two newer egg sources.
function isValidEgg(egg) {
  if (!hasValidDeadline(egg)) return false;
  if (egg.source === undefined) return egg.offspring === undefined;
  if (egg.source === 'shop') return Boolean(getShopEgg(egg.offerId));
  return egg.source === 'hybrid' && hybridOffspring.includes(egg.offspring);
}

// Validate the saved collection, egg, habitat and balance together.
export function isValidGame(game) {
  if (!game || !Array.isArray(game.collection) || !isValidWallet(game)) return false;
  if (game.clockAt !== undefined
    && (!Number.isSafeInteger(game.clockAt) || game.clockAt <= 0)) return false;

  if (!isValidSpaceProgress(game)) return false;
  if (game.duel !== undefined && !isValidDuel(game.duel, game.collection)) return false;
  if (game.race !== undefined && !isValidRace(game.race, game.collection)) return false;
  if (!isValidShow(game)) return false;
  if (!isValidProgress(game)) return false;

  const [first, second, ...hatched] = game.collection;
  if (first !== recipe.parents[0] || second !== recipe.parents[1]) return false;
  const allowed = [recipe.offspring, cosmicEgg.offspring, ...Object.values(shopEggs).map(offer => offer.offspring), ...hybridOffspring];
  if (!hatched.every(name => allowed.includes(name))) return false;

  if (!hatched.length) {
    if (game.habitat !== null) return false;
    if (game.egg === null) return game.sliz === recipe.price;
    return game.sliz === 0 && isValidEgg(game.egg)
      && game.egg.source === undefined;
  }

  if (hatched[0] !== recipe.offspring) return false;
  if (game.habitat === null) return hatched.length === 1 && game.sliz === 0 && game.egg === null;
  return isValidHabitat(game.habitat, game.collection, game.level ?? 1)
    && (game.egg === null || isValidEgg(game.egg));
}

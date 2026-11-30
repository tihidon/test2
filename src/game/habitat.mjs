import { recipe } from './game.mjs';

// test1: class 1 base × Parko's species factor, using the midpoint roll.
const rateHundredths = Math.round(0.5 * 1.2 * 100);
const unitsPerSliz = 100_000;
const maxElapsedMs = 86_400_000;
export const productionRate = rateHundredths / 100;
// Level 1: the larger of the base capacity and six hours of production.
export const reservoirCapacity = Math.max(1_400, Math.round(productionRate * 6 * 3600));
const capacityUnits = reservoirCapacity * unitsPerSliz;

// Check the collection and start production when Parko moves in.
export function placeParko(game, now) {
  if (game.habitat || !game.collection.includes(recipe.offspring)) {
    throw new Error('Parko must be in the collection and outside the habitat.');
  }
  return { ...game, habitat: { lastAt: now, reserveUnits: 0 } };
}

// Calculate production from elapsed time and cap it at reservoir capacity.
function reserveUnitsAt(habitat, now) {
  const elapsed = Math.min(maxElapsedMs, Math.max(0, now - habitat.lastAt));
  return Math.min(capacityUnits, habitat.reserveUnits + rateHundredths * elapsed);
}

export function availableSliz(habitat, now) {
  return habitat ? Math.floor(reserveUnitsAt(habitat, now) / unitsPerSliz) : 0;
}

// Credit whole units and keep the remainder in the reservoir.
export function collectSliz(game, now) {
  const amount = availableSliz(game.habitat, now);
  if (amount === 0) throw new Error('There is no whole sliz to collect yet.');

  return {
    ...game,
    sliz: game.sliz + amount,
    habitat: {
      lastAt: Math.max(now, game.habitat.lastAt),
      reserveUnits: reserveUnitsAt(game.habitat, now) - amount * unitsPerSliz,
    },
  };
}

// Validate the timestamp and amount in the saved reservoir.
export function isValidHabitat(habitat) {
  return Number.isSafeInteger(habitat?.lastAt) && habitat.lastAt > 0
    && Number.isSafeInteger(habitat.reserveUnits)
    && habitat.reserveUnits >= 0 && habitat.reserveUnits <= capacityUnits;
}

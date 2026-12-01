import { recipe } from './game.mjs';
import { changeBalances } from './wallet.mjs';

// Parko's production rate in sliz per second.
const rateHundredths = 1500;

const unitsPerSliz = 100_000;
const maxElapsedMs = 86_400_000;
// The first paid habitat uses the second slot from the test1 catalog.
export const secondHabitat = Object.freeze({ level: 4, price: 25_000, capacity: 3 });
export const firstHabitatUpgrade = Object.freeze({ level: 2, price: 3000, capacity: 6, bonusPercent: 5 });

// Choose the starter habitat capacity from its saved upgrade level.
export function firstHabitatCapacity(habitat) {
  return habitat?.firstLevel === 2 ? firstHabitatUpgrade.capacity : secondHabitat.capacity;
}

// Keep fractional production exact by calculating in hundredths of sliz per second.
function productionHundredths(habitat) {
  if (!habitat) return 0;
  const firstCount = 1 + (habitat.firstResidents?.length ?? 0);
  const secondCount = habitat.secondResidents?.length ?? 0;
  const bonus = habitat.firstLevel === 2 ? firstHabitatUpgrade.bonusPercent : 0;
  return rateHundredths * (firstCount + secondCount) + rateHundredths * firstCount * bonus / 100;
}

// All occupied slots contribute to the shared reservoir.
export function habitatProduction(habitat) {
  return productionHundredths(habitat) / 100;
}

// Size the shared reservoir for six hours of production.
export function reservoirCapacity(habitat) {
  return (habitatProduction(habitat) || rateHundredths / 100) * 6 * 3600;
}

// Check the collection and start production when Parko moves in.
export function placeParko(game, now) {
  if (game.habitat || !game.collection.includes(recipe.offspring)) {
    throw new Error('Parko must be in the collection and outside the habitat.');
  }
  return { ...game, habitat: { lastAt: now, reserveUnits: 0 } };
}

// Reserve the second slot and charge only after checking all prerequisites.
export function buildSecondHabitat(game) {
  if (game.habitat?.secondResidents) throw new Error('Habitat 2 is already built.');
  if (!game.habitat) throw new Error('Place Parko in Habitat 1 first.');
  if ((game.level ?? 1) < secondHabitat.level) throw new Error('Habitat 2 requires Level 4.');

  return {
    ...changeBalances(game, { sliz: -secondHabitat.price }),
    habitat: { ...game.habitat, secondResidents: [] },
  };
}

// Charge once and settle production at the old rate before upgrading.
export function upgradeFirstHabitat(game, now) {
  if (!game.habitat) throw new Error('Place Parko in Habitat 1 first.');
  if (game.habitat.firstLevel === 2) throw new Error('Habitat 1 is already upgraded.');
  if ((game.level ?? 1) < firstHabitatUpgrade.level) {
    throw new Error(`The upgrade requires Level ${firstHabitatUpgrade.level}.`);
  }

  const funded = changeBalances(game, { sliz: -firstHabitatUpgrade.price });
  return { ...funded, habitat: { ...settleReserve(game.habitat, now), firstLevel: 2 } };
}

// The starter Parko occupies index 2. Each later Parko can join only one habitat.
export function nextHabitatResident(game, slot) {
  const { habitat } = game;
  if (!habitat || (slot !== 1 && slot !== 2)) return -1;
  const first = habitat.firstResidents ?? [];
  const second = habitat.secondResidents;
  if (slot === 1 && first.length + 1 >= firstHabitatCapacity(habitat)) return -1;
  if (slot === 2 && (!second || second.length >= secondHabitat.capacity)) return -1;
  return game.collection.findIndex((name, index) =>
    index > 2 && name === recipe.offspring && !first.includes(index) && !second?.includes(index));
}

// Settle the previous rate before adding a resident to either habitat.
export function placeHabitatResident(game, now, slot) {
  const index = nextHabitatResident(game, slot);
  if (index === -1) throw new Error('An open slot and an unplaced Parko are required.');
  const field = slot === 1 ? 'firstResidents' : 'secondResidents';
  const habitat = settleReserve(game.habitat, now);
  return { ...game, habitat: { ...habitat, [field]: [...(habitat[field] ?? []), index] } };
}

// Close the production interval before a rate-changing action.
function settleReserve(habitat, now) {
  return {
    ...habitat,
    lastAt: Math.max(now, habitat.lastAt),
    reserveUnits: reserveUnitsAt(habitat, now),
  };
}

// Calculate production from elapsed time and cap it at reservoir capacity.
function reserveUnitsAt(habitat, now) {
  const elapsed = Math.min(maxElapsedMs, Math.max(0, now - habitat.lastAt));
  return Math.min(
    reservoirCapacity(habitat) * unitsPerSliz,
    habitat.reserveUnits + productionHundredths(habitat) * elapsed,
  );
}

// Show and collect only whole sliz while retaining fractional production.
export function availableSliz(habitat, now) {
  return habitat ? Math.floor(reserveUnitsAt(habitat, now) / unitsPerSliz) : 0;
}

// Credit whole units and keep the remainder in the reservoir.
export function collectSliz(game, now) {
  const amount = availableSliz(game.habitat, now);
  if (amount === 0) throw new Error('There is no whole sliz to collect yet.');

  return {
    ...changeBalances(game, { sliz: amount }),
    habitat: {
      ...game.habitat,
      lastAt: Math.max(now, game.habitat.lastAt),
      reserveUnits: reserveUnitsAt(game.habitat, now) - amount * unitsPerSliz,
    },
  };
}

// Validate occupied slots against the append-only collection before checking the reservoir.
export function isValidHabitat(habitat, collection, level) {
  if (!habitat) return false;
  const { firstLevel, firstResidents = [], secondResidents } = habitat;
  if (firstLevel !== undefined && (firstLevel !== 2 || level < firstHabitatUpgrade.level)) return false;
  if (!Array.isArray(firstResidents) || firstResidents.length >= firstHabitatCapacity(habitat)) return false;
  if (secondResidents !== undefined && (
    level < secondHabitat.level || !Array.isArray(secondResidents) || secondResidents.length > secondHabitat.capacity
  )) return false;

  const residents = [...firstResidents, ...(secondResidents ?? [])];
  if (new Set(residents).size !== residents.length
    || !residents.every(index => Number.isInteger(index) && index > 2 && collection[index] === recipe.offspring)) {
    return false;
  }

  return Number.isSafeInteger(habitat?.lastAt) && habitat.lastAt > 0
    && Number.isSafeInteger(habitat.reserveUnits)
    && habitat.reserveUnits >= 0 && habitat.reserveUnits <= reservoirCapacity(habitat) * unitsPerSliz;
}

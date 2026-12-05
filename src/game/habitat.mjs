import { DAY_MS } from './clock.mjs';
import { isCollectionEntrant, recipe } from './game.mjs';
import { changeBalances, currencyShortfall } from './wallet.mjs';

// Parko's production rate in sliz per second.
const rateHundredths = 1500;

const unitsPerSliz = 100_000;
const maxElapsedMs = DAY_MS;
// The starter and second habitat have separate capacity rules.
const starterCapacity = 3;
// The first paid habitat uses the second slot from the test1 catalog.
export const secondHabitat = Object.freeze({ level: 4, price: 25_000, capacity: 3 });
export const firstHabitatUpgrade = Object.freeze({ level: 2, habitatLevel: 2, price: 3000, capacity: 6, bonusPercent: 5 });

// Choose the starter habitat capacity from its saved upgrade level.
export function firstHabitatCapacity(habitat) {
  return habitat?.firstLevel === firstHabitatUpgrade.habitatLevel ? firstHabitatUpgrade.capacity : starterCapacity;
}

// Keep fractional production exact by calculating in hundredths of sliz per second.
function productionHundredths(habitat) {
  if (!habitat) return 0;
  const firstCount = 1 + (habitat.firstResidents?.length ?? 0);
  const secondCount = habitat.secondResidents?.length ?? 0;
  const bonus = habitat.firstLevel === firstHabitatUpgrade.habitatLevel ? firstHabitatUpgrade.bonusPercent : 0;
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

// Keep the initial placement restriction shared by the action and its control.
export function placeParkoBlock(game) {
  return game.habitat || !game.collection.includes(recipe.offspring)
    ? 'Parko must be in the collection and outside the habitat.' : '';
}

export function placeParko(game, now) {
  const reason = placeParkoBlock(game);
  if (reason) throw new Error(reason);
  return { ...game, habitat: { lastAt: now, reserveUnits: 0 } };
}

// Share all construction restrictions with the view before the wallet transaction.
export function buildHabitatBlock(game) {
  if (game.habitat?.secondResidents) return 'Habitat 2 is already built.';
  if (!game.habitat) return 'Place Parko in Habitat 1 first.';
  if ((game.level ?? 1) < secondHabitat.level) return `Habitat 2 requires Level ${secondHabitat.level}.`;
  return currencyShortfall(game, 'sliz', secondHabitat.price);
}

export function buildSecondHabitat(game) {
  const reason = buildHabitatBlock(game);
  if (reason) throw new Error(reason);
  return {
    ...changeBalances(game, { sliz: -secondHabitat.price }),
    habitat: { ...game.habitat, secondResidents: [] },
  };
}

// Share the upgrade restriction without charging or settling from the UI.
export function upgradeHabitatBlock(game) {
  if (!game.habitat) return 'Place Parko in Habitat 1 first.';
  if (game.habitat.firstLevel === firstHabitatUpgrade.habitatLevel) return 'Habitat 1 is already upgraded.';
  if ((game.level ?? 1) < firstHabitatUpgrade.level) {
    return `The upgrade requires Level ${firstHabitatUpgrade.level}.`;
  }
  return currencyShortfall(game, 'sliz', firstHabitatUpgrade.price);
}

// Charge once and settle production at the old rate before upgrading.
export function upgradeFirstHabitat(game, now) {
  const reason = upgradeHabitatBlock(game);
  if (reason) throw new Error(reason);
  const funded = changeBalances(game, { sliz: -firstHabitatUpgrade.price });
  return { ...funded, habitat: { ...settleReserve(game.habitat, now), firstLevel: firstHabitatUpgrade.habitatLevel } };
}

// A resident slot can reference a later Parko, never either parent or the starter Parko.
function isExtraParko(index, collection) {
  return isCollectionEntrant(index, collection) && index > 2 && collection[index] === recipe.offspring;
}

// The starter Parko occupies index 2. Each later Parko can join only one habitat.
export function nextHabitatResident(game, slot) {
  const { habitat } = game;
  if (!habitat || (slot !== 1 && slot !== 2)) return -1;
  const first = habitat.firstResidents ?? [];
  const second = habitat.secondResidents;
  if (slot === 1 && first.length + 1 >= firstHabitatCapacity(habitat)) return -1;
  if (slot === 2 && (!second || second.length >= secondHabitat.capacity)) return -1;
  return game.collection.findIndex((_name, index) =>
    isExtraParko(index, game.collection) && !first.includes(index) && !second?.includes(index));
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

// Convert the same exact reservoir units to whole currency for display and collection.
function wholeSliz(units) {
  return Math.floor(units / unitsPerSliz);
}

export function availableSliz(habitat, now) {
  return habitat ? wholeSliz(reserveUnitsAt(habitat, now)) : 0;
}

// Settle once, credit whole units and keep the remainder in the reservoir.
export function collectSliz(game, now) {
  const habitat = game.habitat ? settleReserve(game.habitat, now) : null;
  const amount = habitat ? wholeSliz(habitat.reserveUnits) : 0;
  if (amount === 0) throw new Error('There is no whole sliz to collect yet.');

  return {
    ...changeBalances(game, { sliz: amount }),
    habitat: { ...habitat, reserveUnits: habitat.reserveUnits - amount * unitsPerSliz },
  };
}

// Validate occupied slots against the append-only collection before checking the reservoir.
export function isValidHabitat(habitat, collection, level) {
  if (!habitat) return false;
  const { firstLevel, firstResidents = [], secondResidents } = habitat;
  if (firstLevel !== undefined && (firstLevel !== firstHabitatUpgrade.habitatLevel || level < firstHabitatUpgrade.level)) return false;
  if (!Array.isArray(firstResidents) || firstResidents.length >= firstHabitatCapacity(habitat)) return false;
  if (secondResidents !== undefined && (
    level < secondHabitat.level || !Array.isArray(secondResidents) || secondResidents.length > secondHabitat.capacity
  )) return false;

  const residents = [...firstResidents, ...(secondResidents ?? [])];
  if (new Set(residents).size !== residents.length
    || !residents.every(index => isExtraParko(index, collection))) {
    return false;
  }

  return Number.isSafeInteger(habitat?.lastAt) && habitat.lastAt > 0
    && Number.isSafeInteger(habitat.reserveUnits)
    && habitat.reserveUnits >= 0 && habitat.reserveUnits <= reservoirCapacity(habitat) * unitsPerSliz;
}

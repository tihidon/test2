import { fragmentCount } from './crater.mjs';

// Solar Core duration and fragment payout from test1.
export const solarCore = Object.freeze({ durationMs: 86_400_000, fragments: 3, weeklyClaims: 2 });
const weekMs = 7 * solarCore.durationMs;

// Use the same week boundary for the limit and the idle UI refresh.
export function nextFragmentWeekAt(now) {
  return (Math.floor(now / weekMs) + 1) * weekMs;
}

export function weeklyFragmentClaims(game, now) {
  const week = Math.floor(now / weekMs);
  return game.spaceportClaims?.week === week ? game.spaceportClaims.count : 0;
}

// Save one selected snail and the expedition deadline.
export function launchExpedition(game, entrant, now) {
  if (!game.habitat) throw new Error('Set up your habitat before launching an expedition.');
  if (game.expedition) throw new Error('An expedition is already active.');
  if (weeklyFragmentClaims(game, now) >= solarCore.weeklyClaims) {
    throw new Error('The weekly fragment limit has been reached.');
  }
  if (!Number.isInteger(entrant) || entrant < 0 || entrant >= game.collection.length) {
    throw new Error('Choose a snail from your collection.');
  }

  return { ...game, expedition: { entrant, readyAt: now + solarCore.durationMs } };
}

// Clear the expedition in the same update that credits its fragments.
export function claimExpedition(game, now) {
  if (!game.expedition || game.expedition.readyAt > now) throw new Error('The expedition is not ready.');
  const claims = weeklyFragmentClaims(game, now);
  if (claims >= solarCore.weeklyClaims) throw new Error('The weekly fragment limit has been reached.');

  return {
    ...game,
    expedition: null,
    cosmicFragments: fragmentCount(game) + solarCore.fragments,
    spaceportClaims: { week: Math.floor(now / weekMs), count: claims + 1 },
  };
}

// Validate space progress carried by newer saves.
export function isValidSpaceProgress(game) {
  const { cosmicFragments, craterEgg, expedition, spaceportClaims } = game;
  const hasDeadline = entry => Number.isSafeInteger(entry?.readyAt) && entry.readyAt > 0;
  if (cosmicFragments !== undefined
    && (!Number.isSafeInteger(cosmicFragments) || cosmicFragments < 0)) return false;
  if (craterEgg != null && !hasDeadline(craterEgg)) return false;
  if (expedition != null && (!hasDeadline(expedition) || !Number.isInteger(expedition.entrant)
    || expedition.entrant < 0 || expedition.entrant >= game.collection.length)) return false;
  if (spaceportClaims !== undefined && (!Number.isSafeInteger(spaceportClaims?.week)
    || spaceportClaims.week < 0 || !Number.isInteger(spaceportClaims.count)
    || spaceportClaims.count < 0 || spaceportClaims.count > solarCore.weeklyClaims)) return false;
  return Boolean(game.habitat) || (!cosmicFragments && !craterEgg && !expedition && !spaceportClaims);
}

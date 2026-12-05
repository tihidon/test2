import { DAY_MS, hasValidDeadline, isDeadlineReady } from './clock.mjs';
import { isCollectionEntrant } from './game.mjs';
import { changeBalances } from './wallet.mjs';

// Solar Core duration and fragment payout from test1.
export const solarCore = Object.freeze({ durationMs: DAY_MS, fragments: 3, weeklyClaims: 2 });
// Calendar weeks must not change when expedition duration is rebalanced.
const weekMs = 7 * DAY_MS;

function weekIndex(now) {
  return Math.floor(now / weekMs);
}

// Use the same week boundary for the limit and the idle UI refresh.
export function nextFragmentWeekAt(now) {
  return (weekIndex(now) + 1) * weekMs;
}

export function weeklyFragmentClaims(game, now) {
  const week = weekIndex(now);
  return game.spaceportClaims?.week === week ? game.spaceportClaims.count : 0;
}

// Save one selected snail and the expedition deadline.
export function launchExpedition(game, entrant, now) {
  if (!game.habitat) throw new Error('Set up your habitat before launching an expedition.');
  if (game.expedition) throw new Error('An expedition is already active.');
  if (weeklyFragmentClaims(game, now) >= solarCore.weeklyClaims) {
    throw new Error('The weekly fragment limit has been reached.');
  }
  if (!isCollectionEntrant(entrant, game.collection)) {
    throw new Error('Choose a snail from your collection.');
  }

  return { ...game, expedition: { entrant, readyAt: now + solarCore.durationMs } };
}

// Clear the expedition in the same update that credits its fragments.
export function claimExpedition(game, now) {
  if (!isDeadlineReady(game.expedition, now)) throw new Error('The expedition is not ready.');
  const claims = weeklyFragmentClaims(game, now);
  if (claims >= solarCore.weeklyClaims) throw new Error('The weekly fragment limit has been reached.');

  return {
    ...changeBalances(game, { cosmicFragments: solarCore.fragments }),
    expedition: null,
    spaceportClaims: { week: weekIndex(now), count: claims + 1 },
  };
}

// Validate space progress carried by newer saves.
export function isValidSpaceProgress(game) {
  const { cosmicFragments, craterEgg, expedition, spaceportClaims } = game;
  if (craterEgg != null && !hasValidDeadline(craterEgg)) return false;
  if (expedition != null && (!hasValidDeadline(expedition)
    || !isCollectionEntrant(expedition.entrant, game.collection))) return false;
  if (spaceportClaims !== undefined && (!Number.isSafeInteger(spaceportClaims?.week)
    || spaceportClaims.week < 0 || !Number.isInteger(spaceportClaims.count)
    || spaceportClaims.count < 0 || spaceportClaims.count > solarCore.weeklyClaims)) return false;
  return Boolean(game.habitat) || (!cosmicFragments && !craterEgg && !expedition && !spaceportClaims);
}

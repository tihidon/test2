import { isCollectionEntrant } from './game.mjs';

// Flower Valley from test1, with a fixed duration for the first training run.
export const trainingTrack = Object.freeze({ name: 'Flower Valley', durationMs: 10_000 });

// Preserve the existing export without maintaining a second entrant validator.
export { isCollectionEntrant as isRaceEntrant };

// Resume the recorded run by deriving progress from the shared game clock.
export function raceElapsed(race, now) {
  return Math.max(0, Math.min(now - race.startedAt, trainingTrack.durationMs));
}

// Start one training run at a time. Training does not credit rewards.
export function startTraining(game, entrant, now) {
  if (!isCollectionEntrant(entrant, game.collection)) throw new Error('Choose a snail from your collection.');
  if (game.race && raceElapsed(game.race, now) < trainingTrack.durationMs) {
    throw new Error('Training is already in progress.');
  }

  return { ...game, race: { entrant, startedAt: now } };
}

// Validate a saved run before its entrant or clock is used.
export function isValidRace(race, collection) {
  return isCollectionEntrant(race?.entrant, collection)
    && Number.isSafeInteger(race.startedAt) && race.startedAt > 0;
}

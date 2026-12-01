// Flower Valley from test1, with a fixed duration for the first training run.
export const trainingTrack = Object.freeze({ name: 'Flower Valley', durationMs: 10_000 });

// Use the position in the append-only collection to identify the selected snail.
export function isRaceEntrant(index, collection) {
  return Number.isInteger(index) && index >= 0 && index < collection.length;
}

// Resume the recorded run by deriving progress from the shared game clock.
export function raceElapsed(race, now) {
  return Math.max(0, Math.min(now - race.startedAt, trainingTrack.durationMs));
}

// Start one training run at a time. Training does not credit rewards.
export function startTraining(game, entrant, now) {
  if (!isRaceEntrant(entrant, game.collection)) throw new Error('Choose a snail from your collection.');
  if (game.race && raceElapsed(game.race, now) < trainingTrack.durationMs) {
    throw new Error('Training is already in progress.');
  }

  return { ...game, race: { entrant, startedAt: now } };
}

// Validate a saved run before its entrant or clock is used.
export function isValidRace(race, collection) {
  return isRaceEntrant(race?.entrant, collection)
    && Number.isSafeInteger(race.startedAt) && race.startedAt > 0;
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { newGame } from '../src/game/game.mjs';
import { raceElapsed, startTraining, trainingTrack } from '../src/game/race.mjs';
import { loadGame, saveGame } from '../src/storage/save.mjs';

// Training survives reload, rejects overlap and leaves the economy untouched.
test('training records one valid entrant and resumes without a reward', () => {
  const initial = newGame();
  const startedAt = 10_000;
  assert.throws(() => startTraining(initial, null, startedAt), /Choose a snail/);
  assert.throws(() => startTraining(initial, 2, startedAt), /Choose a snail/);

  const active = startTraining(initial, 1, startedAt);
  const finishedAt = startedAt + trainingTrack.durationMs;
  assert.throws(() => startTraining(active, 0, finishedAt - 1), /already in progress/);

  let record = JSON.stringify({ schema: 4, game: initial });
  const storage = { getItem: () => record, setItem: (_key, value) => { record = value; } };
  assert.deepEqual(loadGame(storage), initial);
  saveGame(storage, active);
  const restored = loadGame(storage);
  assert.deepEqual(restored, active);
  assert.equal(raceElapsed(restored.race, startedAt - 1), 0);
  assert.equal(raceElapsed(restored.race, finishedAt + 1), trainingTrack.durationMs);
  assert.equal(startTraining(restored, 0, finishedAt).race.entrant, 0);
  assert.equal(restored.sliz, initial.sliz);
});

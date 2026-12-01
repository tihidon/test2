import assert from 'node:assert/strict';
import test from 'node:test';
import { createGameClock } from '../src/game/clock.mjs';
import { breed, hatch, newGame, recipe } from '../src/game/game.mjs';
import { availableSliz, collectSliz, placeParko } from '../src/game/habitat.mjs';
import { loadGame, saveGame } from '../src/storage/save.mjs';

// A ready egg stays ready through a clock rollback and reload.
test('clock rollback does not lock a ready egg', ({ mock }) => {
  let wallTime = 10_000;
  let elapsed = 0;
  mock.method(Date, 'now', () => wallTime);
  mock.method(performance, 'now', () => elapsed);

  const now = createGameClock();
  const game = breed(newGame(), 0, 1, now());
  elapsed = recipe.incubationMs - 1;
  assert.throws(() => hatch(game, now()), /not ready/);

  elapsed += 1;
  wallTime = 1_000;
  assert.equal(now(), game.egg.readyAt);
  const afterReload = createGameClock(now());
  const hatched = hatch(game, afterReload());
  assert.deepEqual(hatched.collection, [...recipe.parents, recipe.offspring]);
  assert.throws(() => hatch(hatched, afterReload()), /not ready/);
});

// Produced sliz survives clock rollback, saving and loading.
test('clock rollback preserves the reserve and collection is credited once', ({ mock }) => {
  let wallTime = 100_000;
  let elapsed = 0;
  mock.method(Date, 'now', () => wallTime);
  mock.method(performance, 'now', () => elapsed);

  const now = createGameClock();
  const egg = breed(newGame(), 0, 1, now());
  elapsed = recipe.incubationMs;
  const game = placeParko(hatch(egg, now()), now());
  assert.equal(availableSliz(game.habitat, now() + 1_000), 15);
  elapsed += 200;
  assert.equal(availableSliz(game.habitat, now()), 3);

  wallTime = 99_000;
  assert.equal(availableSliz(game.habitat, now()), 3);

  let record;
  const storage = {
    getItem: () => record,
    setItem(_key, value) {
      record = value;
    },
  };
  saveGame(storage, { ...game, clockAt: now() });
  const restored = loadGame(storage);
  const afterReload = createGameClock(restored.clockAt);
  assert.equal(availableSliz(restored.habitat, afterReload()), 3);

  const collected = collectSliz(restored, afterReload());
  assert.equal(collected.sliz, 3);
  assert.throws(() => collectSliz(collected, afterReload()), /no whole sliz/);
});

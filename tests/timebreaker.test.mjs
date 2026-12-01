import assert from 'node:assert/strict';
import test from 'node:test';
import { newGame } from '../src/game/game.mjs';
import { splitTimeToken, useTimeToken } from '../src/game/timebreaker.mjs';
import { loadGame, saveGame } from '../src/storage/save.mjs';

// Spending adjusts only the egg deadline and the selected token inventory.
test('whole and half tokens reduce incubation by 30 and 10 seconds', () => {
  const initial = newGame();
  const now = 100_000;
  assert.throws(() => useTimeToken(initial, 'whole', now), /No egg/);
  const incubating = { ...initial, sliz: 0, egg: { readyAt: now + 60_000 } };
  const wholeUsed = useTimeToken(incubating, 'whole', now);
  assert.equal(wholeUsed.egg.readyAt, now + 30_000);
  assert.deepEqual(wholeUsed.timeTokens, { whole: 0, half: 0 });
  assert.throws(() => useTimeToken(wholeUsed, 'whole', now), /No tokens/);

  const split = splitTimeToken(incubating);
  assert.deepEqual(split.timeTokens, { whole: 0, half: 2 });
  assert.throws(() => splitTimeToken(split), /No whole time tokens/);
  const halfUsed = useTimeToken(split, 'half', now);
  assert.equal(halfUsed.egg.readyAt, now + 50_000);
  const ready = useTimeToken(halfUsed, 'half', now + 49_000);
  assert.equal(ready.egg.readyAt, now + 49_000);
  assert.throws(() => useTimeToken(ready, 'half', now + 49_000), /No egg/);
  assert.equal(ready.sliz, incubating.sliz);

  const { timeTokens, ...legacy } = initial;
  let record = JSON.stringify({ schema: 6, game: legacy });
  const storage = { getItem: () => record, setItem: (_key, value) => { record = value; } };
  assert.deepEqual(loadGame(storage).timeTokens, timeTokens);
  saveGame(storage, ready);
  assert.deepEqual(loadGame(storage), ready);
});

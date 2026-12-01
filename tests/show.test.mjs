import assert from 'node:assert/strict';
import test from 'node:test';
import { newGame } from '../src/game/game.mjs';
import { enterShow, showBeauty } from '../src/game/show.mjs';
import { loadGame, saveGame } from '../src/storage/save.mjs';

// The local rules retain the entrant, rival scores, rewards and daily limit.
test('local exhibition scores and rewards an entry using test1 rules', () => {
  const initial = newGame();
  const now = 100_000;
  const midpoint = () => .5;
  assert.equal(showBeauty('Twig-Tail'), 5);
  assert.equal(showBeauty('Starfall-Infant'), 60);
  assert.throws(() => enterShow(initial, null, now), /Choose a snail/);

  let record = JSON.stringify({ schema: 9, game: { ...initial, showEntrant: 0 } });
  const storage = { getItem: () => record, setItem: (_key, value) => { record = value; } };
  const legacy = loadGame(storage);
  assert.equal(legacy.showEntrant, 0);
  assert.equal(legacy.showResult, undefined);

  const first = enterShow(legacy, 1, now, midpoint);
  assert.deepEqual(first.showResult, { score: 10, opponents: [141, 141, 141], place: 4 });
  assert.equal(first.showEntrant, 1);
  assert.equal(first.sliz, initial.sliz);
  assert.equal(first.xp, 3);
  saveGame(storage, first);
  assert.deepEqual(loadGame(storage), first);
  const third = enterShow(enterShow(first, 0, now, midpoint), 0, now, midpoint);
  assert.equal(third.xp, 9);
  assert.throws(() => enterShow(third, 0, now, midpoint), /limit has been reached/);
  assert.equal(enterShow(third, 0, now + 86_400_000, midpoint).showDaily.count, 1);
});

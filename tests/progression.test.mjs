import assert from 'node:assert/strict';
import test from 'node:test';
import { breed, hatch, newGame } from '../src/game/game.mjs';
import { gainXp, hatchXp, levelProgress, xpToNextLevel } from '../src/game/progression.mjs';
import { loadGame, saveGame } from '../src/storage/save.mjs';

// Check the reference thresholds and require distinct species at a discovery gate.
test('XP carries forward and waits at a discovery gate', () => {
  assert.deepEqual([1, 11, 22, 99].map(xpToNextLevel), [52, 281, 1810, null]);
  assert.equal(hatchXp(1, 11), 0);
  assert.equal(hatchXp(1, 11, true), 82);

  const collection = Array.from({ length: 29 }, (_, index) => String(index));
  const required = xpToNextLevel(43);
  const game = { level: 43, xp: 0, collection: [...collection, collection[0]] };
  const blocked = gainXp(game, required + 9);
  assert.deepEqual(levelProgress(blocked), { level: 43, xp: required + 9, required, missingSpecies: 1 });
  const promoted = gainXp({ ...blocked, collection: [...collection, 'New species'] }, 0);
  assert.equal(promoted.level, 44);
  assert.equal(promoted.xp, 9);
});

// A legacy XP balance survives migration and hatching the same egg twice is rejected.
test('legacy XP migrates once and a hatch saves its XP with the offspring', () => {
  const { level, ...legacy } = breed(newGame(), 0, 1, 1000);
  let value = JSON.stringify({ schema: 10, game: { ...legacy, xp: 60 } });
  const storage = { getItem: () => value, setItem: (_key, next) => { value = next; } };
  const game = loadGame(storage);
  assert.equal(game.level, 2);
  assert.equal(game.xp, 8);
  const hatched = hatch(game, game.egg.readyAt);
  assert.equal(hatched.xp, 48);
  saveGame(storage, hatched);
  assert.deepEqual(loadGame(storage), hatched);
  assert.throws(() => hatch(loadGame(storage), game.egg.readyAt));
});

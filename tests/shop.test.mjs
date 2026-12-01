import assert from 'node:assert/strict';
import test from 'node:test';
import { breed, buyEgg, hatch, newGame, recipe, shopEggs } from '../src/game/game.mjs';
import { placeParko } from '../src/game/habitat.mjs';
import { loadGame, saveGame } from '../src/storage/save.mjs';

// Rejected purchases leave state unchanged and a successful purchase charges once.
test('shop purchase respects progression, balance and incubator capacity', () => {
  const now = 10_000;
  const shopEgg = shopEggs.basic;
  const initial = newGame();
  assert.throws(() => buyEgg(initial, now), /unlock this egg/);

  const breeding = breed(initial, 0, 1, now);
  assert.throws(() => buyEgg(breeding, now), /incubator is occupied/);

  const readyAt = breeding.egg.readyAt;
  const habitat = placeParko(hatch(breeding, readyAt), readyAt);
  const short = { ...habitat, sliz: shopEgg.price - 1 };
  assert.throws(() => buyEgg(short, readyAt), /Not enough sliz/);
  assert.equal(short.sliz, 99);
  assert.equal(short.egg, null);

  const funded = { ...habitat, sliz: shopEgg.price };
  const purchased = buyEgg(funded, readyAt);
  assert.equal(funded.sliz, shopEgg.price);
  assert.equal(purchased.sliz, 0);
  assert.equal(purchased.egg.readyAt, readyAt + shopEgg.incubationMs);
  assert.throws(() => buyEgg(purchased, readyAt), /incubator is occupied/);
  assert.throws(() => hatch(purchased, purchased.egg.readyAt - 1), /not ready/);

  let saved = JSON.stringify({ schema: 2, game: funded });
  const storage = {
    getItem: () => saved,
    setItem(_key, value) {
      saved = value;
    },
  };
  assert.deepEqual(loadGame(storage), funded);
  const legacyEgg = { source: 'shop', readyAt: purchased.egg.readyAt };
  saved = JSON.stringify({ schema: 6, game: { ...purchased, egg: legacyEgg } });
  assert.equal(hatch(loadGame(storage), purchased.egg.readyAt).collection.at(-1), shopEgg.offspring);
  saveGame(storage, purchased);
  const reloaded = loadGame(storage);
  assert.deepEqual(reloaded, purchased);
  const hatched = hatch(reloaded, reloaded.egg.readyAt);
  assert.deepEqual(hatched.collection, [...recipe.parents, recipe.offspring, shopEgg.offspring]);
  const repeat = buyEgg({ ...hatched, sliz: shopEgg.price }, reloaded.egg.readyAt);
  const duplicates = hatch(repeat, repeat.egg.readyAt);
  assert.equal(duplicates.collection.filter(name => name === shopEgg.offspring).length, 2);
  const standard = buyEgg({ ...duplicates, sliz: 500 }, repeat.egg.readyAt, 'standard');
  assert.equal(standard.sliz, 0);
  assert.equal(standard.egg.readyAt, repeat.egg.readyAt + 60_000);
  const expanded = hatch(standard, standard.egg.readyAt);
  assert.equal(expanded.collection.at(-1), 'Spark-Shell');
  saveGame(storage, expanded);
  assert.deepEqual(loadGame(storage), expanded);
  saveGame(storage, hatched);
  assert.deepEqual(loadGame(storage), hatched);
});

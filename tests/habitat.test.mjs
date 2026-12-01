import assert from 'node:assert/strict';
import test from 'node:test';
import { breed, hatch, newGame } from '../src/game/game.mjs';
import {
  availableSliz, buildSecondHabitat, collectSliz, habitatProduction, placeParko, placeHabitatResident, upgradeFirstHabitat,
} from '../src/game/habitat.mjs';
import { loadGame, saveGame } from '../src/storage/save.mjs';

// Construction charges once and extra residents produce only after placement.
test('build, fill and reload the second habitat', () => {
  const egg = breed(newGame(), 0, 1, 1000);
  const now = egg.egg.readyAt;
  const starter = placeParko(hatch(egg, now), now);
  assert.throws(() => buildSecondHabitat({ ...starter, sliz: 25_000 }), /Level 4/);
  assert.throws(() => buildSecondHabitat({ ...starter, level: 4, sliz: 24_999 }), /Not enough sliz/);

  const collection = [...starter.collection, ...Array(4).fill('Parko')];
  let saved = JSON.stringify({ schema: 11, game: { ...starter, collection, level: 4, sliz: 25_000 } });
  const storage = { getItem: () => saved, setItem: (_key, value) => { saved = value; } };
  const game = buildSecondHabitat(loadGame(storage));
  assert.equal(game.sliz, 0);
  assert.throws(() => buildSecondHabitat(game), /already built/);
  assert.equal(habitatProduction(game.habitat), 15);
  const occupied = placeHabitatResident(game, now + 1000, 2);
  assert.deepEqual(occupied.habitat.secondResidents, [3]);
  assert.equal(availableSliz(occupied.habitat, now + 2000), 45);

  const full = placeHabitatResident(placeHabitatResident(occupied, now + 2000, 2), now + 2000, 2);
  assert.equal(habitatProduction(full.habitat), 60);
  assert.throws(() => placeHabitatResident(full, now + 2000, 2), /open slot/);
  const collected = collectSliz(full, now + 2000);
  assert.equal(collected.sliz, 45);
  assert.deepEqual(collected.habitat.secondResidents, [3, 4, 5]);
  saveGame(storage, collected);
  assert.deepEqual(loadGame(storage), collected);
  saveGame(storage, { ...collected, habitat: { ...collected.habitat, secondResidents: [3, 3] } });
  assert.throws(() => loadGame(storage), /invalid game save/);
});

// An upgrade preserves earlier production and grants only the starter habitat bonus.
test('upgrade the starter habitat and assign each Parko at most once', () => {
  const egg = breed(newGame(), 0, 1, 1000);
  const now = egg.egg.readyAt;
  const starter = placeParko(hatch(egg, now), now);
  const funded = {
    ...starter,
    level: 4,
    sliz: 28_000,
    collection: [...starter.collection, ...Array(7).fill('Parko')],
  };
  assert.throws(() => upgradeFirstHabitat({ ...funded, level: 1 }, now), /requires Level 2/);
  assert.throws(() => upgradeFirstHabitat({ ...funded, sliz: 2999 }, now), /Not enough sliz/);

  const second = placeHabitatResident(buildSecondHabitat(funded), now, 2);
  let value = JSON.stringify({ schema: 12, game: second });
  const storage = { getItem: () => value, setItem: (_key, next) => { value = next; } };
  const upgraded = upgradeFirstHabitat(loadGame(storage), now + 1000);
  assert.equal(upgraded.sliz, 0);
  assert.equal(habitatProduction(upgraded.habitat), 30.75);
  assert.equal(availableSliz(upgraded.habitat, now + 5000), 153);
  assert.throws(() => upgradeFirstHabitat(upgraded, now), /already upgraded/);

  let full = upgraded;
  for (let index = 0; index < 5; index += 1) full = placeHabitatResident(full, now + 5000, 1);
  assert.deepEqual(full.habitat.firstResidents, [4, 5, 6, 7, 8]);
  assert.equal(habitatProduction(full.habitat), 109.5);
  assert.throws(() => placeHabitatResident(full, now + 5000, 1), /open slot/);
  saveGame(storage, full);
  assert.deepEqual(loadGame(storage), full);
  saveGame(storage, { ...full, habitat: { ...full.habitat, firstResidents: [3] } });
  assert.throws(() => loadGame(storage), /invalid game save/);
});

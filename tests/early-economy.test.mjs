import assert from 'node:assert/strict';
import test from 'node:test';
import { breed, buyEgg, hatch, newGame, recipe, shopEggs } from '../src/game/game.mjs';
import {
  availableSliz, buildSecondHabitat, collectSliz, firstHabitatUpgrade, placeHabitatResident,
  placeParko, secondHabitat, upgradeFirstHabitat,
} from '../src/game/habitat.mjs';

// Use a fresh save and advance game time while earning every purchase through production.
test('a fresh player can buy an egg, upgrade Habitat 1 and build Habitat 2', t => {
  const startedAt = 1000;
  let now = startedAt;
  let game = newGame();

  function hatchCurrentEgg() {
    now = game.egg.readyAt;
    game = hatch(game, now);
  }

  function earn(price) {
    const deadline = startedAt + 30 * 60 * 1000;
    while (game.sliz + availableSliz(game.habitat, now) < price) {
      assert.ok(now < deadline, `Could not earn ${price} sliz in the opening route.`);
      now += 1000;
    }
    if (game.sliz < price) game = collectSliz(game, now);
  }

  function breedParko() {
    game = breed(game, 0, 1, now);
    hatchCurrentEgg();
  }

  breedParko();
  game = placeParko(game, now);
  earn(shopEggs.basic.price);
  t.diagnostic(`First egg purchase: ${(now - startedAt) / 1000}s`);
  game = buyEgg(game, now);
  hatchCurrentEgg();
  assert.equal(game.level, 2);

  earn(recipe.price);
  breedParko();
  game = placeHabitatResident(game, now, 1);
  earn(firstHabitatUpgrade.price);
  game = upgradeFirstHabitat(game, now);
  t.diagnostic(`Habitat 1 upgrade: ${(now - startedAt) / 1000}s`);

  for (let count = 0; count < 4; count += 1) {
    earn(recipe.price);
    breedParko();
    game = placeHabitatResident(game, now, 1);
  }
  assert.equal(game.level, secondHabitat.level);
  const filledAt = now;
  earn(secondHabitat.price);
  game = buildSecondHabitat(game);
  assert.deepEqual(game.habitat.secondResidents, []);
  assert.equal(game.habitat.firstResidents.length, 5);
  t.diagnostic(`Habitat 2 built: ${(now - startedAt) / 1000}s`);
  t.diagnostic(`Accumulation after filling Habitat 1: ${(now - filledAt) / 1000}s`);
});

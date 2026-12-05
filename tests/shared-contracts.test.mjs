import assert from 'node:assert/strict';
import test from 'node:test';
import { arenaOutcome, isValidDuel, startDuel } from '../src/game/arena.mjs';
import { DAY_MS, hasValidDeadline, isDeadlineReady, remainingMs } from '../src/game/clock.mjs';
import { hatchCosmicEgg } from '../src/game/crater.mjs';
import { breed, breedingBlock, eggPurchaseBlock, hatch, isCollectionEntrant, isCollectionExtension, newGame, recipe, shopEggs } from '../src/game/game.mjs';
import {
  buildHabitatBlock, buildSecondHabitat, collectSliz, placeParko, placeParkoBlock,
  upgradeFirstHabitat, upgradeHabitatBlock,
} from '../src/game/habitat.mjs';
import { isRaceEntrant, isValidRace, startTraining } from '../src/game/race.mjs';
import { enterShow, isValidShow } from '../src/game/show.mjs';
import { claimExpedition, isValidSpaceProgress, launchExpedition, nextFragmentWeekAt } from '../src/game/spaceport.mjs';
import { changeBalances, currencyShortfall } from '../src/game/wallet.mjs';
import { setViewProperty } from '../src/ui/view-properties.mjs';

// Use duplicate species names to distinguish individual index identity from the species.
const now = 1_000_000;
function fundedGame() {
  return {
    ...newGame(), sliz: 28_000, level: 4,
    collection: [...recipe.parents, recipe.offspring, recipe.offspring],
    habitat: { lastAt: now, reserveUnits: 0 },
  };
}

test('all five entrant actions share index boundaries and preserve individual identity', () => {
  const game = fundedGame();
  assert.equal(isRaceEntrant, isCollectionEntrant);
  const actions = [
    index => breed(game, 0, index, now),
    index => startTraining(game, index, now),
    index => startDuel(game, index),
    index => enterShow(game, index, now, () => .5),
    index => launchExpedition(game, index, now),
  ];
  for (const index of [null, undefined, -1, .5, '1', NaN, Infinity, 4]) {
    assert.equal(isCollectionEntrant(index, game.collection), false);
    for (const action of actions) assert.throws(() => action(index), /Choose/);
  }
  assert.equal(isCollectionEntrant(0, game.collection), true);
  assert.throws(() => breed(game, 0, 0, now), /two different snails/);
  assert.equal(startTraining(game, 3, now).race.entrant, 3);
  const duel = startDuel(game, 3).duel;
  assert.equal(duel.entrant, 3);
  assert.equal(arenaOutcome(duel), null);
  assert.equal(enterShow(game, 3, now, () => .5).showEntrant, 3);
  assert.equal(launchExpedition(game, 3, now).expedition.entrant, 3);
  assert.equal(breed(game, 2, 3, now).egg.source, 'hybrid');
  assert.equal(isValidRace({ entrant: 4, startedAt: now }, game.collection), false);
  assert.equal(isValidDuel({ ...duel, entrant: 4 }, game.collection), false);
  assert.equal(isValidSpaceProgress({ ...game, expedition: { entrant: 4, readyAt: now } }), false);
  assert.equal(isCollectionExtension(game.collection, [...game.collection, 'Parko']), true);
  assert.equal(isCollectionExtension(game.collection, game.collection.slice(0, 3)), false);
  assert.equal(isCollectionExtension(game.collection, ['Kapljica', ...game.collection.slice(1)]), false);
  assert.equal(game.sliz, 28_000);
});

test('deadline boundaries, calendar units and invalid egg sources remain distinct', () => {
  const game = fundedGame();
  const entry = { readyAt: now };
  assert.equal(hasValidDeadline(entry), true);
  for (const invalid of [null, {}, { readyAt: 0 }, { readyAt: -1 }, { readyAt: 1.5 }]) {
    assert.equal(hasValidDeadline(invalid), false);
    assert.equal(isDeadlineReady(invalid, now), false);
  }
  assert.equal(remainingMs(null, now), 0);
  assert.equal(remainingMs(entry, now - 1), 1);
  assert.equal(isDeadlineReady(entry, now - 1), false);
  assert.equal(isDeadlineReady(entry, now), true);
  assert.equal(isDeadlineReady(entry, now + 1), true);
  assert.equal(isDeadlineReady(entry, NaN), false);
  const egg = { ...game, egg: entry };
  assert.throws(() => hatch(egg, now - 1), /not ready/);
  assert.equal(hatch(egg, now).collection.length, 5);
  assert.throws(() => hatch({ ...game, egg: { ...entry, source: 'shop', offerId: 'unknown' } }, now), /available egg/);
  const cosmic = { ...game, craterEgg: entry };
  assert.throws(() => hatchCosmicEgg(cosmic, now - 1), /not ready/);
  assert.equal(hatchCosmicEgg(cosmic, now).collection.at(-1), 'Starfall-Infant');
  const expedition = { ...game, expedition: { ...entry, entrant: 2 } };
  assert.throws(() => claimExpedition(expedition, now - 1), /not ready/);
  assert.equal(claimExpedition(expedition, now).cosmicFragments, 3);
  assert.equal(nextFragmentWeekAt(7 * DAY_MS - 1), 7 * DAY_MS);
  assert.equal(nextFragmentWeekAt(7 * DAY_MS), 14 * DAY_MS);
});

test('habitat controls and transactions use identical restrictions and exact reserve settlement', () => {
  const game = fundedGame();
  for (const [block, action, variants] of [
    [placeParkoBlock, placeParko, [newGame(), game]],
    [buildHabitatBlock, buildSecondHabitat, [{ ...game, habitat: null }, { ...game, level: 3 }, { ...game, sliz: 24_999 }]],
    [upgradeHabitatBlock, upgradeFirstHabitat, [{ ...game, habitat: null }, { ...game, level: 1 }, { ...game, sliz: 2999 }]],
  ]) {
    for (const variant of variants) {
      const reason = block(variant);
      assert.notEqual(reason, '');
      assert.throws(() => action(variant, now), { message: reason });
    }
  }
  assert.equal(buildHabitatBlock(game), '');
  assert.equal(upgradeHabitatBlock(game), '');
  assert.equal(buildSecondHabitat(game).sliz, 3000);
  assert.equal(upgradeFirstHabitat(game, now).sliz, 25_000);
  const collected = collectSliz(game, now + 67);
  assert.equal(collected.sliz, game.sliz + 1);
  assert.equal(collected.habitat.reserveUnits, 500);
  assert.equal(collected.habitat.lastAt, now + 67);
  assert.equal(game.habitat.reserveUnits, 0);
  assert.throws(() => collectSliz(collected, now + 67), /no whole sliz/);
});

test('the saved exhibition rank uses the same strict tie rule as the award', () => {
  const game = fundedGame();
  const saved = {
    ...game, showEntrant: 2, showDaily: { day: 0, count: 1 },
    showResult: { score: 10, opponents: [10, 9, 11], place: 2 },
  };
  assert.equal(isValidShow(saved), true);
  assert.equal(isValidShow({ ...saved, showResult: { ...saved.showResult, place: 3 } }), false);
});

test('shared slot and wallet previews preserve rejection order and transaction authority', () => {
  const game = fundedGame();
  const empty = { ...game, sliz: 0 };
  const occupied = { ...empty, egg: { readyAt: now + 1000 } };
  assert.equal(breedingBlock(game), '');
  assert.equal(breedingBlock(empty), 'Not enough sliz.');
  assert.equal(eggPurchaseBlock(empty, shopEggs.basic), 'Not enough sliz.');
  assert.equal(breedingBlock(occupied), 'The incubator is occupied.');
  assert.equal(eggPurchaseBlock(occupied, shopEggs.basic), 'The incubator is occupied.');
  assert.throws(() => breed(occupied, null, 1, now), /occupied/);
  assert.throws(() => breed(empty, null, 1, now), /two different snails/);
  assert.throws(() => breed(empty, 0, 1, now), /Not enough sliz/);
  assert.equal(currencyShortfall(empty, 'sliz', 1), 'Not enough sliz.');
  assert.equal(currencyShortfall(empty, 'sliz', 0), '');
  assert.throws(() => changeBalances(empty, { sliz: -1 }), { message: currencyShortfall(empty, 'sliz', 1) });
  assert.equal(empty.sliz, 0);
});

test('state-derived property updates write only a real change', () => {
  let current = 'old';
  let writes = 0;
  const element = {
    get textContent() { return current; },
    set textContent(value) { current = value; writes += 1; },
  };
  setViewProperty(element, 'textContent', 'old');
  assert.equal(writes, 0);
  setViewProperty(element, 'textContent', 'new');
  assert.equal(writes, 1);
  setViewProperty(element, 'textContent', 'new');
  assert.equal(writes, 1);
  assert.equal(current, 'new');
});

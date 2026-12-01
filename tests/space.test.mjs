import assert from 'node:assert/strict';
import test from 'node:test';
import { cosmicEgg, hatchCosmicEgg, placeCosmicEgg } from '../src/game/crater.mjs';
import { newGame } from '../src/game/game.mjs';
import { claimExpedition, launchExpedition, solarCore } from '../src/game/spaceport.mjs';
import { loadGame, saveGame } from '../src/storage/save.mjs';

// A claim credits fragments once and a cosmic egg never occupies the normal slot.
test('expedition and crater rewards survive reload without double credit', () => {
  const now = 1_000_000;
  const game = {
    ...newGame(),
    sliz: 0,
    collection: ['Plamenko', 'Kapljica', 'Parko'],
    habitat: { lastAt: now, reserveUnits: 0 },
    egg: { source: 'shop', readyAt: now + 30_000 },
    cosmicFragments: 67,
  };
  assert.throws(() => launchExpedition(newGame(), 0, now), /habitat/);
  assert.throws(() => placeCosmicEgg(game, now), /Not enough/);
  const launched = launchExpedition(game, 1, now);
  const expeditionDue = now + solarCore.durationMs;
  assert.throws(() => launchExpedition(launched, 0, now), /already active/);
  assert.throws(() => claimExpedition(launched, expeditionDue - 1), /not ready/);

  const claimed = claimExpedition(launched, expeditionDue);
  assert.equal(claimed.cosmicFragments, 70);
  assert.throws(() => claimExpedition(claimed, expeditionDue), /not ready/);
  const second = launchExpedition(claimed, 0, expeditionDue);
  const secondDue = second.expedition.readyAt;
  const limited = claimExpedition(second, secondDue);
  assert.throws(() => launchExpedition(limited, 0, secondDue), /weekly fragment limit/);
  assert.ok(launchExpedition(limited, 0, 7 * solarCore.durationMs).expedition);

  const placed = placeCosmicEgg(claimed, expeditionDue);
  assert.equal(placed.cosmicFragments, 0);
  assert.equal(placed.egg, game.egg);
  assert.throws(() => placeCosmicEgg(placed, expeditionDue), /already holds/);
  assert.throws(() => hatchCosmicEgg(placed, placed.craterEgg.readyAt - 1), /not ready/);
  let record;
  const storage = { getItem: () => record, setItem: (_key, value) => { record = value; } };
  saveGame(storage, placed);
  const restored = loadGame(storage);
  const hatched = hatchCosmicEgg(restored, restored.craterEgg.readyAt);
  assert.equal(hatched.collection.at(-1), cosmicEgg.offspring);
  assert.deepEqual(hatched.egg, game.egg);
  assert.throws(() => hatchCosmicEgg(hatched, restored.craterEgg.readyAt), /not ready/);
});

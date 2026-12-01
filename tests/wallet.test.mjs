import assert from 'node:assert/strict';
import test from 'node:test';
import { newGame } from '../src/game/game.mjs';
import { changeBalances, currencyBalance, isValidWallet } from '../src/game/wallet.mjs';
import { loadGame, saveGame } from '../src/storage/save.mjs';

// A rejected multi-currency update must leave every original balance untouched.
test('wallet validates atomic changes and restores all currency balances', () => {
  const initial = newGame();
  assert.equal(currencyBalance(initial, 'diamonds'), 0);
  assert.throws(() => changeBalances(initial, { diamonds: 3, sliz: -751 }), /Not enough sliz/);
  assert.equal(currencyBalance(initial, 'diamonds'), 0);
  assert.equal(initial.sliz, 750);
  assert.throws(() => changeBalances(initial, { diamonds: 1.5 }), /Invalid currency transaction/);
  assert.throws(() => changeBalances(initial, { xp: 1 }), /Invalid currency transaction/);

  const updated = changeBalances(initial, {
    diamonds: 2, dust: 5, cosmicStones: 1, wholeToken: -1, halfToken: 2,
  });
  assert.deepEqual(updated.timeTokens, { whole: 0, half: 2 });
  assert.deepEqual(initial.timeTokens, { whole: 1, half: 0 });
  assert.equal(currencyBalance(updated, 'cosmicStones'), 1);
  assert.equal(isValidWallet({ ...updated, dust: -1 }), false);
  assert.throws(() => changeBalances(updated, { dust: Number.MAX_SAFE_INTEGER }), /out of range/);

  let record;
  const storage = { getItem: () => record, setItem: (_key, value) => { record = value; } };
  saveGame(storage, updated);
  assert.deepEqual(loadGame(storage), updated);
});

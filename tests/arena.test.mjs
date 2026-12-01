import assert from 'node:assert/strict';
import test from 'node:test';
import { arenaOutcome, playDuelTurn, startDuel } from '../src/game/arena.mjs';
import { newGame } from '../src/game/game.mjs';
import { loadGame, saveGame } from '../src/storage/save.mjs';

// A charged Trail can win after guarding, and each saved turn restores exactly.
test('arena validates moves and resumes a duel without changing the balance', () => {
  const initial = newGame();
  assert.throws(() => startDuel(initial, null), /Choose a snail/);
  const active = startDuel(initial, 1);
  assert.throws(() => startDuel(active, 0), /already in progress/);
  assert.throws(() => playDuelTurn(active, 'trail'), /needs 3 energy/);

  const guarded = playDuelTurn(active, 'guard');
  assert.equal(guarded.duel.playerHp, 33);
  assert.equal(guarded.duel.energy, 1);
  assert.equal(active.duel.playerHp, 40);

  let record = JSON.stringify({ schema: 5, game: initial });
  const storage = { getItem: () => record, setItem: (_key, value) => { record = value; } };
  assert.deepEqual(loadGame(storage), initial);
  saveGame(storage, guarded);
  const restored = loadGame(storage);
  assert.deepEqual(restored, guarded);

  const charged = playDuelTurn(playDuelTurn(restored, 'attack'), 'attack');
  const victory = playDuelTurn(charged, 'trail');
  assert.equal(arenaOutcome(victory.duel), 'win');
  assert.equal(victory.duel.playerHp, 5);
  assert.equal(victory.sliz, initial.sliz);
  assert.throws(() => playDuelTurn(victory, 'attack'), /Start a training duel/);

  const defeat = ['attack', 'attack', 'attack'].reduce(playDuelTurn, startDuel(victory, 0));
  assert.equal(arenaOutcome(defeat.duel), 'loss');
  assert.equal(defeat.sliz, initial.sliz);
});

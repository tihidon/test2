import { newGame } from '../game/game.mjs';
import { isValidGame } from '../game/state.mjs';
import { startingTimeTokens } from '../game/timebreaker.mjs';

const key = 'snail-city:test2:prototype';
const version = 10;

// Read and migrate saved data before validating game state.
export function loadGame(storage) {
  const saved = storage.getItem(key);
  if (saved === null) return newGame();

  const { schema, game: savedGame } = JSON.parse(saved);
  let game = schema === 1 && savedGame ? { ...savedGame, habitat: null } : savedGame;
  if (schema < 7 && game && game.timeTokens === undefined) {
    game = { ...game, timeTokens: { ...startingTimeTokens } };
  }
  if (![1, 2, 3, 4, 5, 6, 7, 8, 9, version].includes(schema) || !isValidGame(game)) {
    throw new Error('Unknown or invalid game save.');
  }
  return game;
}

// Write the game state with its save format version.
export function saveGame(storage, game) {
  storage.setItem(key, JSON.stringify({ schema: version, game }));
}

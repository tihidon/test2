import { isDeadlineReady } from './clock.mjs';
import { changeBalances } from './wallet.mjs';

// Prototype token values in milliseconds and the initial token inventory.
export const tokenReductionMs = Object.freeze({ half: 10_000, whole: 30_000 });
export const startingTimeTokens = Object.freeze({ whole: 1, half: 0 });

// Exchange one whole token for two halves in a single state update.
export function splitTimeToken(game) {
  const { whole } = game.timeTokens;
  if (whole === 0) throw new Error('No whole time tokens available.');
  return changeBalances(game, { wholeToken: -1, halfToken: 2 });
}

// Shorten an active incubation without spending a token on a ready or missing egg.
export function useTimeToken(game, type, now) {
  if (!Object.hasOwn(tokenReductionMs, type)) throw new Error('Choose a valid time token.');
  if (!game.egg || isDeadlineReady(game.egg, now)) throw new Error('No egg is still incubating.');
  if (game.timeTokens[type] === 0) throw new Error('No tokens of this type available.');

  const readyAt = Math.max(now, game.egg.readyAt - tokenReductionMs[type]);
  return {
    ...changeBalances(game, { [type === 'whole' ? 'wholeToken' : 'halfToken']: -1 }),
    egg: { ...game.egg, readyAt },
  };
}

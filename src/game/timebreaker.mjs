// Prototype token values in milliseconds and the initial token inventory.
export const tokenReductionMs = Object.freeze({ half: 10_000, whole: 30_000 });
export const startingTimeTokens = Object.freeze({ whole: 1, half: 0 });

export function isValidTimeTokens(tokens) {
  return Number.isSafeInteger(tokens?.whole) && tokens.whole >= 0
    && Number.isSafeInteger(tokens.half) && tokens.half >= 0;
}

// Exchange one whole token for two halves in a single state update.
export function splitTimeToken(game) {
  const { whole, half } = game.timeTokens;
  if (whole === 0) throw new Error('No whole time tokens available.');
  return { ...game, timeTokens: { whole: whole - 1, half: half + 2 } };
}

// Shorten an active incubation without spending a token on a ready or missing egg.
export function useTimeToken(game, type, now) {
  if (!Object.hasOwn(tokenReductionMs, type)) throw new Error('Choose a valid time token.');
  if (!game.egg || game.egg.readyAt <= now) throw new Error('No egg is still incubating.');
  if (game.timeTokens[type] === 0) throw new Error('No tokens of this type available.');

  const readyAt = Math.max(now, game.egg.readyAt - tokenReductionMs[type]);
  return {
    ...game,
    egg: { ...game.egg, readyAt },
    timeTokens: { ...game.timeTokens, [type]: game.timeTokens[type] - 1 },
  };
}

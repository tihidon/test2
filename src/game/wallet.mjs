// Currency IDs and labels shared by game transactions and the wallet display.
export const currencies = Object.freeze({
  sliz: 'Sliz',
  diamonds: 'Diamonds',
  dust: 'Stardust',
  cosmicStones: 'Cosmic stones',
  cosmicFragments: 'Cosmic fragments',
  wholeToken: 'Whole time tokens',
  halfToken: 'Half time tokens',
});

const tokenFields = Object.freeze({ wholeToken: 'whole', halfToken: 'half' });

export function currencyBalance(game, id) {
  const field = tokenFields[id];
  return (field ? game.timeTokens?.[field] : game[id]) ?? 0;
}

// Share the same affordability feedback across preview and authoritative transactions.
function insufficientBalanceMessage(id) {
  return `Not enough ${currencies[id].toLowerCase()}.`;
}

export function currencyShortfall(game, id, price) {
  return currencyBalance(game, id) < price ? insufficientBalanceMessage(id) : '';
}

// Reject incomplete required balances, invalid quantities and unsafe integers.
export function isValidWallet(game) {
  if (!Number.isSafeInteger(game.sliz) || !Number.isSafeInteger(game.timeTokens?.whole)
    || !Number.isSafeInteger(game.timeTokens?.half)) return false;

  return Object.keys(currencies).every(id => {
    const field = tokenFields[id];
    const value = field ? game.timeTokens[field] : game[id];
    return value === undefined || (Number.isSafeInteger(value) && value >= 0);
  });
}

// Validate all changes on a copy so a rejected transaction leaves the original intact.
export function changeBalances(game, deltas) {
  const updated = { ...game };
  for (const [id, delta] of Object.entries(deltas)) {
    if (!Object.hasOwn(currencies, id) || !Number.isSafeInteger(delta)) {
      throw new Error('Invalid currency transaction.');
    }
    const next = currencyBalance(game, id) + delta;
    if (!Number.isSafeInteger(next)) throw new Error('Currency balance is out of range.');
    if (next < 0) throw new Error(insufficientBalanceMessage(id));
    if (delta === 0) continue;

    const field = tokenFields[id];
    if (field) updated.timeTokens = { ...updated.timeTokens, [field]: next };
    else updated[id] = next;
  }
  return updated;
}

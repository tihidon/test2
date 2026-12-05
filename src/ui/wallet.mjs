import { currencies, currencyBalance } from '../game/wallet.mjs';
import { setViewProperty } from './view-properties.mjs';

// Keep the primary balance in the header and secondary currencies in a disclosure.
export function createWalletView() {
  const sliz = document.querySelector('#balance');
  const list = document.querySelector('#wallet-balances');
  const fields = Object.entries(currencies).filter(([id]) => id !== 'sliz').map(([id, label]) => {
    const item = document.createElement('li');
    list.append(item);
    return { id, label, item };
  });
  const numbers = new Intl.NumberFormat('en');

  return game => {
    setViewProperty(sliz, 'textContent', `${currencyBalance(game, 'sliz')} sliz`);
    for (const { id, label, item } of fields) {
      setViewProperty(item, 'textContent', `${label}: ${numbers.format(currencyBalance(game, id))}`);
    }
  };
}

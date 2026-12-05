import { isCollectionExtension } from '../game/game.mjs';

// Show the snail collection and confirm new hatches.
export function createCollectionView() {
  const list = document.querySelector('#collection');
  const status = document.querySelector('#collection-status');

  let renderedCollection;

  return {
    render(snails) {
      // The domain replaces the collection when a snail is added.
      if (snails === renderedCollection) return;
      const start = isCollectionExtension(renderedCollection, snails) ? renderedCollection.length : 0;
      if (start === 0) list.replaceChildren();
      for (const name of snails.slice(start)) {
        const item = document.createElement('li');
        item.textContent = name;
        list.append(item);
      }
      renderedCollection = snails;
    },
    showStatus(message) {
      status.textContent = message;
    },
  };
}

// Show the snail collection and confirm new hatches.
export function createCollectionView() {
  const list = document.querySelector('#collection');
  const status = document.querySelector('#collection-status');

  let renderedCollection;

  return {
    render(snails) {
      // The domain replaces the collection when a snail is added.
      if (snails === renderedCollection) return;
      list.replaceChildren(...snails.map(name => {
        const item = document.createElement('li');
        item.textContent = name;
        return item;
      }));
      renderedCollection = snails;
    },
    showStatus(message) {
      status.textContent = message;
    },
  };
}

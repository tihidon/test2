// Show the snail collection and confirm new hatches.
export function createCollectionView() {
  const list = document.querySelector('#collection');
  const status = document.querySelector('#collection-status');

  return {
    render(snails) {
      list.replaceChildren(...snails.map(name => {
        const item = document.createElement('li');
        item.textContent = name;
        return item;
      }));
    },
    showStatus(message) {
      status.textContent = message;
    },
  };
}

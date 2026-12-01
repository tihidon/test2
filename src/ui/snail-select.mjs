// Keep an individual option for each snail and preserve the selected position.
export function createSnailSelects(selects) {
  let renderedCollection;
  return collection => {
    if (collection === renderedCollection) return;
    renderedCollection = collection;
    const counts = new Map();
    const labels = collection.map(name => {
      const count = (counts.get(name) ?? 0) + 1;
      counts.set(name, count);
      return count === 1 ? name : `${name} #${count}`;
    });

    for (const select of selects) {
      const selected = select.value;
      select.replaceChildren(new Option('Choose a snail', ''));
      labels.forEach((label, index) => select.add(new Option(label, String(index))));
      select.value = selected;
    }
  };
}

// An empty selection must be rejected instead of being read as index zero.
export function selectedSnail(select) {
  return select.value === '' ? null : Number(select.value);
}

// Reuse the numbered option label in status text for a recorded entrant.
export function snailOptionLabel(select, index) {
  return select.options[index + 1].label;
}

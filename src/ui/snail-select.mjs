import { isCollectionExtension } from '../game/game.mjs';
import { setViewProperty } from './view-properties.mjs';

// Keep an individual option for each snail and preserve the selected position.
export function createSnailSelects(selects) {
  let renderedCollection;
  const counts = new Map();
  return collection => {
    if (collection === renderedCollection) return;
    const start = isCollectionExtension(renderedCollection, collection) ? renderedCollection.length : 0;
    if (start === 0) counts.clear();
    const labels = collection.slice(start).map(name => {
      const count = (counts.get(name) ?? 0) + 1;
      counts.set(name, count);
      return count === 1 ? name : `${name} #${count}`;
    });

    for (const select of selects) {
      const selected = select.value;
      if (start === 0) select.replaceChildren(new Option('Choose a snail', ''));
      labels.forEach((label, index) => select.add(new Option(label, String(start + index))));
      setViewProperty(select, 'value', selected);
    }
    renderedCollection = collection;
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

// Keep the saved entrant selected while its activity prevents a new selection.
export function lockSnailSelect(select, entry, locked) {
  if (locked) setViewProperty(select, 'value', String(entry.entrant));
  setViewProperty(select, 'disabled', locked);
}

// Wire one selected-entrant intent once when the native control is mounted.
export function bindSnailIntent(button, select, onSelect) {
  button.addEventListener('click', () => onSelect(selectedSnail(select)));
}

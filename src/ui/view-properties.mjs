// Avoid invalidating an unchanged state-derived property; explicit action feedback stays with its view.
export function setViewProperty(element, key, value) {
  if (element[key] !== value) element[key] = value;
}

// Recipe 104 from the test1 catalog. Love House starts unlocked in this prototype.
export const recipe = Object.freeze({
  parents: Object.freeze(['Plamenko', 'Kapljica']),
  offspring: 'Parko',
  price: Math.round(500 * 1.5),
  incubationMs: 5000,
});

// Starting balance and collection.
export function newGame() {
  return { sliz: recipe.price, egg: null, collection: [...recipe.parents], habitat: null };
}

// Validate the parents and balance, charge the cost and set the hatch deadline.
export function breed(state, first, second, now) {
  if (state.collection.includes(recipe.offspring)) throw new Error('This recipe is already complete.');
  if (state.egg) throw new Error('The incubator is occupied.');
  if (state.sliz < recipe.price) throw new Error('Not enough sliz.');
  if (first === second || ![first, second].every(name => recipe.parents.includes(name))) {
    throw new Error('Choose Plamenko and Kapljica.');
  }

  return {
    ...state,
    sliz: state.sliz - recipe.price,
    egg: { readyAt: now + recipe.incubationMs },
  };
}

// Replace the ready egg with a new snail in the collection.
export function hatch(state, now) {
  if (!state.egg || now < state.egg.readyAt) {
    throw new Error('The egg is not ready yet.');
  }

  return { ...state, egg: null, collection: [...state.collection, recipe.offspring] };
}

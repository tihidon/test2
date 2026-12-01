// Keep the test1 egg categories in tier order. Only existing offspring are assigned.
export const eggCategories = Object.freeze({
  basic: Object.freeze({
    name: 'Basic Egg', tier: 0, unlockLevel: 1, price: 100, incubationMs: 30_000,
    offspring: 'Twig-Tail',
  }),
  standard: Object.freeze({
    name: 'Standard Egg', tier: 1, unlockLevel: 1, price: 500, incubationMs: 60_000,
    offspring: 'Spark-Shell',
  }),
  spotted: Object.freeze({
    name: 'Spotted Egg', tier: 2, unlockLevel: 8, price: 15_000, incubationMs: 300_000,
    offspring: 'Speckle-Shell',
  }),
  shiny: Object.freeze({
    name: 'Shiny Egg', tier: 3, unlockLevel: 11, price: 80_000, incubationMs: 600_000,
  }),
  rare: Object.freeze({
    name: 'Rare Egg', tier: 4, unlockLevel: 11, price: 300_000, incubationMs: 3_600_000,
  }),
  epic: Object.freeze({
    name: 'Epic Egg', tier: 5, unlockLevel: 22, price: 450_000, incubationMs: 43_200_000,
  }),
  heroic: Object.freeze({
    name: 'Heroic Egg', tier: 6, unlockLevel: 33, price: 1_500_000, incubationMs: 172_800_000,
  }),
  mythic: Object.freeze({
    name: 'Mythic Egg', tier: 7, unlockLevel: 44, price: 80_000_000, diamonds: 1500,
    incubationMs: 259_200_000,
  }),
  cosmic: Object.freeze({
    name: 'Cosmic Fall', tier: 8, unlockLevel: 11, price: 70, incubationMs: 432_000_000,
    offspring: 'Starfall-Infant', currency: 'cosmicFragments',
  }),
});

// Only categories with an assigned offspring and a sliz price enter the shop transaction.
export const shopEggs = Object.freeze(Object.fromEntries(
  Object.entries(eggCategories).filter(([, category]) => category.offspring && !category.currency),
));

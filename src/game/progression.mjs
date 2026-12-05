// XP thresholds and species gates from the test1 progression rules.
const maxLevel = 99;
const discoveryGates = Object.freeze({ 44: 30, 55: 45, 66: 60, 77: 75, 88: 90, 99: 105 });
const fullCreditLevels = [5, 11, 16, 24, 28, 36];
const belowTierHybridRates = [.8, .6, .45, .3, .15];
const eggXp = [20, 40, 80, 150, 300, 400, 500, 1000, 2000];

export function xpToNextLevel(level) {
  if (level >= maxLevel) return null;
  const base = 30 + 22 * level + 9 * Math.max(0, level - 10) ** 2;
  const multiplier = level < 66 ? 1
    : level < 70 ? 1.5
      : level < 80 ? 1.5 + .09 * (level - 70)
        : level < 87 ? 2.4 : 5.8;
  return Math.round(base * multiplier);
}

// Apply the reference hatch award for the tier and the player's current level.
export function hatchXp(tier, level, hybrid = false) {
  const firstReducedLevel = fullCreditLevels[tier];
  if (firstReducedLevel === undefined || level < firstReducedLevel) {
    return eggXp[tier] + (hybrid ? 50 : 0);
  }
  if (!hybrid) return 0;
  return Math.round(eggXp[tier] * (belowTierHybridRates[level - firstReducedLevel] ?? 0)) + 50;
}

// Use one discovery gate for both the level transaction and its explanation.
function missingSpeciesAt(level, discovered) {
  return Math.max(0, (discoveryGates[level + 1] ?? 0) - discovered);
}

// Carry unused XP forward and hold it when a discovery requirement blocks a level.
export function gainXp(game, amount) {
  let level = game.level ?? 1;
  let xp = (game.xp ?? 0) + amount;
  if (!Number.isSafeInteger(amount) || amount < 0 || !Number.isSafeInteger(xp)) {
    throw new Error('Invalid XP award.');
  }

  const discovered = new Set(game.collection).size;
  while (level < maxLevel) {
    const required = xpToNextLevel(level);
    if (xp < required || missingSpeciesAt(level, discovered) > 0) break;
    xp -= required;
    level += 1;
  }
  return { ...game, level, xp };
}

// Describe the same threshold and discovery gate used by the level calculation.
export function levelProgress(game) {
  const level = game.level ?? 1;
  const xp = game.xp ?? 0;
  const required = xpToNextLevel(level);
  const missingSpecies = missingSpeciesAt(level, new Set(game.collection).size);
  return { level, xp, required, missingSpecies };
}

// Validate progression fields and allow defaults for older saves.
export function isValidProgress(game) {
  const { level = 1, xp = 0 } = game;
  return Number.isInteger(level) && level >= 1 && level <= maxLevel
    && Number.isSafeInteger(xp) && xp >= 0;
}

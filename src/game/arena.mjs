// Fixed training stats keep the first Arena independent of progression and rewards.
export const arenaTraining = Object.freeze({
  playerHp: 40,
  opponentHp: 34,
  opponentDamage: 14,
  attackDamage: 8,
  trailDamage: 18,
  maxEnergy: 3,
});

function isEntrant(entrant, collection) {
  return Number.isInteger(entrant) && entrant >= 0 && entrant < collection.length;
}

// A duel ends as soon as either snail reaches zero health.
export function arenaOutcome(duel) {
  if (duel.opponentHp === 0) return 'win';
  if (duel.playerHp === 0) return 'loss';
  return null;
}

// Start one training duel with a snail selected from the collection.
export function startDuel(game, entrant) {
  if (!isEntrant(entrant, game.collection)) throw new Error('Choose a snail from your collection.');
  if (game.duel && !arenaOutcome(game.duel)) throw new Error('Training is already in progress.');

  const { playerHp, opponentHp } = arenaTraining;
  return { ...game, duel: { entrant, playerHp, opponentHp, energy: 0 } };
}

// Resolve the chosen move before the opponent responds.
export function playDuelTurn(game, move) {
  const duel = game.duel;
  if (!duel || arenaOutcome(duel)) throw new Error('Start a training duel first.');
  if (!['attack', 'guard', 'trail'].includes(move)) throw new Error('Choose a valid move.');
  const { maxEnergy, attackDamage, trailDamage, opponentDamage } = arenaTraining;
  if (move === 'trail' && duel.energy < maxEnergy) throw new Error('Trail needs 3 energy.');

  const damage = move === 'trail' ? trailDamage : move === 'attack' ? attackDamage : 0;
  const opponentHp = Math.max(0, duel.opponentHp - damage);
  const counter = move === 'guard' ? opponentDamage / 2 : opponentDamage;
  const playerHp = opponentHp === 0 ? duel.playerHp : Math.max(0, duel.playerHp - counter);
  const energy = move === 'trail' ? 0 : Math.min(duel.energy + 1, maxEnergy);

  return { ...game, duel: { ...duel, opponentHp, playerHp, energy } };
}

// Check the persisted entrant, health and energy before restoring a duel.
export function isValidDuel(duel, collection) {
  if (!isEntrant(duel?.entrant, collection)) return false;
  const { playerHp, opponentHp, energy } = duel;
  return Number.isInteger(playerHp) && playerHp >= 0 && playerHp <= arenaTraining.playerHp
    && Number.isInteger(opponentHp) && opponentHp >= 0 && opponentHp <= arenaTraining.opponentHp
    && (playerHp > 0 || opponentHp > 0)
    && Number.isInteger(energy) && energy >= 0 && energy <= arenaTraining.maxEnergy;
}

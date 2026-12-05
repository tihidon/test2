import { DAY_MS } from './clock.mjs';
import { cosmicEgg } from './crater.mjs';
import { hybridOffspring, isCollectionEntrant, recipe, shopEggs } from './game.mjs';
import { gainXp } from './progression.mjs';
import { changeBalances } from './wallet.mjs';

// Local exhibition rules from test1. The prototype uses the unlock-level bracket.
const localLevel = 22;
const dailyLimit = 3;
const opponentCount = 3;
const rewards = [
  { diamonds: 2, dust: 2, xp: 20 },
  { diamonds: 1, dust: 1, xp: 12 },
  { diamonds: 0, dust: 0, xp: 6 },
  { diamonds: 0, dust: 0, xp: 3 },
];

const beauty = new Map([
  [shopEggs.basic.offspring, 5],
  [shopEggs.spotted.offspring, 14],
  [cosmicEgg.offspring, 60],
  ...[...recipe.parents, recipe.offspring, shopEggs.standard.offspring, ...hybridOffspring]
    .map(name => [name, 10]),
]);

// Read catalog beauty for the preview. The entry score is rolled separately.
export function showBeauty(name) {
  return beauty.get(name) ?? null;
}

export function isShowEntrant(collection, entrant) {
  return isCollectionEntrant(entrant, collection) && showBeauty(collection[entrant]) !== null;
}

// Rank ties consistently when awarding and validating a saved result.
function showPlace(score, opponents) {
  return 1 + opponents.filter(value => value > score).length;
}

// Roll a local show using the test1 ranges, then save the result and rewards together.
export function enterShow(game, entrant, now, random = Math.random) {
  if (!isShowEntrant(game.collection, entrant)) {
    throw new Error('Choose a snail from your collection.');
  }

  const day = Math.floor(now / DAY_MS);
  const count = game.showDaily?.day === day ? game.showDaily.count : 0;
  if (count >= dailyLimit) throw new Error('The local exhibition limit has been reached.');

  const name = game.collection[entrant];
  const starry = name === cosmicEgg.offspring ? 1.04 : 1;
  const score = Math.round(showBeauty(name) * starry * (.92 + random() * .16));
  const reference = (92 + .9 * localLevel) * 1.1;
  const opponents = Array.from({ length: opponentCount },
    () => Math.round(reference * (.95 + random() * .40)));
  const place = showPlace(score, opponents);
  const reward = rewards[place - 1];

  return gainXp({
    ...changeBalances(game, { diamonds: reward.diamonds, dust: reward.dust }),
    showEntrant: entrant,
    showDaily: { day, count: count + 1 },
    showResult: { score, opponents, place },
  }, reward.xp);
}

// Check that the stored placement agrees with the recorded scores.
export function isValidShow(game) {
  if (game.showEntrant !== undefined && !isShowEntrant(game.collection, game.showEntrant)) return false;
  const daily = game.showDaily;
  const result = game.showResult;
  if (daily === undefined && result === undefined) return true;

  return isShowEntrant(game.collection, game.showEntrant)
    && Number.isSafeInteger(daily?.day) && daily.day >= 0
    && Number.isInteger(daily.count) && daily.count > 0 && daily.count <= dailyLimit
    && Number.isSafeInteger(result?.score) && result.score >= 0
    && Array.isArray(result.opponents) && result.opponents.length === opponentCount
    && result.opponents.every(score => Number.isSafeInteger(score) && score >= 0)
    && result.place === showPlace(result.score, result.opponents);
}

export function lastShowReward(result) {
  return rewards[result.place - 1];
}

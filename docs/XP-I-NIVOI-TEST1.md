# Progression and XP from test1

Reference for [test1 commit 207412f](https://github.com/tihidon/test1/blob/207412f8c5edfe691e2723ea44d416d2b8c4d7f6/src/js/block-21.js).
Test2 uses these level thresholds and discovery gates. Incubator and Cosmic
Crater hatches and existing Snail Show rewards award XP through the same
progression module. The header shows the current level and XP. Save schema 11
stores the level. Older saves with Show XP apply it once on load and carry any
remainder forward. Egg and building unlocks still use their prototype rules.

## Level advancement

Players start at level 1 with 0 XP. The requirement to advance from the
current level is the rounded product of the base XP and the level
multiplier. Base XP is `30 + 22 × level + 9 × max(0, level − 10)²`.

| Current level | Multiplier |
|---|---:|
| 1–65 | 1 |
| 66–69 | 1.5 |
| 70–79 | 1.5 + 0.09 × (level − 70) |
| 80–86 | 2.4 |
| 87–98 | 5.8 |

For example, advancing from level 1 requires 52 XP, from level 11
requires 281 XP, and from level 22 requires 1,810 XP. Each successful
advance consumes its threshold and carries forward any remaining XP.
A single award can advance multiple levels. The maximum level is 99.

| Target level | Distinct species discovered |
|---|---:|
| 44 | 30 |
| 55 | 45 |
| 66 | 60 |
| 77 | 75 |
| 88 | 90 |
| 99 | 105 |

When a discovery gate is unmet, the current level and accumulated XP
are retained.

## XP sources

- **Hatching.** Starts from the [egg's base XP](VRSTE-JAJA-TEST1.md).
  Minimum full-credit egg tiers rise at player levels 5, 11, 16, 24, 28
  and 36 to Standard, Spotted, Shiny, Rare, Epic and Heroic. An ordinary
  egg below the minimum gives zero base XP. An unspecified crossbred
  hybrid below the minimum receives 80%, 60%, 45%, 30% or 15% during
  the first five levels after its tier falls below the minimum, then
  zero base credit. Such hybrids always add 50 XP after rounding.
  The elite multiplier is ×1.5 on the eligible base award.
- **League races.** For eligible results, the first through fourth places
  receive the greater of a minimum (18, 12, 8, 5) and the rounded base
  XP share (3%, 2%, 1.2%, 0.7%). Training awards no XP. The first five
  eligible non-training results per game day can earn this reward.
- **Exhibitions.** Local placements award 20, 12, 6 and 3 XP. Cosmic
  placements award 35, 20, 10 and 5 XP.
- **Expeditions.** On claim, award the rounded value of 2.5 XP per hour
  of expedition duration remaining after subtracting skipped hours,
  floored at zero before multiplication.
- **Reservoir.** Below the coded fullness threshold of 0.199 there is
  no XP. At or above it, award the greater of 1 XP and
  `round(fullness × base XP × 0.04 × 0.95)`.
- **Daily tasks and meteors.** A daily task awards the greater of 1 XP
  and 4% of base XP rounded. A meteor awards 2 XP.
- **Passive beauty.** Sum the beauty of non-busy snails
  and divide by 900,000 for XP per second,
  and retain any fractional XP for the next settlement. One settlement
  counts at most one day of elapsed time.

From level 11, each non-busy Healing trail snail modifies XP awards by
3%, up to 15% total. The Antimatter dimension reverses that modifier.

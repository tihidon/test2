# Buildings and habitats from test1

Reference for the construction and habitat rules in [test1 commit
207412f](https://github.com/tihidon/test1/blob/207412f8c5edfe691e2723ea44d416d2b8c4d7f6/src/js/block-21.js).
Test2 implements the second habitat and the starting habitat upgrade to
level 2. The other entries record the source rules for future work.

## Buildings with a construction price

| Building | Player level | Price |
|---|---:|---:|
| Racetrack | 3 | 6,000 sliz |
| Love House | 6 | 20,000 sliz |
| Cosmic Crater | 11 | 40,000 sliz |
| Arena | 11 | 40,000 sliz |
| Spaceport | 15 | 60,000 sliz |
| Snail Show | 22 | 150,000 sliz |

Construction requires an unlocked building, a valid free location and the
full price. The location is validated before the price is charged. Time
Breaker, Shop, Collection, Mine, and Fountain and Waterfall have no
construction price in this catalog.

## Habitats

The first habitat starts built at level 1. Each additional habitat starts
at level 1 and requires its own free slot.

| Habitat | Player level | Price |
|---|---:|---:|
| Second | 4 | 25,000 sliz |
| Third | 9 | 600,000 sliz |
| Fourth | 22 | 800,000 sliz |
| Fifth | 33 | 1,500,000 sliz |

| Upgrade | Player level | Price |
|---|---:|---:|
| Starting habitat, 1 → 2 | 2 | 3,000 sliz |
| Other habitats, 1 → 2 | 5 | 300,000 sliz |
| Any habitat, 2 → 3 | 16 | 1,200,000 sliz + 1 cosmic stone |
| Any habitat, 3 → 4 | 30 | 4,000,000 sliz + 2 cosmic stones |

| Habitat level | Snail slots | Production multiplier |
|---|---:|---:|
| 1 | 3 | ×1.00 |
| 2 | 6 | ×1.05 |
| 3 | 9 | ×1.10 |
| 4 | 12 | ×1.20 |

Test2 builds Habitat 2 on the Habitat screen in its one reserved slot.
It uses the source level, price and three slots. The prototype requires
Parko in Habitat 1 and accepts additional Parkos hatched from the same
recipe in Habitat 2. Each retains the approved 15 sliz/s rate. Their
production goes to the existing shared six-hour reservoir. The starting
habitat accepts extra Parkos in its three slots. After the player reaches
Level 2 and pays 3,000 sliz, it has six slots and each Parko there produces
15.75 sliz/s. Parkos in the second habitat keep their base rate.

## Wheat fields and the reservoir

In test1, the five wheat fields unlock at levels 5, 8, 12, 16 and 20. Their construction
cost is zero in this build. Wheat production starts at 60 per 15-minute
cycle. The two yield upgrades unlock at levels 8 and 12, cost 3,000 and
8,000 sliz respectively, and each adds 30 to the yield.

The reservoir holds 6 hours of production before level 11, 12 hours from
level 11, 16 hours from level 22 and 24 hours from level 33. Its capacity
is the greater of that production allowance and
`600 + 600 × sum of habitat levels + 200 × player level`. The production
allowance rounds the total for the full storage window and excludes weather effects.

## Starter farm in test2

The first successful hatch unlocks Farm and its first Wheat Field.
This can happen at player Level 1. The two starting snails do not
count as a hatch. The unlock persists after reload. The first field
is free and available immediately after the unlock, with its first
harvest ready 15 minutes later. The farm is an island object and uses
one screen from both the map and the main menu.

Harvesting adds 60 Wheat to the wallet and starts the next 15-minute
cycle. Wheat is food for raising the level of a selected snail. It
does not grant player XP. A ready harvest can be collected once, and
feeding spends Wheat and raises the selected snail's level in the
same state update. A field holds one ready harvest. Waiting through
several cycles does not stack harvests. The farm uses an absolute
deadline from the shared game clock.

Keep the test1 feeding cost of `base[category] + 15 × (snail level − 1)`,
with base costs `30, 30, 60, 90, 120, 150, 180, 210, 240` in catalog
order. As a test2 starting rule, the snail level remains capped by
player level, so a player can grow and store Wheat at Level 1 and
first raise a snail at Level 2. The test1 player-Level-5 feeding gate
is replaced by this rule. Later fields retain their reference unlock
levels of 8, 12, 16 and 20.

For existing saves, use the first hatched snail in the collection to
recognize eligibility. If the save already has a hatch and no farm
state, start and persist the first timer when the updated game loads.
A second reload must preserve that timer.

Store feeding progress for each individual collection entry, including
when several snails share a species. Existing snails start at Level 1
when no individual level has been saved. Keep the timer and feeding
checks in the game domain and the migration in storage. UI text and
comments use English.

Acceptance checks: a fresh save shows Farm locked, the first hatch
opens exactly one field at Level 1, and reload preserves its unlock
and timer. Harvesting early or twice gives no Wheat. Feeding at the
level cap or with insufficient Wheat changes neither the balance nor
the snail. A successful feed raises only the selected snail's level,
including when another snail has the same species. Check that the
Farm screen and countdown work in both phone orientations.

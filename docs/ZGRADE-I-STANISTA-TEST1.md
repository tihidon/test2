# Buildings and habitats from test1

Reference for the construction and habitat rules in [test1 commit
207412f](https://github.com/tihidon/test1/blob/207412f8c5edfe691e2723ea44d416d2b8c4d7f6/src/js/block-21.js).
The numbers describe that build and are recorded for future work in test2.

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

## Wheat fields and the reservoir

The five wheat fields unlock at levels 5, 8, 12, 16 and 20. Their construction
cost is zero in this build. Wheat production starts at 60 per 15-minute
cycle. The two yield upgrades unlock at levels 8 and 12, cost 3,000 and
8,000 sliz respectively, and each adds 30 to the yield.

The reservoir holds 6 hours of production before level 11, 12 hours from
level 11, 16 hours from level 22 and 24 hours from level 33. Its capacity
is the greater of that production allowance and
`600 + 600 × sum of habitat levels + 200 × player level`. The production
allowance rounds the total for the full storage window and excludes weather effects.

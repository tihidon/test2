# Egg types from test1

Reference catalog from [test1 commit 207412f](https://github.com/tihidon/test1/blob/207412f8c5edfe691e2723ea44d416d2b8c4d7f6/src/js/block-08.js#L10-L14).
The table records the tier names, shop prices, unlock levels, base incubation
ranges and hatch XP from that revision. English labels are used for test2.

| Egg | Price | Unlock | Base incubation | Base hatch XP |
|---|---:|---|---|---:|
| Basic Egg | 100 sliz | Level 1 | 30 s | 20 |
| Standard Egg | 500 sliz | Level 1 | 1–3 min | 40 |
| Spotted Egg | 15,000 sliz | Level 8 | 5–10 min | 80 |
| Shiny Egg | 80,000 sliz | Level 11 | 10–20 min | 150 |
| Rare Egg | 300,000 sliz | Level 11 | 1–6 h | 300 |
| Epic Egg | 450,000 sliz | Level 22 | 12–36 h | 400 |
| Heroic Egg | 1,500,000 sliz | Level 33 | 2–3 days | 500 |
| Mythic Egg | 80,000,000 sliz + 1,500 diamonds | Level 44 | 3–4 days | 1,000 |
| Cosmic Fall | Initially 70 cosmic fragments | Cosmic Crater becomes available at level 11 | 5–7 days | 2,000 |

Base incubation is the catalog range before modifiers. Base hatch XP is
the catalog value before the level adjustment. Cosmic Fall uses the
Crater's separate slot and fragment cost. Its price can change with player
level in test1. The extra Mythic price and Crater rule come from the
[test1 game rules](https://github.com/tihidon/test1/blob/207412f8c5edfe691e2723ea44d416d2b8c4d7f6/src/js/block-21.js).

This is a reference for future work. The implemented Basic Egg, Standard
Egg and Cosmic Crater flows in test2 are described in the
[test2 architecture](ARHITEKTURA-TEST2.md).

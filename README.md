# THE LAST RIVER

[![make.fun](https://make.fun/badge/competition/best-space-exploration-game-20261204-1200)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)
[![make.fun](https://make.fun/badge/entry/the-last-river)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)
[![make.fun](https://make.fun/badge/valid/the-last-river)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)

Captain Ines Duarte flies SV UNDINE, carrying the last water down
the last river to the SEA, the last sea, before THE DROUGHT drinks
the river dry. The map IS a river valley: a winding river with
green banks, river towns, a dam, white rapids, and a dry oxbow —
a place, not a diagram. The ship sails mid-river with a wake
behind it, and the river itself is the route: ten priced legs,
77 FUEL against a 56 tank, with a deep channel to survey, a
plunge pool to dive, a mill-race to work, and a fork at the
CONFLUENCE — ESTUARY (calm, +2 casks) or WEIR (fast, HULL −8).

## Run

```sh
node serve.ts
```

Then open http://localhost:8080/game/index.html in desktop Chrome.

## Play

- **WASD / arrows** — thrust the ship with drift.
- **1–9, 0** — select a world in route order.
- **ENTER** — fly the priced leg to the selected world.
- **SPACE** — scan at the MILL: finds the deep channel (−2 FUEL/leg).
- **E** — work the DAM mill-race: scoop +12 FUEL, open LOCK 2.
- **R** — dive at the FALLS: recover 2 drowned casks (HULL −8, CREW +3).
- **G** — ride the flood surge to the selected world for 0 FUEL (FLOW −12, HULL −6).
- Reach the SEA with LOCKS 3/3 to carry the last water home.

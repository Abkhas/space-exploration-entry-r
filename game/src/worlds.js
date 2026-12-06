// worlds.js — THE LAST RIVER: the river valley, its places, and its priced legs.
//
// The map is a river valley seen from above. One river runs from the
// SPRING (top-left) down to the SEA (bottom-right); at CONFLUENCE it
// forks — ESTUARY (north, calm) or WEIR (south, fast) — and the forks
// rejoin at DELTA. OXBOW is a side channel THE DROUGHT already drank
// dry: it is on the map as a warning, not a destination.
//
// Every leg is priced in FUEL. The ten rows are the route table the
// player plans against: 77 FUEL of river against a 56 tank.
export const WORLDS = [
  { id: 'spring', name: 'SPRING', x: 165, y: 125, kind: 'source',
    note: 'Where the last water rises' },
  { id: 'rapids', name: 'RAPIDS', x: 265, y: 152, kind: 'rapids',
    note: 'White water over stone' },
  { id: 'mill', name: 'MILL', x: 398, y: 108, kind: 'town',
    note: 'Watermill town — survey the deep channel here' },
  { id: 'ford', name: 'FORD', x: 518, y: 198, kind: 'town',
    note: 'Stepping stones and a toll bridge' },
  { id: 'falls', name: 'FALLS', x: 428, y: 308, kind: 'falls',
    note: 'The plunge pool — drowned casks at 36 fathoms' },
  { id: 'dam', name: 'DAM', x: 568, y: 378, kind: 'dam',
    note: 'Three gates hold the river back' },
  { id: 'confluence', name: 'CONFLUENCE', x: 698, y: 328, kind: 'fork',
    note: 'The river forks — one branch only' },
  { id: 'estuary', name: 'ESTUARY', x: 798, y: 238, kind: 'calm',
    note: 'Slow water, reeds, +2 casks' },
  { id: 'weir', name: 'WEIR', x: 778, y: 458, kind: 'fast',
    note: 'Fast water over the weir — HULL −8' },
  { id: 'delta', name: 'DELTA', x: 848, y: 352, kind: 'town',
    note: 'Fan of channels — the third lock' },
  { id: 'sea', name: 'SEA', x: 818, y: 578, kind: 'sea',
    note: 'The last sea — the Springhead whole, or nothing' },
  { id: 'oxbow', name: 'OXBOW', x: 188, y: 432, kind: 'lost',
    note: 'DRY — the Drought took it at dawn' },
];

// The river's course, as smooth paths through the world points.
// stem: SPRING -> SEA via CONFLUENCE and DELTA; north/south forks
// branch off CONFLUENCE and rejoin at DELTA.
export const RIVER_STEM = [
  [165, 125], [215, 138], [265, 152], [330, 140], [398, 108],
  [460, 150], [518, 198], [480, 255], [428, 308], [490, 350],
  [568, 378], [640, 360], [698, 328], [760, 330], [848, 352],
  [850, 450], [818, 578],
];
export const RIVER_NORTH = [
  [698, 328], [745, 285], [798, 238], [830, 285], [848, 352],
];
export const RIVER_SOUTH = [
  [698, 328], [730, 395], [778, 458], [820, 420], [848, 352],
];

// Priced legs, in route order. Each row is the leg INTO the named
// world from the previous stop; the fork rows are alternatives —
// the ship flies one of them, never both.
export const LEGS = [
  { to: 'rapids', cost: 9, from: 'spring' },
  { to: 'mill', cost: 7, from: 'rapids' },
  { to: 'ford', cost: 6, from: 'mill' },
  { to: 'falls', cost: 8, from: 'ford' },
  { to: 'dam', cost: 5, from: 'falls' },
  { to: 'confluence', cost: 8, from: 'dam' },
  { to: 'estuary', cost: 8, from: 'confluence', fork: 'north' },
  { to: 'weir', cost: 10, from: 'confluence', fork: 'south' },
  { to: 'delta', cost: 5, from: 'estuary', fork: 'north' },
  { to: 'sea', cost: 11, from: 'delta' },
];
// The south fork's DELTA leg costs the same 5; it is the same row.
export const LEG_TOTAL = 77;
export const TANK = 56;
export const DEADLINE_SOL = 21;

export function worldById(id) {
  return WORLDS.find((w) => w.id === id);
}

export function legTo(id) {
  return LEGS.find((l) => l.to === id);
}

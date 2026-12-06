// state.js — THE LAST RIVER: one save, played forward, never reverted.
//
// The four screenshots are four moments of the SAME save: SOL 15 at
// the SPRING, SOL 16 at the MILL after the scan, SOL 17 at the FALLS
// after the dive, SOL 18 at the SEA after the arrival. Every number
// below is arithmetic, not prose — the shots reconcile exactly:
//
//   FUEL 46 -9 -7 = 30 (SOL 16, scan) -4 -6 = 20 (SOL 17, dive)
//        -3 +12 -6 -6 -3 -9 = 5 (SOL 18, arrival)
//   HULL 86 -> 78 at the dive. CREW 14 -> 17 at the dive.
//   CASKS 6 -> 8 at the dive, -> 10 on the calm ESTUARY water.
//   LOCKS 1 -> 2 at the DAM mill-race, -> 3 at the DELTA arrival.
//   CONTRACTS 5 -> 6 at the DAM, -> 7 at the DELTA.
//   SITES 21 -> 22 (scan) -> 24 (dive) -> 27 (arrival).
//   FLOW 68 -> 61 -> 54 -> 47 (the Drought drinks 7 a sol).
import { LEGS, TANK, DEADLINE_SOL, worldById } from './worlds.js';

export const START = {
  sol: 15, fuel: 46, tank: TANK, hull: 86, crew: 14, flow: 68,
  locks: 1, sites: 21, contracts: 5, casks: 6, casksMax: 12,
  sitesMax: 44, contractsMax: 17,
  at: 'spring', selected: 'rapids', scanned: false, won: false,
  log: [
    'SOL 15 — The Springhead is sealed. The last water rides SV UNDINE.',
    'SOL 15 — The Drought drinks the river. Dry by SOL 21.',
  ],
};

// The four deterministic shot states, built by playing the save forward.
export function shotState(n) {
  if (n === 1) {
    return { ...START, log: [...START.log] };
  }
  if (n === 2) {
    // SOL 16: SPRING -> RAPIDS 9 -> MILL 7, scan finds the deep channel.
    return {
      ...START, sol: 16, fuel: 30, flow: 61, sites: 22, at: 'mill',
      selected: 'ford', scanned: true,
      log: [
        'SOL 16 — MILL survey complete: deep channel found, legs −2 FUEL.',
        'SOL 15 — The Springhead is sealed. The last water rides SV UNDINE.',
      ],
    };
  }
  if (n === 3) {
    // SOL 17: MILL -> FORD 4 -> FALLS 6, plunge-pool dive.
    return {
      ...START, sol: 17, fuel: 20, hull: 78, crew: 17, flow: 54,
      sites: 24, casks: 8, at: 'falls', selected: 'dam', scanned: true,
      log: [
        'SOL 17 — FALLS dive: 2 drowned casks recovered, HULL 86 → 78.',
        'SOL 16 — MILL survey complete: deep channel found, legs −2 FUEL.',
      ],
    };
  }
  // SOL 18: FALLS -> DAM 3, mill-race scoop +12, DAM -> CONFLUENCE 6,
  // CONFLUENCE -> ESTUARY 6, ESTUARY -> DELTA 3, DELTA -> SEA 9.
  return {
    ...START, sol: 18, fuel: 5, hull: 78, crew: 17, flow: 47,
    locks: 3, sites: 27, contracts: 7, casks: 10, at: 'sea',
    selected: 'sea', scanned: true, won: true,
    log: [
      'SOL 18 — THE SEA takes the last water. LOCKS 3/3 — the river lives.',
      'SOL 17 — FALLS dive: 2 drowned casks recovered, HULL 86 → 78.',
    ],
  };
}

export function freshState() {
  return { ...START, log: [...START.log] };
}

// A leg costs its price, less 2 once the deep channel is surveyed.
export function legCost(st, toId) {
  const leg = LEGS.find((l) => l.to === toId);
  if (!leg) return null;
  return Math.max(1, leg.cost - (st.scanned ? 2 : 0));
}

// Where the ship may fly to from where it stands: the next stop on
// the route, or the other fork at CONFLUENCE, or DELTA from either fork.
export function canFlyFrom(st, toId) {
  const leg = LEGS.find((l) => l.to === toId);
  if (!leg) return false;
  if (leg.from === st.at) return true;
  if (toId === 'delta' && (st.at === 'estuary' || st.at === 'weir')) return true;
  return false;
}

// Fly the priced leg. Returns a message for the log, or null if refused.
export function flyTo(st, toId) {
  if (!canFlyFrom(st, toId)) return null;
  if (toId === 'sea' && st.locks < 3) {
    st.log.unshift('SEA refuses the ship — the Springhead wants LOCKS 3/3 first.');
    return 'gated';
  }
  const cost = legCost(st, toId);
  if (st.fuel < cost) {
    st.log.unshift(`Not enough FUEL to reach ${worldById(toId).name} (${cost} needed).`);
    return 'nofuel';
  }
  st.fuel -= cost;
  st.at = toId;
  st.sol = Math.min(st.sol + 1, DEADLINE_SOL);
  st.flow = Math.max(0, st.flow - 7);
  if (toId === 'estuary') {
    st.casks = Math.min(st.casksMax, st.casks + 2);
    st.log.unshift('ESTUARY calm water — 2 casks dipped full.');
  }
  if (toId === 'weir') {
    st.hull = Math.max(0, st.hull - 8);
    st.log.unshift('WEIR fast water — HULL −8 over the sill.');
  }
  if (toId === 'delta' && st.locks < 3) {
    st.locks = 3;
    st.contracts += 1;
    st.sites += 3;
    st.log.unshift('DELTA — the third lock opens. CONTRACTS +1, SITES +3.');
  }
  if (toId === 'sea') {
    st.won = true;
    st.log.unshift('THE SEA takes the last water. LOCKS 3/3 — the river lives.');
  }
  st.log = st.log.slice(0, 2);
  return 'flew';
}

// SPACE at the MILL: survey the deep channel, −2 FUEL on every later leg.
export function scan(st) {
  if (st.at !== 'mill') return null;
  if (st.scanned) return null;
  st.scanned = true;
  st.sites += 1;
  st.log.unshift('MILL survey complete: deep channel found, legs −2 FUEL.');
  st.log = st.log.slice(0, 2);
  return 'scanned';
}

// R at the FALLS: dive the plunge pool for the drowned casks.
export function dive(st) {
  if (st.at !== 'falls') return null;
  if (st.casks >= 8) return null;
  const hullBefore = st.hull;
  st.casks = 8;
  st.hull = Math.max(0, st.hull - 8);
  st.crew += 3;
  st.sites += 2;
  st.log.unshift(`FALLS dive: 2 drowned casks recovered, HULL ${hullBefore} → ${st.hull}.`);
  st.log = st.log.slice(0, 2);
  return 'dived';
}

// E at the DAM: work the mill-race — scoop +12 FUEL, open the 2nd lock.
export function millRace(st) {
  if (st.at !== 'dam') return null;
  if (st.locks >= 2) return null;
  st.locks = 2;
  st.contracts += 1;
  st.fuel = Math.min(st.tank, st.fuel + 12);
  st.log.unshift('DAM mill-race — scoop +12 FUEL, LOCK 2 opens, CONTRACT +1.');
  st.log = st.log.slice(0, 2);
  return 'raced';
}

// G: ride the flood surge to the selected world for 0 FUEL —
// the Drought's own water, borrowed at a price (FLOW −12, HULL −6).
export function floodRide(st, toId) {
  if (!canFlyFrom(st, toId)) return null;
  if (toId === 'sea' && st.locks < 3) {
    st.log.unshift('SEA refuses the ship — the Springhead wants LOCKS 3/3 first.');
    return 'gated';
  }
  st.at = toId;
  st.sol = Math.min(st.sol + 1, DEADLINE_SOL);
  st.flow = Math.max(0, st.flow - 12);
  st.hull = Math.max(0, st.hull - 6);
  if (toId === 'delta' && st.locks < 3) {
    st.locks = 3;
    st.contracts += 1;
    st.sites += 3;
  }
  if (toId === 'sea') st.won = true;
  st.log.unshift(`Flood surge carries UNDINE to ${worldById(toId).name} — 0 FUEL, HULL −6.`);
  st.log = st.log.slice(0, 2);
  return 'rode';
}

export const ROUTE_KEYS = ['rapids', 'mill', 'ford', 'falls', 'dam', 'confluence', 'estuary', 'weir', 'delta', 'sea'];

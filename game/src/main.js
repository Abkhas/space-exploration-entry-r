// main.js — THE LAST RIVER: boot, keyboard, the live river, the shots.
//
// Live play: WASD / arrows thrust the ship with drift. 1-9 and 0
// select a world in route order, ENTER flies the priced leg. SPACE
// scans at the MILL, E works the DAM mill-race, R dives at the
// FALLS, G rides the flood surge to the selected world for 0 FUEL.
// Reach the SEA with LOCKS 3/3 to carry the last water home.
//
// ?shot=1..4 renders one deterministic frame of the shared save:
// 1 cover (SOL 15, SPRING), 2 scan (SOL 16, MILL), 3 dive (SOL 17,
// FALLS plunge pool), 4 arrival (SOL 18, SEA). Shots never animate:
// the same URL always paints the same pixels.
import { render } from './render.js';
import { worldById } from './worlds.js';
import { shotState, freshState, flyTo, scan, dive, millRace, floodRide, ROUTE_KEYS } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fit() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
fit();
window.addEventListener('resize', fit);

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);

function announce(st) {
  const here = worldById(st.at);
  status.textContent = st.won
    ? `The Sea takes the last water. Locks 3 of 3. The river lives. Fuel ${st.fuel} of ${st.tank}.`
    : `Sol ${st.sol}. At ${here ? here.name : 'the river'}. Fuel ${st.fuel} of ${st.tank}. Locks ${st.locks} of 3.`;
}

if (shot >= 1 && shot <= 4) {
  // Deterministic frame: fixed clock, no animation, no input.
  const st = shotState(shot);
  const view = shot === 2 ? 'scan' : shot === 3 ? 'dive' : shot === 4 ? 'arrival' : 'map';
  const draw = () => {
    ctx.save();
    const s = Math.min(canvas.width / 1280, canvas.height / 720);
    ctx.scale(s, s);
    ctx.translate((canvas.width / s - 1280) / 2, (canvas.height / s - 720) / 2);
    render(ctx, st, view, 0);
    ctx.restore();
  };
  draw();
  announce(st);
} else {
  // Live play.
  const st = freshState();
  const here = worldById(st.at);
  const ship = { x: here.x, y: here.y, vx: 0, vy: 0 };
  const keys = new Set();
  let last = performance.now();

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.key.toLowerCase());
    const digit = e.key >= '1' && e.key <= '9' ? Number(e.key) - 1 : e.key === '0' ? 9 : -1;
    if (digit >= 0 && digit < ROUTE_KEYS.length) {
      st.selected = ROUTE_KEYS[digit];
    } else if (e.key === 'Enter') {
      const before = st.at;
      flyTo(st, st.selected);
      if (st.at !== before) snapShip();
    } else if (e.key === ' ') {
      scan(st);
    } else if (e.key.toLowerCase() === 'e') {
      millRace(st);
    } else if (e.key.toLowerCase() === 'r') {
      dive(st);
    } else if (e.key.toLowerCase() === 'g') {
      const before = st.at;
      floodRide(st, st.selected);
      if (st.at !== before) snapShip();
    }
    announce(st);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  // Flying a leg moves the ship to the new world: the free-sailing
  // position snaps to the arrival, so the map never shows the ship
  // somewhere the save says it is not.
  function snapShip() {
    const w = worldById(st.at);
    if (!w) return;
    ship.x = w.x; ship.y = w.y; ship.vx = 0; ship.vy = 0;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // Thrust with drift; the river current nudges the ship downstream.
    const thrust = 260;
    if (keys.has('w') || keys.has('arrowup')) ship.vy -= thrust * dt;
    if (keys.has('s') || keys.has('arrowdown')) ship.vy += thrust * dt;
    if (keys.has('a') || keys.has('arrowleft')) ship.vx -= thrust * dt;
    if (keys.has('d') || keys.has('arrowright')) ship.vx += thrust * dt;
    ship.vx *= 0.96; ship.vy *= 0.96;
    // A gentle downstream current — slow enough that the ship stays
    // on the river for a whole session (flying a leg snaps it back).
    ship.x = Math.max(30, Math.min(850, ship.x + ship.vx * dt + 2 * dt));
    ship.y = Math.max(40, Math.min(610, ship.y + ship.vy * dt + 1.5 * dt));
    ctx.save();
    const s = Math.min(canvas.width / 1280, canvas.height / 720);
    ctx.scale(s, s);
    ctx.translate((canvas.width / s - 1280) / 2, (canvas.height / s - 720) / 2);
    render(ctx, st, 'map', now, { x: ship.x, y: ship.y, angle: Math.atan2(ship.vy + 4, ship.vx + 6) });
    ctx.restore();
    requestAnimationFrame(frame);
  }
  announce(st);
  requestAnimationFrame(frame);
}

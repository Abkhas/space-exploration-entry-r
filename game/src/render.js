// render.js — THE LAST RIVER: the valley, the river, the ship, the HUD.
//
// The map must read as a PLACE in one frame, not a diagram: a river
// valley with green banks, trees, towns with roofs, a dam wall, white
// rapids, a dry oxbow, and the ship mid-river with a wake behind it.
// The fiction is drawn — the river IS the route — and the right panel
// only prices what the eye already sees.
import { WORLDS, RIVER_STEM, RIVER_NORTH, RIVER_SOUTH, LEGS, LEG_TOTAL, TANK, DEADLINE_SOL, worldById } from './worlds.js';

const MAP_W = 880, MAP_H = 640;
const PANEL_X = 895, PANEL_W = 375;

function smoothPath(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function outlined(ctx, s, x, y, size, color) {
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(8, 14, 30, 0.85)';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// ---- the valley ----

function drawValley(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, MAP_H);
  g.addColorStop(0, '#1d3a24');
  g.addColorStop(0.55, '#24492b');
  g.addColorStop(1, '#1a3320');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  // Hills: darker green mounds along the valley edges.
  ctx.fillStyle = 'rgba(10, 26, 14, 0.5)';
  for (const [x, y, r] of [[40, 600, 90], [120, 40, 70], [840, 60, 80], [60, 300, 60], [860, 180, 60]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Trees: small dark dots scattered off the river.
  ctx.fillStyle = '#122e18';
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 130; i++) {
    const x = rnd() * MAP_W, y = rnd() * MAP_H;
    ctx.beginPath(); ctx.arc(x, y, 2.5 + rnd() * 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // THE DROUGHT: a brown haze creeping in from the top-right corner.
  const haze = ctx.createRadialGradient(880, 0, 20, 880, 0, 420);
  haze.addColorStop(0, 'rgba(146, 94, 44, 0.55)');
  haze.addColorStop(1, 'rgba(146, 94, 44, 0)');
  ctx.fillStyle = haze;
  ctx.fillRect(480, 0, 400, 300);
}

// ---- the river ----

function drawRiver(ctx, t) {
  // Wide water first, then the bright current inside it.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [pts, w] of [[RIVER_STEM, 46], [RIVER_NORTH, 30], [RIVER_SOUTH, 30]]) {
    smoothPath(ctx, pts);
    ctx.strokeStyle = '#274b7a';
    ctx.lineWidth = w + 10;
    ctx.stroke();
    smoothPath(ctx, pts);
    ctx.strokeStyle = '#3f7ec2';
    ctx.lineWidth = w;
    ctx.stroke();
  }
  // The SEA: a wide bay at the bottom-right.
  ctx.fillStyle = '#2c5a8f';
  ctx.beginPath(); ctx.ellipse(800, 620, 150, 90, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3f7ec2';
  ctx.beginPath(); ctx.ellipse(800, 625, 130, 70, 0, 0, Math.PI * 2); ctx.fill();
  // Current: pale dashes drifting downstream (animated in live play).
  ctx.strokeStyle = 'rgba(220, 235, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 22]);
  ctx.lineDashOffset = -t * 0.02;
  for (const pts of [RIVER_STEM, RIVER_NORTH, RIVER_SOUTH]) {
    smoothPath(ctx, pts);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Flow arrows on the stem.
  ctx.fillStyle = 'rgba(220, 235, 255, 0.8)';
  for (const [x, y, a] of [[350, 128, 0.15], [465, 268, 1.1], [640, 355, -0.1], [845, 470, 1.45]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -6); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// ---- places on the river ----

function drawPlaces(ctx, st) {
  // OXBOW: the dry bed — dashed cracked outline, no water.
  ctx.save();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 7]);
  ctx.beginPath(); ctx.ellipse(188, 432, 62, 26, -0.4, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(201, 168, 106, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(150, 425); ctx.lineTo(175, 440); ctx.lineTo(200, 428); ctx.moveTo(210, 445); ctx.lineTo(230, 432); ctx.stroke();
  ctx.restore();
  outlined(ctx, 'OXBOW', 188, 480, 14, '#c9a86a');
  text(ctx, 'DRY', 188, 498, 12, '#c9a86a', 'bold', 'center');

  // RAPIDS: white streaks and rocks across the water.
  ctx.strokeStyle = 'rgba(240, 248, 255, 0.85)';
  ctx.lineWidth = 3;
  for (const [x, y] of [[250, 142], [266, 160], [280, 144]]) {
    ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 10, y + 4); ctx.stroke();
  }
  ctx.fillStyle = '#5a5148';
  for (const [x, y] of [[258, 166], [280, 156]]) {
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  }

  // FALLS: a white drop where the river steps down.
  ctx.fillStyle = '#eaf4ff';
  ctx.beginPath(); ctx.ellipse(428, 306, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(428, 322, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(234, 244, 255, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(408 + i * 14, 318); ctx.lineTo(404 + i * 14, 336); ctx.stroke();
  }

  // DAM: a stone wall across the river with three gates.
  ctx.save();
  ctx.translate(568, 378); ctx.rotate(-0.5);
  ctx.fillStyle = '#6e6258';
  ctx.fillRect(-52, -9, 104, 18);
  ctx.fillStyle = '#2c4a6e';
  for (const gx of [-32, 0, 32]) ctx.fillRect(gx - 8, -9, 16, 18);
  ctx.restore();

  // WEIR: a low sill across the south fork.
  ctx.save();
  ctx.translate(778, 458); ctx.rotate(0.35);
  ctx.fillStyle = '#7a6a58';
  ctx.fillRect(-34, -5, 68, 10);
  ctx.restore();

  // Towns: MILL (wheel + roofs), FORD (bridge + stones), DELTA (roofs).
  drawTown(ctx, 398, 108, true);
  drawTown(ctx, 518, 198, false);
  drawTown(ctx, 848, 352, false);
  // FORD bridge.
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(500, 178); ctx.quadraticCurveTo(518, 168, 536, 188); ctx.stroke();
  // MILL wheel.
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(378, 122, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(378, 110); ctx.lineTo(378, 134); ctx.moveTo(366, 122); ctx.lineTo(390, 122); ctx.stroke();

  // Labels, on the bank beside each place.
  const labels = [
    ['SPRING', 165, 86, '#cfe6ff'], ['RAPIDS', 212, 178, '#dcefff'],
    ['MILL', 452, 92, '#ffe9b8'], ['FORD', 560, 215, '#ffe9b8'],
    ['FALLS', 428, 352, '#dcefff'], ['DAM', 568, 414, '#ffe9b8'],
    ['CONFLUENCE', 640, 295, '#dcefff'], ['ESTUARY', 848, 208, '#bfe3c0'],
    ['WEIR', 830, 490, '#dcefff'], ['DELTA', 860, 400, '#ffe9b8'],
    ['SEA', 755, 545, '#cfe6ff'],
  ];
  for (const [name, x, y, color] of labels) outlined(ctx, name, x, y, 15, color);
  // Selected world gets a gold ring.
  const sel = worldById(st.selected);
  if (sel && sel.id !== 'oxbow') {
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(sel.x, sel.y, 26, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawTown(ctx, x, y, mill) {
  ctx.fillStyle = '#3d2f24';
  for (const [dx, dy] of [[-14, 6], [2, 10], [14, 2]]) {
    ctx.fillRect(x + dx - 6, y + dy - 8, 12, 10);
  }
  ctx.fillStyle = '#a34d2d';
  for (const [dx, dy] of [[-14, 6], [2, 10], [14, 2]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx - 8, y + dy - 8); ctx.lineTo(x + dx, y + dy - 16); ctx.lineTo(x + dx + 8, y + dy - 8);
    ctx.closePath(); ctx.fill();
  }
}

// ---- the ship, mid-river, with a wake ----

function drawShip(ctx, x, y, angle, t) {
  ctx.save();
  ctx.translate(x, y);
  // Wake: white chevrons trailing upstream, plus foam.
  ctx.rotate(angle);
  ctx.scale(1.4, 1.4);
  ctx.strokeStyle = 'rgba(240, 248, 255, 0.75)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    const d = -18 - i * 14;
    ctx.beginPath(); ctx.moveTo(d, -8); ctx.lineTo(d - 10, 0); ctx.lineTo(d, 8); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240, 248, 255, 0.5)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(-26 - i * 12, (i % 2 ? 6 : -6), 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // Hull: a riverboat, bow pointing downstream.
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(8, -9); ctx.lineTo(-16, -9); ctx.lineTo(-20, 0); ctx.lineTo(-16, 9); ctx.lineTo(8, 9);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(-12, -6, 16, 12);
  ctx.fillStyle = '#3d2f24';
  ctx.fillRect(6, -3, 6, 6);
  // Smokestack with a puff.
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(-14, -3, 4, 6);
  ctx.fillStyle = 'rgba(230, 230, 230, 0.7)';
  ctx.beginPath(); ctx.arc(-20, -8 - (t % 3), 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Ship heading: downstream along the stem, per world.
const HEADINGS = {
  spring: 0.5, rapids: 0.3, mill: 0.4, ford: 1.0, falls: 1.2, dam: 0.1,
  confluence: 0.0, estuary: -0.7, weir: 0.9, delta: 1.3, sea: 1.5,
};

// ---- right panel: route, dilemma, locks ----

function drawRightPanel(ctx, st, mode) {
  ctx.fillStyle = '#101a30';
  ctx.fillRect(PANEL_X, 0, PANEL_W, MAP_H);
  ctx.strokeStyle = '#2a3a5c';
  ctx.strokeRect(PANEL_X + 0.5, 0.5, PANEL_W - 1, MAP_H - 1);

  text(ctx, 'ROUTE — TEN PRICED LEGS', PANEL_X + 14, 30, 16, '#ffd97a');
  let y = 58;
  for (const leg of LEGS) {
    const w = worldById(leg.to);
    const cost = Math.max(1, leg.cost - (st.scanned ? 2 : 0));
    const flown = st.at === leg.to;
    text(ctx, w.name, PANEL_X + 14, y, 15, flown ? '#8fd6a0' : '#dbe7ff');
    const shown = leg.fork ? `${leg.cost}−2=${cost}` : `${leg.cost}−2=${cost}`;
    text(ctx, st.scanned ? shown : String(leg.cost), PANEL_X + PANEL_W - 16, y, 15, '#dbe7ff', 'bold', 'right');
    y += 26;
  }
  text(ctx, `ROUTE TOTAL ${LEG_TOTAL} FUEL vs TANK ${TANK}`, PANEL_X + 14, y + 6, 14, '#ffb08a');
  y += 44;

  if (mode === 'arrival') {
    // THE SPRINGHEAD — WHOLE: the three locks, where each opened.
    ctx.strokeStyle = '#8fd6a0';
    ctx.lineWidth = 2;
    ctx.strokeRect(PANEL_X + 12, y, PANEL_W - 24, 132);
    text(ctx, 'THE SPRINGHEAD — WHOLE', PANEL_X + 26, y + 26, 16, '#8fd6a0');
    text(ctx, 'LOCK 1 — MILL, town crew, SOL 15', PANEL_X + 26, y + 52, 14, '#dbe7ff', 'normal');
    text(ctx, 'LOCK 2 — DAM, mill-race, SOL 18', PANEL_X + 26, y + 76, 14, '#dbe7ff', 'normal');
    text(ctx, 'LOCK 3 — DELTA, the arrival, SOL 18', PANEL_X + 26, y + 100, 14, '#dbe7ff', 'normal');
    text(ctx, 'LOCKS 3/3 → CONTRACTS 5 → 7 · CASKS 10/12', PANEL_X + 26, y + 124, 13, '#8fd6a0', 'normal');
  } else {
    // ONE RIVER, ONE CHOICE — the dilemma, and the fork.
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.strokeRect(PANEL_X + 12, y, PANEL_W - 24, 150);
    text(ctx, 'ONE RIVER, ONE CHOICE', PANEL_X + 26, y + 26, 16, '#ffd97a');
    text(ctx, `FUEL ${st.fuel} — the river asks ${LEG_TOTAL};`, PANEL_X + 26, y + 52, 14, '#ffe9b8', 'normal');
    text(ctx, 'the deep channel (−2/leg) and one', PANEL_X + 26, y + 74, 14, '#ffe9b8', 'normal');
    text(ctx, 'flood ride must pay the 31 the tank', PANEL_X + 26, y + 96, 14, '#ffe9b8', 'normal');
    text(ctx, 'cannot hold.', PANEL_X + 26, y + 118, 14, '#ffe9b8', 'normal');
    text(ctx, 'ESTUARY 8 calm +2 CASKS · WEIR 10 fast HULL −8', PANEL_X + 26, y + 142, 12, '#dbe7ff', 'normal');
    y += 168;
    // LOCKS panel.
    ctx.strokeStyle = '#2a3a5c';
    ctx.strokeRect(PANEL_X + 12, y, PANEL_W - 24, 110);
    text(ctx, 'THE SPRINGHEAD — THREE LOCKS', PANEL_X + 26, y + 26, 15, '#cfe6ff');
    text(ctx, `LOCKS WOUND ${st.locks}/3 — [E] works the next`, PANEL_X + 26, y + 52, 14, '#dbe7ff', 'normal');
    text(ctx, 'ALL 3 OPEN PAYS A CONTRACT', PANEL_X + 26, y + 76, 14, '#dbe7ff', 'normal');
    text(ctx, `THE DROUGHT CLOSES IN ${DEADLINE_SOL - st.sol} SOLS`, PANEL_X + 26, y + 100, 13, '#ff9a7a', 'bold');
  }
}

// ---- bottom bar: resources + log ----

function drawBottomBar(ctx, st) {
  ctx.fillStyle = '#0b1226';
  ctx.fillRect(0, MAP_H, 1280, 80);
  ctx.strokeStyle = '#2a3a5c';
  ctx.beginPath(); ctx.moveTo(0, MAP_H + 0.5); ctx.lineTo(1280, MAP_H + 0.5); ctx.stroke();
  const items = [
    `FUEL ${st.fuel}/${st.tank}`, `HULL ${st.hull}%`, `CREW ${st.crew}`,
    `FLOW ${st.flow}%`, `LOCKS ${st.locks}/3`, `SITES ${st.sites}/${st.sitesMax}`,
    `CONTRACTS ${st.contracts}/${st.contractsMax}`, `CASKS ${st.casks}/${st.casksMax}`,
  ];
  let x = 16;
  for (const item of items) {
    const bold = item.startsWith('LOCKS') || item.startsWith('FUEL');
    text(ctx, item, x, MAP_H + 26, 16, '#e8eefc', bold ? 'bold' : 'normal');
    x += ctx.measureText(item).width + 26;
  }
  text(ctx, 'DISCOVERY LOG', 16, MAP_H + 50, 12, '#ffd97a');
  text(ctx, st.log[0] ?? '', 16, MAP_H + 68, 13, '#c8d4ee', 'normal');
}

// ---- banners ----

function banner(ctx, title, sub, y = 66) {
  const w = 560, x = (MAP_W - w) / 2;
  ctx.fillStyle = 'rgba(11, 18, 38, 0.92)';
  ctx.fillRect(x, y, w, 74);
  ctx.strokeStyle = '#8fd6a0';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, 74);
  text(ctx, title, x + w / 2, y + 32, 22, '#e8f5e9', 'bold', 'center');
  text(ctx, sub, x + w / 2, y + 58, 15, '#8fd6a0', 'normal', 'center');
}

// ---- the dive (shot 3): the plunge pool, big numbers ----

function drawDive(ctx, st) {
  ctx.fillStyle = '#0a1a30';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  // The pool: a deep column of water, light falling from the surface.
  const g = ctx.createLinearGradient(0, 0, 0, MAP_H);
  g.addColorStop(0, '#2e6ea8');
  g.addColorStop(0.5, '#173d66');
  g.addColorStop(1, '#081826');
  ctx.fillStyle = g;
  ctx.fillRect(150, 0, 580, MAP_H);
  ctx.fillStyle = 'rgba(220, 235, 255, 0.12)';
  for (const [x, w] of [[260, 40], [420, 26], [560, 52]]) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w + 60, MAP_H); ctx.lineTo(x + 60, MAP_H);
    ctx.closePath(); ctx.fill();
  }
  // Bubbles rising.
  ctx.fillStyle = 'rgba(220, 235, 255, 0.5)';
  for (const [x, y, r] of [[300, 200, 4], [340, 320, 3], [480, 150, 5], [520, 380, 3], [620, 260, 4], [380, 480, 3]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // The dive line, from the surface down to the casks.
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(440, 60); ctx.lineTo(440, 540); ctx.stroke();
  ctx.setLineDash([]);
  // Two drowned casks, glowing at 36 fathoms.
  for (const [x, y] of [[410, 540], [480, 556]]) {
    ctx.fillStyle = '#8a5a28';
    ctx.fillRect(x - 22, y - 16, 44, 32);
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 22, y - 16, 44, 32);
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
  }
  text(ctx, '36 FATHOMS — THE DROWNED CASKS', 440, 610, 15, '#ffd97a', 'bold', 'center');
  // DEPTH panel on the left.
  ctx.fillStyle = '#101a30';
  ctx.fillRect(0, 0, 150, MAP_H);
  text(ctx, 'DEPTH', 18, 100, 16, '#ffd97a');
  for (const [d, y] of [[0, 140], [12, 280], [24, 410], [36, 540]]) {
    ctx.strokeStyle = '#2a3a5c';
    ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(132, y); ctx.stroke();
    text(ctx, `${d} FATHOMS`, 18, y - 8, 13, '#dbe7ff');
  }
  text(ctx, '36 FATHOMS', 18, 580, 14, '#8fd6a0');
  // The dive's big numbers, as a banner over the pool.
  banner(ctx, 'PLUNGE-POOL DIVE — 2 CASKS RECOVERED', 'CASKS 6 → 8 · HULL 86 → 78 · CREW 14 → 17');
}

// ---- main entry ----

export function render(ctx, st, view, t = 0, shipPos = null) {
  ctx.clearRect(0, 0, 1280, 720);
  if (view === 'dive') {
    drawDive(ctx, st);
    drawRightPanel(ctx, st, 'map');
    drawBottomBar(ctx, st);
    drawTop(ctx, st);
    return;
  }
  drawValley(ctx);
  drawRiver(ctx, t);
  drawPlaces(ctx, st);
  const here = worldById(st.at);
  if (shipPos) drawShip(ctx, shipPos.x, shipPos.y, shipPos.angle ?? 0.4, t);
  else if (here) drawShip(ctx, here.x, here.y, HEADINGS[here.id] ?? 0, t);
  drawRightPanel(ctx, st, view === 'arrival' ? 'arrival' : 'map');
  if (view === 'scan') banner(ctx, 'SCAN 100% — DEEP CHANNEL FOUND', 'LEGS −2 FUEL FROM HERE · SITES 21 → 22', 556);
  if (view === 'arrival' || st.won) banner(ctx, 'THE SEA TAKES THE LAST WATER', 'LOCKS 3/3 — THE RIVER LIVES · CONTRACTS 5 → 7', 556);
  drawBottomBar(ctx, st);
  drawTop(ctx, st);
}

function drawTop(ctx, st) {
  text(ctx, 'THE LAST RIVER', 16, 34, 26, '#f2ead8');
  text(ctx, 'Captain Ines Duarte · SV UNDINE · the last water', 16, 56, 14, '#c8d4ee', 'normal');
  text(ctx, 'THE DROUGHT DRINKS THE RIVER', MAP_W - 16, 30, 15, '#e8a56b', 'bold', 'right');
  text(ctx, `SOL ${st.sol} · DRY BY SOL ${DEADLINE_SOL}`, MAP_W - 16, 50, 13, '#d8b48c', 'normal', 'right');
}

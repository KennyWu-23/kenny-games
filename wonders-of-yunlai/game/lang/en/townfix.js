/* 由 tools/i18n/i18n.js 產生，不要手改 */ 'use strict';



(function () {
  const { Px, ramp, pick, cl, lerp } = G.paint, h2 = G.hash2;

  G.DYE = {
    red: { name: 'Cinnabar Red', price: 300, light: '#ff9a80', deep: '#e8402c', out: '255,84,60', inn: '255,226,214' },
    green: { name: 'Bamboo Green', price: 300, light: '#b4f08a', deep: '#3cb060', out: '90,220,110', inn: '234,255,226' },
    purple: { name: 'Wisteria Purple', price: 300, light: '#d8a8ff', deep: '#8a4ae0', out: '170,100,255', inn: '244,232,255' },
    pink: { name: 'Peach Pink', price: 300, light: '#ffb8d8', deep: '#f060a0', out: '255,120,180', inn: '255,236,246' },
    white: { name: 'Moonlight White', price: 300, light: '#eef4ff', deep: '#a8b8dc', out: '190,205,240', inn: '255,255,255' },
    rainbow: { name: 'Rainbow Cloud', price: 600 }
  };
  const FIVE = ['red', 'pink', 'purple', 'white', 'green'];
  G.dyeNow = st => { const k = st.flags && st.flags.dye; if (!k || !G.DYE[k]) return null; return k === 'rainbow' ? FIVE[Math.floor(st.t * 1.6) % 5] : k; };
  G.FIX = [
    { id: 'flower', name: 'Plaza Flower Beds', price: 60, desc: 'Build flower beds south of the plaza, with blooms all year.', thanks: 'The flower beds are done! Auntie Cai says to leave the watering to her.' },
    { id: 'lotus', name: 'Pond Lotuses', price: 80, desc: 'Plant lotuses in the pond. Old Fisherman says the fish will like it.', thanks: 'The lotuses are in! Old Fisherman stared at them all afternoon and forgot to fish.' },
    { id: 'lights', name: 'Street Lanterns', price: 120, desc: 'String red lanterns all along the main street.', thanks: 'The lanterns are up! The Night Watchman says walking at midnight isn\'t scary anymore.' },
    { id: 'arch', name: 'A Town Archway', price: 200, desc: 'A grand arch reading "Yunlai", at the crossroads south of the plaza.', thanks: 'The arch is up! The whole town ran over to see it. The Earth God grinned till his beard curled.' }
  ];


  const WOOD = ramp(['#1a0e18', '#42242a', '#7a4430', '#b87446', '#eab878'], 8), RED = ramp(['#3a0c18', '#7a1c22', '#b83a2c', '#e0683c', '#ffb070'], 8), STONE = ramp(['#282a3a', '#4c5062', '#7c8090', '#b0b2b4', '#e4e0d4'], 8), TILE = ramp(['#0e1624', '#22323e', '#40565a', '#748678', '#b8b890'], 8),
    GOLD = ramp(['#5a2c14', '#a8641c', '#e8a83c', '#ffe08a', '#fff8d8'], 7), GREEN = ramp(['#12302c', '#235036', '#3f7a3c', '#7aa44a', '#c0d070'], 7), SOIL = ramp(['#2a1812', '#4a2c1e', '#6e4630'], 4);
  const FLOW = [ramp(['#8c1c3c', '#e04468', '#ff9ab0', '#ffe4e8'], 5), ramp(['#a85c10', '#f0a020', '#ffd860', '#fff6c0'], 5), ramp(['#4a3090', '#8460d8', '#bca0ff', '#ece0ff'], 5), ramp(['#8890b0', '#ccd4ec', '#ffffff', '#ffffff'], 5)], PETAL = ramp(['#a02860', '#e05c94', '#ffa4c4', '#ffe0ec', '#ffffff'], 7);
  const slab = (Q, x, y, w, h, R, v, f) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) Q.set(x + i, y + j, pick(R, v - i / w * 0.16 + (i === 0 || j === 0 ? 0.16 : i >= w - 1 || j >= h - 1 ? -0.22 : 0) + (f ? f(i, j) : 0))); };
  const ball = (Q, cx, cy, rx, ry, R, v, f) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const u = x / rx, w = y / ry; if (u * u + w * w > 1) continue; Q.set(cx + x, cy + y, pick(R, v - u * 0.26 - w * 0.34 + (f ? f(x, y) : 0))); } };
  const post = (Q, x, y0, y1, r, R, v) => { for (let y = y0; y <= y1; y++) for (let a = -r; a <= r; a++) Q.set(x + a, y, pick(R, v - a / r * 0.3 + (a === -r ? -0.1 : 0) + (h2(a + 9, y >> 3, 5) - 0.5) * 0.06)); };
  function bloom(Q, x, y, R, s) { for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (Math.abs(i) + Math.abs(j) < 2 || s) Q.set(x + a + i, y + b + j, pick(R, 0.62 - (a + b + i + j) * 0.07)); for (let j = -1; j < 1; j++) for (let i = -1; i < 1; i++) Q.set(x + i, y + j, GOLD[5]); }
  function flowerBed(seed) {
    const Q = new Px(52, 60), B = 54; slab(Q, 4, B - 18, 44, 14, SOIL, 0.6, (i, j) => (h2(i >> 1, j >> 1, seed) - 0.5) * 0.3);
    for (let k = 0; k < 46; k++) { const x = 7 + h2(k, 1, seed) * 38, y = B - 9 - h2(k, 2, seed) * 13, L = 7 + h2(k, 3, seed) * 9, d = (h2(k, 4, seed) - 0.5) * 7; for (let q = 0; q < L; q++) { Q.set(x + d * q / L, y - q, pick(GREEN, 0.3 + q / L * 0.5)); Q.set(x + d * q / L + 1, y - q, pick(GREEN, 0.2 + q / L * 0.4)); } }
    const F = []; for (let k = 0; k < 11; k++) F.push([9 + (k * 37 % 11) * 3.3 + h2(k, 6, seed) * 2, B - 15 - h2(k, 7, seed) * 17, (k + seed) % 3 ? FLOW[seed % 4] : FLOW[(seed + 1) % 4]]); F.sort((a, b) => a[1] - b[1]).forEach(([x, y, R]) => bloom(Q, x | 0, y | 0, R, 1));
    for (let i = 0; i < 6; i++) { const x = 6 + i * 8; ball(Q, x, B - 3, 5, 4, STONE, 0.66 + (h2(i, 9, seed) - 0.5) * 0.2); } return Q.edge().cv();
  }
  function lotus(seed) {
    const Q = new Px(100, 74), leaf = (cx, cy, rx, ry) => { const cut = h2(cx, cy, seed) * 6; for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const u = x / rx, w = y / ry, r = u * u + w * w; if (r > 1) continue; const a = Math.atan2(w, u), dd = Math.abs(((a - cut) % 6.283 + 9.424) % 6.283 - 3.1416); if (dd < 0.16 && r > 0.05) continue; Q.set(cx + x, cy + y, pick(GREEN, 0.6 - u * 0.16 - w * 0.14 + (r > 0.84 ? 0.2 : 0) + (Math.abs(Math.sin(a * 5)) < 0.12 ? 0.16 : 0))); } };
    leaf(26, 56, 20, 10); leaf(72, 60, 22, 11); leaf(50, 46, 18, 8);
    const open = (cx, cy, k) => { for (let y = cy; y < cy + 16 * k; y++) for (const a of [0, 1]) Q.set(cx + a, y, GREEN[2]); for (const [dx, dy, rx, ry, v] of [[-11, 0, 7, 5, 0.5], [11, 0, 7, 5, 0.44], [-7, -6, 5, 8, 0.62], [7, -6, 5, 8, 0.54], [0, -9, 5, 9, 0.74], [-4, -1, 5, 7, 0.8], [4, -1, 5, 7, 0.72]]) ball(Q, cx + dx * k | 0, cy + dy * k | 0, Math.max(2, rx * k | 0), Math.max(2, ry * k | 0), PETAL, v); ball(Q, cx, cy - 1, 3, 2, GOLD, 0.8); };
    open(38, 38, 1); for (let y = 24; y < 52; y++) for (const a of [0, 1]) Q.set(76 + a, y, GREEN[2]); ball(Q, 76, 20, 5, 9, PETAL, 0.7); Q.edge(); return Q.cv();
  }
  function redLantern(Q, x, y) { slab(Q, x - 4, y - 11, 9, 3, GOLD, 0.7); ball(Q, x, y, 10, 9, RED, 0.72, a => (Math.abs(a) % 5 === 0 ? -0.14 : 0)); slab(Q, x - 4, y + 9, 9, 3, GOLD, 0.6); for (let k = 0; k < 9; k++) for (const a of [-1, 0, 1]) Q.set(x + a, y + 12 + k, pick(GOLD, 0.7 - k * 0.05)); ball(Q, x - 2, y - 1, 4, 5, GOLD, 0.95); }
  function lanternLine() {
    const Q = new Px(252, 124), B = 116; for (const x of [30, 222]) { post(Q, x, 14, B, 3, WOOD, 0.62); slab(Q, x - 7, B - 6, 15, 7, STONE, 0.64); ball(Q, x, 12, 5, 5, GOLD, 0.7); }
    const y = x => 22 + Math.sin((x - 30) / 192 * Math.PI) * 14; for (let x = 30; x <= 222; x++) { Q.set(x, y(x), [92, 60, 44]); Q.set(x, y(x) + 1, [54, 32, 32]); } for (let i = 0; i < 5; i++) { const x = 58 + i * 34; redLantern(Q, x, Math.round(y(x)) + 15); } return Q.edge().cv();
  }
  function arch() {
    const Q = new Px(260, 196), B = 188, L = 58, R = 202; for (const x of [L, R]) { post(Q, x, 60, B, 7, RED, 0.6); slab(Q, x - 13, B - 18, 27, 19, STONE, 0.64); slab(Q, x - 10, B - 24, 21, 7, STONE, 0.78); slab(Q, x - 9, 92, 19, 4, GOLD, 0.7); }
    slab(Q, 36, 64, 188, 11, RED, 0.62, i => (Math.abs(i % 24 - 12) < 2 ? 0.2 : 0)); slab(Q, 42, 98, 176, 9, RED, 0.54); for (let x = 44; x < 216; x += 4) { Q.set(x, 69, GOLD[4]); Q.set(x + 1, 69, GOLD[4]); }
    for (let x = 72; x < 188; x += 12) if (x < 92 || x > 166) slab(Q, x, 76, 4, 22, WOOD, 0.6);
    slab(Q, 94, 70, 72, 34, GOLD, 0.62); slab(Q, 98, 74, 64, 26, ramp(['#101830', '#1c2c58', '#2c4480'], 5), 0.5);
    for (let x = 0; x < 232; x++) { const u = x / 231 * 2 - 1, up = Math.pow(Math.abs(u), 3) * 15, y0 = 26 - up * 0.9, H = 34 - Math.abs(u) * 3, f = x % 9; for (let y = 0; y < H; y++) Q.set(14 + x, y0 + y, pick(TILE, 0.72 - y / H * 0.3 - u * 0.1 + (f < 2 ? -0.24 : f < 5 ? 0.1 : 0) + (y > H - 5 ? 0.18 : 0) - (y % 11 < 1 ? 0.16 : 0))); }
    for (let x = 0; x < 200; x++) { const u = x / 199 * 2 - 1, y0 = 23 - Math.pow(Math.abs(u), 4) * 12; for (let y = 0; y < 6; y++) Q.set(30 + x, y0 + y, pick(TILE, 0.86 - y * 0.12)); } ball(Q, 130, 17, 6, 7, GOLD, 0.74);
    for (const x of [82, 178]) redLantern(Q, x, 124);
    const c = Q.edge().cv(), g = c.getContext('2d'); G.signText(g, 'YUNLAI', 130, 88, 20, '#ffe08a', 60); return c;
  }
  Object.assign(G.townDecor, { bed1: [() => flowerBed(1), false, -1, -27, [12, 21, 11, 3]], bed2: [() => flowerBed(2), false, -1, -27, [12, 21, 11, 3]], bed3: [() => flowerBed(4), false, -1, -27, [12, 21, 11, 3]],
    lotus1: [() => lotus(1), false, -13, -30, null, 1], lotus2: [() => lotus(5), false, -13, -30, null, 1], lanternLine: [lanternLine, false, -3, -57, null], arch: [arch, false, -14, -93, null] });

  const P = (id, k, x, y, o) => Object.assign({ type: 'prop', k, x, y, when: f => !!f['fix_' + id] }, o), stub = (id, x, y) => ({ type: 'stub', x, y, solid: true, when: f => !!f['fix_' + id] });
  const line = (x, y) => [P('lights', 'lanternLine', x, y), stub('lights', x, y), stub('lights', x + 4, y), { type: 'glowlamp', x: x + 2, y, when: f => !!f.fix_lights }];
  G.fixEnts = [...[[15, 19, 1], [16, 19, 2], [17, 19, 3], [22, 19, 2], [23, 19, 3], [24, 19, 1]].map(([x, y, k]) => P('flower', 'bed' + k, x, y, { solid: true })),
    P('lotus', 'lotus1', 28, 20), P('lotus', 'lotus2', 32, 19), P('lotus', 'lotus2', 30, 22), P('lotus', 'lotus1', 33, 22), ...line(3, 13), ...line(3, 16), ...line(34, 13), ...line(34, 16),
    P('arch', 'arch', 18, 21), stub('arch', 18, 21), stub('arch', 21, 21)];
  G.maps.hub.ents.push(...G.fixEnts);
})();

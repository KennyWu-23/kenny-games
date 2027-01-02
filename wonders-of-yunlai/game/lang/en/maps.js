/* 由 tools/i18n/i18n.js 產生，不要手改 */ 'use strict';

(function () {
  function M(w, h, f) {
    const g = []; for (let y = 0; y < h; y++) g.push(new Array(w).fill(f));
    const m = {
      w, h, g,
      put(x, y, c) { if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; return m; },
      rect(x, y, rw, rh, c) { for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) m.put(i, j, c); return m; },
      frame(c) { for (let i = 0; i < w; i++) { g[0][i] = c; g[h - 1][i] = c; } for (let j = 0; j < h; j++) { g[j][0] = c; g[j][w - 1] = c; } return m; },
      scatter(c, n, seed, x0 = 1, y0 = 1, x1 = w - 2, y1 = h - 2) {
        const r = G.rng(seed); let tries = 0;
        while (n > 0 && tries++ < 6000) { const x = x0 + Math.floor(r() * (x1 - x0 + 1)), y = y0 + Math.floor(r() * (y1 - y0 + 1)); if (g[y][x] === '.') { g[y][x] = c; n--; } }
        return m;
      }
    };
    return m;
  }





  const RW = 20, RH = 12;
  G.ROOM = { w: RW, h: RH };
  function Dungeon(cols, rows) {
    const m = M(cols * RW, rows * RH, 'w');
    m.room = (rx, ry) => m.rect(rx * RW + 1, ry * RH + 2, RW - 2, RH - 3, 'k');
    m.at = (rx, ry, x, y, c) => m.put(rx * RW + x, ry * RH + y, c);
    m.box = (rx, ry, x, y, w, h, c) => m.rect(rx * RW + x, ry * RH + y, w, h, c);
    m.crack = (rx, ry, side) => { m.door(rx, ry, side); const X = rx * RW, Y = ry * RH;
      if (side === 'down') for (const x of [9, 10]) for (const y of [11, 12, 13]) m.put(X + x, Y + y, 'v');
      if (side === 'up') for (const x of [9, 10]) for (const y of [-1, 0, 1]) m.put(X + x, Y + y, 'v');
      if (side === 'left') for (const y of [6, 7]) for (const x of [-1, 0]) m.put(X + x, Y + y, 'v');
      if (side === 'right') for (const y of [6, 7]) for (const x of [19, 20]) m.put(X + x, Y + y, 'v');
      return m; };
    m.door = (rx, ry, side, c) => {
      const X = rx * RW, Y = ry * RH, cells = [];
      if (side === 'up') for (const x of [9, 10]) cells.push([X + x, Y + 1, 1], [X + x, Y], [X + x, Y - 1]);
      if (side === 'down') for (const x of [9, 10]) cells.push([X + x, Y + 11, 1], [X + x, Y + 12], [X + x, Y + 13]);
      if (side === 'left') for (const y of [6, 7]) cells.push([X, Y + y, 1], [X - 1, Y + y]);
      if (side === 'right') for (const y of [6, 7]) cells.push([X + 19, Y + y, 1], [X + 20, Y + y]);
      for (const [x, y, own] of cells) m.put(x, y, own && c ? c : 'k');
      return m;
    };
    return m;
  }

  const R = (rx, ry, x, y, o) => Object.assign({ x: rx * RW + x, y: ry * RH + y }, o);

  const GRAVE_FOES = [['zombie', 10, 10], ['lanternghost', 8, 6], ['skeleton', 25, 10], ['paperdoll', 16, 9], ['zombie', 28, 14], ['lanternghost', 30, 5], ['paperdoll', 12, 25], ['ghosthand', 24, 18],
    ['zombie', 14, 17], ['paperdoll', 34, 15], ['skeleton', 37, 12], ['ghosthand', 9, 16]];

  const DESERT_FOES = [['sandworm', 15, 9], ['sandworm', 21, 17], ['sandworm', 12, 23], ['scorpion', 19, 13], ['scorpion', 12, 26], ['scorpion', 25, 11],
    ['vulture', 15, 4], ['sandfox', 19, 26], ['sandfox', 17, 6], ['mirage', 17, 12], ['mirage', 25, 27], ['twister', 18, 16], ['twister', 24, 13]];

  const MOUNT_FOES = [['boltkid', 12, 13], ['tbird', 30, 19], ['tbird', 25, 4], ['guard', 9, 18], ['guard', 26, 11], ['guard', 13, 5], ['boltkid', 32, 12], ['ballspark', 13, 19], ['stormlet', 4, 14], ['twister', 6, 18], ['stormlet', 35, 19]];

  const SWAMP_FOES = [['webspider', 5, 9], ['leech', 20, 8], ['webspider', 31, 12], ['frog', 35, 16], ['mud', 6, 20], ['leech', 19, 22], ['mud', 36, 12], ['mud', 33, 27], ['shroom', 3, 5], ['shroom', 25, 9], ['shroom', 16, 4], ['shroom', 37, 17], ['ghost', 30, 17], ['leech', 11, 20]];


  const MECH_FOES = [['gongman', 30, 13], ['xbow', 26, 2, { face: 2, hold: true, keep: 'sw_gearcity_26_10' }], ['puppet', 11, 20, { keep: 'pl_gearcity0', area: [9, 18, 15, 28] }],
    ['puppet', 26, 17], ['puppet', 16, 17], ['puppet', 6, 17], ['puppet', 33, 20], ['xbow', 14, 7], ['xbow', 27, 22], ['marionette', 4, 10], ['marionette', 36, 20],
    ['roller', 18, 11, { axis: 'h' }], ['roller', 34, 26, { axis: 'h' }], ['kitbot', 17, 8], ['kitbot', 32, 24]];





  G.cun = v => Math.max(1, Math.round(v * 0.3));
  G.fish = {
    crucian: { name: 'Crucian Carp', spot: 'pond', w: 50, val: 3, size: [8, 16], pow: 0.8, win: 0.8, col: ['#9aa3ad', '#dfe4ea'], fin: '#7d8792' },
    goldfish: { name: 'Goldfish', spot: 'pond', w: 25, val: 6, size: [6, 12], pow: 0.7, win: 0.6, col: ['#ff8a2a', '#ffd23a'], fin: '#ffb060' },
    koi: { name: 'Koi', spot: 'pond', w: 9, val: 20, size: [30, 60], pow: 1.35, win: 0.55, col: ['#f4f4f4', '#e23a2c'], fin: '#f4f4f4', rare: true },
    sandal: { name: 'Straw Sandal', spot: 'pond', w: 16, val: 1, size: [22, 26], pow: 0.3, win: 0.9, col: ['#c9a86a', '#8a6a3a'] },
    grass: { name: 'Grass Carp', spot: 'river', w: 45, val: 4, size: [30, 60], pow: 1.0, win: 0.75, col: ['#8aa05a', '#e0e0b0'], fin: '#6a8040' },
    catfish: { name: 'Big Catfish', spot: 'river', w: 24, val: 10, size: [50, 110], pow: 1.55, win: 0.65, col: ['#5a5048', '#c8b8a0'], fin: '#463e38' },
    redscale: { name: 'Redscale Carp', spot: 'river', w: 7, val: 30, size: [40, 85], pow: 1.9, win: 0.5, col: ['#e0402c', '#ffd23a'], fin: '#ffd23a', rare: true },
    clam: { name: 'River Clam', spot: 'river', w: 24, val: 7, size: [8, 15], pow: 0.4, win: 0.9, col: ['#6a7a9a', '#d8e0f0'] },
    rainbow: { name: 'Rainbowfish', spot: 'pond', w: 10, val: 18, size: [20, 40], pow: 1.1, win: 0.6, col: ['#6a9ac8', '#eef4ff'], fin: '#a088c8', rare: true, cond: 'rain' },
    goldcat: { name: 'Goldwhisker', spot: 'river', w: 8, val: 40, size: [60, 120], pow: 1.8, win: 0.5, col: ['#c8a03a', '#f4e4b0'], fin: '#9a7424', rare: true, cond: 'boss_palace' },
    icetrout: { name: 'Ice Trout', spot: 'frost', w: 45, val: 5, size: [20, 45], pow: 1.0, win: 0.75, col: ['#7aa4c0', '#eef6fa'], fin: '#6a90a8' },
    icefish: { name: 'Icefish', spot: 'frost', w: 35, val: 6, size: [8, 16], pow: 0.5, win: 0.85, col: ['#bcdce8', '#f4fbff'], fin: '#a8cadc' },
    sturgeon: { name: 'Coldpool Sturgeon', spot: 'frost', w: 8, val: 45, size: [80, 160], pow: 2.0, win: 0.45, col: ['#56687a', '#d0d8e0'], fin: '#465664', rare: true },
    snakehead: { name: 'Snakehead', spot: 'canal', w: 45, val: 6, size: [30, 70], pow: 1.2, win: 0.7, col: ['#56643e', '#d0cca0'], fin: '#465232' },
    eel: { name: 'Black Eel', spot: 'canal', w: 30, val: 7, size: [40, 90], pow: 1.3, win: 0.6, col: ['#3c3c4c', '#8a8a9c'], fin: '#2e2e3a' },
    gearfish: { name: 'Clockwork Fish', spot: 'canal', w: 8, val: 38, size: [20, 30], pow: 1.6, win: 0.5, col: ['#c49a40', '#ecdca4'], fin: '#9a7428', rare: true },
    sandloach: { name: 'Sand Loach', spot: 'oasis', w: 45, val: 4, size: [10, 22], pow: 0.8, win: 0.75, col: ['#c49a5c', '#f6e8c8'], fin: '#a87c44' },
    moonfish: { name: 'Crescentfish', spot: 'oasis', w: 28, val: 7, size: [15, 32], pow: 1.15, win: 0.65, col: ['#8c9cc0', '#f2f4fc'], fin: '#d8b860' },
    liuli: { name: 'Glass Carp', spot: 'oasis', w: 8, val: 32, size: [35, 70], pow: 1.75, win: 0.5, col: ['#189c9c', '#b8f0dc'], fin: '#2c6cc0', rare: true },
    camelbell: { name: 'Old Camel Bell', spot: 'oasis', w: 19, val: 1, size: [9, 14], pow: 0.35, win: 0.9, col: ['#b07c3c', '#58a088'] }
  };
  G.fishSpots = { pond: 'Yunlai Pond', river: 'Redsand River', frost: 'Frost Ridge Pool', canal: 'Clockwork City Canal', oasis: 'Crescent Lake' };


  const keep = (m, L) => L.forEach(([x, y, w, h]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m.g[j] && m.g[j][i] === '.') m.put(i, j, ','); });
  const grow = (m, L) => { L.forEach(q => m.scatter(...q)); m.g.forEach(r => r.forEach((c, i) => { if (c === ',') r[i] = '.'; })); return m; };

  const path = (m, c, w, L) => { for (let k = 1; k < L.length; k++) { const [x0, y0] = L[k - 1], [x1, y1] = L[k], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const X = Math.round(x0 + (x1 - x0) * i / n), Y = Math.round(y0 + (y1 - y0) * i / n), pY = i ? Math.round(y0 + (y1 - y0) * (i - 1) / n) : Y; if (w === 1 && pY !== Y && x0 !== x1 && '.,'.includes(m.g[pY][X])) m.put(X, pY, c); for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) if (m.g[Y + b] && '.,TE#bo'.includes(m.g[Y + b][X + a]) && (X + a > 0 && X + a < m.w - 1 && Y + b > 0 && Y + b < m.h - 1 || k === 1 && i === 0 || k === L.length - 1 && i === n)) m.put(X + a, Y + b, c); } } return m; };
  const blob = (m, c, cx, cy, rx, ry, s = 0) => { for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, a = Math.atan2(v, u); if (Math.hypot(u, v) < 1 + 0.06 * Math.sin(a * 3 + s) + 0.04 * Math.sin(a * 5 + s * 2)) m.put(x, y, c); } return m; };
  const house = (m, x, y, w, nR, door) => { m.rect(x, y, w, nR, 'R').rect(x, y + nR, w, 2, 'H'); if (door != null) m.put(x + door, y + nR + 1, 'D'); return m; };
  const room = (name, to, tx, ty, fn, decor, ents) => ({ name, theme: 'shop', indoor: true, build() { const m = M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W'); fn(m); return m.put(10, 10, '^'); }, decor, ents, exits: [{ x: 10, y: 10, w: 1, h: 1, to, tx, ty, dir: 0 }] });

  const on = id => f => f['s_' + id] === 1, done = id => f => f['s_' + id] === 2, not = fn => f => !fn(f), and = (...a) => f => a.every(q => q(f)), flag = k => f => !!f[k];

  const gather = (k, id, x, y, q, when) => ({ type: 'gather', k, id, x, y, q, when });

  G.maps = {

    hub: {
      name: 'Yunlai Town', fishSpot: 'pond',
      build() {
        const m = M(40, 30, '.').frame('T');
        m.rect(1, 14, 39, 2, '_').rect(19, 6, 2, 24, '_').rect(18, 2, 4, 4, '_');
        m.rect(15, 11, 10, 8, 'P').put(16, 12, 'Y').put(23, 12, 'Y').put(16, 17, 'Y').put(23, 17, 'Y');
        m.put(14, 13, 'L').put(25, 13, 'L').put(14, 16, 'L').put(25, 16, 'L');
        house(m, 8, 3, 6, 2, 2); path(m, '_', 1, [[10, 7], [10, 9], [8, 11], [8, 13]]);
        house(m, 31, 2, 5, 2); m.rect(30, 6, 7, 1, 'f');
        house(m, 29, 8, 7, 2, 3); m.rect(32, 12, 1, 2, '_');
        blob(m, '~', 30.5, 21, 4.6, 2.9, 1);
        house(m, 2, 17, 10, 3, 6);

        m.rect(1, 25, 38, 2, '#').put(19, 25, '_').put(20, 25, '_').put(19, 26, 'X').put(20, 26, 'X');
        m.scatter('T', 26, 101).scatter('b', 30, 202).scatter('o', 6, 303);
        m.put(28, 13, '.').put(27, 16, '.').put(0, 14, '_').put(0, 15, '_');
        m.rect(12, 9, 7, 2, '.').rect(21, 9, 6, 2, '.').rect(21, 20, 5, 3, '.').rect(12, 16, 2, 6, '.').rect(3, 22, 9, 2, '.').rect(12, 11, 3, 2, '.').rect(25, 11, 3, 2, '.').rect(29, 12, 3, 1, '.').rect(33, 12, 3, 1, '.'); path(m, '_', 1, [[8, 22], [11, 23], [18, 23]]);
        return m;
      },
      ents: [
        { type: 'npc', id: 'tudi', spr: 'elder', x: 21, y: 13 },
        { type: 'altar', x: 17.5, y: 13 },
        { type: 'board', x: 21, y: 16 },
        { type: 'npc', id: 'villager', spr: 'villager', x: 13.6, y: 17 }, { type: 'stall', k: 'veg', x: 12.5, y: 17, solid: true },
        { type: 'npc', id: 'fisher', spr: 'fisher', x: 25, y: 20 },

        { type: 'npc', id: 'sugarman', spr: 'sugarman', x: 11, y: 13 }, { type: 'stall', k: 'sugar', x: 12, y: 13, solid: true }, { type: 'npc', id: 'beggar', spr: 'beggar', x: 30, y: 13 }, { type: 'npc', id: 'waterboy', spr: 'waterboy', x: 27, y: 17 },
        { type: 'npc', id: 'washmaid', spr: 'washmaid', x: 12.6, y: 19.7 }, { type: 'npc', id: 'beanaunt', spr: 'beanaunt', x: 14.3, y: 20, home: 2, face: 2, want: 2 }, { type: 'npc', id: 'fatkid', spr: 'fatkid', x: 11, y: 10 }, { type: 'npc', id: 'polegirl', spr: 'polegirl', x: 13, y: 11 },
        { type: 'npc', id: 'watchman', spr: 'watchman', x: 21, y: 6 }, { type: 'npc', id: 'courier', spr: 'courier', x: 23, y: 22, still: true, when: f => G.folk.courierAt(f) === 'hub' },
        { type: 'pet', k: 'dog', x: 15, y: 23, r: 1.4 }, { type: 'pet', k: 'hen', x: 24, y: 5, r: 1.6 }, ...[0, 1, 2].map(i => ({ type: 'pet', k: 'chick', i, x: 23 + i * 0.5, y: 5.3 })),
        { type: 'sign', x: 18, y: 16, text: ['[Yunlai Town Directory]', 'East: Misty Forest   South: Redsand River   West: Mirage Desert', 'North: Cloud Platform', 'General store: east main street. Inn: southwest.'] },
        { type: 'cloudpad', x: 19.5, y: 4, to: 'skyway', tx: 19, ty: 25, dir: 1 },
        ...[13, 15, 17, 22, 24, 26].map((x, i) => ({ type: 'lampstand', x, y: 10, n: i })),
        { type: 'station', x: 22, y: 21 },
        { type: 'npc', id: 'grandpa', spr: 'grandpa', x: 25, y: 22, when: done('wager') },
        { type: 'npc', id: 'guestreed', spr: 'guestreed', x: 16, y: 14, when: done('lampReed') }, { type: 'npc', id: 'guestthunder', spr: 'guestthunder', x: 23, y: 14, when: done('lampThunder') },
        { type: 'npc', id: 'guestspring', spr: 'guestspring', x: 17, y: 18, when: done('lampSpring') }, { type: 'npc', id: 'guestpoplar', spr: 'guestpoplar', x: 24, y: 18, when: done('lampPoplar') },
        { type: 'npc', id: 'guestbell', spr: 'guestbell', x: 28, y: 13, when: done('lampBell') }
      ],
      exits: [
        { x: 39, y: 14, w: 1, h: 2, to: 'forest', tx: 1, ty: 13, dir: 3 },
        { x: 0, y: 14, w: 1, h: 2, to: 'desert', tx: 38, ty: 14, dir: 2 },
        { x: 19, y: 29, w: 2, h: 1, to: 'river', tx: 19, ty: 1, dir: 0 },
        { x: 10, y: 6, w: 1, h: 1, to: 'shop', tx: 10, ty: 9, dir: 1 },
        { x: 32, y: 11, w: 1, h: 1, to: 'store', tx: 10, ty: 9, dir: 1 },
        { x: 8, y: 21, w: 1, h: 1, to: 'inn', tx: 10, ty: 9, dir: 1 }
      ]
    },


    forest: {
      name: 'Misty Bamboo Forest', theme: 'bamboo', fog: 0.4, fogCol: [196, 212, 204], fogR: 84,
      build() {
        const m = M(44, 28, '.').frame('B');
        m.rect(0, 13, 30, 2, '_');
        m.rect(20, 0, 2, 13, '_');
        m.scatter('G', 14, 11, 24, 3, 41, 11).scatter('B', 70, 404).scatter('b', 24, 505).scatter('o', 5, 606);
        m.rect(30, 18, 8, 4, 'b').rect(29, 22, 10, 1, '_').rect(29, 15, 2, 7, '_');
        m.rect(30, 13, 14, 2, '_').put(41, 12, '.');
        m.rect(37, 1, 1, 6, 'B').rect(37, 6, 6, 1, 'B').rect(38, 1, 5, 5, '.').put(40, 6, 'M').rect(38, 7, 4, 1, '.');
        for (const [x, y] of [[16, 9], [6, 19], [35, 25]]) m.rect(x - 1, y, 3, 2, '.'); m.rect(16, 11, 1, 2, '.').rect(6, 15, 1, 4, '.').rect(35, 23, 1, 2, '.');
        return m;
      },
      hidden: [{ x: 34, y: 21, to: 'S' }],
      ents: [
        { type: 'sign', x: 5, y: 12, text: ['[Misty Bamboo Forest]', 'Wisps about. Do not linger.'] },
        { type: 'sign', x: 22, y: 11, text: ['North: Thunder Mountain', 'Fierce winds all year round.'] },
        { type: 'chest', id: 'c_forest_gold', item: 'money', amount: 150, x: 40, y: 2 },
        { type: 'sign', x: 41, y: 12, text: ['East: Shadow Swamp', 'Endless fog. Poison bogs everywhere.'] },

        { type: 'ghost', x: 26, y: 8 }, { type: 'hopz', x: 33, y: 9 }, { type: 'hopz', x: 35, y: 9 },
        { type: 'ghost', x: 26, y: 20 }, { type: 'bee', x: 40, y: 16 }, { type: 'bee', x: 14, y: 6 },
        { type: 'hopper', x: 8, y: 9 }, { type: 'hopper', x: 16, y: 22 }, { type: 'mole', x: 23, y: 17 }, { type: 'mole', x: 11, y: 17 },
        { type: 'archer', x: 20, y: 21 }, { type: 'archer', x: 41, y: 23 },
        { type: 'mistghost', x: 10, y: 21 }, { type: 'mistghost', x: 31, y: 5 },
        ...[[16, 9], [6, 19], [35, 25]].map(([x, y], i) => gather('glowBamboo', 'g_bam' + i, x, y, 'lampHub', on('lampHub')))
      ],
      exits: [
        { x: 0, y: 13, w: 1, h: 2, to: 'hub', tx: 38, ty: 14, dir: 2 },
        { x: 20, y: 0, w: 2, h: 1, to: 'mountain', tx: 19, ty: 28, dir: 1 },
        { x: 43, y: 13, w: 1, h: 2, to: 'swamp', tx: 1, ty: 14, dir: 3 },
        { x: 34, y: 21, w: 1, h: 1, to: 'cellar', tx: 2, ty: 3, dir: 0, tile: 'S' }
      ]
    },






    cellar: {



      name: 'Bamboo Cellar', theme: 'cellar', indoor: true, dungeon: true, tier: 0, bossHp: 24, ver: 2, spring: [0, 0, 3, 9],
      build() {
        const m = Dungeon(3, 3);

        const ROOMS = {
          '0,0': [
            '.u..3........3....',
            '....3........3....',
            '....3...3333.3....',
            '........3.........',
            '3333....3.........',
            '........3....3333.',
            '....3........3....',
            '....3...33...3....',
            '....3.........3...'],
          '1,0': [
            '....3....3...1111.',
            '....3.1..3...1..1.',
            '....3.1..3...1..1.',
            '......1..3...1111.',
            '...3331..1........',
            '......1..1........',
            '..3...3..3..33333.',
            '..3...3.......3...',
            '..3...3.........3.'],
          '2,0': [
            '..................',
            '..33..........33..',
            '..3....3333....3..',
            '.......3..3.......',
            '.......3..3.......',
            '..................',
            '..3....33.3....3..',
            '..33..........33..',
            '..................'],
          '2,1': [
            '......3.......3...',
            '..3...3.......3...',
            '..3...3..33...3...',
            '..3...3..3........',
            '.........3....33..',
            '..................',
            '..33..3......3....',
            '......3......3....',
            '......3......3....'],
          '1,1': [
            '..................',
            '.33............33.',
            '.33...111111...33.',
            '......1....1......',
            '......1....1......',
            '......1....1......',
            '......111.11......',
            '.33............33.',
            '.33............33.'],
          '0,1': [
            '...3...........3..',
            '...3..33..33...3..',
            '...3...........3..',
            '......3....3......',
            '......3....3......',
            '......3....3......',
            '...3...........3..',
            '...3..33..33...3..',
            '...3...........3..'],
          '0,2': [
            '......3...........',
            '.33...3...1111..3.',
            '.3....3...1..1..3.',
            '......3...1..1....',
            '..........1111....',
            '.3333.............',
            '.......333...33...',
            '...1......3....3..',
            '...1......3.......'],
          '1,2': [
            '..3............3..',
            '..3....3..3....3..',
            '..................',
            '....3........3....',
            '..................',
            '..................',
            '....3........3....',
            '..3....3..3....3..',
            '..3............3..'],
          '2,2': [
            '..................',
            '..3............3..',
            '..................',
            '..................',
            '..................',
            '..................',
            '..................',
            '..3............3..',
            '..................']
        };
        for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, c); })); }

        m.door(0, 0, 'right').door(1, 0, 'right').door(2, 0, 'down', 'n').door(2, 1, 'left', '!').door(0, 1, 'down', 'n').door(0, 2, 'right').door(1, 2, 'right', 'N');
        m.at(2, 2, 0, 6, 'h').at(2, 2, 0, 7, 'h');

        m.crack(1, 1, 'left').crack(0, 0, 'down').crack(1, 0, 'down').crack(1, 1, 'down');
        return m;
      },

      plates: [{ need: [[45, 16], [57, 21]], set: [[40, 18, 'k'], [40, 19, 'k']], msg: 'Clunk! The stone gate to the west opened!' }],
      ents: [

        R(0, 0, 7, 9, { type: 'sign', text: ['[Bamboo Cellar]', 'Hurt? Go back to the entrance and drink from the Spirit Spring. It restores all health and magic.'] }),
        R(0, 0, 17, 2, { type: 'pot' }), R(0, 0, 17, 3, { type: 'pot', grey: true }), R(0, 0, 1, 10, { type: 'pot' }),

        R(1, 0, 12, 9, { type: 'ghost' }), R(1, 0, 16, 9, { type: 'mistghost' }),
        R(1, 0, 18, 10, { type: 'pot' }), R(1, 0, 1, 2, { type: 'pot' }),

        R(2, 0, 4, 4, { type: 'ghost' }), R(2, 0, 15, 4, { type: 'ghost' }), R(2, 0, 13, 9, { type: 'ghost' }),
        R(2, 0, 9, 6, { type: 'chest', id: 'c_cel_k1', item: 'key', clear: true }),
        R(2, 0, 1, 10, { type: 'pot' }), R(2, 0, 18, 10, { type: 'pot' }),

        R(2, 1, 5, 4, { type: 'plate', heavy: true }), R(2, 1, 17, 9, { type: 'plate' }), R(2, 1, 16, 7, { type: 'block' }),
        R(2, 1, 12, 2, { type: 'sign', text: ['Green floor plates stay down once stepped on. Red ones need weight on them at all times.', 'Pushed a stone block the wrong way? Leave the room and come back to reset it.'] }),
        R(2, 1, 2, 9, { type: 'archer' }), R(2, 1, 17, 2, { type: 'archer' }),
        R(2, 1, 1, 2, { type: 'pot' }), R(2, 1, 18, 4, { type: 'pot' }),

        R(1, 1, 3, 6, { type: 'archer' }), R(1, 1, 16, 7, { type: 'archer' }), R(1, 1, 4, 9, { type: 'ghost' }), R(1, 1, 15, 3, { type: 'ghost' }), R(1, 1, 9, 3, { type: 'mistghost' }),
        R(1, 1, 9, 6, { type: 'chest', id: 'c_cel_bomb', item: 'bomb', clear: true }),

        R(0, 1, 2, 3, { type: 'archer' }), R(0, 1, 17, 9, { type: 'archer' }), R(0, 1, 9, 6, { type: 'ghost' }),
        ...[[1, 2], [2, 2], [1, 10], [18, 2], [18, 10], [17, 10]].map(([x, y], i) => R(0, 1, x, y, { type: 'pot', key: i === 4 ? 'cel_k2' : null })),

        R(0, 2, 4, 4, { type: 'turret' }), R(0, 2, 17, 9, { type: 'turret' }),
        R(0, 2, 8, 9, { type: 'ghost' }), R(0, 2, 16, 3, { type: 'ghost' }), R(0, 2, 3, 9, { type: 'archer' }),
        R(0, 2, 12, 5, { type: 'chest', id: 'c_cel_bk', item: 'bigkey', clear: true }),

        R(1, 2, 9, 6, { type: 'spring' }),
        R(1, 2, 1, 2, { type: 'pot' }), R(1, 2, 18, 2, { type: 'pot' }), R(1, 2, 1, 10, { type: 'pot' }),

        R(2, 2, 10, 6, { type: 'boss', name: 'Bamboo Fiend' }),
        R(2, 2, 10, 3, { type: 'chest', id: 'c_token', item: 'token', clear: true })
      ],
      exits: [{ x: 2, y: 2, w: 1, h: 1, to: 'forest', tx: 34, ty: 22, dir: 0 }]
    },


    shop: {
      name: 'Archery Hall', theme: 'shop', indoor: true, gallery: true,

      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 4, 18, 1, '+').rect(1, 5, 2, 1, '+').rect(17, 5, 2, 1, '+').rect(15, 6, 3, 1, 'c').put(14, 7, '+').put(1, 7, '+').rect(2, 8, 2, 1, '+').put(1, 9, '+').put(18, 9, '+').put(10, 10, '^'); },
      decor: [['gallery', 1, 1], ['runner', 9, 5], ['railing', 3, 4], ['bowRack', 1, 5], ['prizeCab', 17, 5], ['priceBoard', 14, 7], ['arrowBarrel', 1, 7], ['bench', 2, 8], ['plant', 1, 9], ['plant', 18, 9]],
      ents: [{ type: 'npc', id: 'owner', spr: 'owner', x: 16, y: 7 }, { type: 'prop', k: 'oldSign', x: 11, y: 2, when: done('oldpal') }],
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'hub', tx: 10, ty: 7, dir: 0 }]
    },

    store: {
      name: 'General Store', theme: 'shop', indoor: true,

      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 3, 5, 2, '+').rect(15, 3, 4, 2, '+').rect(6, 4, 9, 1, ')').rect(2, 7, 2, 1, '+').put(17, 7, '+').put(1, 9, '+').put(18, 9, '+').put(10, 10, '^'); },
      decor: [['storeWall', 1, 1], ['storeRug', 7, 6], ['herbCabinet', 1, 4], ['sacks', 4, 4], ['clothRack', 15, 4], ['jarShelf', 17, 4], ['storeCounter', 6, 4], ['basketTable', 2, 7], ['umbrellaJar', 17, 7], ['plant', 1, 9], ['plant', 18, 9]],
      ents: [{ type: 'npc', id: 'merchant', spr: 'merchant', x: 10, y: 3 }, { type: 'pot', x: 5, y: 8 }, { type: 'pot', x: 14, y: 8 }],
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'hub', tx: 32, ty: 12, dir: 0 }]
    },
    inn: {
      name: 'Inn', theme: 'shop', indoor: true,

      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 3, 6, 2, '+').rect(14, 3, 5, 2, '+').rect(7, 4, 7, 1, ')').rect(2, 7, 3, 1, '+').rect(15, 7, 3, 1, '+').put(1, 9, '+').put(18, 9, '+').put(10, 10, '^'); },
      decor: [['innWall', 1, 1], ['innRug', 9, 5], ['wineJars', 1, 4], ['wineJars', 4, 4], ['stairs', 14, 4], ['innCounter', 7, 4], ['diningTable', 2, 7], ['diningTable', 15, 7], ['plant', 1, 9], ['plant', 18, 9]],
      ents: [{ type: 'npc', id: 'innkeeper', spr: 'innkeeper', x: 10, y: 3 }, { type: 'npc', id: 'peddler', spr: 'peddler', x: 3, y: 6 }],
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'hub', tx: 8, ty: 22, dir: 0 }]
    },



    river: {
      name: 'Redsand River', theme: 'redriver', fishSpot: 'river', flow: [1, 0],
      build() {
        const m = M(40, 30, '.').frame('T');
        m.rect(19, 0, 2, 29, '_').rect(1, 11, 38, 1, '_').rect(1, 17, 38, 1, '_');
        m.rect(1, 12, 38, 5, '~').rect(19, 12, 2, 5, '=');
        m.scatter('T', 30, 707).scatter('b', 30, 808).scatter('o', 8, 909);

        m.rect(20, 24, 5, 5, 'o').rect(21, 25, 3, 3, '_').put(22, 24, 'v').rect(21, 22, 3, 2, '.');

        m.rect(30, 13, 5, 2, '.').put(31, 13, 'o').put(33, 13, 'o').put(31, 14, 'o').put(33, 14, 'o').put(32, 13, 'S').put(32, 14, 'v');
        m.rect(30, 15, 5, 2, 'r');

        m.rect(6, 14, 5, 2, '.').put(8, 14, 'j');
        m.rect(17, 26, 1, 3, '.');

        m.rect(0, 21, 9, 2, '_');

        m.rect(21, 19, 15, 4, '.').rect(36, 18, 3, 6, 'T').rect(19, 20, 21, 2, '_').put(37, 20, 'Q').put(37, 21, 'Q');
        m.rect(24, 13, 3, 2, '.').put(25, 10, '.');
        m.rect(18, 18, 2, 12, '_');
        m.put(30, 12, '=');
        return m;
      },
      switches: [{ x: 8, y: 14, set: [[7, 12, '='], [7, 13, '=']], msg: 'A bridge rose over the river!' }],
      ents: [
        { type: 'turret', x: 18, y: 13 }, { type: 'turret', x: 21, y: 15 }, { type: 'carp', x: 12, y: 14 }, { type: 'carp', x: 27, y: 15 },
        { type: 'archer', x: 10, y: 22 }, { type: 'archer', x: 31, y: 24 }, { type: 'archer', x: 30, y: 6 },
        { type: 'kappa', x: 26, y: 8 }, { type: 'kappa', x: 8, y: 26 }, { type: 'crab', x: 13, y: 19 }, { type: 'crab', x: 33, y: 19 },
        { type: 'twister', x: 27, y: 21 }, { type: 'twister', x: 5, y: 21 },
        { type: 'chest', id: 'c_heart', item: 'peachbit', x: 22, y: 26 },
        { type: 'chest', id: 'c_river_gold', item: 'gourd', x: 9, y: 15 },
        { type: 'chest', id: 'c_river_isle', item: 'money', amount: 120, x: 25, y: 13 },
        { type: 'bargate', x: 30, y: 12, from: 's', msg: 'You unbolted the bridge from the island side! Now you can walk over from the north bank.' },
        { type: 'sign', x: 17, y: 26, text: ['[Redsand River]', 'South: Reedbay Village'] },
        { type: 'sign', x: 4, y: 20, text: ['[West: Blazing Valley]', 'Lava everywhere. Watch your step.'] },
        ...[[4, 14], [16, 14], [37, 14]].map(([x, y], i) => ({ type: 'plank', id: 'g_plank' + i, x, y, q: 'lampReed', when: on('lampReed') })),
        { type: 'sign', x: 34, y: 19, text: ['[East: Graveyard Hill]'] }
      ],
      exits: [
        { x: 19, y: 0, w: 2, h: 1, to: 'hub', tx: 19, ty: 28, dir: 1 },
        { x: 39, y: 20, w: 1, h: 2, to: 'grave', tx: 1, ty: 14, dir: 3 },
        { x: 0, y: 21, w: 1, h: 2, to: 'valley', tx: 38, ty: 21, dir: 2 },
        { x: 18, y: 29, w: 2, h: 1, to: 'reedbay', tx: 9, ty: 1, dir: 0 },
        { x: 32, y: 13, w: 1, h: 1, to: 'palace', tx: 30, ty: 32, dir: 1, tile: 'S' }
      ]
    },



    reedbay: {
      name: 'Reedbay Village', theme: 'redriver', town: true, roof: 'sea', fishSpot: 'river',
      build() {
        const m = M(44, 28, '.').frame('T');
        blob(m, '~', 28, 21, 15, 9.4, 2); m.rect(16, 24, 28, 4, '~').rect(37, 16, 7, 12, '~').rect(37, 14, 7, 2, '~').rect(14, 26, 2, 2, '~');
        house(m, 17, 3, 8, 2, 3); house(m, 3, 11, 7, 3, 4);
        m.rect(25, 10, 2, 13, '=').rect(27, 12, 7, 7, '=').rect(23, 22, 6, 2, '='); house(m, 28, 13, 5, 2, 2);
        path(m, '_', 2, [[9, 0], [9, 4], [11, 8], [18, 8], [27, 8], [34, 9], [38, 11]]); path(m, '_', 1, [[20, 7], [20, 8]]);
        path(m, '_', 2, [[11, 8], [12, 12], [11, 17], [13, 20]]); path(m, '_', 1, [[7, 16], [11, 17]]);
        m.put(24, 10, 'L').put(27, 10, 'L').put(9, 17, 'L').put(14, 7, 'L').put(35, 8, 'L');
        m.rect(7, 21, 4, 1, '"').rect(29, 6, 3, 1, '"').rect(34, 6, 2, 1, '"').rect(14, 13, 2, 1, '"').put(26, 6, '"').put(28, 10, '"').rect(3, 19, 2, 1, '"');
        keep(m, [[2, 16, 12, 9], [15, 7, 24, 4], [26, 4, 12, 5], [10, 9, 6, 9], [8, 1, 6, 8], [20, 10, 6, 3], [13, 4, 4, 4]]);
        return grow(m, [['T', 15, 1207], ['b', 12, 1308], ['o', 4, 1409]]);
      },
      decor: [['lumber', 3, 19], ['netRack', 29, 6], ['fishRack', 34, 6], ['creels', 26, 6], ['fishRack', 14, 13], ['creels', 28, 10], ['awningBoat', 30, 21], ['skiff', 18, 19], ['skiff', 36, 18], ['bollard', 23, 23], ['bollard', 28, 23]],
      ents: [
        { type: 'npc', id: 'boatwright', spr: 'boatwright', x: 11, y: 22 },
        { type: 'npc', id: 'fishkid', spr: 'fishkid', x: 22, y: 10 },
        { type: 'npc', id: 'grandpa', spr: 'grandpa', x: 24, y: 22, when: and(flag('boss_palace'), not(done('wager'))) },

        { type: 'npc', id: 'netmender', spr: 'netmender', x: 30, y: 7.2 }, { type: 'npc', id: 'fishmaid', spr: 'fishmaid', x: 34, y: 7.2 }, { type: 'npc', id: 'fishmonger', spr: 'fishmonger', x: 14, y: 9 },
        { type: 'npc', id: 'bigwave', spr: 'bigwave', x: 11, y: 19 }, { type: 'npc', id: 'smallwave', spr: 'smallwave', x: 11, y: 18 },
        { type: 'pet', k: 'cat', i: 0, x: 32, y: 8, r: 1.6 }, { type: 'pet', k: 'cat', i: 1, x: 13, y: 14, r: 1.2 }, ...[0, 1, 2].map(i => ({ type: 'pet', k: 'duck', i, x: 18 + i * 1.3, y: 15 + i % 2, r: 2 })),
        { type: 'prop', k: 'slipway', x: 7, y: 21, when: not(done('lampReed')) }, { type: 'prop', k: 'lumber', x: 7, y: 21, when: done('lampReed') }, { type: 'prop', k: 'lumber', x: 9, y: 21, when: done('lampReed') },
        { type: 'prop', k: 'newBoat', x: 20, y: 23, when: done('lampReed') }, { type: 'stub', x: 23, y: 23, solid: true }, { type: 'stub', x: 28, y: 23, solid: true },
        { type: 'npc', id: 'courier', spr: 'courier', x: 10, y: 4, still: true, when: f => G.folk.courierAt(f) === 'reedbay' },
        { type: 'station', x: 13, y: 7 },
        { type: 'sign', x: 12, y: 3, text: ['[Reedbay Village]', 'North: Redsand River, Yunlai Town'] }
      ],
      exits: [
        { x: 9, y: 0, w: 2, h: 1, to: 'river', tx: 18, ty: 28, dir: 1 },
        { x: 20, y: 6, w: 1, h: 1, to: 'rb_soup', tx: 10, ty: 9, dir: 1 },
        { x: 7, y: 15, w: 1, h: 1, to: 'rb_boat', tx: 10, ty: 9, dir: 1 },
        { x: 30, y: 16, w: 1, h: 1, to: 'rb_home', tx: 10, ty: 9, dir: 1 }
      ]
    },
    rb_soup: {
      name: 'Fish Soup Shop', theme: 'shop', indoor: true,

      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 3, 6, 2, '+').rect(7, 4, 6, 1, ')').rect(15, 3, 4, 2, '+').rect(2, 7, 3, 1, '+').rect(15, 7, 3, 1, '+').put(1, 9, '+').put(18, 9, '+').put(10, 10, '^'); },
      decor: [['soupWall', 1, 1], ['stove', 1, 4], ['sacks', 5, 4], ['soupCounter', 7, 4], ['jarShelf', 15, 4], ['jarShelf', 17, 4], ['diningTable', 2, 7], ['diningTable', 15, 7], ['plant', 1, 9], ['plant', 18, 9]],
      ents: [{ type: 'npc', id: 'soupaunt', spr: 'soupaunt', x: 9, y: 3 }],
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'reedbay', tx: 20, ty: 7, dir: 0 }]
    },
    rb_boat: {
      name: 'Boat Workshop', theme: 'shop', indoor: true,
      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 4, 4, 1, '+').rect(15, 4, 4, 1, '+').rect(3, 7, 3, 1, '+').rect(13, 7, 4, 1, '+').put(10, 10, '^'); },
      decor: [['boatWall', 1, 1], ['lumber', 1, 4], ['lumber', 3, 4], ['lumber', 15, 4], ['lumber', 17, 4], ['workbench', 3, 7], ['slipway', 13, 7]],
      ents: [{ type: 'pot', x: 18, y: 9 }, { type: 'pot', x: 1, y: 9 }],
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'reedbay', tx: 7, ty: 16, dir: 0 }]
    },
    rb_home: {
      name: 'Fisher\'s House', theme: 'shop', indoor: true,
      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 4, 3, 1, '+').rect(5, 4, 3, 1, '+').rect(15, 4, 4, 1, '+').rect(8, 7, 3, 1, '+').rect(4, 7, 2, 1, '+').put(18, 9, '+').put(10, 10, '^'); },
      decor: [['homeWall', 1, 1], ['bed', 1, 4], ['bed', 5, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 8, 7], ['plant', 18, 9]],
      ents: [{ type: 'pot', x: 17, y: 9 }, { type: 'pot', x: 1, y: 9 }, { type: 'sign', x: 12, y: 3, text: f => f.s_wager === 2 ? ['(There is writing on a wooden board by the wall.)', '"Grandpa went fishing with an old friend. Back before dark. For real this time."'] : f.boss_palace ? ['(The board by the wall has been wiped clean. It has just one line.)', '"Grandpa is home."'] : ['(There is writing on a wooden board by the wall.)', '"Grandpa is out on the boat. Back before dark. There\'s food on the stove. Stay away from the dock!"'] }, { type: 'npc', id: 'fishgran', spr: 'fishgran', x: 12, y: 6 },
        { type: 'prop', k: 'basin0', x: 4, y: 7, when: not(flag('kidFish')) }, { type: 'prop', k: 'basin1', x: 4, y: 7, when: flag('kidFish') }],
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'reedbay', tx: 30, ty: 17, dir: 0 }]
    },





    drumvil: {
      name: 'Thunderstead Village', theme: 'storm', town: true, roof: 'thunder',
      build() {
        const m = M(34, 40, '.').frame('T'); m.rect(0, 0, 34, 3, '#').rect(1, 13, 32, 2, '#').rect(1, 26, 32, 2, '#');
        m.rect(6, 18, 12, 5, 'P').rect(8, 17, 8, 1, 'P').rect(8, 23, 8, 1, 'P');
        house(m, 20, 5, 8, 2, 3); house(m, 25, 17, 5, 2, 2); house(m, 5, 29, 7, 2, 4);
        m.rect(14, 13, 3, 2, '_').rect(23, 26, 3, 2, '_');
        path(m, '_', 2, [[0, 34], [14, 34], [20, 32], [23, 28]]); path(m, '_', 1, [[25, 28], [25, 29]]); path(m, '_', 1, [[9, 33], [9, 34]]);
        path(m, '_', 2, [[24, 25], [21, 22], [17, 21]]); path(m, '_', 1, [[27, 21], [22, 22]]); path(m, '_', 2, [[15, 17], [15, 15]]);
        path(m, '_', 2, [[15, 12], [17, 10], [23, 10]]); path(m, '_', 1, [[23, 9], [23, 10]]);
        for (const [x, y] of [[4, 5], [3, 7], [4, 9], [3, 11]]) m.rect(x, y, 9, 1, '"');
        m.rect(10, 16, 3, 1, '"').put(3, 33, '"').put(3, 36, '"').rect(13, 31, 2, 1, '"').rect(16, 30, 2, 1, '"').put(20, 19, '"').rect(29, 8, 2, 1, '"').put(6, 18, 'L').put(18, 18, 'L').put(12, 24, 'L').put(22, 29, 'L').put(18, 12, 'L');
        keep(m, [[2, 4, 12, 9], [14, 8, 17, 5], [4, 15, 28, 11], [2, 32, 17, 6], [12, 28, 16, 6]]);
        return grow(m, [['T', 15, 2207], ['b', 14, 2308], ['o', 7, 2409]]);
      },
      heights: { tiers: [[1, 13, 13, 2, 1], [17, 13, 16, 2, 1], [1, 26, 22, 2, 1], [26, 26, 7, 2, 1]], steps: [[14, 13, 3, 5, 17], [23, 26, 3, 5, 17]] },
      decor: [['stoneLion', 3, 33], ['stoneLion', 3, 36], ...[[4, 5], [3, 7], [4, 9], [3, 11]].flatMap(([x, y]) => [0, 3, 6].map(i => ['terrace', x + i, y])), ['stonePile', 13, 31], ['stonePile', 16, 30], ['well', 20, 19], ['herbRack', 29, 8]],
      ents: [
        { type: 'prop', k: 'drumEmpty', x: 10, y: 16, when: not(done('lampThunder')) }, { type: 'prop', k: 'drumOn', x: 10, y: 16, when: done('lampThunder') },
        ...[[14, 33], [22.4, 24.6], [14, 12]].map(([x, y], i) => ({ type: 'npc', id: 'mason', spr: 'mason', x, y, still: true, when: f => i === (f.cleared ? 2 : f.s_lampThunder === 2 ? 1 : 0) })),
         { type: 'npc', id: 'drumkid', spr: 'drumkid', x: 14, y: 19 },

        { type: 'npc', id: 'gingerman', spr: 'gingerman', x: 9, y: 6 }, { type: 'npc', id: 'herbboy', spr: 'herbboy', x: 22, y: 10 }, { type: 'npc', id: 'bigdrum', spr: 'bigdrum', x: 9, y: 19 }, { type: 'npc', id: 'loudboy', spr: 'loudboy', x: 11, y: 21 }, { type: 'npc', id: 'thundersage', spr: 'thundersage', x: 25, y: 33 },
        { type: 'pet', k: 'goat', i: 0, x: 14, y: 8, r: 1.6 }, { type: 'pet', k: 'goat', i: 1, x: 15, y: 5, r: 1.6 },
        { type: 'npc', id: 'courier', spr: 'courier', x: 17, y: 34, still: true, when: f => G.folk.courierAt(f) === 'drumvil' },
        { type: 'station', x: 18, y: 31 },
        { type: 'sign', x: 5, y: 33, text: ['[Thunderstead Village]', 'West: Thunder Mountain pass, Misty Bamboo Forest'] }
      ],
      exits: [
        { x: 0, y: 34, w: 1, h: 2, to: 'mountain', tx: 38, ty: 27, dir: 2 },
        { x: 23, y: 8, w: 1, h: 1, to: 'dv_herb', tx: 10, ty: 9, dir: 1 }, { x: 9, y: 32, w: 1, h: 1, to: 'dv_mason', tx: 10, ty: 9, dir: 1 }, { x: 27, y: 20, w: 1, h: 1, to: 'dv_home', tx: 10, ty: 9, dir: 1 }
      ]
    },
    dv_herb: room('Herb Shop', 'drumvil', 23, 9, m => m.rect(7, 4, 6, 1, ')').rect(1, 4, 6, 1, '+').rect(15, 4, 4, 1, '+').rect(15, 7, 3, 1, '+').put(1, 9, '+').put(18, 9, '+'),
      [['herbWall', 1, 1], ['herbCounter', 7, 4], ['herbCabinet', 1, 4], ['herbCabinet', 4, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 15, 7], ['plant', 1, 9], ['plant', 18, 9]],
      [{ type: 'npc', id: 'herbgran', spr: 'herbgran', x: 9, y: 3 }]),
    dv_mason: room('Mason\'s House', 'drumvil', 9, 33, m => m.rect(1, 4, 6, 1, '+').rect(15, 4, 4, 1, '+').rect(13, 7, 3, 1, '+').put(1, 9, '+'),
      [['stoneWall', 1, 1], ['bed', 1, 4], ['bed', 4, 4], ['stonePile', 15, 4], ['stonePile', 17, 4], ['diningTable', 13, 7], ['plant', 1, 9]],
      [{ type: 'pot', x: 18, y: 9 }, { type: 'sign', x: 11, y: 3, text: ['(Rows of marks are carved into the wall. At the top it says "Stone Steps.")', '"Step 1,008. Windy. The railing needs one more post."', 'At the bottom, in a child\'s writing: "Dad went to fix the stairs again today."'] }]),
    dv_home: room('House', 'drumvil', 27, 21, m => m.rect(1, 4, 3, 1, '+').rect(5, 4, 3, 1, '+').rect(15, 4, 4, 1, '+').rect(8, 7, 3, 1, '+').put(18, 9, '+'),
      [['stoneWall', 1, 1], ['bed', 1, 4], ['bed', 5, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 8, 7], ['plant', 18, 9]],
      [{ type: 'pot', x: 1, y: 9 }, { type: 'pot', x: 17, y: 9 }, { type: 'sign', x: 12, y: 3, text: f => ['(An old account book lies open.)'].concat(f.s_ginger === 2 ? ['The ink on the last page is still wet:', '"Old ginger. Reedbay Village. Thirty pounds."'] : ['"From this year\'s old ginger, save three pounds for Reedbay."', 'The pages after that are blank. No one has written in it for years.']) }, { type: 'npc', id: 'weavergran', spr: 'weavergran', x: 12.4, y: 6, home: 3 }, { type: 'stall', k: 'loom', x: 14, y: 6, solid: true }]),


    hotspring: {
      name: 'Warmspring Village', theme: 'snow', town: true, fishSpot: 'frost', roof: 'snow',
      build() {
        const m = M(42, 30, '.').frame('E'), pools = [[15, 13], [21, 12], [18, 17]];
        house(m, 15, 4, 9, 3, 4); house(m, 4, 19, 6, 2, 2); house(m, 33, 13, 5, 2, 2);
        for (const [x, y] of pools) m.rect(x, y, 5, 3, '"');
        path(m, '~', 2, [[21, 20], [24, 21], [25, 24], [24, 26], [26, 28]]); m.put(26, 29, '~').put(27, 29, '~');
        path(m, '_', 2, [[30, 0], [30, 3], [27, 7], [26, 10]]); path(m, '_', 2, [[26, 10], [13, 10], [12, 15], [15, 20]]); path(m, '_', 1, [[19, 9], [19, 10]]);
        path(m, '_', 2, [[26, 10], [27, 15], [30, 18], [35, 18]]); path(m, '_', 1, [[35, 17], [35, 18]]);
        path(m, '_', 1, [[15, 21], [11, 23], [6, 23]]); path(m, '_', 2, [[15, 20], [20, 22], [23, 23]]); path(m, '_', 2, [[27, 22], [31, 19]]);
        m.rect(24, 22, 3, 2, '=');
        const plum = [[10, 12], [9, 17], [17, 24], [29, 13], [23, 16], [31, 22], [21, 26], [12, 7]]; for (const [x, y] of plum) m.put(x, y, '"');
        m.put(31, 16, '"').rect(24, 8, 2, 1, '"').rect(11, 21, 2, 1, '"').put(29, 8, '"').put(14, 9, 'L').put(25, 13, '.').put(28, 11, 'L').put(17, 20, 'L').put(33, 20, 'L');
        keep(m, [[10, 8, 20, 14], [3, 22, 13, 4], [28, 11, 11, 10], [14, 20, 17, 5], [26, 1, 8, 10]]);
        return grow(m, [['E', 34, 3207], ['b', 6, 3308], ['o', 7, 3409]]);
      },
      decor: [...[[10, 12], [9, 17], [17, 24], [29, 13], [23, 16], [31, 22], [21, 26], [12, 7]].map(([x, y]) => ['plumTree', x, y]), ['tubs', 24, 8], ['snowLogs', 11, 21], ['wellSnow', 29, 8], ['furMat', 8, 24]],
      ents: [
        ...[[15, 13], [21, 12], [18, 17]].flatMap(([x, y]) => [{ type: 'prop', k: 'poolDry', x, y, when: not(done('lampSpring')) }, { type: 'prop', k: 'poolHot', x, y, when: done('lampSpring') }]),
        ...[[16, 13, 1], [18, 15, 1], [22, 12, 1], [24, 14, 0.8], [19, 17, 1], [21, 19, 0.8], [21, 5, 0.6], [25, 21, 0.6]].map(([x, y, big]) => ({ type: 'steam', x, y, big, when: done('lampSpring') })),
        { type: 'prop', k: 'snowGuy0', x: 31, y: 16, when: not(done('snowman')) }, { type: 'prop', k: 'snowGuy1', x: 31, y: 16, when: done('snowman') },
        { type: 'npc', id: 'bathaunt', spr: 'bathaunt', x: 20.6, y: 9.2, still: true, when: not(done('lampSpring')) },
        { type: 'npc', id: 'snowkid', spr: 'snowkid', x: 32, y: 17 }, { type: 'npc', id: 'hunter', spr: 'hunter', x: 9, y: 24 },

        ...[['footone', 16.4, 12.65], ['foottwo', 18, 12.6]].flatMap(([id, x, y]) => [{ type: 'npc', id, spr: id, x, y: 12.3, when: not(done('lampSpring')) }, { type: 'npc', id, spr: id + 'hot', x, y, when: done('lampSpring') }]),
        { type: 'npc', id: 'shoveler', spr: 'shoveler', x: 13, y: 10 }, { type: 'npc', id: 'snowball', spr: 'snowball', x: 30, y: 19 }, { type: 'npc', id: 'yamman', spr: 'yamman', x: 26, y: 17 }, { type: 'stall', k: 'yam', x: 24.7, y: 17, solid: true },
        { type: 'pet', k: 'bunny', x: 11, y: 9, r: 1.2 }, { type: 'pet', k: 'bunny', x: 7, y: 14, r: 2 },
        { type: 'wolfcub', x: 5, y: 24, when: done('wolf') },
        { type: 'npc', id: 'courier', spr: 'courier', x: 29, y: 5, still: true, when: f => G.folk.courierAt(f) === 'hotspring' },
        { type: 'station', x: 31, y: 5 },
        { type: 'sign', x: 28, y: 3, text: ['[Warmspring Village]', 'North: Frost Ridge'] }
      ],
      exits: [
        { x: 30, y: 0, w: 2, h: 1, to: 'frost', tx: 19, ty: 28, dir: 1 },
        { x: 19, y: 8, w: 1, h: 1, to: 'hs_bath', tx: 10, ty: 9, dir: 1 }, { x: 6, y: 22, w: 1, h: 1, to: 'hs_hunter', tx: 10, ty: 9, dir: 1 }, { x: 35, y: 16, w: 1, h: 1, to: 'hs_home', tx: 10, ty: 9, dir: 1 }
      ]
    },
    hs_bath: room('Bathhouse', 'hotspring', 19, 9, m => m.rect(7, 4, 6, 1, ')').rect(2, 7, 3, 1, '+').rect(15, 7, 3, 1, '+').rect(1, 4, 2, 1, '+').rect(17, 4, 2, 1, '+').put(1, 9, '+').put(18, 9, '+'),
      [['bathWall', 1, 1], ['bathCounter', 7, 4], ['bathtub', 2, 7], ['bathtub', 15, 7], ['tubs', 1, 4], ['tubs', 17, 4], ['plant', 1, 9], ['plant', 18, 9]],
      [{ type: 'npc', id: 'bathaunt', spr: 'bathaunt', x: 9, y: 3, when: done('lampSpring') }, ...[[3, 7], [16, 7]].map(([x, y]) => ({ type: 'steam', x, y, big: 0.7, when: done('lampSpring') }))]),
    hs_hunter: room('Hunter\'s House', 'hotspring', 6, 23, m => m.rect(1, 4, 3, 1, '+').rect(15, 4, 4, 1, '+').rect(13, 7, 3, 1, '+').put(1, 9, '+'),
      [['furWall', 1, 1], ['bed', 1, 4], ['snowLogs', 15, 4], ['snowLogs', 17, 4], ['diningTable', 13, 7], ['furMat', 7, 6], ['plant', 1, 9]],
      [{ type: 'pot', x: 18, y: 9 }, { type: 'sign', x: 6, y: 3, text: f => ['(A bow hangs on the wall. Its string went slack long ago.)', f.s_wolf === 2 ? 'Beside it, in charcoal: "The little one stayed. No need to shut the door."' : 'Beside it, in charcoal: "The wolves don\'t come down the mountain anymore. What are they afraid of?"'] }]),
    hs_home: room('Xueniu\'s House', 'hotspring', 35, 17, m => m.rect(1, 4, 6, 1, '+').rect(15, 4, 4, 1, '+').rect(8, 7, 3, 1, '+').put(18, 9, '+'),
      [['snowWall', 1, 1], ['bed', 1, 4], ['bed', 4, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 8, 7], ['plant', 18, 9]],
      [{ type: 'pot', x: 1, y: 9 }, { type: 'pot', x: 17, y: 9 }, { type: 'npc', id: 'snowdad', spr: 'snowdad', x: 12, y: 5 }]),


    poplar: {
      name: 'Poplar Station', theme: 'desert', town: true, roof: 'mud', fishSpot: 'oasis',
      build() {
        const m = M(46, 26, '.').frame('#'), trees = [[4, 15], [9, 16], [18, 15], [22, 11], [22, 20], [43, 14], [11, 22], [26, 22], [18, 4]];
        blob(m, '~', 13, 8.6, 9.6, 6.2, 1); blob(m, '.', 13, 5, 6.6, 5, 0);
        house(m, 10, 3, 5, 2, 3); m.rect(13, 8, 2, 8, '='); for (let y = 8; y < 16; y++) for (const x of [13, 14]) if (y < 10 || y > 14) m.put(x, y, '_');
        house(m, 24, 6, 7, 2, 3); house(m, 32, 4, 10, 3, 4); house(m, 39, 18, 5, 2);
        path(m, '_', 2, [[0, 17], [8, 17], [17, 17], [22, 14], [26, 11], [43, 11]]); path(m, '_', 1, [[27, 10], [27, 11]]); path(m, '_', 1, [[36, 9], [36, 11]]); path(m, '_', 2, [[13, 15], [13, 17]]);
        path(m, '_', 2, [[35, 12], [34, 16]]);
        for (const [x, y] of trees) m.put(x, y, '"');
        m.rect(28, 14, 3, 1, '"').rect(37, 14, 2, 1, '"').rect(40, 14, 2, 1, '"').rect(42, 8, 2, 1, '"').rect(36, 21, 2, 1, '"').put(31, 10, 'L').put(25, 14, 'L').put(12, 16, 'L').rect(28, 17, 6, 1, 'f').rect(36, 17, 3, 1, 'f');
        keep(m, [[1, 15, 24, 5], [21, 9, 24, 8], [27, 16, 18, 8], [8, 3, 12, 6], [1, 13, 4, 4]]);
        return grow(m, [['C', 7, 4207], ['o', 7, 4308], ['K', 3, 4409]]);
      },
      decor: [...[[4, 15], [9, 16], [18, 15], [22, 11], [22, 20], [43, 14], [11, 22], [26, 22], [18, 4]].map(([x, y], i) => ['poplar' + (1 + i % 2), x, y]), ['rugs', 37, 14], ['rugs', 40, 14], ['waterJars', 42, 8], ['camelLie', 36, 21]],
      ents: [
        { type: 'prop', k: 'stall1', x: 28, y: 14, when: not(done('bowls')) }, { type: 'prop', k: 'stall0', x: 28, y: 14, when: done('bowls') },
        { type: 'npc', id: 'bowlman', spr: 'bowlman', x: 31, y: 14 }, ...[[33, 19], [30.6, 19.4]].map(([x, y], i) => ({ type: 'npc', id: 'camelman', spr: 'camelman', x, y, still: true, when: f => i === (f.s_lampPoplar === 2 ? 1 : 0) })),

        { type: 'stall', k: 'nang', x: 39, y: 9.6, solid: true }, { type: 'npc', id: 'breadaunt', spr: 'breadaunt', x: 40.4, y: 9.7 }, { type: 'stall', k: 'gems', x: 39.9, y: 15.7, solid: true }, { type: 'npc', id: 'gemman', spr: 'gemman', x: 38.7, y: 15.6 },
        { type: 'npc', id: 'oldchess', spr: 'oldchess', x: 15, y: 20.6, home: 3, face: 3, want: 3 }, { type: 'stall', k: 'chess', x: 16.1, y: 20.6, solid: true }, { type: 'npc', id: 'porter', spr: 'porter', x: 17.2, y: 20.6, home: 2, face: 2, want: 2 },
        { type: 'npc', id: 'fiddler', spr: 'fiddler', x: 25.2, y: 10.1 }, { type: 'npc', id: 'jargirl', spr: 'jargirl', x: 17, y: 17 }, { type: 'npc', id: 'courier', spr: 'courier', x: 9, y: 18, still: true, when: f => G.folk.courierAt(f) === 'poplar' },
        { type: 'pet', k: 'donkey', x: 37, y: 19, r: 0.9 },
        ...[[29, 19], [31, 22], [34, 22]].map(([x, y], i) => ({ type: 'camel', id: 'home' + i, x, y, when: flag('g_camel' + i) })),
        { type: 'qpick', k: 'qdate', id: 'g_date', x: 19, y: 16, q: 'herbs', when: on('herbs') },
        { type: 'station', x: 20, y: 14 },
        { type: 'sign', x: 5, y: 16, text: ['[Poplar Station]', 'West: Mirage Desert'] }
      ],
      exits: [
        { x: 0, y: 17, w: 1, h: 2, to: 'desert', tx: 38, ty: 25, dir: 2 },
        { x: 36, y: 8, w: 1, h: 1, to: 'pp_inn', tx: 10, ty: 9, dir: 1 }, { x: 27, y: 9, w: 1, h: 1, to: 'pp_tea', tx: 10, ty: 9, dir: 1 }, { x: 13, y: 6, w: 1, h: 1, to: 'pp_home', tx: 10, ty: 9, dir: 1 }
      ]
    },
    pp_inn: room('Caravan Inn', 'poplar', 36, 9, m => m.rect(1, 4, 6, 1, '+').rect(13, 4, 6, 1, '+').rect(3, 7, 3, 1, '+').rect(14, 7, 3, 1, '+').put(18, 9, '+'),
      [['camelWall', 1, 1], ['bed', 1, 4], ['bed', 4, 4], ['bed', 13, 4], ['bed', 16, 4], ['diningTable', 3, 7], ['diningTable', 14, 7], ['plant', 18, 9]],
      [{ type: 'npc', id: 'innhost', spr: 'innhost', x: 9.5, y: 5.4 }, { type: 'npc', id: 'inngirl', spr: 'caravan2', x: 6.4, y: 8, when: done('lampPoplar') }, { type: 'npc', id: 'innelder', spr: 'caravan3', x: 13, y: 8, when: done('lampPoplar') },
       { type: 'pot', x: 1, y: 9 }, { type: 'sign', x: 9, y: 3, text: f => ['(A route map covered in lines is pinned to the wall.)', '"Poplar Station to Yunlai Town, three days."'].concat(f.s_lampPoplar === 2 ? ['"Yunlai Town to Reedbay Village, half a day."', 'Next to the red crosses, someone has drawn new lines.'] : ['"Yunlai Town to Reedbay Village, half a day." Every line has been crossed out in red.']) }]),
    pp_tea: room('Teahouse', 'poplar', 27, 10, m => m.rect(8, 4, 4, 1, ')').rect(1, 4, 4, 1, '+').rect(16, 4, 3, 1, '+').rect(2, 7, 3, 1, '+').rect(15, 7, 3, 1, '+').put(1, 9, '+').put(18, 9, '+'),
      [['teaWall', 1, 1], ['teaCounter', 8, 4], ['storyMat', 8, 6], ['jarShelf', 1, 4], ['jarShelf', 3, 4], ['wineJars', 16, 4], ['diningTable', 2, 7], ['diningTable', 15, 7], ['plant', 1, 9], ['plant', 18, 9]],
      [{ type: 'npc', id: 'teller', spr: 'teller', x: 9, y: 3 },
        { type: 'npc', id: 'teaman', spr: 'caravan1', x: 6, y: 7.2, when: done('lampPoplar') }, { type: 'npc', id: 'teaelder', spr: 'caravan3', x: 13, y: 7.2, when: f => f.s_lampPoplar === 2 && f.mb15 }, { type: 'npc', id: 'teagirl', spr: 'caravan2', x: 12.6, y: 9, when: f => f.s_lampPoplar === 2 && f.mb30 }]),
    pp_home: room('House', 'poplar', 13, 7, m => m.rect(1, 4, 3, 1, '+').rect(5, 4, 2, 1, '+').rect(15, 4, 4, 1, '+').rect(8, 7, 3, 1, '+').put(18, 9, '+'),
      [['mudWall', 1, 1], ['bed', 1, 4], ['waterJars', 5, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 8, 7], ['plant', 18, 9]],
      [{ type: 'pot', x: 1, y: 9 }, { type: 'pot', x: 17, y: 9 }]),


    bellwork: {
      name: 'Bronzebell Town', theme: 'mech', town: true, roof: 'bell', fishSpot: 'canal',
      build() {
        const m = M(42, 32, '.').frame('#');
        m.rect(18, 1, 3, 21, '~').rect(1, 19, 19, 3, '~');
        house(m, 4, 5, 9, 2, 3); house(m, 3, 13, 6, 2); house(m, 22, 4, 7, 3, 3); house(m, 35, 8, 6, 2); house(m, 6, 24, 5, 2, 3); house(m, 31, 25, 7, 2);
        m.rect(24, 16, 12, 7, 'P');
        path(m, '_', 2, [[31, 0], [31, 11], [5, 11]]); m.rect(18, 11, 3, 2, '=').rect(13, 19, 2, 3, '=');
        path(m, '_', 2, [[31, 13], [31, 15]]); path(m, '_', 1, [[7, 9], [7, 10]]); path(m, '_', 1, [[25, 9], [25, 10]]); path(m, '_', 2, [[13, 13], [13, 18]]);
        path(m, '_', 2, [[13, 22], [13, 28], [24, 28], [28, 23]]); path(m, '_', 1, [[9, 28], [12, 28]]);
        m.rect(29, 18, 2, 1, '"').rect(10, 14, 2, 1, '"').rect(15, 8, 2, 1, '"').rect(37, 15, 2, 1, '"').put(33, 9, '"').put(29, 27, '"').rect(17, 25, 2, 1, '"').put(24, 15, 'L').put(35, 15, 'L').put(24, 23, 'L').put(35, 23, 'L').put(16, 10, 'L').put(22, 13, 'L').put(16, 23, 'L');
        keep(m, [[3, 9, 15, 4], [9, 12, 9, 7], [21, 9, 13, 6], [22, 14, 19, 11], [5, 22, 25, 8], [29, 1, 6, 12]]);
        return grow(m, [['$', 8, 5207], ['|', 5, 5308], ['x', 4, 5409]]);
      },
      decor: [['oreCart', 10, 14], ['bigBell', 37, 15], ['gearPile', 33, 9], ['gearPile', 29, 27], ['oreCart', 15, 8]],
      ents: [
        { type: 'prop', k: 'lampBroken', x: 29, y: 18, when: not(done('lampBell')) }, { type: 'runlamp', x: 29, y: 18, when: done('lampBell') },
        { type: 'prop', k: 'basin0', x: 17, y: 25, when: not(done('gearpet')) }, { type: 'prop', k: 'basin1', x: 17, y: 25, when: done('gearpet') },
        { type: 'npc', id: 'cogboy', spr: 'cogboy', x: 16, y: 26 },

        { type: 'npc', id: 'coalboy', spr: 'coalboy', x: 5, y: 11 }, { type: 'npc', id: 'belltuner', spr: 'belltuner', x: 39.5, y: 15.3 }, { type: 'npc', id: 'nailkid', spr: 'nailkid', x: 27, y: 20 }, { type: 'npc', id: 'rivetkid', spr: 'rivetkid', x: 32, y: 18 }, { type: 'npc', id: 'washgear', spr: 'washgear', x: 9.5, y: 17.6 }, { type: 'npc', id: 'wheelbot', spr: 'wheelbot', x: 11, y: 28 },
        { type: 'npc', id: 'courier', spr: 'courier', x: 22, y: 11, still: true, when: f => G.folk.courierAt(f) === 'bellwork' }, { type: 'pet', k: 'napcat', x: 35.4, y: 29 },
        { type: 'wind', x: 26, y: 14, r: 2 }, { type: 'wind', x: 33, y: 21, r: 2 }, { type: 'wind', x: 20, y: 27, r: 1.5 },
        { type: 'station', x: 33, y: 13 },
        { type: 'sign', x: 30, y: 3, text: ['[Bronzebell Town]', 'North: Clockwork City'] }
      ],
      exits: [
        { x: 31, y: 0, w: 2, h: 1, to: 'gearcity', tx: 28, ty: 28, dir: 1 },
        { x: 7, y: 8, w: 1, h: 1, to: 'bw_forge', tx: 10, ty: 9, dir: 1 }, { x: 25, y: 8, w: 1, h: 1, to: 'bw_shop', tx: 10, ty: 9, dir: 1 }, { x: 9, y: 27, w: 1, h: 1, to: 'bw_home', tx: 10, ty: 9, dir: 1 }
      ]
    },
    bw_forge: room('Smithy', 'bellwork', 7, 9, m => m.rect(8, 4, 4, 1, ')').rect(2, 4, 3, 1, '+').put(6, 6, '+').rect(15, 4, 2, 1, '+').put(18, 4, '+').rect(14, 7, 2, 1, '+'),
      [['forgeWall', 1, 1], ['forgeCounter', 8, 4], ['furnace', 2, 4], ['anvil', 6, 6], ['oreCart', 15, 4], ['gearPile', 17.7, 4], ['lumber', 14, 7]],
      [{ type: 'npc', id: 'smith', spr: 'smith', x: 9, y: 3 }, { type: 'pot', x: 18, y: 9 }]),
    bw_shop: room('Gadget Shop', 'bellwork', 25, 9, m => m.rect(7, 4, 6, 1, ')').rect(1, 4, 3, 1, '+').put(16, 4, '+').put(18, 4, '+').put(2, 7, '+').rect(14, 7, 3, 1, '+'),
      [['gearWall', 1, 1], ['gearCounter', 7, 4], ['workbench', 1, 4], ['gearPile', 15.7, 4], ['gearPile', 17.7, 4], ['gearPile', 2, 7], ['workbench', 14, 7]],
      [{ type: 'npc', id: 'gearmaid', spr: 'gearmaid', x: 9, y: 3 }]),
    bw_home: room('Cog\'s House', 'bellwork', 9, 28, m => m.rect(1, 4, 3, 1, '+').rect(15, 4, 4, 1, '+').rect(8, 7, 3, 1, '+').put(5, 4, '+').put(18, 9, '+'),
      [['bellWall', 1, 1], ['bed', 1, 4], ['gearPile', 5, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 8, 7], ['plant', 18, 9]],
      [{ type: 'pot', x: 1, y: 9 }, { type: 'sign', x: 12, y: 3, text: ['(An old blueprint of a towering wooden figure.)', '"The General at the gate, version seven. A bigger gear in the chest, for a steadier run."', '"With him around, everyone can sleep soundly at night."'] }]),







    palace: {



      name: 'Sunken Palace', indoor: true, dungeon: true, tier: 0, bossHp: 28, theme: 'water', flow: [1, 0], ver: 2, spring: [1, 2, 14, 9],
      wheelOn: 'The water wheel changed direction, and the whole current reversed! The south stream now flows down.', wheelOff: 'The water wheel turned back, and the current went back with it.',
      build() {
        const m = Dungeon(3, 3);

        const ROOMS = {
          '1,2': [
            '~~~~~~L....L~~~~~~',
            '~~~~~~......~~~~~~',
            '~...~~......~~...~',
            'rrrrrrrr==rrrrrrrr',
            'rrrrrrrr==rrrrrrrr',
            'rrrrrrrr==rrrrrrrr',
            '~~...~......~...~~',
            '~~...~......~...~~',
            '~~...~...u..~...~~'],
          '0,2': [
            '~rrrrrrrrr~~~~~~~~',
            '~rrrrrrrrr~~~~~~~~',
            '~rr~~~~~~~~~~~~~~~',
            '~rr~~~~......~~~~~',
            '~rrrrrrrrrrrrrrrrr',
            '~rrrrrrrrrrrrrrrrr',
            '~~~~~~~~~~~~~rr~~~',
            '~~~~~~~~~~~~~rr~~~',
            '~~~~~~~~~~~~.rr.~~'],
          '0,1': [
            '~rrrrrrrrrrrrrrrr~',
            '~rrrrwwrrrrwwrrrr~',
            '~rrrrwwrrrrwwrrrr~',
            '~rrrrwwrrrrwwrrrr~',
            '~rrrrwwr..rwwrrrr~',
            '~rrrrwwr..rwwrrrr~',
            '~rrrrwwrrrrwwrrrr~',
            '~rrrrwwrrrrwwrrrr~',
            '~rrrrrrrrrrrrrrrr~'],
          '0,0': [
            '~~~~~~~~~~~~~~~~~~',
            '~~~wwwwwwwwwwww~~~',
            '~~~w.....j....w~~~',
            '~~~w..........w~~~',
            '~~~w..........rrrr',
            '~~~w..........rrrr',
            '~~~wwwww..wwwww~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~'],
          '1,0': [
            '~~~~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~',
            'rrrrrrrrrrrrrrrrrr',
            'rrrrrrrrrrrrrrrrrr',
            '~~~~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~'],
          '2,0': [
            '~~..............~~',
            '~~..w........w..~~',
            '~~..............~~',
            '~~~~~~~~..~~~~~~~~',
            'rrrrrrrrrr~~~~~~~~',
            'rrrrrrrrrr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~'],
          '2,1': [
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~......~~~~~~',
            '~~~~~~......~~~4~~',
            '~~~~~~......~~~4~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~'],
          '2,2': [
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~......rr....~4~~',
            '~~......rr....~4~~',
            'rrrrrrrrrr......~~',
            'rrrrrrrrrr......~~',
            '~~..............~~',
            '~~..............~~',
            '~~~~~~~~~~~~~~~~~~']
        };
        for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, c); })); }

        m.room(1, 1); m.box(1, 1, 5, 4, 10, 5, '~').at(1, 1, 9, 11, 'h').at(1, 1, 10, 11, 'h');

        m.door(1, 2, 'left').door(0, 2, 'up', 'n').door(0, 1, 'up').door(0, 0, 'right').door(1, 0, 'right').door(2, 0, 'down').door(2, 1, 'down').door(1, 2, 'right', 'n').door(1, 2, 'up', 'N');
        for (const x of [9, 10]) for (const y of [11, 12, 13]) { m.put(x, y, 'r'); m.put(40 + x, 12 + y, 'r'); }
        return m;
      },

      currents: [
        [9, 9, 2, 7, 0, -1, 110],
        [49, 20, 2, 10, 0, -1, 110],
        [15, 6, 4, 2, 1, 0],
        [21, 6, 18, 2, 1, 0],
        [49, 6, 2, 5, 0, 1], [41, 6, 8, 2, 1, 0],
        [49, 2 + 12, 2, 3, 0, 1],
        [49, 30, 2, 2, -1, 0], [41, 30, 8, 2, -1, 0],
        [21, 29, 18, 3, -1, 0],
        [9, 26, 2, 2, 0, -1], [2, 26, 7, 2, 1, 0], [2, 28, 2, 4, 0, -1], [4, 30, 15, 2, -1, 0], [14, 32, 2, 3, 0, -1, 55],
        [2, 14, 7, 1, 1, 0], [11, 14, 7, 1, -1, 0], [2, 15, 4, 7, 0, -1], [8, 15, 4, 7, 0, -1], [14, 15, 4, 7, 0, -1], [9, 22, 2, 1, 0, -1], [2, 22, 7, 1, -1, 0], [11, 22, 7, 1, 1, 0]
      ],

      mechs: [{ need: [['sw', 10, 4]], bake: true, msg: 'Rumble... The sluice opened, and the water in the east room went down!', set: (() => { const s = []; for (let y = 3; y <= 10; y++) for (let x = 23; x <= 36; x++) if (y !== 6 && y !== 7 && !(y === 10 || ((x === 23 || x === 36) && (y === 3 || y === 9)))) s.push([x, y, 'k']); for (const [x, y] of [[25, 4], [34, 4], [25, 9], [34, 9]]) s.push([x, y, 'w']); return s; })() }],
      ents: [

        R(1, 2, 7, 9, { type: 'sign', text: ['[Sunken Palace]', 'The current in these channels always flows one way. It will push you downstream.'] }),
        R(1, 2, 3, 10, { type: 'pot' }), R(1, 2, 16, 10, { type: 'pot' }), R(1, 2, 2, 4, { type: 'pot' }), R(1, 2, 17, 4, { type: 'pot', grey: true }),

        R(0, 2, 16, 10, { type: 'pot', key: 'pal_k1' }), R(0, 2, 13, 10, { type: 'pot', grey: true }),
        R(0, 2, 9, 5, { type: 'jelly' }), R(0, 2, 12, 5, { type: 'jelly' }), R(0, 2, 6, 9, { type: 'carp' }),

        R(0, 1, 3, 4, { type: 'kappa' }), R(0, 1, 16, 5, { type: 'kappa' }), R(0, 1, 14, 3, { type: 'jelly' }),

        R(0, 0, 5, 4, { type: 'kappa' }), R(0, 0, 13, 4, { type: 'jelly' }),

        R(1, 0, 13, 6, { type: 'kappa' }), R(1, 0, 9, 3, { type: 'jelly' }), R(1, 0, 13, 9, { type: 'jelly' }),
        R(1, 0, 10, 4, { type: 'chest', id: 'c_pal_bk', item: 'bigkey', mech: 0 }),

        R(2, 0, 14, 2, { type: 'kappa' }), R(2, 0, 15, 4, { type: 'crab' }), R(2, 0, 7, 4, { type: 'jelly' }), R(2, 0, 12, 3, { type: 'jelly' }),
        R(2, 0, 9, 3, { type: 'chest', id: 'c_pal_water', item: 'water', clear: true }),

        R(2, 1, 4, 3, { type: 'jelly' }), R(2, 1, 2, 9, { type: 'carp' }),

        R(2, 2, 5, 9, { type: 'crab' }), R(2, 2, 15, 9, { type: 'crab' }), R(2, 2, 3, 8, { type: 'kappa' }),
        R(2, 2, 6, 4, { type: 'chest', id: 'c_pal_k1', item: 'key', clear: true }),

        R(1, 1, 10, 6, { type: 'boss', kind: 'catfish', name: 'Catfish King', pool: [5, 4, 10, 5] }),
        R(1, 1, 10, 2, { type: 'chest', id: 'c_pal_pole', item: 'pole', clear: true })
      ],
      exits: [{ x: 30, y: 34, w: 1, h: 1, to: 'river', tx: 32, ty: 15, dir: 0 }]
    },




    valley: {
      name: 'Blazing Valley', theme: 'ash', lava: true,
      build() {
        const m = M(40, 30, '.').frame('#');
        m.rect(26, 21, 14, 2, '_').rect(1, 21, 22, 2, '_').rect(5, 5, 2, 16, '_');
        m.rect(23, 1, 3, 28, 'l');
        m.rect(3, 2, 5, 2, 'o').put(3, 4, 'o').put(4, 4, 'o').put(6, 4, 'o').put(7, 4, 'o').put(5, 4, 'S');
        m.rect(10, 8, 5, 3, 'l').rect(16, 13, 4, 3, 'l').rect(30, 6, 5, 3, 'l').rect(32, 26, 4, 2, 'l');
        m.rect(9, 23, 9, 6, 'l');
        m.put(22, 20, 'j');
        m.scatter('o', 16, 1301).scatter('K', 22, 1302);
        m.rect(12, 25, 3, 3, '.');

        m.rect(1, 9, 3, 8, 'l').rect(4, 12, 3, 2, '_').rect(0, 12, 2, 2, '_');
        m.rect(36, 13, 3, 3, '.');
        m.rect(34, 23, 3, 3, '.').rect(19, 24, 3, 3, '.');
        m.rect(34, 1, 3, 2, '.');
        return m;
      },
      heights: { abyss: [[0, 1, 1, 29], [39, 1, 1, 29], [0, 29, 40, 1]], cliff: [[3, 2, 5, 3]], sink: 'l', falls: [[23, 29, 3]], steps: [[5, 6, 2, 3, 17], [5, 18, 2, 3, 17]] },
      switches: [{ x: 22, y: 20, set: [[23, 21, '='], [24, 21, '='], [25, 21, '='], [23, 22, '='], [24, 22, '='], [25, 22, '=']], msg: 'A bridge rose over the lava river!' }],
      ents: [
        { type: 'sign', x: 34, y: 19, text: ['[Blazing Valley]', 'Lava burns at a touch. Be very careful.'] },

        { type: 'salamander', x: 31, y: 13 }, { type: 'popmouse', x: 35, y: 24 }, { type: 'magma', x: 29, y: 25 }, { type: 'turret', x: 36, y: 10 },

        { type: 'wisp', x: 9, y: 14 }, { type: 'wisp', x: 18, y: 6 }, { type: 'magma', x: 13, y: 18 }, { type: 'magma', x: 8, y: 16 },
        { type: 'sign', x: 6, y: 11, text: ['[West: Frost Ridge]'] },
        { type: 'salamander', x: 19, y: 18 }, { type: 'salamander', x: 9, y: 4 }, { type: 'firebat', x: 15, y: 4 }, { type: 'popmouse', x: 20, y: 25 },
        gather('ore', 'g_fire', 37, 14, 'forge', on('forge')),
        { type: 'chest', id: 'c_valley_heart', item: 'peachbit', x: 13, y: 26 },
        { type: 'chest', id: 'c_valley_gold', item: 'money', amount: 80, x: 37, y: 3 },
      ],
      exits: [
        { x: 39, y: 21, w: 1, h: 2, to: 'river', tx: 1, ty: 21, dir: 3 },
        { x: 0, y: 12, w: 1, h: 2, to: 'frost', tx: 38, ty: 12, dir: 2 },
        { x: 5, y: 4, w: 1, h: 1, to: 'lavacave', tx: 3, ty: 44, dir: 1, tile: 'S' },
        { x: 35, y: 1, w: 1, h: 1, to: 'desert', tx: 13, ty: 27, dir: 1, slope: -1, when: 'dvRope' }
      ]
    },







    lavacave: {
      name: 'Lava Cavern', indoor: true, dungeon: true, tier: 1, bossHp: 40, theme: 'lava', lava: true, cool: true, ver: 2, spring: [1, 1, 16, 9],

      tide: { '1,3': [5.2, 2, 'x', 1], '1,1': [4, 1.6, 'y', 0.8] },
      build() {
        const m = Dungeon(4, 4);

        const ROOMS = {
          '0,3': [
            '....ll............',
            '....ll.......ll...',
            '..............l...',
            '.ll...............',
            '.ll...............',
            '..................',
            '......ll..........',
            '......ll.....ll...',
            '..u...........l...'],
          '1,3': [
            'llllllll..llllllll',
            'llll5555..5555llll',
            'll55555555555555ll',
            '..555..5555..555..',
            '..555..5555..555..',
            '..555..5555..555..',
            'll55555555555555ll',
            'llll5555555555llll',
            'llllllllllllllllll'],
          '2,3': [
            '.ll.............ll',
            '.ll..ww....ww...ll',
            '..................',
            'lll....llll....lll',
            '.......llll.......',
            '.......llll.......',
            'lll....llll....lll',
            '..................',
            '.ll..ww....ww..ll.'],
          '3,3': [
            '.....lllllllllllll',
            '.....lllllllllllll',
            '.....lllllllllllll',
            '.....lll...lllllll',
            '.....lll...lllllll',
            '.....lll...lllllll',
            '.....lllllllllllll',
            '.....lllllllllllll',
            '.....lllllllllllll'],
          '0,2': [
            '.lll..........lll.',
            '.lUl..........lUl.',
            '.lll..........lll.',
            '......w....w......',
            '..................',
            '......w....w......',
            '..................',
            '..U............U..',
            '..................'],
          '1,2': [
            '.ll............ll.',
            '.ll..w......w..ll.',
            '..................',
            '....ll......ll....',
            '....ll......ll....',
            '..................',
            '.....w......w.....',
            '.ll............ll.',
            '.ll............ll.'],
          '2,2': [
            'www.....llll......',
            'ww......llll....ww',
            '..........ll.....w',
            '...ww...........ww',
            '...ww.....ww......',
            '..........ww......',
            'll..............ll',
            'lll..ll.......llll',
            'lll..ll.......llll'],
          '0,1': [
            '..................',
            '..llllll..llllll..',
            '..................',
            'lll....llll....lll',
            '..................',
            '..llllll..llllll..',
            '..................',
            'lll....llll....lll',
            '..................'],
          '1,1': [
            'llllllll..llllllll',
            'll55555555555555ll',
            'll5555llllll5555ll',
            'll5..5llllll5..5ll',
            'll5..5llllll5..5ll',
            'll5555llllll5555ll',
            'll55555555555555ll',
            '..................',
            '..................']
        };
        for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, c); })); }

        m.room(1, 0);
        for (const [x, y] of [[4, 4], [15, 4], [4, 8], [15, 8]]) m.at(1, 0, x, y, 'w');
        for (const [x, y] of [[1, 2], [17, 2]]) m.box(1, 0, x, y, 2, 1, 'l');

        m.door(0, 3, 'right').door(1, 3, 'right').door(2, 3, 'right').door(1, 3, 'up', 'n').door(1, 2, 'right', 'z').crack(2, 2, 'down');
        m.door(0, 3, 'up', 'z').door(0, 2, 'up', 'Z').door(1, 2, 'up', 'n').door(1, 1, 'up', 'N');
        m.at(1, 0, 9, 11, 'h').at(1, 0, 10, 11, 'h');
        return m;
      },

      lamps: [{ need: [[3, 27], [16, 27], [3, 33], [16, 33]], set: [[9, 25, 'k'], [10, 25, 'k']], msg: 'All four candle stands are lit. The north stone door opened!' }],
      ents: [

        R(0, 3, 6, 8, { type: 'sign', text: ['[Lava Cavern]', 'Lava burns. When the ground glows red and bubbles, the lava is about to rise.'] }),
        R(0, 3, 17, 10, { type: 'pot' }), R(0, 3, 1, 2, { type: 'pot' }), R(0, 3, 16, 2, { type: 'firebat' }),

        R(1, 3, 13, 3, { type: 'firebat' }),

        R(2, 3, 12, 2, { type: 'firebat' }), R(2, 3, 15, 4, { type: 'popmouse' }), R(2, 3, 14, 9, { type: 'popmouse' }), R(2, 3, 13, 6, { type: 'salamander' }),
        R(2, 3, 10, 9, { type: 'chest', id: 'c_lav_k1', item: 'key', clear: true }),

        R(3, 3, 9, 7, { type: 'pot', give: 'orb' }), R(3, 3, 11, 7, { type: 'pot', give: 'orb' }), R(3, 3, 2, 10, { type: 'pot' }),
        R(3, 3, 14, 4, { type: 'firebat' }),

        R(0, 2, 4, 5, { type: 'wisp' }), R(0, 2, 13, 4, { type: 'salamander' }), R(0, 2, 15, 8, { type: 'magma' }),

        R(1, 2, 9, 3, { type: 'salamander' }), R(1, 2, 3, 6, { type: 'firebat' }), R(1, 2, 16, 6, { type: 'popmouse' }), R(1, 2, 15, 3, { type: 'magma' }),
        R(1, 2, 10, 6, { type: 'chest', id: 'c_lav_fire', item: 'fire', clear: true }),

        R(2, 2, 17, 6, { type: 'pot', key: 'lav_k2' }), R(2, 2, 13, 10, { type: 'pot', grey: true }), R(2, 2, 14, 4, { type: 'pot' }),
        R(2, 2, 9, 8, { type: 'magma' }), R(2, 2, 15, 8, { type: 'wisp' }), R(2, 2, 7, 3, { type: 'salamander' }),

        R(0, 1, 3, 4, { type: 'wisp' }), R(0, 1, 16, 4, { type: 'wisp' }), R(0, 1, 12, 6, { type: 'magma' }), R(0, 1, 2, 4, { type: 'salamander' }),
        R(0, 1, 10, 6, { type: 'chest', id: 'c_lav_bk', item: 'bigkey', clear: true }),

        R(1, 1, 9, 2, { type: 'firebat' }),

        R(1, 0, 10, 5, { type: 'boss', kind: 'crow', name: 'Fire Crow King' }),
        R(1, 0, 10, 3, { type: 'chest', id: 'c_lav_cloud', item: 'cloud', clear: true }),
        R(1, 0, 2, 9, { type: 'pot' }), R(1, 0, 17, 9, { type: 'pot' }), R(1, 0, 6, 2, { type: 'pot' }), R(1, 0, 13, 2, { type: 'pot' })
      ],
      exits: [{ x: 3, y: 46, w: 1, h: 1, to: 'valley', tx: 5, ty: 5, dir: 0 }]
    },




    frost: {
      name: 'Frost Ridge', theme: 'snow', fishSpot: 'frost',
      build() {
        const m = M(40, 30, '.').frame('#');
        m.rect(26, 12, 14, 2, '_');
        m.rect(12, 9, 14, 10, 'i');
        for (const [x, y] of [[15, 12], [22, 11], [19, 15], [24, 17], [14, 17]]) m.put(x, y, 'o');
        m.rect(1, 6, 38, 2, '#').rect(18, 6, 2, 2, 'I');
        m.rect(18, 3, 2, 3, '_').rect(18, 8, 2, 1, '_');
        m.rect(17, 1, 5, 1, 'o').put(17, 2, 'o').put(18, 2, 'o').put(20, 2, 'o').put(21, 2, 'o').put(19, 2, 'S');
        m.rect(2, 19, 10, 8, '~');
        m.rect(30, 20, 7, 6, 'o').put(33, 25, 'Q');
        m.scatter('E', 30, 1401).scatter('o', 8, 1402);
        m.rect(7, 12, 5, 4, '.').rect(26, 14, 5, 3, '.');
        m.put(35, 6, '_').put(35, 7, '_');
        m.rect(5, 21, 3, 3, '.').rect(4, 17, 5, 2, '_').rect(31, 21, 5, 4, '.').rect(30, 26, 7, 2, '.').rect(18, 19, 4, 1, '.').rect(19, 20, 2, 10, '_').rect(21, 25, 1, 2, '.');
        return m;
      },
      heights: { abyss: [[0, 1, 1, 29], [39, 1, 1, 29], [0, 29, 19, 1], [21, 29, 19, 1]], tiers: [[1, 6, 17, 2, 1], [20, 6, 15, 2, 1], [36, 6, 3, 2, 1]], cliff: [[17, 1, 5, 2]], steps: [[18, 4, 2, 3, 17], [35, 6, 1, 3, 28]], pines: [[17.7, 1.2], [21.4, 1.1]] },
      ents: [
        { type: 'sign', x: 35, y: 11, text: ['[Frost Ridge]', 'The lake is frozen. Step on it and you\'ll keep sliding.'] },
        { type: 'bargate', x: 35, y: 7, from: 'n', msg: 'You unbolted the gate from the cliff side! Now you can climb straight up from the east entrance.' },
        { type: 'snowbadger', x: 9, y: 13 }, { type: 'snowman', x: 32, y: 17 }, { type: 'snowman', x: 25, y: 21 },
        { type: 'icebat', x: 30, y: 4 }, { type: 'icebat', x: 8, y: 3 }, { type: 'snowbadger', x: 27, y: 15 },
        { type: 'snowwolf', x: 14, y: 22 }, { type: 'snowwolf', x: 34, y: 9 }, { type: 'snowwolf', x: 26, y: 26 },
        { type: 'icecrystal', x: 5, y: 10 }, { type: 'icecrystal', x: 37, y: 18 }, { type: 'icecrystal', x: 11, y: 4 },
        { type: 'sign', x: 21, y: 26, text: f => ['[South: Warmspring Village]', 'The spring is hot all year round. Tired? Come soak a while.', f.s_lampSpring === 2 ? '(The small print is crossed out. It now says: Bathhouse open! 8 silver a soak!)' : '(Newly written below: Spring frozen. Bathhouse closed.)'] },
        ...[[4, 13], [27, 19], [36, 14]].map(([x, y], i) => ({ type: 'icespring', id: 'g_ice' + i, x, y, when: f => f.s_lampSpring >= 1 })),
        { type: 'qpick', k: 'qlotus', id: 'g_lotus', x: 25, y: 4, q: 'herbs', when: on('herbs') },
        gather('ore', 'g_cold', 6, 4, 'forge', on('forge')),
        { type: 'pup', x: 16, y: 25, when: f => f.s_wolf === 1 && f.boss_icepalace && !f.pup },
        { type: 'chest', id: 'c_frost_gold', item: 'money', amount: 100, x: 6, y: 22 },
        { type: 'chest', id: 'c_frost_heart', item: 'peachbit', x: 33, y: 22 }
      ],
      exits: [
        { x: 39, y: 12, w: 1, h: 2, to: 'valley', tx: 1, ty: 12, dir: 3 },
        { x: 19, y: 29, w: 2, h: 1, to: 'hotspring', tx: 30, ty: 1, dir: 0 },
        { x: 19, y: 2, w: 1, h: 1, to: 'icepalace', tx: 49, ty: 55, dir: 1, tile: 'S' }
      ]
    },








    icepalace: {
      name: 'Crystal Palace', indoor: true, dungeon: true, tier: 1, bossHp: 42, theme: 'ice', ver: 2, spring: [2, 2, 17, 9], freezeFlow: true,
      floors: [{ name: 'Ground Floor', tag: 'Up', x: 0, y: 0, w: 5, h: 5 }, { name: 'Basement', tag: 'Low', x: 5, y: 4, w: 1, h: 1 }],
      stairs: [[49, 29, 110, 58, 2]],
      stands: [[45, 30], [47, 27], [54, 30]],
      currents: [[84, 26, 3, 9, -1, 0, 110]],
      build() {
        const m = Dungeon(6, 5);

        const ROOMS = {
          '2,4': [
            '..................',
            '..ii..........ii..',
            '..ii..........ii..',
            '..................',
            '.....w......w.....',
            '..................',
            '..................',
            '........u.........',
            '..................'],
          '2,3': [
            'wwwwwwww..wwwww...',
            '7777777777777w7777',
            'w7777777777777777w',
            '777777777w7777777w',
            '777777w77w77777777',
            '777777777777777777',
            '777777777777777777',
            '77777777w777777777',
            'ww...............w'],
          '2,2': [
            '..................',
            '......8.....L.....',
            '.......wwww.......',
            '.......wwww.......',
            '....8..wNNw..8....',
            '..................',
            '..ii..........ii..',
            '..ii..........ii..',
            '..................'],
          '1,2': [
            '..................',
            '..w..........w....',
            '......iiiiii......',
            '......iiiiii......',
            '......iiiiii......',
            '......iiiiii......',
            '..w..........w....',
            '..................',
            '..................'],
          '0,2': [
            '..................',
            '...IIIII..........',
            '...II8II..........',
            '...IIIII..........',
            '..................',
            '.........w........',
            '..ii..........ii..',
            '..w..........w....',
            '..................'],
          '2,1': [
            '..................',
            '...w..........w...',
            '.....iiiiiiii.....',
            '.....iiiiiiii.....',
            '.....iiiiiiii.....',
            '.....iiiiiiii.....',
            '...w..........w...',
            '..................',
            '..................'],
          '2,0': [
            'ww8wwwwwwwwwwwwwww',
            'w77777777777777777',
            '7777777777w7777777',
            '777777777777777w77',
            '77w7777ww77w7w7777',
            '777777777777777777',
            '7777777777777w7777',
            '777777777w77777777',
            'www..............w'],
          '3,2': [
            '..~~~~~~~~~~~~....',
            '..~~~~~~~~~~~~....',
            '..~~~~~~~~~~~~....',
            '..~~~~~..~~~~~....',
            '..~~~~~..~~~~~....',
            '..~~~~~..~~~~~....',
            '..~~~~~~~~~~~~....',
            '..~~~~~~~~~~~~....',
            '..~~~~~~~~~~~~....'],
          '4,2': [
            '...rrr............',
            '...rrr.......w....',
            '...rrr............',
            '...rrr.........8..',
            '...rrr............',
            '...rrr............',
            '...rrr.......w....',
            '...rrr............',
            '...rrr............']
        };
        for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, c); })); }

        m.room(5, 4); m.box(5, 4, 5, 4, 10, 5, 'i'); for (const [x, y] of [[4, 4], [15, 4], [4, 8], [15, 8]]) m.at(5, 4, x, y, 'w'); m.at(5, 4, 10, 10, 'u');

        m.door(2, 4, 'up').door(2, 3, 'up').door(2, 2, 'left').door(1, 2, 'left', 'q').door(2, 2, 'up', 'n').door(2, 1, 'up').door(2, 2, 'right').door(3, 2, 'right', 'n');
        return m;
      },
      mechs: [
        { need: [['sw', 6, 28]], set: [[45, 30, '9']], msg: 'The crystal lit up! A crystal stand in the central hall began to glow too.' },
        { need: [['sw', 43, 2]], set: [[47, 27, '9']], msg: 'The crystal lit up! A crystal stand in the central hall began to glow too.' },
        { need: [['sw', 96, 29]], set: [[54, 30, '9']], msg: 'The crystal lit up! A crystal stand in the central hall began to glow too.' },
        { need: [['sw', 6, 28], ['sw', 43, 2], ['sw', 96, 29]], set: [[49, 29, 'S'], [50, 29, 'S']], bake: true, msg: 'All three crystals are lit. The ice in the central hall cracked open, revealing icy stairs down!' }
      ],
      ents: [

        R(2, 4, 5, 8, { type: 'sign', text: ['[Crystal Palace]', 'There is a crystal at the end of each ice wing: west, north and east.', 'Light all three to open the way down.'] }),
        R(2, 4, 2, 10, { type: 'pot' }), R(2, 4, 17, 10, { type: 'pot' }), R(2, 4, 15, 2, { type: 'icecrystal' }),

        R(2, 3, 17, 2, { type: 'chest', id: 'c_ice_k1', item: 'key' }), R(2, 3, 12, 5, { type: 'icebat' }),

        R(2, 2, 2, 3, { type: 'pot' }), R(2, 2, 17, 3, { type: 'pot' }),

        R(1, 2, 3, 4, { type: 'snowman' }), R(1, 2, 4, 9, { type: 'snowwolf' }), R(1, 2, 10, 3, { type: 'snowwolf' }), R(1, 2, 9, 10, { type: 'snowbadger' }),

        R(0, 2, 16, 9, { type: 'icecrystal' }), R(0, 2, 12, 3, { type: 'snowbadger' }),

        R(2, 1, 6, 3, { type: 'snowman' }), R(2, 1, 16, 4, { type: 'snowwolf' }), R(2, 1, 3, 8, { type: 'snowwolf' }), R(2, 1, 16, 8, { type: 'icecrystal' }),
        R(2, 1, 10, 3, { type: 'chest', id: 'c_ice_orb', item: 'ice', clear: true }),

        R(2, 0, 13, 7, { type: 'block' }),

        R(3, 2, 17, 3, { type: 'chest', id: 'c_ice_k2', item: 'key' }), R(3, 2, 8, 6, { type: 'pot' }), R(3, 2, 9, 7, { type: 'pot' }),
        R(3, 2, 6, 3, { type: 'icebat' }), R(3, 2, 12, 9, { type: 'icebat' }),

        R(4, 2, 12, 3, { type: 'snowwolf' }), R(4, 2, 14, 9, { type: 'snowbadger' }), R(4, 2, 16, 7, { type: 'icecrystal' }),
        R(4, 2, 11, 6, { type: 'chest', id: 'c_ice_bk', item: 'bigkey', clear: true }),

        R(5, 4, 10, 5, { type: 'boss', kind: 'wolf', name: 'Frost Wolf' }),
        R(5, 4, 10, 2, { type: 'chest', id: 'c_ice_mirror', item: 'mirror', clear: true }),
        R(5, 4, 2, 9, { type: 'pot' }), R(5, 4, 17, 9, { type: 'pot' }), R(5, 4, 2, 2, { type: 'pot' }), R(5, 4, 17, 2, { type: 'pot' })
      ],
      exits: [{ x: 49, y: 57, w: 1, h: 1, to: 'frost', tx: 19, ty: 3, dir: 0 }]
    },




    grave: {
      name: 'Graveyard Hill', theme: 'grave', dark: 0.42,
      build() {
        const m = M(40, 30, '.').frame('K');
        for (const y of [8, 11, 17, 20]) for (let x = 26; x <= 36; x += 2) m.put(x, y, 'G');
        for (const y of [19, 22]) for (let x = 3; x <= 15; x += 3) m.put(x, y, 'G');
        m.scatter('K', 18, 1501).scatter('o', 6, 1502).scatter('G', 10, 1503).scatter('b', 10, 1504);
        m.rect(0, 14, 22, 2, '_').rect(20, 4, 2, 12, '_');
        m.rect(16, 4, 10, 4, '.').rect(20, 4, 2, 4, '_');
        m.rect(17, 1, 8, 2, 'o').rect(17, 3, 3, 1, 'o').rect(21, 3, 4, 1, 'o').put(20, 3, 'Z');
        m.put(18, 4, 'U').put(23, 4, 'U');
        m.rect(1, 23, 8, 6, '.').rect(2, 24, 5, 4, 'o').rect(3, 25, 3, 2, '.').put(4, 24, 'v');
        m.rect(28, 21, 10, 8, '.').rect(29, 24, 8, 5, 'o').rect(30, 25, 6, 3, '.').put(32, 24, 'M').put(33, 24, 'M');
        m.rect(16, 23, 7, 6, '.').rect(17, 24, 5, 5, 'o').rect(18, 25, 3, 3, '.').put(19, 24, 'a');
        for (const [x, y] of GRAVE_FOES.map(q => q.slice(1)).concat([[3, 12]])) m.put(x, y, '.');
        return m;
      },
      heights: { abyss: [[0, 1, 1, 29], [39, 1, 1, 29], [0, 29, 40, 1]], cliff: [[0, 0, 40, 1], [17, 1, 8, 3]], steps: [[20, 5, 2, 3, 17], [20, 11, 2, 3, 17]] },
      lamps: [{ need: [[18, 4], [23, 4]], eat: [{ lamp: [18, 4], at: [[9, 10], [6, 21]] }, { lamp: [23, 4], at: [[31, 10], [31, 18.5]] }], set: [[20, 3, 'S']], msg: 'The stone slab slid aside, revealing steps down!' }],
      ents: [
        { type: 'sign', x: 3, y: 12, text: ['[Graveyard Hill]', 'Pitch dark after nightfall. Jiangshi and ghost fires roam about.'] },
        ...GRAVE_FOES.map(([type, x, y]) => ({ type, x, y })),
        { type: 'chest', id: 'c_grave_gold', item: 'money', amount: 100, x: 4, y: 26 },
        { type: 'chest', id: 'c_grave_toxic', item: 'money', amount: 150, x: 19, y: 26 },
        { type: 'chest', id: 'c_grave_heart', item: 'peachbit', x: 33, y: 26 }
      ],
      exits: [
        { x: 0, y: 14, w: 1, h: 2, to: 'river', tx: 38, ty: 20, dir: 2 },
        { x: 20, y: 3, w: 1, h: 1, to: 'tomb', tx: 4, ty: 8, dir: 1, tile: 'S' }
      ]
    },







    tomb: {
      name: 'Ancient Tomb', indoor: true, dungeon: true, tier: 1, bossHp: 56, bossDmg: 3, theme: 'tomb', dark: 0.9, ver: 2, spring: [1, 1, 10, 3],
      floors: [{ name: 'Upper Level (Passage)', tag: 'Up', x: 0, y: 0, w: 3, h: 2, dark: 0.82 }, { name: 'Lower Level (Crypt)', tag: 'Low', x: 0, y: 2, w: 3, h: 2, dark: 0.96 }],
      stairs: [[15, 9, 15, 33], [30, 21, 50, 45], [57, 3, 57, 27]],
      holes: [[24, 17, 2, 2, '0,3'], [35, 17, 2, 2, '2,3']],
      build() {
        const m = Dungeon(3, 4);

        const ROOMS = {
          '0,0': [
            '..................',
            '......U....U......',
            '..................',
            '..w............w..',
            '..................',
            '..................',
            '..w............w..',
            '..............S...',
            '...u..............'],
          '1,0': [
            '..................',
            '..w...........w...',
            '..................',
            '..................',
            '..................',
            '..................',
            '..................',
            '..w...........w...',
            '..................'],
          '2,0': [
            '..................',
            '...w..........w.S.',
            '..................',
            '.......0000.......',
            '.......0000.......',
            '.......0000.......',
            '..................',
            '...w..........w...',
            '..................'],
          '0,1': [
            '..................',
            '.wwww.............',
            '.w..w.............',
            '.w..Q.............',
            '.wwww.............',
            '..................',
            '..................',
            '..........w..w....',
            '..................'],
          '1,1': [
            '..................',
            '..L............L..',
            '.................U',
            '...00........00...',
            '...00........00...',
            '..................',
            '..................',
            '.........S.......U',
            '..................'],
          '2,1': [
            '..................',
            '..................',
            '...V..........V...',
            '..................',
            '..................',
            '..................',
            '...V..........V...',
            '..................',
            '..................'],
          '0,2': [
            '..................',
            '..w..w......w..w..',
            '..................',
            '....V........V....',
            '..................',
            '..................',
            '..w..w......w..w..',
            '..............u...',
            '..................'],
          '1,2': [
            '..................',
            '...V..........V...',
            '..................',
            '.....w......w.....',
            '..................',
            '.....w......w.....',
            '..................',
            '...V..........V...',
            '..................'],
          '2,2': [
            '..................',
            '..U...........w.u.',
            '..................',
            '..................',
            '..................',
            '..................',
            '..................',
            '...w...........U..',
            '..................'],
          '0,3': [
            '.....0....w.......',
            '.ww..0.ww.w.0000..',
            '..w..0..w.w.......',
            '..w.....w...ww.ww.',
            '..wwww0.w00.......',
            '......0.....00.w..',
            '.0000.www.w....w..',
            '......w...w.00.w..',
            '..ww....0.....ww..'],
          '1,3': [
            '..................',
            '...MM........MM...',
            '...MM........MM...',
            '.......w..w.......',
            '..................',
            '.......w..w.......',
            '...MM........MM...',
            '...MM........MM...',
            '..................'],
          '2,3': [
            '..................',
            '..V............V..',
            '..................',
            '..................',
            '..................',
            '..................',
            '..................',
            '..V......u.....V..',
            '..................']
        };
        for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, c); })); }

        m.door(0, 0, 'right').door(1, 0, 'right', 'n').door(0, 0, 'down').door(0, 1, 'right', 'n').door(1, 1, 'right', 'N');
        m.at(2, 1, 0, 6, 'Z').at(2, 1, 0, 7, 'Z');
        m.door(1, 2, 'left', 'q').door(1, 2, 'right').door(0, 2, 'down').door(0, 3, 'right', 'M');
        return m;
      },

      lamps: [{ need: [[38, 16], [38, 21]], set: [[40, 18, 'h'], [40, 19, 'h']], msg: 'Both candle stands are lit. The slab sealing the tomb door slid aside!' }],
      ents: [

        R(0, 0, 9, 5, { type: 'sign', text: ['[Ancient Tomb]', 'The tomb has two levels. The pits in the floor drop to the lower one.'] }),
        R(0, 0, 2, 2, { type: 'pot' }), R(0, 0, 17, 2, { type: 'pot' }),

        ...[[6, 4], [9, 4], [12, 4], [6, 8], [12, 8]].map(([x, y]) => R(1, 0, x, y, { type: 'block', coffin: true })),
        R(1, 0, 9, 8, { type: 'block', coffin: true, key: 'tomb_k1' }),
        R(1, 0, 16, 3, { type: 'zombie' }), R(1, 0, 16, 9, { type: 'ghosthand' }),

        R(2, 0, 13, 9, { type: 'skeleton' }), R(2, 0, 16, 9, { type: 'lanternghost' }), R(2, 0, 17, 10, { type: 'pot' }),

        R(0, 1, 14, 4, { type: 'lanternghost' }), R(0, 1, 15, 9, { type: 'skeleton' }),

        R(1, 1, 7, 7, { type: 'ghosthand' }), R(1, 1, 13, 9, { type: 'paperdoll' }),

        R(2, 1, 10, 6, { type: 'boss', kind: 'general', name: 'Jiangshi General' }),
        R(2, 1, 10, 2, { type: 'chest', id: 'c_tomb_cloak', item: 'cloak', clear: true }),
        R(2, 1, 2, 2, { type: 'pot' }), R(2, 1, 17, 2, { type: 'pot' }), R(2, 1, 2, 10, { type: 'pot' }), R(2, 1, 17, 10, { type: 'pot' }),

        R(0, 2, 4, 6, { type: 'paperdoll' }), R(0, 2, 12, 9, { type: 'zombie' }),

        R(1, 2, 9, 3, { type: 'skeleton' }), R(1, 2, 4, 6, { type: 'zombie' }), R(1, 2, 15, 6, { type: 'zombie' }), R(1, 2, 9, 9, { type: 'lanternghost' }),
        R(1, 2, 10, 6, { type: 'chest', id: 'c_tomb_lamp', item: 'lamp', clear: true }),

        R(2, 2, 12, 4, { type: 'paperdoll' }), R(2, 2, 2, 10, { type: 'skeleton' }),

        R(0, 3, 1, 10, { type: 'chest', id: 'c_tomb_k2', item: 'key' }), R(0, 3, 15, 5, { type: 'ghosthand' }), R(0, 3, 17, 10, { type: 'lanternghost' }),

        R(1, 3, 9, 3, { type: 'zombie' }), R(1, 3, 10, 9, { type: 'zombie' }), R(1, 3, 16, 6, { type: 'lanternghost' }), R(1, 3, 13, 6, { type: 'ghosthand' }),
        R(1, 3, 10, 6, { type: 'chest', id: 'c_tomb_bk', item: 'bigkey', clear: true }),

        R(2, 3, 5, 5, { type: 'zombie' }), R(2, 3, 14, 4, { type: 'zombie' }), R(2, 3, 5, 9, { type: 'zombie' }), R(2, 3, 14, 9, { type: 'skeleton' })
      ],
      exits: [{ x: 4, y: 10, w: 1, h: 1, to: 'grave', tx: 20, ty: 4, dir: 0 }]
    },







    desert: {
      name: 'Mirage Desert', theme: 'desert',
      build() {
        const m = M(40, 30, '.').frame('#');
        m.rect(29, 1, 10, 11, '#').rect(29, 18, 10, 11, '#');
        m.scatter('C', 16, 1601, 1, 1, 27, 28).scatter('o', 7, 1602, 1, 1, 27, 28).scatter('K', 4, 1603, 1, 1, 27, 28);
        m.rect(9, 14, 31, 2, '_').rect(9, 10, 2, 4, '_').rect(13, 16, 2, 14, '_');
        m.rect(4, 1, 11, 9, '.').rect(6, 3, 7, 6, 'y');
        for (const [x, y] of [[6, 3], [12, 3], [6, 8], [12, 8]]) m.put(x, y, '.');
        for (const [x, y] of [[5, 2], [9, 1], [13, 2], [4, 5], [14, 5], [5, 9], [13, 9]]) m.put(x, y, 'x');
        m.rect(20, 2, 8, 7, '.').rect(21, 3, 6, 5, 'o').rect(22, 4, 4, 3, '.').put(23, 7, 'A').put(24, 7, 'A').put(21, 3, 'x').put(26, 3, 'x');
        m.rect(1, 18, 12, 11, '.').rect(2, 19, 10, 9, 'y').rect(5, 22, 4, 3, '.');
        m.rect(15, 19, 8, 6, '.').rect(16, 20, 6, 4, 'O'); for (const [x, y] of [[16, 20], [21, 20], [16, 23], [21, 23]]) m.put(x, y, '.');
        m.rect(18, 9, 3, 3, 'y').rect(23, 24, 4, 3, 'y');
        m.rect(29, 12, 10, 6, '.').rect(29, 14, 11, 2, '_');
        m.rect(0, 11, 9, 2, '#').rect(0, 17, 9, 2, '#').rect(1, 13, 8, 4, '.').rect(0, 14, 9, 2, '_').rect(4, 13, 4, 1, '&').rect(3, 14, 4, 2, '&').rect(2, 16, 4, 1, '&');
        m.rect(31, 4, 7, 5, '.').rect(36, 9, 2, 2, '.').put(36, 11, '%').put(37, 11, '%');
        m.rect(27, 25, 13, 2, '_').rect(27, 23, 2, 2, '.').rect(26, 27, 3, 2, '.');
        m.rect(23, 16, 6, 7, '.').rect(24, 17, 3, 1, 'o').rect(24, 21, 3, 1, 'o').rect(23, 18, 1, 3, 'o').rect(27, 18, 1, 3, 'o').put(23, 19, 'x').put(25, 17, 'Q');
        for (const [, x, y] of DESERT_FOES) m.put(x, y, '.');
        for (const [x, y] of [[37, 12], [11, 9], [21, 9], [12, 19], [15, 27], [8, 16]]) m.put(x, y, '.');
        return m;
      },
      sentry: { x0: 30, x1: 36, y0: 12, y1: 17, back: 37.5 },
      vortex: { x: 9, y: 5, to: 'sandcity', tx: 7, ty: 18 },
      ents: [
        { type: 'sign', x: 37, y: 12, text: ['[Mirage Desert]', 'Not every oasis in this desert is real...'] },
        { type: 'chest', id: 'c_desert_vault', item: 'money', amount: 150, x: 34, y: 5 },
        { type: 'sentry', x: 33, y: 12 }, { type: 'sentry', x: 33, y: 17 },
        { type: 'sign', x: 11, y: 9, text: ['[Sunken City]', 'They say an entire city sank beneath this whirlpool of quicksand.'] },
        { type: 'sign', x: 8, y: 16, text: ['West: Clockwork City', 'The poison runoff from the city is deep and thick. Step in and you\'re done for.'] },
        { type: 'sign', x: 15, y: 27, text: ['[South: Blazing Valley]', 'A very steep sand slope lies ahead. One step and you slide right down!'] },
        { type: 'sign', x: 28, y: 24, text: ['[East: Poplar Station]'] },
        ...DESERT_FOES.map(([type, x, y]) => ({ type, x, y })),
        ...[[25.4, 20], [6, 24], [23.4, 5]].map(([x, y], i) => ({ type: 'camel', id: 'g_camel' + i, x, y, lost: true, when: f => f.s_lampPoplar === 1 && !f['g_camel' + i] })),
        { type: 'chest', id: 'c_desert_gold', item: 'money', amount: 100, x: 8, y: 22 },
        { type: 'chest', id: 'c_desert_heart', item: 'peachbit', x: 25, y: 4 }
      ],
      exits: [
        { x: 39, y: 14, w: 1, h: 2, to: 'hub', tx: 1, ty: 14, dir: 3 },
        { x: 13, y: 29, w: 2, h: 1, to: 'valley', tx: 35, ty: 2, dir: 0, slope: 1 },
        { x: 39, y: 25, w: 1, h: 2, to: 'poplar', tx: 1, ty: 17, dir: 3 },
        { x: 0, y: 14, w: 1, h: 2, to: 'gearcity', tx: 38, ty: 14, dir: 2 }
      ]
    },







    sandcity: {
      name: 'Sunken City', indoor: true, dungeon: true, tier: 2, bossHp: 68, bossDmg: 4, theme: 'ruin', ver: 2, spring: [4, 1, 5, 9],
      darkRooms: { '2,2': 0.94 },
      wind: [{ v: [-1, 0], rooms: ['1,1'], str: 110, beat: [3.6, 2.2] },
        { v: [-1, 0], rooms: ['4,1'], rect: [92, 14, 7, 9], str: 150, revOff: true }],
      millOn: 'The great windmill turned in reverse. The gale at the gap stopped! The sandstorm on First Street now blows east.', millOff: 'The great windmill turned back. The gale is up again, and the sandstorm blows west.',
      build() {
        const m = Dungeon(6, 3);

        const ROOMS = {
          '0,1': [
            'ww......,,......ww',
            'w.......,,.......w',
            '..x.....,,.....x..',
            '........,,........',
            '..u.....,,,,,,,,,,',
            '........,,,,,,,,,,',
            '..x.....,,.....x..',
            'w................w',
            'ww..............ww'],
          '0,0': [
            'AAA.........wwwwww',
            'AA..........w....w',
            'A...........,....w',
            '............w....w',
            '..x.........wwwwww',
            '..................',
            '.....x.....x......',
            '..................',
            'ww..............ww'],
          '1,1': [
            'wwwwwwwwwwwwwwwwww',
            '..................',
            ',,,,,,,,,,,x,,,,,,',
            ',,,x,,,,,,,x,,,,,,',
            ',,,x,,,,,,,,,,,x,,',
            ',,,,,,,x,,,,,,,x,,',
            ',,,,,,,x,,,,,,,,,,',
            '..................',
            'wwwwwwwwwwwwwwwwww'],
          '2,1': [
            '.x..x...,,...x..x.',
            '........,,........',
            '.....OOOOOOOO.....',
            '....OOOOOOOOOO....',
            ',,,,OOOOOOOOOO,,,,',
            ',,,,OOOOOOOOOO,,,,',
            '.....OOOOOOOO.....',
            '.x..x..wQQw..x..x.',
            '.......wQQw.......'],
          '2,2': [
            '~~~~~~~~,,~~~~~~~~',
            'U,,,,,,,,,,,,,,,,U',
            ',,~~~~~~~~~~~~~~,,',
            ',,~~~~~~~~~~~~~~,,',
            ',,~~~~,,,,,,~~~~,,',
            ',,~~~~,,,,,,~~~~,,',
            ',,~~~~~~~,~~~~~~,,',
            ',,~~~~~~~,~~~~~~,,',
            'U,,,,,,,,,,,,,,,,U'],
          '2,0': [
            'AAAA..x.....x..www',
            'AAA..............w',
            'AA...x......x.....',
            'A.................',
            '..................',
            '..................',
            '.....x......x.....',
            '..................',
            '..................'],
          '3,1': [
            'wwwwwwwwwwwwwwwwww',
            '..yyyy....yyyyy...',
            ',,yyyyy,,,yyyyyy,,',
            ',,,yyy,,,,,yyy,,,,',
            ',,,,,,,yyy,,,,,,,,',
            ',,,,,,yyyyy,,,,,,,',
            ',,yyy,,yyy,,,yyy,,',
            '.yyyyy.....yyyyyy.',
            'wwwwwwwwwwwwwwwwww'],
          '4,1': [
            'ww..x...AA...x..ww',
            'w.......AA.......w',
            '..................',
            ',,,,,,,,,,,,,,,,,,',
            ',,,,,,,,,,,,,,,,,,',
            ',,,,,,,,,,,,,,,,,,',
            ',,,,,,,,,,,,,,,,,,',
            'w.................',
            'ww......,,......ww'],
          '4,0': [
            'wwww..........wwww',
            'www......@.....www',
            'ww..............ww',
            'w................w',
            '..................',
            '..................',
            'w................w',
            'ww..............ww',
            'wwww....,,....wwww'],
          '4,2': [
            '..................',
            '.ww....ww....ww...',
            '..................',
            '....yyy....yyy....',
            '....yyy....yyy....',
            '..................',
            '.ww....ww....ww...',
            '..................',
            '..................'],
          '5,2': [
            'www....x..x....www',
            'w................w',
            '...x..........x...',
            '..................',
            '......yyyyyy......',
            '......yyyyyy......',
            '...x..........x...',
            'w................w',
            'www............www'],
          '5,1': [
            '..................',
            '..................',
            '...w..........w...',
            '..................',
            '..................',
            '..................',
            '...w..........w...',
            '..................',
            '..................']
        };
        for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== ',') m.at(rx, ry, i + 1, j + 2, c === '.' ? 'd' : c); })); }

        m.door(0, 1, 'up').door(0, 1, 'right').door(1, 1, 'right').door(2, 1, 'down').door(2, 1, 'up', 'n').door(2, 1, 'right').door(3, 1, 'right');
        m.door(4, 1, 'up', 'A').door(4, 1, 'down').door(4, 2, 'right', 'n').door(4, 1, 'right', 'N');
        return m;
      },
      ents: [

        R(0, 1, 6, 9, { type: 'sign', text: ['[Sunken City]', 'Sandstorms sweep the main street in gusts. Don\'t get blown away.'] }),
        R(0, 1, 3, 10, { type: 'pot' }), R(0, 1, 16, 10, { type: 'pot' }),

        R(0, 0, 13, 4, { type: 'block' }),
        R(0, 0, 17, 3, { type: 'pot', key: 'sand_k1' }), R(0, 0, 16, 5, { type: 'pot' }), R(0, 0, 8, 3, { type: 'pot' }), R(0, 0, 2, 9, { type: 'pot' }),
        R(0, 0, 6, 3, { type: 'scorpion' }), R(0, 0, 15, 9, { type: 'mirage' }),

        R(1, 1, 15, 3, { type: 'sandfox' }),

        R(2, 1, 16, 3, { type: 'scorpion' }), R(2, 1, 3, 9, { type: 'mirage' }), R(2, 1, 16, 9, { type: 'scorpion' }),

        R(2, 2, 3, 10, { type: 'mirage' }), R(2, 2, 16, 10, { type: 'mirage' }),

        R(2, 0, 4, 5, { type: 'scorpion' }), R(2, 0, 15, 5, { type: 'scorpion' }), R(2, 0, 9, 3, { type: 'sandworm' }), R(2, 0, 15, 9, { type: 'mirage' }),
        R(2, 0, 10, 6, { type: 'chest', id: 'c_sand_fan', item: 'fan', clear: true }),

        R(3, 1, 5, 7, { type: 'sandworm' }), R(3, 1, 10, 4, { type: 'sandworm' }), R(3, 1, 14, 8, { type: 'sandworm' }), R(3, 1, 9, 9, { type: 'vulture' }),

        R(4, 1, 13, 3, { type: 'vulture' }), R(4, 1, 6, 6, { type: 'scorpion' }),

        R(4, 0, 15, 5, { type: 'sandfox' }), R(4, 0, 4, 9, { type: 'pot' }), R(4, 0, 15, 9, { type: 'pot' }),

        R(4, 2, 4, 4, { type: 'block' }), R(4, 2, 15, 7, { type: 'block' }),
        R(4, 2, 4, 9, { type: 'plate', heavy: true }), R(4, 2, 11, 9, { type: 'plate', heavy: true }),
        R(4, 2, 17, 3, { type: 'chest', id: 'c_sand_k2', item: 'key', plates: 0 }),
        R(4, 2, 16, 5, { type: 'scorpion' }), R(4, 2, 7, 7, { type: 'sandworm' }),

        R(5, 2, 5, 3, { type: 'scorpion' }), R(5, 2, 15, 9, { type: 'scorpion' }), R(5, 2, 13, 4, { type: 'sandworm' }), R(5, 2, 10, 9, { type: 'vulture' }),
        R(5, 2, 10, 3, { type: 'chest', id: 'c_sand_bk', item: 'bigkey', clear: true }),

        R(5, 1, 10, 5, { type: 'boss', kind: 'queen', name: 'Scorpion Queen' }),
        R(5, 1, 10, 2, { type: 'chest', id: 'c_sand_pearl', item: 'windpearl', clear: true }),
        R(5, 1, 2, 2, { type: 'pot' }), R(5, 1, 17, 2, { type: 'pot' }), R(5, 1, 2, 10, { type: 'pot' }), R(5, 1, 17, 10, { type: 'pot' })
      ],
      plates: [{ need: [[84, 33], [91, 33]] }],
      exits: [{ x: 3, y: 18, w: 1, h: 1, to: 'desert', tx: 9, ty: 11, dir: 0 }]
    },






    mountain: {
      name: 'Thunder Mountain', theme: 'storm',
      build() {
        const m = M(40, 30, '.').frame('#');
        m.rect(1, 21, 17, 8, '#').rect(22, 21, 17, 8, '#');
        m.rect(1, 11, 10, 1, '#').rect(27, 17, 11, 1, '#');
        m.scatter('o', 16, 1701, 1, 1, 38, 20).scatter('T', 12, 1702, 1, 1, 38, 20).scatter('K', 5, 1703, 1, 1, 38, 20);
        m.rect(18, 21, 4, 9, '_').rect(19, 6, 2, 15, '_').rect(8, 15, 11, 2, '_').rect(21, 12, 10, 2, '_');
        m.rect(14, 1, 12, 8, '.').rect(15, 1, 10, 4, '#').put(19, 4, 'u').put(20, 4, 'u').put(19, 5, 'm').put(20, 5, 'm');
        m.put(16, 6, 'e').put(23, 6, 'e');
        m.rect(29, 1, 9, 8, '.').rect(30, 2, 7, 6, 'o').rect(31, 3, 5, 4, '.').put(33, 7, 'm').put(34, 7, 'm');
        m.rect(27, 9, 11, 7, '.').put(28, 10, 'e').put(36, 11, 'e').put(31, 14, 'e');
        m.rect(1, 1, 10, 9, '.').rect(2, 2, 7, 5, '#').rect(3, 3, 5, 3, '.').put(5, 6, 'v');
        m.rect(1, 16, 5, 5, '.').rect(2, 17, 3, 3, 'o').put(3, 18, '.').put(3, 19, 'Q');
        m.rect(22, 27, 18, 2, '_');
        for (const [, x, y] of MOUNT_FOES) m.put(x, y, '.');
        for (const [x, y] of [[18, 28], [21, 8], [29, 9], [7, 8]]) m.put(x, y, '.');
        return m;
      },
      heights: {
        abyss: [[0, 1, 1, 29], [39, 1, 1, 26], [1, 21, 17, 9], [22, 21, 17, 6], [22, 29, 18, 1]], tiers: [[1, 11, 10], [27, 17, 11]],
        steps: [[18, 21, 4, 5, 78], [19, 10, 2, 3, 17], [19, 17, 2, 3, 17]], pines: [[15.8, 1.5], [17.2, 0.9], [22.9, 0.9], [24.1, 1.6]]
      },
      gale: { x0: 18, x1: 21, y0: 21, y1: 27 },
      storm: { y1: 20 },
      posts: [
        { need: [[16, 6], [23, 6]], set: [[19, 5, '_'], [20, 5, '_']], msg: 'Both lightning rods are charged. The Thunder Tower gate opened!' },
        { need: [[28, 10], [36, 11], [31, 14]], set: [[33, 7, '_'], [34, 7, '_']], msg: 'All three lightning rods are charged. The Thunder God Shrine gate opened!' }
      ],
      ents: [
        { type: 'sign', x: 18, y: 28, text: ['[Thunder Mountain]', 'The storm never stops. A ring of light on the ground shows where lightning will strike.'] },
        { type: 'sign', x: 21, y: 8, text: ['[Thunder Tower]', 'Charge the lightning rods and the thunder gate will open.'] },
        { type: 'sign', x: 23, y: 27, text: ['[East: Thunderstead Village]'] },
        ...MOUNT_FOES.map(([type, x, y]) => ({ type, x, y })),
        ...[[4, 5], [3, 18], [32, 5]].map(([x, y], i) => ({ type: 'qpick', k: 'qpeg', id: 'g_peg' + i, x, y, q: 'lampThunder', when: on('lampThunder') })),
        gather('ore', 'g_bolt', 12, 3, 'forge', on('forge')),
        { type: 'chest', id: 'c_mount_gold', item: 'money', amount: 100, x: 5, y: 4 },
        { type: 'chest', id: 'c_mount_heart', item: 'peachbit', x: 33, y: 4 }
      ],
      exits: [
        { x: 18, y: 29, w: 4, h: 1, to: 'forest', tx: 20, ty: 1, dir: 0 },
        { x: 39, y: 27, w: 1, h: 2, to: 'drumvil', tx: 1, ty: 34, dir: 3 },
        { x: 19, y: 4, w: 2, h: 1, to: 'tower', tx: 30, ty: 56, dir: 1 }
      ]
    },








    tower: {
      name: 'Thunder Tower', indoor: true, dungeon: true, tier: 2, bossHp: 68, bossDmg: 3, theme: 'tower', ver: 2, spring: [2, 4, 6, 4],
      floors: [{ name: 'Tower Top', tag: '5F', x: 3, y: 0, w: 2, h: 1 }, { name: '4F', tag: '4F', x: 0, y: 0, w: 2, h: 2 }, { name: '3F', tag: '3F', x: 5, y: 0, w: 1, h: 3 },
        { name: '2F', tag: '2F', x: 3, y: 2, w: 2, h: 2 }, { name: '1F', tag: '1F', x: 0, y: 4, w: 3, h: 1 }],
      stairs: [[4, 57, 69, 31], [94, 45, 105, 9], [110, 33, 8, 9], [36, 9, 65, 9]],
      lifts: [[10, 19, 54, 54]],
      liftMsg: 'The lift is charged and humming. Step on to ride straight to 1F, and back up again!',
      drop: { '4,3': '2,4', '5,2': '4,2' },
      storms: ['3,2', '5,2'],
      wind: [{ v: [-1, 0], rooms: ['3,0'], str: 100, beat: [3.2, 1.8], drum: true }],
      build() {
        const m = Dungeon(6, 5);

        const ROOMS = {
          '0,4': [
            'www............www',
            'w................w',
            'w...w......w.....w',
            'w................w',
            'w.................',
            'w.................',
            'w...w......w.....w',
            'w..u.............w',
            'www............www'],
          '1,4': [
            'www............www',
            'w................w',
            'w..w..........w..w',
            'w................w',
            '..................',
            '..................',
            'w..w..........w..w',
            'w................w',
            'www......u.....www'],
          '2,4': [
            'www............www',
            'w................w',
            'w................w',
            'w................w',
            '.............[...w',
            '.................w',
            'w................w',
            'w................w',
            'www............www'],
          '3,2': [
            '.....w............',
            '.e...w.......e....',
            '.....w............',
            'www.ww............',
            '..................',
            '........S.........',
            '..................',
            '..............e...',
            '..................'],
          '4,2': [
            'www............www',
            'w................w',
            'w..w..........w..w',
            'w................w',
            '.................w',
            '.................w',
            'w..w..........w..w',
            'w................w',
            'www............www'],
          '4,3': [
            '..................',
            '..00000....00000..',
            '..00000....00000..',
            '..................',
            '......000000......',
            '......000000......',
            '..................',
            '.00..........x..00',
            '.00.............00'],
          '5,0': [
            'www............www',
            'w................w',
            'w..x..........x..w',
            'w................w',
            'w................w',
            'w................w',
            'w..x..........x..w',
            'w...S............w',
            'www............www'],
          '5,1': [
            'www............www',
            'w................w',
            'w...ww......ww...w',
            'w................w',
            'w................w',
            'w................w',
            'w...ww......ww...w',
            'w................w',
            'www............www'],
          '5,2': [
            'www............www',
            'w................w',
            'w..x..........x..w',
            'w................w',
            '000000000000000000',
            '000000000000000000',
            'w................w',
            'w........u.......w',
            'www............www'],
          '0,0': [
            'www............www',
            'w..e..........e..w',
            'w................w',
            'w................w',
            'w.................',
            'w.................',
            'w................w',
            'w......S...e.....w',
            'www............www'],
          '1,0': [
            'www............www',
            'w................w',
            'w...x........x...w',
            'w................w',
            '.................w',
            '.................w',
            'w...x........x...w',
            'w..............u.w',
            'www............www'],
          '0,1': [
            'www............www',
            'w................w',
            'w................w',
            'w.....x....x.....w',
            'w................w',
            'w........[.......w',
            'w.....x....x.....w',
            'w................w',
            'www............www'],
          '3,0': [
            'www............www',
            'w................w',
            'w...........x....w',
            'w...x.......x....w',
            'w...x..........x..',
            'w.......x......x..',
            'w.......x........w',
            'w...S............w',
            'www............www'],
          '4,0': [
            '..................',
            '..................',
            '...e..........e...',
            '..................',
            '..................',
            '..................',
            '...e..........e...',
            '..................',
            '..................']
        };
        for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, c); })); }

        m.door(0, 4, 'right').door(1, 4, 'right').door(3, 2, 'right', 'm').door(4, 2, 'down').door(5, 0, 'down', 'n').door(5, 1, 'down');
        m.door(0, 0, 'right', 'm').door(0, 0, 'down', 'n').door(3, 0, 'right', 'N');
        return m;
      },
      posts: [{ need: [[62, 27], [74, 27], [75, 33]], set: [[79, 30, 'k'], [79, 31, 'k']], msg: 'All three lightning rods are charged. The east thunder gate opened!' },
        { need: [[4, 3], [15, 3], [12, 9]], set: [[19, 6, 'k'], [19, 7, 'k']], msg: 'All three lightning rods are charged. The east thunder gate opened!' }],
      mechs: [{ need: [['clr', 4, 3]], set: [[94, 45, 'u']], bake: true, msg: 'All monsters defeated. A stairway up appeared under the rubble!' }],
      ents: [

        R(1, 4, 6, 9, { type: 'sign', text: ['[Thunder Tower]', 'Some floors have collapsed. Fall through and you land one floor down.'] }),
        R(1, 4, 2, 3, { type: 'pot' }), R(1, 4, 17, 3, { type: 'pot' }),

        R(0, 4, 6, 4, { type: 'tbird' }), R(0, 4, 8, 9, { type: 'ballspark' }), R(0, 4, 3, 6, { type: 'boltkid' }),
        R(0, 4, 12, 5, { type: 'chest', id: 'c_tower_k1', item: 'key', clear: true }),

        R(2, 4, 17, 3, { type: 'pot' }), R(2, 4, 15, 10, { type: 'pot', give: 'orb' }),

        R(3, 2, 4, 5, { type: 'block' }),
        R(3, 2, 12, 6, { type: 'ballspark' }), R(3, 2, 12, 9, { type: 'boltkid' }),

        R(4, 2, 10, 4, { type: 'tbird' }), R(4, 2, 6, 9, { type: 'stormlet' }),

        R(4, 3, 5, 5, { type: 'ballspark' }), R(4, 3, 14, 5, { type: 'tbird' }), R(4, 3, 10, 9, { type: 'stormlet' }),

        R(5, 0, 6, 6, { type: 'tbird' }), R(5, 0, 14, 6, { type: 'tbird' }), R(5, 0, 10, 4, { type: 'tbird' }),

        R(5, 1, 4, 6, { type: 'boltkid' }), R(5, 1, 15, 6, { type: 'tbird' }), R(5, 1, 10, 4, { type: 'ballspark' }), R(5, 1, 10, 9, { type: 'stormlet' }),
        R(5, 1, 10, 6, { type: 'chest', id: 'c_tower_flag', item: 'flag', clear: true }),

        R(5, 2, 13, 4, { type: 'stormlet' }), R(5, 2, 13, 9, { type: 'ballspark' }),
        R(5, 2, 4, 9, { type: 'chest', id: 'c_tower_k2', item: 'key' }),

        R(0, 0, 10, 5, { type: 'guard' }), R(0, 0, 15, 8, { type: 'tbird' }),

        R(1, 0, 7, 6, { type: 'guard' }), R(1, 0, 14, 6, { type: 'guard' }), R(1, 0, 10, 4, { type: 'tbird' }),
        R(1, 0, 10, 9, { type: 'chest', id: 'c_tower_bk', item: 'bigkey', clear: true }),
        R(1, 0, 2, 3, { type: 'pot' }), R(1, 0, 17, 3, { type: 'pot', give: 'orb' }),

        R(0, 1, 4, 9, { type: 'ballspark' }), R(0, 1, 15, 4, { type: 'stormlet' }),

        R(3, 0, 11, 9, { type: 'tbird' }), R(3, 0, 2, 3, { type: 'pot' }), R(3, 0, 4, 10, { type: 'pot', give: 'orb' }),

        R(4, 0, 10, 5, { type: 'boss', kind: 'drum', name: 'Thunder Drummer' }),
        R(4, 0, 10, 2, { type: 'chest', id: 'c_tower_wheel', item: 'wheel', clear: true }),
        R(4, 0, 2, 2, { type: 'pot' }), R(4, 0, 17, 2, { type: 'pot' }), R(4, 0, 2, 10, { type: 'pot' }), R(4, 0, 17, 10, { type: 'pot' })
      ],
      exits: [{ x: 30, y: 58, w: 1, h: 1, to: 'mountain', tx: 19, ty: 6, dir: 0 }]
    },





    swamp: {
      name: 'Shadow Swamp', theme: 'swamp', fog: 0.62,
      build() {
        const m = M(40, 30, '.').frame('T');
        m.scatter('K', 16, 1801, 1, 1, 38, 28).scatter('T', 10, 1802, 1, 1, 38, 28).scatter('b', 18, 1803, 1, 1, 38, 28).scatter('o', 8, 1804, 1, 1, 38, 28);
        m.rect(0, 14, 9, 2, '_').rect(14, 14, 4, 2, '_').rect(23, 14, 9, 2, '_').rect(30, 9, 2, 5, '_');
        m.rect(9, 1, 5, 28, 'p').rect(18, 1, 5, 28, 'p');
        m.rect(26, 1, 12, 5, '#').put(31, 5, 'u').put(32, 5, 'u').rect(27, 6, 10, 3, 'p');
        m.rect(24, 18, 6, 10, 'p').rect(26, 21, 2, 2, '.').rect(15, 24, 3, 3, '.').rect(16, 16, 1, 8, '.');
        m.rect(30, 19, 8, 8, '.').rect(31, 20, 6, 6, 'a').rect(32, 21, 4, 4, '.');
        for (const [x, y] of [[28, 12], [34, 12], [2, 9], [8, 9]]) m.put(x, y, 'T');
        for (const [t, x, y] of SWAMP_FOES) if (t !== 'leech') m.put(x, y, '.');
        for (const [x, y] of [[6, 12], [33, 10], [30, 22]]) m.put(x, y, '.');
        return m;
      },
      ents: [
        { type: 'sign', x: 6, y: 12, text: ['[Shadow Swamp]', 'Endless fog and poison bogs. Toxic mud grips your feet, so no jumping. Stay in too long and the fumes drive you back.'] },
        ...SWAMP_FOES.map(([type, x, y]) => ({ type, x, y })),
        { type: 'qpick', k: 'qshroom', id: 'g_shroom', x: 16, y: 25, q: 'herbs', when: on('herbs') },
        { type: 'chest', id: 'c_swamp_gold', item: 'money', amount: 100, x: 26, y: 21 },
        { type: 'chest', id: 'c_swamp_heart', item: 'peachbit', x: 33, y: 22 }
      ],
      exits: [
        { x: 0, y: 14, w: 1, h: 2, to: 'forest', tx: 42, ty: 13, dir: 2 },
        { x: 31, y: 5, w: 2, h: 1, to: 'bogcave', tx: 50, ty: 5, dir: 0 }
      ]
    },













    bogcave: (() => {

      const ROOMS = {
        '2,0': [
          'wwww..........wwww',
          'ww.......u......ww',
          'w................w',
          'w...pp......pp...w',
          'w..ppp......ppp..w',
          'w...p...11...p...w',
          'w.......11.......w',
          'ww..............ww',
          'wwwww........wwwww'],
        '2,1': [
          'wwww..........wwww',
          'w................w',
          'w................w',
          '..................',
          '..................',
          '..................',
          'w...3333333333...w',
          'ww..3333333333..ww',
          'wwww3333333333wwww'],
        '1,1': [
          'wwwww......1111111',
          'ww.........1111111',
          'w...pp.....1111111',
          'w..pppp....1111111',
          'w...pp.....1111111',
          'w..........1111111',
          'w....p.....1111111',
          'ww..ppp....1111111',
          'wwwww......1111111'],
        '3,1': [
          'wwwww........wwwww',
          'ww..............ww',
          'w....pp.....11111w',
          'w...pppp....1...1w',
          '......pp....1...1w',
          '............11111w',
          'w..p.....p.......w',
          'ww..............ww',
          'wwwww........wwwww'],
        '1,2': [
          '222222ww......wwww',
          '222222w.........ww',
          '222222...pp......w',
          '222222..pppp.....w',
          '222222..pp*pp....w',
          '222222...ppp.....w',
          '222222...........w',
          '222222w.........ww',
          '222222wwwwwwwwwwww'],
        '0,2': [
          'wwwwww.....wwwwwww',
          'www....((....(.www',
          'ww..(........((.ww',
          'w..(((..pp...(...w',
          'w...(..pppp......(',
          'w.....pppp..((...(',
          'ww.((...pp.....www',
          'www......(.....www',
          'wwwwwww....wwwwwww'],
        '2,2': [
          'wwwww........wwwww',
          'ww..............ww',
          'w................w',
          'w....p......p....w',
          'w................w',
          'w................w',
          'w....p......p....w',
          'ww..............ww',
          'wwwwwwwwwwwwwwwwww'],
        '3,2': [
          'wwwwwww....wwwwwww',
          'ww..............ww',
          'w...ppp.........ww',
          'w..ppppp.........w',
          'w..pp*pp..........',
          'w..ppppp..........',
          'w...ppp.....pp...w',
          'ww.........pppp.ww',
          'wwwwwwwwwwwwwwwwww'],
        '4,2': [
          'wwwwww......wwwwww',
          'ww..............ww',
          'w...pppppppppp...w',
          'w..pppppppppppp..w',
          '...pppppppppppp..w',
          '...pppppppppppp..w',
          'w...pppppppppp...w',
          'ww..............ww',
          'wwwwww......wwwwww'],
        '0,3': [
          'wwwwwww....wwwwwww',
          'ww..............ww',
          'ww.ppp.....ppp...w',
          'w..ppp.....ppp..ww',
          '.a........ww.....w',
          'w..ppp.....ppp...w',
          'w..ppp.....ppp...w',
          'ww..............ww',
          'wwwwwww....wwwwwww'],
        '4,3': [
          'wwwwwww....wwwwwww',
          'ww..............ww',
          'w..w..........w..w',
          'w.......pp.......w',
          'w......pppp......w',
          'w.......pp.......w',
          'w..w..........w..w',
          'ww..............ww',
          'wwwwwww....wwwwwww'],
        '0,4': [
          'wwwwwww....wwwwwww',
          'ww..............ww',
          'w....pp....pp....w',
          'w...pppp..pppp...w',
          'w....pp....pp.....',
          'w.................',
          'w...pp......pp...w',
          'ww..............ww',
          'wwwwwwwwwwwwwwwwww'],
        '1,4': [
          'www33333333333wwww',
          'ww333333333333333w',
          'w33333333333333333',
          '..33333333...33333',
          '..33333333.*.33333',
          '..33333333...33333',
          '..33333333...33333',
          'w33333333333333333',
          'www3333333333333ww'],
        '4,4': [
          'wwwwwww....wwwwwww',
          'ww....p......p..ww',
          'w...ppp....ppp...w',
          'w..ppp......ppp..w',
          'w.......ww.......w',
          'w..ppp......ppp..w',
          'w...ppp....ppp...w',
          'ww..............ww',
          'wwwwwwwwwwwwwwwwww']
      };
      const STAGE = { 1: [], 2: [], 3: [] };
      for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); rows.forEach((row, j) => [...row].forEach((c, i) => { if (STAGE[c]) STAGE[c].push([rx * RW + i + 1, ry * RH + j + 2, 'k']); })); }
      return {
        name: 'Miasma Cave', indoor: true, dungeon: true, tier: 2, mobDmg: 3, bossHp: 72, bossDmg: 3, theme: 'bog', ver: 2, waveMsg: ['The toxic mud bubbles and churns. More monsters crawl out!', 'The toxic mud bubbles and churns. The last of the monsters crawl out!'], spring: [2, 1, 5, 4], freezeDeep: ['1,4'],
        build() {
          const m = Dungeon(5, 5);
          for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, STAGE[c] ? '&' : c); })); }

          m.door(2, 0, 'down').door(2, 1, 'left').door(2, 1, 'right').door(3, 1, 'down').door(3, 2, 'right').door(4, 2, 'down', 'n').door(4, 3, 'down', 'q');
          m.door(1, 1, 'down').door(1, 2, 'left').door(0, 2, 'down').door(0, 3, 'down', 'n').door(0, 4, 'right').door(2, 1, 'down', 'N');
          return m;
        },

        mechs: [
          { need: [['sw', 66, 30]], set: STAGE[1], bake: true, msg: 'The poison spring is pure! The poison dropped a level all through the cave!' },
          { need: [['sw', 31, 30]], set: STAGE[2], bake: true, msg: 'The second spring is pure! The poison dropped another level!' },
          { need: [['sw', 32, 54]], set: STAGE[3], bake: true, msg: 'The last spring is pure! The poison before the great door drained away!' }
        ],
        ents: [

          R(2, 0, 6, 3, { type: 'sign', text: ['[Miasma Cave]', 'Three poison springs lie in this cave. That is where all the poison comes from.'] }),
          R(2, 0, 14, 8, { type: 'frog' }), R(2, 0, 3, 9, { type: 'pot' }), R(2, 0, 16, 9, { type: 'pot' }),

          R(2, 1, 15, 6, { type: 'mud' }),

          R(1, 1, 4, 8, { type: 'frog' }), R(1, 1, 5, 5, { type: 'leech' }), R(1, 1, 8, 9, { type: 'mud' }), R(1, 1, 3, 3, { type: 'pot' }),

          R(3, 1, 5, 9, { type: 'frog' }), R(3, 1, 11, 8, { type: 'mud' }),
          R(3, 1, 14, 5, { type: 'pot' }), R(3, 1, 16, 6, { type: 'pot', give: 'orb' }),

          R(3, 2, 14, 4, { type: 'frog' }), R(3, 2, 8, 9, { type: 'mud' }), R(3, 2, 13, 8, { type: 'leech' }),

          R(4, 2, 6, 5, { type: 'leech' }), R(4, 2, 12, 6, { type: 'leech' }), R(4, 2, 9, 8, { type: 'leech' }), R(4, 2, 16, 4, { type: 'frog' }),
          R(4, 2, 16, 9, { type: 'chest', id: 'c_bog_k1', item: 'key', clear: true }),

          R(4, 3, 4, 6, { type: 'frog' }), R(4, 3, 15, 6, { type: 'frog' }), R(4, 3, 14, 3, { type: 'mud' }), R(4, 3, 10, 8, { type: 'webspider' }),
          R(4, 3, 6, 4, { type: 'frog', wave: 2 }), R(4, 3, 13, 8, { type: 'mud', wave: 2 }), R(4, 3, 9, 6, { type: 'leech', wave: 2 }),
          R(4, 3, 10, 4, { type: 'chest', id: 'c_bog_vase', item: 'vase', clear: true }),

          R(4, 4, 5, 6, { type: 'frog' }), R(4, 4, 14, 6, { type: 'frog' }), R(4, 4, 5, 9, { type: 'frog' }), R(4, 4, 14, 9, { type: 'frog' }), R(4, 4, 5, 7, { type: 'leech' }),
          R(4, 4, 10, 4, { type: 'mud', wave: 2 }), R(4, 4, 7, 5, { type: 'frog', wave: 2 }), R(4, 4, 9, 7, { type: 'frog', wave: 2 }),
          R(4, 4, 10, 9, { type: 'chest', id: 'c_bog_gold', item: 'money', amount: 100, clear: true }),

          R(1, 2, 15, 4, { type: 'frog' }), R(1, 2, 14, 9, { type: 'shroom' }),

          R(0, 2, 6, 6, { type: 'shroom' }), R(0, 2, 12, 9, { type: 'webspider' }), R(0, 2, 8, 4, { type: 'shroom' }), R(0, 2, 3, 8, { type: 'frog' }),

          R(0, 3, 4, 5, { type: 'leech' }), R(0, 3, 13, 8, { type: 'leech' }), R(0, 3, 15, 9, { type: 'frog' }), R(0, 3, 9, 4, { type: 'mud' }),
          R(0, 3, 10, 8, { type: 'chest', id: 'c_bog_k2', item: 'key', pure: true }),

          R(0, 4, 9, 9, { type: 'webspider' }), R(0, 4, 15, 4, { type: 'frog' }), R(0, 4, 9, 7, { type: 'mud' }), R(0, 4, 14, 9, { type: 'shroom' }), R(0, 4, 6, 5, { type: 'leech' }),
          R(0, 4, 4, 4, { type: 'frog', wave: 2 }), R(0, 4, 16, 8, { type: 'frog', wave: 2 }), R(0, 4, 9, 4, { type: 'mud', wave: 2 }),
          R(0, 4, 10, 8, { type: 'chest', id: 'c_bog_bk', item: 'bigkey', clear: true }),


          R(2, 2, 10, 7, { type: 'boss', kind: 'toad', name: 'Toad King' }),
          R(2, 2, 10, 4, { type: 'chest', id: 'c_bog_pearl', item: 'poisonpearl', clear: true }),
          R(2, 2, 3, 3, { type: 'pot' }), R(2, 2, 16, 3, { type: 'pot' }), R(2, 2, 3, 9, { type: 'pot' }), R(2, 2, 16, 9, { type: 'pot' })
        ],
        exits: [{ x: 50, y: 3, w: 1, h: 1, to: 'swamp', tx: 31, ty: 9, dir: 0 }]
      };
    })(),



    gearcity: {
      name: 'Clockwork City', theme: 'mech', fishSpot: 'canal',
      build() {
        const m = M(40, 30, '.').frame('#');
        m.scatter('$', 12, 1901, 1, 1, 38, 28).scatter('x', 5, 1902, 1, 1, 38, 28).scatter('|', 5, 1903, 1, 1, 38, 28);
        m.rect(12, 14, 28, 2, '_').rect(8, 7, 2, 9, '_').rect(8, 14, 5, 2, '_');
        m.rect(2, 1, 15, 6, '#').put(8, 6, '#').put(9, 6, '#').put(4, 3, '|').put(13, 3, '|').put(8, 2, '|');
        m.rect(20, 1, 2, 12, '#').rect(24, 1, 5, 12, '#').rect(22, 1, 6, 3, '.').rect(22, 4, 2, 9, '}').rect(26, 4, 1, 6, '~');
        m.rect(9, 18, 7, 11, '.').rect(16, 20, 10, 9, '~').rect(19, 22, 3, 4, '.').rect(19, 22, 3, 1, '#').put(19, 23, '#').put(21, 23, '#');
        m.rect(30, 12, 9, 6, '.').rect(30, 12, 9, 1, '#').rect(30, 17, 9, 1, '#').rect(30, 14, 9, 2, '_').put(36, 14, '|').put(34, 15, '|').put(32, 14, '|');
        m.rect(29, 2, 9, 8, '#').rect(30, 3, 7, 6, '.').put(33, 9, '%').put(34, 9, '%');
        m.rect(2, 20, 9, 8, '.');
        m.rect(13, 9, 2, 3, '>').rect(28, 18, 2, 3, '<');
        m.put(26, 10, 'j').put(20, 23, 'j');
        m.rect(28, 21, 2, 9, '_').rect(27, 26, 1, 2, '.');
        for (const [, x, y] of MECH_FOES) m.put(x, y, '.');
        for (const [x, y] of [[38, 13], [11, 12], [21, 13], [17, 18], [32, 11], [7, 19], [28, 12], [29, 12], [29, 13]]) m.put(x, y, '.');
        return m;
      },
      switches: [
        { x: 26, y: 10, need: [[20, 23]], set: [[8, 6, 'u'], [9, 6, 'u']], msg: 'Rumble... The Gearworks gate opened!', wait: 'Clunk. Something turned... but it seems to need another switch.' },
        { x: 20, y: 23, need: [[26, 10]], set: [[8, 6, 'u'], [9, 6, 'u']], msg: 'Rumble... The Gearworks gate opened!', wait: 'Clunk. Something turned... but it seems to need another switch.' }
      ],
      plates: [{ need: [[13, 24]], set: [[16, 24, '='], [17, 24, '='], [18, 24, '=']], msg: 'Splash! A bridge rose out of the water!', hint: 'The bridge rose... but it sinks as soon as you step off the plate.' }],

      fix(f) { const P = 'sw_gearcity_'; if (f[P + '22_1'] || f.boss_gearworks) f[P + '26_10'] = true; if (f.boss_gearworks) f[P + '20_23'] = true; if (f[P + '20_23']) f.pl_gearcity0 = true; },
      ents: [
        { type: 'plate', x: 13, y: 24, heavy: true },
        { type: 'sign', x: 38, y: 13, text: ['[Clockwork City]', 'A city of master craftsmen, once. Now only their machines remain, still running on their own.'] },
        { type: 'sign', x: 11, y: 12, text: ['[Gearworks]', 'Two switches control the gate. Turn on both to get in.'] },
        { type: 'sign', x: 27, y: 26, text: f => ['[South: Bronzebell Town]', 'For repairs and custom work, ask in Bronzebell.'].concat(f.boss_gearworks ? ['(Next to the small print, someone carved another line.)', '"He can rest now. Thank you for standing guard so long."'] : ['(Small print at the bottom: We could shut the machines off. He just won\'t let us near.)']) },
        ...MECH_FOES.map(([type, x, y, o]) => Object.assign({ type, x, y }, o)),
        ...[[31, 7], [23, 1], [21, 24]].map(([x, y], i) => ({ type: 'qpick', k: 'qcog', id: 'g_cog' + i, x, y, q: 'lampBell', when: on('lampBell') })),
        ...[[4, 23], [5, 23], [6, 23], [4, 25], [6, 25], [4, 27], [5, 27], [6, 27], [3, 24], [7, 24], [3, 26], [7, 26]].map(([x, y], i) => ({ type: 'trap', x, y, per: 2.2, off: (i % 4) * 0.55 })),
        ...[[14, 14], [16, 15], [18, 14], [24, 15], [26, 14]].map(([x, y], i) => ({ type: 'trap', x, y, per: 2.6, off: i * 0.5 })),
        { type: 'chest', id: 'c_gear_gold', item: 'money', amount: 100, x: 5, y: 26 },
        { type: 'chest', id: 'c_gear_heart', item: 'peachbit', x: 33, y: 5 }
      ],
      exits: [
        { x: 39, y: 14, w: 1, h: 2, to: 'desert', tx: 1, ty: 14, dir: 2 },
        { x: 28, y: 29, w: 2, h: 1, to: 'bellwork', tx: 31, ty: 1, dir: 0 },
        { x: 8, y: 6, w: 2, h: 1, to: 'gearworks', tx: 50, ty: 44, dir: 1 }
      ]
    },












    gearworks: {
      name: 'Gearworks', indoor: true, dungeon: true, tier: 3, bossHp: 90, bossDmg: 4, theme: 'works', ver: 2, spring: [2, 2, 6, 8],
      mobHp: 2, waveMsg: ['The floor opened, and more machines came to life!', 'Clank, clank... The last batch of machines is moving!'],
      build() {
        const m = Dungeon(5, 4);

        const ROOMS = {
          '2,0': [
            '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................'],
          '0,1': [
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w.ww..........ww.w',
            'w.ww..........ww.w',
            'w.................',
            'w.................',
            'w.ww..........ww.w',
            'w.ww..........ww.w',
            'wwwwwww....wwwwwww'],
          '1,1': [
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w..w....ww....w..w',
            'w................w',
            '......w...........',
            '...........w......',
            'w................w',
            'w..w....ww....w..w',
            'wwwwwwwwwwwwwwwwww'],
          '2,1': [
            'wwwwwww....wwwwwww',
            'w................w',
            'w..ww........ww..w',
            'w................w',
            '..................',
            '..................',
            'w................w',
            'w..ww........ww..w',
            'wwwwwww....wwwwwww'],
          '3,1': [
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w..w..........w..w',
            'w.....>>>>>>.....w',
            '..................',
            '..................',
            'w.....<<<<<<.....w',
            'w..w..........w..w',
            'wwwwwwwwwwwwwwwwww'],
          '4,1': [
            'w.w........0000www',
            'www........0000..w',
            'w..........0000..w',
            'w..ww......0000..w',
            '...........0000.jw',
            '...........0000..w',
            'w..ww......0000..w',
            'w..........0000..w',
            'wwwwwww....0000www'],
          '0,2': [
            'wwwwwww....wwwwwww',
            'wwwwwww....wwwwwww',
            'wwwwww%%%%%%wwwwww',
            'wwwwww......wwwwww',
            'wwwwww%%%%%%wwwwww',
            'wwwwww......wwwwww',
            'wwwwww%%%%%%wwwwww',
            'wwwwwww....wwwwwww',
            'wwwwwww....wwwwwww'],
          '1,2': [
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w..ww........ww..w',
            'w................w',
            'w........`........',
            'w.................',
            'w..ww........ww..w',
            'w................w',
            'wwwwwwwwwwwwwwwwww'],
          '2,2': [
            'wwwwwww....wwwwwww',
            'w................w',
            'w..ww........ww..w',
            'w................w',
            '..................',
            '..................',
            'w................w',
            'w..ww........ww..w',
            'wwwwwww....wwwwwww'],
          '3,2': [
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w..ww........ww..w',
            'w................w',
            '.........`.......w',
            '.................w',
            'w..ww........ww..w',
            'w................w',
            'wwwwwwwwwwwwwwwwww'],
          '4,2': [
            'wwwwwwww{{wwwwwwww',
            'wwwwwwww{{wwwwwwww',
            'w......w{{w......w',
            'w......w{{w......w',
            'w.......{{.......w',
            'w.......{{.......w',
            'w......w{{w......w',
            'wwwwwwww{{wwwwwwww',
            'wwwwwwww{{wwwwwwww'],
          '0,3': [
            'wwwwwww....wwwwwww',
            'w................w',
            'w..ww........ww..w',
            'w..ww...ww...ww..w',
            'w.......ww........',
            'w.................',
            'w..ww........ww..w',
            'w................w',
            'wwwwwwwwwwwwwwwwww'],
          '1,3': [
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w.wwwwwwwwwwwwww.w',
            'w.w............w.w',
            '..<<<<<<<<<<<<<...',
            '..<<<<<<<<<<<<<...',
            'w.w............w.w',
            'w.wwwwwwwwwwwwww.w',
            'w................w'],
          '2,3': [
            'wwww..........wwww',
            'w................w',
            'w..ww........ww..w',
            'w................w',
            '..................',
            '..................',
            'w..ww........ww..w',
            'w................w',
            'wwwwwww..u..wwwwww'],
          '3,3': [
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w.ww.ww.ww.ww.ww.w',
            'w................w',
            '..................',
            '..................',
            'w................w',
            'w.ww.ww.ww.ww.ww.w',
            'wwwwwwwwwwwwwwwwww'],
          '4,3': [
            'wwwwwww....wwwwwww',
            'w................w',
            'w..w..........w..w',
            'w................w',
            '.................w',
            '.................w',
            'w................w',
            'w..w..........w..w',
            'wwwwwwwwwwwwwwwwww']
        };
        for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, c); })); }

        m.door(2, 3, 'left').door(1, 3, 'left').door(0, 3, 'up').door(0, 2, 'up').door(0, 1, 'right', 'n').door(1, 1, 'right', '?');
        m.door(2, 3, 'up').door(1, 2, 'right').door(2, 2, 'right').door(2, 1, 'down', 'q');
        m.door(2, 3, 'right', '?').door(3, 3, 'right', 'n').door(4, 3, 'up', 'q').door(4, 2, 'up').door(4, 1, 'left', '/').door(3, 1, 'left', '/').door(2, 1, 'up', 'N');
        return m;
      },
      gears: [
        { lever: [30, 30], on: [[39, 18], [39, 19]], rooms: ['1,3'], msgOn: 'The left ring turned a notch! The red gate opened!', msgOff: 'The left ring turned back! The red gate closed!' },
        { lever: [70, 30], on: [[59, 42], [59, 43]], off: [[60, 18], [60, 19], [80, 18], [80, 19]], rooms: ['4,2', '3,1'], msgOn: 'The right ring turned a notch! The blue gate switched sides!', msgOff: 'The right ring turned back! The blue gate switched back!' }
      ],
      switches: [{ x: 97, y: 18, set: [[82, 15, 'k']], bake: true, msg: 'Clunk! The northwest wall opened!' }],
      ents: [

        R(2, 3, 7, 9, { type: 'sign', text: ['[Gearworks]', 'The whole building is two interlocking gear rings, each with a big lever.', 'The left ring moves the red gates. The right ring moves the blue ones.'] }),
        R(2, 3, 2, 9, { type: 'pot' }), R(2, 3, 17, 9, { type: 'pot' }), R(2, 3, 16, 3, { type: 'puppet' }), R(2, 3, 3, 3, { type: 'puppet' }),

        R(1, 3, 9, 3, { type: 'roller', axis: 'h' }), R(1, 3, 9, 10, { type: 'roller', axis: 'h' }), R(1, 3, 8, 5, { type: 'puppet' }), R(1, 3, 12, 8, { type: 'puppet' }),
        R(1, 3, 4, 5, { type: 'xbow' }), R(1, 3, 15, 8, { type: 'xbow' }),

        R(0, 3, 3, 3, { type: 'xbow', steel: true, face: 0 }), R(0, 3, 16, 3, { type: 'xbow', steel: true, face: 0 }), R(0, 3, 12, 7, { type: 'roller', axis: 'h' }), R(0, 3, 7, 6, { type: 'puppet' }),
        R(0, 3, 3, 9, { type: 'xbow', steel: true, face: 1, wave: 2 }), R(0, 3, 16, 9, { type: 'xbow', steel: true, face: 1, wave: 2 }), R(0, 3, 8, 4, { type: 'kitbot', wave: 2 }), R(0, 3, 12, 6, { type: 'roller', axis: 'h', wave: 2 }),
        R(0, 3, 10, 9, { type: 'chest', id: 'c_gw_k1', item: 'key', clear: true }),

        R(0, 2, 8, 5, { type: 'trap', per: 2.4, off: 0 }), R(0, 2, 11, 7, { type: 'trap', per: 2.4, off: 1.2 }), R(0, 2, 11, 3, { type: 'pot' }),

        R(0, 1, 10, 6, { type: 'roller', axis: 'h' }), R(0, 1, 5, 5, { type: 'roller', axis: 'v' }), R(0, 1, 14, 8, { type: 'puppet' }), R(0, 1, 13, 3, { type: 'xbow' }),
        R(0, 1, 16, 3, { type: 'trap', per: 2.4, off: 0 }), R(0, 1, 17, 4, { type: 'trap', per: 2.4, off: 1.2 }),

        R(1, 1, 5, 4, { type: 'puppet' }), R(1, 1, 14, 4, { type: 'puppet' }), R(1, 1, 5, 9, { type: 'puppet' }), R(1, 1, 14, 9, { type: 'puppet' }), R(1, 1, 16, 6, { type: 'gongman' }),
        R(1, 1, 4, 6, { type: 'trap', per: 2.4, off: 0 }), R(1, 1, 4, 7, { type: 'trap', per: 2.4, off: 1.2 }),

        R(2, 1, 3, 3, { type: 'xbow' }), R(2, 1, 16, 3, { type: 'xbow' }), R(2, 1, 10, 8, { type: 'puppet' }), R(2, 1, 10, 4, { type: 'marionette' }),
        R(2, 1, 6, 8, { type: 'kitbot', wave: 2 }), R(2, 1, 13, 8, { type: 'puppet', wave: 2 }), R(2, 1, 9, 3, { type: 'roller', axis: 'h', wave: 2 }),

        R(3, 1, 6, 4, { type: 'kitbot' }), R(3, 1, 14, 4, { type: 'puppet' }), R(3, 1, 13, 8, { type: 'marionette' }), R(3, 1, 3, 9, { type: 'xbow' }),
        R(3, 1, 9, 3, { type: 'roller', axis: 'h', wave: 2 }), R(3, 1, 9, 9, { type: 'roller', axis: 'h', wave: 2 }), R(3, 1, 5, 6, { type: 'marionette', wave: 2 }), R(3, 1, 14, 7, { type: 'marionette', wave: 2 }), R(3, 1, 12, 7, { type: 'kitbot', wave: 2 }),
        R(3, 1, 10, 6, { type: 'chest', id: 'c_gw_bk', item: 'bigkey', clear: true }),

        R(4, 1, 5, 6, { type: 'puppet' }), R(4, 1, 8, 3, { type: 'xbow' }), R(4, 1, 10, 4, { type: 'kitbot' }), R(4, 1, 8, 6, { type: 'marionette' }), R(4, 1, 3, 9, { type: 'xbow' }), R(4, 1, 7, 9, { type: 'trap', per: 2.4, off: 0 }), R(4, 1, 10, 7, { type: 'trap', per: 2.4, off: 1.2 }),

        R(1, 2, 7, 5, { type: 'roller', axis: 'v' }), R(1, 2, 12, 7, { type: 'roller', axis: 'v' }), R(3, 2, 7, 5, { type: 'roller', axis: 'v' }), R(3, 2, 12, 7, { type: 'roller', axis: 'v' }),
        R(2, 2, 3, 9, { type: 'pot' }), R(2, 2, 16, 9, { type: 'pot' }),

        R(4, 2, 3, 6, { type: 'chest', id: 'c_gw_k2', item: 'key' }),
        R(4, 2, 16, 4, { type: 'xbow' }), R(4, 2, 14, 7, { type: 'puppet' }), R(4, 2, 5, 8, { type: 'marionette' }), R(4, 2, 5, 4, { type: 'kitbot' }),
        R(4, 2, 7, 6, { type: 'trap', per: 2.4, off: 0 }), R(4, 2, 7, 7, { type: 'trap', per: 2.4, off: 1.2 }),

        R(3, 3, 9, 3, { type: 'roller', axis: 'h' }), R(3, 3, 12, 8, { type: 'roller', axis: 'h' }), R(3, 3, 6, 6, { type: 'roller', axis: 'v' }), R(3, 3, 15, 6, { type: 'kitbot' }), R(3, 3, 17, 3, { type: 'xbow' }),
        R(3, 3, 13, 6, { type: 'trap', per: 2.4, off: 0 }), R(3, 3, 13, 7, { type: 'trap', per: 2.4, off: 1.2 }),

        R(4, 3, 5, 4, { type: 'puppet' }), R(4, 3, 16, 9, { type: 'puppet' }), R(4, 3, 13, 6, { type: 'marionette' }), R(4, 3, 7, 6, { type: 'roller', axis: 'v' }),
        R(4, 3, 16, 3, { type: 'xbow', wave: 2 }), R(4, 3, 3, 9, { type: 'xbow', wave: 2 }), R(4, 3, 10, 4, { type: 'kitbot', wave: 2 }), R(4, 3, 14, 6, { type: 'puppet', wave: 2 }),
        R(4, 3, 10, 6, { type: 'chest', id: 'c_gw_ring', item: 'ring', clear: true }),

        R(2, 0, 10, 5, { type: 'boss', kind: 'mecha', name: 'Wooden General' }),
        ...[[4, 4], [15, 4], [4, 9], [15, 9], [7, 7], [12, 7]].map(([x, y]) => R(2, 0, x, y, { type: 'trap', man: true })),
        R(2, 0, 10, 2, { type: 'chest', id: 'c_gw_cloud', item: 'jindou', clear: true }),
        R(2, 0, 2, 2, { type: 'pot' }), R(2, 0, 17, 2, { type: 'pot' }), R(2, 0, 2, 10, { type: 'pot' }), R(2, 0, 17, 10, { type: 'pot' })
      ],
      exits: [{ x: 50, y: 46, w: 1, h: 1, to: 'gearcity', tx: 8, ty: 7, dir: 0 }]
    },




    skyway: {
      name: 'Cloudsea Path', theme: 'sky', sky: true,
      build() {
        const m = M(40, 30, ';');
        m.rect(15, 23, 10, 6, '.').rect(19, 23, 2, 6, '_');
        m.rect(19, 18, 2, 5, '_').rect(19, 19, 2, 3, ':');
        m.rect(13, 11, 14, 7, '.').rect(13, 14, 14, 2, '_').rect(19, 11, 2, 7, '_');
        m.rect(15, 7, 10, 4, '.').rect(19, 7, 2, 4, '_');
        m.rect(11, 1, 18, 4, 'R').rect(11, 5, 18, 2, 'H').put(19, 6, 'D').put(20, 6, 'D').put(19, 7, 'Z').put(20, 7, 'Z');
        m.rect(1, 10, 7, 8, '.').rect(8, 13, 5, 2, ':').rect(3, 13, 5, 2, '_');
        m.rect(29, 9, 10, 9, '.').rect(29, 14, 7, 2, '_');
        m.rect(33, 6, 2, 3, ':').rect(31, 2, 7, 4, '.');
        m.rect(9, 24, 6, 2, ':').rect(3, 22, 4, 5, '.');
        m.rect(7, 24, 2, 2, ';');
        m.put(3, 12, 'U').put(36, 11, 'U');
        for (const [x, y] of [[16, 26], [23, 13], [5, 16], [33, 16]]) m.put(x, y, 'o');
        return m;
      },
      lamps: [{ need: [[3, 12], [36, 11]], set: [[19, 7, '_'], [20, 7, '_']], msg: 'Both sky lamps are lit. The slab sealing the palace gate slid aside!' }],
      ents: [
        { type: 'cloudpad', x: 19.5, y: 27, to: 'hub', tx: 19, ty: 5, dir: 0 },
        { type: 'sign', x: 17, y: 24, text: ['[Cloudsea Path]', 'There are gaps in the clouds. One wrong step and you fall into the sea of clouds!'] },
        { type: 'sign', x: 17, y: 9, text: ['[Cloud Palace]', 'Two slabs seal the gate. They will only move when both sky lamps are lit.'] },
        { type: 'tsoldier', x: 16, y: 12 }, { type: 'cloudram', x: 23, y: 12 }, { type: 'tsoldier', x: 5, y: 11 }, { type: 'cloudram', x: 33, y: 11 },
        { type: 'cloudbeast', x: 10, y: 8 }, { type: 'cloudbeast', x: 28, y: 21 }, { type: 'cloudbeast', x: 22, y: 9 },
        { type: 'tiangou', x: 8, y: 20 }, { type: 'mirrorboy', x: 31, y: 5 }, { type: 'lamb', x: 23.4, y: 26.2, solid: true, face: 0 },
        { type: 'chest', id: 'c_sky_heart', item: 'peachbit', x: 4, y: 24 },
        { type: 'chest', id: 'c_sky_gold', item: 'money', amount: 150, x: 34, y: 3 }
      ],
      exits: [{ x: 19, y: 6, w: 2, h: 1, to: 'cloudpalace', tx: 70, ty: 44, dir: 1 }]
    },










    cloudpalace: {
      name: 'Cloud Palace', indoor: true, dungeon: true, tier: 3, bossHp: 98, bossDmg: 4, theme: 'heaven', sky: true, ver: 2, spring: [3, 2, 13, 6], cool: true,
      storms: ['6,1'], tide: { '1,0': [5.2, 2, 'x', 1] }, darkRooms: { '0,3': 0.9, '0,4': 0.96, '1,4': 0.9 },
      stands: [[64, 28], [75, 28], [64, 33], [75, 33], [14, 15], [134, 15], [34, 51], [114, 51]],
      build() {
        const m = Dungeon(7, 5);


        const ROOMS = {
          '3,3': [
            'wwww..........wwww', 'w................w', 'w..w..........w..w', 'w................w', '..................', '..................', 'w..w..........w..w', 'w;;............;;w', 'w;;;;;;..u..;;;;;w'],
          '3,2': [
            'wwwwwww....wwwwwww', 'w................w', 'w..8..........8..w', 'w................w', 'w;;............;;w', 'w;;............;;w', 'w................w', 'w..8..........8..w', 'wwwwwww....wwwwwww'],
          '3,1': [
            'wwwwwww....wwwwwww', 'w;;............;;w', 'w;;..w......w..;;w', 'w;;............;;w', 'w;;............;;w', 'w;;..w......w..;;w', 'w;;............;;w', 'w;;............;;w', 'wwwwwww....wwwwwww'],
          '3,0': [
            ';;..............;;', ';;..............;;', '..................', '..................', '..................', '..................', '..................', ';;..............;;', ';;..............;;'],
          '2,3': [
            'wwwwwwwwwwwwwwwwww', 'w;;;;............w', 'w;;;;............w', 'w................w', 'w.................', 'w.................', 'w................w', 'w;;;;............w', 'w;;;;............w'],
          '4,3': [
            'wwwwwwwwwwwwwwwwww', 'w............;;;;w', 'w............;;;;w', 'w................w', '.................w', '.................w', 'w................w', 'w............;;;;w', 'w............;;;;w'],
          '0,0': [
            'wwwwwwwwwwwwwwwwww', 'w.........I~~~ll.w', 'w..ww.....I~~~ll.w', 'w.........I~~~ll.w', 'w.........I~~~ll..', 'w.........I~~~ll..', 'w..ww.....I~~~ll.w', 'w.........I~~~ll.w', 'wwwwwww....wwwwwww'],
          '1,0': [
            'wwwwwwwwwwwwwwwwww', 'w..55555555555...w', 'w..5555..55555...w', 'w..5555..55..5...w', '...55555555..5...w', '...55555555555...w', 'w..5555..55555...w', 'w..5555..55555...w', 'wwwwwwwwwwwwwwwwww'],
          '0,1': [
            'wwwwwww....wwwwwww', 'w............8...w', 'w..;;........;;..w', 'w................w', 'w................w', 'w................w', 'w..;;........;;..w', 'w................w', 'wwwwwwwwwwwwwwwwww'],
          '5,0': [
            'wwwwwwwwwwwwwwwwww', 'w..........llll.ew', 'w..e.......llll..w', 'w..........llll..w', 'w..........llll...', 'w..........llll...', 'w..........llll..w', 'w..........llll..w', 'wwwwwwwwwwwwwwwwww'],
          '6,0': [
            'wwwwwwwwwwwwwwwwww', 'w;;;;;;;;;;;;;;..w', 'w;;;;;;;;;;::::..w', 'w;;;;;;;;;;:;;;;;w', '....::::::::;;;;;w', '...;;;;:;;;;;;;;;w', 'w..;;;;:;;;;;;;;;w', 'w;;;;;;:;;;;;;;;;w', 'w;;;;;;...;;;;;;;w'],
          '6,1': [
            'wwwwwww....wwwwwww', 'w............8...w', 'w..;;e......e;;..w', 'w................w', 'w................w', 'w................w', 'w..;;e......e;;..w', 'w................w', 'wwwwwwwwwwwwwwwwww'],
          '0,3': [
            'wwwwwwwwwwwwwwwwww', 'w................w', 'w..w..........w..w', 'w................w', 'wwwwwwwMMwwwwwwwww', 'w................w', 'w..w..........w..w', 'wwwwwwwwQQwwwwwwww', 'wwwwwww....wwwwwww'],
          '0,4': [
            'wwwwwww....wwwwwww', 'w.......w........w', 'w.wwww..w..wwwww.w', 'w.w.....w......w.w', 'w.w.wwwwwwww.w.w..', 'w.w........w.w.w..', 'w.wwwwwwww.w.www.w', 'w..........w.....w', 'wwwwwwwwwwwwwwwwww'],
          '1,4': [
            'wwwwwwwwwwwwwwwwww', 'w............8...w', 'w..V..........V..w', 'w................w', '.................w', '.................w', 'w................w', 'w..V..........V..w', 'wwwwwwwwwwwwwwwwww'],
          '6,3': [
            'wwwwwwwwwwwwwwwwww', 'w................w', 'w..w..........w..w', 'w................w', 'wwwwwwwwwwwwwwAAAw', 'w..<<<<<<<<<<<...w', 'w..<<<<<<<<<<<...w', 'wwwwwww%%%%wwwwwww', 'wwwwwww....wwwwwww'],
          '6,4': [
            'wwwwwww....wwwwwww', 'w..........&&&&www', 'w..pp......&&&&www', 'w..pp......&&&&www', '...........&&&&a.w', '...........&&&&www', 'w..pp......&&&&www', 'w..pp......&&&&www', 'wwwwwwwwwwwwwwwwww'],
          '5,4': [
            'wwwwwwwwwwwwwwwwww', 'w............8...w', 'w................w', 'w................w', 'w.................', 'w.................', 'w................w', 'w................w', 'wwwwwwwwwwwwwwwwww']
        };
        for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, c); })); }

        m.door(3, 3, 'up').door(3, 3, 'left').door(3, 3, 'right').door(3, 2, 'up', '!').door(3, 1, 'up', 'q');
        m.door(0, 0, 'right').door(0, 0, 'down', 'n').door(5, 0, 'right', 'm').door(6, 0, 'down', 'n');
        m.door(0, 3, 'down').door(0, 4, 'right', 'n').door(6, 3, 'down').door(6, 4, 'left', 'n');
        return m;
      },
      posts: [{ need: [[104, 4], [117, 3]], set: [[119, 6, 'k'], [119, 7, 'k']], msg: 'Both lightning rods are charged. The east thunder gate opened!' }],

      mechs: [
        { need: [['f', 'sl_cloudpalace_1']], set: [[64, 28, '9'], [14, 15, '9']] },
        { need: [['f', 'sl_cloudpalace_2']], set: [[75, 28, '9'], [134, 15, '9']] },
        { need: [['f', 'sl_cloudpalace_3']], set: [[64, 33, '9'], [34, 51, '9']] },
        { need: [['f', 'sl_cloudpalace_4']], set: [[75, 33, '9'], [114, 51, '9']] },
        { need: [['f', 'sl_cloudpalace_1'], ['f', 'sl_cloudpalace_2'], ['f', 'sl_cloudpalace_3'], ['f', 'sl_cloudpalace_4']], set: [[69, 25, 'k'], [70, 25, 'k']],
          msg: 'All four seals are broken. The stone gate north of the great hall opened!', wait: 'Seal broken! ({n}/{N}) One of the great hall\'s seal altars lit up.' }
      ],
      ents: [

        R(3, 3, 7, 8, { type: 'sign', text: ['[Cloud Palace]', 'Each of the four outer isles holds a seal.', 'Break all four to open the sky stairs north of the great hall.'] }),
        R(3, 3, 2, 3, { type: 'pot' }), R(3, 3, 17, 3, { type: 'pot' }),


        { type: 'cloudpad', x: 46, y: 39, warp: [5, 9, 3], msg: 'NW Isle: Fire & Ice' }, { type: 'cloudpad', x: 46, y: 45, warp: [4, 39, 3], msg: 'SW Isle: Phantom Halls' },
        R(2, 3, 9, 3, { type: 'sign', text: ['North platform: NW Isle', 'South platform: SW Isle'] }),
        R(2, 3, 12, 7, { type: 'cloudbeast' }), R(2, 3, 16, 9, { type: 'pot' }),

        { type: 'cloudpad', x: 93, y: 39, warp: [105, 9, 3], msg: 'NE Isle: Stormclouds' }, { type: 'cloudpad', x: 93, y: 45, warp: [124, 39, 3], msg: 'SE Isle: Machines' },
        R(4, 3, 10, 3, { type: 'sign', text: ['North platform: NE Isle', 'South platform: SE Isle'] }),
        R(4, 3, 7, 7, { type: 'cloudram' }), R(4, 3, 3, 9, { type: 'pot' }),

        { type: 'cloudpad', x: 3, y: 9, warp: [48, 39, 3], msg: 'West Wing' },
        R(0, 0, 7, 6, { type: 'salamander' }), R(0, 0, 8, 3, { type: 'firebat' }),

        R(1, 0, 16, 6, { type: 'chest', id: 'c_cp_k1', item: 'key' }),
        R(1, 0, 16, 3, { type: 'firebat' }), R(1, 0, 17, 8, { type: 'magma' }),

        R(0, 1, 10, 7, { type: 'boss', kind: 'crow', name: 'Phantom Fire Crow King', guard: 'sl_cloudpalace_1', hp: 30 }),
        R(0, 1, 3, 3, { type: 'pot', give: 'orb' }), R(0, 1, 17, 3, { type: 'pot', give: 'orb' }),

        { type: 'cloudpad', x: 103, y: 9, warp: [91, 39, 2], msg: 'East Wing' },
        R(5, 0, 7, 6, { type: 'stormlet' }), R(5, 0, 6, 3, { type: 'stormlet' }),

        R(6, 0, 16, 3, { type: 'chest', id: 'c_cp_k2', item: 'key' }), R(6, 0, 16, 4, { type: 'tiangou' }),

        R(6, 1, 10, 7, { type: 'boss', kind: 'drum', name: 'Phantom Thunder Drummer', guard: 'sl_cloudpalace_2', hp: 22 }),
        R(6, 1, 3, 3, { type: 'pot', give: 'orb' }), R(6, 1, 17, 3, { type: 'pot', give: 'orb' }),

        { type: 'cloudpad', x: 2, y: 39, warp: [48, 45, 3], msg: 'West Wing' },
        R(0, 3, 12, 4, { type: 'lanternghost' }), R(0, 3, 13, 8, { type: 'skeleton' }), R(0, 3, 5, 8, { type: 'wisp' }),

        R(0, 4, 4, 7, { type: 'chest', id: 'c_cp_k3', item: 'key' }),
        R(0, 4, 12, 5, { type: 'ghost' }), R(0, 4, 6, 9, { type: 'lanternghost' }),

        R(1, 4, 10, 7, { type: 'boss', kind: 'general', name: 'Phantom Jiangshi General', guard: 'sl_cloudpalace_3', hp: 22 }),
        R(1, 4, 3, 3, { type: 'pot', give: 'orb' }), R(1, 4, 17, 3, { type: 'pot', give: 'orb' }),

        { type: 'cloudpad', x: 122, y: 39, warp: [91, 45, 2], msg: 'East Wing' },
        R(6, 3, 10, 4, { type: 'puppet' }), R(6, 3, 17, 3, { type: 'xbow' }), R(6, 3, 16, 8, { type: 'mirrorboy' }),

        R(6, 4, 17, 6, { type: 'chest', id: 'c_cp_k4', item: 'key' }), R(6, 4, 6, 6, { type: 'chest', id: 'c_cp_heart', item: 'peachbit', pure: true }),
        R(6, 4, 4, 4, { type: 'leech' }), R(6, 4, 8, 8, { type: 'frog' }), R(6, 4, 9, 5, { type: 'mud' }),

        R(5, 4, 10, 7, { type: 'boss', kind: 'mecha', name: 'Phantom Wooden General', guard: 'sl_cloudpalace_4', hp: 22 }),
        ...[[4, 4], [15, 4], [4, 9], [15, 9], [7, 7], [12, 7]].map(([x, y]) => R(5, 4, x, y, { type: 'trap', man: true })),
        R(5, 4, 2, 3, { type: 'pot', give: 'orb' }), R(5, 4, 17, 9, { type: 'pot', give: 'orb' }),

        R(3, 1, 10, 3, { type: 'chest', id: 'c_cp_gold', item: 'money', amount: 100, clear: true }),
        R(3, 1, 6, 6, { type: 'tsoldier' }), R(3, 1, 13, 6, { type: 'tsoldier' }), R(3, 1, 10, 4, { type: 'tsoldier' }),
        R(3, 1, 5, 4, { type: 'cloudbeast', wave: 2 }), R(3, 1, 14, 4, { type: 'cloudbeast', wave: 2 }), R(3, 1, 10, 5, { type: 'tiangou', wave: 2 }),
        R(3, 1, 10, 6, { type: 'mirrorboy', wave: 3 }), R(3, 1, 7, 8, { type: 'cloudram', wave: 3 }), R(3, 1, 13, 8, { type: 'tsoldier', wave: 3 }),

        R(3, 0, 10, 5, { type: 'boss', kind: 'demon', name: 'Lord Mirage' }),
        R(3, 0, 4, 2, { type: 'pot' }), R(3, 0, 15, 2, { type: 'pot' }), R(3, 0, 4, 10, { type: 'pot' }), R(3, 0, 15, 10, { type: 'pot' })
      ],
      exits: [{ x: 70, y: 46, w: 1, h: 1, to: 'skyway', tx: 19, ty: 8, dir: 0 }]
    }
  };

  for (const d of Object.values(G.maps)) if (d.dungeon) d.ents.push(R(...(d.spring || [1, 2, 13, 9]), { type: 'spring' }));


  const DUN_ITEMS = {
    cellar: { dmap: [1, 0, 15, 3], compass: [0, 1, 9, 9, true] },
    palace: { dmap: [0, 1, 9, 6], compass: [2, 2, 11, 9, true] },
    lavacave: { dmap: [3, 3, 10, 5], compass: [2, 2, 5, 3] },
    icepalace: { dmap: [0, 2, 14, 4], compass: [3, 2, 17, 9] },
    tomb: { dmap: [0, 1, 3, 4], compass: [0, 3, 17, 2] },
    sandcity: { dmap: [2, 2, 9, 6], compass: [4, 2, 17, 10] },
    tower: { dmap: [4, 2, 16, 3], compass: [5, 2, 16, 9] },
    bogcave: { dmap: [0, 2, 15, 3], compass: [0, 3, 1, 6] },
    gearworks: { dmap: [0, 1, 17, 3], compass: [4, 1, 2, 2] },
    cloudpalace: { dmap: [2, 3, 16, 3], compass: [4, 3, 3, 3] }
  };
  for (const [k, d] of Object.entries(G.maps)) if (d.dungeon) {
    const o = DUN_ITEMS[k] || { dmap: [1, 1, 17, 2], compass: [2, 1, 17, 10] };
    for (const [item, id] of [['dmap', 'dmap'], ['compass', 'cmp']]) { const [rx, ry, x, y, clear] = o[item]; d.ents.push(R(rx, ry, x, y, Object.assign({ type: 'chest', id: 'c_' + k + '_' + id, item }, clear ? { clear: true } : {}))); }
  }
})();

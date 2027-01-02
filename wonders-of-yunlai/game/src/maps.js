'use strict';
// 地圖用程式建構（原創配置）。圖塊代號見 gfx.js。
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

  // ── 迷宮：由一格格「房間」拼成，每個房間 20x12 格，剛好一個畫面 ──
  // 房間內：第 0、1 列是上牆（看得到牆面），第 11 列是下牆，第 0、19 行是左右牆；地板是 x 1～18、y 2～10
  // 房間之間用「通道」相連：通道會把兩個房間之間的牆打通（上下通道寬 2 格、在 x 9～10；左右通道高 2 格、在 y 6～7）
  // 通道上可以放門：n 小鑰匙門、N 魔王大門、h 柵門（進房間會關上，打倒房間裡所有妖怪才打開）；門算在 room 參數那個房間
  const RW = 20, RH = 12;
  G.ROOM = { w: RW, h: RH };
  function Dungeon(cols, rows) {
    const m = M(cols * RW, rows * RH, 'w');
    m.room = (rx, ry) => m.rect(rx * RW + 1, ry * RH + 2, RW - 2, RH - 3, 'k');
    m.at = (rx, ry, x, y, c) => m.put(rx * RW + x, ry * RH + y, c);
    m.box = (rx, ry, x, y, w, h, c) => m.rect(rx * RW + x, ry * RH + y, w, h, c);
    m.crack = (rx, ry, side) => { m.door(rx, ry, side); const X = rx * RW, Y = ry * RH; // 裂牆：整條通道（兩邊房間的牆）都是裂石，從哪一邊都炸得開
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
  // 迷宮裡的物件座標用「房間＋房間內座標」寫，比較好讀：R(rx, ry, x, y, 其他屬性)
  const R = (rx, ry, x, y, o) => Object.assign({ x: rx * RW + x, y: ry * RH + y }, o);
  // 荒墳坡的妖怪位置（建地圖時把這些格子清空，免得卡在樹或墳裡）
  const GRAVE_FOES = [['zombie', 10, 10], ['lanternghost', 8, 6], ['skeleton', 25, 10], ['paperdoll', 16, 9], ['zombie', 28, 14], ['lanternghost', 30, 5], ['paperdoll', 12, 25], ['ghosthand', 24, 18],
    ['zombie', 14, 17], ['paperdoll', 34, 15], ['skeleton', 37, 12], ['ghosthand', 9, 16]];
  // 蜃氣沙漠的妖怪（一樣在建地圖時把格子清空）
  const DESERT_FOES = [['sandworm', 15, 9], ['sandworm', 21, 17], ['sandworm', 12, 23], ['scorpion', 19, 13], ['scorpion', 12, 26], ['scorpion', 25, 11],
    ['vulture', 15, 4], ['sandfox', 19, 26], ['sandfox', 17, 6], ['mirage', 17, 12], ['mirage', 25, 27], ['twister', 18, 16], ['twister', 24, 13]];
  // 鳴雷山的妖怪（一樣在建地圖時把格子清空）
  const MOUNT_FOES = [['boltkid', 12, 13], ['tbird', 30, 19], ['tbird', 25, 4], ['guard', 9, 18], ['guard', 26, 11], ['guard', 13, 5], ['boltkid', 32, 12], ['ballspark', 13, 19], ['stormlet', 4, 14], ['twister', 6, 18], ['stormlet', 35, 19]];
  // 幽影沼澤的妖怪（一樣在建地圖時把格子清空；遊魂飄在毒沼上也沒關係）
  const SWAMP_FOES = [['webspider', 5, 9], ['leech', 20, 8], ['webspider', 31, 12], ['frog', 35, 16], ['mud', 6, 20], ['leech', 19, 22], ['mud', 36, 12], ['mud', 33, 27], ['shroom', 3, 5], ['shroom', 25, 9], ['shroom', 16, 4], ['shroom', 37, 17], ['ghost', 30, 17], ['leech', 11, 20]];
  // 千機城的妖怪（一樣在建地圖時把格子清空）：第 4 個是另外的設定（滾輪滾的方向 h 左右、v 上下；謎題用的 keep 打不壞，解開之後才跟一般的一樣）
  //   東邊大街：銅哨兵守著，趁它敲鑼的時候從一根煙囪跑到下一根；北邊通道盡頭：把機關弩打得轉向，讓它往下射開關；池塘西岸：把木人的發條打得倒轉，讓它去踩重踩板
  const MECH_FOES = [['gongman', 30, 13], ['xbow', 26, 2, { face: 2, hold: true, keep: 'sw_gearcity_26_10' }], ['puppet', 11, 20, { keep: 'pl_gearcity0', area: [9, 18, 15, 28] }],
    ['puppet', 26, 17], ['puppet', 16, 17], ['puppet', 6, 17], ['puppet', 33, 20], ['xbow', 14, 7], ['xbow', 27, 22], ['marionette', 4, 10], ['marionette', 36, 20],
    ['roller', 18, 11, { axis: 'h' }], ['roller', 34, 26, { axis: 'h' }], ['kitbot', 17, 8], ['kitbot', 32, 24]];

  // ── 魚種（釣魚系統）──
  // spot：在哪種水域出現（地圖的 fishSpot）；w：出現權重；val：賣價（0 = 賣不掉）；size：長度範圍（公分；畫面上用 G.cun 換成寸）
  // pow：力氣（越大越難收線）；win：上鉤後可以拉竿的秒數；col：[身體色, 腹部／點綴色]；fin：鰭的顏色
  // cond：要符合條件才會出現（rain：下雨的時候；boss_palace：打倒鯰魚大王之後）；圖鑑一頁 8 種，照這裡的順序；前 8 種是第一頁（金魚鉤看這一頁）
  G.cun = v => Math.max(1, Math.round(v * 0.3)); // 公分換成寸（畫面上魚的長度）
  G.fish = {
    crucian: { name: '小鯽魚', spot: 'pond', w: 50, val: 3, size: [8, 16], pow: 0.8, win: 0.8, col: ['#9aa3ad', '#dfe4ea'], fin: '#7d8792' },
    goldfish: { name: '金魚', spot: 'pond', w: 25, val: 6, size: [6, 12], pow: 0.7, win: 0.6, col: ['#ff8a2a', '#ffd23a'], fin: '#ffb060' },
    koi: { name: '錦鯉', spot: 'pond', w: 9, val: 20, size: [30, 60], pow: 1.35, win: 0.55, col: ['#f4f4f4', '#e23a2c'], fin: '#f4f4f4', rare: true },
    sandal: { name: '破草鞋', spot: 'pond', w: 16, val: 1, size: [22, 26], pow: 0.3, win: 0.9, col: ['#c9a86a', '#8a6a3a'] },
    grass: { name: '草魚', spot: 'river', w: 45, val: 4, size: [30, 60], pow: 1.0, win: 0.75, col: ['#8aa05a', '#e0e0b0'], fin: '#6a8040' },
    catfish: { name: '大鯰魚', spot: 'river', w: 24, val: 10, size: [50, 110], pow: 1.55, win: 0.65, col: ['#5a5048', '#c8b8a0'], fin: '#463e38' },
    redscale: { name: '赤鱗鯉', spot: 'river', w: 7, val: 30, size: [40, 85], pow: 1.9, win: 0.5, col: ['#e0402c', '#ffd23a'], fin: '#ffd23a', rare: true },
    clam: { name: '河蚌', spot: 'river', w: 24, val: 7, size: [8, 15], pow: 0.4, win: 0.9, col: ['#6a7a9a', '#d8e0f0'] },
    rainbow: { name: '虹紋魚', spot: 'pond', w: 10, val: 18, size: [20, 40], pow: 1.1, win: 0.6, col: ['#6a9ac8', '#eef4ff'], fin: '#a088c8', rare: true, cond: 'rain' },
    goldcat: { name: '金鬚鯰', spot: 'river', w: 8, val: 40, size: [60, 120], pow: 1.8, win: 0.5, col: ['#c8a03a', '#f4e4b0'], fin: '#9a7424', rare: true, cond: 'boss_palace' },
    icetrout: { name: '冰鱒', spot: 'frost', w: 45, val: 5, size: [20, 45], pow: 1.0, win: 0.75, col: ['#7aa4c0', '#eef6fa'], fin: '#6a90a8' },
    icefish: { name: '冰魚', spot: 'frost', w: 35, val: 6, size: [8, 16], pow: 0.5, win: 0.85, col: ['#bcdce8', '#f4fbff'], fin: '#a8cadc' },
    sturgeon: { name: '寒潭鱘', spot: 'frost', w: 8, val: 45, size: [80, 160], pow: 2.0, win: 0.45, col: ['#56687a', '#d0d8e0'], fin: '#465664', rare: true },
    snakehead: { name: '鱧魚', spot: 'canal', w: 45, val: 6, size: [30, 70], pow: 1.2, win: 0.7, col: ['#56643e', '#d0cca0'], fin: '#465232' },
    eel: { name: '黑鰻', spot: 'canal', w: 30, val: 7, size: [40, 90], pow: 1.3, win: 0.6, col: ['#3c3c4c', '#8a8a9c'], fin: '#2e2e3a' },
    gearfish: { name: '銅機關魚', spot: 'canal', w: 8, val: 38, size: [20, 30], pow: 1.6, win: 0.5, col: ['#c49a40', '#ecdca4'], fin: '#9a7428', rare: true },
    sandloach: { name: '沙鰍', spot: 'oasis', w: 45, val: 4, size: [10, 22], pow: 0.8, win: 0.75, col: ['#c49a5c', '#f6e8c8'], fin: '#a87c44' },
    moonfish: { name: '月牙魚', spot: 'oasis', w: 28, val: 7, size: [15, 32], pow: 1.15, win: 0.65, col: ['#8c9cc0', '#f2f4fc'], fin: '#d8b860' },
    liuli: { name: '琉璃鯉', spot: 'oasis', w: 8, val: 32, size: [35, 70], pow: 1.75, win: 0.5, col: ['#189c9c', '#b8f0dc'], fin: '#2c6cc0', rare: true },
    camelbell: { name: '舊駝鈴', spot: 'oasis', w: 19, val: 1, size: [9, 14], pow: 0.35, win: 0.9, col: ['#b07c3c', '#58a088'] }
  };
  G.fishSpots = { pond: '雲來鎮池塘', river: '赤沙河', frost: '寒霜嶺的寒潭', canal: '千機城的水道', oasis: '胡楊驛的月牙湖' };

  // 小鎮用的：keep 先佔住不長樹的地方，grow 灑樹再換回草地，room 蓋一間室內（20×12，門口固定在 (10,10)）
  const keep = (m, L) => L.forEach(([x, y, w, h]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m.g[j] && m.g[j][i] === '.') m.put(i, j, ','); });
  const grow = (m, L) => { L.forEach(q => m.scatter(...q)); m.g.forEach(r => r.forEach((c, i) => { if (c === ',') r[i] = '.'; })); return m; };
  // path：沿著幾個點畫一條 w 格寬的路（斜的也行，只蓋在空地上）；blob：邊緣彎彎的一塊（湖、廣場）；house：nR 排屋頂＋2 排牆，door 是門在第幾格（不寫就是不開門的倉房）
  const path = (m, c, w, L) => { for (let k = 1; k < L.length; k++) { const [x0, y0] = L[k - 1], [x1, y1] = L[k], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const X = Math.round(x0 + (x1 - x0) * i / n), Y = Math.round(y0 + (y1 - y0) * i / n), pY = i ? Math.round(y0 + (y1 - y0) * (i - 1) / n) : Y; if (w === 1 && pY !== Y && x0 !== x1 && '.,'.includes(m.g[pY][X])) m.put(X, pY, c); for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) if (m.g[Y + b] && '.,TE#bo'.includes(m.g[Y + b][X + a]) && (X + a > 0 && X + a < m.w - 1 && Y + b > 0 && Y + b < m.h - 1 || k === 1 && i === 0 || k === L.length - 1 && i === n)) m.put(X + a, Y + b, c); } } return m; };
  const blob = (m, c, cx, cy, rx, ry, s = 0) => { for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, a = Math.atan2(v, u); if (Math.hypot(u, v) < 1 + 0.06 * Math.sin(a * 3 + s) + 0.04 * Math.sin(a * 5 + s * 2)) m.put(x, y, c); } return m; };
  const house = (m, x, y, w, nR, door) => { m.rect(x, y, w, nR, 'R').rect(x, y + nR, w, 2, 'H'); if (door != null) m.put(x + door, y + nR + 1, 'D'); return m; };
  const room = (name, to, tx, ty, fn, decor, ents) => ({ name, theme: 'shop', indoor: true, build() { const m = M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W'); fn(m); return m.put(10, 10, '^'); }, decor, ents, exits: [{ x: 10, y: 10, w: 1, h: 1, to, tx, ty, dir: 0 }] });
  // 支線「六鄉燈會」：東西出不出現看任務做到哪（quests.js 記在 flags：s_代號 1＝進行中、2＝完成）
  const on = id => f => f['s_' + id] === 1, done = id => f => f['s_' + id] === 2, not = fn => f => !fn(f), and = (...a) => f => a.every(q => q(f)), flag = k => f => !!f[k];
  // 物品：武器打得到的（gather）和撿得到的（qpick）；拿到就記在 flags
  const gather = (k, id, x, y, q, when) => ({ type: 'gather', k, id, x, y, q, when });

  G.maps = {
    // ── 樞紐：雲來鎮 ──
    hub: {
      name: '雲來鎮', fishSpot: 'pond',
      build() {
        const m = M(40, 30, '.').frame('T');
        m.rect(1, 14, 39, 2, '_').rect(19, 6, 2, 24, '_').rect(18, 2, 4, 4, '_');            // 北邊的盡頭：登雲台
        m.rect(15, 11, 10, 8, 'P').put(16, 12, 'Y').put(23, 12, 'Y').put(16, 17, 'Y').put(23, 17, 'Y');
        m.put(14, 13, 'L').put(25, 13, 'L').put(14, 16, 'L').put(25, 16, 'L');
        house(m, 8, 3, 6, 2, 2); path(m, '_', 1, [[10, 7], [10, 9], [8, 11], [8, 13]]);                  // 射箭館：小小一間，縮在廣場後面的坡上
        house(m, 31, 2, 5, 2); m.rect(30, 6, 7, 1, 'f');                                             // 民宅（不開門）
        house(m, 29, 8, 7, 2, 3); m.rect(32, 12, 1, 2, '_');                                         // 雜貨鋪：就開在大街邊
        blob(m, '~', 30.5, 21, 4.6, 2.9, 1);                                                          // 池塘
        house(m, 2, 17, 10, 3, 6);                                                               // 客棧：全鎮最大的一間
        // 南邊的崖壁與石獅
        m.rect(1, 25, 38, 2, '#').put(19, 25, '_').put(20, 25, '_').put(19, 26, 'X').put(20, 26, 'X');
        m.scatter('T', 26, 101).scatter('b', 30, 202).scatter('o', 6, 303);
        m.put(28, 13, '.').put(27, 16, '.').put(0, 14, '_').put(0, 15, '_');                         // 往西到蜃氣沙漠的路口
        m.rect(12, 9, 7, 2, '.').rect(21, 9, 6, 2, '.').rect(21, 20, 5, 3, '.').rect(12, 16, 2, 6, '.').rect(3, 22, 9, 2, '.').rect(12, 11, 3, 2, '.').rect(25, 11, 3, 2, '.').rect(29, 12, 3, 1, '.').rect(33, 12, 3, 1, '.'); path(m, '_', 1, [[8, 22], [11, 23], [18, 23]]); // 廣場北邊六座花燈架、南邊的驛站、池塘邊，客棧和雜貨鋪門口；客棧的小路接到南邊的大路
        return m;
      },
      ents: [
        { type: 'npc', id: 'tudi', spr: 'elder', x: 21, y: 13 },
        { type: 'altar', x: 17.5, y: 13 },
        { type: 'board', x: 21, y: 16 },                                    // 任務告示牌：懸賞打倒各地的妖怪                                  // 鎮雲珠的供台：拿回幾片碎片，珠子就亮幾瓣
        { type: 'npc', id: 'villager', spr: 'villager', x: 13.6, y: 17 }, { type: 'stall', k: 'veg', x: 12.5, y: 17, solid: true },
        { type: 'npc', id: 'fisher', spr: 'fisher', x: 25, y: 20 },
        // 鎮上過日子的人（folk.js）：糖人攤、討飯的、挑水的、洗衣和剝豆子的、兩個小孩、打瞌睡的更夫、信差
        { type: 'npc', id: 'sugarman', spr: 'sugarman', x: 11, y: 13 }, { type: 'stall', k: 'sugar', x: 12, y: 13, solid: true }, { type: 'npc', id: 'beggar', spr: 'beggar', x: 30, y: 13 }, { type: 'npc', id: 'waterboy', spr: 'waterboy', x: 27, y: 17 },
        { type: 'npc', id: 'washmaid', spr: 'washmaid', x: 12.6, y: 19.7 }, { type: 'npc', id: 'beanaunt', spr: 'beanaunt', x: 14.3, y: 20, home: 2, face: 2, want: 2 }, { type: 'npc', id: 'fatkid', spr: 'fatkid', x: 11, y: 10 }, { type: 'npc', id: 'polegirl', spr: 'polegirl', x: 13, y: 11 },
        { type: 'npc', id: 'watchman', spr: 'watchman', x: 21, y: 6 }, { type: 'npc', id: 'courier', spr: 'courier', x: 23, y: 22, still: true, when: f => G.folk.courierAt(f) === 'hub' },
        { type: 'pet', k: 'dog', x: 15, y: 23, r: 1.4 }, { type: 'pet', k: 'hen', x: 24, y: 5, r: 1.6 }, ...[0, 1, 2].map(i => ({ type: 'pet', k: 'chick', i, x: 23 + i * 0.5, y: 5.3 })),
        { type: 'sign', x: 18, y: 16, text: ['【雲來鎮方位圖】', '東：迷霧竹林　　南：赤沙河　　西：蜃氣沙漠', '北：登雲台', '雜貨鋪在大街東邊，客棧在西南邊。'] },
        { type: 'cloudpad', x: 19.5, y: 4, to: 'skyway', tx: 19, ty: 25, dir: 1 },
        ...[13, 15, 17, 22, 24, 26].map((x, i) => ({ type: 'lampstand', x, y: 10, n: i })),                      // 廣場北邊的六座花燈架
        { type: 'station', x: 22, y: 21 },
        { type: 'npc', id: 'grandpa', spr: 'grandpa', x: 25, y: 22, when: done('wager') },                          // 賭約了結之後，兩個老人家天天一起釣魚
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

    // ── 東：迷霧竹林 ──
    forest: {
      name: '迷霧竹林', theme: 'bamboo', fog: 0.4, fogCol: [196, 212, 204], fogR: 84,  // 淡淡的白霧，只遮住遠處（教學區，比幽影沼澤的濃霧淡很多）
      build() {
        const m = M(44, 28, '.').frame('B');
        m.rect(0, 13, 30, 2, '_');
        m.rect(20, 0, 2, 13, '_');                                                   // 往北到鳴雷山的山路
        m.scatter('G', 14, 11, 24, 3, 41, 11).scatter('B', 70, 404).scatter('b', 24, 505).scatter('o', 5, 606);
        m.rect(30, 18, 8, 4, 'b').rect(29, 22, 10, 1, '_').rect(29, 15, 2, 7, '_');
        m.rect(30, 13, 14, 2, '_').put(41, 12, '.');                                     // 往東到幽影沼澤的路
        m.rect(37, 1, 1, 6, 'B').rect(37, 6, 6, 1, 'B').rect(38, 1, 5, 5, '.').put(40, 6, 'M').rect(38, 7, 4, 1, '.'); // 東北：竹叢圍住的小空地，入口被陰氣擋住（後期：長明燈）
        for (const [x, y] of [[16, 9], [6, 19], [35, 25]]) m.rect(x - 1, y, 3, 2, '.'); m.rect(16, 11, 1, 2, '.').rect(6, 15, 1, 4, '.').rect(35, 23, 1, 2, '.'); // 會發光的青竹長在這三個地方，留一條小路走得到
        return m;
      },
      hidden: [{ x: 34, y: 21, to: 'S' }],
      ents: [
        { type: 'sign', x: 5, y: 12, text: ['【迷霧竹林】', '遊魂出沒，請勿逗留。'] },
        { type: 'sign', x: 22, y: 11, text: ['往北：鳴雷山', '山口終年颳著狂風。'] },
        { type: 'chest', id: 'c_forest_gold', item: 'money', amount: 150, x: 40, y: 2 },
        { type: 'sign', x: 41, y: 12, text: ['往東：幽影沼澤', '終年起霧，毒沼遍地。'] },
        // 墳地一帶有跳屍；竹林裡有跳跳花、地鼠精、大黃蜂
        { type: 'ghost', x: 26, y: 8 }, { type: 'hopz', x: 33, y: 9 }, { type: 'hopz', x: 35, y: 9 },
        { type: 'ghost', x: 26, y: 20 }, { type: 'bee', x: 40, y: 16 }, { type: 'bee', x: 14, y: 6 },
        { type: 'hopper', x: 8, y: 9 }, { type: 'hopper', x: 16, y: 22 }, { type: 'mole', x: 23, y: 17 }, { type: 'mole', x: 11, y: 17 },
        { type: 'archer', x: 20, y: 21 }, { type: 'archer', x: 41, y: 23 },
        { type: 'mistghost', x: 10, y: 21 }, { type: 'mistghost', x: 31, y: 5 },  // 霧鬼：藏在霧裡
        ...[[16, 9], [6, 19], [35, 25]].map(([x, y], i) => gather('glowBamboo', 'g_bam' + i, x, y, 'lampHub', on('lampHub')))
      ],
      exits: [
        { x: 0, y: 13, w: 1, h: 2, to: 'hub', tx: 38, ty: 14, dir: 2 },
        { x: 20, y: 0, w: 2, h: 1, to: 'mountain', tx: 19, ty: 28, dir: 1 },
        { x: 43, y: 13, w: 1, h: 2, to: 'swamp', tx: 1, ty: 14, dir: 3 },
        { x: 34, y: 21, w: 1, h: 1, to: 'cellar', tx: 2, ty: 3, dir: 0, tile: 'S' }
      ]
    },

    // ── 第 1 座迷宮：竹林地窖（3x3 的房間格，用了 8 間）──
    //   (0,0) 大鑰匙房   (1,0) 魔王房（大門）  (2,0) 寶物房（霹靂彈）
    //   (0,1) 西廂       (1,1) 中央大廳        (2,1) 東廂
    //   (0,2) 遊魂房     (1,2) 入口            (2,2) 罐子房
    // 流程：遊魂房清房得小鑰匙①、罐子房打破藍罐得小鑰匙② → 大廳兩側的鎖門 → 西廂：踩綠踩板、把石墩推上紅踩板，打開往北的石閘門 → 西邊拿大鑰匙、東邊拿霹靂彈 → 大廳北邊的魔王大門
    cellar: {
      // 2026-12-25 重新規劃：竹根一節一節往地底鑽的蛇形地窖——入口在左上、魔王在最深的右下。
      // 前半段只有一條路（入口 → 竹筍迴廊 → 遊魂房 → 石墩房 → 寶物房），拿到霹靂彈後把相鄰房間之間的裂牆炸開，整座地窖從一條線變成一張網。
      // 房間長相：竹根叢（3）把房間隔成彎彎曲曲的走道，竹筍（1）割得掉、過一陣子又長回來
      name: '竹林地窖', theme: 'cellar', indoor: true, dungeon: true, tier: 0, bossHp: 24, ver: 2, spring: [0, 0, 3, 9],
      build() {
        const m = Dungeon(3, 3);
        // 每間房間的地板（房間內 x 1～18、y 2～10）：. 地板、3 竹根叢、1 竹筍、u 往上的樓梯
        const ROOMS = {
          '0,0': [ // A 入口：樓梯下來，竹根叢圍出一條彎路；南邊的牆有裂縫（現在炸不開，先記住）
            '.u..3........3....',
            '....3........3....',
            '....3...3333.3....',
            '........3.........',
            '3333....3.........',
            '........3....3333.',
            '....3........3....',
            '....3...33...3....',
            '....3.........3...'],
          '1,0': [ // B 竹筍迴廊：割開竹筍才過得去；地圖寶箱藏在東北角的竹筍堆裡
            '....3....3...1111.',
            '....3.1..3...1..1.',
            '....3.1..3...1..1.',
            '......1..3...1111.',
            '...3331..1........',
            '......1..1........',
            '..3...3..3..33333.',
            '..3...3.......3...',
            '..3...3.........3.'],
          '2,0': [ // C 遊魂房：竹根叢圍成一圈，清房後中間出現小鑰匙①
            '..................',
            '..33..........33..',
            '..3....3333....3..',
            '.......3..3.......',
            '.......3..3.......',
            '..................',
            '..3....33.3....3..',
            '..33..........33..',
            '..................'],
          '2,1': [ // D 石墩踩板房：把石墩沿著竹根叢中間的路推上紅踩板，再踩綠踩板，往西的石閘門打開
            '......3.......3...',
            '..3...3.......3...',
            '..3...3..33...3...',
            '..3...3..3........',
            '.........3....33..',
            '..................',
            '..33..3......3....',
            '......3......3....',
            '......3......3....'],
          '1,1': [ // E 寶物房（地窖正中央）：竹筍圍住寶箱；四面牆，三面是裂牆
            '..................',
            '.33............33.',
            '.33...111111...33.',
            '......1....1......',
            '......1....1......',
            '......1....1......',
            '......111.11......',
            '.33............33.',
            '.33............33.'],
          '0,1': [ // F 弓手房：弓箭手躲在竹根叢後面；藍罐裡有小鑰匙②
            '...3...........3..',
            '...3..33..33...3..',
            '...3...........3..',
            '......3....3......',
            '......3....3......',
            '......3....3......',
            '...3...........3..',
            '...3..33..33...3..',
            '...3...........3..'],
          '0,2': [ // G 大鑰匙房：清房後，竹筍圍住的小空地出現大鑰匙
            '......3...........',
            '.33...3...1111..3.',
            '.3....3...1..1..3.',
            '......3...1..1....',
            '..........1111....',
            '.3333.............',
            '.......333...33...',
            '...1......3....3..',
            '...1......3.......'],
          '1,2': [ // H 靈泉前廳：魔王房前的靈泉；北邊的裂牆炸開就接回寶物房
            '..3............3..',
            '..3....3..3....3..',
            '..................',
            '....3........3....',
            '..................',
            '..................',
            '....3........3....',
            '..3....3..3....3..',
            '..3............3..'],
          '2,2': [ // I 魔王房：四角的老竹樁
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
        // 通道與門：A→B→C 一條路；C↓D 小鑰匙門；D←E 石閘門（踩板）；F↓G 小鑰匙門；G→H；H→I 魔王大門
        m.door(0, 0, 'right').door(1, 0, 'right').door(2, 0, 'down', 'n').door(2, 1, 'left', '!').door(0, 1, 'down', 'n').door(0, 2, 'right').door(1, 2, 'right', 'N');
        m.at(2, 2, 0, 6, 'h').at(2, 2, 0, 7, 'h'); // 魔王房：進門後身後的柵門關上，打倒魔王才會打開
        // 裂牆（整條通道都是裂石，從哪一邊炸都炸得開）：E←F 要炸開才走得下去；A↓F、B↓E、E↓H 是回頭的捷徑
        m.crack(1, 1, 'left').crack(0, 0, 'down').crack(1, 0, 'down').crack(1, 1, 'down');
        return m;
      },
      // 石墩踩板房：紅踩板（西北）用石墩壓住、綠踩板（東南）踩一下 → 往西的石閘門打開
      plates: [{ need: [[45, 16], [57, 21]], set: [[40, 18, 'k'], [40, 19, 'k']], msg: '喀啦一聲，往西的石閘門打開了！' }],
      ents: [
        // A 入口
        R(0, 0, 7, 9, { type: 'sign', text: ['【竹林地窖】', '受了傷就回到入口，喝一口靈泉，體力和法力都會全部回滿。'] }),
        R(0, 0, 17, 2, { type: 'pot' }), R(0, 0, 17, 3, { type: 'pot', grey: true }), R(0, 0, 1, 10, { type: 'pot' }),
        // B 竹筍迴廊
        R(1, 0, 12, 9, { type: 'ghost' }), R(1, 0, 16, 9, { type: 'mistghost' }),
        R(1, 0, 18, 10, { type: 'pot' }), R(1, 0, 1, 2, { type: 'pot' }),
        // C 遊魂房：清房後出現寶箱（小鑰匙①）
        R(2, 0, 4, 4, { type: 'ghost' }), R(2, 0, 15, 4, { type: 'ghost' }), R(2, 0, 13, 9, { type: 'ghost' }),
        R(2, 0, 9, 6, { type: 'chest', id: 'c_cel_k1', item: 'key', clear: true }),
        R(2, 0, 1, 10, { type: 'pot' }), R(2, 0, 18, 10, { type: 'pot' }),
        // D 石墩踩板房
        R(2, 1, 5, 4, { type: 'plate', heavy: true }), R(2, 1, 17, 9, { type: 'plate' }), R(2, 1, 16, 7, { type: 'block' }),
        R(2, 1, 12, 2, { type: 'sign', text: ['綠色的踩板踩一下就會卡住；紅色的要一直有東西壓著。', '石墩推錯了，走出房間再回來，就會回到原位。'] }),
        R(2, 1, 2, 9, { type: 'archer' }), R(2, 1, 17, 2, { type: 'archer' }),
        R(2, 1, 1, 2, { type: 'pot' }), R(2, 1, 18, 4, { type: 'pot' }),
        // E 寶物房：清房後出現寶箱（霹靂彈）
        R(1, 1, 3, 6, { type: 'archer' }), R(1, 1, 16, 7, { type: 'archer' }), R(1, 1, 4, 9, { type: 'ghost' }), R(1, 1, 15, 3, { type: 'ghost' }), R(1, 1, 9, 3, { type: 'mistghost' }),
        R(1, 1, 9, 6, { type: 'chest', id: 'c_cel_bomb', item: 'bomb', clear: true }), // id 沿用原本的，舊存檔拿過的不會再拿一次
        // F 弓手房：藍罐裡有小鑰匙②；清房後出現羅盤
        R(0, 1, 2, 3, { type: 'archer' }), R(0, 1, 17, 9, { type: 'archer' }), R(0, 1, 9, 6, { type: 'ghost' }),
        ...[[1, 2], [2, 2], [1, 10], [18, 2], [18, 10], [17, 10]].map(([x, y], i) => R(0, 1, x, y, { type: 'pot', key: i === 4 ? 'cel_k2' : null })),
        // G 大鑰匙房：清房後出現寶箱（大鑰匙）
        R(0, 2, 4, 4, { type: 'turret' }), R(0, 2, 17, 9, { type: 'turret' }),
        R(0, 2, 8, 9, { type: 'ghost' }), R(0, 2, 16, 3, { type: 'ghost' }), R(0, 2, 3, 9, { type: 'archer' }),
        R(0, 2, 12, 5, { type: 'chest', id: 'c_cel_bk', item: 'bigkey', clear: true }),
        // H 靈泉前廳
        R(1, 2, 9, 6, { type: 'spring' }),
        R(1, 2, 1, 2, { type: 'pot' }), R(1, 2, 18, 2, { type: 'pot' }), R(1, 2, 1, 10, { type: 'pot' }),
        // I 魔王房：青竹妖守著土地公令牌；打倒牠會掉下蟠桃，並出現令牌的寶箱
        R(2, 2, 10, 6, { type: 'boss', name: '青竹妖' }),
        R(2, 2, 10, 3, { type: 'chest', id: 'c_token', item: 'token', clear: true })
      ],
      exits: [{ x: 2, y: 2, w: 1, h: 1, to: 'forest', tx: 34, ty: 22, dir: 0 }]
    },

    // ── 射箭館 ──
    shop: {
      name: '射箭館', theme: 'shop', indoor: true, gallery: true,
      // 後牆是靶場（燈籠靶在銅桿上左右跑），紅繩欄杆隔開射擊區；左邊弓架、箭桶、長椅，右邊老闆的櫃台、賞品櫃、價目牌
      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 4, 18, 1, '+').rect(1, 5, 2, 1, '+').rect(17, 5, 2, 1, '+').rect(15, 6, 3, 1, 'c').put(14, 7, '+').put(1, 7, '+').rect(2, 8, 2, 1, '+').put(1, 9, '+').put(18, 9, '+').put(10, 10, '^'); },
      decor: [['gallery', 1, 1], ['runner', 9, 5], ['railing', 3, 4], ['bowRack', 1, 5], ['prizeCab', 17, 5], ['priceBoard', 14, 7], ['arrowBarrel', 1, 7], ['bench', 2, 8], ['plant', 1, 9], ['plant', 18, 9]],
      ents: [{ type: 'npc', id: 'owner', spr: 'owner', x: 16, y: 7 }, { type: 'prop', k: 'oldSign', x: 11, y: 2, when: done('oldpal') }], // 「老搭檔」的招牌掛回來了
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'hub', tx: 10, ty: 7, dir: 0 }]
    },

    store: {
      name: '雜貨鋪', theme: 'shop', indoor: true,
      // 掌櫃站在後牆的貨架前、隔著長櫃台做生意；左邊百子藥櫃和米袋、右邊布疋架和罈罐架；前面菜籃桌、傘罈、兩個陶罐
      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 3, 5, 2, '+').rect(15, 3, 4, 2, '+').rect(6, 4, 9, 1, ')').rect(2, 7, 2, 1, '+').put(17, 7, '+').put(1, 9, '+').put(18, 9, '+').put(10, 10, '^'); },
      decor: [['storeWall', 1, 1], ['storeRug', 7, 6], ['herbCabinet', 1, 4], ['sacks', 4, 4], ['clothRack', 15, 4], ['jarShelf', 17, 4], ['storeCounter', 6, 4], ['basketTable', 2, 7], ['umbrellaJar', 17, 7], ['plant', 1, 9], ['plant', 18, 9]],
      ents: [{ type: 'npc', id: 'merchant', spr: 'merchant', x: 10, y: 3 }, { type: 'pot', x: 5, y: 8 }, { type: 'pot', x: 14, y: 8 }],
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'hub', tx: 32, ty: 12, dir: 0 }]
    },
    inn: {
      name: '客棧', theme: 'shop', indoor: true,
      // 老闆娘站在後牆前、隔著櫃台招呼客人；左邊兩組酒罈、右邊往二樓的樓梯；前面兩張飯桌
      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 3, 6, 2, '+').rect(14, 3, 5, 2, '+').rect(7, 4, 7, 1, ')').rect(2, 7, 3, 1, '+').rect(15, 7, 3, 1, '+').put(1, 9, '+').put(18, 9, '+').put(10, 10, '^'); },
      decor: [['innWall', 1, 1], ['innRug', 9, 5], ['wineJars', 1, 4], ['wineJars', 4, 4], ['stairs', 14, 4], ['innCounter', 7, 4], ['diningTable', 2, 7], ['diningTable', 15, 7], ['plant', 1, 9], ['plant', 18, 9]],
      ents: [{ type: 'npc', id: 'innkeeper', spr: 'innkeeper', x: 10, y: 3 }, { type: 'npc', id: 'peddler', spr: 'peddler', x: 3, y: 6 }],
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'hub', tx: 8, ty: 22, dir: 0 }]
    },

    // ── 南：赤沙河 ──
    // 河水往東流（flow）：踩在淺灘急流 r 上會被往東推
    river: {
      name: '赤沙河', theme: 'redriver', fishSpot: 'river', flow: [1, 0],
      build() {
        const m = M(40, 30, '.').frame('T');
        m.rect(19, 0, 2, 29, '_').rect(1, 11, 38, 1, '_').rect(1, 17, 38, 1, '_');
        m.rect(1, 12, 38, 5, '~').rect(19, 12, 2, 5, '=');
        m.scatter('T', 30, 707).scatter('b', 30, 808).scatter('o', 8, 909);
        // 東南角：一圈大石頭圍住寶箱，北邊那顆有裂縫——要用霹靂彈炸開
        m.rect(20, 24, 5, 5, 'o').rect(21, 25, 3, 3, '_').put(22, 24, 'v').rect(21, 22, 3, 2, '.');
        // 河心小島：往下通到河底水府的石階，被一圈石頭和一顆裂石擋住；從南岸踩著淺灘急流過去
        m.rect(30, 13, 5, 2, '.').put(31, 13, 'o').put(33, 13, 'o').put(31, 14, 'o').put(33, 14, 'o').put(32, 13, 'S').put(32, 14, 'v');
        m.rect(30, 15, 5, 2, 'r');
        // 西邊小島：島上有機關開關，要站在北岸用伸縮棍隔著河打；打中後會架起一座橋
        m.rect(6, 14, 5, 2, '.').put(8, 14, 'j');
        m.rect(17, 26, 1, 3, '.');                                                            // 告示牌和它前面不長東西
        // 西南：往赤焰谷的小路
        m.rect(0, 21, 9, 2, '_');
        // 東邊：往荒墳坡的小路，被兩顆小狸妖變的石頭（Q）堵住，要用照妖鏡照開
        m.rect(21, 19, 15, 4, '.').rect(36, 18, 3, 6, 'T').rect(19, 20, 21, 2, '_').put(37, 20, 'Q').put(37, 21, 'Q');
        m.rect(24, 13, 3, 2, '.').put(25, 10, '.');                                          // 河中間的小沙洲（後期：寒冰珠凍出冰路，或飛雲履跳過去）
        m.rect(18, 18, 2, 12, '_');                                                            // 往南到蘆灣村的路
        m.put(30, 12, '=');                                                                   // 河心小島北邊的小木橋（橋頭的木閂門從島上才拉得開）
        return m;
      },
      switches: [{ x: 8, y: 14, set: [[7, 12, '='], [7, 13, '=']], msg: '河面上架起了一座橋！' }],
      ents: [
        { type: 'turret', x: 18, y: 13 }, { type: 'turret', x: 21, y: 15 }, { type: 'carp', x: 12, y: 14 }, { type: 'carp', x: 27, y: 15 },
        { type: 'archer', x: 10, y: 22 }, { type: 'archer', x: 31, y: 24 }, { type: 'archer', x: 30, y: 6 },
        { type: 'kappa', x: 26, y: 8 }, { type: 'kappa', x: 8, y: 26 }, { type: 'crab', x: 13, y: 19 }, { type: 'crab', x: 33, y: 19 },
        { type: 'twister', x: 27, y: 21 }, { type: 'twister', x: 5, y: 21 },
        { type: 'chest', id: 'c_heart', item: 'peachbit', x: 22, y: 26 },
        { type: 'chest', id: 'c_river_gold', item: 'gourd', x: 9, y: 15 }, // 第一個葫蘆瓶：伸縮棍打開關架橋才到得了
        { type: 'chest', id: 'c_river_isle', item: 'money', amount: 120, x: 25, y: 13 },
        { type: 'bargate', x: 30, y: 12, from: 's', msg: '從島上拉開了木橋的門閂！以後從北岸就能直接走上小島了。' },
        { type: 'sign', x: 17, y: 26, text: ['【赤沙河】', '往南：蘆灣村'] },
        { type: 'sign', x: 4, y: 20, text: ['【往西：赤焰谷】', '谷裡到處是熔岩，小心別踩進去。'] },
        ...[[4, 14], [16, 14], [37, 14]].map(([x, y], i) => ({ type: 'plank', id: 'g_plank' + i, x, y, q: 'lampReed', when: on('lampReed') })), // 漂在河中間的船板：伸縮棍才勾得到
        { type: 'sign', x: 34, y: 19, text: ['【往東：荒墳坡】'] }
      ],
      exits: [
        { x: 19, y: 0, w: 2, h: 1, to: 'hub', tx: 19, ty: 28, dir: 1 },
        { x: 39, y: 20, w: 1, h: 2, to: 'grave', tx: 1, ty: 14, dir: 3 },
        { x: 0, y: 21, w: 1, h: 2, to: 'valley', tx: 38, ty: 21, dir: 2 },
        { x: 18, y: 29, w: 2, h: 1, to: 'reedbay', tx: 9, ty: 1, dir: 0 },
        { x: 32, y: 13, w: 1, h: 1, to: 'palace', tx: 30, ty: 32, dir: 1, tile: 'S' }
      ]
    },

    // ── 小鎮：蘆灣村（赤沙河南邊的漁村）──
    // 路沿著河灣彎一圈：魚湯鋪在灣頂、船作坊在西岸，漁家蓋在水上，一條長棧道走過去，盡頭是碼頭。沒有妖怪，碼頭上可以釣魚
    reedbay: {
      name: '蘆灣村', theme: 'redriver', town: true, roof: 'sea', fishSpot: 'river',
      build() {
        const m = M(44, 28, '.').frame('T');
        blob(m, '~', 28, 21, 15, 9.4, 2); m.rect(16, 24, 28, 4, '~').rect(37, 16, 7, 12, '~').rect(37, 14, 7, 2, '~').rect(14, 26, 2, 2, '~');   // 河灣
        house(m, 17, 3, 8, 2, 3); house(m, 3, 11, 7, 3, 4);                                            // 魚湯鋪、船作坊（屋頂特別深）
        m.rect(25, 10, 2, 13, '=').rect(27, 12, 7, 7, '=').rect(23, 22, 6, 2, '='); house(m, 28, 13, 5, 2, 2); // 棧道、水上的漁家、盡頭的碼頭
        path(m, '_', 2, [[9, 0], [9, 4], [11, 8], [18, 8], [27, 8], [34, 9], [38, 11]]); path(m, '_', 1, [[20, 7], [20, 8]]); // 進村的路，沿著河灣往東
        path(m, '_', 2, [[11, 8], [12, 12], [11, 17], [13, 20]]); path(m, '_', 1, [[7, 16], [11, 17]]);     // 往西岸的小路
        m.put(24, 10, 'L').put(27, 10, 'L').put(9, 17, 'L').put(14, 7, 'L').put(35, 8, 'L');
        m.rect(7, 21, 4, 1, '"').rect(29, 6, 3, 1, '"').rect(34, 6, 2, 1, '"').rect(14, 13, 2, 1, '"').put(26, 6, '"').put(28, 10, '"').rect(3, 19, 2, 1, '"'); // 船台、曬網架、曬魚架、魚簍底下
        keep(m, [[2, 16, 12, 9], [15, 7, 24, 4], [26, 4, 12, 5], [10, 9, 6, 9], [8, 1, 6, 8], [20, 10, 6, 3], [13, 4, 4, 4]]);
        return grow(m, [['T', 15, 1207], ['b', 12, 1308], ['o', 4, 1409]]);
      },
      decor: [['lumber', 3, 19], ['netRack', 29, 6], ['fishRack', 34, 6], ['creels', 26, 6], ['fishRack', 14, 13], ['creels', 28, 10], ['awningBoat', 30, 21], ['skiff', 18, 19], ['skiff', 36, 18], ['bollard', 23, 23], ['bollard', 28, 23]],
      ents: [
        { type: 'npc', id: 'boatwright', spr: 'boatwright', x: 11, y: 22 },
        { type: 'npc', id: 'fishkid', spr: 'fishkid', x: 22, y: 10 },
        { type: 'npc', id: 'grandpa', spr: 'grandpa', x: 24, y: 22, when: and(flag('boss_palace'), not(done('wager'))) },     // 阿爺：河裡太平了才回村
        // 平常的居民（folk2.js）：補網、曬魚、沿岸叫賣、兄弟倆打水漂；貓等著偷魚，鴨子在水上
        { type: 'npc', id: 'netmender', spr: 'netmender', x: 30, y: 7.2 }, { type: 'npc', id: 'fishmaid', spr: 'fishmaid', x: 34, y: 7.2 }, { type: 'npc', id: 'fishmonger', spr: 'fishmonger', x: 14, y: 9 },
        { type: 'npc', id: 'bigwave', spr: 'bigwave', x: 11, y: 19 }, { type: 'npc', id: 'smallwave', spr: 'smallwave', x: 11, y: 18 },
        { type: 'pet', k: 'cat', i: 0, x: 32, y: 8, r: 1.6 }, { type: 'pet', k: 'cat', i: 1, x: 13, y: 14, r: 1.2 }, ...[0, 1, 2].map(i => ({ type: 'pet', k: 'duck', i, x: 18 + i * 1.3, y: 15 + i % 2, r: 2 })),
        { type: 'prop', k: 'slipway', x: 7, y: 21, when: not(done('lampReed')) }, { type: 'prop', k: 'lumber', x: 7, y: 21, when: done('lampReed') }, { type: 'prop', k: 'lumber', x: 9, y: 21, when: done('lampReed') },
        { type: 'prop', k: 'newBoat', x: 20, y: 23, when: done('lampReed') }, { type: 'stub', x: 23, y: 23, solid: true }, { type: 'stub', x: 28, y: 23, solid: true }, /* 碼頭的繫船柱會擋路 */                                                  // 新船下了水，停在碼頭邊
        { type: 'npc', id: 'courier', spr: 'courier', x: 10, y: 4, still: true, when: f => G.folk.courierAt(f) === 'reedbay' },              // 阿快：花燈亮了就來送信（folk3.js）
        { type: 'station', x: 13, y: 7 },
        { type: 'sign', x: 12, y: 3, text: ['【蘆灣村】', '往北：赤沙河、雲來鎮'] }
      ],
      exits: [
        { x: 9, y: 0, w: 2, h: 1, to: 'river', tx: 18, ty: 28, dir: 1 },
        { x: 20, y: 6, w: 1, h: 1, to: 'rb_soup', tx: 10, ty: 9, dir: 1 },
        { x: 7, y: 15, w: 1, h: 1, to: 'rb_boat', tx: 10, ty: 9, dir: 1 },
        { x: 30, y: 16, w: 1, h: 1, to: 'rb_home', tx: 10, ty: 9, dir: 1 }
      ]
    },
    rb_soup: {
      name: '魚湯鋪', theme: 'shop', indoor: true,
      // 左邊大灶煮著一鍋魚湯，灣嬸站在櫃台後面；前面三張飯桌
      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 3, 6, 2, '+').rect(7, 4, 6, 1, ')').rect(15, 3, 4, 2, '+').rect(2, 7, 3, 1, '+').rect(15, 7, 3, 1, '+').put(1, 9, '+').put(18, 9, '+').put(10, 10, '^'); },
      decor: [['soupWall', 1, 1], ['stove', 1, 4], ['sacks', 5, 4], ['soupCounter', 7, 4], ['jarShelf', 15, 4], ['jarShelf', 17, 4], ['diningTable', 2, 7], ['diningTable', 15, 7], ['plant', 1, 9], ['plant', 18, 9]],
      ents: [{ type: 'npc', id: 'soupaunt', spr: 'soupaunt', x: 9, y: 3 }],
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'reedbay', tx: 20, ty: 7, dir: 0 }]
    },
    rb_boat: {
      name: '船作坊', theme: 'shop', indoor: true,
      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 4, 4, 1, '+').rect(15, 4, 4, 1, '+').rect(3, 7, 3, 1, '+').rect(13, 7, 4, 1, '+').put(10, 10, '^'); },
      decor: [['boatWall', 1, 1], ['lumber', 1, 4], ['lumber', 3, 4], ['lumber', 15, 4], ['lumber', 17, 4], ['workbench', 3, 7], ['slipway', 13, 7]],
      ents: [{ type: 'pot', x: 18, y: 9 }, { type: 'pot', x: 1, y: 9 }],
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'reedbay', tx: 7, ty: 16, dir: 0 }]
    },
    rb_home: {
      name: '漁家', theme: 'shop', indoor: true,
      build() { return M(20, 12, 'F').frame('W').rect(1, 1, 18, 2, 'W').rect(1, 4, 3, 1, '+').rect(5, 4, 3, 1, '+').rect(15, 4, 4, 1, '+').rect(8, 7, 3, 1, '+').rect(4, 7, 2, 1, '+').put(18, 9, '+').put(10, 10, '^'); },
      decor: [['homeWall', 1, 1], ['bed', 1, 4], ['bed', 5, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 8, 7], ['plant', 18, 9]],
      ents: [{ type: 'pot', x: 17, y: 9 }, { type: 'pot', x: 1, y: 9 }, { type: 'sign', x: 12, y: 3, text: f => f.s_wager === 2 ? ['（牆邊的木牌上寫著幾行字）', '「阿爺去找老朋友釣魚，天黑前回來。這次是真的。」'] : f.boss_palace ? ['（牆邊的木牌擦得乾乾淨淨，只寫了一行字）', '「阿爺回來了。」'] : ['（牆邊的木牌上寫著幾行字）', '「阿爺出船了，天黑前回來。灶上有飯，記得吃。別一個人跑到碼頭邊！」'] }, { type: 'npc', id: 'fishgran', spr: 'fishgran', x: 12, y: 6 },
        { type: 'prop', k: 'basin0', x: 4, y: 7, when: not(flag('kidFish')) }, { type: 'prop', k: 'basin1', x: 4, y: 7, when: flag('kidFish') }], // 小漁童養大鯰魚的水盆
      exits: [{ x: 10, y: 10, w: 1, h: 1, to: 'reedbay', tx: 30, ty: 17, dir: 0 }]
    },

    // ═════════ 四個小鎮（支線「六鄉燈會」，任務在 quests.js）═════════
    // 每個鎮的長法都不一樣（不要兩間並排在上面、一間在下面）：聽雷村爬三層台地、暖泉村圍著溫泉、胡楊驛是月牙湖和市集街、銅鈴坊被水渠切成三塊
    // 蓋法跟蘆灣村一樣：先用「,」佔住不長樹的地方，灑完樹再換回草地；擺設底下的格子放「"」（擋路、照樣是地面）
    // ── 聽雷村（鳴雷山的山口往東）：直直一長條的山村，三層台地用石階接起來；最下面石匠家、中間鼓架廣場、最上面梯田和藥鋪 ──
    drumvil: {
      name: '聽雷村', theme: 'storm', town: true, roof: 'thunder',
      build() {
        const m = M(34, 40, '.').frame('T'); m.rect(0, 0, 34, 3, '#').rect(1, 13, 32, 2, '#').rect(1, 26, 32, 2, '#');  // 三層台地
        m.rect(6, 18, 12, 5, 'P').rect(8, 17, 8, 1, 'P').rect(8, 23, 8, 1, 'P');                             // 中間一層的廣場
        house(m, 20, 5, 8, 2, 3); house(m, 25, 17, 5, 2, 2); house(m, 5, 29, 7, 2, 4);                     // 藥鋪（最上面）、民家、石匠家（村口）
        m.rect(14, 13, 3, 2, '_').rect(23, 26, 3, 2, '_');                                               // 兩道石階
        path(m, '_', 2, [[0, 34], [14, 34], [20, 32], [23, 28]]); path(m, '_', 1, [[25, 28], [25, 29]]); path(m, '_', 1, [[9, 33], [9, 34]]);
        path(m, '_', 2, [[24, 25], [21, 22], [17, 21]]); path(m, '_', 1, [[27, 21], [22, 22]]); path(m, '_', 2, [[15, 17], [15, 15]]);
        path(m, '_', 2, [[15, 12], [17, 10], [23, 10]]); path(m, '_', 1, [[23, 9], [23, 10]]);
        for (const [x, y] of [[4, 5], [3, 7], [4, 9], [3, 11]]) m.rect(x, y, 9, 1, '"');                      // 梯田
        m.rect(10, 16, 3, 1, '"').put(3, 33, '"').put(3, 36, '"').rect(13, 31, 2, 1, '"').rect(16, 30, 2, 1, '"').put(20, 19, '"').rect(29, 8, 2, 1, '"').put(6, 18, 'L').put(18, 18, 'L').put(12, 24, 'L').put(22, 29, 'L').put(18, 12, 'L'); // 鼓架、石獅、石料、水井、曬藥架
        keep(m, [[2, 4, 12, 9], [14, 8, 17, 5], [4, 15, 28, 11], [2, 32, 17, 6], [12, 28, 16, 6]]);
        return grow(m, [['T', 15, 2207], ['b', 14, 2308], ['o', 7, 2409]]);
      },
      heights: { tiers: [[1, 13, 13, 2, 1], [17, 13, 16, 2, 1], [1, 26, 22, 2, 1], [26, 26, 7, 2, 1]], steps: [[14, 13, 3, 5, 17], [23, 26, 3, 5, 17]] }, // 台地和石階的畫法（cliffs.js）
      decor: [['stoneLion', 3, 33], ['stoneLion', 3, 36], ...[[4, 5], [3, 7], [4, 9], [3, 11]].flatMap(([x, y]) => [0, 3, 6].map(i => ['terrace', x + i, y])), ['stonePile', 13, 31], ['stonePile', 16, 30], ['well', 20, 19], ['herbRack', 29, 8]],
      ents: [
        { type: 'prop', k: 'drumEmpty', x: 10, y: 16, when: not(done('lampThunder')) }, { type: 'prop', k: 'drumOn', x: 10, y: 16, when: done('lampThunder') },
        ...[[14, 33], [22.4, 24.6], [14, 12]].map(([x, y], i) => ({ type: 'npc', id: 'mason', spr: 'mason', x, y, still: true, when: f => i === (f.cleared ? 2 : f.s_lampThunder === 2 ? 1 : 0) })), // 石匠：石階一段一段往上修
         { type: 'npc', id: 'drumkid', spr: 'drumkid', x: 14, y: 19 },
        // 平常的居民（folk2.js）：上面拔薑、跑腿，中間練鼓，下面數雷；山羊在梯田邊吃草
        { type: 'npc', id: 'gingerman', spr: 'gingerman', x: 9, y: 6 }, { type: 'npc', id: 'herbboy', spr: 'herbboy', x: 22, y: 10 }, { type: 'npc', id: 'bigdrum', spr: 'bigdrum', x: 9, y: 19 }, { type: 'npc', id: 'loudboy', spr: 'loudboy', x: 11, y: 21 }, { type: 'npc', id: 'thundersage', spr: 'thundersage', x: 25, y: 33 },
        { type: 'pet', k: 'goat', i: 0, x: 14, y: 8, r: 1.6 }, { type: 'pet', k: 'goat', i: 1, x: 15, y: 5, r: 1.6 },
        { type: 'npc', id: 'courier', spr: 'courier', x: 17, y: 34, still: true, when: f => G.folk.courierAt(f) === 'drumvil' },
        { type: 'station', x: 18, y: 31 },
        { type: 'sign', x: 5, y: 33, text: ['【聽雷村】', '往西：鳴雷山的山口、迷霧竹林'] }
      ],
      exits: [
        { x: 0, y: 34, w: 1, h: 2, to: 'mountain', tx: 38, ty: 27, dir: 2 },
        { x: 23, y: 8, w: 1, h: 1, to: 'dv_herb', tx: 10, ty: 9, dir: 1 }, { x: 9, y: 32, w: 1, h: 1, to: 'dv_mason', tx: 10, ty: 9, dir: 1 }, { x: 27, y: 20, w: 1, h: 1, to: 'dv_home', tx: 10, ty: 9, dir: 1 }
      ]
    },
    dv_herb: room('藥鋪', 'drumvil', 23, 9, m => m.rect(7, 4, 6, 1, ')').rect(1, 4, 6, 1, '+').rect(15, 4, 4, 1, '+').rect(15, 7, 3, 1, '+').put(1, 9, '+').put(18, 9, '+'),
      [['herbWall', 1, 1], ['herbCounter', 7, 4], ['herbCabinet', 1, 4], ['herbCabinet', 4, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 15, 7], ['plant', 1, 9], ['plant', 18, 9]],
      [{ type: 'npc', id: 'herbgran', spr: 'herbgran', x: 9, y: 3 }]),
    dv_mason: room('石匠家', 'drumvil', 9, 33, m => m.rect(1, 4, 6, 1, '+').rect(15, 4, 4, 1, '+').rect(13, 7, 3, 1, '+').put(1, 9, '+'),
      [['stoneWall', 1, 1], ['bed', 1, 4], ['bed', 4, 4], ['stonePile', 15, 4], ['stonePile', 17, 4], ['diningTable', 13, 7], ['plant', 1, 9]],
      [{ type: 'pot', x: 18, y: 9 }, { type: 'sign', x: 11, y: 3, text: ['（牆上刻著一行一行的記號，最上面寫著「石階」）', '「第一千零八階，風大，扶手要再加一根。」', '最底下是小孩子的字：「阿爹今天也去修樓梯了。」'] }]),
    dv_home: room('民家', 'drumvil', 27, 21, m => m.rect(1, 4, 3, 1, '+').rect(5, 4, 3, 1, '+').rect(15, 4, 4, 1, '+').rect(8, 7, 3, 1, '+').put(18, 9, '+'),
      [['stoneWall', 1, 1], ['bed', 1, 4], ['bed', 5, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 8, 7], ['plant', 18, 9]],
      [{ type: 'pot', x: 1, y: 9 }, { type: 'pot', x: 17, y: 9 }, { type: 'sign', x: 12, y: 3, text: f => ['（一本攤開的舊帳本）'].concat(f.s_ginger === 2 ? ['最後一頁的墨還沒乾：', '「老薑，蘆灣村，三十斤。」'] : ['「今年收成的老薑，留三斤給蘆灣村。」', '後面幾頁都是空的，好幾年沒有人寫了。']) }, { type: 'npc', id: 'weavergran', spr: 'weavergran', x: 12.4, y: 6, home: 3 }, { type: 'stall', k: 'loom', x: 14, y: 6, solid: true }]),

    // ── 暖泉村（寒霜嶺往南）：三池溫泉在村子中間，路繞著池子一圈；熱水流成一條小溪往南，獵戶家躲在西邊的松林裡 ──
    hotspring: {
      name: '暖泉村', theme: 'snow', town: true, fishSpot: 'frost', roof: 'snow',
      build() {
        const m = M(42, 30, '.').frame('E'), pools = [[15, 13], [21, 12], [18, 17]];
        house(m, 15, 4, 9, 3, 4); house(m, 4, 19, 6, 2, 2); house(m, 33, 13, 5, 2, 2);                      // 澡堂（最大，正對著溫泉）、獵戶家、雪妞家
        for (const [x, y] of pools) m.rect(x, y, 5, 3, '"');
        path(m, '~', 2, [[21, 20], [24, 21], [25, 24], [24, 26], [26, 28]]); m.put(26, 29, '~').put(27, 29, '~');         // 熱水流成的小溪
        path(m, '_', 2, [[30, 0], [30, 3], [27, 7], [26, 10]]); path(m, '_', 2, [[26, 10], [13, 10], [12, 15], [15, 20]]); path(m, '_', 1, [[19, 9], [19, 10]]); // 進村的路、繞著池子的路
        path(m, '_', 2, [[26, 10], [27, 15], [30, 18], [35, 18]]); path(m, '_', 1, [[35, 17], [35, 18]]);
        path(m, '_', 1, [[15, 21], [11, 23], [6, 23]]); path(m, '_', 2, [[15, 20], [20, 22], [23, 23]]); path(m, '_', 2, [[27, 22], [31, 19]]);
        m.rect(24, 22, 3, 2, '=');                                                                        // 溪上的小木橋
        const plum = [[10, 12], [9, 17], [17, 24], [29, 13], [23, 16], [31, 22], [21, 26], [12, 7]]; for (const [x, y] of plum) m.put(x, y, '"'); // 梅花樹
        m.put(31, 16, '"').rect(24, 8, 2, 1, '"').rect(11, 21, 2, 1, '"').put(29, 8, '"').put(14, 9, 'L').put(25, 13, '.').put(28, 11, 'L').put(17, 20, 'L').put(33, 20, 'L'); // 雪人、木桶、木柴、水井
        keep(m, [[10, 8, 20, 14], [3, 22, 13, 4], [28, 11, 11, 10], [14, 20, 17, 5], [26, 1, 8, 10]]);
        return grow(m, [['E', 34, 3207], ['b', 6, 3308], ['o', 7, 3409]]);
      },
      decor: [...[[10, 12], [9, 17], [17, 24], [29, 13], [23, 16], [31, 22], [21, 26], [12, 7]].map(([x, y]) => ['plumTree', x, y]), ['tubs', 24, 8], ['snowLogs', 11, 21], ['wellSnow', 29, 8], ['furMat', 8, 24]],
      ents: [
        ...[[15, 13], [21, 12], [18, 17]].flatMap(([x, y]) => [{ type: 'prop', k: 'poolDry', x, y, when: not(done('lampSpring')) }, { type: 'prop', k: 'poolHot', x, y, when: done('lampSpring') }]),
        ...[[16, 13, 1], [18, 15, 1], [22, 12, 1], [24, 14, 0.8], [19, 17, 1], [21, 19, 0.8], [21, 5, 0.6], [25, 21, 0.6]].map(([x, y, big]) => ({ type: 'steam', x, y, big, when: done('lampSpring') })),
        { type: 'prop', k: 'snowGuy0', x: 31, y: 16, when: not(done('snowman')) }, { type: 'prop', k: 'snowGuy1', x: 31, y: 16, when: done('snowman') },
        { type: 'npc', id: 'bathaunt', spr: 'bathaunt', x: 20.6, y: 9.2, still: true, when: not(done('lampSpring')) },             // 泉娘：澡堂還沒開張，在門口等
        { type: 'npc', id: 'snowkid', spr: 'snowkid', x: 32, y: 17 }, { type: 'npc', id: 'hunter', spr: 'hunter', x: 9, y: 24 },
        // 平常的居民（folk2.js）：兄弟倆守在池邊等熱水（來了就泡腳）、鏟雪、賣地瓜、丟雪球；兩隻雪兔一靠近就跳開
        ...[['footone', 16.4, 12.65], ['foottwo', 18, 12.6]].flatMap(([id, x, y]) => [{ type: 'npc', id, spr: id, x, y: 12.3, when: not(done('lampSpring')) }, { type: 'npc', id, spr: id + 'hot', x, y, when: done('lampSpring') }]),
        { type: 'npc', id: 'shoveler', spr: 'shoveler', x: 13, y: 10 }, { type: 'npc', id: 'snowball', spr: 'snowball', x: 30, y: 19 }, { type: 'npc', id: 'yamman', spr: 'yamman', x: 26, y: 17 }, { type: 'stall', k: 'yam', x: 24.7, y: 17, solid: true },
        { type: 'pet', k: 'bunny', x: 11, y: 9, r: 1.2 }, { type: 'pet', k: 'bunny', x: 7, y: 14, r: 2 },
        { type: 'wolfcub', x: 5, y: 24, when: done('wolf') },                                                   // 小狼住下來了，趴在獵戶家門口
        { type: 'npc', id: 'courier', spr: 'courier', x: 29, y: 5, still: true, when: f => G.folk.courierAt(f) === 'hotspring' },
        { type: 'station', x: 31, y: 5 },
        { type: 'sign', x: 28, y: 3, text: ['【暖泉村】', '往北：寒霜嶺'] }
      ],
      exits: [
        { x: 30, y: 0, w: 2, h: 1, to: 'frost', tx: 19, ty: 28, dir: 1 },
        { x: 19, y: 8, w: 1, h: 1, to: 'hs_bath', tx: 10, ty: 9, dir: 1 }, { x: 6, y: 22, w: 1, h: 1, to: 'hs_hunter', tx: 10, ty: 9, dir: 1 }, { x: 35, y: 16, w: 1, h: 1, to: 'hs_home', tx: 10, ty: 9, dir: 1 }
      ]
    },
    hs_bath: room('澡堂', 'hotspring', 19, 9, m => m.rect(7, 4, 6, 1, ')').rect(2, 7, 3, 1, '+').rect(15, 7, 3, 1, '+').rect(1, 4, 2, 1, '+').rect(17, 4, 2, 1, '+').put(1, 9, '+').put(18, 9, '+'),
      [['bathWall', 1, 1], ['bathCounter', 7, 4], ['bathtub', 2, 7], ['bathtub', 15, 7], ['tubs', 1, 4], ['tubs', 17, 4], ['plant', 1, 9], ['plant', 18, 9]],
      [{ type: 'npc', id: 'bathaunt', spr: 'bathaunt', x: 9, y: 3, when: done('lampSpring') }, ...[[3, 7], [16, 7]].map(([x, y]) => ({ type: 'steam', x, y, big: 0.7, when: done('lampSpring') }))]),
    hs_hunter: room('獵戶家', 'hotspring', 6, 23, m => m.rect(1, 4, 3, 1, '+').rect(15, 4, 4, 1, '+').rect(13, 7, 3, 1, '+').put(1, 9, '+'),
      [['furWall', 1, 1], ['bed', 1, 4], ['snowLogs', 15, 4], ['snowLogs', 17, 4], ['diningTable', 13, 7], ['furMat', 7, 6], ['plant', 1, 9]],
      [{ type: 'pot', x: 18, y: 9 }, { type: 'sign', x: 6, y: 3, text: f => ['（牆上掛著一把弓，弓弦早就鬆了）', f.s_wolf === 2 ? '旁邊用炭筆寫著：「小的那隻留下來了。門不用關。」' : '旁邊用炭筆寫著：「山上的狼群最近不下來了。是在怕什麼？」'] }]),
    hs_home: room('雪妞家', 'hotspring', 35, 17, m => m.rect(1, 4, 6, 1, '+').rect(15, 4, 4, 1, '+').rect(8, 7, 3, 1, '+').put(18, 9, '+'),
      [['snowWall', 1, 1], ['bed', 1, 4], ['bed', 4, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 8, 7], ['plant', 18, 9]],
      [{ type: 'pot', x: 1, y: 9 }, { type: 'pot', x: 17, y: 9 }, { type: 'npc', id: 'snowdad', spr: 'snowdad', x: 12, y: 5 }]),

    // ── 胡楊驛（蜃氣沙漠的東南，穿過岩壁的缺口）：西邊月牙形的湖抱著一間小屋，走木橋過去；東邊茶館、客棧連成一條市集街，街尾圍著駱駝 ──
    poplar: {
      name: '胡楊驛', theme: 'desert', town: true, roof: 'mud', fishSpot: 'oasis',
      build() {
        const m = M(46, 26, '.').frame('#'), trees = [[4, 15], [9, 16], [18, 15], [22, 11], [22, 20], [43, 14], [11, 22], [26, 22], [18, 4]];
        blob(m, '~', 13, 8.6, 9.6, 6.2, 1); blob(m, '.', 13, 5, 6.6, 5, 0);                                // 月牙湖
        house(m, 10, 3, 5, 2, 3); m.rect(13, 8, 2, 8, '='); for (let y = 8; y < 16; y++) for (const x of [13, 14]) if (y < 10 || y > 14) m.put(x, y, '_'); // 湖心的民家、木橋
        house(m, 24, 6, 7, 2, 3); house(m, 32, 4, 10, 3, 4); house(m, 39, 18, 5, 2);                      // 茶館、駝隊客棧（一長排）、放貨的土屋（不開門）
        path(m, '_', 2, [[0, 17], [8, 17], [17, 17], [22, 14], [26, 11], [43, 11]]); path(m, '_', 1, [[27, 10], [27, 11]]); path(m, '_', 1, [[36, 9], [36, 11]]); path(m, '_', 2, [[13, 15], [13, 17]]); // 進來的路，轉上去就是市集街
        path(m, '_', 2, [[35, 12], [34, 16]]);
        for (const [x, y] of trees) m.put(x, y, '"');                                                     // 胡楊
        m.rect(28, 14, 3, 1, '"').rect(37, 14, 2, 1, '"').rect(40, 14, 2, 1, '"').rect(42, 8, 2, 1, '"').rect(36, 21, 2, 1, '"').put(31, 10, 'L').put(25, 14, 'L').put(12, 16, 'L').rect(28, 17, 6, 1, 'f').rect(36, 17, 3, 1, 'f'); // 碗攤、毯子、水缸、趴著的駱駝、駱駝圍欄
        keep(m, [[1, 15, 24, 5], [21, 9, 24, 8], [27, 16, 18, 8], [8, 3, 12, 6], [1, 13, 4, 4]]);
        return grow(m, [['C', 7, 4207], ['o', 7, 4308], ['K', 3, 4409]]);
      },
      decor: [...[[4, 15], [9, 16], [18, 15], [22, 11], [22, 20], [43, 14], [11, 22], [26, 22], [18, 4]].map(([x, y], i) => ['poplar' + (1 + i % 2), x, y]), ['rugs', 37, 14], ['rugs', 40, 14], ['waterJars', 42, 8], ['camelLie', 36, 21]],
      ents: [
        { type: 'prop', k: 'stall1', x: 28, y: 14, when: not(done('bowls')) }, { type: 'prop', k: 'stall0', x: 28, y: 14, when: done('bowls') },
        { type: 'npc', id: 'bowlman', spr: 'bowlman', x: 31, y: 14 }, ...[[33, 19], [30.6, 19.4]].map(([x, y], i) => ({ type: 'npc', id: 'camelman', spr: 'camelman', x, y, still: true, when: f => i === (f.s_lampPoplar === 2 ? 1 : 0) })), // 駝隊長：駱駝回來以後站在牠們旁邊刷毛
        // 平常的居民（folk3.js）：餅攤、寶石攤、樹蔭下的棋、茶館門口的胡琴、頂水罐走木橋
        { type: 'stall', k: 'nang', x: 39, y: 9.6, solid: true }, { type: 'npc', id: 'breadaunt', spr: 'breadaunt', x: 40.4, y: 9.7 }, { type: 'stall', k: 'gems', x: 39.9, y: 15.7, solid: true }, { type: 'npc', id: 'gemman', spr: 'gemman', x: 38.7, y: 15.6 },
        { type: 'npc', id: 'oldchess', spr: 'oldchess', x: 15, y: 20.6, home: 3, face: 3, want: 3 }, { type: 'stall', k: 'chess', x: 16.1, y: 20.6, solid: true }, { type: 'npc', id: 'porter', spr: 'porter', x: 17.2, y: 20.6, home: 2, face: 2, want: 2 },
        { type: 'npc', id: 'fiddler', spr: 'fiddler', x: 25.2, y: 10.1 }, { type: 'npc', id: 'jargirl', spr: 'jargirl', x: 17, y: 17 }, { type: 'npc', id: 'courier', spr: 'courier', x: 9, y: 18, still: true, when: f => G.folk.courierAt(f) === 'poplar' },
        { type: 'pet', k: 'donkey', x: 37, y: 19, r: 0.9 },
        ...[[29, 19], [31, 22], [34, 22]].map(([x, y], i) => ({ type: 'camel', id: 'home' + i, x, y, when: flag('g_camel' + i) })),              // 找回來的駱駝
        { type: 'qpick', k: 'qdate', id: 'g_date', x: 19, y: 16, q: 'herbs', when: on('herbs') },                                    // 沙棗：掉在湖邊的樹下
        { type: 'station', x: 20, y: 14 },
        { type: 'sign', x: 5, y: 16, text: ['【胡楊驛】', '往西：蜃氣沙漠'] }
      ],
      exits: [
        { x: 0, y: 17, w: 1, h: 2, to: 'desert', tx: 38, ty: 25, dir: 2 },
        { x: 36, y: 8, w: 1, h: 1, to: 'pp_inn', tx: 10, ty: 9, dir: 1 }, { x: 27, y: 9, w: 1, h: 1, to: 'pp_tea', tx: 10, ty: 9, dir: 1 }, { x: 13, y: 6, w: 1, h: 1, to: 'pp_home', tx: 10, ty: 9, dir: 1 }
      ]
    },
    pp_inn: room('駝隊客棧', 'poplar', 36, 9, m => m.rect(1, 4, 6, 1, '+').rect(13, 4, 6, 1, '+').rect(3, 7, 3, 1, '+').rect(14, 7, 3, 1, '+').put(18, 9, '+'),
      [['camelWall', 1, 1], ['bed', 1, 4], ['bed', 4, 4], ['bed', 13, 4], ['bed', 16, 4], ['diningTable', 3, 7], ['diningTable', 14, 7], ['plant', 18, 9]],
      [{ type: 'npc', id: 'innhost', spr: 'innhost', x: 9.5, y: 5.4 }, { type: 'npc', id: 'inngirl', spr: 'caravan2', x: 6.4, y: 8, when: done('lampPoplar') }, { type: 'npc', id: 'innelder', spr: 'caravan3', x: 13, y: 8, when: done('lampPoplar') },
       { type: 'pot', x: 1, y: 9 }, { type: 'sign', x: 9, y: 3, text: f => ['（牆上貼著一張路線圖，畫滿了線）', '「胡楊驛 → 雲來鎮，三天。」'].concat(f.s_lampPoplar === 2 ? ['「雲來鎮 → 蘆灣村，半天。」', '紅叉的旁邊，又重新畫上了新的線。'] : ['「雲來鎮 → 蘆灣村，半天。」每一條線都被人用紅筆打了叉。']) }]),
    pp_tea: room('茶館', 'poplar', 27, 10, m => m.rect(8, 4, 4, 1, ')').rect(1, 4, 4, 1, '+').rect(16, 4, 3, 1, '+').rect(2, 7, 3, 1, '+').rect(15, 7, 3, 1, '+').put(1, 9, '+').put(18, 9, '+'),
      [['teaWall', 1, 1], ['teaCounter', 8, 4], ['storyMat', 8, 6], ['jarShelf', 1, 4], ['jarShelf', 3, 4], ['wineJars', 16, 4], ['diningTable', 2, 7], ['diningTable', 15, 7], ['plant', 1, 9], ['plant', 18, 9]],
      [{ type: 'npc', id: 'teller', spr: 'teller', x: 9, y: 3 }, // 商隊回來以後，聽眾一個一個變多
        { type: 'npc', id: 'teaman', spr: 'caravan1', x: 6, y: 7.2, when: done('lampPoplar') }, { type: 'npc', id: 'teaelder', spr: 'caravan3', x: 13, y: 7.2, when: f => f.s_lampPoplar === 2 && f.mb15 }, { type: 'npc', id: 'teagirl', spr: 'caravan2', x: 12.6, y: 9, when: f => f.s_lampPoplar === 2 && f.mb30 }]),
    pp_home: room('民家', 'poplar', 13, 7, m => m.rect(1, 4, 3, 1, '+').rect(5, 4, 2, 1, '+').rect(15, 4, 4, 1, '+').rect(8, 7, 3, 1, '+').put(18, 9, '+'),
      [['mudWall', 1, 1], ['bed', 1, 4], ['waterJars', 5, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 8, 7], ['plant', 18, 9]],
      [{ type: 'pot', x: 1, y: 9 }, { type: 'pot', x: 17, y: 9 }]),

    // ── 銅鈴坊（千機城往南）：一條會轉彎的水渠把鎮切成三塊，用橋連起來；房子最多最擠，街上走著上發條的小銅雞 ──
    bellwork: {
      name: '銅鈴坊', theme: 'mech', town: true, roof: 'bell', fishSpot: 'canal',
      build() {
        const m = M(42, 32, '.').frame('#');
        m.rect(18, 1, 3, 21, '~').rect(1, 19, 19, 3, '~');                                                // 水渠：從北邊下來，轉彎往西流
        house(m, 4, 5, 9, 2, 3); house(m, 3, 13, 6, 2); house(m, 22, 4, 7, 3, 3); house(m, 35, 8, 6, 2); house(m, 6, 24, 5, 2, 3); house(m, 31, 25, 7, 2); // 打鐵鋪、放煤的倉房、機關鋪、銅料倉、阿齒家、放成品的倉房
        m.rect(24, 16, 12, 7, 'P');                                                                    // 水渠東邊的廣場
        path(m, '_', 2, [[31, 0], [31, 11], [5, 11]]); m.rect(18, 11, 3, 2, '=').rect(13, 19, 2, 3, '=');           // 進來的大街、兩座橋
        path(m, '_', 2, [[31, 13], [31, 15]]); path(m, '_', 1, [[7, 9], [7, 10]]); path(m, '_', 1, [[25, 9], [25, 10]]); path(m, '_', 2, [[13, 13], [13, 18]]);
        path(m, '_', 2, [[13, 22], [13, 28], [24, 28], [28, 23]]); path(m, '_', 1, [[9, 28], [12, 28]]);              // 南邊的巷子，繞回廣場
        m.rect(29, 18, 2, 1, '"').rect(10, 14, 2, 1, '"').rect(15, 8, 2, 1, '"').rect(37, 15, 2, 1, '"').put(33, 9, '"').put(29, 27, '"').rect(17, 25, 2, 1, '"').put(24, 15, 'L').put(35, 15, 'L').put(24, 23, 'L').put(35, 23, 'L').put(16, 10, 'L').put(22, 13, 'L').put(16, 23, 'L'); // 走馬燈、礦車、大銅鈴、齒輪堆、水盆
        keep(m, [[3, 9, 15, 4], [9, 12, 9, 7], [21, 9, 13, 6], [22, 14, 19, 11], [5, 22, 25, 8], [29, 1, 6, 12]]);
        return grow(m, [['$', 8, 5207], ['|', 5, 5308], ['x', 4, 5409]]);
      },
      decor: [['oreCart', 10, 14], ['bigBell', 37, 15], ['gearPile', 33, 9], ['gearPile', 29, 27], ['oreCart', 15, 8]],
      ents: [
        { type: 'prop', k: 'lampBroken', x: 29, y: 18, when: not(done('lampBell')) }, { type: 'runlamp', x: 29, y: 18, when: done('lampBell') },
        { type: 'prop', k: 'basin0', x: 17, y: 25, when: not(done('gearpet')) }, { type: 'prop', k: 'basin1', x: 17, y: 25, when: done('gearpet') },
        { type: 'npc', id: 'cogboy', spr: 'cogboy', x: 16, y: 26 },
        // 平常的居民（folk3.js）：推煤車、敲鐘、抓銅雞的兩個學徒、渠邊刷齒輪、送貨木偶；黑貓睡在倉房前面
        { type: 'npc', id: 'coalboy', spr: 'coalboy', x: 5, y: 11 }, { type: 'npc', id: 'belltuner', spr: 'belltuner', x: 39.5, y: 15.3 }, { type: 'npc', id: 'nailkid', spr: 'nailkid', x: 27, y: 20 }, { type: 'npc', id: 'rivetkid', spr: 'rivetkid', x: 32, y: 18 }, { type: 'npc', id: 'washgear', spr: 'washgear', x: 9.5, y: 17.6 }, { type: 'npc', id: 'wheelbot', spr: 'wheelbot', x: 11, y: 28 },
        { type: 'npc', id: 'courier', spr: 'courier', x: 22, y: 11, still: true, when: f => G.folk.courierAt(f) === 'bellwork' }, { type: 'pet', k: 'napcat', x: 35.4, y: 29 },
        { type: 'wind', x: 26, y: 14, r: 2 }, { type: 'wind', x: 33, y: 21, r: 2 }, { type: 'wind', x: 20, y: 27, r: 1.5 },
        { type: 'station', x: 33, y: 13 },
        { type: 'sign', x: 30, y: 3, text: ['【銅鈴坊】', '往北：千機城'] }
      ],
      exits: [
        { x: 31, y: 0, w: 2, h: 1, to: 'gearcity', tx: 28, ty: 28, dir: 1 },
        { x: 7, y: 8, w: 1, h: 1, to: 'bw_forge', tx: 10, ty: 9, dir: 1 }, { x: 25, y: 8, w: 1, h: 1, to: 'bw_shop', tx: 10, ty: 9, dir: 1 }, { x: 9, y: 27, w: 1, h: 1, to: 'bw_home', tx: 10, ty: 9, dir: 1 }
      ]
    },
    bw_forge: room('打鐵鋪', 'bellwork', 7, 9, m => m.rect(8, 4, 4, 1, ')').rect(2, 4, 3, 1, '+').put(6, 6, '+').rect(15, 4, 2, 1, '+').put(18, 4, '+').rect(14, 7, 2, 1, '+'),
      [['forgeWall', 1, 1], ['forgeCounter', 8, 4], ['furnace', 2, 4], ['anvil', 6, 6], ['oreCart', 15, 4], ['gearPile', 17.7, 4], ['lumber', 14, 7]],
      [{ type: 'npc', id: 'smith', spr: 'smith', x: 9, y: 3 }, { type: 'pot', x: 18, y: 9 }]),
    bw_shop: room('機關鋪', 'bellwork', 25, 9, m => m.rect(7, 4, 6, 1, ')').rect(1, 4, 3, 1, '+').put(16, 4, '+').put(18, 4, '+').put(2, 7, '+').rect(14, 7, 3, 1, '+'),
      [['gearWall', 1, 1], ['gearCounter', 7, 4], ['workbench', 1, 4], ['gearPile', 15.7, 4], ['gearPile', 17.7, 4], ['gearPile', 2, 7], ['workbench', 14, 7]],
      [{ type: 'npc', id: 'gearmaid', spr: 'gearmaid', x: 9, y: 3 }]),
    bw_home: room('阿齒家', 'bellwork', 9, 28, m => m.rect(1, 4, 3, 1, '+').rect(15, 4, 4, 1, '+').rect(8, 7, 3, 1, '+').put(5, 4, '+').put(18, 9, '+'),
      [['bellWall', 1, 1], ['bed', 1, 4], ['gearPile', 5, 4], ['jarShelf', 15, 4], ['sacks', 17, 4], ['diningTable', 8, 7], ['plant', 18, 9]],
      [{ type: 'pot', x: 1, y: 9 }, { type: 'sign', x: 12, y: 3, text: ['（一張舊圖紙，畫著一具高大的木人）', '「守門的將軍，第七版。胸口的齒輪改大，跑起來才穩。」', '「有牠在，大家晚上就能安心睡了。」'] }]),

    // ── 第 2 座迷宮：河底水府（3x3 的房間格，9 間全用）──
    //   (0,0) 大鑰匙房   (1,0) 魔王房（鯰魚大王）  (2,0) 寶物房（水龍珠）
    //   (0,1) 河童房     (1,1) 中央大廳           (2,1) 東廂（往北的通道被裂石擋住）
    //   (0,2) 急流房     (1,2) 入口               (2,2) 螃蟹房（入口被裂石擋住）
    // 流程：入口東邊用霹靂彈炸開 → 螃蟹房清房得小鑰匙①；入口西邊逆著急流走到底，打破藍罐得小鑰匙②
    //       → 大廳兩側的鎖門 → 西邊拿大鑰匙；東邊再炸一次裂石，拿水龍珠 → 大廳北邊的魔王大門
    palace: {
      // 2026-12-25 重新規劃：一圈繞著中央魔王池的環形水道。一進門正對著魔王大門，但大門鎖著；
      // 水一直順時針流（入口 → 西南 → 西 → 西北 → 北 → 東北 → 東），有兩段急到逆著走不過去：河童房往北（上去就回不來）、水車房往南（下不去）。
      // 繞大半圈拿到水龍珠，打對岸的水車讓整圈水流倒轉，才下得去、回得來。螃蟹房也有一座水車，倒轉之後還能再轉回來，不會卡死
      name: '河底水府', indoor: true, dungeon: true, tier: 0, bossHp: 28, theme: 'water', flow: [1, 0], ver: 2, spring: [1, 2, 14, 9],
      wheelOn: '水車換了個方向轉——整圈水流倒過來了！往南的急流變成往下沖。', wheelOff: '水車又轉回原本的方向，整圈水流也跟著轉回來了。',
      build() {
        const m = Dungeon(3, 3);
        // 每間房間的地板（房間內 x 1～18、y 2～10）：. 地板、~ 深水、r 急流（方向見 currents）、= 橋、w 石牆、L 燈、j 開關、4 水車、u 往上的樓梯
        const ROOMS = {
          '1,2': [ // F 入口：一條往西流的水道橫過房間，中間一座橋；正北就是魔王大門
            '~~~~~~L....L~~~~~~',
            '~~~~~~......~~~~~~',
            '~...~~......~~...~',
            'rrrrrrrr==rrrrrrrr',
            'rrrrrrrr==rrrrrrrr',
            'rrrrrrrr==rrrrrrrr',
            '~~...~......~...~~',
            '~~...~......~...~~',
            '~~...~...u..~...~~'],
          '0,2': [ // G 西南急流房：水從東邊進來，往西、往北、再往東繞到北邊的門；東南角往上游逆流走，罐子裡有小鑰匙①
            '~rrrrrrrrr~~~~~~~~',
            '~rrrrrrrrr~~~~~~~~',
            '~rr~~~~~~~~~~~~~~~',
            '~rr~~~~......~~~~~',
            '~rrrrrrrrrrrrrrrrr',
            '~rrrrrrrrrrrrrrrrr',
            '~~~~~~~~~~~~~rr~~~',
            '~~~~~~~~~~~~~rr~~~',
            '~~~~~~~~~~~~.rr.~~'],
          '0,1': [ // H 河童房：兩道矮牆隔出三條往北流的水路，地圖在中間那條的小石台上；北邊的門口水流急得逆著走不過去
            '~rrrrrrrrrrrrrrrr~',
            '~rrrrwwrrrrwwrrrr~',
            '~rrrrwwrrrrwwrrrr~',
            '~rrrrwwrrrrwwrrrr~',
            '~rrrrwwr..rwwrrrr~',
            '~rrrrwwr..rwwrrrr~',
            '~rrrrwwrrrrwwrrrr~',
            '~rrrrwwrrrrwwrrrr~',
            '~rrrrrrrrrrrrrrrr~'],
          '0,0': [ // A 水閘房：被急流沖上來，落在水閘的石屋裡；打開關，東邊房間的水位就降下去
            '~~~~~~~~~~~~~~~~~~',
            '~~~wwwwwwwwwwww~~~',
            '~~~w.....j....w~~~',
            '~~~w..........w~~~',
            '~~~w..........rrrr',
            '~~~w..........rrrr',
            '~~~wwwww..wwwww~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~'],
          '1,0': [ // B 大鑰匙房：一池深水，中間一條往東的急流；水位降下去後，水底露出石台和大鑰匙
            '~~~~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~',
            'rrrrrrrrrrrrrrrrrr',
            'rrrrrrrrrrrrrrrrrr',
            '~~~~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~'],
          '2,0': [ // C 寶物房：水往東流再往南轉；北邊的石台上，清房出現水龍珠
            '~~..............~~',
            '~~..w........w..~~',
            '~~..............~~',
            '~~~~~~~~..~~~~~~~~',
            'rrrrrrrrrr~~~~~~~~',
            'rrrrrrrrrr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~'],
          '2,1': [ // D 水車房：北邊的水往南沖、南邊的大瀑布往北沖，中間一座石台；對岸是水車
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~......~~~~~~',
            '~~~~~~......~~~4~~',
            '~~~~~~......~~~4~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~',
            '~~~~~~~~rr~~~~~~~~'],
          '2,2': [ // E 螃蟹房：從北邊被沖下來；清房拿小鑰匙②、羅盤，往西的鎖門通回入口；東邊也有一座水車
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
        // 魔王房（正中央）：一大池深水，鯰魚大王在裡面游；進門後柵門關上
        m.room(1, 1); m.box(1, 1, 5, 4, 10, 5, '~').at(1, 1, 9, 11, 'h').at(1, 1, 10, 11, 'h');
        // 門：F←G、G↑H 小鑰匙門、H↑A（急流）、A→B→C、C↓D、D↓E（急流）、F→E 小鑰匙門、F↑魔王大門
        m.door(1, 2, 'left').door(0, 2, 'up', 'n').door(0, 1, 'up').door(0, 0, 'right').door(1, 0, 'right').door(2, 0, 'down').door(2, 1, 'down').door(1, 2, 'right', 'n').door(1, 2, 'up', 'N');
        for (const x of [9, 10]) for (const y of [11, 12, 13]) { m.put(x, y, 'r'); m.put(40 + x, 12 + y, 'r'); } // 兩段急流穿過門口
        return m;
      },
      // 急流的方向（格子座標，先寫到的先算）：順時針。力道 110 的兩段逆著走不過去
      currents: [
        [9, 9, 2, 7, 0, -1, 110],      // H↑A：河童房北邊門口到水閘房（單行道，往北）
        [49, 20, 2, 10, 0, -1, 110],   // D↕E：水車房的大瀑布到螃蟹房（一開始往北沖，所以下不去；水流倒轉後往南沖）
        [15, 6, 4, 2, 1, 0],           // A：出石屋往東
        [21, 6, 18, 2, 1, 0],          // B：往東
        [49, 6, 2, 5, 0, 1], [41, 6, 8, 2, 1, 0], // C：往東再往南
        [49, 2 + 12, 2, 3, 0, 1],      // D：北邊的水往南沖
        [49, 30, 2, 2, -1, 0], [41, 30, 8, 2, -1, 0], // E：往西流向入口
        [21, 29, 18, 3, -1, 0],        // F：往西
        [9, 26, 2, 2, 0, -1], [2, 26, 7, 2, 1, 0], [2, 28, 2, 4, 0, -1], [4, 30, 15, 2, -1, 0], [14, 32, 2, 3, 0, -1, 55], // G：往西、往北、再往東；東南角的支流比較急
        [2, 14, 7, 1, 1, 0], [11, 14, 7, 1, -1, 0], [2, 15, 4, 7, 0, -1], [8, 15, 4, 7, 0, -1], [14, 15, 4, 7, 0, -1], [9, 22, 2, 1, 0, -1], [2, 22, 7, 1, -1, 0], [11, 22, 7, 1, 1, 0] // H：三條水路往北
      ],
      // 水閘：A 房的開關一打，B 房的水位降下去，水底露出石台（大鑰匙的寶箱跟著出現）
      mechs: [{ need: [['sw', 10, 4]], bake: true, msg: '轟隆隆……水閘打開，東邊房間的水位降下去了！', set: (() => { const s = []; for (let y = 3; y <= 10; y++) for (let x = 23; x <= 36; x++) if (y !== 6 && y !== 7 && !(y === 10 || ((x === 23 || x === 36) && (y === 3 || y === 9)))) s.push([x, y, 'k']); for (const [x, y] of [[25, 4], [34, 4], [25, 9], [34, 9]]) s.push([x, y, 'w']); return s; })() }],
      ents: [
        // F 入口
        R(1, 2, 7, 9, { type: 'sign', text: ['【河底水府】', '水道裡的水一直往同一個方向流，會把人往下游推。'] }),
        R(1, 2, 3, 10, { type: 'pot' }), R(1, 2, 16, 10, { type: 'pot' }), R(1, 2, 2, 4, { type: 'pot' }), R(1, 2, 17, 4, { type: 'pot', grey: true }),
        // G 西南急流房：東南角支流上游的藍罐裡有小鑰匙①
        R(0, 2, 16, 10, { type: 'pot', key: 'pal_k1' }), R(0, 2, 13, 10, { type: 'pot', grey: true }),
        R(0, 2, 9, 5, { type: 'jelly' }), R(0, 2, 12, 5, { type: 'jelly' }), R(0, 2, 6, 9, { type: 'carp' }),
        // H 河童房：地圖在中間水路的小石台上
        R(0, 1, 3, 4, { type: 'kappa' }), R(0, 1, 16, 5, { type: 'kappa' }), R(0, 1, 14, 3, { type: 'jelly' }),
        // A 水閘房
        R(0, 0, 5, 4, { type: 'kappa' }), R(0, 0, 13, 4, { type: 'jelly' }),
        // B 大鑰匙房：水位降下去後，石台上出現寶箱（大鑰匙）
        R(1, 0, 13, 6, { type: 'kappa' }), R(1, 0, 9, 3, { type: 'jelly' }), R(1, 0, 13, 9, { type: 'jelly' }),
        R(1, 0, 10, 4, { type: 'chest', id: 'c_pal_bk', item: 'bigkey', mech: 0 }),
        // C 寶物房：清房後出現寶箱（水龍珠）
        R(2, 0, 14, 2, { type: 'kappa' }), R(2, 0, 15, 4, { type: 'crab' }), R(2, 0, 7, 4, { type: 'jelly' }), R(2, 0, 12, 3, { type: 'jelly' }),
        R(2, 0, 9, 3, { type: 'chest', id: 'c_pal_water', item: 'water', clear: true }),
        // D 水車房
        R(2, 1, 4, 3, { type: 'jelly' }), R(2, 1, 2, 9, { type: 'carp' }),
        // E 螃蟹房：清房後出現寶箱（小鑰匙②）
        R(2, 2, 5, 9, { type: 'crab' }), R(2, 2, 15, 9, { type: 'crab' }), R(2, 2, 3, 8, { type: 'kappa' }),
        R(2, 2, 6, 4, { type: 'chest', id: 'c_pal_k1', item: 'key', clear: true }),
        // 魔王房：鯰魚大王；打倒後掉蟠桃，出現寶箱（伸縮棍）
        R(1, 1, 10, 6, { type: 'boss', kind: 'catfish', name: '鯰魚大王', pool: [5, 4, 10, 5] }),
        R(1, 1, 10, 2, { type: 'chest', id: 'c_pal_pole', item: 'pole', clear: true })
      ],
      exits: [{ x: 30, y: 34, w: 1, h: 1, to: 'river', tx: 32, ty: 15, dir: 0 }]
    },

    // ── 西南：赤焰谷（第 3 區）──
    // 熔岩 l：主角踩進去會燙傷、被送回剛才站的地方；妖怪不會走進去。中間一條南北向的熔岩河把山谷分成東西兩半：
    // 從東邊（赤沙河）進來，要站在河岸用伸縮棍打對岸的機關柱，才會架起橋。熔岩湖中間的小島上有寶箱，要有飛雲履才跳得過去
    valley: {
      name: '赤焰谷', theme: 'ash', lava: true,
      build() {
        const m = M(40, 30, '.').frame('#');
        m.rect(26, 21, 14, 2, '_').rect(1, 21, 22, 2, '_').rect(5, 5, 2, 16, '_');  // 東邊入口的路、過橋往西的路、往北到熔岩窟的路
        m.rect(23, 1, 3, 28, 'l');                                                  // 熔岩河
        m.rect(3, 2, 5, 2, 'o').put(3, 4, 'o').put(4, 4, 'o').put(6, 4, 'o').put(7, 4, 'o').put(5, 4, 'S'); // 熔岩窟的入口：一圈大石頭圍著往下的石階
        m.rect(10, 8, 5, 3, 'l').rect(16, 13, 4, 3, 'l').rect(30, 6, 5, 3, 'l').rect(32, 26, 4, 2, 'l'); // 幾處熔岩池
        m.rect(9, 23, 9, 6, 'l');                                                   // 熔岩湖
        m.put(22, 20, 'j');                                                         // 對岸的機關柱
        m.scatter('o', 16, 1301).scatter('K', 22, 1302);
        m.rect(12, 25, 3, 3, '.');                                                  // 湖中的小島（最後才放，免得長出枯樹）
        // 往西到寒霜嶺：一道兩格寬的熔岩溝擋在路口，要有飛雲履才跳得過去
        m.rect(1, 9, 3, 8, 'l').rect(4, 12, 3, 2, '_').rect(0, 12, 2, 2, '_');
        m.rect(36, 13, 3, 3, '.');                                                  // 東邊：火銅的礦脈
        m.rect(34, 23, 3, 3, '.').rect(19, 24, 3, 3, '.');                          // 爆竹鼠的地盤：不長東西，才有地方打飛
        m.rect(34, 1, 3, 2, '.');                                                   // 東北角：從蜃氣沙漠的陡沙坡滑下來的地方（滑過一次就有繩子可以爬回去）
        return m;
      },
      heights: { abyss: [[0, 1, 1, 29], [39, 1, 1, 29], [0, 29, 40, 1]], cliff: [[3, 2, 5, 3]], sink: 'l', falls: [[23, 29, 3]], steps: [[5, 6, 2, 3, 17], [5, 18, 2, 3, 17]] }, // 高低落差的畫法（cliffs.js）
      switches: [{ x: 22, y: 20, set: [[23, 21, '='], [24, 21, '='], [25, 21, '='], [23, 22, '='], [24, 22, '='], [25, 22, '=']], msg: '熔岩河上架起了一座橋！' }],
      ents: [
        { type: 'sign', x: 34, y: 19, text: ['【赤焰谷】', '地上的熔岩一踩就燙傷，千萬小心。'] },
        // 東半邊
        { type: 'salamander', x: 31, y: 13 }, { type: 'popmouse', x: 35, y: 24 }, { type: 'magma', x: 29, y: 25 }, { type: 'turret', x: 36, y: 10 },
        // 西半邊
        { type: 'wisp', x: 9, y: 14 }, { type: 'wisp', x: 18, y: 6 }, { type: 'magma', x: 13, y: 18 }, { type: 'magma', x: 8, y: 16 },
        { type: 'sign', x: 6, y: 11, text: ['【往西：寒霜嶺】'] },
        { type: 'salamander', x: 19, y: 18 }, { type: 'salamander', x: 9, y: 4 }, { type: 'firebat', x: 15, y: 4 }, { type: 'popmouse', x: 20, y: 25 },
        gather('ore', 'g_fire', 37, 14, 'forge', on('forge')),                                                                          // 火銅
        { type: 'chest', id: 'c_valley_heart', item: 'peachbit', x: 13, y: 26 },
        { type: 'chest', id: 'c_valley_gold', item: 'money', amount: 80, x: 37, y: 3 },
      ],
      exits: [
        { x: 39, y: 21, w: 1, h: 2, to: 'river', tx: 1, ty: 21, dir: 3 },
        { x: 0, y: 12, w: 1, h: 2, to: 'frost', tx: 38, ty: 12, dir: 2 },
        { x: 5, y: 4, w: 1, h: 1, to: 'lavacave', tx: 3, ty: 44, dir: 1, tile: 'S' },
        { x: 35, y: 1, w: 1, h: 1, to: 'desert', tx: 13, ty: 27, dir: 1, slope: -1, when: 'dvRope' } // 抓著繩子爬回蜃氣沙漠
      ]
    },

    // ── 第 3 座迷宮：熔岩窟（2026-12-25 重新規劃）──
    //   一座火山的剖面：最底下一排 4 間是山腳，越往上越窄，最頂端是火山口的魔王房
    //   (1,0) J 火鴉王（火山口）
    //   (0,1) H 大鑰匙房   (1,1) I 火口前（靈泉、最快的熔岩潮）
    //   (0,2) E 燭台房     (1,2) F 寶物房（火葫蘆）  (2,2) G 木柵後的岩洞（小鑰匙②、羅盤）
    //   (0,3) A 山腳入口   (1,3) B 熔岩潮走廊        (2,3) C 爆竹房（小鑰匙①）  (3,3) D 熔岩池（地圖，用水龍珠）
    lavacave: {
      name: '熔岩窟', indoor: true, dungeon: true, tier: 1, bossHp: 40, theme: 'lava', lava: true, cool: true, ver: 2, spring: [1, 1, 16, 9],
      // 熔岩潮的節奏：[一輪幾秒, 漲潮幾秒, 'x' 從西往東一波波推過去／'y' 從北邊的火山口往下漫, 預兆幾秒]
      tide: { '1,3': [5.2, 2, 'x', 1], '1,1': [4, 1.6, 'y', 0.8] },
      build() {
        const m = Dungeon(4, 4);
        // 每間房間的地板（房間內 x 1～18、y 2～10）：. 地板、l 熔岩、5 熔岩潮、w 石牆、U 還沒點的燭台、u 往上的樓梯
        const ROOMS = {
          '0,3': [ // A 山腳入口：從赤焰谷的石階下來；北邊一道木柵（要火葫蘆）
            '....ll............',
            '....ll.......ll...',
            '..............l...',
            '.ll...............',
            '.ll...............',
            '..................',
            '......ll..........',
            '......ll.....ll...',
            '..u...........l...'],
          '1,3': [ // B 熔岩潮走廊：熔岩一波波從西往東漫過走道；中間兩塊高起來的石台可以躲
            'llllllll..llllllll',
            'llll5555..5555llll',
            'll55555555555555ll',
            '..555..5555..555..',
            '..555..5555..555..',
            '..555..5555..555..',
            'll55555555555555ll',
            'llll5555555555llll',
            'llllllllllllllllll'],
          '2,3': [ // C 爆竹房：清房拿小鑰匙①；北邊的裂牆通到木柵後的岩洞
            '.ll.............ll',
            '.ll..ww....ww...ll',
            '..................',
            'lll....llll....lll',
            '.......llll.......',
            '.......llll.......',
            'lll....llll....lll',
            '..................',
            '.ll..ww....ww..ll.'],
          '3,3': [ // D 熔岩池：中間的小島上有地圖；用水龍珠把熔岩澆成石頭踩過去
            '.....lllllllllllll',
            '.....lllllllllllll',
            '.....lllllllllllll',
            '.....lll...lllllll',
            '.....lll...lllllll',
            '.....lll...lllllll',
            '.....lllllllllllll',
            '.....lllllllllllll',
            '.....lllllllllllll'],
          '0,2': [ // E 燭台房：四座燭台全部點亮，北邊的石門才打開（上面兩座被熔岩圍著，要遠遠地射火球）
            '.lll..........lll.',
            '.lUl..........lUl.',
            '.lll..........lll.',
            '......w....w......',
            '..................',
            '......w....w......',
            '..................',
            '..U............U..',
            '..................'],
          '1,2': [ // F 寶物房：清房拿火葫蘆
            '.ll............ll.',
            '.ll..w......w..ll.',
            '..................',
            '....ll......ll....',
            '....ll......ll....',
            '..................',
            '.....w......w.....',
            '.ll............ll.',
            '.ll............ll.'],
          '2,2': [ // G 木柵後的岩洞：藍罐裡有小鑰匙②，寶箱裡是羅盤；往下的裂牆炸開接回爆竹房
            'www.....llll......',
            'ww......llll....ww',
            '..........ll.....w',
            '...ww...........ww',
            '...ww.....ww......',
            '..........ww......',
            'll..............ll',
            'lll..ll.......llll',
            'lll..ll.......llll'],
          '0,1': [ // H 大鑰匙房：一道道熔岩溝隔出彎來彎去的路；清房拿大鑰匙
            '..................',
            '..llllll..llllll..',
            '..................',
            'lll....llll....lll',
            '..................',
            '..llllll..llllll..',
            '..................',
            'lll....llll....lll',
            '..................'],
          '1,1': [ // I 火口前：火山口的熔岩一波波往下漫，整座迷宮最快的熔岩潮；中間是滾燙的熔岩坑，兩邊各一塊石台；靈泉在進門的地方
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
        // 魔王房（火山口）：四根柱子、角落的小熔岩池；進門後柵門關上
        m.room(1, 0);
        for (const [x, y] of [[4, 4], [15, 4], [4, 8], [15, 8]]) m.at(1, 0, x, y, 'w');
        for (const [x, y] of [[1, 2], [17, 2]]) m.box(1, 0, x, y, 2, 1, 'l');
        // 門：A→B→C→D、B↑F 小鑰匙門、F→G 木柵、G↓C 裂牆、A↑E 木柵、E↑H 燭台石門、F↑I 小鑰匙門、I↑J 魔王大門
        m.door(0, 3, 'right').door(1, 3, 'right').door(2, 3, 'right').door(1, 3, 'up', 'n').door(1, 2, 'right', 'z').crack(2, 2, 'down');
        m.door(0, 3, 'up', 'z').door(0, 2, 'up', 'Z').door(1, 2, 'up', 'n').door(1, 1, 'up', 'N');
        m.at(1, 0, 9, 11, 'h').at(1, 0, 10, 11, 'h');
        return m;
      },
      // 燭台房的四座燭台全部點亮，北邊的石門打開
      lamps: [{ need: [[3, 27], [16, 27], [3, 33], [16, 33]], set: [[9, 25, 'k'], [10, 25, 'k']], msg: '四座燭台都亮了——北邊的石門打開了！' }],
      ents: [
        // A 山腳入口
        R(0, 3, 6, 8, { type: 'sign', text: ['【熔岩窟】', '踩進熔岩會被燙傷。地上發紅、冒泡泡，就是熔岩要漫上來了。'] }),
        R(0, 3, 17, 10, { type: 'pot' }), R(0, 3, 1, 2, { type: 'pot' }), R(0, 3, 16, 2, { type: 'firebat' }),
        // B 熔岩潮走廊
        R(1, 3, 13, 3, { type: 'firebat' }),
        // C 爆竹房：清房後出現寶箱（小鑰匙①）
        R(2, 3, 12, 2, { type: 'firebat' }), R(2, 3, 15, 4, { type: 'popmouse' }), R(2, 3, 14, 9, { type: 'popmouse' }), R(2, 3, 13, 6, { type: 'salamander' }),
        R(2, 3, 10, 9, { type: 'chest', id: 'c_lav_k1', item: 'key', clear: true }),
        // D 熔岩池：小島上的地圖（DUN_ITEMS）、兩個一定掉法力珠的罐子（免得法力用完回不去）
        R(3, 3, 9, 7, { type: 'pot', give: 'orb' }), R(3, 3, 11, 7, { type: 'pot', give: 'orb' }), R(3, 3, 2, 10, { type: 'pot' }),
        R(3, 3, 14, 4, { type: 'firebat' }),
        // E 燭台房
        R(0, 2, 4, 5, { type: 'wisp' }), R(0, 2, 13, 4, { type: 'salamander' }), R(0, 2, 15, 8, { type: 'magma' }),
        // F 寶物房：清房後出現寶箱（火葫蘆）
        R(1, 2, 9, 3, { type: 'salamander' }), R(1, 2, 3, 6, { type: 'firebat' }), R(1, 2, 16, 6, { type: 'popmouse' }), R(1, 2, 15, 3, { type: 'magma' }),
        R(1, 2, 10, 6, { type: 'chest', id: 'c_lav_fire', item: 'fire', clear: true }),
        // G 木柵後的岩洞：藍罐裡有小鑰匙②，羅盤（DUN_ITEMS）
        R(2, 2, 17, 6, { type: 'pot', key: 'lav_k2' }), R(2, 2, 13, 10, { type: 'pot', grey: true }), R(2, 2, 14, 4, { type: 'pot' }),
        R(2, 2, 9, 8, { type: 'magma' }), R(2, 2, 15, 8, { type: 'wisp' }), R(2, 2, 7, 3, { type: 'salamander' }),
        // H 大鑰匙房：清房後出現寶箱（大鑰匙）
        R(0, 1, 3, 4, { type: 'wisp' }), R(0, 1, 16, 4, { type: 'wisp' }), R(0, 1, 12, 6, { type: 'magma' }), R(0, 1, 2, 4, { type: 'salamander' }),
        R(0, 1, 10, 6, { type: 'chest', id: 'c_lav_bk', item: 'bigkey', clear: true }),
        // I 火口前
        R(1, 1, 9, 2, { type: 'firebat' }),
        // J 魔王房：火鴉王；打倒後掉蟠桃，出現寶箱（飛雲履）。四個藍罐可以補法力
        R(1, 0, 10, 5, { type: 'boss', kind: 'crow', name: '火鴉王' }),
        R(1, 0, 10, 3, { type: 'chest', id: 'c_lav_cloud', item: 'cloud', clear: true }),
        R(1, 0, 2, 9, { type: 'pot' }), R(1, 0, 17, 9, { type: 'pot' }), R(1, 0, 6, 2, { type: 'pot' }), R(1, 0, 13, 2, { type: 'pot' })
      ],
      exits: [{ x: 3, y: 46, w: 1, h: 1, to: 'valley', tx: 5, ty: 5, dir: 0 }]
    },

    // ── 第 4 區：寒霜嶺（赤焰谷往西，跳過熔岩溝）──
    // 中間是一大片結冰的湖（會滑）；北邊一道山崖，缺口被大冰塊堵住，要用火葫蘆融掉才到得了冰晶宮
    // 西南的池塘中間有小島（要用寒冰珠把水凍成冰路）；東南那圈石頭有一顆是小狸妖變的，要用照妖鏡照開
    frost: {
      name: '寒霜嶺', theme: 'snow', fishSpot: 'frost',
      build() {
        const m = M(40, 30, '.').frame('#');
        m.rect(26, 12, 14, 2, '_');                                                 // 東邊入口的路
        m.rect(12, 9, 14, 10, 'i');                                                 // 結冰的湖
        for (const [x, y] of [[15, 12], [22, 11], [19, 15], [24, 17], [14, 17]]) m.put(x, y, 'o'); // 湖面上凍住的石頭
        m.rect(1, 6, 38, 2, '#').rect(18, 6, 2, 2, 'I');                            // 北邊的山崖；缺口被冰塊堵住
        m.rect(18, 3, 2, 3, '_').rect(18, 8, 2, 1, '_');                            // 往冰晶宮的路
        m.rect(17, 1, 5, 1, 'o').put(17, 2, 'o').put(18, 2, 'o').put(20, 2, 'o').put(21, 2, 'o').put(19, 2, 'S'); // 冰晶宮的入口
        m.rect(2, 19, 10, 8, '~');                                                  // 西南的池塘
        m.rect(30, 20, 7, 6, 'o').put(33, 25, 'Q');                                 // 東南：一圈石頭（下面中間那顆是小狸妖變的）
        m.scatter('E', 30, 1401).scatter('o', 8, 1402);
        m.rect(7, 12, 5, 4, '.').rect(26, 14, 5, 3, '.');                            // 雪獾推雪球的空地
        m.put(35, 6, '_').put(35, 7, '_');                                          // 山崖東邊的窄縫（木閂門從北邊才拉得開）
        m.rect(5, 21, 3, 3, '.').rect(4, 17, 5, 2, '_').rect(31, 21, 5, 4, '.').rect(30, 26, 7, 2, '.').rect(18, 19, 4, 1, '.').rect(19, 20, 2, 10, '_').rect(21, 25, 1, 2, '.'); // 往南到暖泉村的路；池塘中的小島、池邊的空地、石圈裡面和前面（最後才放，免得長出樹）
        return m;
      },
      heights: { abyss: [[0, 1, 1, 29], [39, 1, 1, 29], [0, 29, 19, 1], [21, 29, 19, 1]], tiers: [[1, 6, 17, 2, 1], [20, 6, 15, 2, 1], [36, 6, 3, 2, 1]], cliff: [[17, 1, 5, 2]], steps: [[18, 4, 2, 3, 17], [35, 6, 1, 3, 28]], pines: [[17.7, 1.2], [21.4, 1.1]] }, // 高低落差的畫法（cliffs.js）
      ents: [
        { type: 'sign', x: 35, y: 11, text: ['【寒霜嶺】', '湖面結了冰，走上去會一直滑。'] },
        { type: 'bargate', x: 35, y: 7, from: 'n', msg: '從山崖上拉開了門閂！以後從東邊的入口就能直接上山了。' },
        { type: 'snowbadger', x: 9, y: 13 }, { type: 'snowman', x: 32, y: 17 }, { type: 'snowman', x: 25, y: 21 },
        { type: 'icebat', x: 30, y: 4 }, { type: 'icebat', x: 8, y: 3 }, { type: 'snowbadger', x: 27, y: 15 },
        { type: 'snowwolf', x: 14, y: 22 }, { type: 'snowwolf', x: 34, y: 9 }, { type: 'snowwolf', x: 26, y: 26 },
        { type: 'icecrystal', x: 5, y: 10 }, { type: 'icecrystal', x: 37, y: 18 }, { type: 'icecrystal', x: 11, y: 4 },
        { type: 'sign', x: 21, y: 26, text: f => ['【往南：暖泉村】', '村裡的泉水終年都是熱的，走累了去泡一泡。', f.s_lampSpring === 2 ? '（小字劃掉，改成：澡堂開張，一次 8 兩！）' : '（下面有一行新寫的小字：泉眼結冰，澡堂暫停。）'] },
        ...[[4, 13], [27, 19], [36, 14]].map(([x, y], i) => ({ type: 'icespring', id: 'g_ice' + i, x, y, when: f => f.s_lampSpring >= 1 })),   // 結冰的泉眼：火葫蘆融得開
        { type: 'qpick', k: 'qlotus', id: 'g_lotus', x: 25, y: 4, q: 'herbs', when: on('herbs') },                                      // 雪蓮：長在北邊的山崖上
        gather('ore', 'g_cold', 6, 4, 'forge', on('forge')),                                                                           // 寒鐵
        { type: 'pup', x: 16, y: 25, when: f => f.s_wolf === 1 && f.boss_icepalace && !f.pup },                                          // 落單的小狼
        { type: 'chest', id: 'c_frost_gold', item: 'money', amount: 100, x: 6, y: 22 },
        { type: 'chest', id: 'c_frost_heart', item: 'peachbit', x: 33, y: 22 }
      ],
      exits: [
        { x: 39, y: 12, w: 1, h: 2, to: 'valley', tx: 1, ty: 12, dir: 3 },
        { x: 19, y: 29, w: 2, h: 1, to: 'hotspring', tx: 30, ty: 1, dir: 0 },
        { x: 19, y: 2, w: 1, h: 1, to: 'icepalace', tx: 49, ty: 55, dir: 1, tile: 'S' }
      ]
    },

    // ── 第 4 座迷宮：冰晶宮（2026-12-25 重新規劃）──
    //   雪花形：中央圓廳＋西、北、東三條冰臂，每條冰臂的盡頭有一座冰晶；三座都點亮，圓廳中間的地板裂開，露出往下的冰階通到霜狼
    //                    (2,0) H 冰晶②（推石墩當煞車的鏡冰滑道）
    //                    (2,1) G 寶物房（寒冰珠）
    //   (0,2) E 冰晶①   (1,2) D 雪人房   (2,2) C 中央圓廳   (3,2) F 水池房   (4,2) I 冰晶③（大鑰匙）
    //                    (2,3) B 鏡冰滑道（小鑰匙①）
    //                    (2,4) A 入口                                  地下一層 (5,4) J 霜狼
    icepalace: {
      name: '冰晶宮', indoor: true, dungeon: true, tier: 1, bossHp: 42, theme: 'ice', ver: 2, spring: [2, 2, 17, 9], freezeFlow: true,
      floors: [{ name: '地面層', tag: '上', x: 0, y: 0, w: 5, h: 5 }, { name: '地下一層', tag: '下', x: 5, y: 4, w: 1, h: 1 }],
      stairs: [[49, 29, 110, 58, 2]],                 // 圓廳中間的冰階（兩格寬：第 5 個數字是前一頭幾格寬）（三座冰晶都亮才露出來）↔ 霜狼的房間
      stands: [[45, 30], [47, 27], [54, 30]],         // 圓廳的三座冰晶台（西、北、東）：跟著冰晶亮，自己打不亮
      currents: [[84, 26, 3, 9, -1, 0, 110]],         // 冰晶③房門口的急流：往西沖，逆著走不過去（寒冰珠凍住才過得去）
      build() {
        const m = Dungeon(6, 5);
        // 每間房間的地板（房間內 x 1～18、y 2～10）：. 地板、i 冰面（會滑）、7 鏡冰（一滑到底）、~ 冷水、r 急流、w 石牆、I 冰塊、8 冰晶、L 燈、u 往上的樓梯
        const ROOMS = {
          '2,4': [ // A 入口：從寒霜嶺的石階下來
            '..................',
            '..ii..........ii..',
            '..ii..........ii..',
            '..................',
            '.....w......w.....',
            '..................',
            '..................',
            '........u.........',
            '..................'],
          '2,3': [ // B 鏡冰滑道：一踩上鏡冰就一路滑到撞牆；看準石柱的位置滑到北邊的出口，右上角的小台子上有小鑰匙①
            'wwwwwwww..wwwww...',
            '7777777777777w7777',
            'w7777777777777777w',
            '777777777w7777777w',
            '777777w77w77777777',
            '777777777777777777',
            '777777777777777777',
            '77777777w777777777',
            'ww...............w'],
          '2,2': [ // C 中央圓廳：三座冰晶台、靈泉；中間被冰封住的石台，三座冰晶都亮了會裂開露出冰階（前面是魔王大門）
            '..................',
            '......8.....L.....',
            '.......wwww.......',
            '.......wwww.......',
            '....8..wNNw..8....',
            '..................',
            '..ii..........ii..',
            '..ii..........ii..',
            '..................'],
          '1,2': [ // D 西臂：雪人房，清房後西邊的柵門才打開
            '..................',
            '..w..........w....',
            '......iiiiii......',
            '......iiiiii......',
            '......iiiiii......',
            '......iiiiii......',
            '..w..........w....',
            '..................',
            '..................'],
          '0,2': [ // E 西臂盡頭：冰晶①被厚厚的冰塊包住（火葫蘆融掉）；地圖在右邊
            '..................',
            '...IIIII..........',
            '...II8II..........',
            '...IIIII..........',
            '..................',
            '.........w........',
            '..ii..........ii..',
            '..w..........w....',
            '..................'],
          '2,1': [ // G 北臂：寶物房，清房拿寒冰珠
            '..................',
            '...w..........w...',
            '.....iiiiiiii.....',
            '.....iiiiiiii.....',
            '.....iiiiiiii.....',
            '.....iiiiiiii.....',
            '...w..........w...',
            '..................',
            '..................'],
          '2,0': [ // H 北臂盡頭：冰晶②在左上角的凹槽裡；鏡冰上一塊石墩，推到對的位置當煞車才滑得到
            'ww8wwwwwwwwwwwwwww',
            'w77777777777777777',
            '7777777777w7777777',
            '777777777777777w77',
            '77w7777ww77w7w7777',
            '777777777777777777',
            '7777777777777w7777',
            '777777777w77777777',
            'www..............w'],
          '3,2': [ // F 東臂：一大池冷水，中間一座小島；用寒冰珠凍出一條路，對岸拿小鑰匙②、羅盤
            '..~~~~~~~~~~~~....',
            '..~~~~~~~~~~~~....',
            '..~~~~~~~~~~~~....',
            '..~~~~~..~~~~~....',
            '..~~~~~..~~~~~....',
            '..~~~~~..~~~~~....',
            '..~~~~~~~~~~~~....',
            '..~~~~~~~~~~~~....',
            '..~~~~~~~~~~~~....'],
          '4,2': [ // I 東臂盡頭：門口一道往西沖的急流（寒冰珠凍住才過得去）；清房拿大鑰匙，東邊是冰晶③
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
        // 霜狼（地下一層）：中間一大片冰面、四根柱子；從圓廳的冰階走下來
        m.room(5, 4); m.box(5, 4, 5, 4, 10, 5, 'i'); for (const [x, y] of [[4, 4], [15, 4], [4, 8], [15, 8]]) m.at(5, 4, x, y, 'w'); m.at(5, 4, 10, 10, 'u');
        // 門：A↑B↑C、C←D←E（清房才開的柵門）、C↑G 小鑰匙門、G↑H、C→F→I 小鑰匙門
        m.door(2, 4, 'up').door(2, 3, 'up').door(2, 2, 'left').door(1, 2, 'left', 'q').door(2, 2, 'up', 'n').door(2, 1, 'up').door(2, 2, 'right').door(3, 2, 'right', 'n');
        return m;
      },
      mechs: [
        { need: [['sw', 6, 28]], set: [[45, 30, '9']], msg: '冰晶亮了！中央圓廳的一座冰晶台也跟著亮起來。' },
        { need: [['sw', 43, 2]], set: [[47, 27, '9']], msg: '冰晶亮了！中央圓廳的一座冰晶台也跟著亮起來。' },
        { need: [['sw', 96, 29]], set: [[54, 30, '9']], msg: '冰晶亮了！中央圓廳的一座冰晶台也跟著亮起來。' },
        { need: [['sw', 6, 28], ['sw', 43, 2], ['sw', 96, 29]], set: [[49, 29, 'S'], [50, 29, 'S']], bake: true, msg: '三座冰晶都亮了——圓廳中間的冰封裂開，露出往下的冰階！' }
      ],
      ents: [
        // A 入口
        R(2, 4, 5, 8, { type: 'sign', text: ['【冰晶宮】', '西、北、東三條冰臂的盡頭各有一座冰晶。', '三座都點亮，往下的路才會打開。'] }),
        R(2, 4, 2, 10, { type: 'pot' }), R(2, 4, 17, 10, { type: 'pot' }), R(2, 4, 15, 2, { type: 'icecrystal' }),
        // B 鏡冰滑道：右上角小台子上的寶箱（小鑰匙①）
        R(2, 3, 17, 2, { type: 'chest', id: 'c_ice_k1', item: 'key' }), R(2, 3, 12, 5, { type: 'icebat' }),
        // C 中央圓廳
        R(2, 2, 2, 3, { type: 'pot' }), R(2, 2, 17, 3, { type: 'pot' }),
        // D 雪人房：清房後西邊的柵門打開
        R(1, 2, 3, 4, { type: 'snowman' }), R(1, 2, 4, 9, { type: 'snowwolf' }), R(1, 2, 10, 3, { type: 'snowwolf' }), R(1, 2, 9, 10, { type: 'snowbadger' }),
        // E 冰晶①：地圖（DUN_ITEMS）
        R(0, 2, 16, 9, { type: 'icecrystal' }), R(0, 2, 12, 3, { type: 'snowbadger' }),
        // G 寶物房：清房後出現寶箱（寒冰珠）
        R(2, 1, 6, 3, { type: 'snowman' }), R(2, 1, 16, 4, { type: 'snowwolf' }), R(2, 1, 3, 8, { type: 'snowwolf' }), R(2, 1, 16, 8, { type: 'icecrystal' }),
        R(2, 1, 10, 3, { type: 'chest', id: 'c_ice_orb', item: 'ice', clear: true }),
        // H 冰晶②：鏡冰上的石墩
        R(2, 0, 13, 7, { type: 'block' }),
        // F 水池房：對岸的寶箱（小鑰匙②）、羅盤（DUN_ITEMS）；小島上兩個罐子
        R(3, 2, 17, 3, { type: 'chest', id: 'c_ice_k2', item: 'key' }), R(3, 2, 8, 6, { type: 'pot' }), R(3, 2, 9, 7, { type: 'pot' }),
        R(3, 2, 6, 3, { type: 'icebat' }), R(3, 2, 12, 9, { type: 'icebat' }),
        // I 冰晶③：清房後出現寶箱（大鑰匙）
        R(4, 2, 12, 3, { type: 'snowwolf' }), R(4, 2, 14, 9, { type: 'snowbadger' }), R(4, 2, 16, 7, { type: 'icecrystal' }),
        R(4, 2, 11, 6, { type: 'chest', id: 'c_ice_bk', item: 'bigkey', clear: true }),
        // J 魔王房（地下一層）：霜狼；打倒後掉蟠桃，出現寶箱（照妖鏡）。四個藍罐可以補法力
        R(5, 4, 10, 5, { type: 'boss', kind: 'wolf', name: '霜狼' }),
        R(5, 4, 10, 2, { type: 'chest', id: 'c_ice_mirror', item: 'mirror', clear: true }),
        R(5, 4, 2, 9, { type: 'pot' }), R(5, 4, 17, 9, { type: 'pot' }), R(5, 4, 2, 2, { type: 'pot' }), R(5, 4, 17, 2, { type: 'pot' })
      ],
      exits: [{ x: 49, y: 57, w: 1, h: 1, to: 'frost', tx: 19, ty: 3, dir: 0 }]
    },

    // ── 第 5 區：荒墳坡（赤沙河往東，用照妖鏡照出小狸妖）──
    // 夜晚（dark：畫面變暗，主角身邊、燭台、燈籠鬼附近才看得清楚）。滿坡的墳墓和枯樹
    // 北邊古墓的墓門被石板封住，要用火葫蘆點亮兩旁的燭台才會打開：頭一次點亮，霧鬼會把火吞走、飄進墳地（eat），追過去打倒牠，火才回來；西南的石室有裂石（霹靂彈）；東南的石圈被陰氣擋住（長明燈）
    grave: {
      name: '荒墳坡', theme: 'grave', dark: 0.42,
      build() {
        const m = M(40, 30, '.').frame('K');
        for (const y of [8, 11, 17, 20]) for (let x = 26; x <= 36; x += 2) m.put(x, y, 'G');   // 東邊一排排的墳
        for (const y of [19, 22]) for (let x = 3; x <= 15; x += 3) m.put(x, y, 'G');            // 西邊的墳
        m.scatter('K', 18, 1501).scatter('o', 6, 1502).scatter('G', 10, 1503).scatter('b', 10, 1504);
        m.rect(0, 14, 22, 2, '_').rect(20, 4, 2, 12, '_');                                      // 西邊入口的路、往北到古墓的路
        m.rect(16, 4, 10, 4, '.').rect(20, 4, 2, 4, '_');                                       // 墓門前的空地
        m.rect(17, 1, 8, 2, 'o').rect(17, 3, 3, 1, 'o').rect(21, 3, 4, 1, 'o').put(20, 3, 'Z'); // 古墓：一圈大石頭圍著墓門的石板
        m.put(18, 4, 'U').put(23, 4, 'U');                                                      // 墓門兩旁的燭台（還沒點）
        m.rect(1, 23, 8, 6, '.').rect(2, 24, 5, 4, 'o').rect(3, 25, 3, 2, '.').put(4, 24, 'v'); // 西南：小石室（北邊那顆是裂石）
        m.rect(28, 21, 10, 8, '.').rect(29, 24, 8, 5, 'o').rect(30, 25, 6, 3, '.').put(32, 24, 'M').put(33, 24, 'M'); // 東南：石圈的入口被陰氣擋住
        m.rect(16, 23, 7, 6, '.').rect(17, 24, 5, 5, 'o').rect(18, 25, 3, 3, '.').put(19, 24, 'a'); // 南邊：一圈石頭，入口冒著毒瘴（後期：淨瓶）
        for (const [x, y] of GRAVE_FOES.map(q => q.slice(1)).concat([[3, 12]])) m.put(x, y, '.');
        return m;
      },
      heights: { abyss: [[0, 1, 1, 29], [39, 1, 1, 29], [0, 29, 40, 1]], cliff: [[0, 0, 40, 1], [17, 1, 8, 3]], steps: [[20, 5, 2, 3, 17], [20, 11, 2, 3, 17]] }, // 高低落差的畫法（cliffs.js）
      lamps: [{ need: [[18, 4], [23, 4]], eat: [{ lamp: [18, 4], at: [[9, 10], [6, 21]] }, { lamp: [23, 4], at: [[31, 10], [31, 18.5]] }], set: [[20, 3, 'S']], msg: '石板緩緩移開，露出往下的石階！' }],
      ents: [
        { type: 'sign', x: 3, y: 12, text: ['【荒墳坡】', '入夜後一片漆黑，殭屍和鬼火四處遊蕩。'] },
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

    // ── 第 5 座迷宮：古墓（2026-12-25 重新規劃）──
    //   上下兩層的墓穴，上層地上塌陷的洞掉下去就到下層；下層一片漆黑，拿到長明燈之前只看得到身邊一小圈
    //   上層（墓道）  (0,0) A 入口       (1,0) B 棺材房（小鑰匙①）  (2,0) C 陪葬坑（大洞往下跳）
    //                 (0,1) D 壁畫房（照妖鏡照出小狸妖，地圖）  (1,1) E 墓室大廳（靈泉、兩個洞、墓門）  (2,1) F 殭屍將軍
    //   下層（墓室）  (0,2) G 骸骨房（樓梯回入口）  (1,2) H 寶物房（長明燈）  (2,2) I 落坑房
    //                 (0,3) J 黑暗迷宮（小鑰匙②、羅盤）  (1,3) K 陰氣墓室（大鑰匙）  (2,3) L 陷阱房（樓梯回大廳）
    tomb: {
      name: '古墓', indoor: true, dungeon: true, tier: 1, bossHp: 56, bossDmg: 3, theme: 'tomb', dark: 0.9, ver: 2, spring: [1, 1, 10, 3],
      floors: [{ name: '上層（墓道）', tag: '上', x: 0, y: 0, w: 3, h: 2, dark: 0.82 }, { name: '下層（墓室）', tag: '下', x: 0, y: 2, w: 3, h: 2, dark: 0.96 }],
      stairs: [[15, 9, 15, 33], [30, 21, 50, 45], [57, 3, 57, 27]],   // 入口 ↔ 骸骨房、墓室大廳 ↔ 陷阱房、陪葬坑 ↔ 落坑房
      holes: [[24, 17, 2, 2, '0,3'], [35, 17, 2, 2, '2,3']], // 大廳西邊的洞掉到黑暗迷宮、東邊的洞掉到陷阱房（陪葬坑的大洞照預設掉到正下方的落坑房）
      build() {
        const m = Dungeon(3, 4);
        // 每間房間的地板（房間內 x 1～18、y 2～10）：. 地板、w 石牆、0 塌陷的洞、U 還沒點的燭台、V 點著的燭台、Q 小狸妖變的石頭（照妖鏡）、M 陰氣、L 燈、u／S 往上／往下的樓梯
        const ROOMS = {
          '0,0': [ // A 墓道入口：從荒墳坡的石階下來；兩旁的燭台還沒點；東南角的石階往下到骸骨房
            '..................',
            '......U....U......',
            '..................',
            '..w............w..',
            '..................',
            '..................',
            '..w............w..',
            '..............S...',
            '...u..............'],
          '1,0': [ // B 棺材房：一排排石棺推得動，其中一口底下壓著小鑰匙①；東邊的鎖門通往陪葬坑
            '..................',
            '..w...........w...',
            '..................',
            '..................',
            '..................',
            '..................',
            '..................',
            '..w...........w...',
            '..................'],
          '2,0': [ // C 陪葬坑：地板中間一個大洞，跳下去就到下層的落坑房（只能下不能上）；東北角的石階通到落坑房（從底下爬上來的路）
            '..................',
            '...w..........w.S.',
            '..................',
            '.......0000.......',
            '.......0000.......',
            '.......0000.......',
            '..................',
            '...w..........w...',
            '..................'],
          '0,1': [ // D 壁畫房：西邊一間小石室被小狸妖變的石頭封住（照妖鏡照開），裡面是地圖
            '..................',
            '.wwww.............',
            '.w..w.............',
            '.w..Q.............',
            '.wwww.............',
            '..................',
            '..................',
            '..........w..w....',
            '..................'],
          '1,1': [ // E 墓室大廳：靈泉；西邊的洞掉到黑暗迷宮、東邊的洞掉到陷阱房；東邊的墓門兩旁各一座燭台；南邊的石階往下到陷阱房
            '..................',
            '..L............L..',
            '.................U',
            '...00........00...',
            '...00........00...',
            '..................',
            '..................',
            '.........S.......U',
            '..................'],
          '2,1': [ // F 殭屍將軍：四座點著的燭台
            '..................',
            '..................',
            '...V..........V...',
            '..................',
            '..................',
            '..................',
            '...V..........V...',
            '..................',
            '..................'],
          '0,2': [ // G 骸骨房：石階回上層的入口；往南是黑暗迷宮
            '..................',
            '..w..w......w..w..',
            '..................',
            '....V........V....',
            '..................',
            '..................',
            '..w..w......w..w..',
            '..............u...',
            '..................'],
          '1,2': [ // H 寶物房：清房拿長明燈，西邊的柵門也跟著打開
            '..................',
            '...V..........V...',
            '..................',
            '.....w......w.....',
            '..................',
            '.....w......w.....',
            '..................',
            '...V..........V...',
            '..................'],
          '2,2': [ // I 落坑房：從陪葬坑掉下來的地方，一片漆黑，兩座燭台還沒點；東北角的石階爬回陪葬坑
            '..................',
            '..U...........w.u.',
            '..................',
            '..................',
            '..................',
            '..................',
            '..................',
            '...w...........U..',
            '..................'],
          '0,3': [ // J 黑暗迷宮：石牆隔出彎彎曲曲的路，地上到處是塌陷的洞（沒有燈看不清楚）
            '.....0....w.......',
            '.ww..0.ww.w.0000..',
            '..w..0..w.w.......',
            '..w.....w...ww.ww.',
            '..wwww0.w00.......',
            '......0.....00.w..',
            '.0000.www.w....w..',
            '......w...w.00.w..',
            '..ww....0.....ww..'],
          '1,3': [ // K 陰氣墓室：門口和房間裡一團團陰氣（長明燈的強光驅散）；清房拿大鑰匙
            '..................',
            '...MM........MM...',
            '...MM........MM...',
            '.......w..w.......',
            '..................',
            '.......w..w.......',
            '...MM........MM...',
            '...MM........MM...',
            '..................'],
          '2,3': [ // L 陷阱房：從大廳錯的洞掉下來會到這裡；一群殭屍，打完從石階爬回大廳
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
        // 門：A→B、B→C 小鑰匙門、A↓D、D→E 小鑰匙門、E→F 魔王大門（後面還有墓門石板）、G←H 清房才開的柵門、H→I、G↓J、J→K 陰氣
        m.door(0, 0, 'right').door(1, 0, 'right', 'n').door(0, 0, 'down').door(0, 1, 'right', 'n').door(1, 1, 'right', 'N');
        m.at(2, 1, 0, 6, 'Z').at(2, 1, 0, 7, 'Z');
        m.door(1, 2, 'left', 'q').door(1, 2, 'right').door(0, 2, 'down').door(0, 3, 'right', 'M');
        return m;
      },
      // 墓門：大廳東邊兩座燭台點亮，石板移開（變成魔王房的柵門，進去就關上）
      lamps: [{ need: [[38, 16], [38, 21]], set: [[40, 18, 'h'], [40, 19, 'h']], msg: '兩座燭台都亮了——封住墓門的石板移開了！' }],
      ents: [
        // A 入口
        R(0, 0, 9, 5, { type: 'sign', text: ['【古墓】', '墓分上下兩層，地上塌陷的洞會掉到下層。'] }),
        R(0, 0, 2, 2, { type: 'pot' }), R(0, 0, 17, 2, { type: 'pot' }),
        // B 棺材房：石棺（推得動），左下那口底下有小鑰匙①
        ...[[6, 4], [9, 4], [12, 4], [6, 8], [12, 8]].map(([x, y]) => R(1, 0, x, y, { type: 'block', coffin: true })),
        R(1, 0, 9, 8, { type: 'block', coffin: true, key: 'tomb_k1' }),
        R(1, 0, 16, 3, { type: 'zombie' }), R(1, 0, 16, 9, { type: 'ghosthand' }),
        // C 陪葬坑
        R(2, 0, 13, 9, { type: 'skeleton' }), R(2, 0, 16, 9, { type: 'lanternghost' }), R(2, 0, 17, 10, { type: 'pot' }),
        // D 壁畫房：地圖（DUN_ITEMS）在小狸妖變的石頭後面
        R(0, 1, 14, 4, { type: 'lanternghost' }), R(0, 1, 15, 9, { type: 'skeleton' }),
        // E 墓室大廳
        R(1, 1, 7, 7, { type: 'ghosthand' }), R(1, 1, 13, 9, { type: 'paperdoll' }),
        // F 魔王房：殭屍將軍；打倒後掉蟠桃，出現寶箱（隱身衣）。四個藍罐可以補法力
        R(2, 1, 10, 6, { type: 'boss', kind: 'general', name: '殭屍將軍' }),
        R(2, 1, 10, 2, { type: 'chest', id: 'c_tomb_cloak', item: 'cloak', clear: true }),
        R(2, 1, 2, 2, { type: 'pot' }), R(2, 1, 17, 2, { type: 'pot' }), R(2, 1, 2, 10, { type: 'pot' }), R(2, 1, 17, 10, { type: 'pot' }),
        // G 骸骨房
        R(0, 2, 4, 6, { type: 'paperdoll' }), R(0, 2, 12, 9, { type: 'zombie' }),
        // H 寶物房：清房後出現寶箱（長明燈），西邊的柵門打開
        R(1, 2, 9, 3, { type: 'skeleton' }), R(1, 2, 4, 6, { type: 'zombie' }), R(1, 2, 15, 6, { type: 'zombie' }), R(1, 2, 9, 9, { type: 'lanternghost' }),
        R(1, 2, 10, 6, { type: 'chest', id: 'c_tomb_lamp', item: 'lamp', clear: true }),
        // I 落坑房
        R(2, 2, 12, 4, { type: 'paperdoll' }), R(2, 2, 2, 10, { type: 'skeleton' }),
        // J 黑暗迷宮：寶箱（小鑰匙②）、羅盤（DUN_ITEMS）
        R(0, 3, 1, 10, { type: 'chest', id: 'c_tomb_k2', item: 'key' }), R(0, 3, 15, 5, { type: 'ghosthand' }), R(0, 3, 17, 10, { type: 'lanternghost' }),
        // K 陰氣墓室：清房後出現寶箱（大鑰匙）
        R(1, 3, 9, 3, { type: 'zombie' }), R(1, 3, 10, 9, { type: 'zombie' }), R(1, 3, 16, 6, { type: 'lanternghost' }), R(1, 3, 13, 6, { type: 'ghosthand' }),
        R(1, 3, 10, 6, { type: 'chest', id: 'c_tomb_bk', item: 'bigkey', clear: true }),
        // L 陷阱房
        R(2, 3, 5, 5, { type: 'zombie' }), R(2, 3, 14, 4, { type: 'zombie' }), R(2, 3, 5, 9, { type: 'zombie' }), R(2, 3, 14, 9, { type: 'skeleton' })
      ],
      exits: [{ x: 4, y: 10, w: 1, h: 1, to: 'grave', tx: 20, ty: 4, dir: 0 }]
    },

    // ── 第 6 區：蜃氣沙漠（雲來鎮往西）──
    // 東邊峽谷口的兩尊守門石獸（sentry）：看見人就噴出狂沙把人吹回去，要披著隱身衣才過得去；打倒沙蠍女王拿到定風珠之後就不怕了
    // 流沙 y：走進去會被往深處拉、走得很慢，在深處待太久會被吞下去（扣血、送回剛才站的地方）
    // 西北最大的流沙漩渦底下就是流沙古城（vortex：在漩渦中間被吞下去，就會掉進古城）
    // 海市蜃樓 O：看起來是一池綠洲，其實底下是流沙（照妖鏡照得出來）
    // 西南的小沙洲被流沙圍住（飛雲履跳過去）；東北的小廟門口被沙堆堵住（芭蕉扇）；中南往南是一道陡沙坡，滑下去就到赤焰谷（第一次滑下去就綁好繩子，以後爬得回來）
    desert: {
      name: '蜃氣沙漠', theme: 'desert',
      build() {
        const m = M(40, 30, '.').frame('#');
        m.rect(29, 1, 10, 11, '#').rect(29, 18, 10, 11, '#');                                    // 峽谷兩旁的崖壁
        m.scatter('C', 16, 1601, 1, 1, 27, 28).scatter('o', 7, 1602, 1, 1, 27, 28).scatter('K', 4, 1603, 1, 1, 27, 28);
        m.rect(9, 14, 31, 2, '_').rect(9, 10, 2, 4, '_').rect(13, 16, 2, 14, '_');                // 東邊入口往西的路、往北到大流沙漩渦的路、往南的陡沙坡
        m.rect(4, 1, 11, 9, '.').rect(6, 3, 7, 6, 'y');                                           // 西北：大流沙漩渦（底下是流沙古城）
        for (const [x, y] of [[6, 3], [12, 3], [6, 8], [12, 8]]) m.put(x, y, '.');
        for (const [x, y] of [[5, 2], [9, 1], [13, 2], [4, 5], [14, 5], [5, 9], [13, 9]]) m.put(x, y, 'x'); // 一圈斷掉的石柱
        m.rect(20, 2, 8, 7, '.').rect(21, 3, 6, 5, 'o').rect(22, 4, 4, 3, '.').put(23, 7, 'A').put(24, 7, 'A').put(21, 3, 'x').put(26, 3, 'x'); // 東北：被沙埋住一半的小廟
        m.rect(1, 18, 12, 11, '.').rect(2, 19, 10, 9, 'y').rect(5, 22, 4, 3, '.');                // 西南：流沙圍住的小沙洲（四周的流沙都 3 格寬：一直走不停才過得去，停下來會陷進去；穿飛雲履跳得過）
        m.rect(15, 19, 8, 6, '.').rect(16, 20, 6, 4, 'O'); for (const [x, y] of [[16, 20], [21, 20], [16, 23], [21, 23]]) m.put(x, y, '.'); // 中南：海市蜃樓的綠洲
        m.rect(18, 9, 3, 3, 'y').rect(23, 24, 4, 3, 'y');                                         // 幾處小流沙
        m.rect(29, 12, 10, 6, '.').rect(29, 14, 11, 2, '_');                                      // 峽谷（最後才放，免得長出仙人掌）
        m.rect(0, 11, 9, 2, '#').rect(0, 17, 9, 2, '#').rect(1, 13, 8, 4, '.').rect(0, 14, 9, 2, '_').rect(4, 13, 4, 1, '&').rect(3, 14, 4, 2, '&').rect(2, 16, 4, 1, '&'); // 西邊：往千機城的窄谷，中間斜斜一條毒水溝（每一排都是 4 格寬：飛雲履最遠跳 3.5 格，跳不過去；帶著避毒珠才走得過）
        m.rect(31, 4, 7, 5, '.').rect(36, 9, 2, 2, '.').put(36, 11, '%').put(37, 11, '%');            // 峽谷北邊的崖壁裡：古代的藏寶室，入口被刀輪閘擋住（後期：乾坤圈）
        m.rect(27, 25, 13, 2, '_').rect(27, 23, 2, 2, '.').rect(26, 27, 3, 2, '.');                   // 東南的岩壁中間有一道缺口：通到胡楊驛
        m.rect(23, 16, 6, 7, '.').rect(24, 17, 3, 1, 'o').rect(24, 21, 3, 1, 'o').rect(23, 18, 1, 3, 'o').rect(27, 18, 1, 3, 'o').put(23, 19, 'x').put(25, 17, 'Q'); // 東南：一圈石頭（圓圓的，裡面 3×3 格，走丟的駱駝躲在這裡）；北邊正中間那顆是小狸妖變的，從胡楊驛過來要繞到另一面
        for (const [, x, y] of DESERT_FOES) m.put(x, y, '.');
        for (const [x, y] of [[37, 12], [11, 9], [21, 9], [12, 19], [15, 27], [8, 16]]) m.put(x, y, '.');  // 路口和告示牌：這幾格不長東西
        return m;
      },
      sentry: { x0: 30, x1: 36, y0: 12, y1: 17, back: 37.5 },
      vortex: { x: 9, y: 5, to: 'sandcity', tx: 7, ty: 18 },
      ents: [
        { type: 'sign', x: 37, y: 12, text: ['【蜃氣沙漠】', '沙漠裡的綠洲，有時候只是海市蜃樓……'] },
        { type: 'chest', id: 'c_desert_vault', item: 'money', amount: 150, x: 34, y: 5 },
        { type: 'sentry', x: 33, y: 12 }, { type: 'sentry', x: 33, y: 17 },
        { type: 'sign', x: 11, y: 9, text: ['【流沙古城】', '傳說有一座古城，整座沉進了這個流沙漩渦的底下。'] },
        { type: 'sign', x: 8, y: 16, text: ['往西：千機城', '城裡流出來的毒水又深又濃，走進去就沒命了。'] },
        { type: 'sign', x: 15, y: 27, text: ['【往南：赤焰谷】', '前面是一道很陡的沙坡，一踩就滑下去！'] },
        { type: 'sign', x: 28, y: 24, text: ['【往東：胡楊驛】'] },
        ...DESERT_FOES.map(([type, x, y]) => ({ type, x, y })),
        ...[[25.4, 20], [6, 24], [23.4, 5]].map(([x, y], i) => ({ type: 'camel', id: 'g_camel' + i, x, y, lost: true, when: f => f.s_lampPoplar === 1 && !f['g_camel' + i] })), // 走丟的三隻駱駝
        { type: 'chest', id: 'c_desert_gold', item: 'money', amount: 100, x: 8, y: 22 },
        { type: 'chest', id: 'c_desert_heart', item: 'peachbit', x: 25, y: 4 }
      ],
      exits: [
        { x: 39, y: 14, w: 1, h: 2, to: 'hub', tx: 1, ty: 14, dir: 3 },
        { x: 13, y: 29, w: 2, h: 1, to: 'valley', tx: 35, ty: 2, dir: 0, slope: 1 }, // 陡沙坡：第一次滑下去時綁好繩子（flags.dvRope），以後兩邊都能走
        { x: 39, y: 25, w: 1, h: 2, to: 'poplar', tx: 1, ty: 17, dir: 3 },
        { x: 0, y: 14, w: 1, h: 2, to: 'gearcity', tx: 38, ty: 14, dir: 2 }
      ]
    },

    // ── 第 6 座迷宮：流沙古城（2026-12-25 重新規劃）──
    //   一座被沙埋了一半的古城：一條東西大街從西城門直通東邊的王宮，大街兩旁的民宅、神廟、風車塔、市集、地下水道都進得去
    //   (0,0) B 民宅（小鑰匙①）        (2,0) D 神廟（芭蕉扇）                    (4,0) F 風車塔
    //   (0,1) A 西城門  (1,1) G 大街一：沙暴  (2,1) H 噴泉廣場（蜃樓）  (3,1) I 大街三：流沙  (4,1) J 大街四：風口  (5,1) K 沙蠍女王
    //                                    (2,2) C 地下水道（地圖，一片漆黑）            (4,2) E 市集（小鑰匙②、羅盤）  (5,2) L 王宮前院（大鑰匙）
    //   沙暴：大街一一陣一陣往西吹，躲在石柱的背風處、趁風停往前跑；大街四東半邊的「風口」狂風不停，用芭蕉扇搧風車塔的大風車，風口才停（大街一的沙暴同時轉向）
    sandcity: {
      name: '流沙古城', indoor: true, dungeon: true, tier: 2, bossHp: 68, bossDmg: 4, theme: 'ruin', ver: 2, spring: [4, 1, 5, 9],
      darkRooms: { '2,2': 0.94 },
      wind: [{ v: [-1, 0], rooms: ['1,1'], str: 110, beat: [3.6, 2.2] },                          // 大街一：一陣一陣的沙暴
        { v: [-1, 0], rooms: ['4,1'], rect: [92, 14, 7, 9], str: 150, revOff: true }],              // 大街四的風口：狂風不停，風車轉向後才停
      millOn: '大風車倒著轉起來了——風口的狂風停了！大街一的沙暴也轉向往東吹。', millOff: '大風車又轉回來了——風口又颳起狂風，沙暴轉回往西吹。',
      build() {
        const m = Dungeon(6, 3);
        // 每間房間的地板（房間內 x 1～18、y 2～10）：. 沙地、, 石板路、w 牆、x 斷柱、A 沙堆、y 流沙、O 蜃樓的綠洲（底下是流沙）、Q 小狸妖變的石頭、~ 水、U 燭台、u 往上的樓梯、@ 大風車
        const ROOMS = {
          '0,1': [ // A 西城門：從沙漠的流沙漩渦掉進來；西北角的石階爬回沙漠；往北是民宅、往東是大街
            'ww......,,......ww',
            'w.......,,.......w',
            '..x.....,,.....x..',
            '........,,........',
            '..u.....,,,,,,,,,,',
            '........,,,,,,,,,,',
            '..x.....,,.....x..',
            'w................w',
            'ww..............ww'],
          '0,0': [ // B 民宅：西北角被沙埋了；東邊的小房間被一座石墩堵住門口，推開進去翻罐子（小鑰匙①）
            'AAA.........wwwwww',
            'AA..........w....w',
            'A...........,....w',
            '............w....w',
            '..x.........wwwwww',
            '..................',
            '.....x.....x......',
            '..................',
            'ww..............ww'],
          '1,1': [ // G 大街一：沙暴一陣一陣往西吹；街上錯開的斷柱是背風處
            'wwwwwwwwwwwwwwwwww',
            '..................',
            ',,,,,,,,,,,x,,,,,,',
            ',,,x,,,,,,,x,,,,,,',
            ',,,x,,,,,,,,,,,x,,',
            ',,,,,,,x,,,,,,,x,,',
            ',,,,,,,x,,,,,,,,,,',
            '..................',
            'wwwwwwwwwwwwwwwwww'],
          '2,1': [ // H 噴泉廣場：中間的「噴泉綠洲」是海市蜃樓，底下是流沙；往南的井口被小狸妖變的石頭堵住（照妖鏡）；往北是神廟的鎖門
            '.x..x...,,...x..x.',
            '........,,........',
            '.....OOOOOOOO.....',
            '....OOOOOOOOOO....',
            ',,,,OOOOOOOOOO,,,,',
            ',,,,OOOOOOOOOO,,,,',
            '.....OOOOOOOO.....',
            '.x..x..wQQw..x..x.',
            '.......wQQw.......'],
          '2,2': [ // C 地下水道：一片漆黑，水道中間的小島上是地圖（長明燈照得比較遠；燭台點亮也看得見）
            '~~~~~~~~,,~~~~~~~~',
            'U,,,,,,,,,,,,,,,,U',
            ',,~~~~~~~~~~~~~~,,',
            ',,~~~~~~~~~~~~~~,,',
            ',,~~~~,,,,,,~~~~,,',
            ',,~~~~,,,,,,~~~~,,',
            ',,~~~~~~~,~~~~~~,,',
            ',,~~~~~~~,~~~~~~,,',
            'U,,,,,,,,,,,,,,,,U'],
          '2,0': [ // D 神廟：東北角塌了一半，四根石柱；開鎖門進來，清房拿芭蕉扇
            'AAAA..x.....x..www',
            'AAA..............w',
            'AA...x......x.....',
            'A.................',
            '..................',
            '..................',
            '.....x......x.....',
            '..................',
            '..................'],
          '3,1': [ // I 大街三：整條街陷成流沙，只剩幾段石板路；沙蟲從底下鑽出來
            'wwwwwwwwwwwwwwwwww',
            '..yyyy....yyyyy...',
            ',,yyyyy,,,yyyyyy,,',
            ',,,yyy,,,,,yyy,,,,',
            ',,,,,,,yyy,,,,,,,,',
            ',,,,,,yyyyy,,,,,,,',
            ',,yyy,,yyy,,,yyy,,',
            '.yyyyy.....yyyyyy.',
            'wwwwwwwwwwwwwwwwww'],
          '4,1': [ // J 大街四：往北的風車塔被沙堆堵住（芭蕉扇吹開）；東半邊是狂風不停的風口，盡頭是王宮大門；往南是市集
            'ww..x...AA...x..ww',
            'w.......AA.......w',
            '..................',
            ',,,,,,,,,,,,,,,,,,',
            ',,,,,,,,,,,,,,,,,,',
            ',,,,,,,,,,,,,,,,,,',
            ',,,,,,,,,,,,,,,,,,',
            'w.................',
            'ww......,,......ww'],
          '4,0': [ // F 風車塔：圓形的塔裡一座大風車（芭蕉扇搧它就換方向轉）
            'wwww..........wwww',
            'www......@.....www',
            'ww..............ww',
            'w................w',
            '..................',
            '..................',
            'w................w',
            'ww..............ww',
            'wwww....,,....wwww'],
          '4,2': [ // E 市集：一排排攤子、兩片流沙；兩座石墩推上兩塊紅踩板，出現寶箱（小鑰匙②）
            '..................',
            '.ww....ww....ww...',
            '..................',
            '....yyy....yyy....',
            '....yyy....yyy....',
            '..................',
            '.ww....ww....ww...',
            '..................',
            '..................'],
          '5,2': [ // L 王宮前院：開鎖門進來，清房拿大鑰匙
            'www....x..x....www',
            'w................w',
            '...x..........x...',
            '..................',
            '......yyyyyy......',
            '......yyyyyy......',
            '...x..........x...',
            'w................w',
            'www............www'],
          '5,1': [ // K 王宮：沙蠍女王；整片沙地、四根柱子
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
        // 門：A↑B、A→G→H→I→J、H↓C（井口，被小狸妖變的石頭堵住）、H↑D 小鑰匙門、J↑F（沙堆）、J↓E、E→L 小鑰匙門、J→K 魔王大門
        m.door(0, 1, 'up').door(0, 1, 'right').door(1, 1, 'right').door(2, 1, 'down').door(2, 1, 'up', 'n').door(2, 1, 'right').door(3, 1, 'right');
        m.door(4, 1, 'up', 'A').door(4, 1, 'down').door(4, 2, 'right', 'n').door(4, 1, 'right', 'N');
        return m;
      },
      ents: [
        // A 西城門
        R(0, 1, 6, 9, { type: 'sign', text: ['【流沙古城】', '大街上沙暴一陣一陣地吹，小心別被吹走。'] }),
        R(0, 1, 3, 10, { type: 'pot' }), R(0, 1, 16, 10, { type: 'pot' }),
        // B 民宅：石墩堵住東邊小房間的門口；小房間裡的罐子藏著小鑰匙①
        R(0, 0, 13, 4, { type: 'block' }),
        R(0, 0, 17, 3, { type: 'pot', key: 'sand_k1' }), R(0, 0, 16, 5, { type: 'pot' }), R(0, 0, 8, 3, { type: 'pot' }), R(0, 0, 2, 9, { type: 'pot' }),
        R(0, 0, 6, 3, { type: 'scorpion' }), R(0, 0, 15, 9, { type: 'mirage' }),
        // G 大街一：一隻沙狐賊
        R(1, 1, 15, 3, { type: 'sandfox' }),
        // H 噴泉廣場
        R(2, 1, 16, 3, { type: 'scorpion' }), R(2, 1, 3, 9, { type: 'mirage' }), R(2, 1, 16, 9, { type: 'scorpion' }),
        // C 地下水道：小島上的地圖（DUN_ITEMS）
        R(2, 2, 3, 10, { type: 'mirage' }), R(2, 2, 16, 10, { type: 'mirage' }),
        // D 神廟：清房後出現寶箱（芭蕉扇）
        R(2, 0, 4, 5, { type: 'scorpion' }), R(2, 0, 15, 5, { type: 'scorpion' }), R(2, 0, 9, 3, { type: 'sandworm' }), R(2, 0, 15, 9, { type: 'mirage' }),
        R(2, 0, 10, 6, { type: 'chest', id: 'c_sand_fan', item: 'fan', clear: true }),
        // I 大街三：沙蟲
        R(3, 1, 5, 7, { type: 'sandworm' }), R(3, 1, 10, 4, { type: 'sandworm' }), R(3, 1, 14, 8, { type: 'sandworm' }), R(3, 1, 9, 9, { type: 'vulture' }),
        // J 大街四
        R(4, 1, 13, 3, { type: 'vulture' }), R(4, 1, 6, 6, { type: 'scorpion' }),
        // F 風車塔
        R(4, 0, 15, 5, { type: 'sandfox' }), R(4, 0, 4, 9, { type: 'pot' }), R(4, 0, 15, 9, { type: 'pot' }),
        // E 市集：兩座石墩、兩塊紅踩板 → 寶箱（小鑰匙②）；羅盤（DUN_ITEMS）
        R(4, 2, 4, 4, { type: 'block' }), R(4, 2, 15, 7, { type: 'block' }),
        R(4, 2, 4, 9, { type: 'plate', heavy: true }), R(4, 2, 11, 9, { type: 'plate', heavy: true }),
        R(4, 2, 17, 3, { type: 'chest', id: 'c_sand_k2', item: 'key', plates: 0 }),
        R(4, 2, 16, 5, { type: 'scorpion' }), R(4, 2, 7, 7, { type: 'sandworm' }),
        // L 王宮前院：清房後出現寶箱（大鑰匙）
        R(5, 2, 5, 3, { type: 'scorpion' }), R(5, 2, 15, 9, { type: 'scorpion' }), R(5, 2, 13, 4, { type: 'sandworm' }), R(5, 2, 10, 9, { type: 'vulture' }),
        R(5, 2, 10, 3, { type: 'chest', id: 'c_sand_bk', item: 'bigkey', clear: true }),
        // K 魔王房：沙蠍女王；打倒後掉蟠桃，出現寶箱（定風珠）。四個藍罐可以補法力
        R(5, 1, 10, 5, { type: 'boss', kind: 'queen', name: '沙蠍女王' }),
        R(5, 1, 10, 2, { type: 'chest', id: 'c_sand_pearl', item: 'windpearl', clear: true }),
        R(5, 1, 2, 2, { type: 'pot' }), R(5, 1, 17, 2, { type: 'pot' }), R(5, 1, 2, 10, { type: 'pot' }), R(5, 1, 17, 10, { type: 'pot' })
      ],
      plates: [{ need: [[84, 33], [91, 33]] }],   // 市集：兩塊紅踩板都用石墩壓住 → 出現寶箱
      exits: [{ x: 3, y: 18, w: 1, h: 1, to: 'desert', tx: 9, ty: 11, dir: 0 }]
    },

    // ── 第 7 區：鳴雷山（迷霧竹林往北）──
    // 南邊的山口終年颳著狂風（gale：站在裡面會被一直往南吹），要帶著定風珠才走得上去
    // 山上雷雨不停（storm：主角在 y1 以北時，每隔一陣子就有一道雷往主角腳下打，落點先亮起一圈光）
    // 雷樁 e：附近打下來的雷會被它吸過去，打中就吸飽雷（g）；posts 裡同一組的雷樁全部充電，就打開那一組的雷門 m
    // 北邊的驚雷塔：塔門兩旁的兩根雷樁；東北的雷神祠：外面三根雷樁（祠裡有一顆蟠桃）；西北的山洞被裂石堵住（霹靂彈）
    mountain: {
      name: '鳴雷山', theme: 'storm',
      build() {
        const m = M(40, 30, '.').frame('#');
        m.rect(1, 21, 17, 8, '#').rect(22, 21, 17, 8, '#');                                       // 山口兩旁的崖壁
        m.rect(1, 11, 10, 1, '#').rect(27, 17, 11, 1, '#');                                       // 山坡上的幾道石壁
        m.scatter('o', 16, 1701, 1, 1, 38, 20).scatter('T', 12, 1702, 1, 1, 38, 20).scatter('K', 5, 1703, 1, 1, 38, 20);
        m.rect(18, 21, 4, 9, '_').rect(19, 6, 2, 15, '_').rect(8, 15, 11, 2, '_').rect(21, 12, 10, 2, '_'); // 山口的路、往北到驚雷塔的路、往兩邊的小路
        m.rect(14, 1, 12, 8, '.').rect(15, 1, 10, 4, '#').put(19, 4, 'u').put(20, 4, 'u').put(19, 5, 'm').put(20, 5, 'm'); // 驚雷塔的塔基、塔門（雷門）
        m.put(16, 6, 'e').put(23, 6, 'e');                                                         // 塔門兩旁的雷樁
        m.rect(29, 1, 9, 8, '.').rect(30, 2, 7, 6, 'o').rect(31, 3, 5, 4, '.').put(33, 7, 'm').put(34, 7, 'm'); // 東北：雷神祠（石頭圍起來，門口一道雷門）
        m.rect(27, 9, 11, 7, '.').put(28, 10, 'e').put(36, 11, 'e').put(31, 14, 'e');              // 雷神祠外面的三根雷樁
        m.rect(1, 1, 10, 9, '.').rect(2, 2, 7, 5, '#').rect(3, 3, 5, 3, '.').put(5, 6, 'v');      // 西北：裂石堵住的山洞
        m.rect(1, 16, 5, 5, '.').rect(2, 17, 3, 3, 'o').put(3, 18, '.').put(3, 19, 'Q');          // 西南角：一小圈石頭，下面那顆是小狸妖變的
        m.rect(22, 27, 18, 2, '_');                                                                // 山口底下往東：聽雷村（狂風吹不到這條路）
        for (const [, x, y] of MOUNT_FOES) m.put(x, y, '.');
        for (const [x, y] of [[18, 28], [21, 8], [29, 9], [7, 8]]) m.put(x, y, '.');             // 路口和告示牌：這幾格不長東西
        return m;
      },
      heights: { // 高低落差的畫法（cliffs.js）；碰撞還是照上面的格子
        abyss: [[0, 1, 1, 29], [39, 1, 1, 26], [1, 21, 17, 9], [22, 21, 17, 6], [22, 29, 18, 1]], tiers: [[1, 11, 10], [27, 17, 11]],
        steps: [[18, 21, 4, 5, 78], [19, 10, 2, 3, 17], [19, 17, 2, 3, 17]], pines: [[15.8, 1.5], [17.2, 0.9], [22.9, 0.9], [24.1, 1.6]]
      },
      gale: { x0: 18, x1: 21, y0: 21, y1: 27 },
      storm: { y1: 20 },
      posts: [
        { need: [[16, 6], [23, 6]], set: [[19, 5, '_'], [20, 5, '_']], msg: '兩根雷樁都吸飽了雷——驚雷塔的雷門打開了！' },
        { need: [[28, 10], [36, 11], [31, 14]], set: [[33, 7, '_'], [34, 7, '_']], msg: '三根雷樁都吸飽了雷，雷神祠的雷門打開了！' }
      ],
      ents: [
        { type: 'sign', x: 18, y: 28, text: ['【鳴雷山】', '山上雷雨不停。打雷前，落點的地上會先亮起一圈光。'] },
        { type: 'sign', x: 21, y: 8, text: ['【驚雷塔】', '雷樁吸飽了雷，雷門就會開。'] },
        { type: 'sign', x: 23, y: 27, text: ['【往東：聽雷村】'] },
        ...MOUNT_FOES.map(([type, x, y]) => ({ type, x, y })),
        ...[[4, 5], [3, 18], [32, 5]].map(([x, y], i) => ({ type: 'qpick', k: 'qpeg', id: 'g_peg' + i, x, y, q: 'lampThunder', when: on('lampThunder') })), // 三根鼓釘
        gather('ore', 'g_bolt', 12, 3, 'forge', on('forge')),                                                                                       // 雷石
        { type: 'chest', id: 'c_mount_gold', item: 'money', amount: 100, x: 5, y: 4 },
        { type: 'chest', id: 'c_mount_heart', item: 'peachbit', x: 33, y: 4 }
      ],
      exits: [
        { x: 18, y: 29, w: 4, h: 1, to: 'forest', tx: 20, ty: 1, dir: 0 },
        { x: 39, y: 27, w: 1, h: 2, to: 'drumvil', tx: 1, ty: 34, dir: 3 },
        { x: 19, y: 4, w: 2, h: 1, to: 'tower', tx: 30, ty: 56, dir: 1 }
      ]
    },

    // ── 第 7 座迷宮：驚雷塔（2026-12-25 重新規劃）──
    //   五層高塔，每層只有兩三間，一層一層往上爬（地圖上各層擺在不同的地方，只靠樓梯、掉洞、升降台相通）
    //   5F  (3,0) M 塔頂前廳（風很大）  (4,0) N 雷鼓獸
    //   4F  (0,0) J 雷門（雷令旗充三根雷樁）  (1,0) K 大鑰匙房  /  (0,1) L 升降台上端
    //   3F  (5,0) G 雷鳥房  /  (5,1) H 寶物房（雷令旗）  /  (5,2) I 大窗台（樓板塌出一條溝，飛雲履跳過去）
    //   2F  (3,2) D 雷樁房（窗外打雷）  (4,2) E 樓梯間（地圖）  /  (4,3) F 塌樓板（掉下去回 1F）
    //   1F  (0,4) A 守衛房（小鑰匙①）  (1,4) B 塔門  (2,4) C 升降台下端（靈泉）
    tower: {
      name: '驚雷塔', indoor: true, dungeon: true, tier: 2, bossHp: 68, bossDmg: 3, theme: 'tower', ver: 2, spring: [2, 4, 6, 4],
      floors: [{ name: '五樓塔頂', tag: '五樓', x: 3, y: 0, w: 2, h: 1 }, { name: '四樓', tag: '四樓', x: 0, y: 0, w: 2, h: 2 }, { name: '三樓', tag: '三樓', x: 5, y: 0, w: 1, h: 3 },
        { name: '二樓', tag: '二樓', x: 3, y: 2, w: 2, h: 2 }, { name: '一樓', tag: '一樓', x: 0, y: 4, w: 3, h: 1 }],
      stairs: [[4, 57, 69, 31], [94, 45, 105, 9], [110, 33, 8, 9], [36, 9, 65, 9]],   // 1F 守衛房 ↔ 2F 雷樁房、2F 塌樓板 ↔ 3F 雷鳥房、3F 大窗台 ↔ 4F 雷門、4F 大鑰匙房 ↔ 5F 塔頂前廳
      lifts: [[10, 19, 54, 54]],                                                       // 升降台：4F 上端 ↔ 1F 下端（雷令旗充電後通）
      liftMsg: '升降台吸飽了雷，嗡嗡作響——站上去就直達一樓（一樓那頭也能直接上來）！',
      drop: { '4,3': '2,4', '5,2': '4,2' },                                            // 2F 塌樓板掉到 1F 升降台房、3F 大窗台的溝掉到 2F 樓梯間
      storms: ['3,2', '5,2'],                                                          // 窗外會打雷進來的房間：雷樁房、大窗台
      wind: [{ v: [-1, 0], rooms: ['3,0'], str: 100, beat: [3.2, 1.8], drum: true }], // 塔頂前廳：一陣一陣往西吹的強風；drum＝雷鼓獸敲出來的風，定風珠也壓不住（走到這裡的人一定有定風珠）
      build() {
        const m = Dungeon(6, 5);
        // 每間房間的地板（房間內 x 1～18、y 2～10）：. 地板、w 牆、x 柱子、e 雷樁、0 塌掉的樓板、u／S 往上／往下的樓梯、[ 升降台
        const ROOMS = {
          '0,4': [ // A 1F 守衛房：清房拿小鑰匙①；西南角的樓梯上 2F
            'www............www',
            'w................w',
            'w...w......w.....w',
            'w................w',
            'w.................',
            'w.................',
            'w...w......w.....w',
            'w..u.............w',
            'www............www'],
          '1,4': [ // B 1F 塔門：從鳴雷山走下石階進來
            'www............www',
            'w................w',
            'w..w..........w..w',
            'w................w',
            '..................',
            '..................',
            'w..w..........w..w',
            'w................w',
            'www......u.....www'],
          '2,4': [ // C 1F 升降台下端：靈泉；升降台還沒電
            'www............www',
            'w................w',
            'w................w',
            'w................w',
            '.............[...w',
            '.................w',
            'w................w',
            'w................w',
            'www............www'],
          '3,2': [ // D 2F 雷樁房：窗外的雷劈進來，會被附近的雷樁吸過去；三根雷樁都充電，往東的雷門打開。西北角的雷樁被石墩堵在小隔間裡
            '.....w............',
            '.e...w.......e....',
            '.....w............',
            'www.ww............',
            '..................',
            '........S.........',
            '..................',
            '..............e...',
            '..................'],
          '4,2': [ // E 2F 樓梯間：地圖；往南是塌樓板房
            'www............www',
            'w................w',
            'w..w..........w..w',
            'w................w',
            '.................w',
            '.................w',
            'w..w..........w..w',
            'w................w',
            'www............www'],
          '4,3': [ // F 2F 塌樓板：樓板塌了好幾塊，掉下去回 1F；清房後東南角的瓦礫底下露出往上的樓梯
            '..................',
            '..00000....00000..',
            '..00000....00000..',
            '..................',
            '......000000......',
            '......000000......',
            '..................',
            '.00..........x..00',
            '.00.............00'],
          '5,0': [ // G 3F 雷鳥房：往南是寶物房的鎖門
            'www............www',
            'w................w',
            'w..x..........x..w',
            'w................w',
            'w................w',
            'w................w',
            'w..x..........x..w',
            'w...S............w',
            'www............www'],
          '5,1': [ // H 3F 寶物房：清房拿雷令旗
            'www............www',
            'w................w',
            'w...ww......ww...w',
            'w................w',
            'w................w',
            'w................w',
            'w...ww......ww...w',
            'w................w',
            'www............www'],
          '5,2': [ // I 3F 大窗台：窗外打雷進來；樓板塌出一整條溝，用飛雲履跳過去（掉下去回 2F）；對面有小鑰匙②、羅盤、上 4F 的樓梯
            'www............www',
            'w................w',
            'w..x..........x..w',
            'w................w',
            '000000000000000000',
            '000000000000000000',
            'w................w',
            'w........u.......w',
            'www............www'],
          '0,0': [ // J 4F 雷門：看不到天空，要用雷令旗把雷叫下來，三根雷樁都充電，往東的雷門才打開；往南是升降台的鎖門
            'www............www',
            'w..e..........e..w',
            'w................w',
            'w................w',
            'w.................',
            'w.................',
            'w................w',
            'w......S...e.....w',
            'www............www'],
          '1,0': [ // K 4F 大鑰匙房：清房拿大鑰匙；東南角的樓梯上 5F 塔頂
            'www............www',
            'w................w',
            'w...x........x...w',
            'w................w',
            '.................w',
            '.................w',
            'w...x........x...w',
            'w..............u.w',
            'www............www'],
          '0,1': [ // L 4F 升降台上端：用雷令旗替升降台充電 → 直達 1F 的捷徑
            'www............www',
            'w................w',
            'w................w',
            'w.....x....x.....w',
            'w................w',
            'w........[.......w',
            'w.....x....x.....w',
            'w................w',
            'www............www'],
          '3,0': [ // M 5F 塔頂前廳：屋頂平台，強風一陣一陣往西吹；躲在柱子後面，趁風停往東走到魔王大門
            'www............www',
            'w................w',
            'w...........x....w',
            'w...x.......x....w',
            'w...x..........x..',
            'w.......x......x..',
            'w.......x........w',
            'w...S............w',
            'www............www'],
          '4,0': [ // N 5F 雷鼓獸：四根雷樁（引牠撞上帶電的那一根）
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
        // 門：1F A→B→C；2F D→E 雷門（雷樁組）、E↓F；3F G↓H 小鑰匙門、H↓I；4F J→K 雷門（雷樁組）、J↓L 小鑰匙門；5F M→N 魔王大門
        m.door(0, 4, 'right').door(1, 4, 'right').door(3, 2, 'right', 'm').door(4, 2, 'down').door(5, 0, 'down', 'n').door(5, 1, 'down');
        m.door(0, 0, 'right', 'm').door(0, 0, 'down', 'n').door(3, 0, 'right', 'N');
        return m;
      },
      posts: [{ need: [[62, 27], [74, 27], [75, 33]], set: [[79, 30, 'k'], [79, 31, 'k']], msg: '三根雷樁都吸飽了雷——往東的雷門打開了！' },
        { need: [[4, 3], [15, 3], [12, 9]], set: [[19, 6, 'k'], [19, 7, 'k']], msg: '三根雷樁都吸飽了雷——往東的雷門打開了！' }],
      mechs: [{ need: [['clr', 4, 3]], set: [[94, 45, 'u']], bake: true, msg: '妖怪都打倒了——瓦礫底下露出一道往上的樓梯！' }],
      ents: [
        // B 1F 塔門
        R(1, 4, 6, 9, { type: 'sign', text: ['【驚雷塔】', '有幾層的樓板塌了，掉下去就回到下一層。'] }),
        R(1, 4, 2, 3, { type: 'pot' }), R(1, 4, 17, 3, { type: 'pot' }),
        // A 1F 守衛房：清房後出現寶箱（小鑰匙①）
        R(0, 4, 6, 4, { type: 'tbird' }), R(0, 4, 8, 9, { type: 'ballspark' }), R(0, 4, 3, 6, { type: 'boltkid' }),
        R(0, 4, 12, 5, { type: 'chest', id: 'c_tower_k1', item: 'key', clear: true }),
        // C 1F 升降台下端
        R(2, 4, 17, 3, { type: 'pot' }), R(2, 4, 15, 10, { type: 'pot', give: 'orb' }),
        // D 2F 雷樁房：石墩堵住西北角的小隔間
        R(3, 2, 4, 5, { type: 'block' }),
        R(3, 2, 12, 6, { type: 'ballspark' }), R(3, 2, 12, 9, { type: 'boltkid' }),
        // E 2F 樓梯間：地圖（DUN_ITEMS）
        R(4, 2, 10, 4, { type: 'tbird' }), R(4, 2, 6, 9, { type: 'stormlet' }),
        // F 2F 塌樓板：清房後露出往上的樓梯
        R(4, 3, 5, 5, { type: 'ballspark' }), R(4, 3, 14, 5, { type: 'tbird' }), R(4, 3, 10, 9, { type: 'stormlet' }),
        // G 3F 雷鳥房
        R(5, 0, 6, 6, { type: 'tbird' }), R(5, 0, 14, 6, { type: 'tbird' }), R(5, 0, 10, 4, { type: 'tbird' }),
        // H 3F 寶物房：清房後出現寶箱（雷令旗）
        R(5, 1, 4, 6, { type: 'boltkid' }), R(5, 1, 15, 6, { type: 'tbird' }), R(5, 1, 10, 4, { type: 'ballspark' }), R(5, 1, 10, 9, { type: 'stormlet' }),
        R(5, 1, 10, 6, { type: 'chest', id: 'c_tower_flag', item: 'flag', clear: true }),
        // I 3F 大窗台：溝的對面有寶箱（小鑰匙②）、羅盤（DUN_ITEMS）
        R(5, 2, 13, 4, { type: 'stormlet' }), R(5, 2, 13, 9, { type: 'ballspark' }),
        R(5, 2, 4, 9, { type: 'chest', id: 'c_tower_k2', item: 'key' }),
        // J 4F 雷門
        R(0, 0, 10, 5, { type: 'guard' }), R(0, 0, 15, 8, { type: 'tbird' }),
        // K 4F 大鑰匙房：清房後出現寶箱（大鑰匙）
        R(1, 0, 7, 6, { type: 'guard' }), R(1, 0, 14, 6, { type: 'guard' }), R(1, 0, 10, 4, { type: 'tbird' }),
        R(1, 0, 10, 9, { type: 'chest', id: 'c_tower_bk', item: 'bigkey', clear: true }),
        R(1, 0, 2, 3, { type: 'pot' }), R(1, 0, 17, 3, { type: 'pot', give: 'orb' }),
        // L 4F 升降台上端
        R(0, 1, 4, 9, { type: 'ballspark' }), R(0, 1, 15, 4, { type: 'stormlet' }),
        // M 5F 塔頂前廳
        R(3, 0, 11, 9, { type: 'tbird' }), R(3, 0, 2, 3, { type: 'pot' }), R(3, 0, 4, 10, { type: 'pot', give: 'orb' }),
        // N 魔王房：雷鼓獸；打倒後掉蟠桃，出現寶箱（風火輪）。四個藍罐可以補法力
        R(4, 0, 10, 5, { type: 'boss', kind: 'drum', name: '雷鼓獸' }),
        R(4, 0, 10, 2, { type: 'chest', id: 'c_tower_wheel', item: 'wheel', clear: true }),
        R(4, 0, 2, 2, { type: 'pot' }), R(4, 0, 17, 2, { type: 'pot' }), R(4, 0, 2, 10, { type: 'pot' }), R(4, 0, 17, 10, { type: 'pot' })
      ],
      exits: [{ x: 30, y: 58, w: 1, h: 1, to: 'mountain', tx: 19, ty: 6, dir: 0 }]
    },

    // ── 第 8 區：幽影沼澤（迷霧竹林往東）──
    // 終年起濃霧（fog：只看得到身邊一小圈；芭蕉扇的大風吹得散一陣子）
    // 毒沼 p：泡在裡面走得很慢、一直扣血，泡太久會被毒氣嗆得退回岸上。入口那兩道寬寬的毒沼帶用走的過不去，要踩著風火輪一口氣衝過去
    // 東北的毒瘴洞：洞口被一圈毒沼圍住；東南：一圈毒瘴圍住的寶箱（淨瓶的水化得掉）；西南：毒沼裡的小島
    swamp: {
      name: '幽影沼澤', theme: 'swamp', fog: 0.62,
      build() {
        const m = M(40, 30, '.').frame('T');
        m.scatter('K', 16, 1801, 1, 1, 38, 28).scatter('T', 10, 1802, 1, 1, 38, 28).scatter('b', 18, 1803, 1, 1, 38, 28).scatter('o', 8, 1804, 1, 1, 38, 28);
        m.rect(0, 14, 9, 2, '_').rect(14, 14, 4, 2, '_').rect(23, 14, 9, 2, '_').rect(30, 9, 2, 5, '_');   // 從竹林過來的小路、小島上的路、往洞口的路
        m.rect(9, 1, 5, 28, 'p').rect(18, 1, 5, 28, 'p');                                                    // 兩道寬寬的毒沼帶
        m.rect(26, 1, 12, 5, '#').put(31, 5, 'u').put(32, 5, 'u').rect(27, 6, 10, 3, 'p');                  // 東北：毒瘴洞的洞口，前面一圈毒沼
        m.rect(24, 18, 6, 10, 'p').rect(26, 21, 2, 2, '.').rect(15, 24, 3, 3, '.').rect(16, 16, 1, 8, '.');                                                  // 西南：毒沼裡的小島
        m.rect(30, 19, 8, 8, '.').rect(31, 20, 6, 6, 'a').rect(32, 21, 4, 4, '.');                           // 東南：一圈毒瘴圍住的寶箱
        for (const [x, y] of [[28, 12], [34, 12], [2, 9], [8, 9]]) m.put(x, y, 'T');                       // 結網蛛拉網的四棵樹
        for (const [t, x, y] of SWAMP_FOES) if (t !== 'leech') m.put(x, y, '.'); // 水蛭精要躲在毒沼裡，不清掉
        for (const [x, y] of [[6, 12], [33, 10], [30, 22]]) m.put(x, y, '.');                               // 路口和告示牌：這幾格不長東西
        return m;
      },
      ents: [
        { type: 'sign', x: 6, y: 12, text: ['【幽影沼澤】', '終年起霧，到處是毒沼。毒泥會黏腳，踩進去就跳不起來；泡久了，會被毒氣嗆得退回岸上。'] },
        ...SWAMP_FOES.map(([type, x, y]) => ({ type, x, y })),
        { type: 'qpick', k: 'qshroom', id: 'g_shroom', x: 16, y: 25, q: 'herbs', when: on('herbs') },                                  // 毒菇：長在兩道毒沼中間的島上
        { type: 'chest', id: 'c_swamp_gold', item: 'money', amount: 100, x: 26, y: 21 },
        { type: 'chest', id: 'c_swamp_heart', item: 'peachbit', x: 33, y: 22 }
      ],
      exits: [
        { x: 0, y: 14, w: 1, h: 2, to: 'forest', tx: 42, ty: 13, dir: 2 },
        { x: 31, y: 5, w: 2, h: 1, to: 'bogcave', tx: 50, ty: 5, dir: 0 }
      ]
    },

    // ── 第 8 座迷宮：毒瘴洞（2026-12-25 重新規劃）──
    //   洞穴長得像一棵倒過來的樹根：入口在最上面，往下分成東、西兩條支流，中間冒著毒氣的「毒心」住著蟾蜍王
    //                       (2,0) A 洞口
    //   (1,1) B 西支流入口   (2,1) C 分岔口（靈泉）   (3,1) D 東支流入口
    //   (0,2) E 毒菇林   (1,2) F 源頭②   (2,2) X 毒心（蟾蜍王）   (3,2) G 源頭①   (4,2) H 水蛭池
    //   (0,3) I 西支流下段                                                     (4,3) J 寶物房
    //   (0,4) K 西支流底   (1,4) N 源頭③                                       (4,4) M 蛙巢
    // 洞裡有三個毒泉源頭（*），用淨瓶的淨水淨化一個，整座洞的毒水溝（地圖上寫 1、2、3 的格子）就退一截：
    //   源頭①（G）→ 第一截：西支流入口 B 露出來；源頭②（F）→ 第二截：往毒菇林的路露出來；源頭③（N）→ 第三截：毒心大門前的毒水退掉
    // 流程：A → C（靈泉）→ D → G（源頭①，還沒有淨瓶）→ H 清房拿小鑰匙① → 開鎖門到 J 清房拿淨瓶（J 往南的柵門打開，可以去蛙巢）
    //       → 回 G 淨化源頭① → C 往西到 B → 往南到 F 淨化源頭② → 火葫蘆燒掉擋住毒菇林的巨大毒菇 → E（地圖）→ I 把毒沼淨化乾淨拿小鑰匙②（羅盤在毒瘴後面）
    //       → 開鎖門到 K 清房拿大鑰匙 → N 用寒冰珠凍出一條冰路，淨化源頭③ → 分岔口往南的魔王大門
    bogcave: (() => {
      // 每間房間的地板（房間內 x 1～18、y 2～10）：. 地板、w 洞壁、p 毒沼、& 毒水溝、1／2／3 第幾截退掉的毒水溝、* 毒泉源頭、( 巨大毒菇、a 毒瘴、u 往上的樓梯
      const ROOMS = {
        '2,0': [ // A 洞口：從幽影沼澤的石階下來
          'wwww..........wwww',
          'ww.......u......ww',
          'w................w',
          'w...pp......pp...w',
          'w..ppp......ppp..w',
          'w...p...11...p...w',
          'w.......11.......w',
          'ww..............ww',
          'wwwww........wwwww'],
        '2,1': [ // C 分岔口：靈泉；往西、往東是兩條支流；往南的魔王大門被毒水溝淹著（第三截）
          'wwww..........wwww',
          'w................w',
          'w................w',
          '..................',
          '..................',
          '..................',
          'w...3333333333...w',
          'ww..3333333333..ww',
          'wwww3333333333wwww'],
        '1,1': [ // B 西支流入口：東半邊整片泡在毒水溝裡（第一截），從分岔口過不來
          'wwwww......1111111',
          'ww.........1111111',
          'w...pp.....1111111',
          'w..pppp....1111111',
          'w...pp.....1111111',
          'w..........1111111',
          'w....p.....1111111',
          'ww..ppp....1111111',
          'wwwww......1111111'],
        '3,1': [ // D 東支流入口：東邊一圈毒水溝圍著一個小凹洞（第一截退掉才拿得到罐子）
          'wwwww........wwwww',
          'ww..............ww',
          'w....pp.....11111w',
          'w...pppp....1...1w',
          '......pp....1...1w',
          '............11111w',
          'w..p.....p.......w',
          'ww..............ww',
          'wwwww........wwwww'],
        '1,2': [ // F 毒泉源頭②：西半邊泡在毒水溝裡（第二截），往毒菇林的門在對面
          '222222ww......wwww',
          '222222w.........ww',
          '222222...pp......w',
          '222222..pppp.....w',
          '222222..pp*pp....w',
          '222222...ppp.....w',
          '222222...........w',
          '222222w.........ww',
          '222222wwwwwwwwwwww'],
        '0,2': [ // E 毒菇林：巨大毒菇長得到處都是，門口那兩朵擋住了路；右上角被毒菇圍住的小凹洞裡有地圖
          'wwwwww.....wwwwwww',
          'www....((....(.www',
          'ww..(........((.ww',
          'w..(((..pp...(...w',
          'w...(..pppp......(',
          'w.....pppp..((...(',
          'ww.((...pp.....www',
          'www......(.....www',
          'wwwwwww....wwwwwww'],
        '2,2': [ // X 毒心：蟾蜍王
          'wwwww........wwwww',
          'ww..............ww',
          'w................w',
          'w....p......p....w',
          'w................w',
          'w................w',
          'w....p......p....w',
          'ww..............ww',
          'wwwwwwwwwwwwwwwwww'],
        '3,2': [ // G 毒泉源頭①：泡在一池毒沼中間
          'wwwwwww....wwwwwww',
          'ww..............ww',
          'w...ppp.........ww',
          'w..ppppp.........w',
          'w..pp*pp..........',
          'w..ppppp..........',
          'w...ppp.....pp...w',
          'ww.........pppp.ww',
          'wwwwwwwwwwwwwwwwww'],
        '4,2': [ // H 水蛭池：一大池毒沼，水蛭精躲在裡面；清房拿小鑰匙①
          'wwwwww......wwwwww',
          'ww..............ww',
          'w...pppppppppp...w',
          'w..pppppppppppp..w',
          '...pppppppppppp..w',
          '...pppppppppppp..w',
          'w...pppppppppp...w',
          'ww..............ww',
          'wwwwww......wwwwww'],
        '0,3': [ // I 西支流下段：四池毒沼全部淨化乾淨，寶箱出現（小鑰匙②）；西邊的毒瘴後面有羅盤
          'wwwwwww....wwwwwww',
          'ww..............ww',
          'ww.ppp.....ppp...w',
          'w..ppp.....ppp..ww',
          '.a........ww.....w',
          'w..ppp.....ppp...w',
          'w..ppp.....ppp...w',
          'ww..............ww',
          'wwwwwww....wwwwwww'],
        '4,3': [ // J 寶物房：清房拿淨瓶；往南的柵門跟著打開
          'wwwwwww....wwwwwww',
          'ww..............ww',
          'w..w..........w..w',
          'w.......pp.......w',
          'w......pppp......w',
          'w.......pp.......w',
          'w..w..........w..w',
          'ww..............ww',
          'wwwwwww....wwwwwww'],
        '0,4': [ // K 西支流底：清房拿大鑰匙
          'wwwwwww....wwwwwww',
          'ww..............ww',
          'w....pp....pp....w',
          'w...pppp..pppp...w',
          'w....pp....pp.....',
          'w.................',
          'w...pp......pp...w',
          'ww..............ww',
          'wwwwwwwwwwwwwwwwww'],
        '1,4': [ // N 毒泉源頭③：整間泡在又深又濃的毒水溝裡（第三截），源頭在中間的小島上；淨瓶的水射不到那麼遠，要用寒冰珠凍出一條冰路
          'www33333333333wwww',
          'ww333333333333333w',
          'w33333333333333333',
          '..33333333...33333',
          '..33333333.*.33333',
          '..33333333...33333',
          '..33333333...33333',
          'w33333333333333333',
          'www3333333333333ww'],
        '4,4': [ // M 蛙巢（可以不來）：一群毒蛙；清房拿一箱銀兩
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
      const STAGE = { 1: [], 2: [], 3: [] }; // 每一截要退掉的毒水溝（全地圖座標）
      for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); rows.forEach((row, j) => [...row].forEach((c, i) => { if (STAGE[c]) STAGE[c].push([rx * RW + i + 1, ry * RH + j + 2, 'k']); })); }
      return {
        name: '毒瘴洞', indoor: true, dungeon: true, tier: 2, mobDmg: 3, bossHp: 72, bossDmg: 3, theme: 'bog', ver: 2, waveMsg: ['毒泥咕嚕咕嚕地翻滾，又有妖怪爬出來了！', '毒泥咕嚕咕嚕地翻滾，最後一批妖怪爬出來了！'], spring: [2, 1, 5, 4], freezeDeep: ['1,4'],   // 寒冰珠只凍得住源頭③那間的毒水溝（別的毒水溝要淨化毒泉才退，不然沒拿淨瓶就凍出路溜進西支流，小鑰匙會用錯門）
        build() {
          const m = Dungeon(5, 5);
          for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, STAGE[c] ? '&' : c); })); }
          // 門：A↓C、C←B、C→D、D↓G、G→H、H↓J 小鑰匙門、J↓M 清房才開的柵門、B↓F、F←E（巨大毒菇擋著）、E↓I、I↓K 小鑰匙門、K→N、C↓X 魔王大門
          m.door(2, 0, 'down').door(2, 1, 'left').door(2, 1, 'right').door(3, 1, 'down').door(3, 2, 'right').door(4, 2, 'down', 'n').door(4, 3, 'down', 'q');
          m.door(1, 1, 'down').door(1, 2, 'left').door(0, 2, 'down').door(0, 3, 'down', 'n').door(0, 4, 'right').door(2, 1, 'down', 'N');
          return m;
        },
        // 三個毒泉源頭：淨化一個，那一截的毒水溝全部退掉
        mechs: [
          { need: [['sw', 66, 30]], set: STAGE[1], bake: true, msg: '毒泉淨化了！整座洞的毒水退了一截！' },
          { need: [['sw', 31, 30]], set: STAGE[2], bake: true, msg: '第二口毒泉淨化了！毒水又退了一截！' },
          { need: [['sw', 32, 54]], set: STAGE[3], bake: true, msg: '最後一口毒泉淨化了！毒心大門前的毒水退掉了！' }
        ],
        ents: [
          // A 洞口
          R(2, 0, 6, 3, { type: 'sign', text: ['【毒瘴洞】', '洞裡有三個毒泉源頭，毒水就是從那裡冒出來的。'] }),
          R(2, 0, 14, 8, { type: 'frog' }), R(2, 0, 3, 9, { type: 'pot' }), R(2, 0, 16, 9, { type: 'pot' }),
          // C 分岔口（靈泉）
          R(2, 1, 15, 6, { type: 'mud' }),
          // B 西支流入口
          R(1, 1, 4, 8, { type: 'frog' }), R(1, 1, 5, 5, { type: 'leech' }), R(1, 1, 8, 9, { type: 'mud' }), R(1, 1, 3, 3, { type: 'pot' }),
          // D 東支流入口：毒水溝圍住的小凹洞
          R(3, 1, 5, 9, { type: 'frog' }), R(3, 1, 11, 8, { type: 'mud' }),
          R(3, 1, 14, 5, { type: 'pot' }), R(3, 1, 16, 6, { type: 'pot', give: 'orb' }),
          // G 毒泉源頭①
          R(3, 2, 14, 4, { type: 'frog' }), R(3, 2, 8, 9, { type: 'mud' }), R(3, 2, 13, 8, { type: 'leech' }),
          // H 水蛭池：清房拿小鑰匙①
          R(4, 2, 6, 5, { type: 'leech' }), R(4, 2, 12, 6, { type: 'leech' }), R(4, 2, 9, 8, { type: 'leech' }), R(4, 2, 16, 4, { type: 'frog' }),
          R(4, 2, 16, 9, { type: 'chest', id: 'c_bog_k1', item: 'key', clear: true }),
          // J 寶物房：清房拿淨瓶
          R(4, 3, 4, 6, { type: 'frog' }), R(4, 3, 15, 6, { type: 'frog' }), R(4, 3, 14, 3, { type: 'mud' }), R(4, 3, 10, 8, { type: 'webspider' }),
          R(4, 3, 6, 4, { type: 'frog', wave: 2 }), R(4, 3, 13, 8, { type: 'mud', wave: 2 }), R(4, 3, 9, 6, { type: 'leech', wave: 2 }),
          R(4, 3, 10, 4, { type: 'chest', id: 'c_bog_vase', item: 'vase', clear: true }),
          // M 蛙巢：清房拿一箱銀兩
          R(4, 4, 5, 6, { type: 'frog' }), R(4, 4, 14, 6, { type: 'frog' }), R(4, 4, 5, 9, { type: 'frog' }), R(4, 4, 14, 9, { type: 'frog' }), R(4, 4, 5, 7, { type: 'leech' }),
          R(4, 4, 10, 4, { type: 'mud', wave: 2 }), R(4, 4, 7, 5, { type: 'frog', wave: 2 }), R(4, 4, 9, 7, { type: 'frog', wave: 2 }),
          R(4, 4, 10, 9, { type: 'chest', id: 'c_bog_gold', item: 'money', amount: 100, clear: true }),
          // F 毒泉源頭②
          R(1, 2, 15, 4, { type: 'frog' }), R(1, 2, 14, 9, { type: 'shroom' }),
          // E 毒菇林：地圖（DUN_ITEMS）在右上角被毒菇圍住的小凹洞裡
          R(0, 2, 6, 6, { type: 'shroom' }), R(0, 2, 12, 9, { type: 'webspider' }), R(0, 2, 8, 4, { type: 'shroom' }), R(0, 2, 3, 8, { type: 'frog' }),
          // I 西支流下段：四池毒沼都淨化乾淨，寶箱出現（小鑰匙②）；羅盤（DUN_ITEMS）在西邊的毒瘴後面
          R(0, 3, 4, 5, { type: 'leech' }), R(0, 3, 13, 8, { type: 'leech' }), R(0, 3, 15, 9, { type: 'frog' }), R(0, 3, 9, 4, { type: 'mud' }),
          R(0, 3, 10, 8, { type: 'chest', id: 'c_bog_k2', item: 'key', pure: true }),
          // K 西支流底：清房拿大鑰匙
          R(0, 4, 9, 9, { type: 'webspider' }), R(0, 4, 15, 4, { type: 'frog' }), R(0, 4, 9, 7, { type: 'mud' }), R(0, 4, 14, 9, { type: 'shroom' }), R(0, 4, 6, 5, { type: 'leech' }),
          R(0, 4, 4, 4, { type: 'frog', wave: 2 }), R(0, 4, 16, 8, { type: 'frog', wave: 2 }), R(0, 4, 9, 4, { type: 'mud', wave: 2 }),
          R(0, 4, 10, 8, { type: 'chest', id: 'c_bog_bk', item: 'bigkey', clear: true }),
          // N 毒泉源頭③
          // X 毒心：蟾蜍王；打倒後掉蟠桃，出現寶箱（避毒珠）。四個藍罐可以補法力
          R(2, 2, 10, 7, { type: 'boss', kind: 'toad', name: '蟾蜍王' }),
          R(2, 2, 10, 4, { type: 'chest', id: 'c_bog_pearl', item: 'poisonpearl', clear: true }),
          R(2, 2, 3, 3, { type: 'pot' }), R(2, 2, 16, 3, { type: 'pot' }), R(2, 2, 3, 9, { type: 'pot' }), R(2, 2, 16, 9, { type: 'pot' })
        ],
        exits: [{ x: 50, y: 3, w: 1, h: 1, to: 'swamp', tx: 31, ty: 9, dir: 0 }]
      };
    })(),

    // ── 第 9 區：千機城（蜃氣沙漠往西，要帶著避毒珠走過毒水溝）── 一座到處是機關的老城：輸送帶、定時冒出來的地刺、轉個不停的刀輪閘
    //   西北的機關樓大門由兩個開關控制：北邊的開關關在射擊溝底（踩風火輪衝上輸送帶，把盡頭的機關弩打得轉向，讓它往下射）、南邊的開關在池塘小島的牆凹裡（木人踩住西岸的重踩板，橋才會升起來）
    gearcity: {
      name: '千機城', theme: 'mech', fishSpot: 'canal',
      build() {
        const m = M(40, 30, '.').frame('#');
        m.scatter('$', 12, 1901, 1, 1, 38, 28).scatter('x', 5, 1902, 1, 1, 38, 28).scatter('|', 5, 1903, 1, 1, 38, 28);
        m.rect(12, 14, 28, 2, '_').rect(8, 7, 2, 9, '_').rect(8, 14, 5, 2, '_');                            // 東邊城門往西的大路、往北到機關樓的路
        m.rect(2, 1, 15, 6, '#').put(8, 6, '#').put(9, 6, '#').put(4, 3, '|').put(13, 3, '|').put(8, 2, '|'); // 西北：機關樓（大門平常關著，屋頂上幾根煙囪）
        m.rect(20, 1, 2, 12, '#').rect(24, 1, 5, 12, '#').rect(22, 1, 6, 3, '.').rect(22, 4, 2, 9, '}').rect(26, 4, 1, 6, '~'); // 北邊：往下送的輸送帶通道，盡頭的小房間有一把機關弩；弩的正下方是一條射擊溝，開關①在溝底
        m.rect(9, 18, 7, 11, '.').rect(16, 20, 10, 9, '~').rect(19, 22, 3, 4, '.').rect(19, 22, 3, 1, '#').put(19, 23, '#').put(21, 23, '#'); // 南邊：池塘中間的小島，開關②三面有牆，只能從下面打；西岸空地上有重踩板
        m.rect(30, 12, 9, 6, '.').rect(30, 12, 9, 1, '#').rect(30, 17, 9, 1, '#').rect(30, 14, 9, 2, '_').put(36, 14, '|').put(34, 15, '|').put(32, 14, '|'); // 東邊大街：兩邊是牆，中間三根煙囪可以躲
        m.rect(29, 2, 9, 8, '#').rect(30, 3, 7, 6, '.').put(33, 9, '%').put(34, 9, '%');                    // 東北：刀輪閘關住的小院子
        m.rect(2, 20, 9, 8, '.');                                                                          // 西南：地刺圍住的寶箱
        m.rect(13, 9, 2, 3, '>').rect(28, 18, 2, 3, '<');                                                   // 路邊兩小段輸送帶
        m.put(26, 10, 'j').put(20, 23, 'j');
        m.rect(28, 21, 2, 9, '_').rect(27, 26, 1, 2, '.');                                                     // 往南到銅鈴坊的路
        for (const [, x, y] of MECH_FOES) m.put(x, y, '.');
        for (const [x, y] of [[38, 13], [11, 12], [21, 13], [17, 18], [32, 11], [7, 19], [28, 12], [29, 12], [29, 13]]) m.put(x, y, '.');  // 路口和告示牌：這幾格不長東西
        return m;
      },
      switches: [
        { x: 26, y: 10, need: [[20, 23]], set: [[8, 6, 'u'], [9, 6, 'u']], msg: '轟隆隆……機關樓的大門打開了！', wait: '喀啦一聲，機關轉了一下……好像還差另一個開關。' },
        { x: 20, y: 23, need: [[26, 10]], set: [[8, 6, 'u'], [9, 6, 'u']], msg: '轟隆隆……機關樓的大門打開了！', wait: '喀啦一聲，機關轉了一下……好像還差另一個開關。' }
      ],
      plates: [{ need: [[13, 24]], set: [[16, 24, '='], [17, 24, '='], [18, 24, '=']], msg: '嘩啦一聲，水裡升起了一座橋！', hint: '橋升起來了……可是一離開踩板就會沉下去。' }],
      // 舊存檔：開關換過位置，打過的、進過機關樓的都算解開
      fix(f) { const P = 'sw_gearcity_'; if (f[P + '22_1'] || f.boss_gearworks) f[P + '26_10'] = true; if (f.boss_gearworks) f[P + '20_23'] = true; if (f[P + '20_23']) f.pl_gearcity0 = true; },
      ents: [
        { type: 'plate', x: 13, y: 24, heavy: true },
        { type: 'sign', x: 38, y: 13, text: ['【千機城】', '從前住著一群能工巧匠的城，現在只剩滿城的機關還在自己動。'] },
        { type: 'sign', x: 11, y: 12, text: ['【機關樓】', '大門由兩個開關控制，兩個都打開才進得去。'] },
        { type: 'sign', x: 27, y: 26, text: f => ['【往南：銅鈴坊】', '修東西、打東西，找銅鈴坊。'].concat(f.boss_gearworks ? ['（底下的小字旁邊，多刻了一行）', '「牠可以休息了。謝謝牠守了這麼久。」'] : ['（底下刻著一行小字：城裡的機關不是我們關不掉，是牠不讓我們靠近。）']) },
        ...MECH_FOES.map(([type, x, y, o]) => Object.assign({ type, x, y }, o)),
        ...[[31, 7], [23, 1], [21, 24]].map(([x, y], i) => ({ type: 'qpick', k: 'qcog', id: 'g_cog' + i, x, y, q: 'lampBell', when: on('lampBell') })), // 三個齒輪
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

    // ── 第 9 座迷宮：機關樓（2026-12-25 重新規劃）──
    //   兩個咬在一起的齒輪環：左環繞著左軸 G、右環繞著右軸 I，中間一排（C、H、M）兩環共用
    //                         (2,0) P 木甲將軍
    //   (1,0)…  (0,1) A 滾輪房（地圖）  (1,1) B 木人房  (2,1) C 頂層樓梯口  (3,1) D 傀儡房（大鑰匙）  (4,1) E 開關房（羅盤）
    //           (0,2) F 刀輪閘迴廊      (1,2) G 左軸     (2,2) H 中樞（靈泉）  (3,2) I 右軸            (4,2) J 逆向輸送帶（小鑰匙②）
    //           (0,3) K 弩手房（小鑰匙①）(1,3) L 輸送帶房 (2,3) M 入口          (3,3) N 滾輪房          (4,3) O 寶物房（乾坤圈）
    // 齒輪環（gears）：打一下大搖桿，那一環的閘門開關對調、輸送帶反轉。左環（紅）：B→C 的閘門；右環（藍）：M→N 的閘門 ⇄ C→D、D→E 的閘門
    // 流程：M → L → K 清房拿小鑰匙① → 中樞 H 往東到右軸 I 轉一下（M→N 打開）→ N → 開鎖門到 O 清房拿乾坤圈（往北的柵門打開）
    //       → J 用風火輪逆著輸送帶衝上去拿小鑰匙② → E 乾坤圈隔著機關坑打開關，牆打開拿羅盤
    //       → 左軸 G 轉一下（B→C 打開）→ 乾坤圈卡住 F 的刀輪閘 → A 拿地圖 → 開鎖門到 B → C 清房（往南回中樞的柵門打開）
    //       → 右軸轉回來（C→D 打開）→ D 清房拿大鑰匙 → C 往北的魔王大門
    gearworks: {
      name: '機關樓', indoor: true, dungeon: true, tier: 3, bossHp: 90, bossDmg: 4, theme: 'works', ver: 2, spring: [2, 2, 6, 8],
      mobHp: 2, waveMsg: ['地板打開，又一批機關動起來了！', '喀啦喀啦……最後一批機關動起來了！'], // 妖怪的血比同一段的迷宮再多一點；清房的房間分兩波（2026-12-28：月牙變成 2 點之後太好打）
      build() {
        const m = Dungeon(5, 4);
        // 每間房間的地板（房間內 x 1～18、y 2～10）：. 地板、w 牆、< > { } 輸送帶、% 刀輪閘、0 機關坑、j 機關開關、` 大搖桿、u 往上的樓梯
        const ROOMS = {
          '2,0': [ // P 木甲將軍
            '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................'],
          '0,1': [ // A 滾輪房：地圖在東北角；往東是鎖門
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w.ww..........ww.w',
            'w.ww..........ww.w',
            'w.................',
            'w.................',
            'w.ww..........ww.w',
            'w.ww..........ww.w',
            'wwwwwww....wwwwwww'],
          '1,1': [ // B 木人房：往東的紅色閘門（左環轉過才開）通到頂層樓梯口；銅哨兵守在門邊，中間兩根柱子可以躲
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w..w....ww....w..w',
            'w................w',
            '......w...........',
            '...........w......',
            'w................w',
            'w..w....ww....w..w',
            'wwwwwwwwwwwwwwwwww'],
          '2,1': [ // C 頂層樓梯口：北邊是魔王大門；清房後往南回中樞的柵門打開
            'wwwwwww....wwwwwww',
            'w................w',
            'w..ww........ww..w',
            'w................w',
            '..................',
            '..................',
            'w................w',
            'w..ww........ww..w',
            'wwwwwww....wwwwwww'],
          '3,1': [ // D 傀儡房：清房拿大鑰匙；兩條輸送帶跟著右環反轉
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w..w..........w..w',
            'w.....>>>>>>.....w',
            '..................',
            '..................',
            'w.....<<<<<<.....w',
            'w..w..........w..w',
            'wwwwwwwwwwwwwwwwww'],
          '4,1': [ // E 開關房：東邊一道四格寬的機關坑，對面牆上有開關（乾坤圈丟過去打）；打開西北角的小凹洞（羅盤）
            'w.w........0000www',
            'www........0000..w',
            'w..........0000..w',
            'w..ww......0000..w',
            '...........0000.jw',
            '...........0000..w',
            'w..ww......0000..w',
            'w..........0000..w',
            'wwwwwww....0000www'],
          '0,2': [ // F 刀輪閘迴廊：三排轉不停的刀輪閘，乾坤圈一次卡住一排
            'wwwwwww....wwwwwww',
            'wwwwwww....wwwwwww',
            'wwwwww%%%%%%wwwwww',
            'wwwwww......wwwwww',
            'wwwwww%%%%%%wwwwww',
            'wwwwww......wwwwww',
            'wwwwww%%%%%%wwwwww',
            'wwwwwww....wwwwwww',
            'wwwwwww....wwwwwww'],
          '1,2': [ // G 左軸：大搖桿（紅）
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w..ww........ww..w',
            'w................w',
            'w........`........',
            'w.................',
            'w..ww........ww..w',
            'w................w',
            'wwwwwwwwwwwwwwwwww'],
          '2,2': [ // H 中樞：靈泉；西邊左軸、東邊右軸
            'wwwwwww....wwwwwww',
            'w................w',
            'w..ww........ww..w',
            'w................w',
            '..................',
            '..................',
            'w................w',
            'w..ww........ww..w',
            'wwwwwww....wwwwwww'],
          '3,2': [ // I 右軸：大搖桿（藍）
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w..ww........ww..w',
            'w................w',
            '.........`.......w',
            '.................w',
            'w..ww........ww..w',
            'w................w',
            'wwwwwwwwwwwwwwwwww'],
          '4,2': [ // J 逆向輸送帶：一條直直的輸送帶通道，跟著右環反轉；轉過右環從南邊來的時候是逆著送（風火輪衝上去）；西邊小室有小鑰匙②
            'wwwwwwww{{wwwwwwww',
            'wwwwwwww{{wwwwwwww',
            'w......w{{w......w',
            'w......w{{w......w',
            'w.......{{.......w',
            'w.......{{.......w',
            'w......w{{w......w',
            'wwwwwwww{{wwwwwwww',
            'wwwwwwww{{wwwwwwww'],
          '0,3': [ // K 弩手房：清房拿小鑰匙①；往北是刀輪閘迴廊
            'wwwwwww....wwwwwww',
            'w................w',
            'w..ww........ww..w',
            'w..ww...ww...ww..w',
            'w.......ww........',
            'w.................',
            'w..ww........ww..w',
            'w................w',
            'wwwwwwwwwwwwwwwwww'],
          '1,3': [ // L 輸送帶房：中間兩條往西送的輸送帶（左環轉過就往東送），外圈一條走路的路
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w.wwwwwwwwwwwwww.w',
            'w.w............w.w',
            '..<<<<<<<<<<<<<...',
            '..<<<<<<<<<<<<<...',
            'w.w............w.w',
            'w.wwwwwwwwwwwwww.w',
            'w................w'],
          '2,3': [ // M 入口：往東的藍色閘門（右環轉過才開）
            'wwww..........wwww',
            'w................w',
            'w..ww........ww..w',
            'w................w',
            '..................',
            '..................',
            'w..ww........ww..w',
            'w................w',
            'wwwwwww..u..wwwwww'],
          '3,3': [ // N 滾輪房：往東的鎖門通到寶物房
            'wwwwwwwwwwwwwwwwww',
            'w................w',
            'w.ww.ww.ww.ww.ww.w',
            'w................w',
            '..................',
            '..................',
            'w................w',
            'w.ww.ww.ww.ww.ww.w',
            'wwwwwwwwwwwwwwwwww'],
          '4,3': [ // O 寶物房：清房拿乾坤圈；往北的柵門跟著打開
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
        // 門：M←L←K、K↑F↑A、A→B 小鑰匙門、B→C 左環閘門（紅）、M↑H、G→H←I、C↓H 清房才開的柵門、M→N 右環閘門（藍）、N→O 小鑰匙門、O↑J 清房才開的柵門、J↑E、E←D、D←C 右環閘門（藍）、C↑P 魔王大門
        m.door(2, 3, 'left').door(1, 3, 'left').door(0, 3, 'up').door(0, 2, 'up').door(0, 1, 'right', 'n').door(1, 1, 'right', '?');
        m.door(2, 3, 'up').door(1, 2, 'right').door(2, 2, 'right').door(2, 1, 'down', 'q');
        m.door(2, 3, 'right', '?').door(3, 3, 'right', 'n').door(4, 3, 'up', 'q').door(4, 2, 'up').door(4, 1, 'left', '/').door(3, 1, 'left', '/').door(2, 1, 'up', 'N');
        return m;
      },
      gears: [
        { lever: [30, 30], on: [[39, 18], [39, 19]], rooms: ['1,3'], msgOn: '左環轉了一格！紅色閘門打開了！', msgOff: '左環轉回來了！紅色閘門關上了！' },
        { lever: [70, 30], on: [[59, 42], [59, 43]], off: [[60, 18], [60, 19], [80, 18], [80, 19]], rooms: ['4,2', '3,1'], msgOn: '右環轉了一格！藍色閘門換一邊開了！', msgOff: '右環轉回來了！藍色閘門換回原來那邊！' }
      ],
      switches: [{ x: 97, y: 18, set: [[82, 15, 'k']], bake: true, msg: '喀啦一聲——西北角的牆打開了！' }],
      ents: [
        // M 入口
        R(2, 3, 7, 9, { type: 'sign', text: ['【機關樓】', '整座樓是兩個咬在一起的齒輪環，各有一根大搖桿。', '紅色的閘門歸左環管，藍色的閘門歸右環管。'] }),
        R(2, 3, 2, 9, { type: 'pot' }), R(2, 3, 17, 9, { type: 'pot' }), R(2, 3, 16, 3, { type: 'puppet' }), R(2, 3, 3, 3, { type: 'puppet' }),
        // L 輸送帶房
        R(1, 3, 9, 3, { type: 'roller', axis: 'h' }), R(1, 3, 9, 10, { type: 'roller', axis: 'h' }), R(1, 3, 8, 5, { type: 'puppet' }), R(1, 3, 12, 8, { type: 'puppet' }),
        R(1, 3, 4, 5, { type: 'xbow' }), R(1, 3, 15, 8, { type: 'xbow' }), // 弩箭會橫過輸送帶
        // K 弩手房：清房拿小鑰匙①（兩波）。四角的鋼弩刀棍打不太動，要把它們打得轉向、互相射
        R(0, 3, 3, 3, { type: 'xbow', steel: true, face: 0 }), R(0, 3, 16, 3, { type: 'xbow', steel: true, face: 0 }), R(0, 3, 12, 7, { type: 'roller', axis: 'h' }), R(0, 3, 7, 6, { type: 'puppet' }),
        R(0, 3, 3, 9, { type: 'xbow', steel: true, face: 1, wave: 2 }), R(0, 3, 16, 9, { type: 'xbow', steel: true, face: 1, wave: 2 }), R(0, 3, 8, 4, { type: 'kitbot', wave: 2 }), R(0, 3, 12, 6, { type: 'roller', axis: 'h', wave: 2 }),
        R(0, 3, 10, 9, { type: 'chest', id: 'c_gw_k1', item: 'key', clear: true }),
        // F 刀輪閘迴廊
        R(0, 2, 8, 5, { type: 'trap', per: 2.4, off: 0 }), R(0, 2, 11, 7, { type: 'trap', per: 2.4, off: 1.2 }), R(0, 2, 11, 3, { type: 'pot' }),
        // A 滾輪房：地圖（DUN_ITEMS）在東北角
        R(0, 1, 10, 6, { type: 'roller', axis: 'h' }), R(0, 1, 5, 5, { type: 'roller', axis: 'v' }), R(0, 1, 14, 8, { type: 'puppet' }), R(0, 1, 13, 3, { type: 'xbow' }),
        R(0, 1, 16, 3, { type: 'trap', per: 2.4, off: 0 }), R(0, 1, 17, 4, { type: 'trap', per: 2.4, off: 1.2 }), // 地圖前面的兩塊地刺輪流冒
        // B 木人房
        R(1, 1, 5, 4, { type: 'puppet' }), R(1, 1, 14, 4, { type: 'puppet' }), R(1, 1, 5, 9, { type: 'puppet' }), R(1, 1, 14, 9, { type: 'puppet' }), R(1, 1, 16, 6, { type: 'gongman' }),
        R(1, 1, 4, 6, { type: 'trap', per: 2.4, off: 0 }), R(1, 1, 4, 7, { type: 'trap', per: 2.4, off: 1.2 }),
        // C 頂層樓梯口：清房（兩波）後往南的柵門打開（回中樞的捷徑）
        R(2, 1, 3, 3, { type: 'xbow' }), R(2, 1, 16, 3, { type: 'xbow' }), R(2, 1, 10, 8, { type: 'puppet' }), R(2, 1, 10, 4, { type: 'marionette' }),
        R(2, 1, 6, 8, { type: 'kitbot', wave: 2 }), R(2, 1, 13, 8, { type: 'puppet', wave: 2 }), R(2, 1, 9, 3, { type: 'roller', axis: 'h', wave: 2 }),
        // D 傀儡房：清房（兩波）拿大鑰匙
        R(3, 1, 6, 4, { type: 'kitbot' }), R(3, 1, 14, 4, { type: 'puppet' }), R(3, 1, 13, 8, { type: 'marionette' }), R(3, 1, 3, 9, { type: 'xbow' }),
        R(3, 1, 9, 3, { type: 'roller', axis: 'h', wave: 2 }), R(3, 1, 9, 9, { type: 'roller', axis: 'h', wave: 2 }), R(3, 1, 5, 6, { type: 'marionette', wave: 2 }), R(3, 1, 14, 7, { type: 'marionette', wave: 2 }), R(3, 1, 12, 7, { type: 'kitbot', wave: 2 }),
        R(3, 1, 10, 6, { type: 'chest', id: 'c_gw_bk', item: 'bigkey', clear: true }),
        // E 開關房：羅盤（DUN_ITEMS）在西北角的小凹洞裡
        R(4, 1, 5, 6, { type: 'puppet' }), R(4, 1, 8, 3, { type: 'xbow' }), R(4, 1, 10, 4, { type: 'kitbot' }), R(4, 1, 8, 6, { type: 'marionette' }), R(4, 1, 3, 9, { type: 'xbow' }), R(4, 1, 7, 9, { type: 'trap', per: 2.4, off: 0 }), R(4, 1, 10, 7, { type: 'trap', per: 2.4, off: 1.2 }),
        // G 左軸、I 右軸（大搖桿兩邊各一個上下滾的滾輪）、H 中樞
        R(1, 2, 7, 5, { type: 'roller', axis: 'v' }), R(1, 2, 12, 7, { type: 'roller', axis: 'v' }), R(3, 2, 7, 5, { type: 'roller', axis: 'v' }), R(3, 2, 12, 7, { type: 'roller', axis: 'v' }),
        R(2, 2, 3, 9, { type: 'pot' }), R(2, 2, 16, 9, { type: 'pot' }),
        // J 逆向輸送帶：西邊小室有小鑰匙②
        R(4, 2, 3, 6, { type: 'chest', id: 'c_gw_k2', item: 'key' }),
        R(4, 2, 16, 4, { type: 'xbow' }), R(4, 2, 14, 7, { type: 'puppet' }), R(4, 2, 5, 8, { type: 'marionette' }), R(4, 2, 5, 4, { type: 'kitbot' }),
        R(4, 2, 7, 6, { type: 'trap', per: 2.4, off: 0 }), R(4, 2, 7, 7, { type: 'trap', per: 2.4, off: 1.2 }),
        // N 滾輪房
        R(3, 3, 9, 3, { type: 'roller', axis: 'h' }), R(3, 3, 12, 8, { type: 'roller', axis: 'h' }), R(3, 3, 6, 6, { type: 'roller', axis: 'v' }), R(3, 3, 15, 6, { type: 'kitbot' }), R(3, 3, 17, 3, { type: 'xbow' }),
        R(3, 3, 13, 6, { type: 'trap', per: 2.4, off: 0 }), R(3, 3, 13, 7, { type: 'trap', per: 2.4, off: 1.2 }),
        // O 寶物房：清房（兩波）拿乾坤圈
        R(4, 3, 5, 4, { type: 'puppet' }), R(4, 3, 16, 9, { type: 'puppet' }), R(4, 3, 13, 6, { type: 'marionette' }), R(4, 3, 7, 6, { type: 'roller', axis: 'v' }),
        R(4, 3, 16, 3, { type: 'xbow', wave: 2 }), R(4, 3, 3, 9, { type: 'xbow', wave: 2 }), R(4, 3, 10, 4, { type: 'kitbot', wave: 2 }), R(4, 3, 14, 6, { type: 'puppet', wave: 2 }),
        R(4, 3, 10, 6, { type: 'chest', id: 'c_gw_ring', item: 'ring', clear: true }),
        // P 魔王房：木甲將軍；打倒後掉蟠桃，出現寶箱（筋斗雲）。地上六塊地刺機關由魔王啟動；四個藍罐可以補法力
        R(2, 0, 10, 5, { type: 'boss', kind: 'mecha', name: '木甲將軍' }),
        ...[[4, 4], [15, 4], [4, 9], [15, 9], [7, 7], [12, 7]].map(([x, y]) => R(2, 0, x, y, { type: 'trap', man: true })),
        R(2, 0, 10, 2, { type: 'chest', id: 'c_gw_cloud', item: 'jindou', clear: true }),
        R(2, 0, 2, 2, { type: 'pot' }), R(2, 0, 17, 2, { type: 'pot' }), R(2, 0, 2, 10, { type: 'pot' }), R(2, 0, 17, 10, { type: 'pot' })
      ],
      exits: [{ x: 50, y: 46, w: 1, h: 1, to: 'gearcity', tx: 8, ty: 7, dir: 0 }]
    },

    // ── 第 10 區：雲海天路（雲來鎮北邊的登雲台駕筋斗雲上來）── 整片雲海，到處是踩空就會掉下去的缺口（;），還有一下子凝成雲、一下子散開的浮雲（:）
    //   南：抵達的雲島（登雲台回雲來鎮）→ 浮雲小路 → 中央雲島 → 北邊的雲宮大門（被兩盞天燈封住）
    //   西雲島（浮雲小路過去）、東雲島（飛雲履跳過缺口）各有一盞天燈，用火葫蘆點亮；西南的小雲島有蟠桃寶箱，東北的小雲島有銀兩
    skyway: {
      name: '雲海天路', theme: 'sky', sky: true,
      build() {
        const m = M(40, 30, ';');
        m.rect(15, 23, 10, 6, '.').rect(19, 23, 2, 6, '_');                                   // 南：抵達的雲島
        m.rect(19, 18, 2, 5, '_').rect(19, 19, 2, 3, ':');                                     // 往北的浮雲小路
        m.rect(13, 11, 14, 7, '.').rect(13, 14, 14, 2, '_').rect(19, 11, 2, 7, '_');            // 中央雲島
        m.rect(15, 7, 10, 4, '.').rect(19, 7, 2, 4, '_');                                      // 雲宮門前的小廣場
        m.rect(11, 1, 18, 4, 'R').rect(11, 5, 18, 2, 'H').put(19, 6, 'D').put(20, 6, 'D').put(19, 7, 'Z').put(20, 7, 'Z'); // 北：雲宮的大殿（金色屋頂；大門前封著兩塊石板）
        m.rect(1, 10, 7, 8, '.').rect(8, 13, 5, 2, ':').rect(3, 13, 5, 2, '_');               // 西雲島：浮雲小路過去
        m.rect(29, 9, 10, 9, '.').rect(29, 14, 7, 2, '_');                                      // 東雲島：中央雲島和東雲島之間是兩格寬的缺口（飛雲履跳過去）
        m.rect(33, 6, 2, 3, ':').rect(31, 2, 7, 4, '.');                                        // 東北的小雲島：浮雲小路上去
        m.rect(9, 24, 6, 2, ':').rect(3, 22, 4, 5, '.');                                        // 西南的小雲島：浮雲小路過去，最後還有兩格缺口要跳
        m.rect(7, 24, 2, 2, ';');
        m.put(3, 12, 'U').put(36, 11, 'U');                                                      // 兩盞天燈
        for (const [x, y] of [[16, 26], [23, 13], [5, 16], [33, 16]]) m.put(x, y, 'o');         // 幾顆白石
        return m;
      },
      lamps: [{ need: [[3, 12], [36, 11]], set: [[19, 7, '_'], [20, 7, '_']], msg: '兩盞天燈都亮了——封住雲宮大門的石板移開了！' }],
      ents: [
        { type: 'cloudpad', x: 19.5, y: 27, to: 'hub', tx: 19, ty: 5, dir: 0 },
        { type: 'sign', x: 17, y: 24, text: ['【雲海天路】', '腳下的雲有些地方是空的，一腳踩空就會掉下雲海！'] },
        { type: 'sign', x: 17, y: 9, text: ['【天外雲宮】', '大門被兩塊石板封住了。兩盞天燈都亮起來，石板才會移開。'] },
        { type: 'tsoldier', x: 16, y: 12 }, { type: 'cloudram', x: 23, y: 12 }, { type: 'tsoldier', x: 5, y: 11 }, { type: 'cloudram', x: 33, y: 11 },
        { type: 'cloudbeast', x: 10, y: 8 }, { type: 'cloudbeast', x: 28, y: 21 }, { type: 'cloudbeast', x: 22, y: 9 },
        { type: 'tiangou', x: 8, y: 20 }, { type: 'mirrorboy', x: 31, y: 5 }, { type: 'lamb', x: 23.4, y: 26.2, solid: true, face: 0 }, // 小雲羊：跟牠踩雲（games.js）
        { type: 'chest', id: 'c_sky_heart', item: 'peachbit', x: 4, y: 24 },
        { type: 'chest', id: 'c_sky_gold', item: 'money', amount: 150, x: 34, y: 3 }
      ],
      exits: [{ x: 19, y: 6, w: 2, h: 1, to: 'cloudpalace', tx: 70, ty: 44, dir: 1 }]
    },

    // ── 最後的迷宮：天外雲宮（2026-12-25 重新規劃）──
    //   漂在雲海上的一群島：中央是天宮，四個角各有一座外島，島和島之間隔著雲海，站上登雲台駕筋斗雲飛過去
    //   (0,0) A 西北島：冰火台  (1,0) B 熔岩潮（小鑰匙）      (3,0) P 幻天魔君      (5,0) D 東北島：雷雲台  (6,0) E 塌雲道（小鑰匙）
    //   (0,1) C 封印①（火鴉王的幻影）                          (3,1) Q 天梯（妖兵一波一波）                    (6,1) F 封印②（雷鼓獸的幻影）
    //                                                           (3,2) R 天宮大殿（靈泉、四座封印台）
    //   (0,3) G 西南島：幻影迴廊  (2,3) W 西廂  (3,3) S 南天門（入口）  (4,3) X 東廂                           (6,3) J 東南島：機關台
    //   (0,4) H 黑暗迷宮（小鑰匙）  (1,4) I 封印③（殭屍將軍的幻影）            (5,4) L 封印④（木甲將軍的幻影）  (6,4) K 毒雲（小鑰匙）
    // 每座外島：登雲台降落的房間用一組舊道具解謎 → 拿島上的小鑰匙 → 開鎖門打倒封印守衛（之前魔王的幻影），封印就破了
    // 四道封印都破了（mechs），大殿北邊的石閘門打開 → 天梯三波妖兵 → 幻天魔君。四座島的順序自己選
    cloudpalace: {
      name: '天外雲宮', indoor: true, dungeon: true, tier: 3, bossHp: 98, bossDmg: 4, theme: 'heaven', sky: true, ver: 2, spring: [3, 2, 13, 6], cool: true,
      storms: ['6,1'], tide: { '1,0': [5.2, 2, 'x', 1] }, darkRooms: { '0,3': 0.9, '0,4': 0.96, '1,4': 0.9 },
      stands: [[64, 28], [75, 28], [64, 33], [75, 33], [14, 15], [134, 15], [34, 51], [114, 51]],
      build() {
        const m = Dungeon(7, 5);
        // 每間房間的地板（房間內 x 1～18、y 2～10）：. 地板、w 牆、; 雲海的缺口、: 浮雲（時有時無）、8 封印台、I 冰塊、~ 天河、l 熔岩、5 熔岩潮、e 雷樁、
        //   M 陰氣、Q 小狸妖變的石頭、V 燭台、> 輸送帶、% 刀輪閘、A 沙堆、p 毒沼、& 毒水溝、a 毒瘴、u 往上的樓梯
        const ROOMS = {
          '3,3': [ // S 南天門：從雲海天路的石階上來
            'wwww..........wwww', 'w................w', 'w..w..........w..w', 'w................w', '..................', '..................', 'w..w..........w..w', 'w;;............;;w', 'w;;;;;;..u..;;;;;w'],
          '3,2': [ // R 天宮大殿：四座封印台（四道封印各亮一座）、靈泉；北邊的石閘門四道封印都破了才打開
            'wwwwwww....wwwwwww', 'w................w', 'w..8..........8..w', 'w................w', 'w;;............;;w', 'w;;............;;w', 'w................w', 'w..8..........8..w', 'wwwwwww....wwwwwww'],
          '3,1': [ // Q 天梯：妖兵一波一波衝下來，三波都打完往北的柵門才打開
            'wwwwwww....wwwwwww', 'w;;............;;w', 'w;;..w......w..;;w', 'w;;............;;w', 'w;;............;;w', 'w;;..w......w..;;w', 'w;;............;;w', 'w;;............;;w', 'wwwwwww....wwwwwww'],
          '3,0': [ // P 幻天魔君
            ';;..............;;', ';;..............;;', '..................', '..................', '..................', '..................', '..................', ';;..............;;', ';;..............;;'],
          '2,3': [ // W 西廂：往西北島、西南島的登雲台
            'wwwwwwwwwwwwwwwwww', 'w;;;;............w', 'w;;;;............w', 'w................w', 'w.................', 'w.................', 'w................w', 'w;;;;............w', 'w;;;;............w'],
          '4,3': [ // X 東廂：往東北島、東南島的登雲台
            'wwwwwwwwwwwwwwwwww', 'w............;;;;w', 'w............;;;;w', 'w................w', '.................w', '.................w', 'w................w', 'w............;;;;w', 'w............;;;;w'],
          '0,0': [ // A 西北島・冰火台：一整排冰塊（火葫蘆）→ 天河（寒冰珠凍出冰路）→ 熔岩（水龍珠冷卻，或風火輪衝過去）
            'wwwwwwwwwwwwwwwwww', 'w.........I~~~ll.w', 'w..ww.....I~~~ll.w', 'w.........I~~~ll.w', 'w.........I~~~ll..', 'w.........I~~~ll..', 'w..ww.....I~~~ll.w', 'w.........I~~~ll.w', 'wwwwwww....wwwwwww'],
          '1,0': [ // B 西北島・熔岩潮：熔岩一波波從西往東漫過來，躲在中間的石台上；東邊有小鑰匙
            'wwwwwwwwwwwwwwwwww', 'w..55555555555...w', 'w..5555..55555...w', 'w..5555..55..5...w', '...55555555..5...w', '...55555555555...w', 'w..5555..55555...w', 'w..5555..55555...w', 'wwwwwwwwwwwwwwwwww'],
          '0,1': [ // C 封印①：火鴉王的幻影
            'wwwwwww....wwwwwww', 'w............8...w', 'w..;;........;;..w', 'w................w', 'w................w', 'w................w', 'w..;;........;;..w', 'w................w', 'wwwwwwwwwwwwwwwwww'],
          '5,0': [ // D 東北島・雷雲台：兩根雷樁（沒有打雷，插雷令旗把雷叫下來），一根在熔岩溝對面（風火輪衝過去）；兩根都吸飽雷往東的雷門打開
            'wwwwwwwwwwwwwwwwww', 'w..........llll.ew', 'w..e.......llll..w', 'w..........llll..w', 'w..........llll...', 'w..........llll...', 'w..........llll..w', 'w..........llll..w', 'wwwwwwwwwwwwwwwwww'],
          '6,0': [ // E 東北島・塌雲道：踩著時有時無的浮雲走過雲海，右上角的小雲島上有小鑰匙
            'wwwwwwwwwwwwwwwwww', 'w;;;;;;;;;;;;;;..w', 'w;;;;;;;;;;::::..w', 'w;;;;;;;;;;:;;;;;w', '....::::::::;;;;;w', '...;;;;:;;;;;;;;;w', 'w..;;;;:;;;;;;;;;w', 'w;;;;;;:;;;;;;;;;w', 'w;;;;;;...;;;;;;;w'],
          '6,1': [ // F 封印②：雷鼓獸的幻影（屋頂破了，一直打雷；四根雷樁）
            'wwwwwww....wwwwwww', 'w............8...w', 'w..;;e......e;;..w', 'w................w', 'w................w', 'w................w', 'w..;;e......e;;..w', 'w................w', 'wwwwwwwwwwwwwwwwww'],
          '0,3': [ // G 西南島・幻影迴廊：一片漆黑；陰氣擋住往南的路（長明燈），往南的缺口被小狸妖變的石頭堵住（照妖鏡）
            'wwwwwwwwwwwwwwwwww', 'w................w', 'w..w..........w..w', 'w................w', 'wwwwwwwMMwwwwwwwww', 'w................w', 'w..w..........w..w', 'wwwwwwwwQQwwwwwwww', 'wwwwwww....wwwwwww'],
          '0,4': [ // H 西南島・黑暗迷宮：伸手不見五指的迷宮，小鑰匙在西邊的死巷裡
            'wwwwwww....wwwwwww', 'w.......w........w', 'w.wwww..w..wwwww.w', 'w.w.....w......w.w', 'w.w.wwwwwwww.w.w..', 'w.w........w.w.w..', 'w.wwwwwwww.w.www.w', 'w..........w.....w', 'wwwwwwwwwwwwwwwwww'],
          '1,4': [ // I 封印③：殭屍將軍的幻影（四座燭台，牠會吹熄燭台躲進黑暗）
            'wwwwwwwwwwwwwwwwww', 'w............8...w', 'w..V..........V..w', 'w................w', '.................w', '.................w', 'w................w', 'w..V..........V..w', 'wwwwwwwwwwwwwwwwww'],
          '6,3': [ // J 東南島・機關台：沙堆擋住往南的路（芭蕉扇），底下兩條往西送的輸送帶，經過門口時往下一鑽——門口一排刀輪閘（乾坤圈）
            'wwwwwwwwwwwwwwwwww', 'w................w', 'w..w..........w..w', 'w................w', 'wwwwwwwwwwwwwwAAAw', 'w..<<<<<<<<<<<...w', 'w..<<<<<<<<<<<...w', 'wwwwwww%%%%wwwwwww', 'wwwwwww....wwwwwww'],
          '6,4': [ // K 東南島・毒雲：一道又深又濃的毒水溝（避毒珠），對面的小室被毒瘴封住（淨瓶），裡面有小鑰匙；西邊兩池毒沼淨化乾淨出蟠桃碎片
            'wwwwwww....wwwwwww', 'w..........&&&&www', 'w..pp......&&&&www', 'w..pp......&&&&www', '...........&&&&a.w', '...........&&&&www', 'w..pp......&&&&www', 'w..pp......&&&&www', 'wwwwwwwwwwwwwwwwww'],
          '5,4': [ // L 封印④：木甲將軍的幻影（地上六塊地刺）
            'wwwwwwwwwwwwwwwwww', 'w............8...w', 'w................w', 'w................w', 'w.................', 'w.................', 'w................w', 'w................w', 'wwwwwwwwwwwwwwwwww']
        };
        for (const [k, rows] of Object.entries(ROOMS)) { const [rx, ry] = k.split(',').map(Number); m.room(rx, ry); rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') m.at(rx, ry, i + 1, j + 2, c); })); }
        // 門：S↑R、S←W、S→X、R↑Q 石閘門（四道封印）、Q↑P 清房才開的柵門；外島：A→B、A↓C 小鑰匙門、D→E 雷門、E↓F 小鑰匙門、G↓H、H→I 小鑰匙門、J↓K、K←L 小鑰匙門
        m.door(3, 3, 'up').door(3, 3, 'left').door(3, 3, 'right').door(3, 2, 'up', '!').door(3, 1, 'up', 'q');
        m.door(0, 0, 'right').door(0, 0, 'down', 'n').door(5, 0, 'right', 'm').door(6, 0, 'down', 'n');
        m.door(0, 3, 'down').door(0, 4, 'right', 'n').door(6, 3, 'down').door(6, 4, 'left', 'n');
        return m;
      },
      posts: [{ need: [[104, 4], [117, 3]], set: [[119, 6, 'k'], [119, 7, 'k']], msg: '兩根雷樁都吸飽了雷——往東的雷門打開了！' }],
      // 四道封印：打倒封印守衛（guard 旗標）→ 大殿和封印房的封印台亮起來；四道都破了，大殿北邊的石閘門打開
      mechs: [
        { need: [['f', 'sl_cloudpalace_1']], set: [[64, 28, '9'], [14, 15, '9']] },
        { need: [['f', 'sl_cloudpalace_2']], set: [[75, 28, '9'], [134, 15, '9']] },
        { need: [['f', 'sl_cloudpalace_3']], set: [[64, 33, '9'], [34, 51, '9']] },
        { need: [['f', 'sl_cloudpalace_4']], set: [[75, 33, '9'], [114, 51, '9']] },
        { need: [['f', 'sl_cloudpalace_1'], ['f', 'sl_cloudpalace_2'], ['f', 'sl_cloudpalace_3'], ['f', 'sl_cloudpalace_4']], set: [[69, 25, 'k'], [70, 25, 'k']],
          msg: '四道封印都破了——天宮大殿北邊的石閘門打開了！', wait: '封印破了！（{n}／{N}）天宮大殿的封印台亮了一座。' }
      ],
      ents: [
        // S 南天門
        R(3, 3, 7, 8, { type: 'sign', text: ['【天外雲宮】', '四座外島上各有一道封印。', '四道封印都破了，天宮大殿北邊的天梯才會打開。'] }),
        R(3, 3, 2, 3, { type: 'pot' }), R(3, 3, 17, 3, { type: 'pot' }),
        // R 天宮大殿
        // W 西廂：往西北島（冰火）、西南島（幻影）的登雲台；地圖在東北角
        { type: 'cloudpad', x: 46, y: 39, warp: [5, 9, 3], msg: '西北島・冰火台' }, { type: 'cloudpad', x: 46, y: 45, warp: [4, 39, 3], msg: '西南島・幻影迴廊' },
        R(2, 3, 9, 3, { type: 'sign', text: ['北邊的登雲台：西北島', '南邊的登雲台：西南島'] }),
        R(2, 3, 12, 7, { type: 'cloudbeast' }), R(2, 3, 16, 9, { type: 'pot' }),
        // X 東廂：往東北島（雷雲）、東南島（機關）的登雲台；羅盤在西北角
        { type: 'cloudpad', x: 93, y: 39, warp: [105, 9, 3], msg: '東北島・雷雲台' }, { type: 'cloudpad', x: 93, y: 45, warp: [124, 39, 3], msg: '東南島・機關台' },
        R(4, 3, 10, 3, { type: 'sign', text: ['北邊的登雲台：東北島', '南邊的登雲台：東南島'] }),
        R(4, 3, 7, 7, { type: 'cloudram' }), R(4, 3, 3, 9, { type: 'pot' }),
        // A 西北島・冰火台
        { type: 'cloudpad', x: 3, y: 9, warp: [48, 39, 3], msg: '西廂' },
        R(0, 0, 7, 6, { type: 'salamander' }), R(0, 0, 8, 3, { type: 'firebat' }),
        // B 熔岩潮：小鑰匙
        R(1, 0, 16, 6, { type: 'chest', id: 'c_cp_k1', item: 'key' }),
        R(1, 0, 16, 3, { type: 'firebat' }), R(1, 0, 17, 8, { type: 'magma' }),
        // C 封印①：火鴉王的幻影
        R(0, 1, 10, 7, { type: 'boss', kind: 'crow', name: '火鴉王的幻影', guard: 'sl_cloudpalace_1', hp: 30 }),
        R(0, 1, 3, 3, { type: 'pot', give: 'orb' }), R(0, 1, 17, 3, { type: 'pot', give: 'orb' }),
        // D 東北島・雷雲台
        { type: 'cloudpad', x: 103, y: 9, warp: [91, 39, 2], msg: '東廂' },
        R(5, 0, 7, 6, { type: 'stormlet' }), R(5, 0, 6, 3, { type: 'stormlet' }),
        // E 塌雲道：小鑰匙
        R(6, 0, 16, 3, { type: 'chest', id: 'c_cp_k2', item: 'key' }), R(6, 0, 16, 4, { type: 'tiangou' }),
        // F 封印②：雷鼓獸的幻影
        R(6, 1, 10, 7, { type: 'boss', kind: 'drum', name: '雷鼓獸的幻影', guard: 'sl_cloudpalace_2', hp: 22 }),
        R(6, 1, 3, 3, { type: 'pot', give: 'orb' }), R(6, 1, 17, 3, { type: 'pot', give: 'orb' }),
        // G 西南島・幻影迴廊
        { type: 'cloudpad', x: 2, y: 39, warp: [48, 45, 3], msg: '西廂' },
        R(0, 3, 12, 4, { type: 'lanternghost' }), R(0, 3, 13, 8, { type: 'skeleton' }), R(0, 3, 5, 8, { type: 'wisp' }),
        // H 黑暗迷宮：小鑰匙
        R(0, 4, 4, 7, { type: 'chest', id: 'c_cp_k3', item: 'key' }),
        R(0, 4, 12, 5, { type: 'ghost' }), R(0, 4, 6, 9, { type: 'lanternghost' }),
        // I 封印③：殭屍將軍的幻影
        R(1, 4, 10, 7, { type: 'boss', kind: 'general', name: '殭屍將軍的幻影', guard: 'sl_cloudpalace_3', hp: 22 }),
        R(1, 4, 3, 3, { type: 'pot', give: 'orb' }), R(1, 4, 17, 3, { type: 'pot', give: 'orb' }),
        // J 東南島・機關台
        { type: 'cloudpad', x: 122, y: 39, warp: [91, 45, 2], msg: '東廂' },
        R(6, 3, 10, 4, { type: 'puppet' }), R(6, 3, 17, 3, { type: 'xbow' }), R(6, 3, 16, 8, { type: 'mirrorboy' }),
        // K 毒雲：小鑰匙在毒瘴後面的小室裡；西邊兩池毒沼都用淨瓶淨化乾淨，蟠桃碎片的寶箱才出現
        R(6, 4, 17, 6, { type: 'chest', id: 'c_cp_k4', item: 'key' }), R(6, 4, 6, 6, { type: 'chest', id: 'c_cp_heart', item: 'peachbit', pure: true }),
        R(6, 4, 4, 4, { type: 'leech' }), R(6, 4, 8, 8, { type: 'frog' }), R(6, 4, 9, 5, { type: 'mud' }),
        // L 封印④：木甲將軍的幻影（地上六塊地刺由牠啟動）
        R(5, 4, 10, 7, { type: 'boss', kind: 'mecha', name: '木甲將軍的幻影', guard: 'sl_cloudpalace_4', hp: 22 }),
        ...[[4, 4], [15, 4], [4, 9], [15, 9], [7, 7], [12, 7]].map(([x, y]) => R(5, 4, x, y, { type: 'trap', man: true })),
        R(5, 4, 2, 3, { type: 'pot', give: 'orb' }), R(5, 4, 17, 9, { type: 'pot', give: 'orb' }),
        // Q 天梯：三波妖兵，打完往北的柵門打開、100 兩的寶箱出現
        R(3, 1, 10, 3, { type: 'chest', id: 'c_cp_gold', item: 'money', amount: 100, clear: true }),
        R(3, 1, 6, 6, { type: 'tsoldier' }), R(3, 1, 13, 6, { type: 'tsoldier' }), R(3, 1, 10, 4, { type: 'tsoldier' }),
        R(3, 1, 5, 4, { type: 'cloudbeast', wave: 2 }), R(3, 1, 14, 4, { type: 'cloudbeast', wave: 2 }), R(3, 1, 10, 5, { type: 'tiangou', wave: 2 }),
        R(3, 1, 10, 6, { type: 'mirrorboy', wave: 3 }), R(3, 1, 7, 8, { type: 'cloudram', wave: 3 }), R(3, 1, 13, 8, { type: 'tsoldier', wave: 3 }),
        // P 魔王房：幻天魔君；四個藍罐可以補法力
        R(3, 0, 10, 5, { type: 'boss', kind: 'demon', name: '幻天魔君' }),
        R(3, 0, 4, 2, { type: 'pot' }), R(3, 0, 15, 2, { type: 'pot' }), R(3, 0, 4, 10, { type: 'pot' }), R(3, 0, 15, 10, { type: 'pot' })
      ],
      exits: [{ x: 70, y: 46, w: 1, h: 1, to: 'skyway', tx: 19, ty: 8, dir: 0 }]
    }
  };
  // 回復點：每座迷宮的入口房（樓梯右上方）都有一座靈泉
  for (const d of Object.values(G.maps)) if (d.dungeon) d.ents.push(R(...(d.spring || [1, 2, 13, 9]), { type: 'spring' })); // spring：重做過的迷宮自己指定入口房的靈泉位置
  // 迷宮專屬道具：每座迷宮的地圖、羅盤放在不同的房間（[房間 x, 房間 y, 房間內 x, 房間內 y, 清房才出現]）
  //   地圖通常在入口附近或前段的房間；羅盤在要開鎖、清房或解機關才到得了的房間。寶箱 id 不變，舊存檔開過的照樣算開過
  const DUN_ITEMS = {
    cellar: { dmap: [1, 0, 15, 3], compass: [0, 1, 9, 9, true] },        // 地圖：竹筍迴廊東北角的竹筍堆裡；羅盤：弓手房（清房）
    palace: { dmap: [0, 1, 9, 6], compass: [2, 2, 11, 9, true] },        // 地圖：河童房中間水路的小石台；羅盤：螃蟹房（清房）
    lavacave: { dmap: [3, 3, 10, 5], compass: [2, 2, 5, 3] },           // 地圖：熔岩池中間的小島（用水龍珠）；羅盤：木柵後的岩洞
    icepalace: { dmap: [0, 2, 14, 4], compass: [3, 2, 17, 9] },         // 地圖：西臂盡頭的冰晶①房；羅盤：東臂水池房的對岸
    tomb: { dmap: [0, 1, 3, 4], compass: [0, 3, 17, 2] },                 // 地圖：壁畫房小狸妖擋住的小石室（照妖鏡）；羅盤：黑暗迷宮的東北角
    sandcity: { dmap: [2, 2, 9, 6], compass: [4, 2, 17, 10] },           // 地圖：地下水道的小島；羅盤：市集東南角
    tower: { dmap: [4, 2, 16, 3], compass: [5, 2, 16, 9] },              // 地圖：2F 樓梯間；羅盤：3F 大窗台溝的對面
    bogcave: { dmap: [0, 2, 15, 3], compass: [0, 3, 1, 6] },            // 地圖：毒菇林右上角被毒菇圍住的小凹洞；羅盤：西支流下段西邊的毒瘴後面
    gearworks: { dmap: [0, 1, 17, 3], compass: [4, 1, 2, 2] },          // 地圖：滾輪房東北角；羅盤：開關房西北角的小凹洞（乾坤圈打開關才打開）
    cloudpalace: { dmap: [2, 3, 16, 3], compass: [4, 3, 3, 3] }           // 地圖：西廂東北角；羅盤：東廂西北角
  };
  for (const [k, d] of Object.entries(G.maps)) if (d.dungeon) {
    const o = DUN_ITEMS[k] || { dmap: [1, 1, 17, 2], compass: [2, 1, 17, 10] };
    for (const [item, id] of [['dmap', 'dmap'], ['compass', 'cmp']]) { const [rx, ry, x, y, clear] = o[item]; d.ents.push(R(rx, ry, x, y, Object.assign({ type: 'chest', id: 'c_' + k + '_' + id, item }, clear ? { clear: true } : {}))); }
  }
})();

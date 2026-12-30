// 道具與介面圖示的精緻像素圖（2 倍密度）：和妖怪同一套畫法（佔位字元畫形狀 → tone() 上明暗 → 描邊）。
// 每張圖在畫面上的大小（美術單位）和舊圖一樣，所以地上的道具、選單和狀態列的位置都不用改；這裡直接覆蓋 G.spr 裡的舊圖。
(function () {
  const { blank, get, set, ell, tri, spans, line, path, stamp, tone, mats, render } = G.hdkit;
  const BASE = { ink: ['#1e1020', 1], wht: ['#ffffff', 1] };
  // 畫一張 w×h（像素）的圖：draw(g, M) 在格子上作畫，M 是各材質的色階（字元）
  function sprite(w, h, pal, draw) { const { pal: P, M } = mats(Object.assign({}, BASE, pal)); const g = blank(w, h); draw(g, M); return render(g, P); }
  const clear = (g, test) => { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (test(x, y)) g[y][x] = '.'; };
  const inE = (x, y, cx, cy, rx, ry) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
  // 圓環：外圈 r1、內圈 r0 之間
  const ring = (g, cx, cy, r0, r1, c, ry) => ell(g, cx, cy, r1, r1 * (ry || 1), c, (x, y) => !inE(x, y, cx, cy, r0, r0 * (ry || 1)));
  // 只在已經有東西的地方上色（裝飾線、花紋不會畫出輪廓外）
  const onto = (g, x, y, c) => { x = Math.round(x); y = Math.round(y); if (get(g, x, y) !== '.') set(g, x, y, c); };
  // 亮晶晶的反光：一個白點加旁邊兩個淡色點
  const glint = (g, x, y, M, soft) => { set(g, x, y, M.wht[0]); set(g, x + 1, y, soft || M.wht[0]); set(g, x, y + 1, soft || M.wht[0]); };
  const S = G.spr;

  // ═════ 錢幣、仙丹、愛心、令牌 ═════

  // 銅錢：金色圓錢、中間方孔，孔邊一圈亮框，四個方向各一點刻紋
  S.coin = sprite(24, 24, { gold: ['#e8b028', 5, 0.46], hole: ['#4a2c08', 2, 0.2] }, (g, M) => {
    ell(g, 12, 12, 11, 11, '@'); tone(g, '@', M.gold, 2, { shine: (x, y) => Math.hypot(x - 7.5, y - 7) < 2.6 });
    ring(g, 12, 12, 7.4, 8.4, M.gold[1]);
    for (let y = 8; y <= 15; y++) for (let x = 8; x <= 15; x++) if (x === 8 || y === 8) set(g, x, y, M.gold[4]); else if (x === 15 || y === 15) set(g, x, y, M.gold[1]);
    for (let y = 10; y <= 13; y++) for (let x = 10; x <= 13; x++) set(g, x, y, M.hole[y < 12 ? 0 : 1]);
    for (const [x, y] of [[11, 4], [12, 4], [11, 19], [12, 19], [4, 11], [4, 12], [19, 11], [19, 12]]) set(g, x, y, M.gold[1]);
    glint(g, 6, 6, M, M.gold[4]);
  });
  // 仙丹葫蘆：紅色葫蘆、腰上一圈金帶、木塞，上下各一點反光
  S.pill = sprite(24, 30, { red: ['#d8382c', 5, 0.44], gold: ['#e8b028', 4, 0.4], wood: ['#9a5a26', 3, 0.3], pink: ['#ffb8a8', 1] }, (g, M) => {
    ell(g, 12, 20.5, 9.2, 8.6, '@'); ell(g, 12, 10, 6.2, 5.8, '@'); tone(g, '@', M.red, 3, { shine: (x, y) => Math.hypot(x - 8, y - 17) < 2.2 || Math.hypot(x - 9.5, y - 8) < 1.5 });
    for (let x = 5; x <= 18; x++) { onto(g, x, 14, M.gold[x < 11 ? 3 : 2]); onto(g, x, 15, M.gold[x < 11 ? 2 : 1]); }
    set(g, 11, 16, M.gold[2]); set(g, 12, 16, M.gold[2]); set(g, 11, 17, M.gold[1]); set(g, 12, 18, M.gold[1]);
    for (let y = 2; y <= 4; y++) for (let x = 10; x <= 13; x++) set(g, x, y, M.wood[x < 12 ? 2 : 1]); set(g, 14, 2, M.wood[0]); set(g, 15, 1, M.wood[1]);
    set(g, 7, 16, M.pink[0]); set(g, 8, 7, M.pink[0]); glint(g, 7, 17, M, M.pink[0]);
  });
  // 葫蘆瓶（照原作）：紅色泉水補滿體力、藍色泉水補滿法力、喝完變空瓶（透明的玻璃瓶身：看得到後面，只留輪廓和亮光）
  // gourdR／gourdG（藍色泉水，名字沿用 G）／gourdE：拿到時舉過頭頂的大圖（24x30）；gourdS[0 空,1 紅,2 藍]：狀態列上的小圖（14x18）
  const GOURD = { r: ['#d8382c', 5, 0.44], g: ['#3a7ae0', 5, 0.44], e: ['#b4d0e4', 4, 0.32] };
  // 空瓶：照一般的畫法畫完，再把瓶身（body 色階）的像素改成半透明：邊緣（暗的那幾階）比較不透明，看得出圓鼓鼓的玻璃，中間幾乎全透
  function gourdSprite(c, w, h, pal, draw) {
    if (c !== 'e') return sprite(w, h, pal, draw);
    const { pal: P, M } = mats(Object.assign({}, BASE, pal)), g = blank(w, h); draw(g, M); const cv = render(g, P);
    // 玻璃：貼著瓶子外輪廓的一圈是淡淡的玻璃邊、再往內一圈更淡、中間幾乎全透（深色背景上也看得出是透明的瓶子）
    const W = cv.width, H = cv.height, x2 = cv.getContext('2d'), im = x2.getImageData(0, 0, W, H), d = im.data, gl = M.body.split('').map(ch => P[ch]);
    const glass = new Uint8Array(W * H); for (let q = 0; q < W * H; q++) { const i = q * 4; if (d[i] + d[i + 1] + d[i + 2] !== 765 && gl.some(v => v[0] === d[i] && v[1] === d[i + 1] && v[2] === d[i + 2])) glass[q] = 1; }
    const out = (X, Y) => { if (X < 0 || Y < 0 || X >= W || Y >= H) return true; const i = (Y * W + X) * 4; return !d[i + 3] || !glass[Y * W + X] && d[i] + d[i + 1] + d[i + 2] < 240; }; // 瓶外：透明的地方或深色的輪廓線（束帶、木塞不算）
    const edge = (q, r) => { const x = q % W, y = q / W | 0; for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (Math.abs(j) + Math.abs(k) <= r && out(x + k, y + j)) return true; return false; };
    const A = new Uint8Array(W * H); for (let q = 0; q < W * H; q++) if (glass[q]) A[q] = edge(q, 1) ? 1 : edge(q, 2) ? 2 : 3;
    for (let q = 0; q < W * H; q++) { if (!A[q]) continue; const i = q * 4, [r, g, b, a] = [[0], [214, 232, 248, 180], [200, 224, 242, 64], [200, 226, 244, 22]][A[q]]; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a; }
    x2.putImageData(im, 0, 0); return cv;
  }
  const gourdBig = c => gourdSprite(c, 24, 30, { body: GOURD[c], gold: ['#e8b028', 4, 0.4], wood: ['#9a5a26', 3, 0.3], pink: [c === 'g' ? '#c4dcff' : c === 'r' ? '#ffb8a8' : '#e8ecf4', 1] }, (g, M) => {
    ell(g, 12, 20.5, 9.2, 8.6, '@'); ell(g, 12, 10, 6.2, 5.8, '@'); tone(g, '@', M.body, 3, { shine: (x, y) => Math.hypot(x - 8, y - 17) < 2.2 || Math.hypot(x - 9.5, y - 8) < 1.5 });
    if (c === 'e') { // 空瓶：玻璃的反光，左邊一道彎彎的亮線、右邊一小道
      for (let y = 15; y <= 25; y++) set(g, Math.round(5 + ((y - 20.5) / 6) ** 2 * 2), y, M.wht[0]); for (let y = 7; y <= 11; y++) set(g, Math.round(8 + ((y - 9) / 3) ** 2), y, M.wht[0]);
      for (let y = 21; y <= 25; y++) set(g, Math.round(18 - ((y - 23) / 3) ** 2), y, M.body[3]);
    }
    for (let x = 5; x <= 18; x++) { onto(g, x, 14, M.gold[x < 11 ? 3 : 2]); onto(g, x, 15, M.gold[x < 11 ? 2 : 1]); }
    set(g, 11, 16, M.gold[2]); set(g, 12, 16, M.gold[2]); set(g, 11, 17, M.gold[1]); set(g, 12, 18, M.gold[1]);
    for (let y = 2; y <= 4; y++) for (let x = 10; x <= 13; x++) set(g, x, y, M.wood[x < 12 ? 2 : 1]); set(g, 14, 2, M.wood[0]); set(g, 15, 1, M.wood[1]);
    set(g, 7, 16, M.pink[0]); set(g, 8, 7, M.pink[0]); glint(g, 7, 17, M, M.pink[0]);
  });
  S.gourdR = gourdBig('r'); S.gourdG = gourdBig('g'); S.gourdE = gourdBig('e');
  S.gourdS = ['e', 'r', 'g'].map(c => gourdSprite(c, 14, 18, { body: GOURD[c], gold: ['#e8b028', 3, 0.4], wood: ['#9a5a26', 2, 0.3] }, (g, M) => {
    ell(g, 7, 12.3, 5.4, 5.1, '@'); ell(g, 7, 6, 3.6, 3.4, '@'); tone(g, '@', M.body, 2, { shine: (x, y) => Math.hypot(x - 4.5, y - 10) < 1.4 });
    for (let x = 2; x <= 11; x++) onto(g, x, 8, M.gold[1]);
    set(g, 6, 1, M.wood[1]); set(g, 7, 1, M.wood[0]); set(g, 6, 2, M.wood[1]); set(g, 7, 2, M.wood[0]);
    if (c !== 'e') set(g, 4, 10, M.wht[0]); else { for (let y = 10; y <= 14; y++) set(g, 3, y, M.wht[0]); set(g, 5, 5, M.wht[0]); set(g, 5, 6, M.wht[0]); } // 空瓶：玻璃的亮線
  }));
  // 愛心 [0] 空、[1] 半顆（左半邊滿）、[2] 滿
  const heartShape = (g, c) => { ell(g, 8, 8.5, 6.5, 6.2, c); ell(g, 18, 8.5, 6.5, 6.2, c); tri(g, [2.2, 10.5], [23.8, 10.5], [13, 22.8], c); };
  const hearts = (hue, lite) => [0, 1, 2].map(mode => sprite(26, 24, { heart: [hue, 5, 0.44], empty: ['#4a2a44', 3, 0.16], pink: [lite, 1] }, (g, M) => {
    heartShape(g, '@');
    if (mode < 2) for (let y = 0; y < 24; y++) for (let x = mode === 1 ? 13 : 0; x < 26; x++) if (g[y][x] === '@') g[y][x] = '%';
    tone(g, '@', M.heart, 2, { shine: (x, y) => Math.hypot(x - 7, y - 6) < 2.4 }); tone(g, '%', M.empty, 1);
    if (mode === 1) for (let y = 3; y <= 21; y++) onto(g, 13, y, M.empty[0]); // 半顆心中間的分界
    if (mode) { set(g, 5, 5, M.wht[0]); set(g, 6, 4, M.wht[0]); set(g, 5, 6, M.pink[0]); set(g, 7, 4, M.pink[0]); set(g, 4, 7, M.pink[0]); }
    else { set(g, 6, 5, M.empty[2]); set(g, 7, 5, M.empty[2]); }
  }));
  S.heart = hearts('#e8283c', '#ffc0cc'); S.heartGold = hearts('#f0b428', '#fff4c4');
  // 掉落的回血藥瓶：一大一小，看輪廓就分得出來
  // 大紅水（回一顆心）：扁圓的大肚子、一小截透明的瓶頸、金色束帶，頂上一顆圓瓶塞
  S.hpick = sprite(26, 29, { red: ['#e0283a', 6, 0.46], glass: ['#cfe2f2', 4, 0.3], cork: ['#d8a868', 4, 0.36], gold: ['#e8b028', 3, 0.4], pink: ['#ffb8c0', 1] }, (g, M) => {
    spans(g, 6, 12, () => [10, 15], '#'); tone(g, '#', M.glass, 1);
    for (let y = 7; y <= 9; y++) { set(g, 11, y, M.wht[0]); set(g, 14, y, M.glass[1]); } // 瓶頸是空的，看得到玻璃的反光
    ell(g, 13, 18.5, 11, 8.6, '@'); tone(g, '@', M.red, 3, { shine: (x, y) => Math.hypot(x - 8, y - 15) < 3.2 });
    for (let x = 9; x <= 16; x++) { set(g, x, 10, M.gold[0]); set(g, x, 11, M.gold[1]); } set(g, 10, 10, M.wht[0]);
    spans(g, 1, 6, y => { const q = [2, 3, 3, 3, 3, 2][y - 1]; return [12 - q, 13 + q]; }, '%'); tone(g, '%', M.cork, 2, { shine: (x, y) => Math.hypot(x - 11, y - 3) < 1.5 });
    for (const [x, y] of [[6, 15], [6, 16], [7, 14], [7, 15], [8, 13], [8, 14], [5, 17]]) set(g, x, y, M.wht[0]);
    for (const [x, y] of [[18, 23], [19, 22], [20, 21], [17, 24]]) set(g, x, y, M.pink[0]);
  });
  // 小紅水（回半顆心）：只有大瓶的一半大，圓圓一小顆、沒有瓶頸，蓋著白色的小蓋子
  S.hsmall = sprite(15, 19, { red: ['#f0343c', 5, 0.42], cap: ['#eef2f6', 3, 0.26], pink: ['#ffb8c0', 1] }, (g, M) => {
    ell(g, 7.5, 11.6, 5.7, 5.7, '@'); tone(g, '@', M.red, 2);
    spans(g, 2, 5, y => y < 3 ? [5, 9] : [4, 10], '#'); tone(g, '#', M.cap, 1);
    for (const [x, y] of [[4, 9], [4, 10], [5, 8]]) set(g, x, y, M.wht[0]); set(g, 10, 14, M.pink[0]);
  });
  // 土地公令牌：紅框、金色內板，板上紅色的「令」字紋，上面兩顆金釘
  S.token = sprite(36, 42, { red: ['#c8302a', 5, 0.42], gold: ['#e8b028', 5, 0.42] }, (g, M) => {
    spans(g, 1, 40, y => { const c = y < 4 ? 4 - y : 0, hw = y >= 31 ? 16 - (y - 31) * 1.75 : 16 - c; return [18 - hw, 17 + hw]; }, '@'); tone(g, '@', M.red, 2);
    spans(g, 5, 34, y => { const hw = y >= 27 ? 12 - (y - 27) * 1.6 : 12; return [18 - hw, 17 + hw]; }, '%'); tone(g, '%', M.gold, 2, { shine: (x, y) => x < 10 && y < 10 });
    const r = M.red[1];
    line(g, 18, 8, 10, 14, r, 2); line(g, 17, 8, 25, 14, r, 2);        // 「令」的屋頂
    line(g, 13, 17, 22, 17, r, 2);                                     // 中間一橫
    line(g, 12, 21, 22, 21, r, 2); line(g, 21, 21, 21, 27, r, 2); line(g, 17, 21, 17, 30, r, 2); // 下半部
    for (const x of [6, 29]) { set(g, x, 4, M.gold[4]); set(g, x + 1, 4, M.gold[2]); set(g, x, 5, M.gold[2]); set(g, x + 1, 5, M.gold[1]); }
  });

  // ═════ 迷宮用：小鑰匙、大鑰匙、地圖、羅盤、罐子 ═════

  // 小鑰匙：圓環握柄、細長鑰匙桿、兩片鑰匙齒
  S.key = sprite(20, 32, { gold: ['#e8b028', 5, 0.46] }, (g, M) => {
    ring(g, 10, 7.5, 3.2, 7, '@'); spans(g, 14, 29, () => [9, 11], '@');
    spans(g, 21, 23, () => [12, 15], '@'); spans(g, 25, 28, () => [12, 17], '@'); spans(g, 14, 15, () => [7, 13], '@');
    tone(g, '@', M.gold, 2, { shine: (x, y) => y < 6 && x < 9 });
    for (let y = 16; y <= 29; y++) set(g, 9, y, M.gold[4]);
    glint(g, 5, 4, M, M.gold[4]);
  });
  // 大鑰匙：大圓環中間嵌紅寶石、粗鑰匙桿、兩片大齒
  S.bigkey = sprite(28, 44, { gold: ['#e8b028', 5, 0.46], red: ['#d0302a', 4, 0.44], pink: ['#ffd0c8', 1] }, (g, M) => {
    ring(g, 14, 11.5, 5, 11, '@'); spans(g, 22, 41, () => [12, 16], '@');
    spans(g, 28, 31, () => [17, 22], '@'); spans(g, 34, 38, () => [17, 24], '@'); spans(g, 21, 23, () => [9, 19], '@');
    tone(g, '@', M.gold, 2, { shine: (x, y) => y < 9 && x < 11 });
    for (let x = 9; x <= 19; x++) set(g, x, 21, M.gold[4]); for (let y = 24; y <= 41; y++) set(g, 12, y, M.gold[4]);
    for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2; set(g, Math.round(14 + Math.cos(t) * 8 - 0.5), Math.round(11.5 + Math.sin(t) * 8 - 0.5), M.gold[1]); } // 環上的刻點
    ell(g, 14, 11.5, 4.4, 4.4, '%'); tone(g, '%', M.red, 2, { shine: (x, y) => Math.hypot(x - 12.5, y - 10) < 1.6 });
    set(g, 12, 9, M.pink[0]); set(g, 13, 9, M.wht[0]); glint(g, 6, 5, M, M.gold[4]);
  });
  // 迷宮地圖：攤開的羊皮紙，兩邊是木頭捲軸，紙上畫著房間格，紅色那格是魔王房
  S.dmap = sprite(32, 28, { paper: ['#ecd8a4', 5, 0.3], rod: ['#a8642c', 4, 0.36], ink: ['#7a5a3a', 1], red: ['#d0362c', 3, 0.3] }, (g, M) => {
    spans(g, 4, 23, () => [4, 27], '@'); tone(g, '@', M.paper, 2, { pat: (x, y) => (x * 7 + y * 13) % 23 === 0, patK: -1 });
    for (const x0 of [1, 27]) { spans(g, 2, 25, () => [x0, x0 + 3], '%'); }
    tone(g, '%', M.rod, 2);
    for (const x0 of [1, 27]) for (const y of [1, 26]) { set(g, x0 + 1, y, M.rod[1]); set(g, x0 + 2, y, M.rod[1]); }
    const room = (x, y) => { for (let i = 0; i < 5; i++) { set(g, x + i, y, M.ink[0]); set(g, x + i, y + 3, M.ink[0]); } set(g, x, y + 1, M.ink[0]); set(g, x, y + 2, M.ink[0]); set(g, x + 4, y + 1, M.ink[0]); set(g, x + 4, y + 2, M.ink[0]); };
    for (const [x, y] of [[7, 7], [14, 7], [21, 7], [14, 15], [7, 15]]) room(x, y);
    line(g, 12, 8.5, 13, 8.5, M.ink[0]); line(g, 19, 8.5, 20, 8.5, M.ink[0]); line(g, 16, 11, 16, 14, M.ink[0]); line(g, 12, 16.5, 13, 16.5, M.ink[0]); line(g, 19, 16.5, 20, 16.5, M.ink[0]);
    for (let y = 15; y <= 18; y++) for (let x = 21; x <= 25; x++) set(g, x, y, M.red[y === 15 || x === 21 ? 2 : 1]); // 紅色魔王房
    set(g, 22, 16, M.red[0]); set(g, 24, 16, M.red[0]); set(g, 23, 17, M.red[0]);
  });
  // 羅盤：銅框、白色盤面，紅色指北針、灰色指南針，盤面上一道玻璃反光
  S.compass = sprite(28, 28, { brass: ['#c89040', 5, 0.36], face: ['#f4f0e0', 3, 0.16], red: ['#d0362c', 3, 0.36], grey: ['#56607a', 3, 0.3], gold: ['#e8b028', 2, 0.3] }, (g, M) => {
    ell(g, 14, 14, 13, 13, '@'); tone(g, '@', M.brass, 2, { shine: (x, y) => Math.hypot(x - 7, y - 6) < 3 });
    ell(g, 14, 14, 9.4, 9.4, '%'); tone(g, '%', M.face, 1);
    for (const [x, y] of [[13, 5], [14, 5], [13, 22], [14, 22], [5, 13], [5, 14], [22, 13], [22, 14]]) set(g, x, y, M.brass[1]);
    for (const [x, y] of [[8, 8], [19, 8], [8, 19], [19, 19]]) set(g, x, y, M.brass[2]);
    tri(g, [14, 6], [11.6, 14], [16.4, 14], '^'); tone(g, '^', M.red, 1);
    tri(g, [11.6, 14], [16.4, 14], [14, 22], '$'); tone(g, '$', M.grey, 1);
    ell(g, 14, 14, 1.8, 1.8, M.gold[1]); set(g, 13, 13, M.gold[0]);
    for (let k = 0; k < 4; k++) set(g, 8 + k, 10 - k, M.wht[0]); set(g, 9, 11, M.wht[0]);
  });
  // 罐子：[0] 藍罐（打得破）、[1] 灰罐（打不破，表面粗粗的、圍著一圈鐵箍）
  S.pot = [['#3a72c8', '#e8eef8', 0], ['#7c7a86', '#bcbac4', 1]].map(([body, rim, grey]) => sprite(40, 40, { body: [body, 5, 0.44], rim: [rim, 3, 0.22], hole: ['#141020', 1], iron: ['#4a4856', 3, 0.3] }, (g, M) => {
    ell(g, 20, 25, 16, 13.6, '@'); spans(g, 12, 14, () => [12, 27], '@');
    tone(g, '@', M.body, 2, { shine: (x, y) => Math.hypot(x - 12, y - 19) < 3, pat: grey ? (x, y) => (x * 5 + y * 11) % 17 === 0 : null, patK: -1 });
    spans(g, 7, 11, y => [y < 8 ? 11 : 10, y < 8 ? 28 : 29], '%'); tone(g, '%', M.rim, 1);
    ell(g, 20, 8.6, 7, 1.6, M.hole[0]);
    for (let x = 12; x <= 27; x++) set(g, x, 12, M.body[0]);
    if (!grey) { // 藍罐：肩上一圈白色波浪紋
      for (let x = 6; x <= 33; x++) { onto(g, x, 21, M.body[4]); onto(g, x, 27, M.body[1]); const y = Math.round(24 + Math.sin(x * 0.7) * 1.4); onto(g, x, y, M.rim[2]); }
    } else { // 灰罐：一圈鐵箍和鉚釘
      for (let x = 5; x <= 34; x++) { onto(g, x, 22, M.iron[2]); onto(g, x, 23, M.iron[1]); onto(g, x, 24, M.iron[0]); }
      for (const x of [9, 16, 23, 30]) { onto(g, x, 23, M.rim[2]); }
    }
    glint(g, 11, 17, M, M.rim[2]); set(g, 12, 19, M.rim[2]);
  }));
  // 蟠桃：粉紅色的桃子、中間一道淺溝、底部偏黃，頭上兩片葉子
  S.peach = sprite(28, 30, { peach: ['#f28aa0', 5, 0.4], yel: ['#f0c060', 3, 0.3], leaf: ['#5aa83a', 4, 0.4], wood: ['#8a5a2a', 2, 0.3], pink: ['#ffe4ea', 1] }, (g, M) => {
    ell(g, 14, 18.5, 11.6, 10.4, '@'); ell(g, 14, 10.5, 4.5, 3.5, '@');
    ell(g, 9, 24, 5, 3.8, '%', (x, y) => get(g, x, y) === '@'); tone(g, '%', M.yel, 1);
    tone(g, '@', M.peach, 3, { shine: (x, y) => Math.hypot(x - 8.5, y - 13) < 3 });
    path(g, [[14.5, 10], [13.5, 16], [14, 22], [15.5, 27]], 0.6, 0.6, M.peach[1]);
    path(g, [[15, 8], [19, 5.5]], 0.8, 2.6, '&'); path(g, [[19, 5.5], [25, 3.5]], 2.6, 0.6, '&'); path(g, [[13, 8], [9, 5]], 0.7, 1.6, '&'); path(g, [[9, 5], [6, 4]], 1.6, 0.6, '&');
    tone(g, '&', M.leaf, 2); line(g, 16, 7, 23, 4, M.leaf[0]);
    line(g, 14, 5, 14, 8, M.wood[1]); set(g, 15, 5, M.wood[0]);
    glint(g, 7, 12, M, M.pink[0]);
  });

  // 蟠桃碎片：切下來的四分之一塊桃子，切面露出黃色的果肉，頂上一片小葉子（集滿 4 片加一顆心）
  S.peachBit = sprite(22, 22, { peach: ['#f28aa0', 5, 0.4], yel: ['#f6d27a', 3, 0.3], leaf: ['#5aa83a', 4, 0.4], pink: ['#ffe4ea', 1] }, (g, M) => {
    ell(g, 5, 17, 14.5, 14.5, '@', (x, y) => x >= 5 && y <= 17);
    for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) if (get(g, x, y) === '@' && (x <= 6.5 || y >= 15.5)) set(g, x, y, '%');
    tone(g, '%', M.yel, 1); tone(g, '@', M.peach, 3, { shine: (x, y) => Math.hypot(x - 11, y - 8) < 2.6 });
    path(g, [[8, 4], [12, 1.5]], 0.6, 1.8, '&'); path(g, [[12, 1.5], [16, 1]], 1.8, 0.5, '&'); tone(g, '&', M.leaf, 2);
    glint(g, 10, 7, M, M.pink[0]);
  });

  // ═════ 道具框的圖示（16x16 → 32x32）═════

  // 依線段畫一根有粗細的棍子：t 從 0 到 1，c(t) 決定每一段用哪個佔位字元
  const stick = (g, x0, y0, x1, y1, r, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); for (let k = 0; k <= n; k++) { const t = k / n; ell(g, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c(t)); } };
  const ICON = { red: ['#d0362c', 5, 0.44], gold: ['#e8b028', 5, 0.44], wood: ['#9a5a26', 4, 0.34] };

  // 水龍珠：藍色寶珠，裡面一道白浪
  S.itemWater = sprite(32, 32, { blue: ['#3a8ee8', 5, 0.5], foam: ['#d8f4ff', 2, 0.2] }, (g, M) => {
    ell(g, 16, 16, 13.4, 13.4, '@'); tone(g, '@', M.blue, 2, { shine: (x, y) => Math.hypot(x - 10, y - 9) < 3.4 });
    for (let x = 5; x <= 27; x++) { const y = Math.round(18.5 + Math.sin(x * 0.5) * 2.6); onto(g, x, y, M.foam[1]); onto(g, x, y + 1, M.foam[0]); for (let k = 2; k < 6; k++) onto(g, x, y + k, M.blue[k < 4 ? 3 : 2]); }
    glint(g, 9, 8, M, M.foam[1]); set(g, 11, 7, M.foam[1]);
  });
  // 伸縮棍：斜放的紅棍、金色兩頭，中間幾圈金色接環，兩頭有伸長的速度線
  S.itemPole = sprite(32, 32, Object.assign({ spark: ['#fff6c0', 1] }, ICON), (g, M) => {
    stick(g, 6, 26, 26, 6, 1.9, t => t < 0.14 || t > 0.86 || Math.abs(t - 0.36) < 0.03 || Math.abs(t - 0.64) < 0.03 ? '%' : '@'); tone(g, '@', M.red, 2); tone(g, '%', M.gold, 2);
    for (const [x, y] of [[2, 12], [3, 10], [4, 8], [1, 15], [3, 15], [18, 29], [20, 29], [22, 28], [29, 18], [29, 20]]) set(g, x, y, M.spark[0]);
  });
  // 竹釣竿：一節一節的竹竿，竿頭垂下釣線，掛著紅白浮標
  S.itemRod = sprite(32, 32, { bam: ['#c8a050', 4, 0.32], line: ['#e8e8f0', 1], red: ['#e8402f', 3, 0.3] }, (g, M) => {
    stick(g, 4, 29, 26, 4, 1.4, () => '@'); tone(g, '@', M.bam, 2);
    for (const t of [0.22, 0.45, 0.68]) { const x = Math.round(4 + 22 * t), y = Math.round(29 - 25 * t); set(g, x, y, M.bam[0]); set(g, x + 1, y, M.bam[0]); set(g, x - 1, y + 1, M.bam[3]); }
    line(g, 27, 4, 28, 3, M.bam[2]); for (let y = 4; y <= 21; y++) set(g, 28, y, M.line[0]);
    ell(g, 28, 24.5, 2.6, 3, '^'); tone(g, '^', M.red, 1); for (let x = 26; x <= 30; x++) { if (get(g, x, 25) !== '.') set(g, x, 25, M.wht[0]); if (get(g, x, 26) !== '.') set(g, x, 26, M.wht[0]); }
  });
  // 金魚鉤：上面一個小環，長長的鉤柄，底下彎成 J，鉤尖有倒刺
  S.itemHook = sprite(32, 32, { gold: ['#e8b028', 5, 0.46] }, (g, M) => {
    ring(g, 19.5, 4, 1.4, 3.2, '@'); spans(g, 7, 21, () => [18, 21], '@');
    for (let k = 0; k <= 24; k++) { const a = Math.PI * k / 24, x = 13 + Math.cos(a) * 6.8, y = 21 + Math.sin(a) * 6.4; ell(g, x, y, 1.9, 1.9, '@'); }
    tri(g, [4.5, 20], [8.5, 22], [5, 14.5], '@'); tone(g, '@', M.gold, 2, { shine: (x, y) => x === 18 && y > 8 && y < 18 });
    for (let y = 8; y <= 19; y++) set(g, 18, y, M.gold[4]);
  });
  // 火葫蘆：深黑漆的葫蘆（跟裝紅色泉水的紅葫蘆分得開），瓶身畫著往上竄的橘紅火焰紋，金色腰帶、木塞，塞口冒出一大團火
  S.itemFire = sprite(32, 32, Object.assign({ lac: ['#3a2a34', 4, 0.36], fl: ['#ff8a1c', 3, 0.4], flr: ['#e8402a', 2, 0.3], core: ['#fff0a0', 1] }, ICON), (g, M) => {
    ell(g, 16, 23, 10.2, 8.2, '@'); ell(g, 16, 14, 6, 5.2, '@'); tone(g, '@', M.lac, 3, { shine: (x, y) => Math.hypot(x - 10.5, y - 19.5) < 2.2 || Math.hypot(x - 13, y - 11.5) < 1.4 });
    // 瓶身下半的火焰紋：幾道從底部往上竄的火舌（外圈紅、內圈橘）
    const inT = (A, B, C, x, y) => { const p = [x + 0.5, y + 0.5], s = (P, Q, R) => (P[0] - R[0]) * (Q[1] - R[1]) - (Q[0] - R[0]) * (P[1] - R[1]), d1 = s(p, A, B), d2 = s(p, B, C), d3 = s(p, C, A); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
    for (let y = 18; y < 32; y++) for (let x = 0; x < 32; x++) { if (get(g, x, y) === '.') continue;
      for (const [bx, top, lean] of [[10, 20, -1.2], [16, 17.5, 0.8], [22, 20, 1.4]]) { // 三道火舌：外圈紅、中間橘、底部黃
        if (!inT([bx - 4, 31], [bx + 4, 31], [bx + lean, top], x, y)) continue;
        set(g, x, y, inT([bx - 2, 31], [bx + 2, 31], [bx + lean * 0.6, top + 4], x, y) ? (y > 27 ? M.core[0] : M.fl[1]) : M.flr[1]); } }
    for (let x = 6; x <= 26; x++) { onto(g, x, 17, M.gold[x < 15 ? 3 : 2]); onto(g, x, 18, M.gold[x < 15 ? 2 : 1]); }
    spans(g, 7, 9, () => [14, 18], '%'); tone(g, '%', M.wood, 1);
    tri(g, [10.5, 7], [21.5, 7], [16, -1], '^'); tri(g, [9.5, 7], [15, 7], [10.5, 1], '^'); tri(g, [17, 7], [22.5, 7], [22, 1.5], '^'); tone(g, '^', M.fl, 1);
    tri(g, [13.5, 7], [18.5, 7], [16, 1.5], M.core[0]);
  });
  // 飛雲履：一隻鞋尖翹起來的紅布鞋，踩在一朵白雲上
  S.itemCloud = sprite(32, 32, Object.assign({ cloud: ['#dce8fa', 3, 0.26] }, ICON), (g, M) => {
    ell(g, 8, 23.5, 6, 4.6, '%'); ell(g, 23.5, 22.8, 6.4, 4.6, '%'); ell(g, 16, 25.5, 13, 5, '%'); tone(g, '%', M.cloud, 1, { shine: (x, y) => y < 22 });
    ell(g, 14, 16, 8.6, 5.2, '@', (x, y) => y <= 19); path(g, [[19, 17], [23, 15.5], [26, 12.5], [26.5, 9.5]], 2.8, 1.1, '@'); tone(g, '@', M.red, 2, { shine: (x, y) => y < 14 && x < 14 });
    ell(g, 13, 12.6, 4.4, 1.4, M.red[0]);                                        // 鞋口
    for (let x = 6; x <= 25; x++) { onto(g, x, 18, M.gold[3]); onto(g, x, 19, M.gold[1]); } set(g, 26, 9, M.gold[3]);
  });
  // 寒冰珠：冰藍色寶珠，中間一朵白色雪花
  S.itemIce = sprite(32, 32, { ice: ['#4aa8e8', 5, 0.5], pale: ['#d8f4ff', 1] }, (g, M) => {
    ell(g, 16, 16, 12.6, 12.6, '@'); tone(g, '@', M.ice, 2, { shine: (x, y) => Math.hypot(x - 10, y - 9) < 3.2 });
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + Math.PI / 2, cx = Math.cos(a), cy = Math.sin(a);
      for (let r = 0; r <= 7; r++) set(g, 16 + cx * r - 0.5, 16 + cy * r - 0.5, r < 6 ? M.wht[0] : M.pale[0]);
      for (const s of [-1, 1]) { const b = a + s * 0.7; for (let r = 0; r <= 2; r++) set(g, 16 + cx * 4.5 + Math.cos(b) * r - 0.5, 16 + cy * 4.5 + Math.sin(b) * r - 0.5, M.pale[0]); }
    }
    glint(g, 9, 8, M, M.pale[0]);
  });
  // 照妖鏡：銅鏡框、木柄，鏡面淡藍，斜斜兩道反光
  S.itemMirror = sprite(32, 32, Object.assign({ bronze: ['#b8862e', 5, 0.44], glass: ['#bfe6ff', 4, 0.36] }, ICON), (g, M) => {
    spans(g, 23, 30, () => [14, 18], '&'); tone(g, '&', M.wood, 2); for (let y = 25; y <= 29; y += 2) for (let x = 14; x <= 18; x++) set(g, x, y, M.wood[0]);
    ell(g, 16, 13.5, 12.8, 12.8, '@'); tone(g, '@', M.bronze, 2, { shine: (x, y) => Math.hypot(x - 9, y - 6) < 3 });
    ell(g, 16, 13.5, 8.8, 8.8, '%'); tone(g, '%', M.glass, 2);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; set(g, 16 + Math.cos(a) * 10.8 - 0.5, 13.5 + Math.sin(a) * 10.8 - 0.5, M.bronze[4]); }
    for (let k = 0; k < 6; k++) { onto(g, 10 + k, 13 - k, M.wht[0]); onto(g, 11 + k, 13 - k, M.wht[0]); } for (let k = 0; k < 3; k++) onto(g, 14 + k, 15 - k, M.wht[0]);
  });
  // 長明燈：提把、上下金蓋，中間是發光的燈籠身，兩側金色骨架
  S.itemLamp = sprite(32, 32, Object.assign({ glow: ['#ffd860', 4, 0.42], core: ['#fffbe0', 1] }, ICON), (g, M) => {
    line(g, 10, 6, 16, 0, M.wood[2]); line(g, 22, 6, 16, 0, M.wood[1]);
    ell(g, 16.5, 17.5, 8.6, 9.2, '^'); tone(g, '^', M.glow, 2); spans(g, 13, 22, y => [13, 19], M.core[0]); spans(g, 15, 20, () => [12, 20], M.core[0]);
    spans(g, 6, 9, y => [y === 6 ? 9 : 8, y === 6 ? 24 : 25], '@'); spans(g, 26, 28, y => [8, 25], '@'); tone(g, '@', M.gold, 2);
    for (const x of [8, 25]) for (let y = 10; y <= 25; y++) set(g, x, y, M.gold[1]);
    set(g, 16, 29, M.red[2]); set(g, 17, 29, M.red[1]); set(g, 16, 30, M.red[1]);
  });
  // 隱身衣：往下散開的青綠色斗篷，兜帽裡黑黑的，領口一顆金扣
  S.itemCloak = sprite(32, 32, { cl: ['#5ac8c0', 5, 0.44], dark: ['#10202a', 2, 0.2], gold: ['#e8b028', 3, 0.4] }, (g, M) => {
    spans(g, 12, 29, y => { const hw = Math.min(14.4, 6 + (y - 12) * 0.55); return [16 - hw, 15 + hw]; }, '@');
    ell(g, 16, 10, 8, 7.6, '@');
    tone(g, '@', M.cl, 2, { pat: (x, y) => y > 16 && (x + 1) % 6 === 0, patK: -1 });
    ell(g, 16, 12, 4.4, 4, '%'); tone(g, '%', M.dark, 1);
    for (let x = 11; x <= 20; x++) set(g, x, 18, M.gold[1]); ell(g, 16, 18, 1.8, 1.8, M.gold[2]); set(g, 15, 17, M.gold[2]);
    for (let x = 3; x <= 28; x += 3) onto(g, x, 29, M.cl[1]);
  });
  // 芭蕉扇：一片倒水滴形的大葉子，葉緣有缺口，葉脈從扇柄往外散開，紅色扇柄
  S.itemFan = sprite(32, 32, Object.assign({ leaf: ['#6aaa3a', 5, 0.44] }, ICON), (g, M) => {
    const bx = 14, by = 22;
    for (let y = 0; y < 24; y++) for (let x = 0; x < 28; x++) {
      const u = (x + 0.5 - 14) / 13, v = (y + 0.5 - 10) / 10, w = y <= 10 ? Math.sqrt(Math.max(0, 1 - v * v)) : Math.max(0, 1 - (y + 0.5 - 10) / 13);
      if (Math.abs(u) > w) continue; const ang = Math.atan2(y - by, x - bx - 1); if (y < 7 && Math.abs(Math.sin(ang * 7)) < 0.14) continue;
      set(g, x + 1, y + 1, '@');
    }
    tone(g, '@', M.leaf, 2, { shine: (x, y) => Math.hypot(x - 9, y - 6) < 3 });
    for (const t of [-1.2, -0.6, 0, 0.6, 1.2]) { const a = -Math.PI / 2 + t * 0.62; for (let r = 2; r < 19; r++) onto(g, 15 + Math.cos(a) * r, by - 1 + Math.sin(a) * r, M.leaf[1]); }
    stick(g, 15, 23, 21, 30, 1.2, () => '%'); tone(g, '%', M.red, 1); ell(g, 15, 22.5, 1.8, 1.6, M.gold[2]); set(g, 14, 22, M.gold[4]);
  });
  // 定風珠：青綠色寶珠，裡面一道白色漩渦
  S.itemPearl = sprite(32, 32, { pearl: ['#8ad8c8', 5, 0.44], pale: ['#d8fff4', 1] }, (g, M) => {
    ell(g, 16, 16, 13, 13, '@'); tone(g, '@', M.pearl, 2, { shine: (x, y) => Math.hypot(x - 10, y - 9) < 3.4 });
    for (let t = 0; t < 46; t++) { const a = t * 0.2, r = 1.5 + t * 0.2; set(g, 16 + Math.cos(a) * r - 0.5, 16 + Math.sin(a) * r * 0.8 - 0.5, t > 34 ? M.pale[0] : M.wht[0]); }
    glint(g, 9, 8, M, M.pale[0]);
  });
  // 雷令旗：木旗桿、金色桿頭，黃色三角旗、紅邊，旗上一道紅色閃電
  S.itemFlag = sprite(32, 32, Object.assign({ yel: ['#f0c830', 4, 0.32] }, ICON), (g, M) => {
    spans(g, 3, 30, () => [4, 6], '&'); tone(g, '&', M.wood, 2); ell(g, 5.5, 2.5, 2.6, 2.4, '%'); tone(g, '%', M.gold, 1);
    for (let y = 4; y <= 24; y++) { const ww = Math.round(22 * (1 - Math.abs(y - 14) / 11.2)); for (let x = 7; x < 7 + ww; x++) set(g, x, y + Math.round(Math.sin(x * 0.35) * 0.8), '@'); }
    tone(g, '@', M.yel, 2);
    for (let y = 0; y < 32; y++) for (let x = 7; x < 32; x++) if (get(g, x, y) === M.yel[0] || get(g, x, y) === M.yel[1] || get(g, x, y) === M.yel[2] || get(g, x, y) === M.yel[3]) { if (get(g, x + 1, y) === '.' || get(g, x, y - 1) === '.' || get(g, x, y + 1) === '.') g[y][x] = M.red[2]; }
    line(g, 14, 9, 11, 14, M.red[1], 2); line(g, 11, 14, 17, 14, M.red[1], 2); line(g, 17, 14, 14, 19, M.red[1], 2);
  });
  // 風火輪：金色輪子、四根輪輻、紅色輪軸，外圈一圈火焰
  S.itemWheel = sprite(32, 32, Object.assign({ fl: ['#ff7020', 4, 0.42], core: ['#ffe070', 1] }, ICON), (g, M) => {
    for (let i = 0; i < 10; i++) { const a = i * 0.628, x = 16 + Math.cos(a) * 11.2 + Math.cos(a + 1.4) * 1.4, y = 16 + Math.sin(a) * 11.2 + Math.sin(a + 1.4) * 1.4; ell(g, x, y, 3.1, 3.1, '^'); }
    tone(g, '^', M.fl, 2);
    for (let i = 0; i < 10; i++) { const a = i * 0.628 - 0.15; set(g, 16 + Math.cos(a) * 12.4 - 0.5, 16 + Math.sin(a) * 12.4 - 0.5, M.core[0]); }
    ring(g, 16, 16, 6.8, 10.6, '@'); tone(g, '@', M.gold, 2);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; line(g, 16 + Math.cos(a) * 2, 16 + Math.sin(a) * 2, 16 + Math.cos(a) * 7, 16 + Math.sin(a) * 7, M.gold[2], 2); }
    ell(g, 16, 16, 2.8, 2.8, '%'); tone(g, '%', M.red, 1); set(g, 15, 15, M.wht[0]);
  });
  // 淨瓶：白瓷瓶、肩上一圈藍紋，瓶口插著一枝綠柳
  S.itemVase = sprite(32, 32, { por: ['#e8eef4', 4, 0.28], blue: ['#4aa0b8', 2, 0.3], wil: ['#6ab040', 3, 0.36] }, (g, M) => {
    path(g, [[18, 8], [21, 4], [24, 1]], 0.6, 0.6, M.wil[1]); path(g, [[19, 6], [24, 5], [29, 6]], 0.6, 0.6, M.wil[0]);
    for (const [x, y] of [[22, 1], [25, 2], [24, 7], [27, 4], [28, 8], [20, 3]]) { ell(g, x, y, 1.4, 1, '&'); } tone(g, '&', M.wil, 1);
    ell(g, 16, 22, 9.2, 8.4, '@'); spans(g, 8, 15, () => [14, 18], '@'); ell(g, 16.5, 8, 4.8, 2, '@');
    tone(g, '@', M.por, 2, { shine: (x, y) => x < 11 && y > 17 && y < 24 });
    for (let x = 6; x <= 26; x++) { onto(g, x, 21, M.blue[1]); onto(g, x, 22, M.blue[0]); if (x % 4 === 0) onto(g, x, 24, M.blue[1]); }
    set(g, 12, 18, M.wht[0]); set(g, 12, 19, M.wht[0]); set(g, 12, 20, M.wht[0]);
  });
  // 毒瘴珠：紫色寶珠，中間透出黃綠色的光
  S.itemPearlG = sprite(32, 32, { pur: ['#8a4ab0', 5, 0.44], lime: ['#c8e860', 3, 0.3] }, (g, M) => {
    ell(g, 16, 16, 13, 13, '@'); tone(g, '@', M.pur, 2, { shine: (x, y) => Math.hypot(x - 10, y - 9) < 3 });
    ell(g, 17, 17, 6.6, 6.2, '%'); tone(g, '%', M.lime, 1, { shine: (x, y) => Math.hypot(x - 15, y - 15) < 2 });
    glint(g, 9, 8, M, M.pur[4]);
  });
  // 乾坤圈：粗粗的金環，環上一圈刻紋，左下綁著紅綢帶
  S.itemRing = sprite(32, 32, ICON, (g, M) => {
    path(g, [[9, 22], [6, 26], [3, 30]], 1.6, 0.8, '%'); path(g, [[10, 23], [9, 27], [8, 30]], 1.4, 0.7, '%'); path(g, [[8, 21], [4, 23], [1, 26]], 1.2, 0.6, '%'); tone(g, '%', M.red, 2);
    ring(g, 16, 14, 8.6, 13.4, '@'); tone(g, '@', M.gold, 2, { shine: (x, y) => Math.hypot(x - 8, y - 6) < 3 });
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; set(g, 16 + Math.cos(a) * 11 - 0.5, 14 + Math.sin(a) * 11 - 0.5, M.gold[k % 2 ? 1 : 0]); }
    glint(g, 7, 7, M, M.gold[4]);
  });
  // 筋斗雲：一朵捲成漩渦的白雲，金色雲邊，後面拖著兩道金線
  S.itemJindou = sprite(32, 32, Object.assign({ cloud: ['#f0f0ff', 4, 0.24] }, ICON), (g, M) => {
    line(g, 1, 24, 7, 26, M.gold[2]); line(g, 0, 28, 6, 28, M.gold[1]);
    for (const [x, y, r] of [[10, 18, 7.2], [18, 16, 8.4], [25, 20, 5.6], [16, 22, 6.8]]) ell(g, x, y, r, r * 0.85, '@');
    tone(g, '@', M.cloud, 2, { shine: (x, y) => y < 13 });
    for (let t = 0; t < 30; t++) set(g, 18 + Math.cos(t * 0.3) * t * 0.21 - 0.5, 17 + Math.sin(t * 0.3) * t * 0.19 - 0.5, M.gold[2]);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (get(g, x, y) !== '.' && get(g, x, y + 1) === '.' && y > 18) g[y][x] = M.gold[2]; // 雲底的金邊
  });
  // ═════ 狀態列的兩盞燈籠：打倒魔王得到的力量 ═════
  // 金燈籠（圓圈）＝揮擊的傷害加倍；綠燈籠（往前的箭頭）＝揮擊射出月牙／光點。第三階段圖案會變：雙圈、四方箭頭（集氣放開往四方射）。亮著才有用，暗的表示血量不夠
  const rgb3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const LMARK = { // 圖案（中心 0,0、半徑約 1）
    ring: (u, v) => { const r = Math.hypot(u, v); return r > 0.62 && r < 1; }, ring2: (u, v) => { const r = Math.hypot(u, v); return r < 0.36 || (r > 0.72 && r < 1.08); },
    arrow: (u, v) => v < 0 ? v > -1.05 && Math.abs(u) < (v + 1.05) * 0.85 : v < 0.95 && Math.abs(u) < 0.32,
    arrow4: (u, v) => { const f = (a, b) => b < -0.55 ? b > -1.15 && Math.abs(a) < (b + 1.15) * 0.85 : b <= 0 && Math.abs(a) < 0.17; return f(u, v) || f(u, -v) || f(v, u) || f(v, -u); }
  };
  function hudLamp(body, mark, lit, ink) {
    const w = 44, h = 57, c = G.mk(w, h), x2 = c.getContext('2d'), A = [], gold = lit ? [232, 178, 58] : [120, 108, 96], b0 = rgb3(lit ? body : '#57505a'), cx = (w - 1) / 2, cap = 6, top = 9, bot = 44, cy = (top + bot) / 2, rx = w / 2 - 1.2, ry = (bot - top) / 2 + 1, R = w * 0.29;
    const at = (x, y) => {
      const dx = Math.abs(x - cx); if (y > 0 && y < top - cap && dx < 1.2) return gold; // 掛繩
      if (y >= top - cap && y < top && dx < w * 0.27) return y === top - cap ? mix3(gold, [255, 240, 180], 0.45) : mix3(gold, [90, 50, 10], y === top - 1 ? 0.4 : 0);
      if (y >= bot && y < bot + cap && dx < w * 0.27) return mix3(gold, [90, 50, 10], y === bot ? 0 : 0.4);
      if (y >= bot + cap && y < h - 1 && dx < (y % 2 ? 1.3 : 2.2)) return mix3(b0, [0, 0, 0], 0.15); // 流蘇
      const u = (x - cx) / rx, v = (y - cy) / ry, mu = (x - cx) / R, mv = (y - cy) / R; if (u * u + v * v >= 1 || y < top || y >= bot) return null;
      if (LMARK[mark](mu, mv)) return rgb3(lit ? ink : '#a59ca0');
      let b = 0.62 - u * 0.34 - v * 0.3; const s = u / Math.sqrt(Math.max(0.02, 1 - v * v)); if ([-0.62, 0, 0.62].some(k => Math.abs(s - k) < 0.8 / rx)) b -= 0.2; b = Math.round(b * 6) / 6; // 竹骨、分段的明暗
      const q = b < 0.5 ? mix3(mix3(b0, [30, 8, 30], 0.62), b0, b * 2) : mix3(b0, [255, 246, 200], (b - 0.5) * 1.1); return lit ? mix3(q, [255, 244, 180], Math.exp(-(mu * mu + mv * mv) * 1.1) * 0.5) : q; // 亮著：中間透出光
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = at(x, y); A.push(v); if (v) { x2.fillStyle = `rgb(${v.map(q => Math.round(q)).join()})`; x2.fillRect(x, y, 1, 1); } }
    x2.fillStyle = '#1a0c14'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!A[y * w + x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && A[(y + b) * w + x + a])) x2.fillRect(x, y, 1, 1);
    c.hd = 2; return c;
  }
  const lamps = (body, ink, a, b) => [hudLamp(body, a, false, ink), hudLamp(body, a, true, ink), hudLamp(body, b, false, ink), hudLamp(body, b, true, ink)]; // 暗、亮；第三階段的暗、亮
  S.lampA = lamps('#eda21a', '#6e1608', 'ring', 'ring2'); S.lampB = lamps('#25914a', '#f4ffc0', 'arrow', 'arrow4');
})();

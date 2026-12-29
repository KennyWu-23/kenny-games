'use strict';
// 各地小鎮的景物和擺設：烏篷船、小舢舨、曬網架、曬魚架、魚簍、船台、灶台……（2 倍密度，畫法跟 paint.js 的樹和房子同一套）
// G.townDecor：代號 → [做圖的函式, 貼地?, 圖左上角相對格子的位移(美術單位), 影子, 會不會隨著水波上下晃]，地圖的 decor 直接寫代號（world.js 的 decorOf 會來這裡找）
// G.townRoof：地圖的 roof 寫哪一種，那個鎮的屋頂就是那個顏色
(function () {
  const { Px, ramp, pick, cl, lerp } = G.paint, h2 = G.hash2, vn = G.vnoise, TAU = Math.PI * 2;
  const WOOD = ramp(['#1a0e18', '#42242a', '#7a4430', '#b87446', '#eab878'], 8), OLDW = ramp(['#1c1620', '#40343a', '#6e5a50', '#a08a70', '#d8c49c'], 8), BAM = ramp(['#2a1c14', '#5e4422', '#98743a', '#ceaa5c', '#f4dc98'], 8), ROPE = ramp(['#4a3424', '#8a6a44', '#c8a872', '#f0dcb0'], 6), NET = ramp(['#1c3440', '#3a6470', '#70a0a0', '#b8d8cc'], 6),
    FISH = ramp(['#2a3448', '#5a7088', '#98b0bc', '#dce8e4', '#ffffff'], 7), DRY = ramp(['#4a2418', '#8c5030', '#c88850', '#f0c888'], 6), IRON = ramp(['#0e0e16', '#24242e', '#444450', '#74747e', '#b4b4b8'], 7), CLAY = ramp(['#3a1c14', '#6e3a24', '#a8603a', '#d89460', '#f8cc98'], 7), BRICK = ramp(['#2c1a1c', '#5a3430', '#8c5642', '#b87c5a', '#dca880'], 7), RED = ramp(['#30101e', '#76202a', '#c03a30', '#f07850'], 7),
    PORC = ramp(['#6878a0', '#a8b4d0', '#dce4f0', '#ffffff'], 6), SOUP = ramp(['#9c5a28', '#d89c4c', '#f8dc98'], 5), GREEN = ramp(['#143a34', '#2a5a36', '#5a8238', '#a2ac46'], 6), CLOTH = ramp(['#182448', '#2c4478', '#4c70ac', '#88aadc'], 6), FOAM = [214, 238, 246];
  G.townRoof = { sea: ramp(['#0c1830', '#1c3858', '#326284', '#5c94a8', '#a8d0cc'], 8) };

  // ───── 小工具 ─────
  const slab = (Q, x, y, w, h, R, v, f) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) Q.set(x + i, y + j, pick(R, v - i / w * 0.16 + (i === 0 || j === 0 ? 0.16 : i >= w - 1 || j >= h - 1 ? -0.22 : 0) + (f ? f(i, j) : 0))); };
  const grain = (x, y, s) => (vn(x / 14, y / 2.2, s) - 0.5) * 0.24;
  const bar = (Q, x0, y0, x1, y1, r, R, v) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5), a = Math.atan2(y1 - y0, x1 - x0), sx = -Math.sin(a), sy = Math.cos(a); for (let k = 0; k <= n; k++) { const x = lerp(x0, x1, k / n), y = lerp(y0, y1, k / n); for (let d = -r; d <= r; d += 0.5) { const s = sx + sy < 0 ? -d : d; Q.set(x + sx * d, y + sy * d, pick(R, v - s / (r + 0.5) * 0.3)); } } };
  const ball = (Q, cx, cy, rx, ry, R, v, f) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const u = x / rx, w = y / ry; if (u * u + w * w > 1) continue; Q.set(cx + x, cy + y, pick(R, v - u * 0.26 - w * 0.34 + (f ? f(x, y) : 0))); } };
  const curve = (Q, x0, y0, x1, y1, sag, c) => { const n = Math.abs(x1 - x0) * 2 + Math.abs(y1 - y0) * 2 + 2; for (let k = 0; k <= n; k++) { const t = k / n; Q.set(lerp(x0, x1, t), lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag, c); } };
  function fish(Q, x, y, L, R, s) { // 頭朝下掛著的魚
    for (let k = 0; k < L; k++) { const t = k / L, w = t < 0.2 ? 3.4 - t * 12 : Math.sin((t - 0.2) / 0.8 * 2.5 + 0.5) * 3.4; for (let d = -Math.ceil(w); d <= w; d++) if (Math.abs(d) <= w) Q.set(x + d, y + k, pick(R, 0.56 - d / 7 + (h2(d + 9, k, s) - 0.5) * 0.16)); } Q.set(x - 1, y + L - 4, R[0]);
  }
  const ripple = (Q, x0, x1, y, s) => { for (let x = x0; x < x1; x++) if (h2(x >> 3, y, s) < 0.62) Q.set(x, y + Math.round(Math.sin(x * 0.11 + s) * 0.8), FOAM, 190); };

  // ───── 船 ─────
  // 船身：側面，兩頭翹起；W 長、y0 船舷、dp 深、up 翹多高
  function hull(Q, x0, W, y0, dp, up, R, seed) {
    for (let x = 0; x <= W; x++) { const u = x / W * 2 - 1, rim = y0 - Math.pow(Math.abs(u), 3.2) * up, bot = y0 + dp * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 5)), 0.6);
      for (let y = Math.floor(rim - 5); y < rim; y++) Q.set(x0 + x, y, pick(R, 0.26 + (y - rim + 5) * 0.02)); // 遠的那一側船舷、船裡的暗處
      for (let y = Math.floor(rim); y <= bot; y++) { const k = y - rim, pl = k % 8; Q.set(x0 + x, y, pick(R, k < 3 ? 0.9 - k * 0.1 : 0.62 - k / dp * 0.3 - u * 0.12 - (pl < 1 ? 0.24 : pl < 2 ? -0.08 : 0) + grain(x, y, seed))); } }
  }
  function awningBoat() { // 烏篷船：竹篾編的黑篷，船頭掛一盞燈籠
    const Q = new Px(236, 100), Y = 68; hull(Q, 6, 224, Y, 24, 17, WOOD, 31);
    const X0 = 62, X1 = 170; for (let x = X0; x < X1; x++) { const u = (x - X0) / (X1 - X0) * 2 - 1, seg = Math.abs(((x - X0) % 36) - 18) / 18; for (let y = 26; y < Y + 1; y++) { const t = (y - 26) / (Y - 26), top = 26 + (1 - Math.sin(Math.min(1, seg < 2 ? 1 : 0) * 1.57)) * 4; if (y < top) continue;
      const wv = ((x + y) >> 2) + ((x - y) >> 2) & 1, sh = 0.62 - Math.abs(t - 0.24) * 0.62 - (((x - X0) % 36) < 2 ? 0.26 : ((x - X0) % 36) < 5 ? -0.16 : 0) - u * 0.06; Q.set(x, y, pick(y < 29 ? BAM : IRON, y < 29 ? 0.4 + (29 - y) * 0.1 : sh * 0.8 + (wv ? 0.06 : -0.04))); } }
    for (const s of [0, 1]) { const cx = s ? X1 - 1 : X0, w = 15; for (let y = 27; y < Y; y++) for (let x = 0; x < w; x++) { const t = (y - 27) / (Y - 27), a = x / w; if (a > Math.sqrt(1 - Math.pow(1 - t, 3))) continue; Q.set(cx + (s ? x : -x), y, pick(IRON, a > 0.78 || t < 0.08 ? 0.62 : 0.02)); } }
    slab(Q, X0 - 8, Y - 3, X1 - X0 + 16, 4, WOOD, 0.8); bar(Q, 24, 58, 24, 22, 1.5, WOOD, 0.6); bar(Q, 24, 23, 34, 21, 1, WOOD, 0.6); ball(Q, 34, 31, 6, 7, RED, 0.7, (x) => x % 3 === 0 ? -0.12 : 0); slab(Q, 31, 23, 7, 2, BAM, 0.8); slab(Q, 31, 38, 7, 2, BAM, 0.7); for (let k = 0; k < 6; k++) Q.set(34, 40 + k, RED[4]);
    bar(Q, 196, 60, 230, 88, 1.6, BAM, 0.6); bar(Q, 184, 50, 197, 61, 1.4, BAM, 0.66); Q.edge(); ripple(Q, 18, 222, 91, 3); ripple(Q, 40, 200, 94, 5); return Q.cv();
  }
  function skiff() { // 小舢舨：船裡放一個魚簍和一支槳
    const Q = new Px(140, 60), Y = 32; hull(Q, 4, 132, Y, 17, 13, OLDW, 37); basket(Q, 52, Y + 3, 11, 15); bar(Q, 70, Y - 3, 118, Y - 14, 1.3, BAM, 0.62); for (let k = 0; k < 14; k++) bar(Q, 116 + k, Y - 16 - k * 0.2, 116 + k, Y - 11 - k * 0.2, 0.5, BAM, 0.6); slab(Q, 26, Y - 3, 12, 4, OLDW, 0.8); slab(Q, 92, Y - 3, 10, 4, OLDW, 0.76);
    Q.edge(); ripple(Q, 10, 130, 49, 7); ripple(Q, 26, 118, 52, 9); return Q.cv();
  }
  function basket(Q, cx, B, r, h) { for (let j = 0; j < h; j++) { const t = j / h, w = r * (0.82 + Math.sin(t * 2.6 + 0.3) * 0.22); for (let i = -Math.ceil(w); i <= w; i++) if (Math.abs(i) <= w) Q.set(cx + i, B - j, pick(BAM, 0.58 - i / w * 0.26 + (((i + 40) >> 1) + (j >> 1) & 1 ? 0.08 : -0.12) + (j > h - 3 ? 0.2 : 0))); } }

  // ───── 岸上 ─────
  function netRack() { // 曬網架：三根竹竿撐著一張大漁網，網緣掛著浮標
    const Q = new Px(150, 104), B = 98, P = [10, 75, 140]; for (const x of P) { bar(Q, x - 5, B, x, 12, 1.6, BAM, 0.56); bar(Q, x + 5, B, x, 12, 1.6, BAM, 0.46); } bar(Q, 3, 15, 147, 15, 1.8, BAM, 0.72);
    for (let x = 14; x < 137; x++) { const f = x < 75 ? (x - 14) / 61 : (x - 75) / 62, bot = 62 + Math.sin(f * Math.PI) * 20 + vn(x / 9, 1, 4) * 6; for (let y = 17; y < bot; y++) { const s = Math.sin(f * Math.PI) * (y - 17) * 0.2, a = x + y - s, b = x - y + s + 400, fold = Math.sin(x * 0.34 + y * 0.02) * 0.2; if ((a % 7 | 0) === 0 || (b % 7 | 0) === 0) Q.set(x, y, pick(NET, 0.62 + fold)); else if ((x + y) % 2 === 0 && fold < -0.08) Q.set(x, y, NET[1], 120); } if (x % 12 < 5) for (let k = 0; k < 4; k++) Q.set(x, bot + k - 1, pick(BAM, 0.8 - k * 0.14)); }
    for (const x of P) for (let k = -2; k < 3; k++) { Q.set(x + k, 13, ROPE[3]); Q.set(x + k, 17, ROPE[2]); } const c = Q.cv(); return c;
  }
  function fishRack() { // 曬魚架：兩層橫竿，掛著一排魚乾
    const Q = new Px(100, 92), B = 86; for (const x of [8, 91]) bar(Q, x, B, x, 8, 2, BAM, 0.56); for (const [y, n, s] of [[12, 9, 1], [45, 9, 2]]) { bar(Q, 3, y, 96, y, 1.6, BAM, 0.72); for (let i = 0; i < n; i++) { const x = 15 + i * 9, L = 20 + (h2(i, s, 3) * 7 | 0); curve(Q, x, y, x, y + 4, 0, ROPE[2]); fish(Q, x, y + 3, L, (i + s) % 3 ? DRY : FISH, i + s * 9); } } return Q.edge().cv();
  }
  function creels() { // 魚簍和木桶：桶裡是剛捕上來的魚
    const Q = new Px(76, 62), B = 57; slab(Q, 38, B - 25, 30, 26, WOOD, 0.6, (i) => i % 7 === 0 ? -0.22 : 0); for (const y of [B - 21, B - 6]) slab(Q, 37, y, 32, 3, IRON, 0.66); ball(Q, 53, B - 26, 15, 5, WOOD, 0.3); for (const [x, y, s] of [[44, 27, 1], [51, 25, -1], [58, 27, 1], [62, 29, -1]]) { ball(Q, x, y + 2, 6, 3, FISH, 0.66); Q.set(x + s * 4, y + 1, FISH[0]); for (let k = 0; k < 4; k++) { Q.set(x - s * (6 + k), y + 2 - k * 0.7, FISH[3]); Q.set(x - s * (6 + k), y + 2 + k * 0.7, FISH[2]); } }
    basket(Q, 18, B, 13, 27); ball(Q, 18, B - 27, 10, 3, BAM, 0.16); curve(Q, 7, B - 24, 29, B - 24, -15, ROPE[2]); curve(Q, 7, B - 23, 29, B - 23, -15, ROPE[1]); return Q.edge().cv();
  }
  function slipway() { // 船台：架在木墩上、還沒造好的船，船身一半露出肋骨
    const Q = new Px(216, 108), Y = 48; for (const x of [44, 108, 168]) { bar(Q, x - 13, 102, x + 4, 72, 2.4, OLDW, 0.5); bar(Q, x + 13, 102, x - 4, 72, 2.4, OLDW, 0.42); slab(Q, x - 15, 82, 31, 5, OLDW, 0.6); }
    const X0 = 8, W = 200, up = 18, dp = 28; for (let x = 0; x <= W; x++) { const u = x / W * 2 - 1, rim = Y - Math.pow(Math.abs(u), 3.2) * up, bot = Y + dp * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 5)), 0.6), open = x > 100 && x < 190; for (let y = Math.floor(rim - 5); y <= bot; y++) { const k = y - rim, rib = open && x % 11 < 3, plank = k > dp * 0.8 || k < 4; if (open && !rib && !plank) { Q.set(X0 + x, y, pick(BAM, 0.3 - (k % 8 < 1 ? 0.14 : 0) + k * 0.004)); continue; } Q.set(X0 + x, y, k < 0 ? pick(WOOD, 0.3) : pick(BAM, (k < 3 ? 0.92 : 0.74) - k / dp * 0.28 - u * 0.1 - (k % 8 < 1 ? 0.24 : 0) + grain(x, y, 41) - (rib && !plank ? (x % 11) * 0.1 : 0))); } }
    slab(Q, 26, 97, 60, 5, BAM, 0.74, (i, j) => grain(i, j, 3)); slab(Q, 32, 92, 62, 5, BAM, 0.66, (i, j) => grain(i, j, 5)); return Q.edge().cv();
  }
  function bollard() { const Q = new Px(40, 44); slab(Q, 13, 10, 13, 30, OLDW, 0.6, (i, j) => grain(j, i, 7)); ball(Q, 19, 10, 7, 3, OLDW, 0.84); for (const y of [18, 21, 24]) for (let i = -8; i < 9; i++) for (let k = 0; k < 2; k++) Q.set(19 + i, y + k + (i * i) / 40, pick(ROPE, 0.76 - i / 24 - k * 0.2)); curve(Q, 27, 24, 37, 39, 5, ROPE[3]); return Q.edge().cv(); }

  // ───── 室內 ─────
  // 漁村的木板牆 432×58（美術單位）：kind 0 魚湯鋪（菜牌、碗架、鍋鏟）、1 船作坊（一整排工具、船圖）、2 漁家（漁網、斗笠、蓑衣）
  function plankWall(kind) {
    const W = 864, H = 116, Q = new Px(W, H); for (let y = 8; y < 108; y++) for (let x = 0; x < W; x++) { const pl = Math.floor(x / 30), a = x % 30; Q.set(x, y, pick(OLDW, 0.62 - (y - 8) / 100 * 0.2 + (h2(pl, kind, 3) - 0.5) * 0.14 - (a < 1 ? 0.34 : a < 2 ? -0.12 : 0) + (vn(x / 3, y / 24, pl) - 0.5) * 0.24)); }
    for (let x = 0; x < W; x += 144) slab(Q, Math.min(x, W - 11), 8, 11, 100, WOOD, 0.6); slab(Q, 0, 0, W, 10, WOOD, 0.7); slab(Q, 0, 100, W, 8, WOOD, 0.5);
    const win = (x, y) => { slab(Q, x - 4, y - 4, 72, 52, WOOD, 0.66); for (let j = 0; j < 44; j++) for (let i = 0; i < 64; i++) { const sea = j > 26; Q.set(x + i, y + j, i % 21 === 20 || j % 22 === 21 ? WOOD[2] : sea ? pick(CLOTH, 0.6 + (h2(i >> 3, j, 6) < 0.14 ? 0.3 : 0)) : pick(PORC, 0.5 + j / 60)); } slab(Q, x - 7, y + 48, 78, 5, WOOD, 0.8); }; // 窗外看得到河
    const tag = (x, y, w, h) => { slab(Q, x, y, w, h, BAM, 0.86); Q.set(x + w / 2, y - 2, ROPE[1]); Q.set(x + w / 2, y - 1, ROPE[1]); };
    if (kind === 0) { win(176, 26); win(620, 26); for (let i = 0; i < 6; i++) tag(312 + i * 42, 24, 22, 58); slab(Q, 34, 50, 100, 5, WOOD, 0.8); slab(Q, 34, 80, 100, 5, WOOD, 0.8); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 44 + i * 16, y = 49 + r * 30; for (let k = 0; k < 3; k++) ball(Q, x, y - 3 - k * 4, 7, 3, PORC, 0.76 - k * 0.04); } for (let i = 0; i < 5; i++) { fish(Q, 734 + i * 20, 22, 34 + (i % 2) * 6, i % 2 ? DRY : FISH, i + 50); } bar(Q, 722, 21, 826, 21, 1.6, BAM, 0.7); }
    else if (kind === 1) { win(620, 26); slab(Q, 300, 22, 190, 66, BAM, 0.92); const lc = CLOTH[2]; for (let x = 0; x <= 150; x++) { const u = x / 75 - 1, y = 48 - Math.pow(Math.abs(u), 3.2) * 12; Q.set(320 + x, y, lc); Q.set(320 + x, 48 + 22 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 5)), 0.6), lc); if (x % 15 === 0) for (let k = y; k < 66; k++) Q.set(320 + x, k, lc, 150); } curve(Q, 395, 26, 395, 46, 0, lc); // 船圖
      bar(Q, 24, 26, 270, 26, 1.8, WOOD, 0.7); for (let i = 0; i < 7; i++) { const x = 42 + i * 34; if (i % 3 === 0) { slab(Q, x - 2, 28, 4, 40, BAM, 0.7); slab(Q, x - 11, 62, 22, 9, IRON, 0.7); } else if (i % 3 === 1) { for (let k = 0; k < 44; k++) { const w = 2 + k * 0.2; for (let d = 0; d < w; d++) Q.set(x + d - 2, 34 + k, pick(IRON, 0.8 - d / w * 0.3)); if (k % 3 === 0) Q.set(x + w - 1, 34 + k, IRON[1]); } slab(Q, x - 5, 28, 11, 9, WOOD, 0.76); } else { slab(Q, x - 2, 28, 5, 24, BAM, 0.7); slab(Q, x - 3, 52, 7, 20, IRON, 0.78); } } for (let i = 0; i < 6; i++) { ball(Q, 750 + (i % 3) * 26, 42 + (i / 3 | 0) * 32, 11, 11, ROPE, 0.62, (x, y) => { const r = Math.hypot(x, y); return r < 4 ? -0.5 : (r | 0) % 3 === 0 ? -0.24 : 0; }); } }
    else { win(176, 26); win(620, 26); for (let x = 290; x < 480; x++) { const f = (x - 290) / 190, b = 40 + Math.sin(f * Math.PI) * 48; for (let y = 16; y < b; y++) if (((x + y) % 8 | 0) === 0 || ((x - y + 400) % 8 | 0) === 0) Q.set(x, y, pick(NET, 0.7 + Math.sin(x * 0.2) * 0.16)); } ball(Q, 70, 44, 26, 20, BAM, 0.62, (x, y) => ((Math.hypot(x, y * 1.3) | 0) % 5 === 0 ? -0.18 : 0)); for (let i = 0; i < 260; i++) { const x = 740 + h2(i, 1, 8) * 62, y = 26 + h2(i, 2, 8) * 44, L = 10 + h2(i, 3, 8) * 12; for (let k = 0; k < L; k++) Q.set(x + (x - 771) * k * 0.01, y + k, pick(BAM, 0.72 - k / L * 0.34 + (h2(i, 4, 8) - 0.5) * 0.2)); } slab(Q, 742, 22, 58, 5, ROPE, 0.6); }
    const c = Q.cv(); c.hd = 2; if (kind === 0) { const g = c.getContext('2d'); g.font = '900 15px "DFKai-SB","Noto Serif TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a1810'; ['魚頭湯', '河蚌湯', '酸菜魚', '烤鯽魚', '魚丸麵', '白米飯'].forEach((s, i) => [...s].forEach((ch, k) => g.fillText(ch, 323 + i * 42, 36 + k * 17))); } return c;
  }
  function stove() { // 大灶：磚砌的，灶口有火，上面一大鍋滾著的魚湯
    const Q = new Px(144, 100), B = 95; slab(Q, 6, 44, 132, 52, BRICK, 0.6, (i, j) => { const r = j / 9 | 0, x = (i + (r & 1) * 9) % 18; return x < 1 || j % 9 < 1 ? -0.26 : (h2((i + (r & 1) * 9) / 18 | 0, r, 5) - 0.5) * 0.16; }); slab(Q, 2, 38, 140, 9, BRICK, 0.86);
    for (let y = 0; y < 30; y++) for (let x = -18; x <= 18; x++) { if (y > 12 ? false : Math.hypot(x / 18, (12 - y) / 12) > 1) continue; const f = Math.hypot(x / 15, (y - 27) / 17); Q.set(48 + x, 66 + y, f < 0.4 ? [255, 236, 150] : f < 0.7 ? [255, 160, 50] : f < 0.95 ? [206, 74, 30] : [36, 14, 20]); }
    ball(Q, 48, 32, 36, 11, IRON, 0.62); ball(Q, 48, 28, 36, 10, IRON, 0.86); ball(Q, 48, 28, 31, 8, SOUP, 0.6, (x, y) => (vn(x / 5, y / 3, 6) - 0.5) * 0.4); for (const [x, y] of [[34, 27], [50, 30], [60, 26]]) ball(Q, x, y, 6, 2, FISH, 0.8); for (const [x, y] of [[42, 24], [55, 32], [66, 29], [28, 30]]) for (let k = 0; k < 3; k++) Q.set(x + k, y, GREEN[4]); bar(Q, 74, 26, 92, 6, 1.4, BAM, 0.7);
    slab(Q, 98, 12, 34, 27, CLAY, 0.62, (i) => -Math.abs(i - 12) / 60); ball(Q, 115, 12, 17, 5, CLAY, 0.82); ball(Q, 115, 8, 5, 3, CLAY, 0.7); slab(Q, 92, 66, 38, 28, OLDW, 0.4, (i, j) => (i % 9 < 1 || j % 9 < 1 ? -0.2 : 0)); return Q.edge().cv();
  }
  function soupCounter() { // 魚湯鋪的長櫃台 6 格：疊好的碗、醬料罐、一盤蔥花
    const W = 288, Q = new Px(W, 68); slab(Q, 0, 26, W, 40, OLDW, 0.52, (i, j) => (i % 24 < 1 ? -0.26 : grain(j, i, 9) * 0.6)); slab(Q, 0, 18, W, 10, WOOD, 0.82, (i, j) => grain(i, j, 11) * 0.6);
    for (let k = 0; k < 4; k++) { ball(Q, 30, 15 - k * 4, 11, 4, PORC, 0.76); ball(Q, 56, 15 - k * 4, 11, 4, PORC, 0.72); } ball(Q, 30, 2, 9, 2, CLOTH, 0.5); for (const [x, R] of [[196, CLAY], [214, GREEN], [232, RED]]) { slab(Q, x - 7, 6, 14, 14, R, 0.6); ball(Q, x, 6, 7, 3, R, 0.86); } ball(Q, 262, 17, 14, 5, PORC, 0.78); for (let i = 0; i < 26; i++) Q.set(252 + h2(i, 1, 4) * 20, 13 + h2(i, 2, 4) * 5, GREEN[3 + (i & 1)]); return Q.edge().cv();
  }
  function workbench() { // 木工桌：刨到一半的木板、刨花、墨斗、鋸子
    const Q = new Px(144, 76), B = 71; for (const x of [10, 122]) slab(Q, x, 34, 11, B - 34, WOOD, 0.5); slab(Q, 14, 56, 116, 6, WOOD, 0.42); slab(Q, 2, 24, 140, 13, OLDW, 0.76, (i, j) => grain(i, j, 13)); slab(Q, 20, 16, 88, 9, BAM, 0.84, (i, j) => grain(i, j, 15)); slab(Q, 62, 7, 24, 10, WOOD, 0.66); slab(Q, 72, 3, 5, 6, IRON, 0.8); for (let i = 0; i < 9; i++) { const x = 90 + h2(i, 1, 6) * 44, y = 18 + h2(i, 2, 6) * 8; for (let a = 0; a < 5; a += 0.4) Q.set(x + Math.cos(a) * 3.4, y + Math.sin(a) * 2.6, pick(BAM, 0.95 - a * 0.06)); } ball(Q, 12, 20, 7, 5, IRON, 0.6); return Q.edge().cv();
  }
  function lumber() { // 靠牆堆著的木料：一根根橫放的長圓木，左邊看得到年輪
    const Q = new Px(96, 92), B = 87; for (let r = 0; r < 4; r++) for (let i = 0; i < 1; i++) { const y = B - 10 - r * 16, x0 = 11 + (r % 2) * 5 + (r === 3 ? 6 : 0), x1 = 84 - (r % 3) * 5; for (let x = x0; x < x1; x++) for (let d = -8; d <= 8; d++) Q.set(x, y + d, pick(WOOD, 0.62 - d / 8 * 0.36 + (vn(x / 16, (d + r * 20) / 2, 23) - 0.5) * 0.3)); ball(Q, x0, y, 5, 8, BAM, 0.7, (a, b) => { const q = Math.hypot(a * 1.6, b); return q > 6.8 ? -0.42 : (q | 0) % 3 === 0 ? -0.18 : 0; }); }
    for (const x of [30, 66]) bar(Q, x, 20, x, B, 1.4, ROPE, 0.6); return Q.edge().cv();
  }
  function bed() { // 木床：藍印花被
    const Q = new Px(144, 92), B = 86; slab(Q, 4, 20, 8, B - 20, WOOD, 0.6); slab(Q, 132, 30, 8, B - 30, WOOD, 0.52); slab(Q, 10, 60, 124, 20, WOOD, 0.5, (i, j) => grain(i, j, 17)); slab(Q, 12, 34, 120, 30, PORC, 0.8); slab(Q, 46, 34, 88, 36, CLOTH, 0.62, (i, j) => { const a = i % 18 - 9, b = j % 14 - 7, d = Math.hypot(a, b); return d < 3.4 && d > 1.4 ? 0.36 : (i > 82 ? -0.1 : 0); }); ball(Q, 29, 43, 14, 8, PORC, 0.86, (x, y) => (y > 4 ? -0.1 : 0)); return Q.edge().cv();
  }
  G.townKit = { slab, grain, bar, ball, curve, fish, ripple, basket, WOOD, OLDW, BAM, ROPE, NET, FISH, DRY, IRON, CLAY, BRICK, RED, PORC, SOUP, GREEN, CLOTH }; // towns2.js 也用
  const wall = k => [() => plankWall(k), true, 0, -10];
  G.townDecor = {
    awningBoat: [awningBoat, false, 0, -48, null, 1], skiff: [skiff, false, 0, -28, null, 1], netRack: [netRack, false, -2, -50, [36, 21, 34, 3]], fishRack: [fishRack, false, -1, -44, [24, 21, 22, 3]], creels: [creels, false, 5, -29, [22, 21, 17, 3]], slipway: [slipway, false, -6, -52, [48, 21, 46, 4]], bollard: [bollard, false, 2, -21, null],
    soupWall: wall(0), boatWall: wall(1), homeWall: wall(2), stove: [stove, false, 0, -48, null], soupCounter: [soupCounter, false, 0, -32, null], workbench: [workbench, false, 0, -36, [36, 21, 34, 3]], lumber: [lumber, false, 0, -44, null], bed: [bed, false, 0, -44, null]
  };
})();

'use strict';
// 悟空（猴王版，2026-12-26 定案）：不是一格一格畫死的圖，而是一副「骨架」——每個姿勢是一組關節數字，
// 畫的時候才把手腳、身體、頭、尾巴接上去，所以全身每一格都會動，中間的姿勢可以自動算出來。
// 造型：棕毛、桃心臉、大圓耳、金箍（前面有兩個雲頭）、紅短衫金邊、虎皮裙、翠綠腰帶、長尾巴。
// 圖自己打好光，不用再經過 paint.js。側面只畫朝右，朝左翻過去；武器永遠在右手，所以拿武器的動作左右是兩套不同的圖。
(G.drawSrc = [], G.drawSrc[0] = function () {
  const W = 120, H = 112, AX = 60, AY = 102, TAU = Math.PI * 2, rgb = G.rgb; // 畫布大小、腳底中心
  const R = s => s.split(' ').map(rgb), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mix = (a, b, k) => typeof a === 'number' ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : Object.fromEntries(Object.keys(a).map(q => [q, mix(a[q], b[q], k)]));

  // ───── 畫筆：把形狀變成有明暗的硬邊像素 ─────
  const LX = -0.42, LY = -0.66, LZ = 0.62, NEAR = {}; // NEAR[半徑]：附近的格子照距離由近到遠排好，找最近的邊緣時一碰到就停
  const near = r => NEAR[r] || (NEAR[r] = (() => { const q = [], n = Math.ceil(r); for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) { const d = Math.sqrt(u * u + v * v) - 0.5; if (d < r + 0.5 && (u || v)) q.push([d, u, v]); } return q.sort((a, b) => a[0] - b[0]); })());
  const penOf = (W, H, AX, AY) => { const HGT = new Float32Array(W * H); return class Pen { // 魔王比較大，用大一點的畫布
    constructor() { this.W = W; this.H = H; this.ax0 = AX; this.ay0 = AY; this.c = new Array(W * H).fill(null); this.m = new Uint8Array(W * H); this.L = []; this.x0 = W; this.y0 = H; this.x1 = this.y1 = -1; }
    begin() { for (const i of this.L) this.m[i] = 0; this.L = []; return this; }
    on(x, y) { const i = y * W + x; if (!this.m[i]) { this.m[i] = 1; this.L.push(i); } }
    grow(x, y) { if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y; }
    ell(cx, cy, rx, ry, a = 0) {
      const c = Math.cos(a), s = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1; cx += AX; cy += AY;
      for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(H, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(W, cx + r); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry; if (u * u + v * v <= 1) this.on(x, y);
      } return this;
    }
    cap(x0, y0, r0, x1, y1, r1) { // 兩頭粗細不同的一段（手臂、腿、尾巴）
      x0 += AX; x1 += AX; y0 += AY; y1 += AY; const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1e-6, r = Math.max(r0, r1) + 1;
      for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - r)); y < Math.min(H, Math.max(y0, y1) + r); y++) for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - r)); x < Math.min(W, Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0, t = clamp((px * dx + py * dy) / L, 0, 1), q = lerp(r0, r1, t), ex = px - dx * t, ey = py - dy * t; if (ex * ex + ey * ey <= q * q) this.on(x, y);
      } return this;
    }
    chain(P, r0, r1) { for (let i = 1; i < P.length; i++) this.cap(P[i - 1][0], P[i - 1][1], lerp(r0, r1, (i - 1) / (P.length - 1)), P[i][0], P[i][1], lerp(r0, r1, i / (P.length - 1))); return this; }
    poly(P, smooth) {
      let Q = P; if (smooth) { Q = []; const n = P.length; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; for (let k = 0; k < 6; k++) Q.push(cr(a, b, c, d, k / 6)); } }
      const Y = Q.map(p => p[1] + AY), X = Q.map(p => p[0] + AX), y0 = Math.max(0, Math.floor(Math.min(...Y))), y1 = Math.min(H - 1, Math.ceil(Math.max(...Y)));
      for (let y = y0; y <= y1; y++) {
        const yc = y + 0.5, S = []; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Y[i] > yc) !== (Y[j] > yc)) S.push(X[i] + (yc - Y[i]) / (Y[j] - Y[i]) * (X[j] - X[i])); S.sort((a, b) => a - b);
        for (let k = 0; k + 1 < S.length; k += 2) for (let x = Math.max(0, Math.ceil(S[k] - 0.5)); x + 0.5 <= S[k + 1] && x < W; x++) this.on(x, y);
      } return this;
    }
    // 塗色：ramp 由暗到亮；r＝圓潤的寬度；b＝整體亮度；k＝明暗差多少；edge＝壓在別的部位上時邊緣的暗線；paint(x,y,tone)＝花紋
    fill(ramp, o = {}) {
      const { r = 4, b = 0, edge = 0.52, paint, k = 1 } = o, m = this.m, c = this.c, n = ramp.length, N = near(r), L = this.L.filter(i => { const x = i % W, y = (i - x) / W; return x > 0 && y > 0 && x < W - 1 && y < H - 1; });
      for (const i of L) {
        const x = i % W, y = (i - x) / W; let d = r + 0.5;
        for (const q of N) { const xx = x + q[1], yy = y + q[2]; if (xx < 0 || yy < 0 || xx >= W || yy >= H || !m[yy * W + xx]) { d = q[0]; break; } }
        const q = 1 - clamp(d / r, 0, 1); HGT[i] = r * Math.sqrt(1 - q * q);
      }
      if (edge) for (const i of L) for (const j of [i - 1, i + 1, i - W, i + W]) if (!m[j] && c[j] && !c[j].e) { c[j] = c[j].map(v => v * edge); c[j].e = 1; }
      const sm = i => (HGT[i] * 2 + HGT[i - 1] + HGT[i + 1] + (HGT[i - W] || 0) + (HGT[i + W] || 0)) / 6;
      for (const i of L) {
        const gx = (sm(i + 1) - sm(i - 1)) / 2, gy = (sm(Math.min(i + W, W * H - W - 1)) - sm(Math.max(i - W, W + 1))) / 2, q = 1 / Math.sqrt(gx * gx + gy * gy + 1);
        const s = (-gx * LX - gy * LY + LZ) * q, t = clamp(Math.floor(((s - 0.62) * 1.05 * k + 0.56 + b) * n), 0, n - 1), x = i % W, y = (i - x) / W;
        c[i] = ((paint && paint(x - AX, y - AY)) || ramp[t]).slice(); this.grow(x, y);
      }
      for (const i of L) HGT[i] = 0; return this;
    }
    px(x, y, col) { x = Math.round(x) + AX; y = Math.round(y) + AY; if (x < 0 || y < 0 || x >= W || y >= H) return; this.c[y * W + x] = (typeof col === 'string' ? rgb(col) : col).slice(); this.grow(x, y); }
    stamp(x, y, rows, key, flip) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = r[flip ? r.length - 1 - i : i]; if (key[k]) this.px(x + i, y + j, key[k]); } }); }
    // 完成：加上外框（用旁邊的顏色壓暗，不是死黑），切掉四周空白；flip＝左右翻。回傳畫布和腳底中心在圖上的位置
    done(flip) {
      const c = this.c, X0 = Math.max(0, this.x0 - 1) & ~1, Y0 = Math.max(0, this.y0 - 1) & ~1, X1 = Math.min(W, (this.x1 + 3) & ~1), Y1 = Math.min(H, (this.y1 + 3) & ~1), w = X1 - X0, h = Y1 - Y0, o = new Uint8ClampedArray(w * h * 4); // 切在偶數格上，畫到畫面時才對得齊
      for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
        let q = c[y * W + x];
        if (!q) { const s = [0, 0, 0]; let n = 0; for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const xx = x + u, yy = y + v; if (xx >= 0 && yy >= 0 && xx < W && yy < H) { const z = c[yy * W + xx]; if (z) { n++; s[0] += z[0]; s[1] += z[1]; s[2] += z[2]; } } } if (n) q = [s[0] / n * 0.2 + 16, s[1] / n * 0.2 + 9, s[2] / n * 0.2 + 20]; }
        if (q) { const i = ((y - Y0) * w + (flip ? X1 - 1 - x : x - X0)) * 4; o[i] = q[0]; o[i + 1] = q[1]; o[i + 2] = q[2]; o[i + 3] = 255; }
      }
      const im = G.mk(w, h); im.getContext('2d').putImageData(new ImageData(o, w, h), 0, 0); im.hd = 2; return { im, at: [(flip ? X1 - AX : AX - X0) / 2, (AY - Y0) / 2] };
    }
  }; };
  const Pen = penOf(W, H, AX, AY);
  const cr = (a, b, c, d, t) => a.map((_, i) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t2 + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t3); });
  // 循環關鍵格：K＝[[時間, ...數值]]
  const cyc = (K, t) => { t = ((t % 1) + 1) % 1; const n = K.length; let i = 0; while (i < n - 1 && K[i + 1][0] <= t) i++; const g = j => K[((j % n) + n) % n].slice(1), t0 = K[i][0], t1 = i < n - 1 ? K[i + 1][0] : 1 + K[0][0]; return cr(g(i - 1), g(i), g(i + 1), g(i + 2), (t - t0) / (t1 - t0)); };

  // ───── 身材和走法 ─────
  // hs＝頭的大小、tl＝身體長、tw＝身體半寬、sw＝肩膀半寬、lu/ll＝大腿小腿、lr＝腿粗、au/al/ar＝手臂、hr＝手掌、nk＝頭坐進肩膀幾點
  // st＝步幅、lift＝抬腳、bob＝上下起伏、lean＝前傾（側面）、fl＝前傾（正面、背面：肩膀和頭往前壓幾點）、fs＝腳步整體往後幾點（後腳蹬直、前腳不超過臉）、a0/a1/el＝上臂往後拉的中心、擺幅、手肘彎度、hp＝重心往前、mo＝動作幅度
  // 走路的規則（看參考遊戲整理的）：看不到脖子；身體微微往前傾（起步那一下最多，走起來固定、不跟著腳步晃，停下站直），後腳蹬直；手肘往後拉、手貼著身體
  const B0 = { hs: 1.2, tl: 14.6, tw: 6.9, sw: 7.9, lu: 9.6, ll: 9.4, lr: 3.1, au: 7.2, al: 6.6, ar: 2.6, hr: 3, nk: 2.6 };
  const WALK = Object.assign({}, B0, { lean: 0.25, fl: 2.4, fs: -2.4, st: 8.2, lift: 5.4, bob: 1.1, a0: -0.12, a1: 0.5, el: 0.75, hp: 0.4, mo: 0.5 }), // 平常：輕鬆走
    DASH = Object.assign({}, B0, { lean: 0.33, fl: 3, fs: -5.4, st: 10.4, lift: 7, bob: 1.5, a0: -0.44, a1: 0.78, el: 1.4, hp: 1.2, mo: 0.65 }); // 風火輪衝刺：小跑
  // 一隻腳跑一輪：著地 → 往後蹬 → 後腳勾起 → 抬膝 → 往前伸（x 以步幅、y 以抬腳高度為單位，p＝腳掌角度）
  const FOOT = [[0, 0.85, 0, -0.2], [0.16, 0.05, 0, 0], [0.34, -0.9, -0.08, 0.75], [0.5, -1.15, -0.85, 1.35], [0.66, -0.25, -1, 0.9], [0.8, 0.75, -0.75, 0.15], [0.92, 1.12, -0.22, -0.3]];
  function run(t, B) { // t＝0～1；near＝靠近畫面的那一側
    const mo = B.mo, fs = B.fs, n = cyc(FOOT, t), f = cyc(FOOT, t + 0.5), up = Math.cos((t - 0.44) * 2 * TAU), vy = -Math.sin((t - 0.44) * 2 * TAU), sw = Math.cos((t - 0.02) * TAU);
    return { up: up * B.bob - 0.6 * mo, lag: Math.cos((t - 0.53) * 2 * TAU) * B.bob, vy, lean: B.lean, fl: B.fl, sw, near: [n[0] * B.st + fs, n[1] * B.lift, n[2] * mo], far: [f[0] * B.st + fs, f[1] * B.lift, f[2] * mo], fs, aN: [B.a0 - B.a1 * sw, B.el - 0.2 * sw], aF: [B.a0 + B.a1 * sw, B.el + 0.2 * sw], wind: mo, amp: 1, turn: sw };
  }
  function idle(t, B) { // t＝0～1 一次呼吸
    const s = Math.sin(t * TAU), q = Math.sin(t * TAU - 0.7);
    return { up: s * 0.75 - 0.35, lag: q * 0.9 - 0.4, vy: 0, lean: 0.03, fl: 0, sw: 0, fs: 0, near: [-B.st * 0.3, 0, 0], far: [B.st * 0.3, 0, 0], aN: [-0.3 + q * 0.05, 0.62 + s * 0.08], aF: [0.1 + q * 0.05, 0.62 + s * 0.06], wind: 0, amp: 0.55, turn: 0 };
  }
  const airOf = P => P.air == null ? P.wind : P.air; // 頭髮、尾巴、帶子往後飄多少（負的＝甩到前面）；沒寫就跟 wind 一樣
  // 兩節的手腳：給肩膀（髖）和手（腳）的位置，算出手肘（膝蓋）在哪
  const ik = (hx, hy, fx, fy, a, b, dir) => { let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy); const m = a + b - 0.15; if (d > m) { dx *= m / d; dy *= m / d; d = m; } d = Math.max(d, Math.abs(a - b) + 0.3); const g = Math.atan2(dy, dx), c = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); return [[hx + Math.cos(g - c * dir) * a, hy + Math.sin(g - c * dir) * a], [hx + dx, hy + dy]]; };

  // ───── 顏色（由暗到亮）─────
  const FUR = R('#3c1a12 #6e3620 #9e5a2c #c47f3c #ebbd62'), FACE = R('#a4533a #d58a62 #f4b98c #ffd6ad #ffeccf'), JADE = R('#0e3c34 #176050 #2a9474 #5cc49a #a8ecc4'), RED = R('#6a1420 #9a1c26 #c92f2c #e8503a #ff8258'), GOLD = R('#8a4a14 #c47e1e #f0b430 #ffdc62 #fff4b8'), TIGER = R('#8a3c12 #c0601a #e88a2a #ffb04a #ffcf78');
  const DK = '#2a1016', EK = { M: '#5a1a1c', R: '#e2604e', K: DK, W: '#fff8ee', Y: '#f2a818', P: '#5a2410' };
  const dim = (ramp, k) => ramp.map(c => [c[0] * Math.min(1, k * 1.06), c[1] * k * 0.95, c[2] * k * 0.92]);
  const NEARC = { fur: FUR, face: FACE, red: RED, gold: GOLD }, FARC = Object.fromEntries(Object.entries(NEARC).map(([k, v]) => [k, dim(v, 0.76)])); // 遠側的手腳暗一點
  const stripes = (x, y) => ((x * 2 + y * 3 + 90) % 11) < 2 ? TIGER[0] : null;

  // ───── 頭 ─────
  function spike(p, bx, by, w, tx, ty, ramp, o) { const nx = ty - by, ny = -(tx - bx), l = Math.hypot(nx, ny) || 1, ux = nx / l * w, uy = ny / l * w, mx = lerp(bx, tx, 0.5), my = lerp(by, ty, 0.5); p.begin().poly([[bx + ux, by + uy], [mx + ux * 0.62, my + uy * 0.62], [tx, ty], [mx - ux * 0.62, my - uy * 0.62], [bx - ux, by - uy]]).fill(ramp, Object.assign({ r: 2.6 }, o)); }
  const band = (p, pts, th) => p.begin().chain(pts, th, th).fill(GOLD, { r: th, b: 0.12, edge: 0.5 });
  const FE = { ouch: [['K....', '.KK..', '...KK', '.KK..', 'K....'], ['...K', '.KK.', 'K...', '.KK.', '...K']], happy: [['.....', '.KKK.', 'K...K', '.....'], ['....', '.KK.', 'K..K', '....']] }; // 正面、側面的眼睛
  // 照對話頭像（tools/faces/hero0.png）：往上衝的尖毛、細眉金眼、嘴巴一圈凸出來、一邊揚起的笑、金箍兩個雲頭夾一顆紅寶石
  const GEM = R('#5a0c18 #a01424 #d02a34 #f0605a #ffb0a0');
  const EYE = ['.KKK.', 'KWWWK', 'WWYPW', 'WYPPW', 'WYPPW', '.WYW.'], EYES = ['KKKK', 'WWPK', 'WYPK', 'WYPK', '.WY.']; // 眼睛和細眉照舊（Kenny 2026-12-29 選的）
  function head(p, d, cx, cy, P, o) {
    const s = B0.hs; cx = Math.round(cx); cy = Math.round(cy); const S = v => v * s, X = v => cx + v * s, Y = v => cy + v * s, w = airOf(P), lift = P.vy * 2.2 * w, sway = o.sway;
    const tuft = (L, o2) => L.forEach(q => { const bx = X(q[0]), by = Y(q[1]), tx = X(q[3] + (d === 2 ? -w * 2.4 : sway) * q[5]), ty = Y(q[4] + lift * q[5]); spike(p, bx, by, S(q[2]), tx, ty, FUR, o2); if (q[6]) for (let i = 4; i <= 13; i++) { const k = i / 14, u = S(q[2]) * (1 - k) * 0.5; p.px(lerp(bx, tx, k) - u, lerp(by, ty, k), FUR[i > 10 ? 4 : 3]); } }); // 第 7 個＝迎光的那一側有一道金色
    const ear = x => { p.begin().ell(X(x), Y(2), S(4.2), S(4.7)).fill(FUR, { r: 3.4, b: 0.04 }); if (d !== 1) { p.begin().ell(X(x + (d === 2 ? 0.2 : Math.sign(x) * 0.2)), Y(2.3), S(2.9), S(3.5)).fill(FACE, { r: 3, b: -0.06, edge: 0.7 }); p.begin().ell(X(x + (d === 2 ? 0.8 : -Math.sign(x) * 0.7)), Y(3), S(1.5), S(2)).fill(FACE, { r: 3, b: -0.36, edge: 0 }); } };
    if (d === 2) {
      tuft([[-7.6, 6, 3.4, -12.6, 11, 0.8], [-8.8, 1.6, 3.4, -14.4, 5, 0.8], [-9.4, -3, 3.4, -15, -2, 0.8]], { b: -0.12 });
      p.begin().ell(X(-1.2), Y(-1), S(11), S(10.7)).fill(FUR, { r: S(8), b: 0 });
      tuft([[-7.8, -5.4, 4, -15.2, -8.4, 0.9]], { edge: 0.8, b: -0.06 }); tuft([[3.8, -7.4, 3.2, 3.4, -13.6, 0.7]], { edge: 0.8, b: -0.04 }); tuft([[-5, -6.8, 5.4, -12.6, -15.2, 1, 1]], { edge: 0.7, b: -0.02 }); tuft([[0, -7.4, 5.2, -4.4, -19, 1, 1]], { edge: 0.7, b: 0.03 });
      p.begin().poly([[X(2), Y(-3.4)], [X(5), Y(-5)], [X(8.6), Y(-3.8)], [X(9.8), Y(-0.4)], [X(9.4), Y(4)], [X(6), Y(8.8)], [X(2.4), Y(7.6)], [X(0.6), Y(4)], [X(1), Y(0)]], true).fill(FACE, { r: S(4), b: 0.06, k: 0.6, edge: 0.6 });
      p.begin().ell(X(6.4), Y(5.9), S(4.4), S(3.7), 0.1).fill(FACE, { r: S(3.6), b: 0.18, k: 0.6, edge: 0.8 });
      tuft([[-0.6, 3, 2.2, 2.2, 6.2, 0.4], [-0.4, 6.4, 2.6, 2.4, 11.2, 0.5]], { b: 0.02, edge: 0.7 }); ear(-3.4);
      p.px(X(9.6), Y(3.6), '#7a3226'); for (let i = 0; i < 6; i++) p.px(X(4.8) + i, Y(7.6) - (i === 0 ? 2 : i === 1 ? 1 : 0), '#6a221e');
      const ex = X(4.6), ey = Y(-1.8); if (o.blink) for (let i = 0; i < 4; i++) p.px(ex + i, ey + 3, DK); else p.stamp(ex, ey, FE[o.face] ? FE[o.face][1] : EYES, EK);
      for (let i = 0; i < 5; i++) p.px(ex + i, ey - 2 + (i > 2 ? 1 : 0) - (o.face === 'happy' ? 1 : 0), FUR[0]);
      if (o.face) p.stamp(X(6.2), Y(6), o.face === 'ouch' ? ['MMMM', 'MRRM', '.MM.'] : ['MMMMM', 'MWWWM', '.RRM.', '.MM..'], EK);
      band(p, [[X(-11.6), Y(-3)], [X(-5), Y(-5.2)], [X(2), Y(-6.4)], [X(8), Y(-6.2)]], 1.35); p.begin().chain([[X(6), Y(-6.4)], [X(5), Y(-8.6)], [X(6.4), Y(-10)], [X(8), Y(-9)], [X(7.4), Y(-7.8)]], 1.05, 0.9).fill(GOLD, { r: 1.2, b: 0.12 }); p.begin().ell(X(9), Y(-6), 1.4, 1.7).fill(GEM, { r: 1.6, b: 0.05 }); return;
    }
    const back = d === 1; tuft([[-7.6, 6.4, 3, -11.6, 11.4, 0.8], [7.6, 6.4, 3, 11.6, 11.4, 0.8]], { b: -0.14 }); ear(-12); ear(12); tuft([[-8.6, 4.4, 2.8, -12.4, 8, 0.8], [8.6, 4.4, 2.8, 12.4, 8, 0.8]], { b: -0.04, edge: 0.7 });
    const m = back ? -1 : 1; // 尖毛往他的左邊倒，從背後看要翻過來
    tuft([[7.4 * m, -5.6, 4, 12.8 * m, -13, 0.8]], { b: -0.16 });
    p.begin().ell(cx, Y(-1), S(10.8), S(10.6)).fill(FUR, { r: S(8), b: 0 });
    tuft([[-7 * m, -5.6, 4, -13.4 * m, -11, 0.8]], { edge: 0.8, b: -0.04 }); tuft([[4.4 * m, -6.6, 4.6, 7.4 * m, -17, 0.9]], { edge: 0.7, b: -0.08 }); tuft([[-3.6 * m, -6.8, 5.6, -7.6 * m, -16.6, 0.9, 1]], { edge: 0.7, b: 0 }); tuft([[0.8 * m, -7.4, 5, 2.4 * m, -19.6, 1, 1]], { b: 0.03, edge: 0.7 });
    if (back) { tuft([[-4.4, 7, 3, -6, 11.6, 0.6], [4.4, 7, 3, 6, 11.6, 0.6], [0, 7.6, 3, 0, 12.4, 0.6]], { b: -0.1, edge: 0.75 }); }
    else {
      p.begin().poly([[cx, Y(-2.6)], [X(3.6), Y(-4.8)], [X(7.4), Y(-3.4)], [X(8.6), Y(0.4)], [X(7.4), Y(4)], [X(5), Y(8.6)], [cx, Y(9.8)], [X(-5), Y(8.6)], [X(-7.4), Y(4)], [X(-8.6), Y(0.4)], [X(-7.4), Y(-3.4)], [X(-3.6), Y(-4.8)]], true).fill(FACE, { r: S(4), b: 0.04, k: 0.6, edge: 0.6 });
      p.begin().ell(cx, Y(6), S(6.2), S(3.9)).fill(FACE, { r: S(3.6), b: 0.16, k: 0.5, edge: 0.9 });
      const ey = Y(-2), el = Math.round(X(-3.9) - 2.5), er = 2 * cx - el - 4;
      if (o.blink) for (let i = 0; i < 5; i++) { p.px(el + i, ey + 3, DK); p.px(er + i, ey + 3, DK); } else { const Q = FE[o.face] ? FE[o.face][0] : EYE; p.stamp(el, ey, Q, EK); p.stamp(er, ey, Q, EK, true); }
      for (let i = 0; i < 5; i++) { const v = ey - 2 + Math.round(i * 0.4); p.px(el + i, v, FUR[0]); p.px(er + 4 - i, v, FUR[0]); }
      if (o.face) p.stamp(cx - 3, Y(6), o.face === 'ouch' ? ['..MMM..', '.MRRRM.', '.MRRRM.', '..MMM..'] : ['MMMMMMM', 'MMMMMMM', '.MRRRM.', '..MMM..'], EK);
      p.px(cx - 1, Y(3.8), '#8a3a2a'); p.px(cx + 1, Y(3.8), '#8a3a2a'); if (!o.face) for (let i = -4; i <= 5; i++) p.px(cx + i, Y(7.2) - (i === -4 || i === 4 ? 1 : i === 5 ? 2 : 0), '#6a221e');
    }
    band(p, [[X(-10.4), Y(-3.8)], [X(-5.4), Y(-6)], [cx, Y(-6.4)], [X(5.4), Y(-6)], [X(10.4), Y(-3.8)]], 1.35);
    if (!back) { [-1, 1].forEach(q => p.begin().chain([[X(q * 0.8), Y(-6)], [X(q * 2), Y(-8)], [X(q * 3.6), Y(-9)], [X(q * 4.8), Y(-7.8)], [X(q * 4), Y(-6.8)]], 1.05, 0.9).fill(GOLD, { r: 1.2, b: 0.12 })); p.begin().ell(cx, Y(-5.8), 1.6, 1.9).fill(GEM, { r: 1.8, b: 0.06 }); }
  }

  // ───── 手腳、尾巴、腰帶 ─────
  function legSide(p, C, B, hx, hy, foot) {
    const a = foot[2], fy = -3 + foot[1], ank = [foot[0] - Math.sin(Math.max(0, a)) * 1.2, fy]; const [K, A] = ik(hx, hy, ank[0], ank[1], B.lu, B.ll, 1), r = B.lr;
    p.begin().cap(K[0], K[1], r * 0.8, A[0], A[1], r * 0.72).fill(C.fur, { r, b: -0.02 });
    const c = Math.cos(a), s = Math.sin(a), L = B.lr * 1.75; // 鞋子：跟著腳掌角度轉
    p.begin().cap(A[0] - c * 1.2, A[1] + 1 - s * 1.2, 2.1, A[0] + c * L * 0.8, A[1] + 1.2 + s * L * 0.8, 1.8).fill(C.face, { r: 2.4, b: 0.06 });
    p.begin().cap(hx, hy, r * 1.12, K[0], K[1], r * 0.92).fill(C.fur, { r });
  }
  function armSide(p, C, B, sx, sy, ang) {
    const u = ang[0], f = u + ang[1], ex = sx + Math.sin(u) * B.au, ey = sy + Math.cos(u) * B.au, hx = ex + Math.sin(f) * B.al, hy = ey + Math.cos(f) * B.al;
    armDraw(p, C, B, sx, sy, ex, ey, hx, hy);
  }
  const armTo = (p, C, B, sx, sy, T, dir, k = 1) => { const [E, A] = ik(sx, sy, T[0], T[1], B.au * k, B.al * k, dir); armDraw(p, C, B, sx, sy, E[0], E[1], A[0], A[1]); return A; };
  function armDraw(p, C, B, sx, sy, ex, ey, hx, hy) {
    const r = B.ar, e = 0.42;
    p.begin().cap(ex, ey, r * 0.92, hx, hy, r * 0.8).cap(sx, sy, r * 0.9, ex, ey, r * 0.92).fill(C.fur, { r, b: 0.04 });
    p.begin().cap(lerp(ex, hx, 0.52), lerp(ey, hy, 0.52), r * 1.02, lerp(ex, hx, 0.8), lerp(ey, hy, 0.8), r * 0.98).fill(C.gold, { r, edge: 0.6 });
    p.begin().cap(sx, sy, r * 1.32, lerp(sx, ex, e), lerp(sy, ey, e), r * 1.22).fill(C.red, { r: r * 1.2 });
    p.begin().ell(hx, hy, B.hr * 0.95, B.hr * 0.95).fill(C.face, { r: B.hr, b: 0.08 });
  }
  function tail(p, x, y, dir, P, o) { // 猴尾巴：S 形，跟著慢半拍甩
    const w = airOf(P), n = 14, Q = []; for (let i = 0; i < n; i++) { const k = i / (n - 1);
      if (dir) { const a = 0.5 + w * 0.25 - k * k * 4.6; if (i) { const l = 2.05 + 0.25 * w, z = Q[i - 1]; Q.push([z[0] + dir * Math.cos(a) * l, z[1] + Math.sin(a) * l + Math.cos(o.ph - k * 3) * 0.55 * (0.4 + w)]); } else Q.push([x, y]); } else { const a = 0.35 - k * k * 4.4, z = Q[i - 1]; if (i) Q.push([z[0] + Math.cos(a) * 2 + Math.sin(o.ph - k * 3) * 0.5 * (0.5 + w), z[1] + Math.sin(a) * 1.9]); else Q.push([x, y]); } }
    p.begin().chain(Q, 1.8, 1.5).fill(FUR, { r: 1.8, b: 0.08 }); }
  function sash(p, x, y, dir, P, o) { // 猴王的腰帶：兩條帶子垂在身後，跑起來往後飄
    const w = airOf(P); [1, 0].forEach(j => { const Q = [], n = 8, L = j ? 11 : 14; for (let i = 0; i < n; i++) { const k = i / (n - 1), wv = Math.sin(o.ph * 2 - k * 3.6 - j) * 2.2 * k * (0.2 + 0.8 * w), sl = Math.sin(o.ph - k * 2 - j) * 1.5 * k;
        if (dir) Q.push([x - L * k * (0.22 + 0.75 * w), y + L * k * (0.95 - 0.5 * w) + wv]); else Q.push([x - 3 - (j ? 2.6 * k : -1.4 * k) + sl * (0.5 + w), y + L * k * (1 - 0.2 * w) + wv * 0.3]); }
      p.begin().chain(Q, 1.3, 1.9).fill(j ? dim(JADE, 0.8) : JADE, { r: 2 }); }); }

  // ───── 整個人：P＝姿勢、o＝{ ph 飄動的相位, sway 晃動, blink, face 表情 } ─────
  function draw(d, B, P, o) {
    const p = new Pen(), C = NEARC, F = FARC, legH = B.lu + B.ll + 2.1, hy = -legH - P.up, w = P.wind; o = Object.assign({ ph: 0, sway: 0, blink: false }, o);
    if (d === 2) { // 側面（朝右）
      const hx = P.hip != null ? P.hip : B.hp * w / B.mo, le = P.lean, tx = hx + Math.sin(le) * B.tl, ty = hy - Math.cos(le) * B.tl, sy = ty + 3.4, sx = tx - 0.4, r = B.tw * 0.86;
      tail(p, hx - 2.5, hy, -1, P, o); sash(p, hx - B.tw * 0.7, hy - 2, -1, P, o);
      if (P.hF) { const A = armTo(p, F, B, sx + 1, sy, P.hF, -1, P.reach || 1); if (P.under) p.hand = A; } else armSide(p, F, B, sx + 1, sy, P.aF);
      legSide(p, F, B, hx + 0.6, hy, P.far); legSide(p, C, B, hx - 0.4, hy, P.near);
      p.begin().cap(tx, ty + 1, 2.4, tx + 1.4, ty - 3, 2.4).fill(dim(FUR, 0.8), { r: 3 });
      p.begin().poly([[tx - r * 0.7, ty + 1.4], [tx + r * 0.5, ty + 0.4], [tx + r * 1.06, ty + 5.4], [lerp(tx, hx, 0.7) + r * 1.08, lerp(ty, hy, 0.7)], [hx + r * 0.94, hy + 1], [hx - r * 0.98, hy + 1], [hx - r * 0.9, hy - 4], [tx - r * 0.94, ty + 5]], true).fill(RED, { r: r * 0.95 });
      clothes(p, B, 2, tx, ty, hx, hy, r, P);
      head(p, 2, tx + (P.hdx || 0) + 0.9 + le * 9, ty - 10 * B.hs - 0.4 + B.nk + le * 3 - (P.lag - P.up) * 0.7 + (P.hdy || 0), P, o);
      if (P.hN) { const A = armTo(p, C, B, sx - 0.4, sy, P.hN, -1, P.reach || 1); if (!P.under) p.hand = A; } else armSide(p, C, B, sx - 0.4, sy, P.aN); return p;
    }
    // 正面／背面：兩腳一前一後，用高低和長短表現。正面看，角色的右手在畫面左邊
    const back = d === 1, sgn = back ? -1 : 1, sway = P.turn * 1.1 * w, hx = sway * 0.7 + (P.tw || 0) * 0.45 * sgn, tx = sway * 1.3 + (P.tw || 0) * sgn, ty = hy - B.tl + 0.5 + (P.fl || 0) * (back ? -0.45 : 1), r = B.tw, tilt = P.turn * w * 0.9 + (P.ti || 0) * sgn, HD = back ? P.bk : P.fr;
    const leg = (q, ft) => {
      const fw = (ft[0] - (P.fs || 0)) / B.st, li = -ft[1], lx = q * (B.lr + 0.5 + (P.sp || 0)), fx = lx * (1.3 - 0.48 * w) + sway * 0.4, dep = back ? -fw : fw, fy = -3 + w * dep * 2.2 * 0.6 - li * (dep > 0 ? 0.62 : 0.78), behind = dep < 0, K = [hx + lx * 1.06 + q * 0.4, lerp(hy, fy, 0.5) + (behind ? 1.2 : -0.6) * Math.min(1, li / 6)], D = behind && li > 3 ? F : C, r0 = B.lr;
      p.begin().cap(K[0], K[1], r0 * 0.84, fx, fy, r0 * 0.76).fill(D.fur, { r: r0 });
      const toe = back ? -0.2 : 1; p.begin().ell(fx + q * 0.4, fy + 1.1 + toe * 0.3 * (li > 2 ? 0.2 : 1), r0 * 0.98, 2.1 + (li > 2 && behind === back ? 0.7 : 0)).fill(D.face, { r: 2.4, b: 0.04 });
      p.begin().cap(hx + lx * 0.95, hy, r0 * 1.16, K[0], K[1], r0 * 0.96).fill(D.fur, { r: r0 });
    };
    const arm = (q, side, pre) => { // side -1 右手（拿武器）、1 左手；pre＝畫在身體後面的那一輪
      const sx = tx + q * (B.sw - 1.2), sy = ty + 3.6 + q * tilt, main = side < 0;
      if (HD && (main || HD[1])) { const T = main ? HD[0] : HD[1]; if (pre !== back) return; const A = armTo(p, C, B, sx, sy, T, T[1] < ty + 1 ? -q : q, P.reach || 1); if (main) p.hand = A; return; }
      const s = P.turn * side * w, A = back ? -s : s, ex = sx + q * (2.9 + 0.3 * w), ey = sy + B.au * (0.92 - 0.22 * w * Math.abs(s)); if ((A >= 0) === pre) return; // A>0＝往畫面前面擺
      armDraw(p, A < -0.2 && w > 0.5 ? F : C, B, sx, sy, ex, ey, lerp(ex + q * (0.2 - (1 - w)), ex - q * 4.6, w * clamp(A * 0.5 + 0.5, 0, 1)), lerp(ey + B.al * 0.95, ey + (A > 0 ? 1.6 : 2.2) - Math.abs(A) * 1.5, w * (A > 0 ? 0.92 : 0.8)));
    };
    const arms = pre => { arm(-sgn, -1, pre); arm(sgn, 1, pre); };
    if (!back) tail(p, hx + 1, hy, 0, P, o);
    arms(true); [[-sgn, P.near], [sgn, P.far]].sort((a, b) => (a[1][0] - b[1][0]) * sgn).forEach(l => leg(l[0], l[1]));
    p.begin().cap(tx, ty + 1, 2.6, tx, ty - 3, 2.6).fill(dim(FUR, 0.78), { r: 3 });
    p.begin().poly([[tx - B.sw * 0.55, ty + 0.6], [tx + B.sw * 0.55, ty + 0.6], [tx + B.sw * 0.98, ty + 3.4 + tilt], [hx + r * 0.86, hy - 4], [hx + r * 0.98, hy + 1], [hx - r * 0.98, hy + 1], [hx - r * 0.86, hy - 4], [tx - B.sw * 0.98, ty + 3.4 - tilt]], true).fill(RED, { r: r * 0.95 });
    clothes(p, B, d, tx, ty, hx, hy, r, P); arms(false);
    head(p, d, tx + sway * 0.35 + (P.hdx || 0) * 0.5 * sgn, ty + (P.hdy || 0) - 10 * B.hs - 0.2 + 1.6 + w * 1.2 - (P.lag - P.up) * 0.7, P, o);
    if (back) { sash(p, hx, hy - 2, 0, P, o); tail(p, hx, hy - 1, 0, P, o); } return p;
  }
  function clothes(p, B, d, tx, ty, hx, hy, r, P) { // 虎皮裙、腰帶、短衫的金邊和扣子
    const g = GOLD[3], w = P.wind, side = d === 2, tl = side ? P.lean * r * 0.75 : 0;
    p.begin().poly(side ? [[hx - r * 1.04, hy - 1.8], [hx + r * 1.06, hy - 1.8], [hx + r * 1.15, hy + 3.6], [hx - r * 1.12, hy + 3.6]] : [[hx - r, hy - 1.8], [hx + r, hy - 1.8], [hx + r * 1.12, hy + 3.4], [hx + 1.4, hy + 2.4], [hx - 1.4, hy + 2.4], [hx - r * 1.12, hy + 3.4]]).fill(TIGER, { r: 3, paint: stripes });
    { const q = r * 1.08, sw = side ? -w * 2.4 : P.turn * w * 0.8, Z = [[hx - q, hy - 1.8 - tl], [hx + q, hy - 1.8 + tl]]; for (let i = 0; i <= 6; i++) Z.push([lerp(hx + q * 1.3, hx - q * 1.3, i / 6) + sw * (0.4 + i / 6), hy + (i % 2 ? 5.4 : 7.4) + (side ? -i * 0.12 * w * 2 - tl * (i / 3 - 1) : 0)]); p.begin().poly(Z).fill(TIGER, { r: 3.4, paint: stripes }); }
    p.begin().chain([[hx - r, hy - 2.4 - tl], [hx + r, hy - 2.4 + tl]], 1.5, 1.5).fill(JADE, { r: 1.6, b: 0.08 });
    if (d === 0) {
      for (let i = 0; i < 6; i++) { p.px(tx - 4 + i * 0.7, ty + 1 + i, g); p.px(tx + 3.4 - i * 0.7, ty + 1 + i, g); } for (let y = 7; y < B.tl - 4; y++) p.px(tx - 0.4, ty + y, GOLD[2]); [[-4.6, 6], [4, 6], [-3.6, 10], [3.2, 10]].forEach(q => p.px(tx + q[0], ty + q[1], g));
      const s = w * P.turn; p.begin().chain([[hx - 3.4, hy - 1.6], [hx - 4 - s, hy + 2], [hx - 4.6 - s * 2.2, hy + 5.4]], 1.1, 1.3).fill(JADE, { r: 1.4 }); p.begin().ell(hx - 3.2, hy - 2.2, 1.7, 1.6).fill(JADE, { r: 1.6, b: 0.1 });
    } else if (d === 1) { for (let y = 2; y < B.tl - 4; y++) p.px(tx - 0.4, ty + y, RED[1]); [[-3, 5], [2.6, 5], [-1.8, 6], [1.4, 6], [-0.4, 4]].forEach(q => p.px(tx + q[0], ty + q[1], g)); }
    else { for (let i = 0; i < 5; i++) p.px(tx + r * 0.2 + i * 0.8, ty + 1 + i * 0.9, g); [[0.5, 9], [0.1, 6]].forEach(q => p.px(lerp(tx, hx, q[1] / B.tl) + r * q[0], ty + q[1], g)); }
  }

  // ───── 猴王的其他動作 ─────
  // 每個姿勢：腳（near＝右腳、far＝左腳）、手的位置（側面 hN 主手、hF 副手；正面 fr、背面 bk：[主手, 副手]）、身體的傾斜和扭轉。數字都是相對腳底中心的像素
  const ST = { reach: 1, up: -0.4, lag: -0.4, vy: 0, lean: 0.03, sw: 0, fs: 0, near: [-3, 0, 0], far: [3, 0, 0], aN: [0, 0], aF: [0, 0], wind: 0, amp: 1, turn: 0, hip: 0, hdx: 0, hdy: 0, tw: 0, ti: 0, sp: 1, hN: [3, -19], hF: [6, -20], fr: [[-12, -19], [12, -19]], bk: [[12, -19], [-12, -19]] };
  const POSE = o => Object.assign({}, ST, o);
  const A0 = ST,
    AW = POSE({ up: -2.6, lag: -2, lean: -0.1, hip: -1.5, near: [-6, 0, 0], far: [5, 0, 0], hN: [13, -36], hF: [9, -24], reach: 1.1, wind: 0.2, tw: 2.6, ti: 1.6, sp: 2.4, hdx: -0.5, fr: [[5, -25], [11, -25]], bk: [[-5, -28], [-13, -26]] }), // 蹲低，把棍子拉到身體另一邊
    AH = POSE({ up: -1.6, lag: -1, lean: 0.24, hip: 3, near: [-8.5, 0, 0.7], far: [8, 0, 0], hN: [19, -27], hF: [-9, -27], reach: 1.1, wind: 0.55, tw: -0.8, ti: -0.8, sp: 3, vy: -0.4, fr: [[-10, -17], [14, -25]], bk: [[9, -36], [-15, -25]] }), // 打出去：前腳踏一步，另一手往後甩
    AF = POSE({ up: -3.2, lag: -2, lean: 0.33, hip: 4, near: [-9.5, 0, 0.9], far: [8.5, 0, 0], hN: [16, -16], hF: [-10, -30], reach: 1.1, wind: 0.7, tw: -3.4, ti: -2.2, sp: 3.4, vy: 0.5, fr: [[-21, -24], [13, -29]], bk: [[21, -26], [-13, -29]] }); // 甩到底，身體跟著轉過去
  const mk = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, i / n * TAU));
  const step = (t, st, li, fs) => { const a = cyc(FOOT, t), b = cyc(FOOT, t + 0.5); return { near: [a[0] * st + fs, a[1] * li, a[2] * 0.5], far: [b[0] * st + fs, b[1] * li, b[2] * 0.5], fs }; };
  const guard = (i, a) => { const j = i % 2 * 0.6; return { up: -2.8 + Math.sin(a) * 0.3, lag: -2.4, lean: 0.12, hip: 0.5, near: [-6.5, 0, 0], far: [6, 0, 0], reach: 1.1, hN: [11, -22 + j], hF: [18, -22.4 + j], wind: 0.5, sp: 2.6, vy: Math.sin(a * 2) * 0.5, fr: [[-12, -15 + j], [5, -20 + j]], bk: [[10, -29 + j], [-9, -23]] }; };
  // 每一格＝[姿勢, 表情等, 朝左時要換掉的數字]。武器永遠在右手：朝右時右手靠近畫面，朝左時右手在遠側（畫在身體後面）
  // 起步、停下、轉身的中間姿勢（只是畫面，操作和速度不變）。動作要小，Kenny 選過
  const gait = B => {
    const I = idle(0.05, B), W = t => run(t, B), S = B.st, L = B.lift, Q = (P, o) => { const r = Object.assign({ air: P.wind }, P); for (const k in o) if (k[0] === '+') r[k.slice(1)] = (r[k.slice(1)] || 0) + o[k]; else r[k] = o[k]; return [r, { ph: o.ph || 0, face: 0, sway: (o.sway || 0) }]; };
    const go = [
      Q(mix(I, W(0.86), 0.3), { near: [-S * 0.5, 0, 0.45], far: [S * 0.22, 0, 0], '+up': -1.1, '+lean': 0.07, '+fl': 0.84, '+hdy': 0.4, air: 0.05, ph: 4.4 }), // 重心往前、膝蓋彎，後腳準備蹬
      Q(mix(I, W(0.86), 0.65), { near: [-S * 0.1, -L * 0.75, 0.7], far: [-S * 0.3, 0, 0.1], '+up': 0.3, '+lean': 0.14, '+fl': 1.68, air: 0.25, ph: 4.9 }), // 後腳離地往前帶
      Q(W(0.84), { '+lean': 0.07, '+fl': 0.84, ph: 5.3 })];
    // 停下：n＝near 那隻腳在前面。前腳踩住、身體往下沉，帶子和頭髮甩到前面，再站直
    const stop = n => [
      Q(mix(I, W(n ? 0.02 : 0.52), 0.75), { near: n ? [S * 0.45, 0, -0.15] : [-S * 0.75, 0, 0.6], far: n ? [-S * 0.7, 0, 0.6] : [S * 0.5, 0, -0.15], '+up': -0.9, '+lean': -0.05, '+hdx': 0.5, air: B.mo, ph: 0.4 }),
      Q(mix(I, W(n ? 0.12 : 0.62), 0.5), { near: n ? [S * 0.12, 0, 0] : [-S * 0.5, -L * 0.3, 0.35], far: n ? [-S * 0.1, -L * 0.6, 0.4] : [S * 0.36, 0, 0], '+up': -1.7, '+lean': -0.06, '+hdx': 0.7, '+hdy': 0.5, air: B.mo * 0.35, ph: 1 }),
      Q(mix(I, W(n ? 0.2 : 0.7), 0.22), { near: n ? [-S * 0.2, 0, 0] : [-S * 0.3, 0, 0], far: [S * 0.34, n ? -L * 0.12 : 0, 0], '+up': -1.3, '+lean': -0.03, '+hdy': 0.5, air: -0.28, ph: 1.7 }),
      Q(I, { '+up': 0.5, '+lean': 0.02, air: -0.32, ph: 2.4 }), Q(I, { '+up': 0.35, air: 0.02, ph: 3 }), Q(I, { air: 0.08, ph: 3.5 })];
    // 轉身：0＝轉到一半（看到正面或側面）、1＝剛轉到反方向（帶子還留在前面）、2、3＝轉 90 度（頭髮還往原本的方向甩：往右、往左）
    const P = W(0.17), T = [Q(P, { near: [0, 0, 0], far: [-S * 0.15, -L * 0.45, 0.3], '+up': -1.5, lean: 0.04, air: 0.2, ph: 0.5 }), Q(P, { '+up': -1.3, '+lean': -0.05, '+hdx': 0.8, air: -0.45, ph: 1.1 }), Q(P, { '+up': -1, '+lean': -0.02, '+hdx': 0.5, '+tw': 0.8, sway: 1.8, air: 0.1, ph: 1.1 }), Q(P, { '+up': -1, '+lean': -0.02, '+hdx': 0.5, '+tw': -0.8, sway: -1.8, air: 0.1, ph: 1.1 })];
    return { walkGo: go, walkStop: stop(1).concat(stop(0)), walkTurn: T };
  };
  const moves = WALK => Object.assign(gait(WALK), {
    atk: [mix(A0, AW, 0.6), AW, mix(AW, AH, 0.4), AH, mix(AH, AF, 0.55), AF, mix(AF, AH, 0.1), mix(AF, A0, 0.5), mix(AF, A0, 0.85)].map((P, i) => [P, { ph: i * 0.5, face: i > 1 && i < 7 ? 'shout' : 0 }, { under: 1, hN: P.hF, hF: P.hN, near: P.far, far: P.near }]),
    chg: mk(12, (i, a) => [POSE(guard(i, a)), { ph: a, face: 0 }, { under: 1, hN: [7, -22 + i % 2 * 0.6], hF: [16, -23 + i % 2 * 0.6] }]), // 集氣：蹲穩、棍子往前指，毛和腰帶被氣流吹起來
    // 邊走邊集氣：腳步和身體跟平常走路一樣，右手把棍子穩穩往前指，左手照走路的節奏擺動
    chgw: mk(12, (i, a) => { const r = run(i / 12, WALK); return [Object.assign({}, ST, r, { hip: 0.6, up: r.up - 1, lag: r.lag - 1, lean: 0.21, sp: 0.4, reach: 1.1, hN: [11, -21 + r.up * 0.3], hF: null, aF: [0.95 * r.sw - 0.12, 0.8 + 0.3 * r.sw], fr: [[-12, -16 + r.up * 0.3], null], bk: [[11, -28 + r.up * 0.3], null] }), { ph: a, face: 0, sway: Math.sin(a - 0.9) * 0.6 }, { under: 1, hN: null, hF: [15, -23 + r.up * 0.3] }]; }),
    push: mk(8, (i, a) => [POSE(Object.assign({ up: -2.4 + Math.cos(a * 2) * 0.5, lag: -2, lean: 0.42, hip: -1, hdy: 2, hdx: -5, reach: 1.2, hN: [20, -26], hF: [21, -23], wind: 0.15, sp: 1.6, fr: [[-6, -20], [6, -20]], bk: [[14, -34], [-14, -34]] }, step(i / 8, 6.5, 4, -5))), { ph: a, face: 0 }]), // 推：兩手頂住、整個人斜著往前，兩腳輪流蹬
    fish: mk(16, (i, a) => [POSE({ up: -0.6 + Math.sin(a) * 0.6, lag: -0.6 + Math.sin(a - 0.7) * 0.7, hN: [12, -24 + Math.sin(a) * 0.7], hF: [9, -21 + Math.sin(a) * 0.7], fr: [[-12, -20 + Math.sin(a) * 0.6], [-3, -21]], bk: [[14, -25 + Math.sin(a) * 0.6], [5, -23]] }), { ph: a, blink: i === 9 }]),
    reel: mk(6, (i, a) => { const j = i % 3 ? 1 : 0; return [POSE({ up: -3 - j * 0.5, lag: -2.6, lean: -0.3, hip: -3, near: [4, 0, -0.3], far: [9, 0, -0.3], hN: [9, -26 - j], hF: [6, -23 - j], wind: 0.2, sp: 3, tw: 1, hdx: -1, fr: [[-12, -23 - j], [-3, -24 - j]], bk: [[14, -27 - j], [4, -25 - j]] }), { ph: a, face: 'shout' }]; }), // 上鉤：往後仰，兩手用力拉
    hurt: [0, 1].map(i => [POSE({ up: i ? -1.6 : 0.8, lag: i ? -1 : 0, lean: i ? -0.2 : -0.34, hip: i ? -2 : -3, near: [i ? -3 : 4, i ? 0 : -3, -0.4], far: [i ? 5 : 8, i ? 0 : -1, -0.3], reach: 1.2, hN: [i ? 12 : 13, i ? -22 : -26], hF: [i ? 13 : 14, i ? -19 : -21], wind: 0.35, vy: 0.8, sp: 2.4, hdx: -1.5, tw: i ? -1 : 1, ti: i ? -1.4 : 1.6, fr: [[-17, i ? -26 : -36], [17, i ? -26 : -36]], bk: [[17, i ? -26 : -36], [-17, i ? -26 : -36]] }), { ph: i * 2, face: 'ouch' }]), // 被打到：往後彈、兩手揚起
    hold: mk(16, (i, a) => [POSE({ up: -0.4 + Math.sin(a) * 0.7, lag: -0.4 + Math.sin(a - 0.6) * 0.8, sp: 1.6, reach: 2.2, hN: [3, -52], hF: [6, -52], fr: [[-15, -60 - Math.sin(a) * 0.7], [15, -60 - Math.sin(a) * 0.7]], bk: [[17, -52], [-17, -52]] }), { ph: a, face: 'happy' }]) // 舉起寶物：兩手高舉、開心地笑
  });

  // ───── 接進遊戲 ─────
  // 走路和站著另外算：walk／dash 12 格一輪；idle 32 格
  const NW = 12, NI = 32;
  const GO = [-1.2, -2, 0.8, 5, 6.1, 7, 6.8, 3.5, 1.05], GRIP = { atk: 1, chg: 1, chgw: 1, fish: 1, reel: 1 }; // 揮棍時整個人往前踏幾點；哪些動作手上拿著東西
  // 把「怎麼畫」和「怎麼走」組成一個主角：draw(方向, 身材, 姿勢, 其他)；cad＝平常走路、衝刺一輪幾秒
  function hero(draw, WALK, DASH, cad, chin) {
    const MOVES = moves(WALK), GAIT = { idle: [0, WALK], walk: [1, WALK], dash: [1, DASH] }, store = {};
    const make = (d, name, i) => {
      const v = d === 3 ? 2 : d, G0 = GAIT[name]; let pen, under = false;
      if (G0) {
        const [k, B] = G0, w = k ? i : 0, s = k ? 0 : i, a = run(w / NW, B), b = idle((s % 16) / 16, B), P = k >= 1 ? a : k <= 0 ? b : mix(b, a, k);
        pen = draw(v, B, P, { act: name, ph: k > 0.5 ? w / NW * TAU : s / NI * TAU * 2, sway: k > 0.5 ? Math.sin(w / NW * TAU - 0.9) * 1.2 * B.mo : Math.sin(s / 16 * TAU - 1) * 0.8, blink: k < 0.5 && (s === 12 || s === 27) });
      } else { const [P0, o, left] = MOVES[name][i], P = d === 2 && left ? Object.assign({}, P0, left) : P0; under = !!P.under && d > 1; pen = draw(v, WALK, P, Object.assign({ act: name, left: d === 2 }, o)); }
      const F = pen.done(d === 2), h = GRIP[name] && pen.hand; F.under = under; F.go = name === 'atk' ? GO[i] : 0; F.chin = F.at[1] - chin; // chin：頭頂到下巴多高（地圖上只畫頭）
      if (h) F.hand = [Math.round(d === 2 ? -h[0] : h[0]), Math.round(h[1])]; return F;
    };
    const get = (d, name, i) => { const k = d + name + '_' + i; return store[k] || (store[k] = make(d, name, i)); };
    get.cad = cad; get.size = Object.assign({ idle: NI, walk: NW, dash: NW }, Object.fromEntries(Object.entries(MOVES).map(([k, v]) => [k, v.length]))); return get;
  }
  // 用骨架畫的主角：RIGGED[角色]。回傳 { im, at: 腳底中心在圖上的位置, hand: 握武器的手（相對腳底中心，像素）, go, under: 武器畫在身體後面, chin: 頭頂到下巴多高 }
  const RIGGED = G.rigged = [hero(draw, WALK, DASH, [0.5, 0.3], 16.5)]; // 小龍女在 girl.js 加進來
  G.heroMove = (h, d, name, i) => RIGGED[h](d, name, i);
  G.rig = { Pen, penOf, AX, AY, TAU, R, lerp, clamp, mix, dim, ik, spike, hero, airOf }; // 給其他主角共用
  // 走路的格子照時間走，不照移動距離；衝刺換成小跑。同一個時間點呼叫好幾次（畫影子、畫人）結果一樣
  // 起步、停下、轉身：go 起步 → walk 走 → stop 停下 → idle 站；換方向先過 turn。回傳 [動作, 第幾格, 面向（沒寫就照主角的面向）]
  const GT = { m: 'idle', a: 0, wt: 0, last: 0, d: 0, nx: 0, ld: 3, map: '', x: 0, y: 0 }, SP = [0.045, 0.095, 0.145, 0.2, 0.26, 0.32], PH = 0.2;
  G.heroGait = (st, name, i) => {
    const p = st.p, s = GT, dt = clamp(st.t - s.last, 0, 0.1), d = p.dir, go = name === 'walk', cad = RIGGED[p.hero].cad[p.dash ? 1 : 0]; s.last = st.t; s.a += dt;
    const set = (m, a = 0) => { s.m = m; s.a = a; }, jump = s.map !== st.map || Math.hypot(p.x - s.x, p.y - s.y) > 20; s.map = st.map; s.x = p.x; s.y = p.y;
    if (jump || (!go && name !== 'idle')) { s.d = d; set(go ? 'walk' : name === 'idle' ? 'idle' : 'act'); s.wt = PH * cad; if (!go) return [name, i]; }
    if (d > 1) s.ld = d;
    if (go) {
      if (s.m === 'act') set('walk'); // 揮完棍子接著走：直接走
      if (s.d !== d && !p.dash && ((s.d ^ 1) === d || s.m !== 'idle')) { const f = s.d, half = (f ^ 1) === d; s.nx = s.m === 'idle' || s.m === 'go' ? 'go' : 'walk'; s.v = half ? 1 : d < 2 ? (f === 3 ? 2 : 3) : 2; s.mid = half ? (d > 1 ? 0 : s.ld) : d; set('turn', half ? 0 : 0.04); }
      else if (s.m === 'idle') set('go'); else if (s.m === 'stop') { if (s.a > 0.1) set('go'); else set('walk'); } // 才剛放開又按下去：接著走
      s.d = d;
      if (s.m === 'turn') { if (s.a < 0.04) return ['walkTurn', 0, s.mid]; if (s.a < 0.09) return ['walkTurn', s.v]; if (s.nx === 'go') set('go', 0.04); else { s.wt = 0.26 * cad; set('walk', 0.2); } }
      if (s.m === 'go') { if (s.a < 0.125 && !p.dash) return ['walkGo', s.a < 0.04 ? 0 : s.a < 0.083 ? 1 : 2]; s.wt = 0.9 * cad; set('walk', 0.125); }
      s.wt += dt; const w = Math.floor(s.wt / cad * NW) % NW; return [p.dash ? 'dash' : 'walk', w];
    }
    if (s.m === 'walk') { const q = s.wt / cad % 1; s.n = q > 0.7 || q < 0.2; set('stop', s.a < 0.16 ? 0.095 : 0); } else if (s.m === 'go' || s.m === 'turn') { s.n = false; set('stop', 0.095); }
    s.d = d; if (s.m === 'stop') { const k = SP.findIndex(v => s.a < v); if (k >= 0) return ['walkStop', (s.n ? 0 : 6) + k]; set('idle'); }
    return [name, i];
  };
  // 開場後趁空檔先畫好（主角的站立和走路 → 鎮上人物 → 主角的其他動作），第一次做某個動作時才不會頓一下（沒畫到的，用到時會馬上畫）
  G.warmHero = () => {
    const L = []; for (const n of ['idle', 'walk', 'npc', 'turn', 'walkGo', 'walkStop', 'walkTurn', 'atk', 'chg', 'chgw', 'dash', 'hurt', 'push', 'hold', 'fish', 'reel']) if (n === 'npc') L.push(...G.npcJobs); else if (n === 'turn') L.push(...G.npcTurnJobs); else for (let h = 0; h < 2; h++) for (let i = 0; i < RIGGED[h].size[n]; i++) for (let d = 0; d < 4; d++) L.push(() => G.heroMove(h, d, n, i));
    const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 40), go = q => { do { const a = L.shift(); if (!a) return; a(); } while (q && q.timeRemaining && q.timeRemaining() > 6); idle(go); }; setTimeout(() => idle(go), 300);
  };
})();

'use strict';
// 小龍女：骨架、動作表跟悟空共用（monkey.js 的 G.rig），這裡只有她的身材、衣服和頭
// 藍色雙丸子頭、分岔小龍角、粉紅髮帶、藍色大眼，白衣藍交領、寬袖、粉紅腰帶、藍裙、背上一把劍（拔出來時背上只剩劍鞘）
// 脖子要看得到、只露一點點（neck()）；側面站得直、頭在身體正上方
(function () {
  const { Pen, R, lerp, clamp, dim, ik, spike, hero, airOf: air } = G.rig;
  const B0 = { hs: 1.1, tl: 14.6, tw: 5.7, sw: 7.2, lu: 10.6, ll: 10.6, up: 3, lr: 2.5, au: 6.8, al: 6.4, ar: 2.3, hr: 2.5, nk: 2.6 };
  const WALK = Object.assign({}, B0, { lean: 0.22, fl: 2.1, fs: -1.8, st: 7.2, lift: 4.8, bob: 1, a0: -0.1, a1: 0.42, el: 0.62, hp: 0.3, mo: 0.45 }), DASH = Object.assign({}, B0, { lean: 0.26, fl: 2.5, fs: -4.7, st: 9.6, lift: 6.4, bob: 1.4, a0: -0.44, a1: 0.7, el: 1.25, hp: 1.1, mo: 0.62 });
  const HAIR = R('#182058 #2a3f94 #4266c8 #6c9aec #b4dcff'), FAIR = R('#b8685c #e29c80 #f9ccaa #ffe2c6 #fff3e4'), WHITE = R('#7c86b0 #aeb8d6 #dde4f2 #f6f8fd #ffffff'), SKY = R('#1c3a88 #2f64c0 #4a98e8 #7ec4f8 #c4e8ff'), PINK = R('#8a2c5c #c8587f #f08aa8 #ffb8c8 #ffe4ec'), HORN = R('#7e5a48 #b89474 #e6cda4 #f8ecd2 #fffdf4'),
    SHOE = R('#1c2248 #2c3768 #46568a #6a7cb0 #98a8d0'), GOLD = R('#8a4a14 #c47e1e #f0b430 #ffdc62 #fff4b8'), WOOD = R('#5a3418 #8a5a2c #c08c44 #e0b866 #f8e0a0'), TAS = R('#6a1020 #9a1a2a #d0303c #ee6050 #ff9a80'), SHEATH = R('#141c48 #22346e #35529a #5a7ec8 #90b0e8');
  const NECK = R('#b06a60 #d08c74 #eab694 #f8d0b0 #ffe6d0'), CAP = R('#2a3f94 #3753b2 #4266c8 #6c9aec #b4dcff'), HEM = R('#1838a8 #2450cc');
  const DK = '#1e1430', EK = { K: DK, W: '#ffffff', N: '#142a78', B: '#2a62cc', G: '#4a9cf4', C: '#9ce0ff', M: '#8a2c34', R: '#e2706a', T: '#fff8f0' };
  const near = { skin: FAIR, white: WHITE, sky: SKY, shoe: SHOE }, far = Object.fromEntries(Object.entries(near).map(([k, v]) => [k, dim(v, 0.86)])); far.white = R('#6a78aa #94a2cc #bcc8e4 #d4def2 #e6eefa');

  // ───── 頭 ─────
  // 照對話頭像（tools/faces/hero1.png）：睫毛往外翹、瀏海一片一片、雙丸子頭有亮光、分岔的小鹿角、蝴蝶結
  const EF = ['.KKKK', 'KKWNN', '.WWNN', '.WBNB', '.WGGB', '..CC.'], ES = ['KKKK', 'WNNK', 'WNN.', 'BNB.', 'GGB.', '.C..']; // 眼睛不要太大（Kenny 2026-12-27）
  const FE = { ouch: [['K....', '.KK..', '...KK', '.KK..', 'K....'], ['...K', '.KK.', 'K...', '.KK.', '...K']], happy: [['.....', '.KKK.', 'K...K', '.....'], ['....', '.KK.', 'K..K', '....']] };
  function horn(p, X, Y, S, x, y, q) { // 小鹿角：一根主幹，往外、往內各分一岔（q＝往哪一側斜）
    p.begin().chain([[X(x), Y(y)], [X(x + q * 0.7), Y(y - 3)], [X(x + q * 2), Y(y - 5)], [X(x + q * 2.2), Y(y - 8)]], S(1.35), S(0.75)).chain([[X(x + q * 0.7), Y(y - 2.8)], [X(x - q * 1), Y(y - 4)], [X(x - q * 1.2), Y(y - 5)]], S(0.85), S(0.6)).chain([[X(x + q * 2), Y(y - 5)], [X(x + q * 3.8), Y(y - 6.6)]], S(0.7), S(0.55)).fill(HORN, { r: 1.8, b: 0.08 });
  }
  function ribbon(p, x, y, dir, P, o, L) { // 髮帶：一節一節慢半拍
    const w = air(P), n = 7, Q = []; for (let i = 0; i < n; i++) { const k = i / (n - 1), wv = Math.sin(o.ph * 2 - k * 4.2) * 2.6 * k * (0.25 + w), sl = Math.sin(o.ph - k * 2.2) * 1.3 * k; Q.push(dir === 9 ? [x - L * k * (0.3 + 0.95 * w), y + L * (k * (1 - 0.95 * w) + k * k * 0.4 * w) + wv] : [x + dir * (2.6 * Math.sin(k * 2.2) + 1.5 * k * w) + sl, y + L * k * (1 - 0.15 * w) + wv * 0.3]); }
    p.begin().chain(Q, 1.2, 1.7).fill(PINK, { r: 1.8, b: 0.02 });
  }
  function head(p, d, cx, cy, P, o) {
    const s = B0.hs; cx = Math.round(cx); cy = Math.round(cy); const S = v => v * s, X = v => cx + v * s, Y = v => cy + v * s, w = air(P), lift = P.vy * 2 * w, sw = o.sway;
    const bun = (x, y, r, q = 1) => { p.begin().ell(X(x), Y(y), S(r), S(r * 0.95)).fill(HAIR, { r: S(r), b: -0.06 }); for (let i = 0; i < 6; i++) { const k = i / 5; p.px(X(x - q * r * (0.62 - 0.9 * k)), Y(y + r * (0.5 - 0.1 * k - 0.5 * k * k + 0.55 * k)), HAIR[1]); } p.px(X(x - r * 0.42), Y(y - r * 0.5), WHITE[3]); p.px(X(x - r * 0.42) + 1, Y(y - r * 0.5), WHITE[3]); p.px(X(x - r * 0.42) - 1, Y(y - r * 0.5) + 1, HAIR[4]); };
    const knot = (x, y, q) => { const kx = Math.round(X(x)), ky = Math.round(Y(y)); p.begin().ell(kx + q * 3 + 0.5, ky + 2.5, 2.7, 2, q * 0.55).fill(PINK, { r: 1.6, b: 0.14 }); p.px(kx + q * 3, ky + 2, PINK[0]); p.px(kx + q * 4, ky + 3, PINK[0]); p.begin().ell(kx + 0.5, ky + 0.5, 1.9, 1.5).fill(PINK, { r: 1.8, b: 0, edge: 0.6 }); }; // 蝴蝶結

    const hair = (face, r, b, more) => { const cut = new Set(p.begin().poly(face).L.slice()); if (d === 2) p.begin().ell(X(-0.8), Y(-1.7), S(10.1), S(10.1)); else p.begin().ell(X(0), Y(-1), S(10.9), S(10.7)); if (more) p.poly(more); p.L = p.L.filter(i => { if (!cut.has(i)) return true; p.m[i] = 0; return false; }); p.fill(CAP, { r, b }); };
    const brow = (x, y, n) => { for (let i = 0; i < n; i++) p.px(x + i, y, HAIR[1]); };
    if (d === 2) {
      ribbon(p, X(-8.4), Y(-8.4), 9, P, o, S(12));
      const tip = (x, y, k) => [X(x - w * 2.6 * k + sw * 0.5 * k), Y(y + lift * k)]; [[-6.6, 3, 3.6, -9, 9.6, 1], [-3.6, 4, 3.8, -5 + w * 2.4, 10.6, 0.8]].forEach(q => { const t = tip(q[3], q[4], q[5]); spike(p, X(q[0]), Y(q[1]), S(q[2]), t[0], t[1], HAIR, { b: -0.16 }); });
      p.begin().ell(X(-2.4), Y(-1.6), S(8.6), S(9.8)).fill(HAIR, { r: S(8), b: -0.02 });
      p.begin().poly([[X(2), Y(-7)], [X(8), Y(-5)], [X(8.7), Y(-0.5)], [X(8.5), Y(1.4)], [X(9.7), Y(2.6)], [X(8.6), Y(3.5)], [X(8.2), Y(4.8)], [X(8), Y(6)], [X(7), Y(7.2)], [X(5.4), Y(7.8)], [X(2.8), Y(7.8)], [X(0.9), Y(7)], [X(-0.6), Y(5.4)], [X(-1.4), Y(4)], [X(-2), Y(-5)]]).fill(FAIR, { r: S(3.4), b: 0.2, k: 0.45, edge: 0.62 });
      const ex = X(3.6), ey = Y(-1.2); if (o.blink) for (let i = 0; i < 3; i++) p.px(ex + 1 + i, ey + 4, DK); else if (FE[o.face]) p.stamp(ex, ey, FE[o.face][1], EK); else p.stamp(ex + 1, ey, ES, EK);
      if (!o.face) { p.px(X(6.2), Y(5.4), '#c8685c'); p.px(X(6.2) - 1, Y(5.4), '#c8786a'); p.px(X(6.2) - 2, Y(5.4) - 1, '#eab49c'); } if (o.face) p.stamp(X(6.9) - 2, Y(4.8), o.face === 'happy' ? ['MMM', '.R.'] : ['.MM', '.RM', '.M.'], EK); for (let i = 0; i < 2; i++) p.px(X(3.2) + i, Y(4.4), '#f8b8b0');
      hair([[X(-0.8), Y(14)], [X(-0.6), Y(0)], [X(1), Y(-3.4)], [X(2.6), Y(-1.2)], [X(4.4), Y(-3.6)], [X(6.2), Y(-1.8)], [X(7.6), Y(-3.4)], [X(9.4), Y(-2.2)], [X(16), Y(-1.4)], [X(16), Y(14)]], S(3.6), 0, [[X(3), Y(-10)], [X(7.4), Y(-8)], [X(9.3), Y(-4.8)], [X(9.4), Y(-2 + lift * 0.3)], [X(8), Y(-3.6)], [X(3), Y(-3.6)]]);
      { const q = tip(-0.8, 9.6, 0.7); spike(p, X(-0.6), Y(-2), S(2), q[0], q[1], HAIR, { b: 0, edge: 0.7 }); } bun(-6.8, -10.2, 5);
      [[-0.6, 3], [4, 3]].forEach(q => { for (let i = 0; i < q[1]; i++) p.px(X(q[0]) + i, Y(-6.4), HAIR[4]); }); [[2, -7.4, 2.6, -3.8], [5.6, -7, 6.4, -3.6]].forEach(q => { for (let i = 0; i <= 5; i++) p.px(lerp(X(q[0]), X(q[2]), i / 5), lerp(Y(q[1]), Y(q[3]), i / 5), HAIR[1]); });
      horn(p, X, Y, S, 3.6, -9.8, 1); horn(p, X, Y, S, -0.8, -10.2, -1); knot(-4.6, -6.2, -1); return;
    }
    const back = d === 1;
    [-1, 1].forEach(q => { ribbon(p, X(q * 11), Y(-6.6), q, P, o, S(11.5)); });
    const tip = (x, y, k) => [X(x + sw * k), Y(y + lift * k)], locks = (L, o2) => L.forEach(q => { const t = tip(q[3], q[4], q[5]); spike(p, X(q[0]), Y(q[1]), S(q[2]), t[0], t[1], HAIR, o2); });
    locks([[-7.6, 4, 3.6, -10, 10.4, 0.9], [7.6, 4, 3.6, 10, 10.4, 0.9]], { b: -0.14 });
    if (back) {
      hair([[X(20), Y(20)], [X(21), Y(20)], [X(21), Y(21)]], S(7), -0.05);
      locks([[-4.6, 5, 3.6, -5.6, 10.4, 0.7], [4.6, 5, 3.6, 5.6, 10.4, 0.7], [0, 6, 3.6, 0, 11, 0.7]], { b: -0.06, edge: 0.8 });
      [[-7, -2, -7.6, 6], [-3.4, 1, -3.8, 8], [0.4, -9, 0, 7], [3.8, 1, 4.2, 8], [7.2, -2, 7.8, 6]].forEach(q => { for (let i = 0; i <= 10; i++) p.px(lerp(X(q[0]), X(q[2]), i / 10), lerp(Y(q[1]), Y(q[3]), i / 10), HAIR[1]); });
    } else {
      p.begin().poly([[X(-8.6), Y(-6)], [X(-8.6), Y(1.4)], [X(-7.5), Y(5.4)], [X(-3.9), Y(8.9)], [X(-0.6), Y(10)], [X(0.6), Y(10)], [X(3.9), Y(8.9)], [X(7.5), Y(5.4)], [X(8.6), Y(1.4)], [X(8.6), Y(-6)]]).fill(FAIR, { r: S(4), b: 0.17, k: 0.5, edge: 0.62 });
      const ey = Y(-1), el = Math.round(X(-4.3) - 2.5), er = 2 * cx - el - 4;
      if (o.blink) for (let i = 0; i < 4; i++) { p.px(el + 1 + i, ey + 4, DK); p.px(er + i, ey + 4, DK); } else { const Q = FE[o.face] ? FE[o.face][0] : 0; p.stamp(el, ey, Q || EF, EK); p.stamp(er, ey, Q || EF, EK, true); }
      p.px(cx, Y(4), '#dc9478'); if (o.face) p.stamp(cx - 2, Y(5.8), o.face === 'happy' ? ['MMMMM', 'MTTTM', '.RRR.'] : ['.MMM.', 'MRRRM', '.MMM.'], EK); else { for (let i = -1; i <= 1; i++) p.px(cx + i, Y(6.4), '#b0524e'); p.px(cx - 2, Y(6.4) - 1, '#d08878'); p.px(cx + 2, Y(6.4) - 1, '#d08878'); }
      [-1, 1].forEach(q => { for (let i = 0; i < 3; i++) p.px(X(q * 6) - q * i, Y(4.6), '#f4a89c'); for (let i = 0; i < 2; i++) p.px(X(q * 5.6) - q * i, Y(4.6) + 1, '#f8b8ac'); });
      hair([[X(-7.4), Y(14)], [X(-7.8), Y(1.6)], [X(-6.6), Y(-3.4)], [X(-4.9), Y(-1.2)], [X(-3), Y(-5)], [X(-1.2), Y(-2)], [X(-0.9), Y(-3.4)], [X(0.4 + sw * 0.3), Y(0.6)], [X(1.9), Y(-4.6)], [X(3.8), Y(-1.4)], [X(5), Y(-4)], [X(6.4), Y(-1)], [X(7), Y(-3)], [X(7.8), Y(1.6)], [X(7.4), Y(14)]], S(3.6), 0);
      locks([[-9.2, -1, 2.3, -9, 11.2, 0.6], [9.2, -1, 2.3, 9, 11.2, 0.6]], { b: 0.02 });
      brow(el + 1, ey - 2, 3); brow(er, ey - 2, 3); [[-2.6, -8.4, -3.2, -5, 1], [-6, -7, -7, -3.4, 0], [1.6, -8.4, 1.8, -4.6, 1], [4.6, -7.8, 5.2, -4.4, 0], [-4.4, -4.8, -5, -2.4, 3], [0.1, -5, 0.2, -1.4, 3], [3.4, -4.8, 3.8, -2.8, 3]].forEach(q => { for (let i = 0; i <= 5; i++) p.px(lerp(X(q[0]), X(q[2]), i / 5), lerp(Y(q[1]), Y(q[3]), i / 5), HAIR[q[4]]); });
    }
    bun(-9.9, -9.8, 5.1); bun(9.9, -9.8, 5.1, -1);
    if (!back) [[-5.4, 3], [-1.6, 4], [3, 3]].forEach(q => { for (let i = 0; i < q[1]; i++) { p.px(X(q[0]) + i, Y(-6.6), HAIR[4]); if (i) p.px(X(q[0]) + i - 1, Y(-6.6) + 1, HAIR[3]); } });
    horn(p, X, Y, S, -4.2, -9.8, -1); horn(p, X, Y, S, 4.2, -9.8, 1); knot(-7.6, -5.8, -1); knot(7.6, -5.8, 1);
  }

  // ───── 手腳 ─────
  function legSide(p, C, B, hx, hy, ft) {
    const a = ft[2], [K, A] = ik(hx, hy, ft[0] - Math.sin(Math.max(0, a)) * 1.2, -3 + ft[1], B.lu, B.ll, 1), r = B.lr, c = Math.cos(a), s = Math.sin(a), L = 3.9;
    p.begin().cap(hx, hy, r, K[0], K[1], r * 0.9).cap(K[0], K[1], r * 0.9, A[0], A[1], r * 0.74).fill(C.skin, { r, b: -0.02 });
    p.begin().cap(A[0] - c * 1.2, A[1] + 1.2 - s * 1.2, 1.9, A[0] + c * L * 0.8, A[1] + 1.5 + s * L * 0.8, 1.6).cap(A[0], A[1] - 0.6, r * 0.9, A[0], A[1] + 0.6, r).fill(C.shoe, { r: 2.4, b: 0.06 });
  }
  const armSide = (p, C, B, sx, sy, g) => { const u = g[0], f = u + g[1], ex = sx + Math.sin(u) * B.au, ey = sy + Math.cos(u) * B.au; armDraw(p, C, B, sx, sy, ex, ey, ex + Math.sin(f) * B.al, ey + Math.cos(f) * B.al); };
  const armTo = (p, C, B, sx, sy, T, dir, k = 1) => { const [E, A] = ik(sx, sy, T[0], T[1], B.au * k, B.al * k, dir); armDraw(p, C, B, sx, sy, E[0], E[1], A[0], A[1]); return A; };
  function armDraw(p, C, B, sx, sy, ex, ey, hx, hy) { // 寬袖：越靠手越寬，袖口一圈藍，露出小小的手
    const r = B.ar, q = k => [lerp(ex, hx, k), lerp(ey, hy, k)], a = q(0.26), b = q(0.5);
    p.begin().ell(hx, hy, B.hr, B.hr).fill(C.skin, { r: B.hr, b: 0.06 });
    p.begin().cap(ex, ey, r * 1.3, b[0], b[1], r * 1.62).fill(C.sky, { r, b: 0.04, edge: 0.8 });
    p.begin().cap(sx, sy, r * 1.4, ex, ey, r * 1.34).cap(ex, ey, r * 1.34, a[0], a[1], r * 1.55).fill(C.white, { r: r * 1.3, edge: 0.75 });
  }
  function hilt(p, x0, y0, x1, y1, P, o) { // 背上的劍柄：護手、纏繩、圓頭、紅色劍穗
    const w = air(P), Q = []; for (let i = 0; i < 5; i++) { const k = i / 4; Q.push([x1 + 1 + Math.sin(o.ph - k * 2) * 1.2 * k - w * 3 * k * (x1 < x0 ? -1 : 1) * (x1 < x0 ? -1 : 0), y1 + 1 + 8.5 * k]); }
    p.begin().chain(Q, 0.9, 1.6).fill(TAS, { r: 1.6 }); p.begin().cap(x0, y0, 1.7, x1, y1, 1.4).fill(WOOD, { r: 1.7, b: 0.06 }); p.begin().ell(x1, y1, 1.9, 1.9).fill(GOLD, { r: 1.8, b: 0.08 });
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); p.begin().cap(x0 - dy / l * 3, y0 + dx / l * 3, 1.2, x0 + dy / l * 3, y0 - dx / l * 3, 1.2).fill(GOLD, { r: 1.4, b: 0.06 });
  }
  function tails(p, x, y, dir, P, o) { // 腰帶垂下來的兩條
    const w = air(P); [1, 0].forEach(j => { const Q = [], n = 7, L = j ? 9 : 11.5; for (let i = 0; i < n; i++) { const k = i / (n - 1), wv = Math.sin(o.ph * 2 - k * 3.6 - j) * 1.8 * k * (0.2 + 0.8 * w), sl = Math.sin(o.ph - k * 2 - j) * 1.3 * k; Q.push(dir ? [x - L * k * (0.2 + 0.7 * w), y + L * k * (0.95 - 0.45 * w) + wv] : [x + (j ? 1.6 : -1.2) + (j ? 1.6 : -1.4) * k + sl * (0.5 + w), y + L * k * (1 - 0.15 * w)]); }
      p.begin().chain(Q, 1.1, 1.6).fill(j ? dim(PINK, 0.86) : PINK, { r: 1.8 }); });
  }
  function skirt(p, L, Rr, y0, xl, xr, y1, o, w, side) { // 裙子：下襬有波浪，最下面一圈深藍，上面幾朵白雲
    const n = 8, Z = [[L, y0], [Rr, y0]], hem = x => { const k = (x - xl) / (xr - xl || 1); return y1 + Math.sin(o.ph * 2 + k * 5) * 0.7 * w + (side ? (k - 0.5) * 1.2 * w : 0) - Math.pow(Math.abs(k - 0.5) * 2, 2) * 1.4; };
    for (let i = 0; i <= n; i++) { const x = lerp(xr, xl, i / n); Z.push([x, hem(x) + (i % 2 ? 0.5 : -0.3)]); }
    p.begin().poly(Z).fill(SKY, { r: 4.4, b: 0.06, paint: (x, y) => y > hem(x) - 3.4 ? HEM[y > hem(x) - 1.6 ? 0 : 1] : null });
    for (let k = 1; k < 4; k++) { const x = Math.round(lerp(xl, xr, k / 4)), y = Math.round(hem(x) - 5.4 + (k % 2)); p.px(x, y, WHITE[2]); p.px(x + 1, y, WHITE[3]); p.px(x + 1, y - 1, WHITE[2]); p.px(x + 2, y, WHITE[1]); }
  }

  // ───── 整個人 ─────
  const low = /^(walk|dash|chgw)/; // 側面走動時頭髮往後飄、後頸露出來，脖子看起來會變長：頭往下收 1 點（頭髮飄多少就收多少）
  const neck = (ty, chin, cy) => clamp(cy, ty - chin * B0.hs - 1.7, ty - chin * B0.hs - 0.8); // 脖子露出來的長度固定在一點點：不縮進肩膀，也不會太長
  function draw(d, B, P, o) {
    const p = new Pen(), C = near, F = far, legH = B.lu + B.ll + 2.1, hy = -legH - P.up, w = P.wind, drawn = o.act === 'atk' || o.act === 'chg' || o.act === 'chgw'; o = Object.assign({ ph: 0, sway: 0, blink: false }, o);
    if (d === 2) {
      B = Object.assign({}, B, { ar: B.ar * 0.86, lr: B.lr * 0.88 }); const calm = /^(idle|walk|dash|chg)/.test(o.act), hx = P.hip != null ? P.hip : B.hp * w / B.mo, le = P.lean * (low.test(o.act) ? 1 : calm ? 0.45 : 0.85), tx = hx + Math.sin(le) * B.tl, ty = hy - Math.cos(le) * B.tl, sy = ty + 3.4, sx = tx - 0.7, r = B.tw * 0.75, N = P.near[0], FX = P.far[0];
      tails(p, hx - r, hy - 2, -1, P, o); if (!drawn) hilt(p, tx - 7.4, ty + 4.6, tx - 16, ty - 2.4, P, o);
      if (P.hF) { const A = armTo(p, F, B, sx + 1, sy, P.hF, -1, P.reach || 1); if (P.under) p.hand = A; } else armSide(p, F, B, sx + 1, sy, P.aF);
      legSide(p, F, B, hx + 0.6, hy, P.far); legSide(p, C, B, hx - 0.4, hy, P.near);
      skirt(p, hx - r * 0.98, hx + r * 0.98, hy - 3.4, hx - r * 1.75 - w * 2.2 + Math.min(0, N, FX) * 0.3, hx + r * 1.7 + Math.max(0, N, FX) * 0.32, hy + 10.8, o, w, 1);
      p.begin().cap(tx - 0.2, ty + 2, 2.3, tx + 0.2 + (P.hdx || 0) * 0.6 + le * 5, ty - 5, 2.1).fill(NECK, { r: 3, b: 0.12 });
      p.begin().poly([[tx - r * 0.7, ty + 1], [tx + r * 0.5, ty + 0.4], [tx + r * 1.12, ty + 4.6], [tx + r * 1.08, ty + 6.4], [lerp(tx, hx, 0.75) + r * 0.86, lerp(ty, hy, 0.72)], [hx + r * 0.86, hy - 1.6], [hx - r * 0.9, hy - 1.6], [hx - r * 0.8, hy - 5], [tx - r * 0.98, ty + 5]], true).fill(WHITE, { r: r * 0.95, b: 0.04 });
      p.begin().chain([[tx + r * 0.3, ty + 0.8], [tx + r * 0.95, ty + 5], [tx + r * 0.7, ty + 7.6]], 1.1, 1).fill(SKY, { r: 1.4, b: 0.06, edge: 0.8 });
      { const tl = le * r * 0.7; p.begin().chain([[hx - r * 0.95, hy - 3 - tl], [hx + r * 0.95, hy - 3 + tl]], 1.7, 1.7).fill(PINK, { r: 1.8, b: 0.06 }); }
      head(p, 2, tx + (P.hdx || 0) - 0.9 + le * 7, (low.test(o.act) ? clamp(w / 0.4, 0, 1) : 0) + neck(ty - 1.1, 8.9, ty - 10 * B.hs - 0.4 + B.nk - B.up + le * 3 - (P.lag - P.up) * 0.7 + (P.hdy || 0)), P, o);
      if (P.hN) { const A = armTo(p, C, B, sx - 0.4, sy, P.hN, -1, P.reach || 1); if (!P.under) p.hand = A; } else armSide(p, C, B, sx - 0.4, sy, P.aN); return p;
    }
    const back = d === 1, sgn = back ? -1 : 1, sway = P.turn * 1.1 * w, hx = sway * 0.7 + (P.tw || 0) * 0.45 * sgn, tx = sway * 1.3 + (P.tw || 0) * sgn, ty = hy - B.tl + 0.5 + (P.fl || 0) * (back ? -0.45 : 1), r = B.tw, tilt = P.turn * w * 0.9 + (P.ti || 0) * sgn, HD = back ? P.bk : P.fr;
    let wide = 0; const leg = (q, ft) => {
      const fw = (ft[0] - (P.fs || 0)) / B.st, li = -ft[1], lx = q * (B.lr + 0.5 + (P.sp || 0)), fx = lx * (1.3 - 0.48 * w) + sway * 0.4, dep = back ? -fw : fw, fy = -3 + w * dep * 1.32 - li * (dep > 0 ? 0.62 : 0.78), behind = dep < 0, K = [hx + lx, lerp(hy, fy, 0.5)], D = behind && li > 3 ? F : C, r0 = B.lr; wide = Math.max(wide, Math.abs(fx));
      p.begin().cap(K[0], K[1], r0 * 0.92, fx, fy, r0 * 0.8).fill(D.skin, { r: r0 }); p.begin().ell(fx + q * 0.4, fy + 1.1 + (back ? -0.06 : 0.3) * (li > 2 ? 0.2 : 1), r0 * 1.15, 2.2 + (li > 2 && behind === back ? 0.6 : 0)).cap(fx, fy - 0.8, r0 * 0.9, fx, fy + 0.6, r0).fill(D.shoe, { r: 2.4, b: 0.04 });
    };
    const arm = (q, side, pre) => {
      const sx = tx + q * (B.sw - 1.2), sy = ty + 3.6 + q * tilt, main = side < 0;
      if (HD && (main || HD[1])) { const T = main ? HD[0] : HD[1]; if (pre !== back) return; const A = armTo(p, C, B, sx, sy, T, T[1] < ty + 1 ? -q : q, P.reach || 1); if (main) p.hand = A; return; }
      const s = P.turn * side * w, A = back ? -s : s, ex = sx + q * (2.6 + 0.3 * w), ey = sy + B.au * (0.92 - 0.22 * w * Math.abs(s)); if ((A >= 0) === pre) return;
      armDraw(p, A < -0.2 && w > 0.5 ? F : C, B, sx, sy, ex, ey, lerp(ex + q * (0.2 - (1 - w)), ex - q * 4.2, w * clamp(A * 0.5 + 0.5, 0, 1)), lerp(ey + B.al * 0.95, ey + (A > 0 ? 1.6 : 2.2) - Math.abs(A) * 1.5, w * (A > 0 ? 0.92 : 0.8)));
    };
    const up = o.act === 'hold' && !back; const arms = pre => { arm(-sgn, -1, pre); arm(sgn, 1, pre); };
    if (!back && !drawn) hilt(p, tx + 11, ty + 2.6, tx + 19, ty - 4.4, P, o);
    if (!up) arms(true); [[-sgn, P.near], [sgn, P.far]].sort((a, b) => (a[1][0] - b[1][0]) * sgn).forEach(l => leg(l[0], l[1]));
    { const q = Math.max(r * 1.92 + w * 0.6, wide + 3), z = P.turn * w * 0.9; skirt(p, hx - r * 0.98, hx + r * 0.98, hy - 3.4, hx - q + z, hx + q + z, hy + 11.4, o, w, 0); }
    p.begin().cap(tx, ty + 2, 2.5, tx, ty - 5, 2.3).fill(NECK, { r: 3, b: 0.12 });
    p.begin().poly([[tx - B.sw * 0.55, ty + 0.6], [tx + B.sw * 0.55, ty + 0.6], [tx + B.sw * 0.98, ty + 3.4 + tilt], [hx + r * 0.84, hy - 5], [hx + r * 0.92, hy - 1.6], [hx - r * 0.92, hy - 1.6], [hx - r * 0.84, hy - 5], [tx - B.sw * 0.98, ty + 3.4 - tilt]], true).fill(WHITE, { r: r * 0.95, b: 0.04 });
    if (!back) { p.begin().poly([[tx - 3, ty - 1], [tx + 3, ty - 1], [tx + 0.2, ty + 4.6]]).fill(NECK, { r: 3, b: 0.1, edge: 0 }); p.begin().chain([[tx - 4.4, ty + 0.8], [tx + 0.6, ty + 7.6]], 1.4, 1.2).fill(SKY, { r: 1.4, b: 0, edge: 0.8 }); p.begin().chain([[tx + 4.4, ty + 0.8], [tx - 1, ty + 7.6]], 1.4, 1.2).fill(SKY, { r: 1.4, b: 0.08, edge: 0.8 }); }
    p.begin().chain([[hx - r * 0.92, hy - 3], [hx + r * 0.92, hy - 3]], 1.7, 1.7).fill(PINK, { r: 1.8, b: 0.06 }); if (!back) { tails(p, hx - 2.4, hy - 2.4, 0, P, o); p.begin().ell(hx - 2.4, hy - 3, 1.9, 1.7).fill(PINK, { r: 1.8, b: 0.14 }); }
    if (back) { [-1, 1].forEach(q => p.begin().ell(hx + q * 2.6, hy - 3.2, 2.7, 2.1, q * 0.3).fill(PINK, { r: 2, b: 0.04 })); tails(p, hx, hy - 2, 0, P, o); p.begin().ell(hx, hy - 3, 1.5, 1.5).fill(PINK, { r: 1.6, b: 0.14 });
      p.begin().cap(tx - 7.6, hy + 1, 1.9, tx + 8.6, ty + 3.4, 2.1).fill(SHEATH, { r: 2, b: 0.06 }); p.begin().ell(tx - 7.9, hy + 1.2, 1.7, 1.7).fill(GOLD, { r: 1.6 }); if (!drawn) hilt(p, tx + 11, ty + 2.6, tx + 19, ty - 4.4, P, o); }
    if (!up) arms(false);
    head(p, d, tx + sway * 0.35 + (P.hdx || 0) * 0.5 * sgn, (!back && low.test(o.act) ? 1 : 0) + neck(ty, 10.2, ty + (P.hdy || 0) - 10 * B.hs - 0.2 + 1.6 - B.up + w * 0.6 - (P.lag - P.up) * 0.7), P, o);
    if (up) [-1, 1].forEach(q => armTo(p, C, B, tx + q * (B.sw - 1), ty + 4, [tx + q * 15, ty - 7.5 - B.up * 0.7 - (P.up || 0) * 0.3], q, 1.05)); return p;
  }
  G.rigged[1] = hero(draw, WALK, DASH, [0.46, 0.28], 19.5);
})();

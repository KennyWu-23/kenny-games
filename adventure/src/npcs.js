// 鎮上六位人物：用主角的骨架畫筆（monkey.js 的 G.rig）畫，比例跟主角一樣，造型照對話頭像（faces.js）
// 每人 32 格一輪（每秒 8 格）：全身跟著呼吸起伏，中間有一段自己的小動作（捋鬍子、晃菜籃、拉彈弓、撥算盤、茶壺冒煙、釣竿上下晃）
// 講話時會轉向主角：土地公、村民、彈弓屋老闆、老漁翁有側面和背面（sd、bk）；掌櫃和老闆娘永遠隔著櫃台、主角只會在正下方，所以只有正面
// G.npc(誰, 秒數, 方向 0下 1上 2左 3右) 回傳 { im 圖, at 腳底在圖上的位置 }；圖自己打好光，不用再經過 paint.js。第一次畫每格約幾毫秒，開場前由 G.warmHero 先畫好
(function () {
  const { Pen, TAU, R, lerp, clamp, dim, ik, spike } = G.rig, N = 32, DK = '#1e1220', sin = Math.sin, cos = Math.cos;
  const FAIR = R('#b8685c #e29c80 #f9ccaa #ffe2c6 #fff3e4'), TAN = R('#7e4030 #ae6a48 #d89a68 #eebb8a #ffdcb4'), OLD = R('#9a5444 #cc845e #efba90 #fbd8b4 #ffeed8'), SNOW = R('#8088a8 #b0b6ce #dadeec #f2f4fa #ffffff'), GOLD = R('#8a4a14 #c47e1e #f0b430 #ffdc62 #fff4b8'),
    RED = R('#5e1018 #96221f #cc3c2c #ec6a48 #ffa884'), YEL = R('#80500e #ba7c18 #e8ae2c #fad25c #fff2a4'), BLUE = R('#1c3478 #2f56a8 #4a7ed2 #78aaf0 #b4d8ff'), NAVY = R('#141e4c #22367a #34529e #5078c4 #82a6e6'), GREEN = R('#0e4a24 #1c7436 #34a04c #68cc70 #acf0a0'), CREAM = R('#a08858 #cfb888 #efe0ba #fbf2d8 #ffffff'),
    VIO = R('#26144e #42247c #663cac #8e64d4 #bc9af4'), TEAL = R('#0c4440 #1a6a60 #2e9482 #58bca2 #98e4c8'), PINK = R('#6a2040 #a03c60 #d06488 #ee94ac #ffc8d4'), ROSE = R('#541a34 #7e2c4c #a84668 #cc6c88 #eca0b0'), STRAW = R('#7a5420 #ac8038 #d8b060 #f0d088 #fff0bc'), BROWN = R('#3e2818 #64442a #8a6644 #b08c62 #d6b88c'), SLATE = R('#2c3648 #46546a #687a90 #92a6ba #c0d2e0'),
    WOOD = R('#3a2014 #5e3820 #86562e #ac7a46 #d4a870'), SHOE = R('#140e12 #2a2024 #42343a #62525a #8a7a82'), HBR = R('#2a160e #4a2a1a #6e4428 #96663c #c0905c'), HBK = R('#120c14 #241a24 #3a2c38 #58465a #80708a'), GOURD = R('#8a4410 #c06c1c #e89a34 #fcc468 #ffe8a8'), LEAF = R('#1e5420 #357a2c #5aa840 #8cd060 #c8f090'), POT = R('#7a86a8 #b0bcd4 #e0e6f2 #f8faff #ffffff');
  const pulse = (i, a, b) => { const u = clamp((i - a) / (b - a), 0, 1); return sin(u * Math.PI) ** 0.7 || 0; }; // 小動作：a～b 格之間，由 0 到 1 再回到 0

  // ───── 共用的身體零件 ─────
  const EYE = { K: DK, W: '#ffffff', B: '#8a4e1c', G: '#d08a34', M: '#8a2c34', R: '#e2706a', T: '#fffaf0' };
  const E = { dot: ['.KKK.', 'KKKKK', 'KWBKK', 'KBBGK', '.BGG.'], bold: ['KKKKK', '.WKKK', '.WBKK', '.BBGK', '..GG.'] };
  const arc = (p, x, y, q) => { [[-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1]].forEach(v => p.px(x + v[0], y + v[1], DK)); p.px(x - q * 3, y + 2, DK); };
  function limb(p, S, H, q, sx, sy, T, au, al, r, k = 1, bend) { // 手臂：袖子越靠手越寬（k），先畫手再畫袖口
    const [e, a] = ik(sx, sy, T[0], T[1], au, al, bend == null ? q : bend), m = [lerp(e[0], a[0], 0.52), lerp(e[1], a[1], 0.52)];
    p.begin().ell(a[0], a[1], 2.5, 2.4).fill(H, { r: 2.4, b: 0.06 }); p.begin().cap(sx, sy, r * 1.3, e[0], e[1], r * 1.22).cap(e[0], e[1], r * 1.22, m[0], m[1], r * 1.22 * k).fill(S, { r: r * 1.3, edge: 0.72 }); return a;
  }
  const hand = (p, H, a) => p.begin().ell(a[0], a[1], 2.5, 2.4).fill(H, { r: 2.4, b: 0.08 });

  // 一個人：o＝造型。hs 頭的大小、tl 身體長、tw 腰、sw 肩、ll 腿長、neck 脖子、hem 裙襬或袍子的寬度和離地高度
  function person(o, i, back) {
    const p = new Pen(), a = i / 16 * TAU, up = sin(a) * 0.62 - 0.3, lag = sin(a - 0.7) * 0.62 - 0.3, sway = sin(i / N * TAU) * 0.55, s = o.hs, hy = -o.ll - up, hx = sway * 0.4, tx = sway, ty = hy - o.tl, r = o.tw;
    const c = { p, i, a, up, sway, hx, hy, tx, ty, r, o, s, sh: q => [tx + q * (o.sw - 1.2), ty + 3.6], blink: i === 12 || i === 27, wv: k => sin(a - k) };
    if (o.back) o.back(c); if (back) o.arms(c); // 背面：手和手上的東西在身體前面，先畫、被身體擋住
    for (const q of [-1, 1]) { const lx = q * (o.lr + 0.7 + (o.sp || 0)); // 腳
      p.begin().cap(hx + lx, hy, o.lr, lx * 1.12, -4, o.lr * 0.82).fill(o.leg, { r: o.lr }); if (o.calf) p.begin().cap(lx * 1.1, -8, o.lr * 0.84, lx * 1.12, -3.4, o.lr * 0.76).fill(o.skin, { r: o.lr });
      const w = o.lr * (o.foot || 1.16), fx = lx * 1.14 + q * 0.3; p.begin().poly([[fx - w, 0], [fx - w, -2], [fx - w * 0.7, -3.8], [fx + w * 0.7, -3.8], [fx + w, -2], [fx + w, 0]]).fill(o.shoe, { r: 2.4, b: 0.06 }); }
    if (o.hem) { const [w, y1, C] = o.hem, n = 8, Z = [[hx - r * 0.96, hy - 3], [hx + r * 0.96, hy - 3]], Y = x => -y1 - Math.pow(Math.abs(x) / w, 2) * 1.4 + sin(a - x * 0.25) * 0.35; for (let k = 0; k <= n; k++) { const x = lerp(w, -w, k / n); Z.push([x + sway * -0.5, Y(x)]); }
      p.begin().poly(Z).fill(C, { r: 5, paint: o.trim ? (x, y) => y > Y(x) - 2.2 ? o.trim : null : null }); if (o.folds) for (const f of o.folds) for (let y = hy + 3; y < -y1 - 3; y++) p.px(lerp(hx, 0, 0.5) + f * lerp(0.7, 1.1, (y - hy) / -hy), y, C[1]); }
    else p.begin().poly([[hx - r * 0.95, hy - 3], [hx + r * 0.95, hy - 3], [hx + r * 1.04, hy + 2.6], [hx + 1.2, hy + 3.4], [hx - 1.2, hy + 3.4], [hx - r * 1.04, hy + 2.6]]).fill(o.leg, { r: 4 });
    if (!o.noNeck) p.begin().cap(tx, ty + 2, 2.6, tx, ty - 5, 2.4).fill(o.skin, { r: 3, b: -0.02 });
    p.begin().poly([[tx - o.sw * 0.56, ty + 0.6], [tx + o.sw * 0.56, ty + 0.6], [tx + o.sw, ty + 3.6], [hx + r * (o.belly || 0.9), hy - 5], [hx + r * 0.96, hy - 1.4], [hx - r * 0.96, hy - 1.4], [hx - r * (o.belly || 0.9), hy - 5], [tx - o.sw, ty + 3.6]], true).fill(o.top, { r: r, b: 0.04 });
    if (!o.noNeck && !back) p.begin().poly([[tx - 2.7, ty - 1], [tx + 2.7, ty - 1], [tx, ty + 3.6]]).fill(o.skin, { r: 3, b: 0.04, edge: 0 });
    if (back) { if (o.bk.outfit) o.bk.outfit(c); } else if (o.outfit) o.outfit(c); if (o.sash) p.begin().chain([[hx - r * 0.96, hy - (o.sy || 1.8)], [hx + r * 0.96, hy - (o.sy || 1.8)]], 1.6, 1.6).fill(o.sash, { r: 1.7, b: o.sy ? 0.2 : 0.06 }); if (o.armsBack) o.armsBack(c);
    // 頭：中心 (0,0)、半徑約 10，下巴在 10；比身體慢一點起伏
    const cx = Math.round(tx + sway * 0.3), cy = Math.round(ty - (o.chin || 10) * s - o.neck - (lag - up) * 0.6), X = v => cx + v * s, Y = v => cy + v * s, S = v => v * s; Object.assign(c, { cx, cy, X, Y, S });
    if (back) { o.bk.head(c); return p; } if (o.hairBack) o.hairBack(c);
    const f = o.fw || 8.8; p.begin().poly([[X(-f), Y(-6)], [X(-f - 0.2), Y(1.6)], [X(-f + 1.8), Y(6.4)], [X(-3.2), Y(9.5)], [cx, Y(10)], [X(3.2), Y(9.5)], [X(f - 1.8), Y(6.4)], [X(f + 0.2), Y(1.6)], [X(f), Y(-6)]]).fill(o.skin, { r: S(4), b: 0.15, k: 0.5, edge: 0.62 });
    if (o.ears) for (const q of [-1, 1]) p.begin().ell(X(q * (f + 0.5)), Y(1.4), S(1.9 * o.ears), S(2.5 * o.ears)).fill(o.skin, { r: 2, b: 0.04 });
    const ey = Math.round(Y(-0.6)), el = cx - Math.round(S(4.2)), er = 2 * cx - el; c.ey = ey; c.el = el; c.er = er;
    if (o.eyes === 'arc') { arc(p, el, ey + 1, 1); arc(p, er, ey + 1, -1); } else if (c.blink) for (let k = -2; k < 3; k++) { p.px(el + k, ey + 3, DK); p.px(er + k, ey + 3, DK); } else { p.stamp(el - 2, ey - 1, E[o.eyes], EYE); p.stamp(er - 2, ey - 1, E[o.eyes], EYE, true); }
    if (o.nose) p.begin().ell(cx + 0.5, Y(3.4), 1.9, 1.6).fill(o.skin, { r: 1.8, b: 0.22, edge: 0.8 }); else p.px(cx, Y(3.7), o.skin[1]);
    if (o.blush !== 0) for (const q of [-1, 1]) for (let k = 0; k < 3; k++) p.px(X(q * 6.6) - q * k, Y(4.4), '#f09a90');
    o.head(c); if (o.arms) o.arms(c); return p;
  }
  // 側面（朝右；朝左翻過去）：站直，頭在身體正上方。nl＝靠近畫面的是左手（朝左的時候），手上的東西才不會換手
  const ES = { dot: ['.KK.', 'KKKK', 'KWKK', 'KBBK', '.BG.'], bold: ['KKKK', '.WKK', '.WBK', '.BGK', '..G.'] };
  function sideOn(o, i, nl) {
    const p = new Pen(), Q = o.sd, a = i / 16 * TAU, up = sin(a) * 0.62 - 0.3, lag = sin(a - 0.7) * 0.62 - 0.3, s = o.hs, hy = -o.ll - up, hx = 0, tx = 0.2, ty = hy - o.tl, r = o.tw * (Q.dp || 0.8), F = C => dim(C, 0.84), be = Q.be || 0;
    const c = { p, i, a, up, hx, hy, tx, ty, r, o, s, nl, F, sh: far => [tx + (far ? 1 : -0.9), ty + 3.8], blink: i === 12 || i === 27, wv: k => sin(a - k), sway: 0 };
    // near(東西在哪隻手)：true＝在靠近畫面的那隻
    c.near = left => left === nl; if (Q.back) Q.back(c); Q.arm(c, true);
    const leg = (x, C) => { p.begin().cap(hx + x * 0.6, hy, o.lr, x, -4, o.lr * 0.84).fill(C(o.leg), { r: o.lr }); if (o.calf) p.begin().cap(x, -8, o.lr * 0.86, x, -3.4, o.lr * 0.76).fill(C(o.skin), { r: o.lr }); p.begin().poly([[x - o.lr, 0], [x - o.lr, -3.6], [x + o.lr * 0.8, -3.8], [x + o.lr + 2.6, -2.2], [x + o.lr + 2.9, 0]]).fill(C(o.shoe), { r: 2.4, b: 0.06 }); };
    leg(2, F); leg(-1.4, C => C);
    if (o.hem) { const [w0, y1, C] = o.hem, w = w0 * (Q.hw || 0.76), n = 8, Z = [[hx - r * 0.98, hy - 3], [hx + r * 0.98 + be, hy - 3]], Y = x => -y1 - Math.pow(Math.abs(x) / w, 2) * 1.2 + sin(a - x * 0.25) * 0.35; for (let k = 0; k <= n; k++) { const x = lerp(w + be * 0.7, -w, k / n); Z.push([x, Y(x)]); }
      p.begin().poly(Z).fill(C, { r: 5, paint: o.trim ? (x, y) => y > Y(x) - 2.2 ? o.trim : null : null }); for (const f of Q.folds || [-3, 2.6]) for (let y = hy + 3; y < -y1 - 3; y++) p.px(f * lerp(0.7, 1.15, (y - hy) / -hy), y, C[1]); }
    else p.begin().poly([[hx - r * 0.98, hy - 3], [hx + r * 0.98, hy - 3], [hx + r * 0.9, hy + 3], [hx - r * 0.98, hy + 3]]).fill(o.leg, { r: 4 });
    p.begin().cap(tx - 0.3, ty + 2, o.noNeck ? 4.4 : 2.5, tx + 0.1, ty - 5, o.noNeck ? 4.4 : 2.3).fill(o.skin, { r: 3, b: o.noNeck ? -0.16 : -0.02 });
    p.begin().poly([[tx - r * 0.66, ty + 0.8], [tx + r * 0.5, ty + 0.5], [tx + r * 1.0, ty + 4.4], [tx + r * 1.04 + be * 0.7, ty + o.tl * 0.55], [hx + r * 0.94 + be, hy - 3.4], [hx + r * 0.9 + be, hy - 1.4], [hx - r * 0.94, hy - 1.4], [hx - r * 0.84, hy - 5], [tx - r * 1.02, ty + 5]], true).fill(o.top, { r, b: 0.04 });
    if (Q.outfit) Q.outfit(c); if (o.sash) p.begin().chain([[hx - r * 0.94, hy - 1.8], [hx + r * 0.92 + be, hy - 1.8]], 1.6, 1.6).fill(o.sash, { r: 1.7, b: 0.06 }); if (Q.mid) Q.mid(c);
    const cx = Math.round(tx - 0.7), cy = Math.round(ty - (o.chin || 10) * s - o.neck + (o.noNeck ? 0 : 0.6) - (lag - up) * 0.6), X = v => cx + v * s, Y = v => cy + v * s, S = v => v * s; Object.assign(c, { cx, cy, X, Y, S }); if (Q.hairBack) Q.hairBack(c);
    p.begin().poly([[X(-3), Y(-7)], [X(7.8), Y(-5.6)], [X(8.5), Y(-0.6)], [X(8.3), Y(1.4)], [X(o.nose ? 8.5 : 9.6), Y(2.6)], [X(8.5), Y(3.7)], [X(8.4), Y(5.6)], [X(7.4), Y(7.7)], [X(5.4), Y(9.1)], [X(3), Y(8.8)], [X(-1), Y(6.4)], [X(-3.4), Y(4)]]).fill(o.skin, { r: S(3.4), b: 0.18, k: 0.45, edge: 0.62 });
    const ex = Math.round(X(3.4)), ey = Math.round(Y(-0.6)); c.ex = ex; c.ey = ey;
    if (o.eyes === 'arc') [[-1, 2], [0, 1], [1, 0], [2, 0], [3, 1]].forEach(v => p.px(ex + v[0], ey + v[1], DK)); else if (c.blink) for (let k = 0; k < 4; k++) p.px(ex + k, ey + 3, DK); else p.stamp(ex, ey - 1, ES[o.eyes], EYE);
    if (o.nose) p.begin().ell(X(9), Y(2), 2, 1.7).fill(o.skin, { r: 1.8, b: 0.2, edge: 0.8 }); if (o.blush !== 0) for (let k = 0; k < 3; k++) p.px(X(2.2) + k, Y(4.6), '#f09a90');
    if (o.ears) { p.begin().ell(X(-2.4), Y(1.6), S(1.9 * o.ears), S(2.6 * o.ears)).fill(o.skin, { r: 2, b: 0.06 }); p.px(X(-2.2), Y(1.6), o.skin[1]); }
    Q.head(c); Q.arm(c, false); return p;
  }
  // 側面的手：far＝遠的那隻（顏色暗一點）；T＝手的位置
  const sarm = (c, C, H, far, T, k = 1.2, r = 2.4, L = 6.7) => limb(c.p, far ? c.F(C) : C, far ? c.F(H) : H, 1, ...c.sh(far), T, L, L - 0.1, r, k, 1);
  const sideBeard = (c, len) => { const { p, X, Y, S } = c, w = c.wv(1.2) * 0.8; p.begin().poly([[X(0.6), Y(4.6)], [X(5), Y(5)], [X(8.8), Y(4.6)], [X(9.6), Y(7)], [X(8.8) + w * 0.4, Y(5 + len * 0.62)], [X(6.8) + w, Y(5 + len)], [X(4) + w * 0.5, Y(5 + len * 0.66)], [X(1.2), Y(9)]], true).fill(SNOW, { r: S(3.4), b: 0.02 }); for (const q of [3.6, 6.4]) for (let k = 0; k < len * 0.5; k++) p.px(X(q + k * 0.08) + w * k / len, Y(8.4) + k, SNOW[1]);
    p.px(X(7.8), Y(6), '#a04848'); p.px(X(7.8) - 1, Y(6), '#a04848'); p.begin().chain([[X(8.4), Y(4.6)], [X(5.6), Y(5)], [X(3.4), Y(7)]], 1.5, 0.8).fill(SNOW, { r: 1.6, b: 0.1 }); };
  const smile = (c, col = '#a04848', w = 1) => { const { p, cx } = c, y = c.Y(6.6); for (let k = -w; k <= w; k++) p.px(cx + k, y, col); p.px(cx - w - 1, y - 1, col); p.px(cx + w + 1, y - 1, col); };
  // 頭髮：一整片，中間照 face 挖出臉
  function hair(c, C, face, o = {}) { const { p, X, Y, S, cx } = c, cut = new Set(p.begin().poly(face.map(v => [X(v[0]), Y(v[1])])).L.slice()); p.begin().ell(cx, Y(o.y || -1), S(o.rx || 10.4), S(o.ry || 10.4)); p.L = p.L.filter(i => { if (!cut.has(i)) return true; p.m[i] = 0; return false; }); p.fill(C, { r: S(3.4), b: 0.02 }); }
  const lapel = (c, C, w = 1.3) => { const { p, tx, ty } = c; p.begin().chain([[tx - 4.2, ty + 0.8], [tx + 1, ty + 7.4]], w, w * 0.9).fill(C, { r: 1.4, b: 0, edge: 0.8 }); p.begin().chain([[tx + 4.2, ty + 0.8], [tx - 1.2, ty + 7.4]], w, w * 0.9).fill(C, { r: 1.4, b: 0.08, edge: 0.8 }); };
  const beard = (c, w, len, y0 = 5) => { const { p, X, Y, S, cx } = c, sw = c.wv(1.2) * 0.8 + (c.pull || 0); p.begin().poly([[X(-w), Y(y0 - 1)], [cx, Y(y0 + 0.6)], [X(w), Y(y0 - 1)], [X(w * 0.94), Y(y0 + 3.4)], [X(w * 0.55) + sw * 0.5, Y(y0 + len * 0.7)], [cx + sw, Y(y0 + len)], [X(-w * 0.55) + sw * 0.5, Y(y0 + len * 0.7)], [X(-w * 0.94), Y(y0 + 3.4)]], true).fill(SNOW, { r: S(3.6), b: 0.02 });
    for (const q of [-0.45, 0, 0.45]) for (let k = 0; k < len * 0.5; k++) p.px(X(q * w * (1 - k / len * 1.1)) + sw * k / len, Y(y0 + 3.4) + k, SNOW[1]);
    p.px(cx, Y(y0 + 1), '#a04848'); p.px(cx - 1, Y(y0 + 1), '#a04848'); p.px(cx + 1, Y(y0 + 1), '#a04848'); for (const q of [-1, 1]) p.begin().chain([[cx + q * 0.8, Y(y0 - 0.6)], [X(q * w * 0.55), Y(y0 - 0.3)], [X(q * w * 1.08), Y(y0 + 1.6)]], 1.5, 0.8).fill(SNOW, { r: 1.6, b: 0.1 }); };

  function elderHat(c, dots, back) { // 紅圓帽、金邊
    const { p, X, Y, S, cx } = c; p.begin().poly([[X(-10), Y(-4.6)], [X(-9.4), Y(-9.6)], [X(-5), Y(-13.6)], [cx, Y(-14.8)], [X(5), Y(-13.6)], [X(9.4), Y(-9.6)], [X(10), Y(-4.6)], [cx, Y(-6.6)]], true).fill(RED, { r: S(5), b: 0.04 }); for (const q of [-4.6, 0, 4.6]) for (let y = -13; y < -7; y++) p.px(X(q * (0.55 + (y + 13) / 13)), Y(y), RED[1]);
        p.begin().chain([[X(-9.8), Y(-4.8)], [X(-5), Y(-6.4)], [cx, Y(-6.8)], [X(5), Y(-6.4)], [X(9.8), Y(-4.8)]], 1.5, 1.5).fill(GOLD, { r: 1.5, b: 0.08 }); if (!back) for (const q of dots) p.px(X(q), Y(-6.6 + Math.abs(q) * 0.12), RED[2]); p.begin().ell(cx + 0.5, Y(-15.6), 2.2, 2.4).fill(GOLD, { r: 2, b: 0.1 });
  }
  function strawHat(c) { // 大斗笠：從哪一面看都一樣
    const { p, X, Y, S, cx } = c, w = c.wv(0.9) * 0.3; const hatY = v => Y(v) + w; p.begin().poly([[cx - 0.6, hatY(-19)], [cx + 1.6, hatY(-19)], [X(9), hatY(-10.4)], [X(20), hatY(-3.6)], [X(19.4), hatY(-2.4)], [X(10), hatY(-3)], [cx, hatY(-3.8)], [X(-10), hatY(-3)], [X(-19.4), hatY(-2.4)], [X(-20), hatY(-3.6)], [X(-9), hatY(-10.4)]]).fill(STRAW, { r: S(6), b: 0.04, paint: (x, y) => { const v = y - hatY(-19), u = (x - cx) / (v + 2); return v > 3 && (Math.floor(v) % 4 === 0 && Math.floor(u * 9 + 40) % 2 || Math.abs((u * 5 + 20) % 1) < 0.12) ? STRAW[1] : null; } });
        p.begin().chain([[X(-19.6), hatY(-2.8)], [X(-10), hatY(-3)], [cx, hatY(-3.8)], [X(10), hatY(-3)], [X(19.6), hatY(-2.8)]], 1, 1).fill(STRAW, { r: 1.2, b: 0.02 });
  }

  function bun(c, dx) { // 髮髻和金簪
    const { p, X, Y, S } = c; for (let k = 0; k < 16; k++) p.px(X(-8.4 + dx) + k, Y(-16.4) + k * 0.36, GOLD[k < 2 ? 4 : 3]); p.begin().ell(X(dx) + 0.5, Y(-14.2), S(5), S(4.9)).fill(HBR, { r: S(4.4) }); p.begin().chain([[X(-3 + dx), Y(-10)], [X(3.4 + dx), Y(-10)]], 1, 1).fill(HBR, { r: 1.2, b: -0.2 }); for (let k = 0; k < 4; k++) { p.px(X(-2.6 + dx) + k, Y(-17) - (k > 1 ? 1 : 0), HBR[4]); p.px(X(0 + dx) + k, Y(-13) + (k > 1 ? 1 : 0), HBR[1]); } p.begin().ell(X(8 + dx), Y(-10.8), 1.6, 1.6).fill(GOLD, { r: 1.6, b: 0.1 }); p.px(X(8 + dx), Y(-10.8), RED[3]);
  }
  function basket(c, A, bx, by) { // 菜籃：提把、青菜、籃子
    const { p } = c; for (const q of [-1, 1]) p.begin().chain([[A[0], A[1]], [bx + q * 4.2, by - 3.6], [bx + q * 5, by]], 0.7, 0.7).fill(WOOD, { r: 1 });
        for (const [x, y, r] of [[-4, -1.6, 2], [-1.6, -2.8, 2.3], [1.4, -2.4, 2.2], [4, -1.4, 1.9]]) p.begin().ell(bx + x, by + y, r, r).fill(LEAF, { r: 2, b: 0.04 }); p.px(bx + 1, by - 3, RED[3]); p.px(bx + 2, by - 3, RED[2]);
        p.begin().poly([[bx - 6, by - 0.6], [bx + 6, by - 0.6], [bx + 4.6, by + 4.6], [bx - 4.6, by + 4.6]]).fill(STRAW, { r: 3, paint: (x, y) => (Math.floor(x) + Math.floor(y) * 2) % 4 === 0 ? STRAW[0] : null });
  }
  function sideHair(c, C, face, o = {}) { // 側面的頭髮：一整片，照 face 挖出臉
    const { p, X, Y, S } = c, cut = new Set(p.begin().poly(face.map(v => [X(v[0]), Y(v[1])])).L.slice()); p.begin().ell(X(-0.8), Y(o.y || -1.7), S(9.9), S(9.8)); p.L = p.L.filter(i => { if (!cut.has(i)) return true; p.m[i] = 0; return false; }); p.fill(C, { r: S(3.6), b: 0 });
  }

  function rod(c) { // 側面扛著的釣竿：從手往後上方，尾端垂一小段線
    const { p, ty } = c, g = pulse(c.i, 14, 30), b = sin((c.i - 14) / 16 * TAU * 2) * g * 1.6 + c.wv(0.5) * 0.4; c.rod = q => [8.6 - q * 40 - q * q * 3, ty + 11 - q * 38 + q * q * (4 + b)]; p.begin().chain([0, 0.25, 0.5, 0.75, 1].map(c.rod), 1.3, 0.7).fill(WOOD, { r: 1.4, b: 0.1 });
    const [ex, ey] = c.rod(1); for (let k = 0; k < 16; k++) p.px(ex - 1 + sin(c.a - k * 0.12) * k * 0.06, ey + k, '#eef4ff'); p.px(ex - 1 + sin(c.a - 2) * 1, ey + 16, RED[3]); p.px(ex - 1 + sin(c.a - 2) * 1, ey + 17, '#ffffff');
  }

  const NPC = {
    // 土地公：矮矮胖胖，紅圓帽、白髮白眉長鬍子、黃袍、拐杖上掛葫蘆。小動作：捋鬍子
    elder: {
      hs: 1.16, tl: 14, tw: 8.2, sw: 8.6, ll: 15, lr: 2.7, neck: -2.4, belly: 1.06, noNeck: 1, fw: 8.6, skin: OLD, leg: YEL, shoe: SHOE, top: YEL, sash: RED, hem: [11.6, 3.6, YEL], trim: RED[2], folds: [-4, 4.4], eyes: 'arc', nose: 1, ears: 1,
      back(c) { const { p } = c, x = 18, t = c.wv(0.8) * 0.5; p.begin().cap(x, 0, 1.3, x + 0.4, -51, 1.6).fill(WOOD, { r: 1.6 }); p.begin().ell(x + 0.4, -52, 2.4, 2).fill(WOOD, { r: 2, b: 0.1 }); p.begin().ell(x + 4 + t, -42, 2.8, 2.8).fill(GOURD, { r: 2.6 }); p.begin().ell(x + 3.7 + t * 0.7, -46.4, 1.9, 1.8).fill(GOURD, { r: 1.8, b: 0.06 }); for (let k = -1; k < 2; k++) p.px(x + 4 + t * 0.8 + k, -44.6, RED[2]); p.px(x + 3, -49, RED[2]); p.px(x + 2, -50, RED[2]); },
      arms(c) { const { p } = c, g = pulse(c.i, 15, 29), st = sin(clamp((c.i - 17) / 10, 0, 1) * TAU * 1.5) * g; limb(p, YEL, OLD, 1, ...c.sh(1), [17.6, c.ty + 10], 6.6, 6.6, 2.5, 1.2); hand(p, OLD, [17.8, c.ty + 10]); limb(p, YEL, OLD, -1, ...c.sh(-1), [lerp(-12.4, -2.4, g), lerp(c.ty + 15.6, c.ty + 8 + st * 2.6, g)], 6.6, 6.8, 2.5, 1.2, -1); if (g > 0.3) hand(p, OLD, [lerp(-12.4, -2.4, g), lerp(c.ty + 15.6, c.ty + 8 + st * 2.6, g)]); },
      hairBack(c) { const { p, X, Y, S } = c; for (const q of [-1, 1]) p.begin().chain([[X(q * 8.4), Y(-4)], [X(q * 9.6), Y(2)], [X(q * 8.8), Y(7.4)]], S(2.6), S(1.4)).fill(SNOW, { r: 2.6 }); },
      head(c) { const { p, X, Y, S, cx, el, er, ey } = c, g = pulse(c.i, 15, 29); c.pull = -g * 0.8; beard(c, 7.2, 15.5); for (const q of [-1, 1]) p.begin().chain([[X(q * 2), Y(-3.2)], [X(q * 5), Y(-4)], [X(q * 8.2), Y(-1.6)]], 1.4, 0.9).fill(SNOW, { r: 1.5, b: 0.1 });
        elderHat(c, [-6, 0, 6]); },
      sd: { dp: 0.86, be: 1.6, hw: 0.8,
        arm(c, far) { const { p, ty } = c, g = pulse(c.i, 15, 29), st = sin(clamp((c.i - 17) / 10, 0, 1) * TAU * 1.5) * g;
          if (c.near(true) !== far) { const x = 14.6, t = c.wv(0.8) * 0.5, K = far ? c.F : v => v; p.begin().cap(x, 0, 1.3, x + 0.4, -51, 1.6).fill(WOOD, { r: 1.6 }); p.begin().ell(x + 0.4, -52, 2.4, 2).fill(WOOD, { r: 2, b: 0.1 }); p.begin().ell(x + 4 + t, -42, 2.8, 2.8).fill(GOURD, { r: 2.6 }); p.begin().ell(x + 3.7 + t * 0.7, -46.4, 1.9, 1.8).fill(GOURD, { r: 1.8, b: 0.06 }); for (let k = -1; k < 2; k++) p.px(x + 4 + t * 0.8 + k, -44.6, RED[2]); p.px(x + 3, -49, RED[2]); p.px(x + 2, -50, RED[2]); sarm(c, YEL, OLD, far, [x - 0.4, ty + 9.4], 1.25, 2.5, 7.8); hand(p, K(OLD), [x, ty + 9.4]); }
          else { const T = [lerp(2.4, 8.4, g), lerp(ty + 15.4, ty + 7 + st * 2.4, g)]; sarm(c, YEL, OLD, far, T, 1.25, 2.5); if (g > 0.3) hand(p, far ? c.F(OLD) : OLD, T); } },
        hairBack(c) { const { p, X, Y, S } = c; p.begin().ell(X(-3), Y(-1), S(7), S(7.4)).fill(SNOW, { r: S(5), b: -0.04 }); p.begin().chain([[X(-7), Y(0)], [X(-7.4), Y(4)], [X(-6.4), Y(8)]], S(2.8), S(1.4)).fill(SNOW, { r: 2.6 }); },
        head(c) { const { p, X, Y, S } = c; sideBeard(c, 15.5); p.begin().chain([[X(2.6), Y(-3)], [X(6), Y(-4)], [X(8.6), Y(-1.8)]], 1.4, 0.9).fill(SNOW, { r: 1.5, b: 0.1 }); elderHat(c, [-1.4, 0.6]); } },
      bk: { head(c) { const { p, X, Y, S, cx } = c; p.begin().ell(cx, Y(-0.6), S(9.6), S(9.2)).fill(SNOW, { r: S(6), b: -0.06 }); for (const q of [-1, 0, 1]) spike(p, X(q * 5.4), Y(4), S(3.6), X(q * 5.8) + c.wv(1.2) * 0.4, Y(11.4 - Math.abs(q)), SNOW, { b: -0.02, edge: 0.8 }); for (const q of [-5.4, -1.8, 1.8, 5.4]) for (let k = 0; k < 9; k++) p.px(X(q * (1 + k * 0.01)), Y(0) + k, SNOW[1]); elderHat(c, [-6, 0, 6], 1); } }
    },
    // 村民：年輕姑娘，棕色髮髻金簪、藍短衫白領、深藍長裙、手提菜籃。小動作：晃一晃菜籃
    villager: {
      hs: 1.1, tl: 14.2, tw: 5.8, sw: 7.2, ll: 22.4, lr: 2.4, neck: 0.9, foot: 1.05, skin: FAIR, leg: FAIR, shoe: SHOE, top: BLUE, sash: POT, hem: [10, 6.6, NAVY], folds: [-3.4, 0.4, 4], eyes: 'dot',
      outfit(c) { lapel(c, POT); },
      arms(c) { const { p } = c, g = pulse(c.i, 14, 30), t = c.wv(0.6) * 0.5 + sin((c.i - 14) / 16 * TAU * 2) * g * 2.4; limb(p, BLUE, FAIR, 1, ...c.sh(1), [10.4 - g * 0.6, c.ty + 15.6], 6.8, 6.4, 2.3, 1.2);
        const A = [-11.4 + t * 0.25, c.ty + 14.6]; limb(p, BLUE, FAIR, -1, ...c.sh(-1), A, 6.8, 6.4, 2.3, 1.2); basket(c, A, A[0] - 1 + t, A[1] + 7.4); hand(p, FAIR, A); },
      hairBack(c) { const { p, cx, X, Y, S } = c; for (const q of [-1, 1]) spike(p, X(q * 7), Y(3), S(3), X(q * 8.4), Y(9), HBR, { b: -0.12 }); p.begin().ell(cx, Y(-1), S(10.2), S(10.2)).fill(HBR, { r: S(7), b: -0.1 }); },
      head(c) { const { p, cx, X, Y, S } = c; smile(c); hair(c, HBR, [[-7.2, 14], [-7.8, 1], [-6.4, -2.6], [-5, -1.2], [-3, -4.4], [-1.2, -1.6], [0.8, -4.6], [2.8, -1.6], [4.8, -4.2], [6.4, -1.4], [7.8, 1], [7.2, 14]]); for (const q of [-1, 1]) spike(p, X(q * 9), Y(0), S(1.9), X(q * 8.8), Y(8), HBR, { b: 0.02 });
        for (let k = 0; k < 7; k++) p.px(X(-5) + k, Y(-7.2) - (k > 1 ? 1 : 0), HBR[4]); bun(c, 0); },
      sd: { dp: 0.82, folds: [-3, 1, 4],
        arm(c, far) { const { p, ty } = c, g = pulse(c.i, 14, 30), t = c.wv(0.6) * 0.5 + sin((c.i - 14) / 16 * TAU * 2) * g * 2.2; if (c.near(false) === far) { sarm(c, BLUE, FAIR, far, [2.6 + g * 0.6, ty + 15.4], 1.2, 2.2); return; }
          const K = far ? c.F : v => v, A = [(far ? 5.4 : 3.4) + t * 0.25, ty + 13.8]; sarm(c, BLUE, FAIR, far, A, 1.2, 2.2); basket(c, A, A[0] + 0.6 + t, A[1] + 7.4); hand(p, K(FAIR), A); },
        outfit(c) { const { p, tx, ty, r } = c; p.begin().chain([[tx + r * 0.2, ty + 0.8], [tx + r * 0.92, ty + 4.8], [tx + r * 0.7, ty + 7.6]], 1.2, 1).fill(POT, { r: 1.4, b: 0.06, edge: 0.8 }); },
        hairBack(c) { const { p, X, Y, S } = c; spike(p, X(-5.6), Y(3), S(3.4), X(-7) + c.wv(1.2) * 0.4, Y(9.4), HBR, { b: -0.12 }); p.begin().ell(X(-2.2), Y(-1.4), S(8.4), S(9.4)).fill(HBR, { r: S(7), b: -0.04 }); },
        head(c) { const { p, X, Y, S } = c; p.px(X(7.2), Y(6), '#a04848'); p.px(X(7.2) - 1, Y(6), '#a04848'); p.px(X(7.2) - 2, Y(6) - 1, '#a04848');
          sideHair(c, HBR, [[-1, 14], [-0.8, 0.4], [0.8, -3.2], [2.4, -1.4], [4.2, -4.2], [6, -1.8], [7.4, -3.8], [9.4, -2.4], [16, -1.4], [16, 14]]); spike(p, X(-1.2), Y(-1), S(2), X(-1.4), Y(8.4), HBR, { b: 0.02, edge: 0.7 });
          for (let k = 0; k < 6; k++) p.px(X(-1.6) + k, Y(-8.4) - (k > 1 && k < 5 ? 1 : 0), HBR[4]); bun(c, -2.6); } },
      bk: { head(c) { const { p, cx, X, Y, S } = c; for (const q of [-1, 1]) spike(p, X(q * 7), Y(3), S(3), X(q * 8.4), Y(9), HBR, { b: -0.12 }); p.begin().ell(cx, Y(-1), S(10.4), S(10.4)).fill(HBR, { r: S(7), b: -0.02 }); for (const q of [-0.5, 0.5]) spike(p, X(q * 7), Y(5), S(3.4), X(q * 7.6), Y(10.8), HBR, { b: -0.06, edge: 0.8 }); for (const q of [-6.6, -3.4, 0, 3.4, 6.6]) for (let k = 0; k < 12; k++) { const u = k / 11; p.px(X(q * (0.35 + 0.7 * sin(u * 1.57))), Y(-8 + u * 15), HBR[1]); } bun(c, 0); } }
    },
    // 彈弓屋老闆：壯壯的小夥子，刺刺頭、綠頭巾、紅短衫圍裙、露出手臂。小動作：把彈弓舉起來拉一下
    owner: {
      hs: 1.12, tl: 14.6, tw: 7.2, sw: 9, ll: 20.6, lr: 3.1, neck: 0.5, sp: 0.5, skin: TAN, leg: BROWN, shoe: SHOE, top: RED, eyes: 'bold', ears: 1, blush: 0,
      outfit(c) { const { p, tx, ty, hx, hy, r } = c; lapel(c, dim(RED, 0.8), 1.1); p.begin().poly([[tx - 4.6, ty + 6.4], [tx + 4.6, ty + 6.4], [hx + r * 0.86, hy - 3], [hx + r * 0.94, hy + 6.4 + c.wv(1) * 0.4], [hx - r * 0.94, hy + 6.4 + c.wv(1.3) * 0.4], [hx - r * 0.86, hy - 3]]).fill(CREAM, { r: 4 }); for (const q of [-1, 1]) p.begin().cap(tx + q * 4.2, ty + 6.8, 0.8, tx + q * 5, ty + 1.4, 0.8).fill(CREAM, { r: 1 }); p.begin().poly([[hx - 3.4, hy - 0.4], [hx + 3.4, hy - 0.4], [hx + 2.8, hy + 3.2], [hx - 2.8, hy + 3.2]]).fill(CREAM, { r: 1.6, b: -0.08, edge: 0.8 }); },
      arms(c) { const { p, tx, ty } = c, g = pulse(c.i, 13, 28), pl = clamp((c.i - 17) / 5, 0, 1) * (c.i < 23 ? 1 : 0) * g, sh = q => c.sh(q), bare = (q, T, k) => { const s = sh(q), [e, a] = ik(s[0], s[1], T[0], T[1], 6.8, 6.6, k); p.begin().cap(e[0], e[1], 2.5, a[0], a[1], 2.1).ell(a[0], a[1], 2.6, 2.5).fill(TAN, { r: 2.5, b: 0.04 }); p.begin().cap(s[0], s[1], 3.5, lerp(s[0], e[0], 0.8), lerp(s[1], e[1], 0.8), 3.5).fill(RED, { r: 3.3, edge: 0.72 }); return a; };
        const T = [lerp(14.6, 14.4, g), lerp(ty + 14, ty + 4.6, g)], P = [lerp(-12, T[0] - 6 - pl * 4, g), lerp(ty + 15.8, ty + 1.6, g)], A = bare(1, T, 1), Q = [A[0] + 0.6, A[1] - 1.4]; p.begin().cap(Q[0], Q[1] + 3, 1.3, Q[0], Q[1] - 3, 1.3).chain([[Q[0], Q[1] - 3], [Q[0] - 3.6, Q[1] - 6], [Q[0] - 4.4, Q[1] - 9.4]], 1.3, 1.1).chain([[Q[0], Q[1] - 3], [Q[0] + 3.6, Q[1] - 6], [Q[0] + 4.4, Q[1] - 9.4]], 1.3, 1.1).fill(WOOD, { r: 1.5, b: 0.12 });
        const B = bare(-1, P, g > 0.3 ? -1 : -1), M = g > 0.75 ? B : [Q[0], Q[1] - 7.6]; for (const q of [-1, 1]) for (let k = 0; k <= 12; k++) p.px(lerp(Q[0] + q * 4.4, M[0], k / 12), lerp(Q[1] - 9.2, M[1], k / 12), RED[3]); hand(p, TAN, A); },
      hairBack(c) { const { p, X, Y, S, cx } = c, w = c.wv(1.4) * 0.5; for (const [x, tx_, ty_, r] of [[-6, -13.6, -11.6, 4], [6, 13.4, -11.4, 4], [-3.4, -9, -17.4, 4.6], [3.8, 9.6, -16.8, 4.6], [-0.6, -2.4, -20, 5], [2, 4.4, -19, 4.4]]) spike(p, X(x), Y(-7), S(r), X(tx_) + w, Y(ty_), HBK, { b: 0.06 }); p.begin().ell(cx, Y(-1.4), S(10), S(9.8)).fill(HBK, { r: S(7), b: -0.06 }); p.begin().chain([[X(9), Y(-5)], [X(13), Y(-4 + w)], [X(16.4), Y(-5.4 + w * 2)]], 1.7, 1.2).fill(GREEN, { r: 1.8 }); p.begin().chain([[X(9), Y(-5)], [X(12.4), Y(-1 + w)], [X(13.4), Y(4 + w * 2)]], 1.7, 1.2).fill(GREEN, { r: 1.8, b: -0.08 }); },
      head(c) { const { p, X, Y, S, cx } = c; for (const q of [-1, 1]) { for (let k = 0; k < 5; k++) { p.px(X(q * 2.2) + q * k, Y(-2.7) - (k > 0 ? 1 : 0), DK); p.px(X(q * 2.2) + q * k, Y(-2.7) - (k > 0 ? 0 : -1) , DK); } } p.stamp(cx - 3, Y(5.4), ['MMMMMMM', 'MTTTTTM', '.MRRRM.'], EYE);
        hair(c, HBK, [[-8.6, 14], [-8.6, 0], [-7, -2.8], [-5.2, -1.6], [-3.6, -4.2], [-1.6, -2.4], [0.4, -4.4], [2.2, -2.4], [4, -4.2], [5.6, -1.8], [7.2, -3], [8.6, 0], [8.6, 14]], { rx: 10, ry: 9.8, y: -1.4 }); p.begin().chain([[X(-10), Y(-4.4)], [X(-5), Y(-6.6)], [cx, Y(-7.2)], [X(5), Y(-6.6)], [X(10), Y(-4.4)]], 1.8, 1.8).fill(GREEN, { r: 1.9, b: 0.06 }); p.begin().ell(X(9.8), Y(-4.6), 2, 2).fill(GREEN, { r: 2, b: 0.12 }); },
      sd: { dp: 0.84,
        arm(c, far) { const { p, ty } = c, g = pulse(c.i, 13, 28), pl = clamp((c.i - 17) / 5, 0, 1) * (c.i < 23 ? 1 : 0) * g, K = far ? c.F : v => v, T = [lerp(6.4, 13.4, g), lerp(ty + 13.6, ty + 8.6, g)], P = [lerp(1.6, T[0] - 5 - pl * 4.4, g), lerp(ty + 15.6, ty + 5.4, g)];
          const bare = T => { const s = c.sh(far), [e, a] = ik(s[0], s[1], T[0], T[1], 6.8, 6.6, 1); p.begin().cap(e[0], e[1], 2.5, a[0], a[1], 2.1).ell(a[0], a[1], 2.6, 2.5).fill(K(TAN), { r: 2.5, b: 0.04 }); p.begin().cap(s[0], s[1], 3.4, lerp(s[0], e[0], 0.8), lerp(s[1], e[1], 0.8), 3.3).fill(K(RED), { r: 3.3, edge: 0.72 }); return a; };
          if (c.near(true) !== far) { const A = bare(T), Q = [A[0] + 0.8, A[1] - 1.4], M = g > 0.75 ? P : [Q[0] - 1.4, Q[1] - 6.6]; p.begin().cap(Q[0], Q[1] + 3, 1.3, Q[0], Q[1] - 3, 1.3).chain([[Q[0], Q[1] - 3], [Q[0] - 1.6, Q[1] - 6], [Q[0] - 1.8, Q[1] - 9.4]], 1.3, 1.1).chain([[Q[0], Q[1] - 3], [Q[0] + 2, Q[1] - 6], [Q[0] + 2.4, Q[1] - 9.4]], 1.3, 1.1).fill(WOOD, { r: 1.5, b: 0.12 }); for (const q of [-1.8, 2.4]) for (let k = 0; k <= 12; k++) p.px(lerp(Q[0] + q, M[0], k / 12), lerp(Q[1] - 9.2, M[1], k / 12), RED[3]); hand(p, K(TAN), A); }
          else bare(P); },
        outfit(c) { const { p, tx, ty, hx, hy, r } = c; p.begin().poly([[tx + r * 0.1, ty + 6.2], [tx + r * 0.98, ty + 6], [hx + r * 0.98, hy - 3], [hx + r * 1.1, hy + 6.4 + c.wv(1) * 0.4], [hx - r * 0.3, hy + 6.4 + c.wv(1.3) * 0.4], [hx - r * 0.2, hy - 3]]).fill(CREAM, { r: 3.6 }); p.begin().chain([[tx + r * 0.5, ty + 6.6], [tx + r * 0.3, ty + 1.2]], 0.9, 0.9).fill(CREAM, { r: 1 }); p.begin().chain([[hx - r * 0.96, hy - 3], [hx + r * 0.1, hy - 3]], 0.9, 0.9).fill(CREAM, { r: 1, b: -0.06 }); },
        hairBack(c) { const { p, X, Y, S } = c, w = c.wv(1.4) * 0.5; for (const [x, y, u, v, r] of [[-6.4, 0, -13, 2.4, 3.6], [-6.8, -4, -15, -5.4, 4.4], [-5, -7, -12.6, -13.4, 4.8], [-1.6, -8, -6.4, -19, 5], [2, -8, 2.2, -19.4, 4.6], [4.4, -7, 9.4, -15.4, 3.8]]) spike(p, X(x), Y(y), S(r), X(u) + w, Y(v), HBK, { b: 0.06 }); p.begin().ell(X(-2), Y(-1.6), S(8.4), S(9.2)).fill(HBK, { r: S(7), b: -0.06 }); },
        head(c) { const { p, X, Y, S, ex, ey } = c; for (let k = 0; k < 5; k++) for (const v of [0, 1]) p.px(ex + k, ey - 3 + v + (k > 3 ? 1 : 0), DK); p.stamp(X(7.4) - 3, Y(5.2), ['MMMM', 'MTTT', '.MRR'], EYE);
          sideHair(c, HBK, [[-1.2, 14], [-1, 0], [0.6, -3], [2.2, -1.8], [3.8, -4.2], [5.6, -2.4], [7.4, -4.2], [9.4, -3], [16, -2], [16, 14]]); p.begin().ell(X(-2.6), Y(1.6), S(1.9), S(2.6)).fill(TAN, { r: 2, b: 0.06 }); p.px(X(-2.4), Y(1.6), TAN[1]);
          const w = c.wv(1.4) * 0.5; p.begin().chain([[X(-10), Y(-4.4)], [X(-14), Y(-3.4 + w)], [X(-17), Y(-5 + w * 2)]], 1.7, 1.2).fill(GREEN, { r: 1.8 }); p.begin().chain([[X(-10), Y(-4.4)], [X(-13), Y(-0.4 + w)], [X(-14), Y(4.4 + w * 2)]], 1.7, 1.2).fill(GREEN, { r: 1.8, b: -0.08 }); p.begin().chain([[X(-10), Y(-4.4)], [X(-4), Y(-6.4)], [X(3), Y(-6.8)], [X(8.6), Y(-5)]], 1.8, 1.8).fill(GREEN, { r: 1.9, b: 0.06 }); p.begin().ell(X(-10), Y(-4.4), 2, 2).fill(GREEN, { r: 2, b: 0.12 }); } },
      bk: { outfit(c) { const { p, tx, ty, hx, hy, r } = c; for (const q of [-1, 1]) p.begin().chain([[tx + q * 4.8, ty + 1.2], [hx - q * 4, hy - 3.4]], 1, 1).fill(CREAM, { r: 1.1, edge: 0.75 }); p.begin().chain([[hx - r * 0.94, hy - 3], [hx + r * 0.94, hy - 3]], 1.2, 1.2).fill(CREAM, { r: 1.3 }); for (const q of [-1, 1]) { p.begin().chain([[hx, hy - 3], [hx + q * 2, hy + 1.6], [hx + q * 2.6 + c.wv(1) * 0.4, hy + 5]], 0.9, 1.1).fill(CREAM, { r: 1.2 }); p.begin().ell(hx + q * 2.6, hy - 3.2, 2.5, 1.8, q * 0.3).fill(CREAM, { r: 1.8, b: 0.04 }); } },
        head(c) { const { p, cx, X, Y, S } = c, w = c.wv(1.4) * 0.5; for (const q of [-1, 1]) p.begin().ell(X(q * 9.3), Y(1.4), S(1.9), S(2.5)).fill(TAN, { r: 2, b: 0.04 }); for (const [x, u, v, r] of [[-6, -13.6, -11.6, 4], [6, 13.4, -11.4, 4], [-3.4, -9, -17.4, 4.6], [3.8, 9.6, -16.8, 4.6], [-0.6, -2.4, -20, 5], [2, 4.4, -19, 4.4]]) spike(p, X(x), Y(-7), S(r), X(u) + w, Y(v), HBK, { b: 0.06 }); p.begin().ell(cx, Y(-1.2), S(9.8), S(9.6)).fill(HBK, { r: S(7), b: -0.02 }); for (const [x, u, v] of [[-5.4, -6.6, 9.4], [0, 0.4, 10.6], [5.4, 6.8, 9.4]]) spike(p, X(x), Y(4), S(3.6), X(u), Y(v), HBK, { b: 0, edge: 0.8 });
          p.begin().chain([[X(-9.8), Y(-4)], [X(-5), Y(-3)], [cx, Y(-2.6)], [X(5), Y(-3)], [X(9.8), Y(-4)]], 1.8, 1.8).fill(GREEN, { r: 1.9, b: 0.06 }); for (const q of [-1, 1]) p.begin().chain([[cx, Y(-2.6)], [X(q * 2.4), Y(1.4)], [X(q * 3.4) + w, Y(6 + (q > 0 ? 1 : 0))]], 1.6, 1.2).fill(GREEN, { r: 1.8, b: -0.02 }); p.begin().ell(cx, Y(-2.6), 2.1, 2).fill(GREEN, { r: 2, b: 0.12 }); } }
    },
    // 雜貨鋪掌櫃：瘦瘦高高，紫瓜皮帽、八字鬍山羊鬍、青綠長袍黃腰帶、捧著算盤。小動作：撥算盤珠
    merchant: {
      hs: 1.08, tl: 15.6, tw: 6.6, sw: 7.6, ll: 21.6, lr: 2.7, neck: 0.6, fw: 8.4, skin: OLD, leg: TEAL, shoe: SHOE, top: TEAL, sash: YEL, sy: 0.8, hem: [10.2, 3.6, TEAL], trim: TEAL[0], folds: [-4, 3.6], eyes: 'arc', nose: 1, ears: 0.8, blush: 0,
      outfit(c) { const { p, tx, ty } = c; p.begin().chain([[tx - 3, ty + 0.4], [tx, ty + 2.4], [tx + 3, ty + 0.4]], 1.3, 1.3).fill(TEAL, { r: 1.4, b: 0.2 }); for (let k = 0; k < 9; k++) p.px(tx + 1 + k * 0.6, ty + 3 + k * 0.9, TEAL[0]); for (const k of [2, 6]) p.px(tx + 1 + k * 0.6, ty + 2.4 + k * 0.9, GOLD[3]); },
      arms(c) { const { p, tx, ty } = c, g = pulse(c.i, 12, 30), k = g > 0.2 ? c.i % 4 : 0, y = ty + 8.6, x0 = tx - 9, fx = lerp(8.8, 1.4 + [0, 2, 4, 2][k], Math.min(1, g * 1.4)), fy = lerp(y + 2.4, y - 1 + (k % 2) * 2, Math.min(1, g * 1.4));
        const A = limb(p, TEAL, OLD, -1, ...c.sh(-1), [tx - 9, y + 2.6], 7, 6.4, 2.4, 1.4); p.begin().poly([[x0, y - 2.6], [x0 + 18, y - 2.6], [x0 + 18, y + 5.8], [x0, y + 5.8]]).fill(WOOD, { r: 1.6, b: 0.08, paint: (x, yy) => x > x0 + 1.5 && x < x0 + 16.5 && yy > y - 1.4 && yy < y + 4.6 && Math.abs(yy - y - 0.9) > 0.6 ? HBK[1] : null });
        for (let q = 0; q < 5; q++) { const bx = x0 + 3 + q * 3, m = g > 0.2 && (c.i + q * 3) % 5 < 2 ? 1 : 0; for (const [dy, r] of [[-1, 0], [2.4 + m, 0], [3.6 - m * 0.4, 0]]) { p.px(bx, y + dy, RED[3]); p.px(bx + 1, y + dy, RED[2]); } } hand(p, OLD, A); limb(p, TEAL, OLD, 1, ...c.sh(1), [tx + fx, fy + 0.4], 7, 6.4, 2.4, 1.4); },
      hairBack(c) { const { p, cx, Y, S } = c; p.begin().ell(cx, Y(-1.6), S(9.6), S(9.4)).fill(HBK, { r: S(6) }); },
      head(c) { const { p, X, Y, S, cx, el, er, ey } = c, t = c.wv(1) * 0.4; for (const q of [-1, 1]) for (let k = 0; k < 5; k++) p.px(cx + q * (S(2.4) + k), ey - 2 - (k > 0 && k < 4 ? 1 : 0), DK); smile(c, '#a04848', 0); for (const q of [-1, 1]) { p.begin().chain([[cx + (q > 0 ? 1 : -0.4), Y(5)], [X(q * 3.6), Y(5.2)], [X(q * 6.4), Y(7.4) + t], [X(q * 7.4), Y(6.6) + t]], 1, 0.6).fill(HBK, { r: 1.2 }); } p.begin().poly([[X(-1.8), Y(8)], [X(2), Y(8)], [cx + 0.5 + t, Y(13.4)]]).fill(HBK, { r: 1.8 });
        p.begin().poly([[X(-9.6), Y(-5)], [X(-9.4), Y(-9)], [X(-6), Y(-13.4)], [cx, Y(-15)], [X(6), Y(-13.4)], [X(9.4), Y(-9)], [X(9.6), Y(-5)], [cx, Y(-6.6)]], true).fill(VIO, { r: S(5), b: 0.04 }); for (const q of [-5, -1.6, 1.8, 5.2]) for (let y = -12.4; y < -6.4; y++) p.px(X(q * (0.55 + (y + 13) / 13)), Y(y), VIO[1]);
        p.begin().chain([[X(-9.4), Y(-5.4)], [X(-5), Y(-6.8)], [cx, Y(-7.2)], [X(5), Y(-6.8)], [X(9.4), Y(-5.4)]], 1.6, 1.6).fill(VIO, { r: 1.6, b: 0.1 }); p.begin().ell(cx + 0.5, Y(-7), 1.8, 1.8).fill(GOLD, { r: 1.7, b: 0.08 }); p.px(cx, Y(-7), GREEN[3]); p.begin().ell(cx, Y(-16.4), S(2.7), S(2.6)).fill(RED, { r: 2.2, b: 0.06 }); }
    },
    // 客棧老闆娘：高挑，黑色大髮髻插紅花銀簪、粉紅上衣米色長圍裙、捧著茶壺。小動作：茶壺冒煙、往前遞
    innkeeper: {
      hs: 1.08, tl: 15, tw: 5.9, sw: 7.4, ll: 23.4, lr: 2.4, neck: 1.1, fw: 8.5, foot: 1.05, skin: FAIR, leg: ROSE, shoe: SHOE, top: PINK, hem: [10.4, 4.6, ROSE], folds: [-7, 7], eyes: 'dot',
      outfit(c) { const { p, tx, ty, hx, hy, r } = c; lapel(c, ROSE, 1.2); p.begin().poly([[tx - 3.8, ty + 6.4], [tx + 3.8, ty + 6.4], [hx + r * 0.84, hy - 3], [7, -8.4 + c.wv(1) * 0.4], [-7, -8.4 + c.wv(1.4) * 0.4], [hx - r * 0.84, hy - 3]]).fill(CREAM, { r: 4 }); for (const q of [-1, 1]) p.begin().cap(tx + q * 3.6, ty + 6.8, 0.8, tx + q * 4.6, ty + 1.2, 0.8).fill(CREAM, { r: 1 }); p.begin().chain([[hx - r * 0.92, hy - 3], [hx + r * 0.92, hy - 3]], 1.2, 1.2).fill(CREAM, { r: 1.3, b: -0.06, edge: 0.75 }); },
      arms(c) { const { p, tx, ty } = c, g = pulse(c.i, 14, 30), y = ty + 11.6 - g * 1.2, A = [tx - 6.2, y + 1.6], B = [tx + 6.2, y + 1.6]; limb(p, PINK, FAIR, -1, ...c.sh(-1), A, 6.8, 6.6, 2.3, 1.3); limb(p, PINK, FAIR, 1, ...c.sh(1), B, 6.8, 6.6, 2.3, 1.3); p.begin().chain([[tx + 4, y], [tx + 7.6, y - 1.6], [tx + 9.4, y - 5]], 1.4, 0.9).fill(POT, { r: 1.4 }); p.begin().ell(tx, y, 5.8, 4.8).fill(POT, { r: 4.6 }); p.begin().ell(tx, y - 4.6, 3, 1.3).fill(POT, { r: 1.4, b: 0.1 }); p.px(tx, y - 6.4, BLUE[2]); p.px(tx - 1, y - 6.4, BLUE[2]); for (const [x, v] of [[-3, 0], [-2, 1], [-1, 0], [0, -1], [1, 0], [2, 1], [3, 0]]) p.px(tx + x, y + v, BLUE[2]); hand(p, FAIR, A); hand(p, FAIR, B);
        for (let k = 0; k < 7; k++) { const h = (k * 2 + c.i * 0.75) % 14; if (h > 2 + g * 11) continue; const x = tx + 10 + sin(h * 0.7 + c.i * 0.4) * (0.6 + h * 0.1); p.px(x, y - 7 - h, '#ffffff'); if (h < 8) p.px(x + 1, y - 7 - h, '#dfe8f4'); } },
      hairBack(c) { const { p, cx, X, Y, S } = c; p.begin().ell(cx + 0.5, Y(-12.6), S(7.4), S(5.6)).fill(HBK, { r: S(5) }); p.begin().ell(cx, Y(-1), S(10), S(10.4)).fill(HBK, { r: S(7), b: -0.06 }); },
      head(c) { const { p, cx, X, Y, S } = c; smile(c, '#d23c4a'); p.px(cx, c.Y(6.6) + 1, '#e8606a'); for (const [q, e] of [[-1, c.el], [1, c.er]]) { if (!c.blink) { p.px(e + q * 3, c.ey - 1, DK); p.px(e + q * 3, c.ey, DK); } for (let k = -1; k < 3; k++) p.px(e + q * k, c.ey - 3 - (k === 0 || k === 1 ? 1 : 0), HBK[1]); } hair(c, HBK, [[-6.6, 14], [-7.6, 3], [-7.2, -0.8], [-5, -3.6], [-0.4, -6.6], [0.6, -6.6], [5, -3.6], [7.2, -0.8], [7.6, 3], [6.6, 14]], { rx: 10, ry: 10.2 }); for (let k = 0; k < 6; k++) { p.px(X(-6) + k, Y(-6.4) - k * 0.5, HBK[4]); p.px(X(-4) + k, Y(-15) - (k > 1 ? 1 : 0), HBK[4]); }
        p.px(X(-8.6), Y(7.6), GOLD[3]); p.px(X(-8.6), Y(7.6) + 1, GREEN[3]); p.px(X(-8.6), Y(7.6) + 2, GREEN[2]); p.begin().chain([[X(-11), Y(-13.4)], [X(-5), Y(-10)]], 0.8, 0.8).fill(POT, { r: 1 }); p.begin().ell(X(-11), Y(-13.6), 1.5, 1.5).fill(POT, { r: 1.4, b: 0.1 });
        const fx = X(7.2), fy = Y(-10); p.begin().ell(fx - 3.4, fy + 3, 2.2, 1.1, 0.5).fill(LEAF, { r: 1.4 }); p.begin().ell(fx + 3.2, fy + 3.2, 2.2, 1.1, -0.5).fill(LEAF, { r: 1.4 }); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - 1.57; p.begin().ell(fx + cos(a) * 2.2, fy + sin(a) * 2.1, 1.9, 1.9).fill(RED, { r: 1.8, b: 0.12, edge: 0.7 }); } p.px(fx, fy, GOLD[3]); p.px(fx - 1, fy, GOLD[2]); }
    },
    // 老漁翁：大斗笠、白眉白鬍、褐短衫藍腰帶、捲起褲管露小腿、扛著釣竿。小動作：釣竿上下晃、點點頭
    fisher: {
      hs: 1.12, tl: 14.4, tw: 6.8, sw: 8, ll: 19.4, lr: 2.7, neck: -1.6, noNeck: 1, sp: 0.6, fw: 8.6, skin: TAN, leg: SLATE, calf: 1, shoe: STRAW, top: BROWN, sash: BLUE, eyes: 'arc', nose: 1, ears: 1,
      back(c) { const { p } = c, g = pulse(c.i, 14, 30), b = sin((c.i - 14) / 16 * TAU * 2) * g * 2 + c.wv(0.5) * 0.4, x0 = 11, y0 = c.ty + 16; c.rod = q => [x0 + q * 14 + q * q * (8 + b * 0.4), y0 - q * 55 + q * q * b]; p.begin().chain([0, 0.25, 0.5, 0.75, 1].map(c.rod), 1.3, 0.7).fill(WOOD, { r: 1.4, b: 0.1 }); const [ex, ey] = c.rod(1); for (let k = 0; k < 20; k++) p.px(ex + 2 + sin(c.a * 1 - k * 0.12) * k * 0.06 , ey + k, '#eef4ff'); p.px(ex + 2 + sin(c.a - 2.4) * 1.2, ey + 20, RED[3]); p.px(ex + 2 + sin(c.a - 2.4) * 1.2, ey + 21, '#ffffff'); },
      outfit(c) { const { p, tx, ty, hx, hy } = c; for (let k = 0; k < 9; k++) { p.px(tx - 3.4 + k * 0.5, ty + 2 + k, BROWN[0]); if (k < 8) p.px(tx + 3.4 - k * 0.5, ty + 2 + k, BROWN[0]); } p.begin().poly([[tx + 3.2, ty + 7.4], [tx + 6, ty + 7], [tx + 6.2, ty + 9.8], [tx + 3.6, ty + 10.2]]).fill(BLUE, { r: 1.6 }); p.begin().chain([[hx - 3, hy - 2.4], [hx - 3.6 + c.wv(1) * 0.4, hy + 1.6], [hx - 4 + c.wv(1.6) * 0.9, hy + 5]], 1.2, 1.3).fill(BLUE, { r: 1.4 }); },
      arms(c) { const { p, ty } = c; limb(p, BROWN, TAN, -1, ...c.sh(-1), [-11.2, ty + 15.4], 6.8, 6.4, 2.4, 1.2); const q = c.rod(0.1), A = limb(p, BROWN, TAN, 1, ...c.sh(1), [q[0], q[1]], 6.8, 6.4, 2.4, 1.2); hand(p, TAN, A); },
      hairBack(c) { const { p, X, Y, S } = c; for (const q of [-1, 1]) p.begin().chain([[X(q * 8.2), Y(-4)], [X(q * 9.4), Y(2)], [X(q * 8.8), Y(6.4)]], S(2.2), S(1.1)).fill(SNOW, { r: 2.4 }); },
      head(c) { const { p, X, Y } = c; beard(c, 6, 10.4); for (const q of [-1, 1]) p.begin().chain([[X(q * 2), Y(-2.8)], [X(q * 5), Y(-3.4)], [X(q * 8), Y(-1.4)]], 1.3, 0.8).fill(SNOW, { r: 1.4, b: 0.1 });
        strawHat(c); },
      sd: { dp: 0.82,
        // 釣竿扛在肩上、往後斜，才不會打到面前的人
        arm(c, far) { const { p, ty } = c, K = far ? c.F : v => v; if (c.near(true) === far) { sarm(c, BROWN, TAN, far, [2.6, ty + 15.4]); return; } if (far) rod(c); const q = c.rod(0.06); sarm(c, BROWN, TAN, far, q); hand(p, K(TAN), q); },
        mid(c) { if (c.nl) rod(c); const { p, hx, hy, r } = c; p.begin().chain([[hx - r * 0.5, hy - 2], [hx - r * 0.6 + c.wv(1) * 0.4, hy + 1.8], [hx - r * 0.7 + c.wv(1.6) * 0.9, hy + 5]], 1.2, 1.3).fill(BLUE, { r: 1.4 }); },
        outfit(c) { const { p, tx, ty, r } = c; for (let k = 0; k < 8; k++) p.px(tx + r * 0.3 + k * 0.42, ty + 1.6 + k, BROWN[0]); },
        hairBack(c) { const { p, X, Y, S } = c; p.begin().ell(X(-2.8), Y(-0.6), S(7), S(7.4)).fill(SNOW, { r: S(5), b: -0.04 }); p.begin().chain([[X(-6.8), Y(0)], [X(-7.2), Y(3.6)], [X(-6.2), Y(7.4)]], S(2.6), S(1.2)).fill(SNOW, { r: 2.4 }); },
        head(c) { const { p, X, Y } = c; sideBeard(c, 10.4); p.begin().chain([[X(2.8), Y(-2.6)], [X(6), Y(-3.4)], [X(8.4), Y(-1.4)]], 1.3, 0.8).fill(SNOW, { r: 1.4, b: 0.1 }); strawHat(c); } },
      bk: { head(c) { const { p, X, Y, S, cx } = c; p.begin().ell(cx, Y(-0.6), S(9.4), S(9)).fill(SNOW, { r: S(6), b: -0.06 }); for (const q of [-1, 0, 1]) spike(p, X(q * 5.2), Y(4), S(3.4), X(q * 5.6) + c.wv(1.2) * 0.4, Y(10.8 - Math.abs(q)), SNOW, { b: -0.02, edge: 0.8 }); for (const q of [-5.4, -1.8, 1.8, 5.4]) for (let k = 0; k < 9; k++) p.px(X(q), Y(0) + k, SNOW[1]); strawHat(c); } }
    }
  };
  // 方向：0 正面、1 背面、2 左、3 右。背面用正面的左右來畫再翻過去，東西才會留在同一隻手
  const store = {}, KS = Object.keys(NPC), TURN = KS.filter(k => NPC[k].sd), each = (L, D) => L.flatMap(k => D.flatMap(d => Array.from({ length: N }, (_, i) => () => frame(k, i, d))));
  const frame = (k, i, d) => { const o = NPC[k]; if (!o.sd) d = 0; const S = store[k + d] || (store[k + d] = []); return S[i] || (S[i] = d > 1 ? sideOn(o, i, d === 2).done(d === 2) : person(o, i, d === 1).done(d === 1)); };
  G.npc = (k, t, d = 0) => frame(k, (Math.floor(t * 8) + KS.indexOf(k) * 7) % N, d); // 每個人錯開幾格，才不會一起動
  G.npcJobs = each(KS, [0]); G.npcTurnJobs = each(TURN, [2, 3, 1]);
})();

'use strict';
// 各地小鎮的人：畫法跟 npcs.js 一樣（同一副骨架、同樣的零件），造型照 faces2.js 的對話頭像
// 每個人只要寫「身材、衣服、帽子頭髮、右手拿什麼、小動作」，make() 就會拼出正面、背面、左右側面；東西永遠拿在右手
// 有名字的 13 位，加上 5 位沒名字的客人（點亮花燈之後，會從那個鎮來雲來鎮廣場走動）
(function () {
  const K = G.npcKit, { pulse, limb, sarm, hand, smile, hair, sideHair, lapel, beard, sideBeard, rod, basket, bun, sin, cos, DK, EYE } = K, { TAU, R, lerp, clamp, dim, ik, spike } = G.rig, C = K.C;
  const FUR = R('#4a3626 #7a5c40 #ab8860 #d4b68c #f2e0c0'), HGR = R('#3e4256 #666c84 #969cb0 #c4c8d4 #eceef4'), MINT = R('#2a5a62 #4a8a8e #84bcb8 #bce0d8 #ecfaf4'), SAND = R('#7a5230 #aa7c48 #d8b078 #f0d4a0 #fff0d0'), COPPER = R('#5a240c #94461a #cc7634 #f0a860 #ffdcac'), IRON = R('#22262e #40464e #6a727a #9aa4a8 #d4dcdc'),
    CURL = R('#5a2c14 #8a4e26 #c07e40 #e8b270 #ffe2a4'), TIMBER = R('#6a3c20 #9c6436 #cc9458 #e8bc80 #fae0b0'), WINE = R('#3c1226 #64203c #943458 #c05878 #e894a8'), MOSS = R('#26321c #40542c #647c40 #92a862 #c6d49a'), LEATH = R('#3a2016 #623a24 #8e5a36 #ba8656 #e2b88a'), INK = R('#141c26 #26333e #40525c #68808a #a4bcc0');
  const line = (p, a, b, n, col) => { for (let k = 0; k <= n; k++) p.px(lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), col); };
  const FACE = { girl: [[-7.2, 14], [-7.8, 1], [-6.4, -2.6], [-5, -1.2], [-3, -4.4], [-1.2, -1.6], [0.8, -4.6], [2.8, -1.6], [4.8, -4.2], [6.4, -1.4], [7.8, 1], [7.2, 14]], part: [[-6.6, 14], [-7.6, 3], [-7.2, -0.8], [-5, -3.6], [-0.4, -6.6], [0.6, -6.6], [5, -3.6], [7.2, -0.8], [7.6, 3], [6.6, 14]], man: [[-8.4, 14], [-8.4, -1], [-6.8, -4], [-3.4, -5.4], [0, -5.8], [3.4, -5.4], [6.8, -4], [8.4, -1], [8.4, 14]] };
  const SIDE = { girl: [[-1, 14], [-0.8, 0.4], [0.8, -3.2], [2.4, -1.4], [4.2, -4.2], [6, -1.8], [7.4, -3.8], [9.4, -2.4], [16, -1.4], [16, 14]], part: [[-1, 14], [-0.8, 1], [1.6, -3], [5, -5.4], [9.4, -6], [16, -5], [16, 14]], man: [[-1.2, 14], [-1, 0], [0.8, -4], [4, -5], [9.4, -5], [16, -3], [16, 14]] };

  // ───── 拼一個人 ─────
  // o.hc 頭髮顏色、o.cut 髮型（girl／part／man／bald）；o.hat(c, 面) 面＝0 正 1 背 2 側；o.beard [寬, 長]；o.brow 眉毛顏色
  // o.R(c)／o.Rs(c) 右手位置（正面／側面）、o.L／o.Ls 左手；o.itemR(c, 手的位置, 變暗, 面)、o.itemL；o.bare 露出手臂
  function make(o) {
    const S0 = o.sleeve || o.top, H = o.skin, th = o.th || 2.4, al = o.al || 6.8, hang = q => [q * (o.sw + 3.6), o.reach || 15.4];
    const at = (c, f, d) => { const v = f ? f(c) : d; return [v[0], c.ty + v[1]]; }, skin0 = v => v;
    const bareArm = (c, col, s, T, k) => { const { p } = c, [e, a] = ik(s[0], s[1], T[0], T[1], al, al - 0.2, k); p.begin().cap(s[0], s[1], th + 0.6, e[0], e[1], th + 0.2).cap(e[0], e[1], th + 0.2, a[0], a[1], th - 0.4).ell(a[0], a[1], 2.6, 2.5).fill(col(H), { r: 2.8, b: 0.04 }); if (o.bare === 2) p.begin().cap(s[0], s[1], th + 1, lerp(s[0], e[0], 0.75), lerp(s[1], e[1], 0.75), th + 0.9).fill(col(S0), { r: 3.2, edge: 0.72 }); };
    const armOf = (c, q, T) => o.bare ? bareArm(c, skin0, c.sh(q), T, q) : limb(c.p, S0, H, q, ...c.sh(q), T, al, al - 0.4, th, o.wide || 1.2);
    o.arms = c => { const A = at(c, o.R, hang(-1)), B = at(c, o.L, hang(1)); if (o.itemL && !o.frontL) o.itemL(c, B, skin0, 0); armOf(c, 1, B); if (o.itemL && o.frontL) { o.itemL(c, B, skin0, 0); hand(c.p, H, B); } if (o.itemR && o.behind) o.itemR(c, A, skin0, 0); armOf(c, -1, A); if (o.itemR && !o.behind) { o.itemR(c, A, skin0, 0); hand(c.p, H, A); } };
    const hc = o.hc, hat = o.hat || (() => {}), tex = (c, n) => { const { p, X, Y } = c; for (const q of [-6.6, -3.4, 0, 3.4, 6.6]) for (let k = 0; k < n; k++) { const u = k / (n - 1); p.px(X(q * (0.35 + 0.7 * sin(u * 1.57))), Y(-8 + u * (n + 3)), hc[1]); } };
    if (o.cut === 'bald' && !o.hairBack) o.hairBack = c => { const { p, cx, Y, S } = c; p.begin().ell(cx, Y(-1.8), S((o.fw || 8.8) + 0.2), S(9.4)).fill(H, { r: S(6), b: 0.1 }); };
    if (hc && !o.hairBack) o.hairBack = c => { const { p, cx, Y, S } = c; p.begin().ell(cx, Y(-1), S(10), S(10)).fill(hc, { r: S(7), b: -0.08 }); if (o.hairBack2) o.hairBack2(c, 0); };
    const headF = o.head; o.head = c => { const { p, X, Y, S, cx } = c; if (o.cut && o.cut !== 'bald') hair(c, hc, FACE[o.cut], { rx: 10, ry: 9.8, y: -1.2 });
      if (o.brow) for (const [q, e] of [[-1, c.el], [1, c.er]]) for (let k = -2; k < 3; k++) for (let v = 0; v < (o.browW || 1); v++) p.px(e + q * k, c.ey - 3 - v + (o.frown ? (k < 0 ? 1 : 0) : (k === 2 ? 1 : 0)), o.brow);
      if (o.beard) beard(c, o.beard[0], o.beard[1], 5, o.bc || K.SNOW); else if (o.lip) smile(c, o.lip); if (headF) headF(c); hat(c, 0); };
    const Q = o.sd = Object.assign({ dp: 0.82 }, o.sd);
    Q.arm = (c, far) => { const right = c.near(false) !== far, sw = c.swing ? c.swing(far) : 0, rest = [2.4 + sw, (o.reach || 15.4) - Math.abs(sw) * 0.12], T = right ? at(c, o.Rs, rest) : at(c, o.Ls, rest), it = right ? o.itemR : o.itemL, col = far ? c.F : skin0, sh = c.sh(far); if (it && (o.behind || !right && !o.frontL)) it(c, T, col, 2);
      if (o.bare) bareArm(c, col, sh, T, 1); else sarm(c, S0, H, far, T, o.wide || 1.2, th - 0.1, al - 0.1); if (it && (right ? !o.behind : o.frontL)) { it(c, T, col, 2); hand(c.p, col(H), T); } };
    if (o.cut === 'bald' && !Q.hairBack) Q.hairBack = c => { const { p, X, Y, S } = c; p.begin().ell(X(-0.8), Y(-1.8), S(9.2), S(9.4)).fill(H, { r: S(6), b: 0.1 }); };
    if (hc && !Q.hairBack) Q.hairBack = c => { const { p, X, Y, S } = c; p.begin().ell(X(-2.2), Y(-1.2), S(8.2), S(9.2)).fill(hc, { r: S(7), b: -0.05 }); if (o.hairBack2) o.hairBack2(c, 2); };
    const headS = Q.head; Q.head = c => { const { p, X, Y, S, ex, ey } = c; if (o.cut && o.cut !== 'bald') { sideHair(c, hc, SIDE[o.cut]); if (o.cut === 'man') { p.begin().ell(X(-2.6), Y(1.6), S(1.8), S(2.5)).fill(H, { r: 2, b: 0.06 }); p.px(X(-2.4), Y(1.6), H[1]); } }
      if (o.brow) for (let k = -1; k < 4; k++) for (let v = 0; v < (o.browW || 1); v++) p.px(ex + k, ey - 3 - v + (o.frown ? (k > 1 ? 1 : 0) : (k < 0 ? 1 : 0)), o.brow);
      if (o.beard) sideBeard(c, o.beard[1], o.bc || K.SNOW); else if (o.lip) { p.px(X(7.2), Y(6), o.lip); p.px(X(7.2) - 1, Y(6), o.lip); p.px(X(7.2) - 2, Y(6) - 1, o.lip); } if (headS) headS(c); hat(c, 2); };
    const B = o.bk = Object.assign({}, o.bk), headB = B.head; B.head = c => { const { p, cx, X, Y, S } = c; if (o.cut === 'bald') { for (const q of [-1, 1]) p.begin().ell(X(q * 9.2), Y(1.4), S(1.8), S(2.4)).fill(H, { r: 2, b: 0.04 }); p.begin().ell(cx, Y(-1), S(9.4), S(9.8)).fill(H, { r: S(7), b: 0.06 }); }
      else { if (o.cut === 'man') for (const q of [-1, 1]) p.begin().ell(X(q * 9.2), Y(1.4), S(1.8), S(2.4)).fill(H, { r: 2, b: 0.04 }); p.begin().ell(cx, Y(-1.2), S(10), S(9.8)).fill(hc, { r: S(7), b: -0.02 }); if (o.cut === 'man') for (const [x, u, v] of [[-4.6, -5, 8.6], [0, 0.4, 9.4], [4.6, 5.2, 8.6]]) spike(p, X(x), Y(4), S(3.4), X(u), Y(v), hc, { b: 0, edge: 0.8 }); else for (const q of [-0.5, 0.5]) spike(p, X(q * 7), Y(5), S(3.4), X(q * 7.4), Y(10.4), hc, { b: -0.06, edge: 0.8 }); tex(c, 11); if (o.hairBack2) o.hairBack2(c, 1); }
      if (headB) headB(c); hat(c, 1); };
    return o;
  }

  // ───── 帽子和頭巾 ─────
  // 頭頂一整塊包起來的布：y 蓋到哪裡；三個面同一個輪廓，側面往後挪一點
  function cap(c, d, col, o = {}) {
    const { p, X, Y, S } = c, dx = d === 2 ? -0.9 : 0, y = o.y == null ? -3.4 : o.y, h = o.h || 12.4, w = o.w || 10, dip = d === 1 ? 2.4 : -2.2; // 正面帽沿往上彎，背面往下彎
    p.begin().poly([[X(-w + dx), Y(y)], [X(-w * 0.97 + dx), Y(y - 4.2)], [X(-w * 0.62 + dx), Y(-h + 1.4)], [X(dx), Y(-h)], [X(w * 0.62 + dx), Y(-h + 1.4)], [X(w * 0.97 + dx), Y(y - 4.2)], [X(w + dx), Y(y)], [X(w * 0.5 + dx), Y(y + dip * 0.8)], [X(dx), Y(y + dip)], [X(-w * 0.5 + dx), Y(y + dip * 0.8)]], true).fill(col, { r: S(5), b: o.b == null ? 0.06 : o.b, paint: o.paint && o.paint(c) });
    if (o.rim) p.begin().chain([[X(-w + 0.2 + dx), Y(y - 0.2)], [X(-w * 0.5 + dx), Y(y + dip * 0.75)], [X(dx), Y(y + dip)], [X(w * 0.5 + dx), Y(y + dip * 0.75)], [X(w - 0.2 + dx), Y(y - 0.2)]], o.rw || 1.4, o.rw || 1.4).fill(o.rim, { r: (o.rw || 1.4) + 0.2, b: 0.1 });
  }
  const knot = (c, x, y, col, w = 1) => { const { p, X, Y } = c, s = c.wv(1.4) * 0.5; for (const [u, v] of [[-3.4, 4.6], [-1, 6]]) p.begin().chain([[X(x), Y(y)], [X(x + u * 0.6 * w), Y(y + v * 0.5) + s], [X(x + u * w), Y(y + v) + s * 1.6]], 1.6, 1).fill(col, { r: 1.7, b: -0.02 }); p.begin().ell(X(x), Y(y), 2, 1.9).fill(col, { r: 2, b: 0.12 }); };
  const plum = (c, x, y, col) => { const { p, X, Y } = c, fx = X(x), fy = Y(y); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - 1.57; p.begin().ell(fx + cos(a) * 1.9, fy + sin(a) * 1.8, 1.6, 1.6).fill(col, { r: 1.6, b: 0.14, edge: 0.72 }); } p.px(fx, fy, C.GOLD[3]); };
  const apron = (c, col, w = 1, low = 6.4) => { const { p, tx, ty, hx, hy, r } = c; p.begin().poly([[tx - 4.6 * w, ty + 5.8], [tx + 4.6 * w, ty + 5.8], [hx + r * 0.9, hy - 3], [hx + r * 0.96, hy + low + c.wv(1) * 0.4], [hx - r * 0.96, hy + low + c.wv(1.3) * 0.4], [hx - r * 0.9, hy - 3]]).fill(col, { r: 4.4 }); for (const q of [-1, 1]) p.begin().cap(tx + q * 4.2, ty + 6.4, 0.8, tx + q * 5, ty + 1.2, 0.8).fill(col, { r: 1 }); };
  const sideApron = (c, col, low = 6.4) => { const { p, tx, ty, hx, hy, r, o } = c, be = (o.sd.be || 0); p.begin().poly([[tx + r * 0.4, ty + 5.6], [tx + r * 1.0, ty + 5.2], [tx + r * 1.08 + be * 0.8, ty + o.tl * 0.6], [hx + r * 1.02 + be, hy - 2], [hx + r * 1.14 + be, hy + low], [hx + r * 0.1, hy + low], [hx + r * 0.2, hy - 2]]).fill(col, { r: 3 }); p.begin().chain([[tx + r * 0.7, ty + 5.4], [tx - r * 0.2, ty + 1]], 0.8, 0.8).fill(col, { r: 1 }); };
  const crossRobe = (c, col, w = 1.3) => { const { p, tx, ty } = c; p.begin().chain([[tx + 4.2, ty + 0.8], [tx - 1.4, ty + 7.6]], w, w * 0.9).fill(col, { r: 1.4, b: 0, edge: 0.8 }); p.begin().chain([[tx - 4.2, ty + 0.8], [tx + 2.2, ty + 8.4]], w, w * 0.9).fill(col, { r: 1.4, b: 0.08, edge: 0.8 }); };
  const sideCollar = (c, col) => { const { p, tx, ty, r } = c; p.begin().chain([[tx + r * 0.2, ty + 0.8], [tx + r * 0.92, ty + 4.8], [tx + r * 0.7, ty + 7.6]], 1.2, 1).fill(col, { r: 1.4, b: 0.06, edge: 0.8 }); };
  // 槌子：從手往 an 方向伸出去
  function hammer(c, A, an, L, w, f, head) { const { p } = c, dx = cos(an), dy = sin(an), H = [A[0] + dx * L, A[1] + dy * L]; p.begin().cap(A[0] - dx * 4, A[1] - dy * 4, 1.2, H[0], H[1], 1.2).fill(f(C.WOOD), { r: 1.4, b: 0.14 }); p.begin().poly([[H[0] - dy * w - dx * 3, H[1] + dx * w - dy * 3], [H[0] + dy * w - dx * 3, H[1] - dx * w - dy * 3], [H[0] + dy * w + dx * 3.2, H[1] - dx * w + dy * 3.2], [H[0] - dy * w + dx * 3.2, H[1] + dx * w + dy * 3.2]]).fill(f(head || IRON), { r: 2.6, b: 0.12 }); }
  const beat = (c, a, b, n) => sin((c.i - a) / (b - a) * TAU * n) * pulse(c.i, a, b);

  const P = {
    // ── 蘆灣村 ──
    // 阿爺：老漁翁比了三十年的對手。青布頭巾、白短鬍、曬黑的臉、捲褲管，肩上扛著釣竿。小動作：竿尾上下晃
    grandpa: make({
      hs: 1.1, tl: 14.2, tw: 6.6, sw: 7.8, ll: 18.6, lr: 2.7, neck: -0.9, sp: 0.6, fw: 8.6, skin: C.TAN, leg: C.CREAM, calf: 1, shoe: C.STRAW, top: C.TEAL, sash: C.CREAM, eyes: 'arc', nose: 1, ears: 1, hc: K.SNOW, cut: 'bald', beard: [5.4, 7.2], behind: 1,
      back(c) { const { p } = c, g = pulse(c.i, 12, 30), b = sin((c.i - 12) / 18 * TAU * 2) * g * 2 + c.wv(0.5) * 0.4, y0 = c.ty + 15; c.rod2 = q => [-11 - q * 13 - q * q * (8 + b * 0.4), y0 - q * 53 + q * q * b]; p.begin().chain([0, 0.25, 0.5, 0.75, 1].map(c.rod2), 1.3, 0.7).fill(C.WOOD, { r: 1.4, b: 0.1 }); const [ex, ey] = c.rod2(1); for (let k = 0; k < 18; k++) p.px(ex - 1 + sin(c.a - k * 0.12) * k * 0.06, ey + k, '#eef4ff'); p.px(ex - 1 + sin(c.a - 2.2), ey + 18, C.RED[3]); p.px(ex - 1 + sin(c.a - 2.2), ey + 19, '#ffffff'); },
      R: c => { const q = c.rod2(0.1); return [q[0], q[1] - c.ty]; }, Rs: c => { if (!c.rod) { const g = pulse(c.i, 14, 30), b = sin((c.i - 14) / 16 * TAU * 2) * g * 1.6; c.rod = q => [8.6 - q * 40 - q * q * 3, c.ty + 11 - q * 38 + q * q * (4 + b)]; } const q = c.rod(0.06); return [q[0], q[1] - c.ty]; },
      outfit(c) { crossRobe(c, C.CREAM, 1.1); }, sd: { outfit(c) { sideCollar(c, C.CREAM); }, mid(c) { if (c.near(false)) rod(c); else rod(c); } },
      hat(c, d) { cap(c, d, C.NAVY, { y: -3.6, h: 12, rim: C.NAVY }); if (d === 1) knot(c, 0, -2, C.NAVY); else if (d === 2) knot(c, -9.6, -3.6, C.NAVY); if (d === 0) for (const q of [-1, 1]) c.p.begin().chain([[c.X(q * 2.2), c.Y(-2.6)], [c.X(q * 5), c.Y(-3.2)], [c.X(q * 7.8), c.Y(-1.4)]], 1.2, 0.8).fill(K.SNOW, { r: 1.4, b: 0.1 }); }
    }),
    // ── 聽雷村 ──
    // 藥婆：駝背、灰白髮髻插木簪、皺著眉，墨綠長袍，右手一把草藥，腰上掛小葫蘆。小動作：把草藥舉到鼻子前聞一聞
    herbgran: make({
      hs: 1.12, tl: 13.4, tw: 6.4, sw: 7.4, ll: 16.4, lr: 2.4, neck: -1, fw: 8.7, foot: 1.05, skin: C.OLD, leg: MOSS, shoe: C.SHOE, top: MOSS, sash: C.RUST, hem: [10, 4.2, MOSS], trim: C.STRAW[1], folds: [-3.6, 3.8], eyes: 'bold', nose: 1, hc: HGR, cut: 'part', brow: HGR[1], frown: 1, blush: 0, lip: '#8a4448', al: 6.2, reach: 13.6,
      R: c => { const g = pulse(c.i, 12, 29); return [lerp(-10.4, -5.4, g), lerp(12, 5.8, g)]; }, L: () => [10.2, 13.4], Rs: c => { const g = pulse(c.i, 12, 29); return [lerp(6, 10.4, g), lerp(11.6, 4.4, g)]; },
      itemR(c, A, f) { const { p } = c, w = c.wv(1) * 0.5; for (const [u, v] of [[-4.4, -9], [-1.6, -11.4], [1.6, -11], [4.4, -8.6]]) { p.begin().chain([[A[0], A[1] + 2], [A[0] + u * 0.5, A[1] + v * 0.5], [A[0] + u + w, A[1] + v]], 0.7, 0.6).fill(f(C.GREEN), { r: 1 }); p.begin().ell(A[0] + u + w, A[1] + v, 1.9, 2.4, u * 0.1).fill(f(u > 0 && v > -11 ? C.PINK : C.LEAF), { r: 2, b: 0.08 }); p.begin().ell(A[0] + u * 0.6, A[1] + v * 0.6, 1.8, 1.3, u * 0.2).fill(f(C.LEAF), { r: 1.6 }); } for (const q of [-1, 0, 1]) p.px(A[0] + q, A[1] + 3.2, C.STRAW[3]); },
      outfit(c) { crossRobe(c, C.STRAW, 1.2); const { p, hx, hy, r } = c, t = c.wv(0.8) * 0.5; p.begin().ell(hx + r * 0.8 + t, hy + 5, 2.3, 2.4).fill(C.GOURD, { r: 2.2 }); p.begin().ell(hx + r * 0.8 + t * 0.6, hy + 1.6, 1.5, 1.5).fill(C.GOURD, { r: 1.5, b: 0.06 }); },
      sd: { be: 0.6, outfit(c) { sideCollar(c, C.STRAW); } },
      head(c) { const { p, X, Y } = c; for (const q of [-1, 1]) { p.px(X(q * 6.4), Y(6), C.OLD[1]); p.px(X(q * 5.8), Y(7), C.OLD[1]); } },
      hat(c, d) { const dx = d === 2 ? -3 : 0, { p, X, Y, S } = c; line(p, [X(-8 + dx), Y(-15)], [X(8 + dx), Y(-11.4)], 16, C.WOOD[3]); p.begin().ell(X(dx), Y(-12.8), S(4.4), S(3.8)).fill(HGR, { r: S(4) }); p.px(X(-1 + dx), Y(-14), HGR[4]); p.px(X(dx), Y(-14.6), HGR[4]); p.begin().ell(X(8.4 + dx), Y(-11.2), 1.5, 1.5).fill(C.GREEN, { r: 1.5, b: 0.2 }); }
    }),
    // 石匠：矮壯、短黑鬍、灰布條綁頭，皮圍裙、露出粗手臂，肩上扛鐵鎚。小動作：掂一掂鐵鎚
    mason: make({
      hs: 1.12, tl: 14.4, tw: 7.8, sw: 9.4, ll: 17.8, lr: 3.2, neck: -0.6, sp: 0.6, belly: 1, skin: C.TAN, leg: C.SLATE, shoe: C.SHOE, top: C.RUST, eyes: 'bold', ears: 1, blush: 0, hc: C.HBR, cut: 'man', brow: C.HBR[0], browW: 2, bare: 2, th: 2.9, nose: 1,
      R: c => { const t = beat(c, 12, 29, 2); return [-13, 10.6 - Math.max(0, t) * 2.6]; }, L: () => [13.2, 15.6], Rs: c => [5, 15 - Math.max(0, beat(c, 12, 29, 2)) * 1.6],
      itemR(c, A, f, d) { const t = beat(c, 12, 29, 2); hammer(c, A, d === 2 ? 0.42 - t * 0.14 : -1.9 - t * 0.12, 14, 5.2, f); }, behind: 1,
      outfit(c) { apron(c, LEATH, 1.05, 7); const { p, hx, hy } = c; p.begin().poly([[hx - 4, hy - 1], [hx + 4, hy - 1], [hx + 3.4, hy + 3.4], [hx - 3.4, hy + 3.4]]).fill(LEATH, { r: 1.6, b: -0.1, edge: 0.7 }); }, sd: { be: 0.6, outfit(c) { sideApron(c, LEATH, 7); }, head(c) { stubble(c, C.HBR, 2); } },
      head(c) { stubble(c, C.HBR, 0); },
      hat(c, d) { const { p, X, Y } = c, L = d === 1 ? [[-9.6, -3.8], [-5, -2.8], [0, -2.4], [5, -2.8], [9.6, -3.8]] : d === 2 ? [[-10, -4.2], [-4, -6.2], [3, -6.6], [8.6, -5.2]] : [[-9.8, -4.2], [-5, -6.2], [0, -6.8], [5, -6.2], [9.8, -4.2]]; p.begin().chain(L.map(v => [X(v[0]), Y(v[1])]), 1.8, 1.8).fill(IRON, { r: 1.9, b: 0.16 }); if (d === 1) knot(c, 0, -2.4, IRON); if (d === 2) knot(c, -10, -4.2, IRON); }
    }),
    // 小鼓：石匠的孩子。紅頭巾、短褂，腰前掛一面小鼓，兩手拿鼓棒。小動作：咚咚敲兩下
    drumkid: make({
      hs: 1.02, tl: 11, tw: 5.4, sw: 6.2, ll: 13.4, lr: 2.3, neck: -0.4, sp: 0.4, foot: 1.2, skin: C.TAN, leg: C.BROWN, calf: 1, shoe: C.STRAW, top: C.YEL, eyes: 'dot', ears: 0.9, hc: C.HBR, cut: 'man', lip: '#a04848', al: 5.4, th: 2, reach: 11, wide: 1.1,
      R: c => [-9.4, 6.4 - Math.max(0, beat(c, 10, 30, 3)) * 5], L: c => [9.4, 6.4 - Math.max(0, -beat(c, 10, 30, 3)) * 5], Rs: c => [6.4, 5 - Math.max(0, beat(c, 10, 30, 3)) * 4], Ls: c => [7, 5.4 - Math.max(0, -beat(c, 10, 30, 3)) * 4], frontL: 1,
      itemR(c, A, f, d) { stick(c, A, f, d === 2 ? 1 : 1); }, itemL(c, A, f, d) { stick(c, A, f, d === 2 ? 1 : -1); },
      armsBack(c) { if (!c.bkv) drum(c, c.hx, c.hy - 0.6, 0); }, sd: { mid(c) { drum(c, 9, c.hy - 0.6, 2); } }, bk: { outfit(c) { c.bkv = 1; } },
      hat(c, d) { cap(c, d, C.RED, { y: -4, h: 11.6, rim: C.RED }); if (d === 0) knot(c, 7.6, -6.6, C.RED, -0.8); if (d === 1) knot(c, 0, -2.4, C.RED); if (d === 2) knot(c, -9.4, -4, C.RED); if (d === 0) for (const [x, u, v] of [[-3, -4, -2.4], [1, 0.6, -2.8]]) spike(c.p, c.X(x), c.Y(-5.4), c.S(1.6), c.X(u), c.Y(v), C.HBR, { b: 0.06, edge: 0.8 }); }
    }),
    // ── 暖泉村 ──
    // 泉娘：澡堂老闆娘。白巾包頭插一朵梅花、水藍短衫白長裙，右手提冒煙的木桶。小動作：木桶晃一晃、熱氣往上飄
    bathaunt: make({
      hs: 1.1, tl: 14.8, tw: 6.2, sw: 7.6, ll: 21.6, lr: 2.5, neck: 0.8, fw: 8.8, foot: 1.05, skin: C.FAIR, leg: C.FAIR, shoe: C.WOOD, top: MINT, sash: C.PINK, hem: [10.4, 6, C.POT], trim: MINT[2], folds: [-3.6, 0.6, 4.2], eyes: 'arc', hc: C.HBK, cut: 'girl', lip: '#c8404c',
      R: c => [-11.4 + beat(c, 14, 30, 2) * 0.5, 14.4], L: c => { const g = pulse(c.i, 14, 30); return [lerp(10.6, 7, g), lerp(15, 7, g)]; }, Rs: c => [4 + beat(c, 14, 30, 2) * 0.4, 14], Ls: () => [2.6, 15],
      itemR(c, A, f) { bucket(c, A, f); }, outfit(c) { crossRobe(c, C.POT, 1.3); }, sd: { folds: [-3, 1, 4], outfit(c) { sideCollar(c, C.POT); } },
      hairBack2(c, d) { const { p, X, Y, S } = c; if (d === 2) spike(p, X(-5.4), Y(3), S(3.2), X(-6.8) + c.wv(1.2) * 0.4, Y(9), C.HBK, { b: -0.1 }); },
      hat(c, d) { cap(c, d, C.POT, { y: -5.4, h: 13, w: 9.6, rim: MINT, rw: 1.1 }); plum(c, d === 2 ? 3.4 : d === 1 ? -6 : 6.2, -8.6, C.PINK); if (d === 1) knot(c, 0, -4, C.POT); if (d === 2) knot(c, -9.6, -6, C.POT); }
    }),
    // 獵戶：毛皮帽有護耳、皮毛背心，背一張弓，右手拄短矛。話很少，臉上一道淡疤。小動作：抬頭看看遠方、握緊短矛
    hunter: make({
      hs: 1.08, tl: 15.6, tw: 7, sw: 9, ll: 22.4, lr: 3, neck: 0.8, sp: 0.5, skin: C.TAN, leg: C.BROWN, shoe: FUR, foot: 1.3, top: INK, sash: LEATH, eyes: 'bold', blush: 0, hc: C.HBK, cut: 'man', brow: DK, th: 2.6,
      back(c) { const { p, tx, ty } = c, P2 = [[tx + 8, ty - 9], [tx + 12.6, ty - 4], [tx + 12.4, ty + 6], [tx + 6, ty + 14], [tx + 1, ty + 16]]; p.begin().chain(P2, 1.3, 1.3).fill(C.WOOD, { r: 1.5, b: 0.1 }); line(p, P2[0], P2[4], 26, '#e8e0cc'); },
      R: c => [-12.8, 9.4 - pulse(c.i, 14, 28) * 1], L: () => [12.6, 15.8], Rs: c => [10.6, 9 - pulse(c.i, 14, 28)], behind: 1,
      itemR(c, A, f) { const { p } = c, x = A[0] - 0.4; p.begin().cap(x, -1, 1.2, x, c.ty - 14, 1.2).fill(f(C.WOOD), { r: 1.4, b: 0.08 }); p.begin().poly([[x - 2.8, c.ty - 13], [x + 0.4, c.ty - 23], [x + 3.4, c.ty - 13], [x + 0.4, c.ty - 11]]).fill(f(IRON), { r: 2.6, b: 0.2 }); for (const k of [0, 1.6]) p.begin().chain([[x - 1.6, c.ty - 10.4 + k], [x + 1.8, c.ty - 10.4 + k]], 0.8, 0.8).fill(f(C.RED), { r: 1, b: 0.1 }); },
      outfit(c) { vest(c, 0); }, sd: { outfit(c) { vest(c, 2); }, back(c) { const { p, tx, ty } = c, P2 = [[tx - 2, ty - 8], [tx - 9, ty - 3], [tx - 10.4, ty + 6], [tx - 5, ty + 15]]; p.begin().chain(P2, 1.3, 1.3).fill(C.WOOD, { r: 1.5, b: 0.1 }); line(p, P2[0], P2[3], 24, '#e8e0cc'); } }, bk: { outfit(c) { vest(c, 1); } },
      head(c) { const { p, X, Y } = c; line(p, [X(5.6), Y(2.6)], [X(4.4), Y(5.4)], 3, C.TAN[1]); for (let k = -2; k < 3; k++) p.px(c.cx + k, Y(6.2), '#8a4448'); },
      hat(c, d) { const { p, X, Y, S } = c, dx = d === 2 ? -0.9 : 0; for (const q of d === 2 ? [0] : [-1, 1]) p.begin().poly(d === 2 ? [[X(-5.4), Y(-4)], [X(0.6), Y(-4)], [X(0), Y(5.6)], [X(-4), Y(6.6)]] : [[X(q * 7.4), Y(-4)], [X(q * 11), Y(-4)], [X(q * 11), Y(4.4)], [X(q * 8.4), Y(6.4)]], true).fill(FUR, { r: 3, b: 0.02, paint: (x, y) => (Math.floor(x) * 3 + Math.floor(y) * 5) % 7 === 0 ? FUR[1] : null }); cap(c, d, LEATH, { y: -5, h: 13.6, w: 9.8 }); const L = d === 1 ? [[-10, -4.4], [-5, -3.2], [0, -2.8], [5, -3.2], [10, -4.4]] : [[-10.2, -4.4], [-5, -6], [0, -6.6], [5, -6], [10.2, -4.4]]; p.begin().chain(L.map(v => [X(v[0] + dx), Y(v[1])]), S(2.5), S(2.5)).fill(FUR, { r: 2.8, b: 0.1, paint: (x, y) => (Math.floor(x) * 5 + Math.floor(y) * 3) % 8 === 0 ? FUR[1] : null }); }
    }),
    // 雪妞：紅斗篷白毛邊、頭上兩個小髮包，兩手捧著雪球。小動作：把雪球拋一下再接住
    snowkid: make({
      hs: 1.04, tl: 11.4, tw: 5.6, sw: 6.4, ll: 13.6, lr: 2.3, neck: -0.2, foot: 1.2, skin: C.FAIR, leg: C.NAVY, shoe: FUR, top: C.RED, hem: [9.4, 5.4, C.RED], trim: C.POT[3], folds: [-3, 3.4], eyes: 'dot', hc: C.HBK, cut: 'girl', al: 5.4, th: 2.1, reach: 11, wide: 1.3,
      R: () => [-3.6, 8.2], L: () => [3.6, 8.2], Rs: () => [6.8, 8], Ls: () => [7.6, 8.4], frontL: 1, itemL() {},
      itemR(c, A, f, d) { const { p } = c, h = clamp((c.i - 14) / 12, 0, 1), y = A[1] - 4.6 - sin(h * Math.PI) * 12; p.begin().ell(d === 2 ? A[0] + 1 : A[0] + 3.6, y, 3.9, 3.8).fill(K.SNOW, { r: 3.6, b: 0.1 }); },
      outfit(c) { furCollar(c, 0); }, sd: { outfit(c) { furCollar(c, 2); } }, bk: { outfit(c) { furCollar(c, 1); } }, lip: '#c8404c',
      hat(c, d) { const { p, X, Y, S } = c; for (const q of d === 2 ? [0] : [-1, 1]) { const x = d === 2 ? -3.4 : q * 7.4; p.begin().ell(X(x), Y(-10.4), S(3.8), S(3.6)).fill(C.HBK, { r: S(3.4), b: 0.06 }); p.px(X(x) - 1, Y(-12), C.HBK[4]); p.px(X(x), Y(-12.4), C.HBK[4]); p.begin().chain([[X(x - 2.6), Y(-7.8)], [X(x + 2.6), Y(-7.8)]], 1.1, 1.1).fill(C.RED, { r: 1.2, b: 0.16 }); } }
    }),
    // ── 胡楊驛 ──
    // 駝隊長：纏頭巾垂一段在肩上、深色短鬍、藍白條紋長袍，右手拿駝鈴。小動作：搖一搖鈴
    camelman: make({
      hs: 1.08, tl: 15.4, tw: 6.8, sw: 8.6, ll: 22, lr: 2.8, neck: 0.8, skin: C.TAN, leg: C.CREAM, shoe: LEATH, top: SAND, sash: C.RED, hem: [10.4, 5, SAND], trim: C.BLUE[2], folds: [-4, 0.4, 4.4], eyes: 'bold', blush: 0, hc: C.HBR, cut: 'man', brow: C.HBR[0], beard: [4.6, 5.4], bc: C.HBR,
      R: c => { const g = pulse(c.i, 11, 29); return [lerp(-11.6, -12.6, g) + beat(c, 11, 29, 4) * 1.1, lerp(12.6, 4.4, g)]; }, L: () => [12, 15.6], Rs: c => { const g = pulse(c.i, 11, 29); return [lerp(5.6, 10, g) + beat(c, 11, 29, 4), lerp(12.6, 5, g)]; },
      itemR(c, A, f) { const { p } = c, t = beat(c, 11, 29, 4) * 1.6; line(p, A, [A[0] + t * 0.3, A[1] + 4], 4, C.RED[2]); const x = A[0] + t * 0.6, y = A[1] + 7.6; p.begin().poly([[x - 2.2, y - 3.6], [x + 2.2, y - 3.6], [x + 4.2, y + 4], [x - 4.2, y + 4]]).fill(f(C.GOLD), { r: 3.4, b: 0.08 }); p.begin().chain([[x - 4.2, y + 4], [x + 4.2, y + 4]], 1, 1).fill(f(C.GOLD), { r: 1.2, b: 0.2 }); p.px(x + t, y + 6, C.WOOD[1]); p.px(x + t, y + 7, C.WOOD[1]); },
      outfit(c) { crossRobe(c, C.BLUE, 1.5); }, sd: { outfit(c) { sideCollar(c, C.BLUE); } },
      hat(c, d) { turban(c, d, C.POT, C.BLUE); }
    }),
    // 碗攤老闆：圓滾滾、小圓帽、八字鬍、橘色短衫，右手轉著一個碗。小動作：碗在手上繞一圈
    bowlman: make({
      hs: 1.14, tl: 14.6, tw: 8.6, sw: 8.8, ll: 16.6, lr: 3.1, neck: -1, belly: 1.12, noNeck: 1, fw: 9.2, skin: C.FAIR, leg: C.VIO, shoe: C.SHOE, top: C.RUST, sash: C.TEAL, eyes: 'arc', nose: 1, ears: 1, hc: C.HBK, cut: 'man', lip: '#a04848',
      R: c => { const g = pulse(c.i, 10, 30), a = (c.i - 10) / 20 * TAU * 2; return [-12 + sin(a) * g * 2.6, 9 - (1 - cos(a)) * g * 1.6]; }, L: () => [12.6, 9.4], Rs: c => { const g = pulse(c.i, 10, 30), a = (c.i - 10) / 20 * TAU * 2; return [9 + sin(a) * g * 1.8, 9 - (1 - cos(a)) * g * 1.4]; }, Ls: () => [8, 10], frontL: 1,
      itemR(c, A, f) { bowl(c, A[0], A[1] - 1.6, f, 1); }, itemL(c, A, f) { for (let k = 0; k < 3; k++) bowl(c, A[0], A[1] - 1.4 - k * 2.6, f, 0); },
      outfit(c) { const { p, tx, ty, hy } = c; lapel(c, C.CREAM, 1.2); for (let k = 0; k < 3; k++) p.begin().ell(tx, ty + 8.4 + k * 2.6, 1, 0.9).fill(C.GOLD, { r: 1, b: 0.2 }); }, sd: { dp: 0.92, be: 2, outfit(c) { sideCollar(c, C.CREAM); }, head(c) { tache(c, 2, C.HBK); } },
      head(c) { tache(c, 0, C.HBK); },
      hat(c, d) { const { p, X, Y, S } = c, dx = d === 2 ? -1 : 0; p.begin().poly([[X(-7 + dx), Y(-7)], [X(-6 + dx), Y(-12.4)], [X(dx), Y(-14.4)], [X(6 + dx), Y(-12.4)], [X(7 + dx), Y(-7)], [X(dx), Y(-8.2)]], true).fill(C.TEAL, { r: S(4), b: 0.04 }); p.begin().chain([[X(-7.2 + dx), Y(-7.2)], [X(dx), Y(-8.4)], [X(7.2 + dx), Y(-7.2)]], 1.3, 1.3).fill(C.GOLD, { r: 1.4, b: 0.08 }); p.begin().ell(X(dx) + 0.5, Y(-14.6), 1.8, 1.8).fill(C.RED, { r: 1.7, b: 0.12 }); }
    }),
    // 說書先生：方巾、山羊鬍、青灰長衫，右手一把摺扇。小動作：唰一聲打開扇子搧兩下
    teller: make({
      hs: 1.08, tl: 15.6, tw: 5.8, sw: 7.4, ll: 23.4, lr: 2.4, neck: 1, fw: 8.4, foot: 1.05, skin: C.FAIR, leg: INK, shoe: C.SHOE, top: C.SLATE, sash: INK, hem: [9.8, 3.6, C.SLATE], trim: INK[2], folds: [-3.4, 0.6, 4], eyes: 'arc', blush: 0, hc: C.HBK, cut: 'man', brow: C.HBK[1], wide: 1.5,
      R: c => { const g = pulse(c.i, 10, 30); return [lerp(-9, -8.4, g), lerp(12.6, 8.4, g) + beat(c, 14, 28, 3) * 0.8]; }, L: () => [9.8, 13.6], Rs: c => { const g = pulse(c.i, 10, 30); return [lerp(6.4, 8.6, g), lerp(12.4, 8.4, g) + beat(c, 14, 28, 3) * 0.8]; },
      itemR(c, A, f, d) { fan(c, A, f, clamp(pulse(c.i, 10, 30) * 1.6, 0, 1), d); },
      outfit(c) { crossRobe(c, C.POT, 1.2); }, sd: { outfit(c) { sideCollar(c, C.POT); }, head(c) { goatee(c, 2, C.HBK); } }, head(c) { goatee(c, 0, C.HBK); },
      hat(c, d) { const { p, X, Y, S } = c, dx = d === 2 ? -1.6 : 0; if (d !== 0) for (const q of d === 1 ? [-1, 1] : [0]) p.begin().chain([[X(d === 2 ? -9 : q * 2.4), Y(-6)], [X(d === 2 ? -11 : q * 3.4), Y(0)], [X(d === 2 ? -11.4 : q * 3.6), Y(6) + c.wv(1.4) * 0.5]], 1.8, 1.4).fill(INK, { r: 1.8 }); p.begin().poly([[X(-8 + dx), Y(-6)], [X(-7.4 + dx), Y(-15)], [X(-3 + dx), Y(-16.4)], [X(4 + dx), Y(-16.4)], [X(7.6 + dx), Y(-15)], [X(8 + dx), Y(-6)], [X(dx), Y(-7.6)]]).fill(INK, { r: S(4), b: 0.06 }); p.begin().chain([[X(-8.4 + dx), Y(-5.8)], [X(dx), Y(-7.6)], [X(8.4 + dx), Y(-5.8)]], 1.4, 1.4).fill(C.SLATE, { r: 1.5, b: 0.1 }); if (d === 0) p.begin().ell(X(0) + 0.5, Y(-8.6), 1.7, 1.9).fill(C.TEAL, { r: 1.7, b: 0.24 }); }
    }),
    // ── 銅鈴坊 ──
    // 老鐵匠：光頭、大把白鬍子、粗手臂、皮圍裙，右手大鐵鎚。小動作：鎚子提起來敲一下，冒兩顆火星
    smith: make({
      hs: 1.14, tl: 15, tw: 7.8, sw: 9.8, ll: 18.6, lr: 3.2, neck: -1.4, noNeck: 1, sp: 0.6, belly: 1, skin: C.TAN, leg: INK, shoe: LEATH, top: C.RED, eyes: 'bold', nose: 1, ears: 1.1, blush: 0, cut: 'bald', beard: [7.4, 11], bare: 1, th: 3, brow: K.SNOW[2], browW: 2, frown: 1, behind: 1,
      R: c => [-13.6, 14.4 - Math.max(0, beat(c, 12, 30, 2)) * 7], L: () => [13.4, 15.8], Rs: c => [6, 14.4 - Math.max(0, beat(c, 12, 30, 2)) * 5],
      itemR(c, A, f, d) { const t = Math.max(0, beat(c, 12, 30, 2)); hammer(c, A, d === 2 ? 0.7 - t * 0.7 : 1.9 + t * 0.6, 11, 6.2, f); },
      outfit(c) { apron(c, LEATH, 1.1, 8); const { p, hx, hy } = c; for (const [x, y] of [[-3, 3], [2, 5], [4, 1]]) p.px(hx + x, hy + y, LEATH[0]); }, sd: { be: 0.8, outfit(c) { sideApron(c, LEATH, 8); } },
      head(c) { shine(c, 0); }, hat(c, d) { if (d === 2) shine(c, 2); }
    }),
    // 巧姐：機關師。黑髮編成一條側辮、齒輪髮飾，工作裝吊帶，右手拿曲尺。小動作：把曲尺舉起來量一量
    gearmaid: make({
      hs: 1.08, tl: 14.8, tw: 5.7, sw: 7.4, ll: 22.6, lr: 2.6, neck: 1, fw: 8.6, skin: C.FAIR, leg: INK, shoe: LEATH, top: C.CREAM, sash: LEATH, eyes: 'dot', hc: C.HBK, cut: 'girl', lip: '#c04a50',
      R: c => { const g = pulse(c.i, 12, 29); return [lerp(-11, -10.6, g), lerp(13, 7, g)]; }, L: () => [11, 15.4], Rs: c => { const g = pulse(c.i, 12, 29); return [lerp(5.4, 10.4, g), lerp(13, 5, g)]; },
      itemR(c, A, f) { const { p } = c, g = pulse(c.i, 12, 29), a = lerp(1.2, -1.3, g), dx = cos(a), dy = sin(a); p.begin().cap(A[0], A[1], 1.1, A[0] + dx * 9, A[1] + dy * 9, 1.1).fill(f(COPPER), { r: 1.3, b: 0.14 }); p.begin().cap(A[0] + dx * 9, A[1] + dy * 9, 1.1, A[0] + dx * 9 - dy * 6, A[1] + dy * 9 + dx * 6, 1.1).fill(f(COPPER), { r: 1.3, b: 0.14 }); },
      outfit(c) { overall(c, 0); }, sd: { outfit(c) { overall(c, 2); } }, bk: { outfit(c) { overall(c, 1); } },
      hat(c, d) { const { p, X, Y, S } = c, w = c.wv(1.2) * 0.5, x0 = d === 1 ? -7 : d === 2 ? -4.6 : 7.4, dir = d === 0 ? 1 : -1; for (let k = 0; k < 5; k++) p.begin().ell(X(x0 + dir * (0.6 + k * 0.5)) + w * k * 0.3, Y(4 + k * 3.4), S(2.4 - k * 0.2), S(2.2)).fill(C.HBK, { r: 2.4, b: 0.06, edge: 0.6 }); p.begin().ell(X(x0 + dir * 3) + w * 1.4, Y(20.4), 1.6, 1.4).fill(C.RED, { r: 1.6, b: 0.1 }); gear(c, X(d === 2 ? -1 : d === 1 ? -6 : 6.4), Y(-8.4), S(3.4), COPPER); if (d !== 1) for (let k = 0; k < 6; k++) p.px(X(-5) + k, Y(-7.2) - (k > 1 ? 1 : 0), C.HBK[4]); }
    }),
    // 阿齒：會走路會說話的小木人。木頭臉、銅帽子底下一撮木屑捲的瀏海，紅圍巾，背上一支金色愛心發條一直慢慢轉。小動作：歪歪頭、舉手打招呼
    cogboy: make({
      hs: 1.06, tl: 11.4, tw: 5.8, sw: 6.6, ll: 13, lr: 2.4, neck: -0.2, sp: 0.6, foot: 1.3, fw: 8.8, skin: TIMBER, leg: TIMBER, shoe: COPPER, top: C.TEAL, sleeve: TIMBER, eyes: 'dot', blush: 0, bare: 1, cut: 'bald', al: 5.4, th: 2, reach: 11.2,
      R: c => { const g = pulse(c.i, 12, 29); return [lerp(-9.6, -11, g) + beat(c, 12, 29, 3) * 1.4, lerp(11, -1.6, g)]; }, Rs: c => { const g = pulse(c.i, 12, 29); return [lerp(2, 8.6, g) + beat(c, 12, 29, 3), lerp(11, -0.6, g)]; },
      back(c) { const { p, tx, ty } = c; p.begin().cap(tx + 5, ty + 4, 1, tx + 12, ty - 2, 1).fill(C.GOLD, { r: 1.2 }); windkey(c, tx + 12.6, ty - 5.4, c.i); }, 
      outfit(c) { const { p, tx, ty, hx, hy } = c; gear(c, tx + 0.5, ty + 7, 2.8, COPPER); }, armsBack(c) { scarf(c, 0); },
      sd: { back(c) { const { p, tx, ty } = c; p.begin().cap(tx - 3, ty + 5, 1.2, tx - 9, ty + 5, 1.2).fill(COPPER, { r: 1.4 }); windkey(c, tx - 11, ty + 5, c.i); }, outfit(c) {}, mid(c) { scarf(c, 2); } }, bk: { outfit(c) { const { tx, ty } = c; } },
      head(c) { const { p, X, Y } = c; p.stamp(c.cx - 3, Y(5), ['M.....M', '.MMMMM.', '..RRR..'], EYE); for (const q of [-1, 1]) { for (let k = 0; k < 3; k++) for (let v = 0; v < 2; v++) p.px(X(q * 6.4) + k - 1, Y(3.8) + v, '#e88a5c'); } },
      hat(c, d) { const { p, X, Y, S } = c, dx = d === 2 ? -1 : 0; if (d === 2) { p.stamp(X(7) - 3, Y(5), ['M..M', '.MM.'], EYE); for (let k = 0; k < 3; k++) for (let v = 0; v < 2; v++) p.px(X(2.4) + k, Y(4) + v, '#e88a5c'); p.begin().ell(X(-2.4), Y(1.4), S(2.4), S(2.6)).fill(COPPER, { r: 2.2, b: 0.1 }); } else for (const q of [-1, 1]) p.begin().ell(X(q * 9.6), Y(1.4), S(1.9), S(2.7)).fill(COPPER, { r: 2, b: 0.1 }); for (const [a, b, e, v] of d === 1 ? [[-9, -4.4, -7.8, 1.4], [-5.4, -0.8, -3.4, 3], [-1.8, 2.8, 0.6, 3.6], [1.8, 6, 4.2, 3], [4.8, 9, 7.8, 1.4]] : d === 2 ? [[-9.6, -5.6, -9, 2.4], [-7.4, -3, -5.8, 1.6], [-4.4, 0, -2.6, -1], [1, 4.6, 2, -1], [4.4, 8.4, 6.6, -2], [-2.6, 1.6, -1.4, -0.4]] : [[-8.6, -3.4, -7.4, -1], [-4.6, 0.6, -2.6, -2], [-0.4, 4.6, 1.4, -2.4], [3.6, 8.6, 7.2, -1.2]]) p.begin().poly([[X(a), Y(-8)], [X(b), Y(-8)], [X(b - 0.4), Y(-5)], [X(e), Y(v)], [X(a), Y(-5)]], true).fill(CURL, { r: 1.8, b: 0.02 }); p.begin().poly([[X(-9.4 + dx), Y(-4.6)], [X(-8.4 + dx), Y(-9)], [X(-4 + dx), Y(-11.4)], [X(4 + dx), Y(-11.4)], [X(8.4 + dx), Y(-9)], [X(9.4 + dx), Y(-4.6)], [X(dx), Y(d === 1 ? -3 : -6.6)]], true).fill(COPPER, { r: S(4), b: 0.04 }); for (const q of [-5, 0, 5]) p.px(X(q + dx), Y(-8), COPPER[4]); p.begin().cap(X(dx), Y(-11), 1, X(dx), Y(-14.6), 1).fill(COPPER, { r: 1.2 }); p.begin().ell(X(dx) + 0.4, Y(-15.4), 1.9, 1.9).fill(C.RED, { r: 1.8, b: 0.16 }); }
    })
  };
  // ───── 沒名字的客人：五個鎮各一位 ─────
  const guest = (o, q) => make(Object.assign({ hs: 1.1, tl: 14.4, tw: 6, sw: 7.4, ll: 21, lr: 2.5, neck: 0.8, skin: C.FAIR, shoe: C.SHOE, eyes: 'dot' }, o, q));
  const load = (c, A, f, col) => { const { p } = c, t = c.wv(0.8) * 0.5; p.begin().chain([[A[0], A[1]], [A[0] + t, A[1] + 4]], 0.7, 0.7).fill(f(C.WOOD), { r: 1 }); p.begin().ell(A[0] + t, A[1] + 7.6, 4, 4).fill(f(col), { r: 3.6, b: 0.04 }); p.begin().chain([[A[0] - 2 + t, A[1] + 4.4], [A[0] + 2 + t, A[1] + 4.4]], 1, 1).fill(f(col), { r: 1.2, b: 0.16 }); };
  Object.assign(P, {
    guestreed: guest({ top: C.BLUE, leg: C.CREAM, calf: 1, shoe: C.STRAW, sash: C.STRAW, hc: C.HBR, cut: 'man', skin: C.TAN, ears: 1, ll: 21.4, itemR: (c, A, f) => load(c, A, f, C.SLATE), outfit(c) { crossRobe(c, C.CREAM, 1.1); }, sd: { outfit(c) { sideCollar(c, C.CREAM); } }, hat(c, d) { K.strawHat(c); }, lip: '#a04848' }),
    guestthunder: guest({ top: C.VIO, leg: C.SLATE, hem: [9.8, 6, C.SLATE], folds: [-3, 3], sash: C.GOLD, hc: HGR, cut: 'part', skin: C.OLD, eyes: 'arc', tl: 13.8, ll: 18.6, itemR: (c, A, f) => basket(c, A, A[0] - 0.6 + c.wv(0.6) * 0.5, A[1] + 7.4), outfit(c) { crossRobe(c, C.CREAM, 1.2); }, sd: { outfit(c) { sideCollar(c, C.CREAM); } }, hat(c, d) { bunOf(c, d, HGR); }, lip: '#8a4448' }),
    guestspring: guest({ top: C.POT, leg: C.PINK, hem: [10, 5.6, C.PINK], folds: [-3.4, 0.4, 4], sash: C.RED, hc: C.HBK, cut: 'girl', itemR: (c, A, f) => load(c, A, f, C.RED), outfit(c) { crossRobe(c, C.PINK, 1.2); furCollar(c, 0); }, sd: { outfit(c) { furCollar(c, 2); } }, bk: { outfit(c) { furCollar(c, 1); } }, hat(c, d) { bunOf(c, d, C.HBK); plum(c, d === 2 ? 0 : 5.6, -9.4, C.RED); }, lip: '#c8404c' }),
    guestpoplar: guest({ top: C.RED, leg: SAND, hem: [10, 5, SAND], folds: [-3.4, 3.8], trim: C.RED[2], sash: C.GOLD, hc: C.HBR, cut: 'man', skin: C.TAN, eyes: 'bold', blush: 0, brow: C.HBR[0], itemR: (c, A, f) => load(c, A, f, C.TEAL), outfit(c) { crossRobe(c, SAND, 1.3); }, sd: { outfit(c) { sideCollar(c, SAND); } }, hat(c, d) { turban(c, d, C.RUST, C.CREAM); }, lip: '#8a4448' }),
    guestbell: guest({ top: COPPER, leg: INK, sash: LEATH, hc: C.HBR, cut: 'man', ears: 1, bare: 2, th: 2.6, sw: 8, tw: 6.6, itemR: (c, A, f) => gear(c, A[0], A[1] + 4, 4.4, COPPER, f), outfit(c) { apron(c, LEATH, 0.9, 6); }, sd: { outfit(c) { sideApron(c, LEATH, 6); } }, hat(c, d) { cap(c, d, IRON, { y: -5.4, h: 12.4, w: 9.6, rim: LEATH }); }, lip: '#a04848' })
  });

  // ───── 小零件 ─────
  function stick(c, A, f, q) { const { p } = c; p.begin().cap(A[0] - q * 2, A[1] - 1, 0.9, A[0] + q * 4.6, A[1] + 2, 0.9).fill(f(C.STRAW), { r: 1.1, b: 0.16 }); p.begin().ell(A[0] + q * 5.4, A[1] + 2.4, 1.7, 1.6).fill(f(C.RED), { r: 1.6, b: 0.1 }); }
  function drum(c, x, y, d) { const { p } = c, w = d === 2 ? 5.4 : 7.4; p.begin().poly([[x - w, y - 1.6], [x + w, y - 1.6], [x + w * 0.86, y + 6], [x - w * 0.86, y + 6]]).fill(C.RED, { r: 4, b: 0.02 }); for (let k = Math.ceil(-w + 1); k < w; k += 3) { p.px(x + k, y + 1, C.GOLD[3]); p.px(x + k, y + 5, C.GOLD[2]); } p.begin().ell(x, y - 1.8, w, 2.2).fill(C.CREAM, { r: 2, b: 0.12 }); }
  function bucket(c, A, f) { const { p } = c, t = beat(c, 14, 30, 2) * 0.8 + c.wv(0.6) * 0.4, x = A[0] + t, y = A[1] + 6.4; for (const q of [-1, 1]) p.begin().chain([[A[0], A[1]], [x + q * 4.6, y - 1]], 0.7, 0.7).fill(f(C.WOOD), { r: 1 }); p.begin().poly([[x - 5.4, y - 1], [x + 5.4, y - 1], [x + 4.4, y + 6.4], [x - 4.4, y + 6.4]]).fill(f(TIMBER), { r: 3.4, paint: (u, v) => (Math.floor(u - x) + 30) % 3 === 0 ? TIMBER[1] : null }); for (const v of [0.8, 4.6]) line(p, [x - 5, y + v], [x + 5, y + v], 10, C.GOLD[2]); p.begin().ell(x, y - 1, 5, 1.4).fill(MINT, { r: 1.5, b: 0.12 });
    for (let k = 0; k < 6; k++) { const h = (k * 2.2 + c.i * 0.5) % 13; if (h > 11) continue; const u = x + sin(h * 0.7 + c.i * 0.4) * (0.6 + h * 0.12) + (k % 2 ? 1.6 : -1.6); p.px(u, y - 3 - h, '#ffffff'); if (h < 7) p.px(u + 1, y - 3 - h, '#dfe8f4'); } }
  function vest(c, d) { const { p, tx, ty, hx, hy, r, o } = c, T = (x, y) => (Math.floor(x) * 3 + Math.floor(y) * 5) % 9 === 0 ? FUR[1] : null, w = o.sw; if (d === 0) for (const q of [-1, 1]) p.begin().poly([[tx + q * 3.4, ty + 0.4], [tx + q * w, ty + 3], [hx + q * r * 1.04, hy + 1], [hx + q * 2.6, hy + 1.6]]).fill(FUR, { r: 3.4, b: 0.04, paint: T }); else if (d === 1) p.begin().poly([[tx - w * 0.6, ty + 0.4], [tx + w * 0.6, ty + 0.4], [tx + w, ty + 3.4], [hx + r * 1.04, hy + 1.4], [hx - r * 1.04, hy + 1.4], [tx - w, ty + 3.4]], true).fill(FUR, { r: 5, b: 0.04, paint: T }); else p.begin().poly([[tx - r * 0.7, ty + 0.6], [tx + r * 0.3, ty + 0.6], [hx + r * 0.36, hy + 1.6], [hx - r * 1.04, hy + 1.6], [tx - r * 1.06, ty + 5]]).fill(FUR, { r: 4, b: 0.04, paint: T }); }
  function furCollar(c, d) { const { p, tx, ty, o } = c, T = (x, y) => (Math.floor(x) + Math.floor(y) * 2) % 5 === 0 ? K.SNOW[2] : null, w = d === 2 ? 4.2 : o.sw * 0.74; p.begin().chain([[tx - w, ty + 2], [tx, ty + (d === 1 ? 1.4 : 4)], [tx + w, ty + 2]], 2.4, 2.4).fill(K.SNOW, { r: 2.4, b: 0.06, paint: T }); if (d === 0) for (const q of [-1, 1]) p.begin().ell(tx + q * 1.6, ty + 7.4, 1.4, 1.4).fill(K.SNOW, { r: 1.4, b: 0.1 }); }
  function turban(c, d, col, band) { const { p, X, Y, S } = c, dx = d === 2 ? -1 : 0, w = c.wv(1.4) * 0.5; if (d !== 1) p.begin().chain(d === 2 ? [[X(-8.6), Y(-4)], [X(-10), Y(3)], [X(-8.6), Y(11) + w]] : [[X(8.6), Y(-3)], [X(10.2), Y(4)], [X(8.4), Y(12) + w]], S(2.4), S(2)).fill(col, { r: 2.6, b: -0.04 });
    p.begin().poly([[X(-10.2 + dx), Y(-3.4)], [X(-11 + dx), Y(-8)], [X(-7 + dx), Y(-13)], [X(dx), Y(-14.6)], [X(7 + dx), Y(-13)], [X(11 + dx), Y(-8)], [X(10.2 + dx), Y(-3.4)], [X(5 + dx), Y(-5)], [X(dx), Y(d === 1 ? -2.4 : -5.6)], [X(-5 + dx), Y(-5)]], true).fill(col, { r: S(5), b: 0.06 }); for (const [a, b] of [[-10, 6], [-8, 9.6], [-4, 10.4]]) for (let k = 0; k <= 16; k++) { const u = k / 16; p.px(X(lerp(a, b, u) + dx), Y(-5 - sin(u * 1.7) * (a + 15) * 0.62), col[1]); } p.begin().chain([[X(-9.6 + dx), Y(-4.4)], [X(dx), Y(d === 1 ? -3 : -6.2)], [X(9.6 + dx), Y(-4.4)]], 1.1, 1.1).fill(band, { r: 1.2, b: 0.08 });
    if (d === 1) p.begin().chain([[X(3), Y(-4)], [X(4), Y(3)], [X(3), Y(11) + w]], S(2.6), S(2.2)).fill(col, { r: 2.8, b: 0 }); }
  function bowl(c, x, y, f, open) { const { p } = c; p.begin().poly([[x - 5, y - 2.6], [x + 5, y - 2.6], [x + 2.8, y + 2.4], [x - 2.8, y + 2.4]]).fill(f(C.POT), { r: 3, b: 0.02 }); for (const k of [-3, 0, 3]) p.px(x + k, y - 0.6, C.BLUE[2]); if (open) p.begin().ell(x, y - 2.8, 5, 1.4).fill(f(C.POT), { r: 1.5, b: -0.2 }); }
  function fan(c, A, f, k, d) { const { p } = c, n = 9, L = 13; if (k < 0.12) { p.begin().cap(A[0], A[1] + 1, 1.2, A[0] + (d === 2 ? 4 : -2.4), A[1] - 11, 1.5).fill(f(C.WOOD), { r: 1.5, b: 0.12 }); return; } const m = d === 2 ? -1.0 : -1.75, w = 1.15 * k, Z = [[A[0], A[1]]]; for (let i = 0; i <= n; i++) { const a = m - w + 2 * w * i / n; Z.push([A[0] + cos(a) * L, A[1] + sin(a) * L]); } p.begin().poly(Z).fill(f(C.CREAM), { r: 3, b: 0.08, k: 0.5 }); for (let i = 0; i <= 6; i++) { const a = m - w + 2 * w * i / 6; line(p, [A[0] + cos(a) * 3, A[1] + sin(a) * 3], [A[0] + cos(a) * (L - 1), A[1] + sin(a) * (L - 1)], 10, i === 0 || i === 6 ? C.WOOD[2] : C.CREAM[1]); } if (k > 0.8) for (const [r, a] of [[8.6, -0.3], [9.6, 0], [8.4, 0.3], [7.4, 0.1]]) { p.px(A[0] + cos(m + a) * r, A[1] + sin(m + a) * r, INK[2]); p.px(A[0] + cos(m + a) * r + 1, A[1] + sin(m + a) * r, INK[1]); } }
  function tache(c, d, col) { const { p, X, Y } = c; if (d === 2) { p.begin().chain([[X(8.6), Y(4.4)], [X(6), Y(4.6)], [X(4.4), Y(6)]], 1.3, 0.7).fill(col, { r: 1.4, b: 0.1 }); return; } for (const q of [-1, 1]) p.begin().chain([[X(q * 0.8), Y(4.8)], [X(q * 3.4), Y(4.8)], [X(q * 5.4), Y(3.4)]], 1.3, 0.7).fill(col, { r: 1.4, b: 0.1 }); }
  function goatee(c, d, col) { const { p, X, Y, S } = c, w = c.wv(1.2) * 0.6; for (const q of d === 2 ? [0] : [-1, 1]) p.begin().chain(d === 2 ? [[X(8.4), Y(4.6)], [X(6), Y(5)], [X(4.6), Y(7.4)]] : [[X(q * 0.8), Y(5)], [X(q * 3), Y(5.2)], [X(q * 4.4), Y(7.4)]], 1, 0.6).fill(col, { r: 1.2, b: 0.08 }); spike(p, d === 2 ? X(6.2) : c.cx, Y(8.4), S(1.8), (d === 2 ? X(6.6) : c.cx) + w, Y(16), col, { b: 0.06 }); if (d !== 2) p.px(c.cx, Y(6.6), '#a04848'); }
  function stubble(c, col, d) { const { p, X, Y, S } = c; if (d === 2) p.begin().poly([[X(0), Y(3.4)], [X(4), Y(4.8)], [X(8.6), Y(4.2)], [X(8.6), Y(7.6)], [X(5.6), Y(10)], [X(1.6), Y(8.6)]], true).fill(col, { r: S(3), b: 0.02 }); else p.begin().poly([[X(-8.2), Y(2.4)], [X(-4.4), Y(4.6)], [X(0), Y(4.2)], [X(4.4), Y(4.6)], [X(8.2), Y(2.4)], [X(7), Y(7)], [X(3.4), Y(10.4)], [X(0), Y(11)], [X(-3.4), Y(10.4)], [X(-7), Y(7)]], true).fill(col, { r: S(3.4), b: 0.02 }); const x = d === 2 ? X(6.6) : c.cx; for (let k = -1; k < 2; k++) p.px(x + k, Y(6.4), '#a04848'); }
  function shine(c, d) { const { p, X, Y } = c, x = d === 2 ? 0 : -4; for (let k = 0; k < 4; k++) p.px(X(x) + k, Y(-8.2) - (k > 1 ? 1 : 0), C.TAN[4]); }
  function gear(c, x, y, r, col, f = v => v) { const { p } = c; p.begin(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.2; p.ell(x + cos(a) * r, y + sin(a) * r, r * 0.34, r * 0.34); } p.ell(x, y, r * 0.86, r * 0.86).fill(f(col), { r: r * 0.8, b: 0.1 }); p.begin().ell(x, y, r * 0.34, r * 0.34).fill(INK, { r: 1.4 }); }
  function overall(c, d) { const { p, tx, ty, hx, hy, r } = c; if (d === 2) { sideApron(c, INK, 2); return; } p.begin().poly([[tx - 4, ty + (d ? 4 : 5.6)], [tx + 4, ty + (d ? 4 : 5.6)], [hx + r * 0.98, hy - 3.4], [hx + r * 0.98, hy + 1.6], [hx - r * 0.98, hy + 1.6], [hx - r * 0.98, hy - 3.4]]).fill(INK, { r: 4 }); for (const q of [-1, 1]) { p.begin().cap(tx + q * 3.4, ty + 6, 1, tx + q * 4.6, ty + 0.8, 1).fill(INK, { r: 1.2, b: 0.04 }); if (!d) p.begin().ell(tx + q * 3.2, ty + 6.8, 1.1, 1.1).fill(C.GOLD, { r: 1.1, b: 0.2 }); } }
  function windkey(c, x, y, i) { const { p } = c, k = cos(i / 32 * TAU), w = Math.max(0.4, Math.abs(k)), b = k > 0 ? 0.12 : -0.04; p.begin().poly([[x - 4.6 * w, y + 0.4], [x + 4.6 * w, y + 0.4], [x, y + 5]], true).fill(C.GOLD, { r: 2.4, b }); for (const q of [-1, 1]) p.begin().ell(x + q * 2.3 * w, y - 0.6, 2.5 * w + 0.3, 2.5).fill(C.GOLD, { r: 2.4, b }); }
  function scarf(c, d) { const { p, tx, ty } = c, w = c.wv(1.2) * 0.8; p.begin().chain([[tx - 4.8, ty + 0.8], [tx, ty + 2.4], [tx + 4.8, ty + 0.8]], 2, 2).fill(C.RED, { r: 2.1, b: 0.08 }); if (d === 2) p.begin().chain([[tx - 4, ty + 1.4], [tx - 9, ty + 3 + w], [tx - 13, ty + 2 + w * 2]], 2, 1.5).fill(C.RED, { r: 2, b: 0.02 }); else p.begin().chain([[tx + 3.4, ty + 2], [tx + 5, ty + 7], [tx + 5.6 + w * 0.4, ty + 11]], 1.9, 1.5).fill(C.RED, { r: 1.9, b: 0.04 }); }
  function bunOf(c, d, col) { const { p, X, Y, S } = c, dx = d === 2 ? -3 : 0; p.begin().ell(X(dx), Y(-12.6), S(4.4), S(4)).fill(col, { r: S(4), b: 0.04 }); p.px(X(dx) - 1, Y(-14.6), col[4]); p.begin().chain([[X(-3 + dx), Y(-9.4)], [X(3 + dx), Y(-9.4)]], 1, 1).fill(C.GOLD, { r: 1.2, b: 0.1 }); }

  K.kit2 = { make, guest, cap, knot, plum, apron, sideApron, crossRobe, sideCollar, line, beat, stick, bowl, bucket, vest, furCollar, turban, tache, goatee, stubble, gear, scarf, bunOf, load, pal: { FUR, HGR, MINT, SAND, COPPER, IRON, CURL, TIMBER, WINE, MOSS, LEATH, INK } }; // 給 npcs3.js 用
  Object.assign(K.NPC, P); G.npcTowns = Object.keys(P);
  // 走進一個鎮之前先畫好那裡的人：轉身的三面放後面，趁空檔畫
  G.npcWarm = keys => { const L = keys.filter(k => K.NPC[k]), turn = (k, d) => !d || (K.NPC[k].sd && !(K.NPC[k].only && !K.NPC[k].only.includes(d))); return L.flatMap(k => G.npcWalkJobs(k)).concat([0, 2, 3, 1].flatMap(d => L.filter(k => turn(k, d)).flatMap(k => Array.from({ length: K.N }, (_, i) => () => G.npc(k, i / 8 + 0.01, d))))); };
})();

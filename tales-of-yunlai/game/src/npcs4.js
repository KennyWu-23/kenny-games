'use strict';
// 蘆灣村、聽雷村、暖泉村過日子的人（沒有任務）：畫法跟 npcs3.js 一樣，造型照 faces4.js 的對話頭像
(function () {
  const K = G.npcKit, { pulse, limb, hand, sin, cos, DK } = K, { TAU, R, lerp, clamp, dim, spike } = G.rig, C = K.C, SNOW = K.SNOW;
  const { make, cap, knot, plum, apron, sideApron, crossRobe, sideCollar, line, beat, vest, bunOf, tache, stubble, pal } = K.kit2, { FUR, HGR, MINT, SAND, IRON, TIMBER, WINE, MOSS, LEATH, INK } = pal, { floorSeat, stoolSeat, felt, RAG, LILAC, LIME, WATER, CORAL } = K.kit3;
  const GING = R('#7a4a1c #b07a34 #dcac5c #f4d490 #fff2cc'), FISH = R('#2c4862 #4c7698 #86b0c8 #c0dce8 #f4fcff'), NET = R('#7a6448 #a89070 #d0bc98 #ecdcc0 #fff8e4'), YAM = R('#4a1c2c #7c3040 #b04e58 #d8848a #f4c0b8'), COAL = R('#2a2030 #443848 #665a66 #948890 #c8c0c4');
  const STB = R('#6a4228 #94643e #bc8656 #d8a878 #f0cca0');
  const mesh = (a, b) => (x, y) => ((Math.floor(x) + Math.floor(y) + 400) % 5 === 0 || (Math.floor(x) - Math.floor(y) + 400) % 5 === 0) ? a : b || null;
  // 頭帶：三個面的位置；tail 側面和背面垂下來的帶子
  const BAND = [[[-9.8, -4.2], [-5, -6.2], [0, -6.8], [5, -6.2], [9.8, -4.2]], [[-9.6, -3.8], [-5, -2.8], [0, -2.4], [5, -2.8], [9.6, -3.8]], [[-10, -4.2], [-4, -6.2], [3, -6.6], [8.6, -5.2]]];
  function band(c, d, col, w = 1.6, tail = 1) {
    const { p, X, Y } = c, v = c.wv(1.4) * 0.6; if (tail && d) for (const T of d === 2 ? [[[-10, -4.2], [-13, -2], [-14.4, 1.6]], [[-10, -4.2], [-12, 0.4], [-12.4, 4.6]]] : [[[0, -2.4], [-2.4, 1.6], [-3.2, 5.6]], [[0, -2.4], [2.2, 1.4], [3.4, 6.4]]]) p.begin().chain(T.map(([x, y], i) => [X(x), Y(y) + v * i]), 1.5, 1).fill(col, { r: 1.6, b: -0.04 });
    p.begin().chain(BAND[d].map(q => [X(q[0]), Y(q[1])]), w, w).fill(col, { r: w + 0.1, b: 0.08 });
  }
  const tuft = (c, L, col) => { const { p, X, Y, S } = c; for (const [x, y, u, v, r] of L) spike(p, X(x), Y(y), S(r || 2.8), X(u) + c.wv(1.3) * 0.4, Y(v), col, { b: 0.06, edge: 0.8 }); };
  const mouth = (c, col = '#a04848') => { c.p.px(c.cx, c.Y(6.8), col); c.p.px(c.cx - 1, c.Y(6.8), col); };

  // ───── 蘆灣村 ─────
  const fishBasket = (c, x, y, q) => { // 扁擔兩頭的魚簍：扁扁的竹籃，露出幾尾魚
    const { p } = c, t = (c.go ? sin(c.a - 0.9) * 1.8 : c.wv(0.6) * 0.5) * q, bx = x + t, by = y + 16; for (const k of [-1, 1]) p.begin().chain([[x, y], [bx + k * 6, by]], 0.6, 0.6).fill(C.STRAW, { r: 0.9 });
    for (const [u, v, a] of [[-2.6, -1.8, -0.3], [2.4, -2.2, 0.25]]) { p.begin().ell(bx + u, by + v, 4, 1.7, a).fill(FISH, { r: 1.7, b: 0.12 }); p.begin().poly([[bx + u + Math.sign(u) * 3.4, by + v], [bx + u + Math.sign(u) * 6.4, by + v - 2.2], [bx + u + Math.sign(u) * 6, by + v + 1.6]]).fill(FISH, { r: 1.2 }); p.px(bx + u - Math.sign(u) * 2, by + v - 0.6, DK); }
    p.begin().poly([[bx - 7.4, by - 0.6], [bx + 7.4, by - 0.6], [bx + 5, by + 5.4], [bx - 5, by + 5.4]]).fill(C.STRAW, { r: 3, paint: (u, v) => (Math.floor(u - bx) + Math.floor(v - by) * 2 + 60) % 4 === 0 ? C.STRAW[1] : null }); line(p, [bx - 7, by], [bx + 7, by], 15, C.STRAW[3]);
  };
  // 雙胞胎：同一張臉、同一個髮型，衣服和頭帶不一樣；手上拿一顆扁石頭，拋一拋
  const twin = (top, bandC, o) => make(Object.assign({
    hs: 1.05, tl: 11.6, tw: 5.6, sw: 6.6, ll: 14, lr: 2.4, neck: -0.2, sp: 0.4, foot: 1.18, gait: 1.1, walks: 1, skin: C.TAN, leg: C.CREAM, calf: 1, shoe: C.TAN, top, bare: 2, th: 2.1, al: 5.4, reach: 11.4, sash: bandC, eyes: 'dot', ears: 1, hc: C.HBR, cut: 'man', brow: C.HBR[0], lip: '#a04848',
    R: c => c.go ? [-9.4, 9.6] : [-9.4, 7.4], Rs: c => c.go ? [2.6 + c.swing(false), 10.4] : [7.4, 7], itemR(c, A, f) { const { p } = c, h = c.go ? 0 : clamp((c.i - 16) / 10, 0, 1), y = A[1] - 1.8 - sin(h * Math.PI) * 8; p.begin().ell(A[0], y, 2.7, 1.4).fill(f(C.SLATE), { r: 1.4, b: 0.16 }); p.px(A[0] - 1, y - 0.6, '#ffffff'); },
    outfit(c) { const { p, tx, ty } = c; p.begin().poly([[tx - 2.4, ty - 0.2], [tx + 2.4, ty - 0.2], [tx, ty + 6]]).fill(C.TAN, { r: 2.4, edge: 0 }); for (let k = 0; k < 7; k++) for (const q of [-1, 1]) p.px(tx + q * (2.6 - k * 0.4), ty + k, C.CREAM[3]); },
    hat(c, d) { tuft(c, o.up, C.HBR); band(c, d, bandC, 1.5, 1); }
  }, o.o));

  const P = {
    // 阿海：盤腿坐在漁網堆裡補網，土黃布巾包頭、藍背心、曬黑的手臂。小動作：針一上一下，偶爾把線拉長
    netmender: make({
      hs: 1.1, tl: 14.2, tw: 6.8, sw: 8.6, ll: 6.4, lr: 2.8, neck: -0.2, only: [0], skin: C.TAN, leg: C.SLATE, shoe: C.TAN, top: C.BLUE, bare: 2, th: 2.7, eyes: 'dot', ears: 1, hc: C.HBR, cut: 'man', brow: C.HBR[0], lip: '#a04848',
      seat(c) { floorSeat(c, C.SLATE, C.TAN); },
      R: c => { const g = pulse(c.i, 14, 27); return [lerp(-4.6, -8.6, g) + beat(c, 0, 14, 2) * 0.6, lerp(11.4, 3.4, g) + sin(c.a * 2) * (1 - g)]; }, L: () => [5, 11.8],
      itemR(c, A) { const { p } = c; line(p, [A[0], A[1] - 1], [2, c.ty + 13], 12, '#fffaf0'); p.begin().cap(A[0] - 1, A[1] - 1, 0.8, A[0] + 3.4, A[1] - 3.6, 0.5).fill(TIMBER, { r: 1, b: 0.16 }); },
      outfit(c) { const { p, tx, ty } = c; p.begin().poly([[tx - 2.6, ty - 0.2], [tx + 2.6, ty - 0.2], [tx, ty + 7]]).fill(C.TAN, { r: 2.6, edge: 0 }); },
      armsBack(c) { const { p } = c; p.begin().poly([[-9, -11], [-3, -13], [5, -12.6], [10, -10], [17, -3], [21, 1.6], [12, 3.6], [0, 2.6], [-13, 3.6], [-22, 1.4], [-16, -4]], true).fill(NET, { r: 4, b: -0.04, paint: mesh(NET[0]) }); for (const [x, y] of [[-20, 1.4], [-11, 3], [1, 2.4], [12, 3], [20, 1.4]]) p.begin().ell(x, y, 1.9, 1.7).fill(C.RED, { r: 1.7, b: 0.1 }); },
      hat(c, d) { cap(c, d, C.YEL, { y: -4.6, h: 12.6, w: 9.8, rim: C.YEL, rw: 1.4 }); knot(c, 9.4, -4.4, C.YEL, 0.8); }
    }),
    // 阿珠：曬魚的姑娘，長辮子垂在胸前、橘色髮帶別一片貝殼、米白短衫珊瑚色圍裙，拿著蒲扇趕貓
    fishmaid: make({
      hs: 1.08, tl: 14, tw: 5.5, sw: 7, ll: 19, lr: 2.4, neck: 1, skin: C.FAIR, leg: C.BLUE, shoe: C.STRAW, top: C.CREAM, hem: [9.8, 6.4, C.BLUE], folds: [-3.4, 3.6], eyes: 'dot', hc: C.HBR, cut: 'girl', lip: '#c84a4c', th: 2.1,
      R: c => { const g = pulse(c.i, 10, 30); return [lerp(-10.4, -11.6, g) + beat(c, 12, 28, 3) * 2, lerp(9.4, 3.6, g)]; }, Rs: c => { const g = pulse(c.i, 10, 30); return [lerp(7, 10.4, g) + beat(c, 12, 28, 3) * 1.6, lerp(9.4, 4.4, g)]; },
      itemR(c, A, f, d) { const { p } = c, t = beat(c, 12, 28, 3) * 0.4 + (d === 2 ? 0.5 : -0.3), dx = sin(t), dy = -cos(t); p.begin().cap(A[0] - dx * 3, A[1] - dy * 3, 0.9, A[0] + dx * 4, A[1] + dy * 4, 0.9).fill(f(C.WOOD), { r: 1.1, b: 0.1 }); p.begin().ell(A[0] + dx * 9, A[1] + dy * 9, 5.4, 6, t).fill(f(C.STRAW), { r: 3, b: 0.1, paint: (x, y) => { const a = Math.atan2(y - A[1] - dy * 4, x - A[0] - dx * 4); return Math.floor((a + 9) * 6) % 3 === 0 ? f(C.STRAW)[1] : null; } }); },
      outfit(c) { crossRobe(c, CORAL, 1.1); apron(c, CORAL, 0.9, 7.4); }, sd: { outfit(c) { sideCollar(c, CORAL); sideApron(c, CORAL, 7.4); } },
      hairBack2(c, d) { if (d === 0) return; const { p, X, Y } = c, w = c.wv(1.2) * 0.6, x = d === 2 ? -5 : 0; braid(p, [[X(x), Y(6)], [X(x - (d === 2 ? 2 : 0.6)) + w * 0.5, Y(13)], [X(x - (d === 2 ? 2.4 : 0)) + w, Y(20)]]); },
      hat(c, d) { const { p, X, Y } = c; band(c, d, C.GOURD, 1.5, 0); if (d === 0) { const w = c.wv(1.2) * 0.4; braid(p, [[X(7.6), Y(4.4)], [X(8), Y(11)], [X(6.6) + w, Y(18.4)]]); } if (d !== 1) { const x = X(d === 2 ? 1.6 : -6.4), y = Y(-6.6); p.begin().poly([[x - 2.8, y - 1.4], [x, y - 3.2], [x + 2.8, y - 1.4], [x, y + 2.6]], true).fill(C.PINK, { r: 2, b: 0.16 }); p.px(x, y - 1, C.PINK[1]); p.px(x, y, C.PINK[1]); } }
    }),
    // 魚販：沿岸叫賣的大叔，額頭綁一圈毛巾、下巴有鬍碴、深藍短褂，扁擔兩頭是扁扁的魚簍
    fishmonger: make({
      hs: 1.11, tl: 15, tw: 7.4, sw: 9, ll: 18.8, lr: 3, neck: -0.2, sp: 0.4, belly: 1.05, walks: 1, skin: C.TAN, leg: C.BROWN, calf: 1, shoe: C.STRAW, top: INK, sash: C.GOURD, eyes: 'bold', nose: 1, ears: 1, hc: C.HBK, cut: 'man', bare: 2, th: 2.8, brow: C.HBK[0], fw: 9,
      back(c) { const { p, ty } = c; p.begin().chain([[-21, ty + 1.8], [0, ty - 1], [21, ty + 1.8]], 1.3, 1.3).fill(C.WOOD, { r: 1.4, b: 0.1 }); for (const q of [-1, 1]) fishBasket(c, q * 20, ty + 1.8, q); },
      R: c => [-17 - (c.go ? sin(c.a - 0.9) : 0), 9.6], L: c => [17 + (c.go ? sin(c.a - 0.9) : 0), 9.6], Rs: () => [13.6, 8], Ls: c => [2.4 + (c.swing ? c.swing(!c.near(true)) : 0), 15],
      outfit(c) { const { p, tx, ty } = c; p.begin().poly([[tx - 2.8, ty - 0.2], [tx + 2.8, ty - 0.2], [tx, ty + 8]]).fill(C.TAN, { r: 2.6, edge: 0 }); for (let k = 0; k < 9; k++) for (const q of [-1, 1]) { p.px(tx + q * (3 - k * 0.34), ty + k, C.CREAM[3]); } },
      sd: { be: 1, mid(c) { const { p, ty } = c; p.begin().chain([[-21, ty + 2], [0, ty - 0.6], [21, ty + 2]], 1.3, 1.3).fill(C.WOOD, { r: 1.4, b: 0.12 }); fishBasket(c, -20, ty + 2, 1); fishBasket(c, 20, ty + 2, -1); }, head(c) { stubble(c, STB, 2); } },
      head(c) { stubble(c, STB, 0); const { p, cx, Y } = c; for (let k = -2; k < 3; k++) p.px(cx + k, Y(6.4), '#7a2c30'); for (let k = -1; k < 2; k++) p.px(cx + k, Y(6.4) + 1, '#c85858'); },
      hat(c, d) { const { p, X, Y } = c; tuft(c, [[-4, -9, -6, -14, 2.6], [0, -10, 0.4, -15.2, 2.8], [4, -9, 6.4, -13.6, 2.6]], C.HBK); p.begin().chain(BAND[d].map(q => [X(q[0]), Y(q[1])]), 2.1, 2.1).fill(C.CREAM, { r: 2, b: 0.1, paint: (x, y) => Math.floor(x + y * 0.6 + 90) % 5 === 0 ? C.BLUE[3] : null }); if (d === 0) { p.begin().ell(X(0.4), Y(-7.2), 2.6, 2).fill(C.CREAM, { r: 2, b: 0.16 }); for (const q of [-1, 1]) p.begin().cap(X(0.4), Y(-7.4), 1.3, X(q * 3.6), Y(-10.6), 0.9).fill(C.CREAM, { r: 1.4, b: 0.1 }); } }
    }),
    // 大浪、小浪：雙胞胎。大浪藍背心橘頭帶，小浪橘背心藍頭帶、頭頂多翹一撮毛
    bigwave: twin(C.BLUE, C.GOURD, { up: [[-4, -8, -8, -13.4], [0, -9, -1, -15.6, 3], [4, -8, 6.4, -13.6]], o: { hs: 1.07 } }),
    smallwave: twin(C.GOURD, C.BLUE, { up: [[-4, -8, -7, -12.6], [1, -9, 5, -17.6, 2.4], [4, -8, 8, -12]], o: { hs: 1.05, tl: 11, ll: 13 } }),
    // 漁家阿嬤：坐在小凳子上縫小衣服，米白頭巾在下巴打結，靛藍短衫。小動作：針拉起來，再縫下去
    fishgran: make({
      hs: 1.12, tl: 13.2, tw: 6.8, sw: 7.6, ll: 12, lr: 2.6, neck: -0.8, only: [0], fw: 8.8, skin: C.OLD, leg: C.NAVY, shoe: C.SHOE, top: C.NAVY, eyes: 'arc', nose: 1, hc: SNOW, cut: 'part', al: 6.2,
      seat(c, d) { stoolSeat(c, d, C.SLATE, C.SHOE); },
      R: c => { const g = Math.max(0, sin(c.a * 2)); return [-3.4 - g * 5, 9.6 - g * 5]; }, L: () => [4.6, 10.4],
      itemR(c, A) { const { p } = c; line(p, [A[0] + 1, A[1]], [0, c.ty + 12], 9, '#ffffff'); p.px(A[0] + 2, A[1] - 1, '#eef4ff'); p.px(A[0] + 3, A[1] - 2, '#eef4ff'); },
      outfit(c) { crossRobe(c, C.CREAM, 1.1); const { p, tx, ty } = c; for (const x of [-4, 0, 4]) for (const [u, v] of [[-1, 0], [0, -1], [1, 0]]) p.px(tx + x + u, ty + 9.4 + v, C.CREAM[3]); },
      armsBack(c) { const { p, hy } = c, y = hy - 1; p.begin().poly([[-9, y - 1], [-5, y - 3.4], [5, y - 3.4], [9.4, y - 1], [8, y + 2], [5.4, y + 1], [6, y + 7], [-6, y + 7], [-5.4, y + 1], [-8, y + 2]], true).fill(C.YEL, { r: 3, b: 0.06 }); p.begin().poly([[-2, y - 3], [2, y - 3], [0, y]]).fill(C.RED, { r: 1.4, edge: 0.7 }); for (let k = 0; k < 4; k++) p.px(3, y + 1 + k * 1.6, C.YEL[0]); },
      head(c) { mouth(c); }, hat(c) { const { p, X, Y, S, cx } = c; p.begin().poly([[X(-10.4), Y(7)], [X(-11), Y(-2)], [X(-8.6), Y(-9.6)], [X(-3.6), Y(-12.8)], [X(3.6), Y(-12.8)], [X(8.6), Y(-9.6)], [X(11), Y(-2)], [X(10.4), Y(7)], [X(7.4), Y(9.8)], [X(8.4), Y(2)], [X(7.4), Y(-3.4)], [X(3.4), Y(-6)], [X(-3.4), Y(-6)], [X(-7.4), Y(-3.4)], [X(-8.4), Y(2)], [X(-7.4), Y(9.8)]], true).fill(C.CREAM, { r: S(3.4), b: 0.04, paint: (x, y) => { const a = Math.round((x - cx) / 4.4), b = Math.round((y - Y(-10)) / 4), u = x - cx - a * 4.4 - (b & 1) * 2.2, v = y - Y(-10) - b * 4; return u * u + v * v < 0.8 ? C.BLUE[2] : null; } }); for (const q of [-1, 1]) p.begin().chain([[X(q * 7.6), Y(9)], [cx, Y(11.4)]], 1.5, 1.3).fill(C.CREAM, { r: 1.5, b: -0.02 }); for (const q of [-1, 1]) p.begin().cap(cx, Y(11.4), 1.4, X(q * 3.6), Y(14.4), 1).fill(C.CREAM, { r: 1.4, b: 0.06 }); p.begin().ell(cx, Y(11.4), 1.7, 1.5).fill(C.CREAM, { r: 1.6, b: 0.14 }); }
    }),

    // ───── 聽雷村 ─────
    // 薑農：寬邊草帽、脖子圍綠毛巾、背著竹簍，手上一塊老薑。小動作：舉到鼻子前聞一聞
    gingerman: make({
      hs: 1.1, tl: 14.4, tw: 6.8, sw: 8.2, ll: 18.4, lr: 2.8, neck: -0.6, skin: C.TAN, leg: C.NAVY, calf: 1, shoe: C.STRAW, top: C.RUST, sash: C.CREAM, eyes: 'arc', nose: 1, ears: 1, hc: C.HBR, cut: 'man',
      back(c) { pack(c, 0); }, R: c => { const g = pulse(c.i, 10, 29); return [lerp(-9.8, -4.6, g), lerp(11.6, 4.4, g)]; }, Rs: c => { const g = pulse(c.i, 10, 29); return [lerp(6.4, 10, g), lerp(11, 3.4, g)]; },
      itemR(c, A, f) { const { p } = c; p.begin().ell(A[0] - 0.6, A[1] - 2.6, 4, 2.7, -0.3).ell(A[0] + 2.6, A[1] - 4.8, 2, 2.4, 0.4).ell(A[0] - 3.4, A[1] - 4.8, 1.7, 2.1, -0.4).fill(f(GING), { r: 2.4, b: 0.08 }); line(p, [A[0] - 2.4, A[1] - 4], [A[0] - 1.8, A[1] - 1], 3, f(GING)[1]); line(p, [A[0] + 0.8, A[1] - 4.4], [A[0] + 1.2, A[1] - 1.4], 3, f(GING)[1]); },
      outfit(c) { const { p, tx, ty } = c; p.begin().chain([[tx - 5, ty + 0.4], [tx, ty + 2.6], [tx + 5, ty + 0.4]], 1.9, 1.9).fill(C.GREEN, { r: 1.9, b: 0.08 }); p.begin().chain([[tx + 1.4, ty + 2.6], [tx + 2.6, ty + 8.4]], 1.8, 1.6).fill(C.GREEN, { r: 1.8, b: 0.02 }); for (const q of [-1, 1]) p.begin().cap(tx + q * 5.4, ty + 2.4, 0.9, tx + q * 5.8, ty + 9, 0.9).fill(LEATH, { r: 1, b: 0.08 }); },
      sd: { mid(c) { pack(c, 2); }, outfit(c) { const { p, tx, ty, r } = c; p.begin().chain([[tx - r * 0.4, ty + 0.4], [tx + r * 0.8, ty + 1.8]], 1.9, 1.9).fill(C.GREEN, { r: 1.9, b: 0.08 }); p.begin().chain([[tx + r * 0.7, ty + 2], [tx + r * 0.7, ty + 7]], 1.6, 1.4).fill(C.GREEN, { r: 1.6 }); } }, bk: { outfit(c) { pack(c, 1); } },
      head(c) { mouth(c); }, hat(c) { felt(c, C.STRAW, C.GREEN); }
    }),
    // 藥鋪徒弟：圓圓的綠帽插一片葉子、淺綠長衫太長了、背著藥簍，手上一張寫滿藥名的紙。小動作：把紙轉過來看
    herbboy: make({
      hs: 1.06, tl: 13, tw: 5.5, sw: 6.8, ll: 16.6, lr: 2.3, neck: 0.4, foot: 1.1, gait: 1.1, walks: 1, skin: C.FAIR, leg: C.CREAM, shoe: C.SHOE, top: LIME, sash: C.RUST, hem: [8.8, 5.4, LIME], trim: C.CREAM[3], eyes: 'dot', ears: 0.9, hc: C.HBK, cut: 'man', brow: C.HBK[0], lip: '#a04848', th: 2.1, al: 6, reach: 13.4,
      back(c) { pack(c, 0, 1); }, R: c => { const g = c.go ? 0 : pulse(c.i, 8, 29); return [lerp(-8.8, -5, g), lerp(11.4, 5, g)]; }, Rs: c => { const g = c.go ? 0 : pulse(c.i, 8, 29); return [lerp(4.4, 9, g), lerp(10.6, 5, g)]; },
      itemR(c, A, f) { const { p } = c, y = A[1] - 3; p.begin().poly([[A[0] - 3.6, y - 4.2], [A[0] + 3.8, y - 4.6], [A[0] + 4, y + 3.6], [A[0] - 3.4, y + 4]]).fill(f(C.CREAM), { r: 2, b: 0.12 }); for (let k = 0; k < 3; k++) line(p, [A[0] - 1.8, y - 2.4 + k * 2.2], [A[0] + 2, y - 2.6 + k * 2.2], 3, C.HBK[2]); },
      outfit(c) { crossRobe(c, C.CREAM, 1.1); for (const q of [-1, 1]) c.p.begin().cap(c.tx + q * 4.6, c.ty + 2, 0.8, c.tx + q * 5, c.ty + 8, 0.8).fill(LEATH, { r: 1, b: 0.08 }); }, sd: { mid(c) { pack(c, 2, 1); }, outfit(c) { sideCollar(c, C.CREAM); } }, bk: { outfit(c) { pack(c, 1, 1); } },
      hat(c, d) { cap(c, d, C.GREEN, { y: -5, h: 12.6, w: 9.4, rim: C.CREAM, rw: 1.1 }); const { p, X, Y } = c, x = d === 2 ? -1 : 0, w = c.wv(1.3) * 0.5; p.begin().ell(X(x + 1.6) + w, Y(-14.4), 1.7, 3, 0.5).fill(LIME, { r: 1.8, b: 0.12 }); p.begin().ell(X(x - 1.6) + w, Y(-13.8), 1.5, 2.4, -0.6).fill(LIME, { r: 1.6, b: 0.04 }); }
    }),
    // 大力：鼓隊的大個子，寬肩膀粗手臂、紅背心胸前一道金色閃電。小動作：兩手輪流拍大腿
    bigdrum: make({
      hs: 1.12, tl: 16, tw: 8.6, sw: 10.6, ll: 17.6, lr: 3.4, neck: -0.8, sp: 1, fw: 9.2, foot: 1.08, skin: C.TAN, leg: C.CREAM, calf: 1, shoe: C.SHOE, top: C.RED, sash: C.GOLD, eyes: 'bold', nose: 1, ears: 1, hc: C.HBK, cut: 'man', bare: 1, th: 3.5, al: 7.2, brow: C.HBK[0], browW: 2, lip: '#8a3c3c',
      R: c => [-10.6, 15.4 - Math.max(0, sin(c.a * 2)) * 6], L: c => [10.6, 15.4 - Math.max(0, -sin(c.a * 2)) * 6], Rs: c => [7.4, 15.4 - Math.max(0, sin(c.a * 2)) * 6], Ls: c => [7.4, 15.4 - Math.max(0, -sin(c.a * 2)) * 6],
      outfit(c) { bolt(c, 0); }, sd: { be: 1, outfit() {} }, bk: { outfit(c) { bolt(c, 0); } }, hat(c, d) { tuft(c, [[0, -10, 0.6, -16.4, 3.4], [-1.6, -10, -4, -14.6, 2.4], [2, -10, 5, -14.4, 2.4]], C.HBK); band(c, d, C.GOLD, 1.6, 1); }
    }),
    // 大聲：鼓隊喊拍子的瘦高個，同一件紅背心、頭髮豎得高高的，拿一節竹筒當喇叭。小動作：舉到嘴邊大喊
    loudboy: make({
      hs: 1.06, tl: 14.6, tw: 5.4, sw: 7.6, ll: 23.4, lr: 2.4, neck: 1, skin: C.FAIR, leg: C.CREAM, calf: 1, shoe: C.SHOE, top: C.RED, sash: C.GOLD, eyes: 'dot', ears: 1, hc: C.HBR, cut: 'man', bare: 1, th: 2.2, brow: C.HBR[0],
      R: c => { const g = pulse(c.i, 6, 24); return [lerp(-10.4, -5.4, g), lerp(13, -0.4, g)]; }, Rs: c => { const g = pulse(c.i, 6, 24); return [lerp(4.4, 10, g), lerp(13.6, 0, g)]; },
      itemR(c, A, f, d) { const { p } = c, g = pulse(c.i, 6, 24), s = d === 2 ? 1 : -1, x = A[0] + s * lerp(0, 1.6, g), y = A[1] - 1.6; p.begin().poly(d === 2 ? [[x - 4, y - 1.6], [x + 5, y - 4], [x + 5, y + 4], [x - 4, y + 1.6]] : [[x - 2.4, y - 4.4], [x + 2.4, y - 4.4], [x + 3.6, y + 3.4], [x - 3.6, y + 3.4]]).fill(f(LIME), { r: 2.6, b: 0.1 }); if (d === 2) p.begin().ell(x + 5, y, 1.4, 4).fill(f(LIME), { r: 1.4, b: -0.2 }); else p.begin().ell(x, y + 3.4, 3.6, 1.3).fill(f(LIME), { r: 1.2, b: -0.22 }); if (g > 0.8 && c.i % 4 < 2) for (const [u, v] of d === 2 ? [[9, -5], [11, 0], [9, 5]] : [[-9, -2], [-10, 3], [-8, 8]]) { p.px(x + u, y + v, '#ffffff'); p.px(x + u + s, y + v, '#fff0a0'); } },
      outfit(c) { bolt(c, 0.8); }, bk: { outfit(c) { bolt(c, 0.8); } }, head(c) { const { p, cx, Y } = c, g = pulse(c.i, 6, 24) > 0.5 ? 1 : 0; for (let v = 0; v <= 1 + g * 2; v++) for (let k = -1 - g; k < 1 + g; k++) p.px(cx + k, Y(5.6) + v, v ? '#c84a50' : '#6a2028'); },
      sd: { outfit() {}, head(c) { const { p, X, Y } = c; for (let k = 0; k < 3; k++) p.px(X(7.4) - k, Y(6), '#8a2c34'); } }, hat(c, d) { tuft(c, [[-5, -8, -8, -14.6], [-1.6, -9, -3, -18.4, 3], [2, -9, 2.4, -19, 3], [5, -8, 7.6, -14.4]], C.HBR); band(c, d, C.GOLD, 1.5, 1); }
    }),
    // 數雷先生：坐在大石頭上的老書生，黑方巾、紫長袍、長長的灰鬍子。小動作：伸出手指一聲一聲地數
    thundersage: make({
      hs: 1.12, tl: 14.4, tw: 6.4, sw: 7.8, ll: 10, lr: 2.6, neck: -0.4, only: [0], skin: C.OLD, leg: LILAC, shoe: C.SHOE, top: LILAC, sash: INK, eyes: 'dot', nose: 1, ears: 1, blush: 0, hc: HGR, cut: 'man', beard: [4.6, 12], bc: HGR, brow: HGR[1],
      seat(c) { const { p, hx, hy, r } = c; p.begin().poly([[-19, 1], [-18, -5], [-12, -9.4], [0, -10.4], [12, -9.4], [18, -4.6], [19, 1], [10, 3], [-10, 3]], true).fill(C.SLATE, { r: 5, b: 0.04 }); line(p, [-14, -5], [-9, -2], 6, C.SLATE[1]); line(p, [10, -6], [14, -1], 6, C.SLATE[1]); for (const q of [-1, 1]) p.begin().ell(q * 4.6, 1, 3.4, 2.1).fill(C.SHOE, { r: 2, b: 0.08 }); p.begin().poly([[hx - r, hy - 3.6], [hx + r, hy - 3.6], [r + 4.6, hy + 2], [r + 3.4, -0.4], [0, 0.6], [-r - 3.4, -0.4], [-r - 4.6, hy + 2]], true).fill(LILAC, { r: 5, b: 0.02 }); for (const x of [-3, 3.4]) line(p, [x, hy + 2], [x * 1.2, -1], 6, LILAC[1]); },
      R: c => { const k = Math.floor(c.i / 8), u = pulse(c.i % 8, 1, 7); return [-8.6, 5.4 - u * 2.4 + k * 0]; }, L: () => [6.4, 12.6],
      itemR(c, A) { const { p } = c, n = 1 + Math.floor(c.i / 8) % 4; for (let k = 0; k < n; k++) p.begin().cap(A[0] - 2 + k * 1.5, A[1] - 1, 0.7, A[0] - 3 + k * 1.9, A[1] - 5.2, 0.6).fill(C.OLD, { r: 0.9, b: 0.12 }); },
      outfit(c) { crossRobe(c, C.CREAM, 1.2); },
      hat(c) { const { p, X, Y, S } = c, w = c.wv(1.1) * 0.5; for (const q of [-1, 1]) p.begin().chain([[X(q * 8.6), Y(-7)], [X(q * 11.6) + w, Y(-1)], [X(q * 11) + w * 1.6, Y(6.4)]], 1.7, 1.3).fill(INK, { r: 1.7, b: 0.04 }); p.begin().poly([[X(-9.4), Y(-5)], [X(-8.6), Y(-15)], [X(-3), Y(-16.4)], [X(3), Y(-16.4)], [X(8.6), Y(-15)], [X(9.4), Y(-5)], [X(4), Y(-7)], [X(-4), Y(-7)]]).fill(INK, { r: S(4), b: 0.02 }); p.begin().chain([[X(-9.4), Y(-5.4)], [X(-4), Y(-7.4)], [X(4), Y(-7.4)], [X(9.4), Y(-5.4)]], 1.3, 1.3).fill(LILAC, { r: 1.4, b: 0.12 }); p.begin().ell(X(0), Y(-9.6), 1.9, 1.9).fill(C.GOLD, { r: 1.8, b: 0.12 }); }
    }),
    // 織布阿婆：坐在織布機前面，白髮在腦後挽一個髻、花布髮帶、粉紅短衫。小動作：梭子推過去、拉回來
    weavergran: make({
      hs: 1.11, tl: 13.2, tw: 6.2, sw: 7.2, ll: 12, lr: 2.5, neck: -0.6, only: [0, 2, 3], skin: C.OLD, leg: WINE, shoe: C.SHOE, top: C.PINK, eyes: 'arc', nose: 1, hc: SNOW, cut: 'part', al: 6.2, lip: '#a04848',
      hairBack2(c, d) { if (d === 0) { const { p, X, Y, S } = c; p.begin().ell(X(0), Y(-11), S(5.4), S(4)).fill(SNOW, { r: S(3), b: 0 }); } },
      seat(c, d) { stoolSeat(c, d, WINE, C.SHOE); }, R: () => [-5, 11], L: () => [5, 11], Rs: c => [11.4 + sin(c.a * 2) * 2.4, 8.4], Ls: c => [11.4 - sin(c.a * 2) * 2.4, 8.6],
      outfit(c) { crossRobe(c, C.CREAM, 1.1); }, sd: { outfit(c) { sideCollar(c, C.CREAM); } },
      hat(c, d) { const { p, X, Y, S } = c; if (d === 2) { p.begin().ell(X(-9.6), Y(1.4), S(4.4), S(4)).fill(SNOW, { r: S(3), b: 0.04 }); p.begin().cap(X(-12.6), Y(-2), 0.8, X(-6.4), Y(5), 0.8).fill(C.WOOD, { r: 1, b: 0.12 }); } if (d !== 1) plum(c, d === 2 ? -3 : 7.4, d === 2 ? -6.4 : -5.4, C.RED); if (d === 0) { p.begin().cap(X(-12), Y(-7), 0.8, X(-6), Y(-10.4), 0.8).fill(C.WOOD, { r: 1, b: 0.12 }); } }
    }),

    // ───── 暖泉村 ─────
    // 鏟雪大叔：藍色厚棉襖、綠毛線帽一顆白毛球、紅圍巾，扛一把木雪鏟。小動作：鏟子往地上頓一頓
    shoveler: make({
      hs: 1.1, tl: 15.6, tw: 7.8, sw: 9.2, ll: 17, lr: 3, neck: -0.8, belly: 1.04, walks: 1, fw: 9, skin: C.FAIR, leg: C.BROWN, shoe: LEATH, top: C.BLUE, hem: [10.4, 4.6, C.BLUE], trim: SNOW[3], sash: C.BROWN, eyes: 'dot', nose: 1, hc: C.HBR, cut: 'man', brow: C.HBR[0], browW: 2, th: 3, wide: 1.1,
      R: c => [-12, 9.4 - Math.max(0, beat(c, 12, 26, 2)) * 2.4], Rs: c => [12.4 + (c.go ? sin(c.a) * 0.8 : 0), 8.8 - Math.max(0, beat(c, 12, 26, 2)) * 2.4],
      itemR(c, A, f) { const { p } = c, up = Math.max(0, beat(c, 12, 26, 2)) * 2.4, x = A[0], y1 = -3 - (c.go ? 4 : 0) - up; p.begin().cap(x, y1 - 8, 1.2, x, A[1] - 17, 1.2).fill(f(C.WOOD), { r: 1.4, b: 0.12 }); p.begin().cap(x - 3, A[1] - 17, 1.2, x + 3, A[1] - 17, 1.2).fill(f(C.WOOD), { r: 1.4, b: 0.16 }); p.begin().poly([[x - 5.4, y1 - 9], [x + 5.4, y1 - 9], [x + 5, y1 + 1.6], [x, y1 + 3], [x - 5, y1 + 1.6]]).fill(f(TIMBER), { r: 2.6, b: 0.1 }); line(p, [x - 4.6, y1 + 1], [x + 4.6, y1 + 1], 9, SNOW[4]); line(p, [x - 4.6, y1 + 2], [x + 4.6, y1 + 2], 9, SNOW[3]); },
      outfit(c) { quilt(c); scarf(c, 0, C.RED); }, sd: { be: 1, outfit(c) { scarf(c, 2, C.RED); } }, bk: { outfit(c) { scarf(c, 1, C.RED); } }, head(c) { stubble(c, STB, 0); mouth(c); },
      hat(c, d) { knit(c, d, C.GREEN); }
    }),
    // 小雪球：整個人包在淺藍棉襖裡，連帽滾一圈白毛，圓得像一顆雪球。小動作：把雪球拋起來接住
    snowball: make({
      hs: 1.05, tl: 11.6, tw: 7, sw: 7, ll: 11.4, lr: 2.7, neck: -1.4, sp: 0.4, belly: 1.12, noNeck: 1, foot: 1.15, gait: 1.1, walks: 1, skin: C.FAIR, leg: C.SLATE, shoe: LEATH, top: FISH, hem: [8.6, 2.6, FISH], trim: '#ffffff', eyes: 'dot', hc: C.HBR, cut: 'girl', al: 5.2, th: 2.6, reach: 10.6, lip: '#c04a50',
      R: c => c.go ? [-9.8, 8.6] : [-9.8, 6], Rs: c => c.go ? [4 + c.swing(false), 9] : [8, 6], itemR(c, A, f) { const { p } = c, h = c.go ? 0 : clamp((c.i - 15) / 11, 0, 1), y = A[1] - 2.8 - sin(h * Math.PI) * 10; p.begin().ell(A[0], y, 2.8, 2.7).fill(SNOW, { r: 2.4, b: 0.12 }); },
      outfit(c) { const { p, tx, ty, hy } = c; for (let y = ty + 3; y < hy; y++) p.px(tx, y, FISH[1]); for (const y of [4, 8]) p.begin().ell(tx, ty + y, 1.5, 1.4).fill(SNOW, { r: 1.4, b: 0.1 }); },
      hat(c, d) { const { p, X, Y, S, cx } = c; if (d === 1) { p.begin().ell(cx, Y(-1), S(11), S(11.4)).fill(FISH, { r: S(7), b: 0.02 }); p.begin().ell(cx, Y(9.4), S(6), S(2.4)).fill(FISH, { r: 2, b: -0.08 }); return; }
        const L = d === 2 ? [[2.4, 9.6], [-0.4, 4], [0, -3], [3.4, -7.8], [8.4, -8.6]] : [[-6.4, 9.4], [-9.8, 4], [-9.8, -3], [-6, -7.6], [0, -9.2], [6, -7.6], [9.8, -3], [9.8, 4], [6.4, 9.4]];
        if (d === 2) p.begin().poly([[X(8), Y(-9.4)], [X(2), Y(-12.6)], [X(-6), Y(-11)], [X(-11), Y(-4)], [X(-11), Y(3)], [X(-7), Y(10)], [X(2), Y(10)], [X(-0.4), Y(3)], [X(1), Y(-4)]], true).fill(FISH, { r: S(5), b: 0.02 });
        else { p.begin().poly([[X(-10), Y(-3)], [X(-10.6), Y(-7)], [X(-6), Y(-12)], [X(0), Y(-13.4)], [X(6), Y(-12)], [X(10.6), Y(-7)], [X(10), Y(-3)], [X(6), Y(-7.6)], [X(0), Y(-9)], [X(-6), Y(-7.6)]], true).fill(FISH, { r: S(4), b: 0.06 }); }
        p.begin().chain(L.map(v => [X(v[0]), Y(v[1])]), S(1.9), S(1.9)).fill(SNOW, { r: 2, b: 0.08, paint: (x, y) => (Math.floor(x) * 5 + Math.floor(y) * 3 + 300) % 7 === 0 ? SNOW[1] : null }); }
    }),
    // 烤地瓜伯：深綠氈帽、灰八字鬍、橘圍巾、厚皮襖，拿鐵夾夾著一條熱地瓜。小動作：舉起來吹一吹
    yamman: make({
      hs: 1.13, tl: 15.4, tw: 7.8, sw: 8.8, ll: 16.8, lr: 3, neck: -1, belly: 1.08, fw: 9.2, skin: C.TAN, leg: C.SLATE, shoe: C.SHOE, top: LEATH, hem: [10.6, 4.4, LEATH], trim: FUR[3], eyes: 'arc', nose: 1, ears: 1, hc: HGR, cut: 'man', th: 2.9,
      R: c => { const g = pulse(c.i, 9, 29); return [lerp(-10.6, -8.4, g), lerp(10, 5, g)]; }, Rs: c => { const g = pulse(c.i, 9, 29); return [lerp(7, 9.6, g), lerp(9.6, 5, g)]; },
      itemR(c, A, f, d) { const { p } = c, s = d === 2 ? 1 : -1, x = A[0] + s * 1.2, y = A[1] - 6; for (const k of [-1.4, 1.4]) p.begin().cap(A[0], A[1] + 1, 0.7, x + k, y, 0.7).fill(f(IRON), { r: 0.9, b: 0.16 }); p.begin().ell(x, y - 2, 5.4, 2.8, -0.16 * s).fill(f(YAM), { r: 2.6, b: 0.06 }); p.begin().ell(x + 1, y - 2.6, 2.6, 1.2, -0.16 * s).fill(f(C.YEL), { r: 1.2, b: 0.16, edge: 0.6 }); for (let k = 0; k < 3; k++) { const h = (k * 4 + c.i * 0.4) % 12; p.px(x - 2 + k * 2 + sin(h * 0.7 + k) * 1.2, y - 6 - h, h < 7 ? '#ffffff' : '#dfe8f4'); } },
      outfit(c) { apron(c, C.CREAM, 1, 6); scarf(c, 0, C.GOURD); }, sd: { be: 2, outfit(c) { sideApron(c, C.CREAM, 6); scarf(c, 2, C.GOURD); }, head(c) { tache(c, 2, dim(HGR, 0.62)); } }, bk: { outfit(c) { scarf(c, 1, C.GOURD); } }, head(c) { tache(c, 0, dim(HGR, 0.62)); mouth(c); },
      hat(c, d) { cap(c, d, MOSS, { y: -4.4, h: 12.8, w: 10, rim: FUR, rw: 2.1 }); }
    }),
    // 雪妞的阿爹：紅背心滾白毛、頭頂綁一個髻，左手扶木板、右手拿鐵鎚。小動作：叩叩叩敲三下
    snowdad: make({
      hs: 1.09, tl: 15.2, tw: 7, sw: 8.8, ll: 20, lr: 2.9, neck: 0.2, only: [0], skin: C.FAIR, leg: C.SLATE, shoe: LEATH, top: C.SLATE, sash: C.BROWN, eyes: 'dot', nose: 1, ears: 1, hc: C.HBK, cut: 'man', brow: C.HBK[0], frontL: 1,
      R: c => [-5.6 - Math.max(0, beat(c, 8, 28, 3)) * 3, 6 - Math.max(0, beat(c, 8, 28, 3)) * 3], L: () => [8.6, 12.6],
      itemL(c, A) { const { p } = c; p.begin().poly([[A[0] - 11, A[1] - 6.4], [A[0] + 3.4, A[1] - 6.4], [A[0] + 3.4, A[1] - 0.8], [A[0] - 11, A[1] - 0.8]]).fill(TIMBER, { r: 2, b: 0.06 }); line(p, [A[0] - 9, A[1] - 3.6], [A[0] + 1, A[1] - 3.2], 11, TIMBER[1]); p.px(A[0] - 8, A[1] - 6, IRON[4]); p.px(A[0] - 8, A[1] - 7, IRON[4]); },
      itemR(c, A) { const { p } = c, t = Math.max(0, beat(c, 8, 28, 3)), an = -0.9 - t * 0.7, dx = cos(an), dy = sin(an), H = [A[0] + dx * 8, A[1] + dy * 8]; p.begin().cap(A[0] - dx * 3, A[1] - dy * 3, 1.1, H[0], H[1], 1.1).fill(C.WOOD, { r: 1.3, b: 0.14 }); p.begin().cap(H[0] + dy * 3, H[1] - dx * 3, 2.2, H[0] - dy * 3, H[1] + dx * 3, 2.2).fill(IRON, { r: 2.2, b: 0.14 }); },
      outfit(c) { const { p, tx, ty, hx, hy, r } = c; for (const q of [-1, 1]) { p.begin().poly([[tx + q * r * 0.95, ty + 0.6], [tx + q * 2.4, ty + 0.4], [tx + q * 1.4, hy - 2], [hx + q * r * 1.02, hy - 2]]).fill(C.RED, { r: 3.4, b: 0.02 }); p.begin().chain([[tx + q * 2.8, ty + 0.6], [tx + q * 1.6, hy - 2]], 1.3, 1.3).fill(SNOW, { r: 1.4, b: 0.1 }); } },
      head(c) { stubble(c, STB, 0); mouth(c); }, hat(c, d) { const { p, X, Y, S } = c; p.begin().ell(c.cx, Y(-12), S(4), S(3.4)).fill(C.HBK, { r: S(3), b: 0.08 }); p.begin().ell(c.cx, Y(-9.6), S(3.4), S(1.3)).fill(C.RED, { r: 1.5, b: 0.12 }); }
    })
  };

  // 泡腳大爺、二爺：兩兄弟並排坐在池邊。hot：熱水來了，捲起褲管把腳伸進池子；還沒來的時候裹著毯子縮成一團
  const bro = (o, hot) => make(Object.assign({
    hs: 1.12, tl: hot ? 12 : 13.4, ll: hot ? 5 : 6.4, neck: -0.8, only: [0], skin: C.OLD, shoe: C.OLD, nose: 1, ears: 1, hc: SNOW, cut: 'bald', eyes: hot ? 'arc' : 'dot', blush: hot ? 1.4 : 0.6, shut: hot ? 0 : 0,
    seat(c) {
      const { p, hx, hy } = c;
      p.begin().poly([[-15, -4], [15, -4], [17.4, 2.4], [-17.4, 2.4]]).fill(C.STRAW, { r: 2, b: -0.06, paint: (x, y) => Math.floor(x + y + 60) % 5 === 0 ? C.STRAW[1] : null }); if (!hot) return; // 坐在草墊上，草墊鋪在池邊的石頭上
      for (const q of [-1, 1]) { const k = sin(c.a + q * 1.2) * 1.2; p.begin().cap(q * 7.6, 0, 2.7, q * 7 + k * 0.5, 7 + k * 0.5, 2.2).fill(C.OLD, { r: 2.6, b: 0.02 }); p.begin().ell(q * 7, 8.4, 5, 2).fill(WATER, { r: 2, b: 0.14, edge: 0 }); for (const u of [-3, -2, 3]) p.px(q * 7 + u + k * 0.6, u > 0 ? 8.8 : 7.4, '#ffffff'); }
      for (const q of [-1, 1]) p.begin().cap(hx + q * 3, hy + 1.4, 4, q * 7.6, -2.2, 4).fill(c.o.leg, { r: 3.8, b: 0.06 }); for (const q of [-1, 1]) p.begin().cap(q * 7.6 - 3, 0.8, 1.3, q * 7.6 + 3, 0.8, 1.3).fill(c.o.leg, { r: 1.3, b: 0.2 });
    },
    R: () => hot ? [-8.4, 11.6] : [-2.4, 7.4], L: () => hot ? [8.4, 11.6] : [2.4, 8.2], outfit(c) { crossRobe(c, C.CREAM, 1.1); },
    armsBack(c) { if (hot) return; const { p, ty, sh } = c, w = c.o.sw + 4.4, q = beat(c, 10, 26, 6) * 0.5; p.begin().poly([[q - 5, ty - 1.4], [q + 5, ty - 1.4], [q + w, ty + 3.4], [w + 3.4, -1], [6, 1.4], [0, -0.4], [-6, 1.4], [-w - 3.4, -1], [q - w, ty + 3.4]], true).fill(c.o.rug, { r: 5, b: 0, paint: (x, y) => (Math.floor(x + 60) % 7 === 0 || Math.floor(y + 60) % 7 === 0) ? c.o.rug[1] : null }); p.begin().chain([[q - 4, ty], [q, ty + 4], [q + 4, ty]], 1.8, 1.8).fill(c.o.rug, { r: 1.8, b: 0.12 }); },
    head(c) { if (hot) { const { p, cx, X, Y, S } = c; p.begin().poly([[X(-6), Y(-9)], [X(-5), Y(-12.6)], [X(5), Y(-12.6)], [X(6), Y(-9)], [X(4), Y(-7.6)], [X(-4), Y(-7.6)]], true).fill(C.CREAM, { r: 2.4, b: 0.1 }); line(p, [X(-5), Y(-10)], [X(5), Y(-10)], 9, C.BLUE[2]); } if (!c.o.beard) mouth(c); }
  }, o));
  const ONE = { tw: 7.4, sw: 8.4, lr: 3, fw: 9.2, belly: 1.06, leg: C.NAVY, top: C.BROWN, rug: C.RED, beard: [6, 9] }, TWO = { tw: 5.6, sw: 7.2, lr: 2.5, fw: 8.4, leg: C.BROWN, top: C.TEAL, rug: C.TEAL, brow: SNOW[3], browW: 2 };
  P.footone = bro(ONE, false); P.footonehot = bro(ONE, true); P.foottwo = bro(TWO, false); P.foottwohot = bro(TWO, true);

  // ───── 小零件 ─────
  function braid(p, L) { const n = 7; for (let k = 0; k < n; k++) { const u = k / (n - 1) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(u)), t = u - i, x = lerp(L[i][0], L[i + 1][0], t), y = lerp(L[i][1], L[i + 1][1], t); p.begin().ell(x + (k & 1 ? 0.5 : -0.5), y, 2.5 - k * 0.14, 2.1).fill(C.HBR, { r: 2, b: k & 1 ? 0.06 : -0.02 }); } const e = L[L.length - 1]; p.begin().ell(e[0], e[1] + 1, 1.7, 1.3).fill(C.GOURD, { r: 1.4, b: 0.14 }); }
  function pack(c, d, herb) { // 背上的竹簍：薑或藥草露出來
    const { p, tx, ty, r } = c, x = d === 2 ? tx - r - 4 : tx, w = d === 2 ? 5 : r + 2.6, y = d === 0 ? ty - 1 : ty + 1, L = herb ? [[-3, -3, LIME], [0.6, -5, C.LEAF], [3.4, -3, LIME]] : [[-3, -1.6, GING], [1, -2.6, GING], [4, -1.4, GING]];
    for (const [u, v, col] of L) if (herb) p.begin().ell(x + u * w / 5, y + v, 1.8, 3.4, u * 0.16).fill(col, { r: 1.8, b: 0.06 }); else p.begin().ell(x + u * w / 5, y + v, 2.8, 2.2, u * 0.2).fill(col, { r: 2, b: 0.06 });
    p.begin().poly([[x - w, y], [x + w, y], [x + w * 0.8, y + 13], [x - w * 0.8, y + 13]]).fill(C.STRAW, { r: 3.6, b: -0.04, paint: (u, v) => (Math.floor(u) + Math.floor(v) * 2 + 80) % 4 === 0 ? C.STRAW[1] : null }); line(p, [x - w, y], [x + w, y], Math.ceil(w * 2), C.STRAW[3]);
  }
  function bolt(c, k) { const { p, tx, ty } = c, s = k || 1.15; p.begin().poly([[1.6, 2], [-3.4, 7.4], [-0.4, 7.4], [-2, 12], [3.4, 6], [0.4, 6], [3, 2]].map(([x, y]) => [tx + x * s, ty + y * s])).fill(C.GOLD, { r: 1.8, b: 0.12, edge: 0.7 }); }
  function quilt(c) { const { p, tx, ty, r } = c; for (let k = -2; k < 3; k++) for (const v of [4.6, 9.4]) { const x = tx + k * r * 0.44 + (v > 6 ? 1.6 : 0); if (Math.abs(x - tx) < r * 0.9) { p.px(x, ty + v, C.BLUE[1]); p.px(x + 1, ty + v, C.BLUE[4]); } } for (const y of [3.4, 7.4, 11.4]) p.begin().cap(tx - 1.6, ty + y, 0.7, tx + 1.6, ty + y, 0.7).fill(C.CREAM, { r: 0.9, b: 0.06 }); }
  function scarf(c, d, col) { const { p, tx, ty, r } = c, w = c.wv(1.2) * 0.5; if (d === 2) { p.begin().chain([[tx - r * 0.7, ty + 0.4], [tx + r * 0.7, ty + 1.2]], 2.3, 2.3).fill(col, { r: 2.2, b: 0.08 }); p.begin().chain([[tx - r * 0.6, ty + 1], [tx - r * 1.1 + w, ty + 8]], 1.8, 1.7).fill(col, { r: 1.8 }); return; } p.begin().chain([[tx - 5.6, ty - 0.2], [tx, ty + (d ? 0.6 : 2)], [tx + 5.6, ty - 0.2]], 2.3, 2.3).fill(col, { r: 2.2, b: 0.08 }); p.begin().chain([[tx + 3, ty + 1.6], [tx + 4 + w, ty + 9.6]], 2, 1.9).fill(col, { r: 2 }); for (const k of [-1, 0.4, 1.8]) p.px(tx + 3.6 + k + w, ty + 11.6, col[3]); }
  function knit(c, d, col) { const { p, X, Y, S } = c; cap(c, d, col, { y: -5, h: 13.4, w: 9.8, paint: () => (x, y) => Math.floor(x + 60) % 3 === 0 ? col[1] : null }); const dx = d === 2 ? -0.9 : 0, dip = d === 1 ? 2.4 : -2.2; p.begin().chain([[X(-9.8 + dx), Y(-5)], [X(-5 + dx), Y(-5 + dip * 0.75)], [X(dx), Y(-5 + dip)], [X(5 + dx), Y(-5 + dip * 0.75)], [X(9.8 + dx), Y(-5)]], S(2), S(2)).fill(col, { r: 2.2, b: 0.12, paint: (x, y) => Math.floor(x + 60) % 3 === 0 ? col[1] : null }); p.begin().ell(X(dx), Y(-15), S(3.2), S(3)).fill(SNOW, { r: S(2.6), b: 0.1 }); }
  Object.assign(K.NPC, P); G.npcTowns = G.npcTowns.concat(Object.keys(P));
})();

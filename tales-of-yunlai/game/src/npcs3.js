'use strict';
// 讓小鎮熱鬧起來的居民（沒有任務，各有各的日子）：畫法和零件跟 npcs2.js 一樣，造型照 faces3.js 的對話頭像
// walks＝會走路（先畫好走路的格子）；seat＝坐著或跪著；only＝只畫這幾個方向（坐著的人不會整個轉過去）
(function () {
  const K = G.npcKit, { pulse, limb, hand, smile, basket, sin, cos, DK, EYE } = K, { TAU, R, lerp, clamp, dim, spike } = G.rig, C = K.C, SNOW = K.SNOW;
  const { make, cap, knot, apron, sideApron, crossRobe, sideCollar, line, beat, bowl, vest, bunOf, tache, stubble, pal } = K.kit2, { FUR, HGR, MINT, SAND, COPPER, IRON, TIMBER, WINE, MOSS, LEATH, INK } = pal;
  const RAG = R('#38302c #5c5046 #86766a #ae9e8c #d2c6b0'), LILAC = R('#4a3868 #705a98 #9c86c4 #c4b2e2 #e8dcf8'), SUGAR = R('#8a4408 #c87414 #f4a828 #ffd468 #fff6c8'), LIME = R('#3a5a1c #5e8a2a #8cba44 #bcdc74 #e6f6b0'), WATER = R('#1c5078 #2c7cac #58aed4 #a0daf0 #eafaff'), CORAL = R('#6e2424 #a84036 #dc6c54 #f49c80 #ffd0ba');

  // ───── 坐姿 ─────
  // 盤腿坐在草蓆上
  function floorSeat(c, leg, foot) {
    const { p, hx, hy } = c; p.begin().poly([[-17, -4], [18, -4], [21, 2.6], [-20, 2.6]]).fill(C.STRAW, { r: 2, b: -0.06, paint: (x, y) => (Math.floor(x + y) % 5 === 0 || Math.floor(y) === 1) ? C.STRAW[1] : null });
    for (const q of [1, -1]) p.begin().cap(hx + q * 4, hy - 0.6, 4.4, q * 12, -4.6, 3.6).fill(leg, { r: 3.8 });
    for (const q of [1, -1]) { p.begin().cap(q * 11.6, -3.4, 3.2, -q * 2, -1.4, 2.6).fill(leg, { r: 3, b: q > 0 ? -0.06 : 0.02 }); p.begin().ell(-q * 5, -1, 3.6, 2.1).fill(foot, { r: 2.2, b: 0.04 }); }
  }
  // 坐在小凳子上，裙子蓋住膝蓋
  function stoolSeat(c, d, cloth, shoe) {
    const { p, hx, hy, r } = c;
    if (d === 2) {
      for (const x of [-6, 2]) p.begin().cap(x, -8, 1.2, x + (x < 0 ? -1 : 1), 0, 1.2).fill(C.WOOD, { r: 1.3 }); p.begin().poly([[-8.6, hy + 1.6], [5, hy + 1.6], [5, hy + 4.4], [-8.6, hy + 4.4]]).fill(C.WOOD, { r: 1.6, b: 0.1 });
      for (const [x, f] of [[1.6, c.F], [0, v => v]]) p.begin().poly([[x + 6.4, 0], [x + 6.4, -3.4], [x + 11, -3.6], [x + 14, -2], [x + 14.2, 0]]).fill(f(shoe), { r: 2.2, b: 0.06 });
      p.begin().poly([[-r - 0.6, hy - 3.4], [r * 0.6, hy - 3.6], [10.4, hy - 3], [13, hy], [12.4, -3], [4.6, -3], [4.4, hy + 3], [-r - 0.4, hy + 3.4]], true).fill(cloth, { r: 4.4, b: 0.02 }); for (let y = hy + 3; y < -4; y++) p.px(8.6, y, cloth[1]); return;
    }
    p.begin().poly([[-8, hy + 2], [8, hy + 2], [9, 0], [6.4, 0], [6, -4], [-6, -4], [-6.4, 0], [-9, 0]]).fill(C.WOOD, { r: 1.6 });
    for (const q of [-1, 1]) p.begin().poly([[q * 3 - 2.8, 1], [q * 3 - 2.6, -2.6], [q * 3 + 2.6, -2.6], [q * 3 + 2.8, 1]]).fill(shoe, { r: 2.2, b: 0.06 });
    p.begin().poly([[-r - 2.6, hy + 1], [r + 2.6, hy + 1], [r + 1.6, -2.2], [-r - 1.6, -2.2]]).fill(cloth, { r: 4, b: -0.08 }); p.begin().poly([[hx - r * 0.96, hy - 3.6], [hx + r * 0.96, hy - 3.6], [r + 3.4, hy + 2.4], [0, hy + 3.4], [-r - 3.4, hy + 2.4]], true).fill(cloth, { r: 4, b: 0.1 });
  }

  const P = {
    // 破碗爺：盤腿坐在破草蓆上，亂糟糟的灰白頭髮，補丁衣服，面前一只缺了角的碗。小動作：伸手把碗轉一轉
    beggar: make({
      hs: 1.12, tl: 13.4, tw: 6.6, sw: 7.8, ll: 6.4, lr: 2.6, neck: -1.6, fw: 8.6, only: [0], skin: C.TAN, leg: RAG, shoe: C.TAN, top: RAG, eyes: 'arc', nose: 1, ears: 1, blush: 0, hc: HGR, cut: 'man', brow: HGR[3], browW: 2, beard: [6, 9], bc: HGR,
      seat(c) { floorSeat(c, dim(RAG, 0.9), C.TAN); },
      back(c) { const { p } = c; p.begin().cap(20, 1, 1.4, 9, -43, 1.6).fill(C.WOOD, { r: 1.5, b: 0.1 }); p.begin().ell(8.8, -43.6, 2.6, 2.2).fill(C.WOOD, { r: 2, b: 0.12 }); }, // 靠在肩膀上的拐杖
      R: c => { const g = pulse(c.i, 10, 30); return [lerp(-9.4, -4.6, g) + beat(c, 12, 28, 3) * 1.2, lerp(12.4, 14.4, g)]; }, L: () => [9.4, 12.6],
      outfit(c) { const { p, tx, ty, hx, hy } = c; crossRobe(c, dim(RAG, 0.7), 1.2); p.begin().poly([[tx + 2.4, ty + 7.4], [tx + 6.6, ty + 7], [tx + 6.8, ty + 11], [tx + 2.6, ty + 11.2]]).fill(C.SLATE, { r: 2, edge: 0.7 }); for (const [x, y] of [[2, 8], [2, 10], [7, 8], [7, 10], [4, 6.4], [4, 11.6]]) p.px(tx + x, ty + y, C.CREAM[3]); },
      head(c) { const { p, X, Y, S } = c; for (const [x, u, v, r] of [[-7, -13.4, -7, 3], [-6, -11.4, -12.4, 3.2], [-2, -4.6, -15.6, 3.4], [2.4, 4.4, -15.4, 3.4], [6, 11.6, -11.8, 3.2], [7.6, 13.6, -5.6, 2.8]]) spike(p, X(x), Y(-7), S(r), X(u) + c.wv(1.4) * 0.4, Y(v), HGR, { b: 0.04, edge: 0.7 });
        const g = pulse(c.i, 10, 30), t = beat(c, 12, 28, 3) * 0.8, y = 0.6; p.begin().poly([[-6.4 + t, y - 4], [6.4 + t, y - 4], [3.8 + t, y + 2.6], [-3.8 + t, y + 2.6]]).fill(C.POT, { r: 3.2, b: -0.08 }); p.begin().ell(t, y - 4.2, 6.4, 2).fill(dim(C.POT, 0.6), { r: 1.6, b: -0.1 }); p.begin().poly([[2.4 + t, y - 6.4], [6.8 + t, y - 6.2], [5 + t, y - 2.6]]).fill(C.STRAW, { r: 1.6, b: -0.06, edge: 0 }); line(p, [-2 + t, y - 2.4], [-0.6 + t, y + 1], 4, C.POT[0]); p.px(-1.6 + t, y - 4.2, C.GOLD[3]); p.px(-0.6 + t, y - 4.4, C.GOLD[4]); }
    }),
    // 糖人師傅：白布帽、八字鬍、紫短衫白圍裙，兩手捧著細竹籤，對著糖泡慢慢吹。小動作：糖泡越吹越大，變成一隻兔子
    sugarman: make({
      hs: 1.12, tl: 14.4, tw: 7, sw: 8.2, ll: 18.8, lr: 2.8, neck: -0.2, belly: 1, skin: C.FAIR, leg: C.SLATE, shoe: C.SHOE, top: LILAC, eyes: 'arc', nose: 1, ears: 1, hc: C.HBR, cut: 'man',
      R: () => [-6.4, 3.2], L: () => [3.4, 5.4], Rs: () => [10.6, 2.6], Ls: () => [8.6, 5],
      itemR(c, A, f, d) { const { p } = c, g = clamp((c.i - 3) / 20, 0, 1) * (c.i < 30 ? 1 : 0.4), x = A[0] + (d === 2 ? 2.4 : -4.6), y = A[1] - 6.4, r = 2 + g * 3.2; p.begin().cap(A[0] + (d === 2 ? 0 : 1), A[1] + 4, 0.7, x, y, 0.7).fill(f(C.STRAW), { r: 1 }); p.begin().ell(x, y, r, r * 0.9).fill(SUGAR, { r: r, b: 0.14 }); if (g > 0.55) { p.begin().ell(x - 1.6, y - r - 1.4, 1.1, 2.6, -0.2).ell(x + 1.6, y - r - 1.4, 1.1, 2.6, 0.2).fill(SUGAR, { r: 1.4, b: 0.2 }); p.px(x - 1.6, y - 0.6, SUGAR[0]); p.px(x + 1.4, y - 0.6, SUGAR[0]); } p.px(x - r * 0.4, y - r * 0.4, '#ffffff'); if (c.X && d !== 2) line(p, [x + r * 0.7, y + 0.6], [c.X(-1.6), c.Y(6)], 5, SUGAR[2]); },
      outfit(c) { crossRobe(c, C.CREAM, 1.1); apron(c, C.CREAM, 1, 7); }, sd: { be: 0.8, outfit(c) { sideCollar(c, C.CREAM); sideApron(c, C.CREAM, 7); }, head(c) { tache(c, 2, C.HBR); } },
      head(c) { tache(c, 0, C.HBR); const { p } = c; p.px(c.cx, c.Y(7), '#a04848'); p.px(c.cx - 1, c.Y(7), '#a04848'); },
      hat(c, d) { cap(c, d, C.CREAM, { y: -4.6, h: 13, w: 9.8, rim: LILAC, rw: 1.3 }); if (d === 1) knot(c, 0, -3, C.CREAM); }
    }),
    // 阿牛：挑水的壯小夥子，肩上一根扁擔、兩頭各掛一桶水，脖子上搭條白毛巾。走路時水桶跟著晃
    waterboy: make({
      hs: 1.1, tl: 14.8, tw: 6.8, sw: 8.8, ll: 20.6, lr: 3, neck: 0.4, sp: 0.4, walks: 1, skin: C.TAN, leg: C.NAVY, calf: 1, shoe: C.STRAW, top: MOSS, sash: C.CREAM, eyes: 'dot', ears: 1, hc: C.HBK, cut: 'man', bare: 2, th: 2.7, brow: C.HBK[0], lip: '#a04848',
      back(c) { const { p, ty } = c; p.begin().chain([[-20, ty + 1.6], [0, ty - 1], [20, ty + 1.6]], 1.3, 1.3).fill(C.STRAW, { r: 1.4, b: 0.06 }); for (const q of [-1, 1]) pail(c, q * 19, ty + 1.6, q); },
      R: c => [-16.6 - (c.go ? sin(c.a - 0.9) : 0), 9.4], L: c => [16.6 + (c.go ? sin(c.a - 0.9) : 0), 9.4], Rs: () => [13.4, 7.8], Ls: c => [2.4 + (c.swing ? c.swing(!c.near(true)) : 0), 15], 
      outfit(c) { const { p, tx, ty } = c; for (const q of [-1, 1]) p.begin().chain([[tx + q * 4.2, ty - 0.2], [tx + q * 4.4, ty + 9.6]], 1.8, 1.7).fill(C.CREAM, { r: 1.8, b: 0.06 }); },
      sd: { mid(c) { const { p, ty, tx } = c; p.begin().chain([[tx + 2, ty], [tx + 3.4, ty + 9.4]], 1.8, 1.7).fill(C.CREAM, { r: 1.8, b: 0.06 }); p.begin().chain([[-20, ty + 1.8], [0, ty - 0.6], [20, ty + 1.8]], 1.3, 1.3).fill(C.STRAW, { r: 1.4, b: 0.1 }); pail(c, -19, ty + 1.8, 1); pail(c, 19, ty + 1.8, -1); } },
      hat(c, d) { const { p, X, Y } = c, L = d === 1 ? [[-9.6, -3.8], [-5, -2.8], [0, -2.4], [5, -2.8], [9.6, -3.8]] : d === 2 ? [[-10, -4.2], [-4, -6.2], [3, -6.6], [8.6, -5.2]] : [[-9.8, -4.2], [-5, -6.2], [0, -6.8], [5, -6.2], [9.8, -4.2]]; p.begin().chain(L.map(v => [X(v[0]), Y(v[1])]), 1.5, 1.5).fill(C.BLUE, { r: 1.6, b: 0.1 }); for (const [x, u, v] of [[-3, -5, -15.4], [1, 1.6, -16.6], [4, 7, -14.6]]) spike(p, X(x), Y(-9), c.S(2.6), X(u) + c.wv(1.2) * 0.4, Y(v), C.HBK, { b: 0.06, edge: 0.8 }); }
    }),
    // 阿桂：跪在大木盆前面洗衣服，藍花布頭巾、挽起袖子。小動作：兩手一前一後搓衣服，泡泡冒上來
    washmaid: make({
      hs: 1.1, tl: 13.6, tw: 5.8, sw: 7.2, ll: 8.6, lr: 2.4, neck: 0.2, only: [0], skin: C.FAIR, leg: C.BLUE, shoe: C.SHOE, top: CORAL, sash: C.CREAM, eyes: 'arc', hc: C.HBR, cut: 'girl', lip: '#c04a50', bare: 2, th: 2.2,
      seat(c) { const { p, hx, hy, r } = c; p.begin().poly([[hx - r, hy - 3.4], [hx + r, hy - 3.4], [11.6, -5], [13.6, 0.6], [-13.6, 0.6], [-11.6, -5]], true).fill(C.NAVY, { r: 5 }); },
      R: c => [-4.6, 12.4 + sin(c.a * 2) * 1.5], L: c => [4.6, 12.4 - sin(c.a * 2) * 1.5],
      outfit(c) { crossRobe(c, C.CREAM, 1.2); },
      armsBack(c) { const { p } = c; tub(p, 0, -5.4); p.begin().ell(-2, -7.4, 6.4, 2.8).ell(4, -7, 5, 2.4).fill(MINT, { r: 2.6, b: 0.1 }); for (const [x, y] of [[-9, -6], [-7, -5], [8.6, -6.4], [9.4, -5], [6.4, -4.4], [-4, -4.2]]) { p.px(x, y, '#ffffff'); p.px(x + 1, y, '#e8f6ff'); }
        for (let k = 0; k < 4; k++) { const h = (k * 4 + c.i * 0.5) % 16; p.px(-9 + k * 6 + sin(h * 0.6 + k) * 1.4, -8 - h, h < 9 ? '#ffffff' : '#cfe8f8'); } },
      hat(c, d) { cap(c, d, C.BLUE, { y: -5, h: 12.8, w: 9.8, rim: C.CREAM, rw: 1, paint: cc => (x, y) => { const a = Math.round((x - cc.X(0)) / cc.S(4)), b = Math.round((y - cc.Y(-8)) / cc.S(3.4)), u = x - cc.X(0) - a * cc.S(4) - (b & 1) * cc.S(2), v = y - cc.Y(-8) - b * cc.S(3.4); return u * u + v * v < 1.2 ? C.CREAM[3] : null; } }); }
    }),
    // 林嬸：坐在小凳子上剝豆子，灰髮髻、酒紅短衫、碎花圍裙，腿上一個竹篩。小動作：一顆一顆剝，不時抬手把豆莢丟到旁邊
    beanaunt: make({
      hs: 1.13, tl: 13.6, tw: 7.2, sw: 8, ll: 12, lr: 2.8, neck: -0.6, belly: 1.06, fw: 9, only: [0, 2, 3], skin: C.FAIR, leg: C.SLATE, shoe: C.SHOE, top: WINE, eyes: 'dot', nose: 1, hc: HGR, cut: 'part', lip: '#a04848', al: 6.2,
      seat(c, d) { stoolSeat(c, d, C.SLATE, C.SHOE); },
      R: c => [-3.4 - Math.max(0, beat(c, 16, 26, 1)) * 5, 9.8 - Math.max(0, beat(c, 16, 26, 1)) * 3 + sin(c.a * 2) * 0.5], L: c => [3.6, 9.8 - sin(c.a * 2) * 0.5], Rs: c => [8.4, 9.6 + sin(c.a * 2) * 0.6 - Math.max(0, beat(c, 16, 26, 1)) * 3], Ls: c => [9.6, 9.8 - sin(c.a * 2) * 0.6],
      outfit(c) { crossRobe(c, C.CREAM, 1.2); }, armsBack(c) { beans(c, 0, c.hy - 1.4, 8.4); }, sd: { be: 1, outfit(c) { sideCollar(c, C.CREAM); }, mid(c) { beans(c, 8.6, c.hy - 5, 6.6); } },
      hat(c, d) { bunOf(c, d, HGR); }
    }),
    // 小胖：圓滾滾的小男孩，光頭上留一塊桃子形的頭髮，綠背心包著肚子，手裡一顆大彈珠。小動作：把彈珠拋起來接住
    fatkid: make({
      hs: 1.06, tl: 11.6, tw: 7.2, sw: 7, ll: 12.2, lr: 2.8, neck: -1, sp: 0.4, belly: 1.14, noNeck: 1, foot: 1.15, gait: 1.1, walks: 1, fw: 9.4, skin: C.FAIR, leg: C.BROWN, calf: 1, shoe: C.SHOE, top: C.GREEN, eyes: 'dot', ears: 1, cut: 'bald', al: 5.4, th: 2.3, reach: 11, bare: 2, lip: '#a04848',
      R: c => c.go ? [-9.8, 9.6] : [-9.8, 6.4], Rs: c => c.go ? [4 + c.swing(false), 9.4] : [7.8, 6.2], itemR(c, A, f) { const { p } = c, h = c.go ? 0 : clamp((c.i - 14) / 12, 0, 1), y = A[1] - 2.6 - sin(h * Math.PI) * 11; p.begin().ell(A[0], y, 2.3, 2.3).fill(C.BLUE, { r: 2.2, b: 0.14 }); p.px(A[0] - 1, y - 1, '#ffffff'); p.px(A[0] + 0.6, y + 0.6, C.GOLD[3]); },
      outfit(c) { const { p, tx, ty, hx, hy } = c; p.begin().poly([[tx - 2.6, ty + 0.6], [tx + 2.6, ty + 0.6], [hx + 3.4, hy - 1.6], [hx - 3.4, hy - 1.6]]).fill(C.RED, { r: 3, edge: 0.75 }); p.px(tx, ty + 6, C.GOLD[3]); p.px(tx + 1, ty + 6, C.GOLD[3]); }, sd: { be: 2, outfit(c) { const { p, tx, ty, hx, hy, r } = c; p.begin().poly([[tx + r * 0.6, ty + 1.6], [tx + r * 1.05, ty + 4], [hx + r * 1.14, hy - 2], [hx + r * 0.4, hy - 2]]).fill(C.RED, { r: 2, edge: 0.75 }); } },
      hat(c, d) { const { p, X, Y, S } = c, x = d === 2 ? 2.4 : 0; if (d === 1) { p.begin().ell(c.cx, Y(-9.4), S(4), S(2)).fill(C.HBK, { r: S(2.4), b: 0.06 }); return; } p.begin().poly([[X(x - 5), Y(-9.2)], [X(x - 2), Y(-11.4)], [X(x + 2), Y(-11.4)], [X(x + 5), Y(-9.2)], [X(x + 4.4), Y(-5.6)], [X(x + 0.4), Y(-3.4)], [X(x - 4), Y(-5.6)]], true).fill(C.HBK, { r: S(3), b: 0.08 }); }
    }),
    // 丫丫：兩條小辮子的小女孩，粉紅短衫，右手一根比自己還高的竹竿。小動作：學主角揮一下竹竿
    polegirl: make({
      hs: 1.03, tl: 11.2, tw: 5.3, sw: 6.2, ll: 13.4, lr: 2.2, neck: -0.2, foot: 1.2, gait: 1.1, walks: 1, skin: C.FAIR, leg: C.ROSE, shoe: C.RED, top: C.PINK, hem: [8.2, 7.4, C.PINK], trim: C.CREAM[3], eyes: 'dot', hc: C.HBR, cut: 'girl', al: 5.4, th: 2, reach: 11, lip: '#c8404c', sash: C.YEL,
      R: c => { const g = c.go ? 0 : pulse(c.i, 14, 26); return [lerp(-9.6, -7, g), lerp(8.6, 3.4, g)]; }, Rs: c => { const g = c.go ? 0 : pulse(c.i, 14, 26); return [lerp(6, 9.4, g), lerp(8.4, 4.4, g)]; },
      itemR(c, A, f, d) { const { p } = c, u = c.go ? 0 : clamp((c.i - 14) / 6, 0, 1) * (1 - clamp((c.i - 21) / 6, 0, 1)), an = d === 2 ? lerp(-1.25, 0.1, u) : lerp(-1.75, -3.0, u), dx = cos(an), dy = sin(an); p.begin().cap(A[0] - dx * 9, A[1] - dy * 9, 1.1, A[0] + dx * 21, A[1] + dy * 21, 1).fill(f(LIME), { r: 1.2, b: 0.08 }); for (const k of [-5, 2, 9, 16]) p.px(A[0] + dx * k, A[1] + dy * k, LIME[0]); },
      outfit(c) { crossRobe(c, C.CREAM, 1); }, sd: { outfit(c) { sideCollar(c, C.CREAM); } },
      hat(c, d) { const { p, X, Y } = c, w = c.wv(1.2) * 0.7; for (const q of d === 2 ? [0] : [-1, 1]) { const x = d === 2 ? -6.4 : q * 9.2, o = d === 2 ? -1 : q; p.begin().chain([[X(x), Y(-2)], [X(x + o * 2.4), Y(3) + w], [X(x + o * 2), Y(8.6) + w]], 2.3, 1.4).fill(C.HBR, { r: 2.2, b: 0.04 }); p.begin().ell(X(x), Y(-2.4), 2, 2).fill(C.RED, { r: 1.9, b: 0.16 }); p.begin().ell(X(x + o * 2), Y(9) + w, 1.5, 1.3).fill(C.RED, { r: 1.4, b: 0.1 }); } }
    }),
    // 更夫：抱著銅鑼靠在路邊，寬邊氈帽壓得低低的，頭一點一點地打瞌睡
    watchman: make({
      hs: 1.1, tl: 14.8, tw: 6.6, sw: 8, ll: 19.8, lr: 2.7, neck: -0.4, only: [0], shut: 1, nod: i => pulse(i, 4, 27) * 2.6, skin: C.TAN, leg: INK, shoe: C.SHOE, top: C.SLATE, sash: C.RUST, hem: [9.8, 6.4, C.SLATE], trim: INK[2], folds: [-3.6, 3.6], eyes: 'dot', nose: 1, ears: 1, blush: 0, hc: HGR, cut: 'man',
      R: () => [-5.6, 9.8], L: () => [6, 11.8], outfit(c) { crossRobe(c, C.CREAM, 1.2); }, armsBack(c) { gong(c); }, head(c) { tache(c, 0, dim(HGR, 0.62)); c.p.px(c.cx, c.Y(6.8), '#a04848'); c.p.px(c.cx - 1, c.Y(6.8), '#a04848'); }, hat(c) { felt(c); }
    }),
    watchmanup: make({ // 被叫醒的樣子
      hs: 1.1, tl: 14.8, tw: 6.6, sw: 8, ll: 19.8, lr: 2.7, neck: 0.4, only: [0], skin: C.TAN, leg: INK, shoe: C.SHOE, top: C.SLATE, sash: C.RUST, hem: [9.8, 6.4, C.SLATE], trim: INK[2], folds: [-3.6, 3.6], eyes: 'dot', nose: 1, ears: 1, blush: 0, hc: HGR, cut: 'man',
      R: c => [-8.4, 6.4 - Math.max(0, beat(c, 8, 26, 3)) * 2], L: () => [6, 11.8], outfit(c) { crossRobe(c, C.CREAM, 1.2); }, armsBack(c) { gong(c); }, itemR(c, A, f) { const { p } = c; p.begin().cap(A[0] - 1, A[1] + 3, 1, A[0] + 3.4, A[1] - 6, 1).fill(C.WOOD, { r: 1.2, b: 0.12 }); p.begin().ell(A[0] + 4, A[1] - 7.4, 2.3, 2.3).fill(C.RED, { r: 2.2, b: 0.1 }); }, head(c) { tache(c, 0, dim(HGR, 0.62)); c.p.px(c.cx, c.Y(6.8), '#a04848'); c.p.px(c.cx - 1, c.Y(6.8), '#a04848'); }, hat(c) { felt(c); }
    }),
    // 阿快：信差。紅頭帶、高馬尾、綁腿，斜背一個裝滿信的皮袋，手上拿著一封信。小動作：把信拿起來看一眼地址
    courier: make({
      hs: 1.08, tl: 14.8, tw: 5.9, sw: 7.8, ll: 22.6, lr: 2.6, neck: 0.8, walks: 1, gait: 1.2, skin: C.TAN, leg: C.CREAM, shoe: C.RUST, top: C.TEAL, sash: C.RED, eyes: 'dot', ears: 0.9, hc: C.HBK, cut: 'man', brow: C.HBK[0], lip: '#a04848',
      R: c => { const g = c.go ? 0 : pulse(c.i, 10, 29); return [lerp(-11.2, -7.4, g), lerp(14.4, 5.4, g)]; }, Rs: c => { const g = c.go ? 0 : pulse(c.i, 10, 29); return [lerp(3.4, 9, g) + (c.swing ? c.swing(false) : 0), lerp(14.4, 5.4, g)]; },
      itemR(c, A, f, d) { const { p } = c, g = c.go ? 0 : pulse(c.i, 10, 29), y = A[1] + lerp(3, -3, g); p.begin().poly([[A[0] - 4, y - 2.8], [A[0] + 4, y - 2.8], [A[0] + 4, y + 2.8], [A[0] - 4, y + 2.8]]).fill(f(C.CREAM), { r: 2, b: 0.1 }); p.px(A[0], y, C.RED[2]); p.px(A[0] + 1, y, C.RED[2]); p.px(A[0] - 2, y - 1, C.CREAM[0]); p.px(A[0] + 2, y - 1, C.CREAM[0]); },
      outfit(c) { crossRobe(c, C.CREAM, 1.1); satchel(c, 0); for (const q of [-1, 1]) for (const y of [-6, -8.4, -10.8]) line(c.p, [q * 3.6 - 2, y], [q * 3.6 + 2, y - 0.6], 4, C.CREAM[0]); }, sd: { outfit(c) { sideCollar(c, C.CREAM); satchel(c, 2); } }, bk: { outfit(c) { satchel(c, 1); } },
      hairBack2(c, d) { const { p, X, Y, S } = c, w = c.wv(1.3) * 0.9, x = d === 2 ? -6 : 0; if (d === 0) { spike(p, X(2), Y(-9), S(3), X(9.4) + w, Y(-16.4), C.HBK, { b: 0.04 }); return; } p.begin().chain([[X(x), Y(-9)], [X(x - (d === 2 ? 5 : 1)), Y(-8) + w * 0.4], [X(x - (d === 2 ? 8 : 2.4)), Y(3) + w]], S(2.8), S(1.4)).fill(C.HBK, { r: S(2.6), b: 0.06 }); p.begin().ell(X(x), Y(-9.4), 2, 2).fill(C.RED, { r: 1.8, b: 0.14 }); },
      hat(c, d) { const { p, X, Y } = c, w = c.wv(1.4) * 0.6, L = d === 1 ? [[-9.6, -3.8], [-5, -2.8], [0, -2.4], [5, -2.8], [9.6, -3.8]] : d === 2 ? [[-10, -4.2], [-4, -6.2], [3, -6.6], [8.6, -5.2]] : [[-9.8, -4.2], [-5, -6.2], [0, -6.8], [5, -6.2], [9.8, -4.2]]; p.begin().chain(L.map(v => [X(v[0]), Y(v[1])]), 1.7, 1.7).fill(C.RED, { r: 1.8, b: 0.1 }); if (d === 2) for (const [u, v] of [[-14.4, -3], [-13.6, 0.6]]) p.begin().chain([[X(-9.6), Y(-4.2)], [X(u) - w, Y(v) + w]], 1.5, 0.9).fill(C.RED, { r: 1.6, b: 0.02 }); }
    }),
    // 行商：困在客棧的外地商人，圓皮帽、八字鬍、毛背心，左手捧碗右手拿筷子。小動作：扒一口飯
    peddler: make({
      hs: 1.12, tl: 14.8, tw: 7.4, sw: 8.6, ll: 18, lr: 2.9, neck: -0.4, belly: 1.04, only: [0], fw: 9, skin: C.FAIR, leg: C.BROWN, shoe: LEATH, top: C.GOLD, sash: C.RED, eyes: 'dot', nose: 1, ears: 1, hc: C.HBR, cut: 'man', brow: C.HBR[0], frontL: 1,
      R: c => { const g = pulse(c.i, 8, 28); return [lerp(-7.6, -3.6, g), lerp(6.4, 1.4, g) + beat(c, 12, 26, 3) * 0.8]; }, L: c => { const g = pulse(c.i, 8, 28); return [lerp(5, 2.4, g), lerp(8.4, 4.4, g)]; },
      itemL(c, A, f) { bowl(c, A[0], A[1] - 2, f, 1); for (const [x, y] of [[-2, -5.4], [0, -6], [2, -5.4]]) c.p.begin().ell(A[0] + x, A[1] + y, 1.8, 1.4).fill(SNOW, { r: 1.6, b: 0.1 }); }, itemR(c, A, f) { const { p } = c; for (const k of [0, 1.8]) p.begin().cap(A[0] - 2 + k, A[1] - 3, 0.6, A[0] + 5 + k, A[1] + 0.4, 0.5).fill(C.RED, { r: 0.8, b: 0.1 }); },
      outfit(c) { crossRobe(c, C.CREAM, 1.2); vest(c, 0); }, head(c) { tache(c, 0, C.HBR); c.p.px(c.cx, c.Y(6.8), '#a04848'); c.p.px(c.cx - 1, c.Y(6.8), '#a04848'); },
      hat(c, d) { cap(c, d, LEATH, { y: -5, h: 13.8, w: 9.4 }); const { p, X, Y, S } = c; p.begin().chain([[X(-9.8), Y(-4.6)], [X(-5), Y(-6.4)], [X(0), Y(-7)], [X(5), Y(-6.4)], [X(9.8), Y(-4.6)]], S(2), S(2)).fill(FUR, { r: 2.4, b: 0.1, paint: (x, y) => (Math.floor(x) * 5 + Math.floor(y) * 3) % 8 === 0 ? FUR[1] : null }); p.begin().ell(c.cx + 0.4, Y(-14.2), 1.8, 1.8).fill(C.RED, { r: 1.7, b: 0.12 }); }
    })
  };

  // ───── 小零件 ─────
  function pail(c, x, y, q) { // 扁擔兩頭的水桶
    const { p } = c, t = (c.go ? sin(c.a - 0.9) * 1.8 : c.wv(0.6) * 0.5) * q, bx = x + t, by = y + 15; for (const k of [-1, 1]) p.begin().chain([[x, y], [bx + k * 4.6, by - 1]], 0.6, 0.6).fill(C.STRAW, { r: 0.9 });
    p.begin().poly([[bx - 5.8, by - 1], [bx + 5.8, by - 1], [bx + 4.8, by + 8], [bx - 4.8, by + 8]]).fill(TIMBER, { r: 3.6, paint: (u, v) => (Math.floor(u - bx) + 30) % 3 === 0 ? TIMBER[1] : null }); for (const v of [1.4, 6]) line(p, [bx - 5.4, by + v], [bx + 5.4, by + v], 11, IRON[1]); p.begin().ell(bx, by - 1, 5.4, 1.7).fill(WATER, { r: 1.6, b: 0.12 }); p.px(bx - 2, by - 1.4, '#ffffff'); p.px(bx - 1, by - 1.4, '#ffffff');
  }
  function tub(p, x, y) { p.begin().poly([[x - 14, y], [x + 14, y], [x + 12, y + 10], [x - 12, y + 10]]).fill(TIMBER, { r: 4.6, paint: (u, v) => (Math.floor(u - x) + 40) % 4 === 0 ? TIMBER[1] : null }); for (const v of [2.4, 7.4]) line(p, [x - 13, y + v], [x + 13, y + v], 27, IRON[1]); p.begin().ell(x, y, 14, 3.6).fill(TIMBER, { r: 1.4, b: 0.1 }); p.begin().ell(x, y, 12.4, 2.6).fill(WATER, { r: 2.4, b: 0.06 }); }
  function beans(c, x, y, w) { const { p } = c; p.begin().ell(x, y, w, w * 0.42).fill(C.STRAW, { r: 2, b: 0.02, paint: (u, v) => (Math.floor(u) + Math.floor(v) * 2) % 4 === 0 ? C.STRAW[1] : null }); for (const [u, v] of [[-0.5, -0.1], [-0.2, 0.1], [0.1, -0.14], [0.4, 0.06], [-0.34, 0.16], [0.24, 0.18], [-0.06, -0.02]]) p.begin().ell(x + u * w, y + v * w - 0.6, 1.4, 1.1).fill(C.LEAF, { r: 1.3, b: 0.12 }); }
  function gong(c) { const { p, tx, ty } = c, x = tx + 0.4, y = ty + 11.6; p.begin().ell(x, y, 9, 9).fill(C.GOLD, { r: 2.4, b: -0.06 }); p.begin().ell(x, y, 6.4, 6.4).fill(COPPER, { r: 5, b: 0.12, edge: 0.7 }); p.begin().ell(x, y, 2.6, 2.6).fill(C.GOLD, { r: 2.4, b: 0.14, edge: 0.7 }); p.px(x - 4, y - 4, C.GOLD[4]); p.px(x - 3, y - 5, C.GOLD[4]); for (const q of [-1, 1]) p.begin().cap(x + q * 3.6, y - 8, 0.7, tx + q * 5, ty + 1, 0.7).fill(C.RED, { r: 0.9 }); }
  function felt(c, col = C.BROWN, band = C.RUST) { const { p, X, Y, S, cx } = c; p.begin().poly([[X(-8), Y(-6)], [X(-7.6), Y(-12)], [X(-4), Y(-15)], [cx, Y(-15.6)], [X(4), Y(-15)], [X(7.6), Y(-12)], [X(8), Y(-6)]], true).fill(col, { r: S(5), b: -0.02 }); p.begin().poly([[X(-14.6), Y(-3.4)], [X(-8), Y(-7)], [cx, Y(-8)], [X(8), Y(-7)], [X(14.6), Y(-3.4)], [X(8), Y(-3.6)], [cx, Y(-4.4)], [X(-8), Y(-3.6)]], true).fill(col, { r: S(2.4), b: 0.06 }); p.begin().chain([[X(-8), Y(-7.4)], [cx, Y(-8.6)], [X(8), Y(-7.4)]], 1.1, 1.1).fill(band, { r: 1.2, b: 0.1, edge: 0.7 }); }
  function satchel(c, d) { // 斜背的信袋，袋口露出幾封信；背在左邊腰上
    const { p, tx, ty, hx, hy, r } = c, q = d === 2 ? (c.nl ? 0 : 1) : 1; const s = d === 1 ? [tx - 5, ty + 1.6] : [tx - 5, ty + 1.6];
    if (d === 2) { p.begin().chain([[tx + 1, ty + 1], [hx - 2, hy - 2]], 1.2, 1.2).fill(LEATH, { r: 1.2, b: 0.06 }); if (q) return; } else p.begin().chain([s, [hx + r * 0.9, hy - 2]], 1.2, 1.2).fill(LEATH, { r: 1.2, b: 0.06 });
    const x = d === 2 ? hx - 1.6 : hx + r + 1.6, y = hy + 1; for (const [u, v] of [[-2.4, -5.4], [1.4, -6.2]]) p.begin().poly([[x + u - 2, y + v], [x + u + 2, y + v - 0.6], [x + u + 2.4, y], [x + u - 1.6, y]]).fill(C.CREAM, { r: 1.6, b: 0.1 }); p.begin().poly([[x - 5, y - 3], [x + 5, y - 3], [x + 5.4, y + 5], [x - 5.4, y + 5]], true).fill(LEATH, { r: 3, b: 0.04 }); p.begin().poly([[x - 5, y - 3.2], [x + 5, y - 3.2], [x + 3.8, y + 1.2], [x - 3.8, y + 1.2]]).fill(LEATH, { r: 2, b: 0.14, edge: 0.7 }); p.px(x, y + 1.6, C.GOLD[3]); p.px(x + 1, y + 1.6, C.GOLD[3]);
  }
  K.kit3 = { floorSeat, stoolSeat, felt, RAG, LILAC, SUGAR, LIME, WATER, CORAL }; // 給 npcs4.js 用
  Object.assign(K.NPC, P); G.npcTowns = G.npcTowns.concat(Object.keys(P));
})();

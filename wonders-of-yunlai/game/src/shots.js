'use strict';
// 妖怪射出來的東西（箭、火球、毒液、鬼火、鐵拳……）和沙堆的像素圖（2 倍密度）。妖怪自己的樣子在 beasts*.js、bosses1.js、bosses2.js。
(function () {
  const { blank, set, ell, tri, spans, line, path, tone, mats, render } = G.hdkit;
  const BASE = { ink: ['#1e1020', 1], wht: ['#ffffff', 1] };
  // 畫一張 w×h（像素）的圖：draw(g, M) 在格子上作畫，M 是各材質的色階（字元）
  function sprite(w, h, pal, draw) { const { pal: P, M } = mats(Object.assign({}, BASE, pal)); const g = blank(w, h); draw(g, M); return render(g, P); }
  const S = G.spr;

  // 子彈：箭（左右）、種子、蛇妖的紫色妖氣彈、飛葉
  const arrowL = sprite(36, 14, { wood: ['#8a5a2a', 2, 0.3], steel: ['#c8d0dc', 3, 0.3], fl: ['#f0f0f0', 2, 0.2], red: ['#d03a30', 1] }, (g, M) => {
    line(g, 7, 6, 30, 6, M.wood[1], 1); line(g, 7, 7, 30, 7, M.wood[0], 1); tri(g, [1, 6.5], [8, 2.5], [8, 10.5], '%'); tone(g, '%', M.steel, 1);
    for (const y of [2, 3, 4, 9, 10, 11]) line(g, 27 + (y < 6 ? 4 - y : y - 9), y, 34, y, y < 6 ? M.fl[1] : M.fl[0]); line(g, 30, 6, 35, 6, M.red[0]); line(g, 30, 7, 35, 7, M.red[0]);
  });
  S.arrow = [arrowL, G.flip(arrowL)];
  S.seed = sprite(16, 16, { seed: ['#7ac048', 4, 0.4] }, (g, M) => { ell(g, 8, 8, 5.5, 6, 's'); tone(g, 's', M.seed, 2, { shine: (x, y) => Math.hypot(x - 6, y - 5) < 1.6 }); line(g, 8, 4, 8, 12, M.seed[0]); });
  S.orb = sprite(28, 28, { orb: ['#3a7ae8', 5, 0.48], glow: ['#c8e4ff', 2, 0.2] }, (g, M) => {
    ell(g, 14, 14, 12.5, 12.5, M.orb[0]); ell(g, 14, 14, 10, 10, 'o'); tone(g, 'o', M.orb, 3, { shine: (x, y) => Math.hypot(x - 10, y - 9) < 4 }); ell(g, 10, 9, 2.4, 2, M.glow[1]); set(g, 9, 8, M.wht[0]);
  });
  S.leafdart = sprite(24, 16, { leaf: ['#6ac048', 4, 0.42] }, (g, M) => {
    path(g, [[2, 8], [8, 4.5], [16, 5], [22, 8]], 1, 1, 'l'); path(g, [[2, 8], [8, 11.5], [16, 11], [22, 8]], 1, 1, 'l'); spans(g, 5, 11, y => [4 + Math.abs(y - 8) * 1.2, 20 - Math.abs(y - 8) * 1.2], 'l');
    tone(g, 'l', M.leaf, 2); line(g, 2, 8, 21, 8, M.leaf[0]); for (const x of [7, 11, 15]) { line(g, x, 8, x + 2, 6, M.leaf[0]); line(g, x, 8, x + 2, 10, M.leaf[0]); }
  });

  // 子彈：火球（蛇妖、熔岩怪）、雪球（雪球兵）、冰碴（冰晶怪）
  S.fire = sprite(28, 28, { fire: ['#f06a1c', 5, 0.5], core: ['#fff4b0', 2, 0.3] }, (g, M) => {
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; tri(g, [14 + Math.cos(a) * 6, 14 + Math.sin(a) * 6], [14 + Math.cos(a + 0.35) * 12.5, 14 + Math.sin(a + 0.35) * 12.5], [14 + Math.cos(a + 0.7) * 6, 14 + Math.sin(a + 0.7) * 6], 'f'); }
    ell(g, 14, 14, 8.6, 8.6, 'f'); tone(g, 'f', M.fire, 3); ell(g, 14, 14, 5, 5, M.core[0]); ell(g, 13, 13, 2.6, 2.6, M.core[1]);
  });
  S.snowball = sprite(20, 20, { snow: ['#f2f6ff', 4, 0.26] }, (g, M) => { ell(g, 10, 10, 7.5, 7.5, 's'); tone(g, 's', M.snow, 2, { shine: (x, y) => Math.hypot(x - 7, y - 7) < 2.2, pat: (x, y) => (x * 3 + y * 5) % 9 === 0, patK: -1 }); });
  S.iceShard = sprite(28, 28, { ice: ['#8cd4ff', 5, 0.42], glow: ['#d8f4ff', 2, 0.2] }, (g, M) => {
    ell(g, 14, 14, 12, 12, M.ice[0]); ell(g, 14, 14, 10.5, 10.5, M.glow[0]);
    tri(g, [14, 2], [8, 14], [20, 14], 'i'); tri(g, [14, 26], [8, 14], [20, 14], 'i'); tri(g, [2, 14], [14, 9], [14, 19], 'i'); tri(g, [26, 14], [14, 9], [14, 19], 'i');
    tone(g, 'i', M.ice, 3, { shine: (x, y) => x < 14 && y < 14 }); line(g, 14, 4, 14, 24, M.glow[1]); set(g, 12, 10, M.wht[0]);
  });

  // 毒液彈（毒蛙吐的）：外圈一層淡綠光，裡面是會反光的黃綠毒液，飄著兩顆小泡泡
  S.poisonShot = sprite(28, 28, { goo: ['#8ac040', 5, 0.46], glow: ['#d8ff9a', 2, 0.24] }, (g, M) => {
    ell(g, 14, 14, 12, 12, M.goo[0]); ell(g, 14, 14, 10, 10, 'o'); tone(g, 'o', M.goo, 3, { shine: (x, y) => Math.hypot(x - 10, y - 9) < 4 });
    ell(g, 10, 9.5, 2.4, 2, M.glow[1]); set(g, 9, 8, M.wht[0]); ell(g, 18, 17, 1.6, 1.6, M.glow[0]); set(g, 15, 20, M.glow[0]);
  });

  // 機關弩射出的弩箭：綠桿、銹紅尾羽、鐵箭頭，朝右（+x）
  S.gbolt = sprite(24, 10, { shaft: ['#3e7a4a', 2, 0.3], rust: ['#b85a30', 2, 0.3], tip: ['#c8d0dc', 2, 0.3] }, (g, M) => {
    line(g, 3, 4, 18, 4, M.shaft[1]); line(g, 3, 5, 18, 5, M.shaft[0]);
    for (const [y, d] of [[2, -1], [7, 1]]) { line(g, 1, y, 5, y, M.rust[1]); line(g, 2, y - d, 6, y - d, M.rust[0]); }
    tri(g, [22.6, 4.5], [17, 1.4], [17, 7.6], 't'); tone(g, 't', M.tip, 1);
  });

  // 發光的子彈：外面一圈半透明的光暈，不描邊
  const glow = (c, cx, cy, r0, r1) => {
    const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height);
    for (let y = 0; y < c.height; y++) for (let X = 0; X < c.width; X++) { const r = Math.hypot(X + 0.5 - cx, y + 0.5 - cy), i = (y * c.width + X) * 4 + 3; if (r > r1 + 0.4) d.data[i] = 0; else if (r > r0) d.data[i] = r > (r0 + r1) / 2 ? 70 : 150; }
    x.putImageData(d, 0, 0); return c;
  };

  // 鬼火：青綠色的火球，外圈一層淡淡的光
  S.ghostfire = glow(sprite(28, 28, { halo: ['#7af0d0', 1], fire: ['#3ad8b0', 5, 0.46], core: ['#e8fff8', 1] }, (g, M) => {
    ell(g, 14, 14, 13.4, 13.4, M.halo[0]);
    ell(g, 14, 15, 9, 8.6, 'f'); tri(g, [8, 12], [9, 3], [13, 9], 'f'); tri(g, [12, 9], [15, 1.5], [17, 9], 'f'); tri(g, [16, 10], [20, 4], [20, 12], 'f');
    tone(g, 'f', M.fire, 3, { shine: (x, y) => Math.hypot(x - 12, y - 14) < 4 });
    ell(g, 13, 15, 3.2, 3.6, M.core[0]); set(g, 12, 13, M.wht[0]);
  }), 14, 14, 9.6, 13.4);

  // 蜃影的沙彈：金黃色的發光沙球
  S.sandbolt = glow(sprite(28, 28, { halo: ['#ffe8a0', 1], ball: ['#f0b848', 5, 0.42] }, (g, M) => {
    ell(g, 14, 14, 13.4, 13.4, M.halo[0]); ell(g, 14, 14, 9, 9, 'o');
    tone(g, 'o', M.ball, 3, { shine: (x, y) => Math.hypot(x - 11, y - 10) < 3.5, pat: (x, y) => (x * 5 + y * 3) % 9 === 0, patK: -1 });
    ell(g, 11, 10, 2, 1.6, M.wht[0]);
  }), 14, 14, 9.4, 13.4);

  // 雷球的電彈：白藍色的發光電球
  S.sparkShot = glow(sprite(28, 28, { halo: ['#a8dcff', 1], ball: ['#7ac0ff', 5, 0.45], spark: ['#fff27a', 1] }, (g, M) => {
    ell(g, 14, 14, 13.4, 13.4, M.halo[0]); ell(g, 14, 14, 9, 9, 'o'); tone(g, 'o', M.ball, 3, { shine: (x, y) => Math.hypot(x - 12, y - 12) < 4.5 });
    ell(g, 13, 13, 3.4, 3.4, M.wht[0]); line(g, 6, 15, 10, 13, M.spark[0]); line(g, 10, 13, 12, 16, M.spark[0]); line(g, 17, 18, 20, 15, M.spark[0]); line(g, 20, 15, 22, 18, M.spark[0]);
  }), 14, 14, 9.4, 13.4);

  // 已上色的區域再整體調亮／調暗：ramp 裡的顏色、符合 test 的點，往亮(+)或暗(-)移 d 階
  const shade = (g, ramp, test, d) => { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) { const i = ramp.indexOf(g[y][x]); if (i >= 0 && test(x, y)) g[y][x] = ramp[Math.max(0, Math.min(ramp.length - 1, i + d))]; } };

  // 蟾蜍王吐的毒泡泡 32x32：半透明的紫色泡泡，邊緣一圈深紫、左上角一塊反光
  S.bubble = (() => {
    const c = sprite(32, 32, { bub: ['#9a5ac0', 5, 0.44] }, (g, M) => {
      ell(g, 16, 16, 14, 14, '~'); tone(g, '~', M.bub, 2); shade(g, M.bub, (x, y) => y > 18, -1);
      for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x + 0.5 - 16, y + 0.5 - 16); if (d <= 14 && d > 11.4) set(g, x, y, M.bub[(x + y < 30) ? 3 : 1]); }
      ell(g, 11, 10, 3, 2.4, M.wht[0]); set(g, 8, 14, M.bub[4]); set(g, 8, 15, M.bub[4]); set(g, 21, 22, M.bub[4]);
    });
    const x = c.getContext('2d'), im = x.getImageData(0, 0, 32, 32), d = im.data; // 泡泡裡面半透明
    for (let y = 0; y < 32; y++) for (let X = 0; X < 32; X++) { const r = Math.hypot(X + 0.5 - 16, y + 0.5 - 16), i = (y * 32 + X) * 4; if (r <= 11.4 && !(Math.hypot(X + 0.5 - 11, y + 0.5 - 10) < 3.2)) d[i + 3] = 165; }
    x.putImageData(im, 0, 0); return c;
  })();

  // 飛出去的鐵拳 32x28：鐵拳頭、三個指節凸起，手腕一圈黃銅
  S.mechaFist = sprite(32, 28, { iron: ['#646a7a', 5, 0.42], brass: ['#c8962e', 5, 0.44] }, (g, M) => {
    ell(g, 16, 14, 14, 12, '@'); tone(g, '@', M.iron, 2, { shine: (x, y) => Math.hypot(x - 10, y - 9) < 4 });
    for (const x of [9, 16, 23]) { ell(g, x, 7, 3.2, 4.5, '%'); } tone(g, '%', M.iron, 3);
    for (const x of [12, 19]) line(g, x + 0.5, 4, x + 0.5, 11, M.iron[0]);
    spans(g, 19, 22, y => [3 + (22 - y) * 0.3, 28 - (22 - y) * 0.3], '^'); tone(g, '^', M.brass, 3);
  });

  // 沙堆 48x44：風吹出一道道沙紋的小沙丘，用芭蕉扇吹得開
  S.sandpile = sprite(48, 44, { sand: ['#d8b070', 5, 0.34] }, (g, M) => {
    for (let x = 1; x < 47; x++) { const u = (x + 0.5 - 24) / 23, top = 42 - 29 * Math.max(0, 1 - u * u) - Math.sin(x * 0.35) * 2; spans(g, top, 42, () => [x, x], '@'); }
    tone(g, '@', M.sand, 3, { strand: (x, y) => (y + Math.round(Math.sin(x * 0.3) * 2 + x * 0.12)) % 6 === 0 && x > 6 && x < 42, shine: (x, y) => x < 20 && (y + Math.round(Math.sin(x * 0.3) * 2 + x * 0.12)) % 6 === 1 });
    for (const [x, y] of [[12, 34], [30, 30], [36, 37], [22, 39]]) { set(g, x, y, M.sand[0]); set(g, x + 1, y, M.sand[1]); }  // 小石子
  });
})();

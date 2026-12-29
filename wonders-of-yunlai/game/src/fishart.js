// 釣魚圖鑑的魚：G.fishFrame(代號, 倍率, 第幾格) → 圖。倍率 1 是舉在頭上的（2 倍密度），倍率 2 是設定集用的（4 倍密度），倍率 3 是圖鑑和釣到時的大圖（6 倍密度，一點剛好是畫面上的一個小格）
// 每條魚＝一條會擺動的脊線（bend）＋上下輪廓；花紋都用「沿著身體的位置 u、離脊線多遠 v」來算，所以身體怎麼彎花紋都跟著走
(function () {
  const { penOf, R, TAU, clamp, lerp } = G.rig, sin = Math.sin, cos = Math.cos, INK = '#1c1020', FR = 8;
  const h2 = (x, y, s) => { const n = sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
  const PENS = {}, penFor = k => PENS[k] || (PENS[k] = penOf(76 * k, 56 * k, 40 * k, 29 * k));
  const curve = (A, u) => { const f = clamp(u, 0, 1) * (A.length - 1), i = Math.min(A.length - 2, Math.floor(f)), t = f - i, a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(A.length - 1, i + 2)]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
  const C = {
    silver: R('#34405a #5c6c88 #8c9cb4 #bccad8 #e8f0f4'), white: R('#8890b0 #b8c2d8 #e0e6f0 #f8fafc #ffffff'), cream: R('#a88454 #d4b47c #f0d8a4 #fcf0cc #ffffff'), orange: R('#a02c10 #dc5014 #fc8424 #ffb448 #ffe48c'), red: R('#6c0c1c #a81824 #e0322c #fc6444 #ffa880'), gold: R('#7c4410 #b8761c #eab030 #ffdc5c #fff8b8'),
    olive: R('#2c3c1c #4c6428 #789438 #a8c054 #dce890'), slate: R('#1c1c2c #34344a #54546c #7c7c94 #acacbc'), brown: R('#38241c #5c3c28 #885c38 #b48854 #e0bc84'), teal: R('#0c3c54 #0c6478 #14a09c #48d4bc #b4fce4'), blue: R('#142c64 #20509c #3c84d0 #74b8f0 #c4e8ff'), ice: R('#6890c0 #94bce4 #c0e0f8 #e4f6ff #ffffff'), violet: R('#3c2464 #60409c #8c6ccc #b8a0ec #e8dcff'), pink: R('#8c2c5c #c44c80 #f07ca4 #ffacc4 #ffe0e8'),
    navy: R('#14182c #242c4c #3c4870 #5c6c98 #94a4c8'), sand: R('#6c4824 #9c7038 #cc9c54 #ecc884 #fff0c0'), brass: R('#4c2810 #84501c #c4882c #f0bc4c #fff0a0'), steel: R('#282c3c #4c5468 #7c879c #b0bccc #e8f0f8'), night: R('#24346c #3c5498 #6484c8 #98b8ec #dcecff')
  };
  // a／b＝脊線往尾巴、往頭的長度；T／B＝從鼻子到尾巴根的上、下半高；tail＝尾巴；amp＝擺動；eye＝[離鼻子多遠, 上下, 大小, 虹膜]
  const S = {
    crucian: { a: 27, b: 27, T: [3, 13, 19, 18.6, 11, 5], B: [3, 11, 15, 14, 8.6, 5], body: C.silver, belly: C.cream, fin: C.steel, tail: 'fork', eye: [9.4, -2.6, 3.8, '#f4c030'], sc: 7 },
    goldfish: { a: 18, b: 26, T: [4, 14, 18.6, 17, 10, 5], B: [4, 13, 19, 19, 11, 5], body: C.orange, belly: C.gold, fin: C.orange, tail: 'veil', eye: [9.6, -3, 5.2, '#ffffff'], sc: 7, back: 17, line: 0.42 },
    koi: { a: 29, b: 29, T: [4, 11, 14.4, 13.6, 8.6, 4.6], B: [3.4, 9.6, 12.4, 11.4, 7.6, 4.6], body: C.white, belly: C.white, fin: C.white, tail: 'fork', eye: [9.6, -2, 3.4, '#1c1020'], sc: 8, barbel: 1, koi: 1 },
    grass: { a: 32, b: 30, T: [4, 10, 12.4, 11.6, 7.6, 4.4], B: [4, 9, 11, 10.4, 7, 4.4], body: C.olive, belly: C.cream, fin: C.olive, tail: 'fork', eye: [9.4, -1.6, 3.4, '#f4c030'], sc: 6 },
    catfish: { a: 32, b: 29, T: [6, 12.6, 12.4, 10, 6.6, 4.4], B: [7, 13, 13.6, 10.6, 6.6, 4.4], body: C.slate, belly: C.cream, fin: C.slate, tail: 'round', eye: [11, -5, 2.5, '#f8e060'], cat: 1, blotch: 1, line: 0.44 },
    redscale: { a: 28, b: 28, T: [4, 13, 17.4, 16.4, 10, 5], B: [3.4, 11, 14.6, 13.6, 8.6, 5], body: C.red, belly: C.gold, fin: C.gold, tail: 'fork', eye: [9.8, -2.4, 4, '#fff0a0'], sc: 8, gild: 1, barbel: 2 },
    clam: null, sandal: null, camelbell: null,
    rainbow: { a: 29, b: 29, T: [4, 11.4, 15, 14, 8.6, 4.6], B: [3.6, 10, 13, 12, 7.8, 4.6], body: C.blue, belly: C.white, fin: C.violet, tail: 'fork', eye: [9.6, -2.2, 3.8, '#ffe066'], sc: 0, bands: 1, dots: 1 },
    goldcat: { a: 32, b: 29, T: [6, 12.6, 12.4, 10, 6.6, 4.4], B: [7, 13, 13.6, 10.6, 6.6, 4.4], body: C.gold, belly: C.cream, fin: C.orange, tail: 'round', eye: [11, -5, 2.7, '#ffffff'], cat: 2, line: 0.44, shine: 1 },
    icetrout: { a: 31, b: 30, T: [4, 10.6, 13.4, 12.4, 8, 4.6], B: [4, 9.4, 11.6, 10.6, 7, 4.6], body: C.blue, belly: C.ice, fin: C.ice, tail: 'fork', eye: [10, -2, 3.6, '#ffe066'], sc: 0, stripe: C.pink, dots: 1 },
    icefish: { a: 31, b: 29, T: [3, 7.4, 9.4, 8.6, 5.8, 3.4], B: [3, 7, 8.8, 8, 5.4, 3.4], body: C.ice, belly: C.white, fin: C.ice, tail: 'fork', eye: [8.4, -1, 3.6, '#7cc8ff'], bones: 1, shine: 1 },
    sturgeon: { a: 33, b: 34, T: [1.4, 5.6, 10.6, 10.2, 6.4, 4], B: [1.6, 5.4, 9, 8.6, 5.6, 4], body: C.navy, belly: C.silver, fin: C.navy, tail: 'shark', eye: [15, -1.6, 2.6, '#f4c030'], scute: 1, whisk: 1 },
    snakehead: { a: 34, b: 30, T: [4, 9, 10.6, 10, 8, 5], B: [4.6, 9, 10.2, 9.6, 7.6, 5], body: C.olive, belly: C.sand, fin: C.olive, tail: 'round', eye: [8.6, -3, 3, '#ff8c30'], long: 1, snake: 1, fang: 1 },
    eel: { a: 36, b: 33, T: [3.4, 6.2, 6.4, 6, 5, 3], B: [3.6, 6, 6.2, 5.8, 4.8, 3], body: C.navy, belly: C.silver, fin: C.violet, tail: 'tip', eye: [7, -1.4, 2.6, '#8cf0ff'], long: 1, wave: 7.6 },
    gearfish: { a: 27, b: 27, T: [5, 13.4, 16.4, 15.4, 9.6, 5], B: [4.6, 12, 14.6, 13.4, 8.6, 5], body: C.brass, belly: C.brass, fin: C.steel, tail: 'gear', eye: [10, -2, 4.6, '#7cf0e0'], gear: 1 },
    sandloach: { a: 35, b: 31, T: [2.8, 5.8, 6.4, 6, 5, 3.4], B: [3, 5.6, 6.2, 5.8, 4.8, 3.4], body: C.sand, belly: C.cream, fin: C.sand, tail: 'round', small: 1, eye: [7.4, -1.6, 2.7, '#ffffff'], saddle: 1, whisk: 1, wave: 5 },
    moonfish: { a: 19, b: 23, T: [4, 15, 21, 19.6, 10.4, 4.6], B: [4, 14, 19.6, 18.4, 10, 4.6], body: C.night, belly: C.white, fin: C.night, tail: 'moon', eye: [8.8, -2.4, 4.4, '#ffe066'], sc: 0, moon: 1, tallFin: 1 },
    liuli: { a: 21, b: 27, T: [4, 13, 16.6, 15.4, 9.6, 5], B: [3.6, 11.6, 15, 14, 9, 5], body: C.teal, belly: C.teal, fin: C.blue, tail: 'veil', eye: [9.8, -2.6, 4.4, '#ffe066'], sc: 7, gild: 1, shine: 1 }
  };
  function fish(id, k, f) {
    const q = S[id] || S.crucian, P = penFor(k), p = new P(), a0 = f / FR * TAU, z = k / 2, TX = -q.a, len = q.a + q.b;
    // 脊線：頭幾乎不動，越往尾巴擺得越大；整條微微抬頭
    const bend = x => { const u = (q.b - x) / len; return q.wave ? sin(a0 - u * 6.6 + 1.2) * q.wave * (0.24 + u * 0.8) - x * 0.03 : sin(a0 - u * 2.1) * 4.6 * Math.pow(Math.max(0, u), 1.7) + 1.4 * u * u - x * 0.07; };
    const X = x => x * z, pt = ([x, y]) => [x * z, (y + bend(x)) * z], poly = (A, sm) => p.poly(A.map(pt), sm), lum = (A, v) => A[clamp(Math.floor(v * A.length), 0, A.length - 1)];
    // 魚鰭：從根部放射出去的鰭條
    const fin = (A, root, o = {}) => { const Q = o.R || q.fin, [rx, ry] = pt(root), far = o.far || 22; p.begin(); poly(A, o.sharp ? false : true); p.fill(Q, { r: 1.6, edge: o.edge || 0.62, paint: (x, y) => { const d = Math.hypot(x - rx, y - ry) / z, n = Math.atan2(y - ry, x - rx) * (o.n || 9), ray = Math.abs(n - Math.round(n)) < (k > 1 ? 0.2 : 0.16) && d > 4; return lum(Q, (o.b || 0.78) - d / far * 0.4 - (ray ? 0.22 : 0) + (d > far * 0.86 ? 0.2 : 0)); } }); };
    const sw = sin(a0 - 2.4), top = x => -curve(q.T, (q.b - x) / len), bot = x => curve(q.B, (q.b - x) / len);
    // ── 尾巴 ──
    if (q.tail === 'fork') { const w = sw * 2; fin([[TX + 5, -3.4], [TX - 9, -10], [TX - 19 - w, -19], [TX - 15, -8], [TX - 9.6, 0.4], [TX - 3, 2]], [TX + 4, 0], { n: 7, b: 0.72 }); fin([[TX + 5, 3.4], [TX - 9, 9.6], [TX - 18 + w, 18], [TX - 15, 8], [TX - 9.6, -0.4], [TX - 3, -2]], [TX + 4, 0], { n: 7, b: 0.62 }); }
    else if (q.tail === 'round') { const h = q.small ? 7 : 11; fin([[TX + 5, -3.8], [TX - 6, -h], [TX - 14, -h * 0.7], [TX - 16, 0], [TX - 14, h * 0.7], [TX - 6, h], [TX + 5, 3.8]], [TX + 5, 0], { n: 6, far: 21 }); }
    else if (q.tail === 'veil') { const w = i => sin(a0 - 3 - i) * 3; for (const [A, b] of [[[[TX + 6, 2], [TX - 8, 8], [TX - 22, 20 + w(0)], [TX - 29, 18 + w(1)], [TX - 23, 9], [TX - 10, 0]], 0.56], [[[TX + 6, -2], [TX - 10, -5], [TX - 28, -3 + w(1.4)], [TX - 33, 3 + w(2)], [TX - 24, 7 + w(1)], [TX - 6, 5]], 0.66], [[[TX + 6, -3], [TX - 7, -11], [TX - 20, -21 + w(0.5)], [TX - 29, -20 + w(1.2)], [TX - 25, -9], [TX - 9, 1]], 0.8]]) fin(A, [TX + 6, 0], { n: 9, far: 36, b }); }
    else if (q.tail === 'moon') { for (const s of [-1, 1]) fin([[TX + 5, s * -2], [TX - 4, s * 6], [TX - 10 - sw * s, s * 17], [TX - 17 - sw * s * 2, s * 25], [TX - 13, s * 11], [TX - 7, s * -1]], [TX + 4, 0], { n: 7, far: 30, b: s < 0 ? 0.8 : 0.64 }); }
    else if (q.tail === 'shark') { fin([[TX + 6, -3], [TX - 8, -9], [TX - 21 - sw, -21], [TX - 17, -9], [TX - 9, 0]], [TX + 5, 0], { n: 7, far: 28 }); fin([[TX + 5, 3], [TX - 5, 6], [TX - 10 + sw, 12], [TX - 10, 3], [TX - 6, -2]], [TX + 5, 0], { n: 7, b: 0.6 }); }
    else if (q.tail === 'gear') { for (const s of [-1, 1]) fin([[TX + 4, s * 1], [TX - 5, s * 6], [TX - 17, s * 17], [TX - 19, s * 9], [TX - 13, s * 6], [TX - 14, s * 1]], [TX + 4, 0], { n: 5, sharp: 1, b: s < 0 ? 0.84 : 0.66 }); }
    else fin([[TX + 6, -4], [TX - 6, -3.6], [TX - 14, 0], [TX - 6, 3.6], [TX + 6, 4]], [TX + 6, 0], { n: 5 });
    // ── 背鰭、臀鰭、腹鰭 ──
    const fl = sin(a0 + 0.6) * 1.2;
    if (q.long) { const A = [], D = []; for (let i = 0; i <= 9; i++) { const x = lerp(q.b - 24, TX - 2, i / 9); A.push([x, top(x) - (i === 0 ? -1 : 4.6 + sin(a0 - i * 0.9) * 0.9) + (i > 7 ? 1.6 : 0)]); D.push([x, top(x) + 3]); } p.begin(); poly(A.concat(D.reverse())); p.fill(q.fin, { r: 1.4, edge: 0.62, paint: (x, y) => lum(q.fin, (Math.floor(x / z + 200) % 4 === 0 ? 0.4 : 0.7)) }); const E = [], H = []; for (let i = 0; i <= 6; i++) { const x = lerp(-2, TX - 1, i / 6); E.push([x, bot(x) + (i === 0 ? -1 : 3.6 + sin(a0 - i) * 0.7)]); H.push([x, bot(x) - 3]); } p.begin(); poly(E.concat(H.reverse())); p.fill(q.fin, { r: 1.4, edge: 0.62, paint: x => lum(q.fin, (Math.floor(x / z + 200) % 4 === 0 ? 0.3 : 0.54)) }); }
    else if (q.cat) { fin([[4, top(4) + 3], [0, top(0) - 9 + fl], [-5, top(-5) - 7 + fl], [-6, top(-6) + 3]], [1, top(1) + 6], { far: 18 }); fin([[-6, bot(-6) - 3], [-12, bot(-12) + 7], [-25, bot(-25) + 6 + fl], [-29, bot(-29) - 1]], [-12, 0], { n: 14, far: 26, b: 0.66 }); }
    else if (q.scute) { fin([[-14, top(-14) + 3], [-20, top(-20) - 9 + fl], [-26, top(-26) - 3], [-25, top(-25) + 3]], [-16, 0], { far: 18 }); fin([[-14, bot(-14) - 3], [-20, bot(-20) + 7], [-24, bot(-24) + 1]], [-15, 0], { b: 0.6 }); }
    else if (q.gear) { fin([[8, top(8) + 3], [4, top(4) - 8], [-4, top(-4) - 9], [-15, top(-15) - 5], [-17, top(-17) + 3]], [-2, 2], { n: 8, sharp: 1, far: 30, b: 0.86 }); fin([[-6, bot(-6) - 3], [-10, bot(-10) + 8], [-18, bot(-18) + 6], [-17, bot(-17) - 3]], [-8, 0], { sharp: 1, n: 7, b: 0.7 }); }
    else { const h = q.tallFin ? 15 : q.tail === 'veil' ? 13 : 9.6, x0 = q.tallFin ? 4 : 9; fin([[x0, top(x0) + 4], [x0 - 5, top(x0 - 5) - h + fl * 0.4], [x0 - 11, top(x0 - 11) - h * 0.84 + fl], [-14, top(-14) - h * 0.34 + fl], [-17, top(-17) + 4]], [x0 - 7, 6], { n: 11, far: 34, b: 0.92 }); fin([[-9, bot(-9) - 4], [-15, bot(-15) + (q.tallFin ? 14 : 8) - fl * 0.5], [-20, bot(-20) + (q.tallFin ? 8 : 5) - fl], [-19, bot(-19) - 3]], [-11, -2], { n: 9, far: 30, b: 0.74 }); }
    if (!q.long) fin([[5, bot(5) - 4], [0, bot(0) + 8.6 - fl * 0.6], [-6, bot(-6) + 7.4 - fl], [-4, bot(-4) - 4]], [3, 0], { n: 9, far: 28, b: 0.74 });
    // ── 身體 ──
    const A = [], D = [], N = 26; for (let i = 0; i <= N; i++) { const u = i / N, x = q.b - u * len, e = Math.sqrt(Math.min(1, u * 9)); A.push([x, -curve(q.T, u) * e]); D.push([x, curve(q.B, u) * e]); } p.begin(); poly(A.concat(D.reverse()));
    const line = q.line || 0.3, body = (x, y) => {
      const wx = x / z, u = (q.b - wx) / len, yc = bend(wx), dy = y / z - yc, v = dy < 0 ? dy / curve(q.T, u) : dy / curve(q.B, u), head = q.scute ? 20 : q.cat ? 17 : 15; let Q = q.body, L = 0.6 - Math.max(0, v) * 0.34 - (v < -0.74 ? 0.22 : 0) + (v > -0.62 && v < -0.24 ? 0.2 : 0) - u * 0.06, d = 0;
      const bl = line + sin(u * 9) * 0.05 + (u < 0.24 ? 0.1 : 0); if (v > bl) { Q = q.belly; L = 0.92 - (v - bl) * 0.72; }
      const on = q.b - wx > head;
      if (q.bands && on) { const w = v + sin(u * 7) * 0.05; for (const [c, a, b] of [[C.violet, -0.72, -0.46], [C.blue, -0.46, -0.2], [C.teal, -0.2, 0], [C.gold, 0, 0.16], [C.pink, 0.16, 0.4]]) if (w >= a && w < b) { Q = c; L = 0.64 + (b - w) * 0.6; } }
      if (q.stripe && on && Math.abs(v - 0.02) < 0.17 * Math.min(1, (1 - u) * 5)) { Q = q.stripe; L = 0.76 - Math.abs(v) * 0.7; }
      if (q.koi) { const sp = (cx, cy, rx, ry) => ((wx - cx) / rx) ** 2 + ((dy - cy) / ry) ** 2 + (h2(Math.floor(wx / 2), Math.floor(dy / 2), 3) - 0.5) * 0.24 < 1; if (sp(19, -9, 8, 7) || sp(3, -8, 10, 9.4) || sp(-17, -4, 9, 8)) { Q = C.red; L = 0.66 - v * 0.24 + (v > -0.62 && v < -0.24 ? 0.16 : 0); } if (sp(-6, -8, 4, 3.6) || sp(10, -1, 2.6, 2.6) || sp(-24, -3, 2.6, 2.4)) { Q = C.slate; L = 0.4; } }
      if (q.blotch && v < line && on && sin(wx * 0.42 + sin(dy * 0.5) * 1.6) * sin(dy * 0.6 + wx * 0.12) > 0.36) L -= 0.2;
      if (q.snake && on) { const e = Math.abs(((wx + 60) % 11) - 5.5) / 5.5; if (Math.abs(v + 0.1) < 0.5 - e * 0.36) { Q = C.slate; L = 0.34; } else if (v < -0.66 && e < 0.5) L -= 0.24; }
      if (q.saddle && on) { const e = Math.abs(((wx + 60) % 9) - 4.5) / 4.5; if (v < -0.08 - e * 0.5) { Q = C.brown; L = 0.5; } else if (Math.abs(v - 0.14) < 0.16 && e < 0.4) { Q = C.brown; L = 0.6; } }
      if (q.gear) { const s = (q.b - wx - head) / 9; if (on) { const e = s - Math.floor(s); if (e < 0.14) L -= 0.34; else if (e < 0.28) L += 0.16; if (Math.abs(v + 0.02) < 0.05 && k > 1) L -= 0.2; } L = 0.72 - Math.abs(v + 0.3) * 0.46 + (L < 0.4 ? -0.24 : 0); }
      if (q.moon) { const m = Math.hypot(wx + 5, dy + 1.4) < 10 && Math.hypot(wx + 0.6, dy + 3) > 8.6; if (m) { Q = C.gold; L = 0.86 - (dy + 10) * 0.012; } else if (v < 0.3 && k > 1 && h2(Math.floor(wx / 2), Math.floor(dy / 2), 5) < 0.035) { Q = C.white; L = 0.9; } }
      if (q.bones && on) { Q = v > line ? C.white : C.ice; const rib = (wx + 80 + Math.abs(dy) * 0.5) % 5 < 1.1 && Math.abs(v) < 0.72; if (rib || Math.abs(dy) < 0.7) L -= 0.22; L += 0.1; }
      // 鱗片：一排排錯開的圓弧，鱗片邊暗一階、中間亮一點
      if (q.sc && on && u < 0.96 && Math.abs(v) < 0.93) { const W = q.sc, H = W * 0.62, row = Math.floor((dy + 60) / H), sx = ((wx + 90 + (row & 1) * W / 2) % W) - W / 2, sy = (dy + 60) % H, e = Math.hypot(sx - W * 0.1, (sy - H * 0.5) * 1.2); if (k > 1 ? e > W * 0.44 : e > W * 0.5) { if (q.gild && v < line + 0.12) { Q = C.gold; L = 0.62 - v * 0.2; } else L -= 0.17; } else if (k > 1 && sx > 0.4 && sx < W * 0.3 && sy < H * 0.44 && v < 0.1) L += 0.13; }
      // 鰓蓋
      const gx = q.b - wx - head + v * v * 4; if (Math.abs(gx) < 0.7 / z * 0.8 + 0.3 && Math.abs(v) < 0.78) L -= 0.34; else if (gx > -2.6 && gx < 0 && Math.abs(v) < 0.7) L += 0.1;
      return lum(Q, L);
    };
    p.fill(q.body, { r: 3 * z, edge: 0.6, paint: body });
    if (q.dots) for (let i = 0; i < 26; i++) { const x = q.b - 17 - h2(i, 1, 11) * (len - 20), v = -0.86 + h2(i, 2, 11) * 0.62; if (k > 1 || i % 3 === 0) { const [a, b] = pt([x, curve(q.T, (q.b - x) / len) * v]); p.px(a, b, '#1c2444'); if (k > 1) p.px(a + 1, b, '#1c2444'); } }
    if (q.scute) for (const [v, n] of [[-0.94, 8], [0.05, 9]]) for (let i = 0; i < n; i++) { const x = q.b - 22 - i * 5.2, y = v < 0 ? top(x) + 0.6 : 1; p.begin(); poly([[x + 2.4, y + 0.6], [x - 0.4, y - 2.6], [x - 2.4, y + 0.6], [x, y + 1.8]]); p.fill(C.silver, { r: 1.2, edge: 0.7, b: 0.16 }); }
    // ── 胸鰭：貼在身上，一開一合 ──
    const pf = sin(a0 * 1 + 2) * 2.4, hx = q.b - (q.scute ? 22 : q.cat ? 19 : 17); if (!q.wave || q.small) fin([[hx, 2.4], [hx - 8, 4 + pf * 0.4], [hx - 14, 10 + pf], [hx - 8, 11 + pf * 0.7], [hx - 1, 6.4]], [hx + 1, 3.6], { n: 7, far: 17, b: 0.92, edge: 0.7 }); else fin([[hx, 1], [hx - 5, 3], [hx - 7, 7 + pf * 0.4], [hx - 1, 4.4]], [hx + 1, 2], { n: 5, far: 9, b: 0.92, edge: 0.7 });
    if (q.gear) { // 鉚釘、背上會轉的發條鑰匙
      for (let i = 0; i < 5; i++) for (const v of [-6.4, 6.4]) { const [a, b] = pt([q.b - 20 - i * 6.4, v * (1 - i * 0.1)]); p.px(a, b, '#5a3410'); p.px(a - 1, b - 1, '#fff0a0'); }
      const w = Math.abs(cos(a0)) * 7 + 1.6, kx = -4, ky = top(-4) - 6.4; p.begin().cap(X(kx), (ky + 8 + bend(kx)) * z, 1.5 * z, X(kx), (ky - 1 + bend(kx)) * z, 1.5 * z).fill(C.steel, { r: 1.6 * z }); for (const s of [-1, 1]) p.begin().ell(X(kx + s * w * 0.6), (ky - 4.6 + bend(kx)) * z, Math.max(1, w * 0.62 * z), 3.8 * z).fill(C.gold, { r: 2 * z, b: s < 0 ? 0.1 : -0.04 });
    }
    // ── 臉：眼睛、嘴、鬍鬚 ──
    const [ed, ey, er, iris] = q.eye, [ex, eyy] = pt([q.b - ed, ey]), E = Math.max(er * z, 1.7); p.begin().ell(ex, eyy, E + 0.9, E + 0.9).fill([[28, 16, 32]], { r: 1, edge: 0 }); p.begin().ell(ex, eyy, E, E).fill([G.rgb(iris)], { r: 1, edge: 0 }); if (iris !== INK) p.begin().ell(ex + E * 0.2, eyy + 0.1, E * 0.62, E * 0.7).fill([[22, 12, 28]], { r: 1, edge: 0 }); for (const [u, v] of k > 1 ? [[-1, -2], [0, -2], [-1, -1], [0, -1]] : [[-1, -1]]) p.px(ex + u * Math.max(1, E * 0.32), eyy + v * Math.max(0.7, E * 0.28), '#ffffff'); if (k > 1 && er > 3) p.px(ex + E * 0.5, eyy + E * 0.5, '#d8e8f8');
    const M = (x, y, c) => { const [a, b] = pt([q.b + x, y]); p.px(a, b, c); }, my = q.scute ? 3.4 : q.cat ? 3.4 : 2.6, ml = q.cat ? 10 : q.fang ? 8 : 4.4, dk = q.koi || q.bones ? '#7c5c78' : '#2c1424'; for (let i = 0; i <= ml * 2; i++) M(-i / 2 - 0.4, my + (q.cat || q.fang ? sin(i / ml / 2 * 3) * 1.5 : i * 0.14), dk); if (q.fang) for (const x of [-1.6, -3.8, -6]) M(x, my + 1.8, '#ffffff'); if (!q.gear && k > 1 && !q.scute) for (const x of [0, 1.4]) M(-ed + 1.4 + x, ey + er + 3.4, '#f49890');
    const whisk = (A, r, Q) => p.begin().chain(A.map(([x, y]) => pt([q.b + x, y])), r * z, 0.55).fill(Q, { r: 1.4, b: 0.1, edge: 0.7 }), wv = sin(a0 + 1) * 2;
    if (q.cat) { const Q = q.cat > 1 ? C.gold : C.slate; whisk([[-6, 7], [-7, 13], [-13, 17 + wv]], 1.3, Q); whisk([[-3, 2], [4, 6 + wv * 0.4], [9, 13 + wv]], 1.5, Q); whisk([[-3.6, 0], [4, -5], [9, -12 - wv]], 1.5, Q); }
    if (q.barbel) { const Q = q.barbel > 1 ? C.gold : C.cream; whisk([[-2, 4], [1, 8 + wv * 0.3], [q.barbel > 1 ? -3 : -1, q.barbel > 1 ? 15 + wv : 11 + wv * 0.4]], 1.2, Q); if (q.barbel > 1) whisk([[-1.6, 1.6], [5, 2 + wv * 0.4], [8, 9 + wv]], 1.2, Q); }
    if (q.whisk) for (const x of q.scute ? [-7, -10] : [-1.4, -3.4]) whisk([[x, 3.4], [x + 1, 7], [x - 0.6, 10 + wv * 0.4]], 1, q.scute ? C.silver : C.cream);
    if (q.shine) { const t = [[-12, -10], [6, -13], [-24, 4], [16, 8]][f >> 1], [a, b] = pt(t), s = f % 2 ? 1 : 2; for (let i = -s; i <= s; i++) { p.px(a + i, b, '#ffffff'); p.px(a, b + i, '#ffffff'); } }
    return p.done(false);
  }
  // 河蚌：殼一張一合，看得到裡面粉粉的肉和一顆珍珠
  function clam(k, f) {
    const p = new (penFor(k))(), z = k / 2, o = 7 + sin(f / FR * TAU) * 2.4, Q = R('#2c2848 #4c4870 #74709c #a4a0c4 #dcd8ec'), Fl = R('#8c3c54 #c4687c #f09ca4 #ffc8c4 #fff0ec'), P = A => A.map(([x, y]) => [x * z, y * z]);
    const rib = (cx, cy) => (x, y) => { const u = x / z - cx, v = cy - y / z, d = Math.hypot(u / 33, v / 26), a = Math.atan2(v, u) * 7, b = 0.78 - d * 0.36 - u * 0.006 - ((d * 7) % 1 < 0.22 ? 0.2 : 0) - (Math.abs(a - Math.round(a)) < 0.09 && k > 1 ? 0.1 : 0); return Q[clamp(Math.floor(b * 5), 0, 4)]; };
    p.begin().poly(P([[-33, 4], [-24, 15], [0, 19], [24, 15], [33, 4]]), true).fill(Q, { r: 5 * z, b: -0.14, paint: (x, y) => ((y / z - 4) / 15 * 4) % 1 < 0.24 ? Q[0] : null }); p.begin().ell(0, 3 * z, 31 * z, 7 * z).fill(Fl, { r: 4 * z, b: 0.05 }); p.begin().ell(2 * z, 1.4 * z, 4.6 * z, 4.4 * z).fill(R('#a8a0c8 #d4d0ec #f4f0ff #ffffff #ffffff'), { r: 3.4 * z, b: 0.1 }); p.px(0.6 * z, -0.6 * z, '#ffffff');
    p.begin().poly(P([[-34, 2 - o * 0.5], [-28, -14 - o], [-12, -25 - o], [4, -26 - o], [22, -18 - o], [34, 2 - o * 0.6], [18, 1 - o * 0.2 - 2], [0, -1 - o * 0.4], [-18, 1 - o * 0.2 - 2]]), true).fill(Q, { r: 5 * z, paint: rib(0, 2 - o) }); for (const [x, y] of [[-14, -20], [-13, -20], [-16, -18]]) p.px(x * z, (y - o) * z, '#ffffff'); return p.done(false);
  }
  // 破草鞋：稻草編的鞋底、夾腳的繩帶，鞋跟磨得開花，還在滴水
  function sandal(k, f) {
    const p = new (penFor(k))(), z = k / 2, Q = R('#5c3814 #8c5c24 #c08c3c #e4bc68 #fcecb4'), T = R('#5c1c18 #903024 #c85038 #ec8860 #ffc8a0'), P = A => A.map(([x, y]) => [x * z, y * z]), drip = f / FR;
    p.begin().poly(P([[-34, 4], [-30, -8], [-12, -11], [10, -12], [28, -12], [35, -2], [30, 9], [10, 10], [-12, 13], [-29, 14]]), true).fill(Q, { r: 3 * z, b: -0.3 }); p.begin().poly(P([[-34, 0], [-30, -12], [-12, -15], [10, -16], [28, -16], [35, -6], [30, 5], [10, 6], [-12, 9], [-29, 10]]), true).fill(Q, { r: 4 * z, paint: (x, y) => { const X = x / z + 80, Y = y / z + 40, r = Math.floor(Y / 3.4), a = (X + (r & 1) * 3) % 6, b = Y % 3.4; return Q[clamp(3 - (a < 1 ? 2 : 0) - (b < 0.9 ? 1 : 0) - (Y > 42 ? 1 : 0) + (a > 2 && a < 4 && b > 1.4 && b < 2.6 ? 1 : 0), 0, 4)]; } });
    for (const [a, b, c, d] of [[-34, -6, -41, -9], [-34, 0, -42, 1], [-33, 6, -39, 10], [-31, -10, -36, -16]]) p.begin().cap(a * z, b * z, 1.2 * z, c * z, d * z, 0.6).fill(Q, { r: 1.2 }); const rope = (x) => Math.floor(x / z + 90) % 4 < 1 ? T[1] : null; p.begin().chain(P([[22, -6], [8, -17], [-10, -20], [-20, -12]]), 2.7 * z, 2.3 * z).fill(T, { r: 2.4 * z, paint: rope }); p.begin().chain(P([[22, -5], [10, 5], [-8, 8], [-19, 5]]), 2.7 * z, 2.3 * z).fill(T, { r: 2.4 * z, paint: rope }); p.begin().ell(23 * z, -5.4 * z, 3.6 * z, 3.4 * z).fill(T, { r: 2.6 * z, b: 0.12 });
    for (const [x, o] of [[-22, 0], [6, 0.5]]) { const u = (drip + o) % 1; p.begin().ell(x * z, (12 + u * 12) * z, 1.5 * z, 2 * z).fill(C.blue, { r: 1.6, b: 0.24 }); } return p.done(false);
  }
  // 舊駝鈴：青銅鈴鐺長著銅綠，輕輕搖
  function bell(k, f) {
    const p = new (penFor(k))(), z = k / 2, a = sin(f / FR * TAU) * 0.14, c = cos(a), s = sin(a), P = A => A.map(([x, y]) => [(x * c - (y + 24) * s) * z, (x * s + (y + 24) * c - 24) * z]), B = R('#4c2010 #84401c #c0702c #eca84c #ffe8a0'), V = R('#185048 #287c68 #48ac8c #84d8b0 #d0f8dc'), T = C.red;
    p.begin().chain(P([[0, -20], [-10, -25], [-22, -22], [-28, -12]]), 2.2 * z, 1.6 * z).fill(T, { r: 2 * z, paint: x => Math.floor(x / z + 90) % 4 < 1 ? T[1] : null }); for (const x of [-30, -26]) p.begin().cap(-28 * z, -12 * z, 1.2 * z, x * z, -5 * z, 0.7).fill(T, { r: 1.2 }); const [[tx, ty]] = P([[a * -26, 20]]); p.begin().ell(tx, ty, 4.6 * z, 4.6 * z).fill(B, { r: 3.4 * z, b: -0.1 });
    p.begin().poly(P([[-6, -16], [-12, -11], [-15, 2], [-19, 12], [-22, 17], [0, 19], [22, 17], [19, 12], [15, 2], [12, -11], [6, -16]])).fill(B, { r: 8 * z, paint: (x, y) => { const X = x / z, Y = y / z, t = 0.66 - (X + 5) / 21 * 0.34 - ((X + 5) / 21) ** 2 * 0.1; if (Math.abs(Y + 8) < 0.8 || Math.abs(Y - 9) < 0.8) return B[1]; const n = sin(X * 0.5 + 1) * sin(Y * 0.46 + X * 0.1) + Y * 0.012; if (n > 0.52) return V[clamp(Math.floor(t * 5), 0, 4)]; if (Math.abs(Math.abs((X + 60) % 8 - 4) - (Y - 0) * 0.5 - 1.6) < 0.6 && Y > -4 && Y < 5) return B[1]; return B[clamp(Math.floor((t + (Y > 13 ? 0.14 : 0)) * 5), 0, 4)]; } });
    p.begin().ell(P([[0, -18]])[0][0], P([[0, -18]])[0][1], 5 * z, 4.4 * z).fill(B, { r: 3 * z, b: 0.06 }); for (const [x, y] of P([[-9, -6], [-9.4, -4], [-10, -2]])) p.px(x, y, '#fffbe0'); return p.done(false);
  }
  const memo = {};
  G.fishFrame = function (id, k, f) { f = ((Math.floor(f || 0) % FR) + FR) % FR; const key = id + k + '_' + f; if (memo[key]) return memo[key]; const Q = id === 'clam' ? clam(k, f) : id === 'sandal' ? sandal(k, f) : id === 'camelbell' ? bell(k, f) : fish(id, k, f); Q.im.hd = 2 * k; Q.at = [Q.at[0] * 2 / (2 * k), Q.at[1] * 2 / (2 * k)]; return (memo[key] = Q); }; // at：身體中心在圖上的位置（美術單位）
})();

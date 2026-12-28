// 精緻像素圖（2 倍密度）的畫圖工具：道具、場景物件、子彈共用。主角、鎮上人物、妖怪和魔王另外用骨架畫（monkey.js、girl.js、npcs.js、beasts*.js、bosses1.js、bosses2.js）。
// 每個部位用佔位字元畫形狀，再用 tone() 依位置上明暗；分層疊起來做影格。
(function () {
  const W = 56, H = 72;
  const blank = (w, h) => [...Array(h || H)].map(() => Array(w || W).fill('.')); // 格子大小預設 56x72，其他圖可以自訂
  const get = (g, x, y) => x >= 0 && y >= 0 && y < g.length && x < g[0].length ? g[y][x] : '.';
  const set = (g, x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && c !== '.' && x >= 0 && y >= 0 && y < g.length && x < g[0].length) g[y][x] = c; };
  function ell(g, cx, cy, rx, ry, c, clip) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!clip || clip(x, y))) set(g, x, y, typeof c === 'function' ? c(x, y) : c); }
  function tri(g, a, b, c, ch) {
    const x0 = Math.floor(Math.min(a[0], b[0], c[0])), x1 = Math.ceil(Math.max(a[0], b[0], c[0])), y0 = Math.floor(Math.min(a[1], b[1], c[1])), y1 = Math.ceil(Math.max(a[1], b[1], c[1]));
    const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const p = [x + 0.5, y + 0.5], d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a); if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) set(g, x, y, ch); }
  }
  function spans(g, y0, y1, fx, c) { for (let y = Math.round(y0); y <= Math.round(y1); y++) { const [a, b] = fx(y); for (let x = Math.round(a); x <= Math.round(b); x++) set(g, x, y, typeof c === 'function' ? c(x, y) : c); } }
  function line(g, x0, y0, x1, y1, c, th) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; for (let i = 0; i < (th || 1); i++) for (let j = 0; j < (th || 1); j++) set(g, x + i, y + j, c); } }
  function path(g, pts, r0, r1, c) { // 粗細漸變的曲線（尾巴、馬尾、緞帶、羽毛）
    let tot = 0; const seg = []; for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(d); tot += d; }
    let acc = 0; for (let i = 0; i < pts.length - 1; i++) { const n = Math.ceil(seg[i] * 2); for (let k = 0; k <= n; k++) { const t = (acc + seg[i] * k / n) / tot, r = r0 + (r1 - r0) * t; ell(g, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k / n, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k / n, Math.max(0.6, r), Math.max(0.6, r), typeof c === 'function' ? (x, y) => c(x, y, t) : c); } acc += seg[i]; }
  }
  function stamp(g, x0, y0, rows, map) { rows.forEach((r, i) => { for (let j = 0; j < r.length; j++) { const c = r[j]; if (c !== '.' && c !== ' ') set(g, x0 + j, y0 + i, map[c] || c); } }); }
  // 上色：佔位字元換成色階；靠右、靠下暗，靠左、靠上亮
  function tone(g, ph, R, mid, o) {
    o = o || {}; if (mid == null) mid = Math.floor(R.length / 2);
    const src = g.map(r => r.slice()), H = g.length, W = g[0].length; // 開網頁時會跑幾百次，直接查格子，不透過 get
    for (let y = 0; y < H; y++) for (let x = 0, w = src[y]; x < W; x++) {
      if (w[x] !== ph) continue;
      let dR = 0, dL = 0, dB = 0, dT = 0; // 往右、左、下、上還有幾格是同一塊（最多數到 6）
      while (dR < 6 && w[x + dR + 1] === ph) dR++; while (dL < 6 && w[x - dL - 1] === ph) dL++;
      while (dB < 6 && y + dB + 1 < H && src[y + dB + 1][x] === ph) dB++; while (dT < 6 && y > dT && src[y - dT - 1][x] === ph) dT++;
      let k = mid;
      if (dR === 0 || dB === 0) k -= 1; if (dR === 0 && dB === 0) k -= 1; else if (dR <= 2 || dB <= 1) k -= 1;
      if ((dL === 0 || dT === 0) && dR > 1 && dB > 0) k += 1;
      if (o.strand && o.strand(x, y)) k -= 1;
      if (o.shine && o.shine(x, y) && dR > 1) k += 2;
      if (o.pat && o.pat(x, y)) k += o.patK || -2;
      g[y][x] = R[Math.max(0, Math.min(R.length - 1, k))];
    }
  }
  // 色票：每種材質一條色階，自動配字元
  function mats(def) {
    const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; let k = 0; const pal = {}, M = {};
    for (const [name, v] of Object.entries(def)) { const cols = v.length === 1 || v[1] === 1 ? [G.rgb(v[0])] : G.ramp(v[0], v[1], v[2]); let s = ''; for (const c of cols) { const ch = pool[k++]; pal[ch] = c; s += ch; } M[name] = s; }
    return { pal, M };
  }
  const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function render(g, pal) {
    const W = g[0].length, H = g.length, c = document.createElement('canvas'); c.width = W; c.height = H; const x2 = c.getContext('2d'), im = x2.createImageData(W, H);
    const put = (x, y, v) => { const i = (y * W + x) * 4; im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = 255; };
    const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && g[y][x] !== '.';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ch = g[y][x]; if (ch !== '.') put(x, y, pal[ch] || [255, 0, 255]); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (op(x, y)) continue; const n = op(x + 1, y) ? NB[0] : op(x - 1, y) ? NB[1] : op(x, y + 1) ? NB[2] : op(x, y - 1) ? NB[3] : null; if (!n) continue;
      const v = pal[g[y + n[1]][x + n[0]]] || [0, 0, 0]; put(x, y, v.map((q, i) => Math.round(q * 0.25 + [22, 12, 20][i] * 0.75)));
    }
    x2.putImageData(im, 0, 0); c.hd = 2; c.px = im; return c;
  }
  // 繪圖工具給其他精緻像素圖共用
  G.hdkit = { blank, get, set, ell, tri, spans, line, path, stamp, tone, mats, render };
})();

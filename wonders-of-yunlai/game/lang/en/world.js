/* 由 tools/i18n/i18n.js 產生，不要手改 */ 'use strict';


(function () {
  const { Art, ramp, rgb, pick, hash2, vnoise } = G;
  const AT = G.AT, K = G.K, VW = G.VW, VH = G.VH;

  const R = G.R, buf = G.mk(G.BW, G.BH), bctx = buf.getContext('2d'); let ctx = bctx;
  bctx.setTransform(R, 0, 0, R, 0, 0); bctx.imageSmoothingEnabled = false;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const AP = v => Math.round(v * K * R) / R;


  const PAL = {

    grass: G.paint.ramp(['#183a38', '#2a5a3c', '#45743c', '#6a8e3e', '#94a846', '#ccc45e'], 6), grassTop: G.paint.ramp(['#1c423a', '#33663e', '#50803e', '#789a42', '#a2b24c', '#d6cc68'], 6),
    sand: G.paint.ramp(['#583a30', '#84603e', '#aa8050', '#c8a266', '#e4c688'], 5), plaza: G.paint.ramp(['#3c3440', '#78695e', '#9e8a6e', '#c2aa7e', '#e6d2a0'], 5), cave: G.paint.ramp(['#1c1822', '#3a343e', '#5c5458', '#807670', '#a89c8c', '#d0c2a4'], 8), soil: ramp('#6e4c30', 4, 0.24),
    wood: ramp('#a8743e', 5, 0.3), stone: ramp('#5e5a6c', 5, 0.28), stoneF: ramp('#5e5a6c', 5, 0.2), floorW: ramp('#a8743e', 5, 0.2), bank: ramp('#6a4a30', 4, 0.28),
    water: G.paint.ramp(['#0e2848', '#143e62', '#1c587c', '#2c7892', '#66aaac', '#d0f0dc'], 6), cliff: ramp('#94603a', 5, 0.34), wallW: ramp('#5a3820', 5, 0.3), wallS: ramp('#46445a', 5, 0.3), plankW: ramp('#9a6638', 5, 0.34), brickS: ramp('#6a6680', 5, 0.34),
    trunk: ramp('#7a4c2a', 4, 0.3), leaf: ramp('#3e8a3c', 6, 0.46), leafB: ramp('#4c9a48', 6, 0.44), rock: ramp('#8a8c98', 5, 0.42),
    red: ramp('#c8402e', 5, 0.36), gold: ramp('#e8b830', 4, 0.36), plaster: ramp('#e6dcc4', 4, 0.2), beam: ramp('#6e4226', 4, 0.26),
    roof: ramp('#b8402e', 6, 0.4), paper: ramp('#f0e2b4', 3, 0.16), bamboo: ramp('#7cba4a', 5, 0.4)
  };

  const SNOWPAL = { grass: ramp('#d6e0ee', 6, 0.2), grassTop: ramp('#e4ecf6', 6, 0.18), sand: ramp('#a6b0c6', 5, 0.22), cliff: ramp('#76829e', 5, 0.3) };

  const DUNEPAL = { grass: ramp('#dcb676', 6, 0.24), grassTop: ramp('#e4c084', 6, 0.22), sand: ramp('#b88c58', 5, 0.26), cliff: ramp('#b47a46', 5, 0.34) };

  const SKYPAL = { grass: ramp('#dfe3f4', 6, 0.2), grassTop: ramp('#f2ecdc', 6, 0.18), sand: ramp('#e2c472', 5, 0.3), cliff: ramp('#b4a6d6', 5, 0.32) };
  const HEAVENPAL = { stone: ramp('#9c94b8', 5, 0.26), stoneF: ramp('#d6d0e4', 5, 0.2), wallS: ramp('#ece6f2', 5, 0.22), brickS: ramp('#a08ccc', 5, 0.32) };

  G.phaseT = (t, tx, ty) => ((t + (tx + ty) * 0.1) % 4 + 4) % 4;
  let SNOWY = false, SNOWMAP = false, MAPD = {};
  let NOW = 0;
  const PINE = ramp('#2e6a52', 5, 0.36), SNOWC = ramp('#e8f0fa', 4, 0.18), ICEC = ramp('#8ad0f0', 6, 0.42);



  const MAT = c => c === 'i' ? 1 : ';:'.includes(c) ? 9 : '_XvyOd'.includes(c) ? 2 : c === 'P' ? 3 : c === 'Y' ? 4 : '~=rpt&4'.includes(c) ? 7 : c === 'l' || c === '6' ? 8 : 'FcW^+)'.includes(c) ? 5 : 'kuwShnNqz<>{}%01235'.includes(c) ? 6 : 1;
  const NATURAL = m => m === 1 || m === 2 || m === 9;




  function smoothN(w, h, step, scale, seed) {
    const gw = Math.ceil(w / step) + 2, gh = Math.ceil(h / step) + 2, v = new Float32Array(gw * gh), ok = new Uint8Array(gh);
    const row = j => { if (j < 0 || j >= gh) return; ok[j] = 1; for (let i = 0; i < gw; i++) v[j * gw + i] = vnoise(i * step / scale, j * step / scale, seed); };
    return (x, y) => {
      const fx = x / step, fy = y / step, i = fx | 0, j = fy | 0, u = fx - i, t = fy - j, q = j * gw + i; if (!ok[j]) row(j); if (!ok[j + 1]) row(j + 1);
      const a = v[q], b = v[q + 1], c = v[q + gw];
      return a + (b - a) * u + (c - a) * t + (a - b - c + v[q + gw + 1]) * u * t;
    };
  }
  let NZ = null;

  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const pk = (R, v, x, y) => { const n = R.length - 1, f = v <= 0 ? 0 : v >= 1 ? n : v * n; let i = f | 0; if ((f - i - 0.5) * 3 + 0.5 > BAY[((y & 3) << 2) | (x & 3)]) i++; return R[i > n ? n : i]; };


  function* cellTexG(n, c, sq, seed) {
    const W = n * c, rows = Math.round(n * sq / 2) * 2, H = Math.round(rows * c / sq), v = new Float32Array(W * H), id = new Float32Array(W * H), ox = new Int8Array(W * H), oy = new Int8Array(W * H), sy = rows * c / H;
    for (let y = 0; y < H; y++, yield) for (let x = 0; x < W; x++) {
      const Y = y * sy, gx = Math.floor(x / c), gy = Math.floor(Y / c); let a = 1e9, b = 1e9, q = 0, cx = 0, cy = 0;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = (gx + i + n) % n, Z = (gy + j + rows) % rows, px = (gx + i + 0.2 + hash2(X, Z, seed) * 0.6) * c, py = (gy + j + 0.2 + hash2(X, Z, seed + 1) * 0.6) * c, d = Math.hypot(x - px, Y - py); if (d < a) { b = a; a = d; q = hash2(X, Z, seed + 2); cx = px; cy = py; } else if (d < b) b = d; }
      const e = b - a; ox[y * W + x] = Math.round(cx - x); oy[y * W + x] = Math.round((cy - Y) / sy); id[y * W + x] = e < 2.4 ? -1 : q; v[y * W + x] = 0.55 + (q - 0.5) * 0.26 - (x - cx) / c * 0.28 - (Y - cy) / c * 0.36 - (e < 2.4 ? 0.42 : e < 4 ? 0.08 : 0);
    }
    return { W, H, v, id, ox, oy };
  }
  const drain = it => { let r; do r = it.next(); while (!r.done); return r.value; }, cellTex = (...a) => drain(cellTexG(...a));
  G.cellTex = cellTex; G.cellTexG = cellTexG; G.drain = drain; G.softEdge = (...a) => softEdge(...a);
  const TEX = {}, texG = function* (k) { return TEX[k] || (TEX[k] = yield* cellTexG(...(k === 'cob' ? [16, 25, 1.25, 60] : k === 'pave' ? [16, 23, 1.2, 80] : [12, 36, 1.35, 70]))); }, tex = k => TEX[k] || drain(texG(k));

  function softEdge(X, Y, wob, isOn) {
    const x = (X + (vnoise(X / 11, Y / 11, 11) - 0.5) * wob) / AT - 0.5, y = (Y + (vnoise(X / 11, Y / 11, 12) - 0.5) * wob) / AT - 0.5, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    return (isOn(i, j) * (1 - u) + isOn(i + 1, j) * u) * (1 - v) + (isOn(i, j + 1) * (1 - u) + isOn(i + 1, j + 1) * u) * v;
  }
  function* buildGround(grid, mw, mh, indoor, o) {
    o = o || {}; const TH = o.th, HL = o.hall; if (o.paved) yield* texG('cob'); if (o.paved || o.rim) yield* texG('pave'); if (o.cave) yield* texG('cave'); for (const q of [TH, HL]) if (q) yield* G.groundKit.warm(q.tex);
    const GA = SNOWY ? 0.5 : 0.8;
    const D = G.R, inv = 1 / D, w = mw * AT, h = mh * AT, W = w * D, H = h * D;
    const tileMat = (tx, ty) => { const c = grid[clamp(ty, 0, mh - 1)][clamp(tx, 0, mw - 1)], m = MAT(c); if (indoor && m === 1 && HL && HL.sand) { const R = grid[clamp(ty, 0, mh - 1)], s = x => MAT(R[clamp(x, 0, mw - 1)]) === 2; if (s(tx - 1) || s(tx + 1)) return 2; } return indoor && (m === 1 || c === 'v') ? 6 : m; };

    const tm = new Uint8Array(mw * mh), edgy = new Uint8Array(mw * mh);
    for (let ty = 0; ty < mh; ty++, yield) for (let tx = 0; tx < mw; tx++) tm[ty * mw + tx] = tileMat(tx, ty);
    if (!indoor) for (let ty = 1; ty < mh - 1; ty++) for (let tx = 1; tx < mw - 1; tx++) if (tm[ty * mw + tx] === 1 && tm[(ty - 1) * mw + tx] === 3 && tm[(ty + 1) * mw + tx] === 3) { let l = tx, r = tx; while (l > 0 && tm[ty * mw + l] === 1) l--; while (r < mw - 1 && tm[ty * mw + r] === 1) r++; if (r - l < 5 && tm[ty * mw + l] === 3 && tm[ty * mw + r] === 3) for (let x = l + 1; x < r; x++) tm[ty * mw + x] = 3; }
    for (let ty = 0; ty < mh; ty++, yield) for (let tx = 0; tx < mw; tx++) {
      const m = tm[ty * mw + tx]; if (!NATURAL(m)) continue;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (tileMat(tx + i, ty + j) !== m) edgy[ty * mw + tx] = 1;
    }


    const mat = new Uint8Array(W * H), T = AT * D;
    for (let ty = 0; ty < mh; ty++, yield) for (let tx = 0; tx < mw; tx++) if (!edgy[ty * mw + tx]) { const m0 = tm[ty * mw + tx]; for (let J = 0; J < T; J++) mat.fill(m0, (ty * T + J) * W + tx * T, (ty * T + J) * W + tx * T + T); }
    for (let py = 0; py < h; py++, yield) for (let px = 0; px < w; px++) {
      const t = (py / AT | 0) * mw + (px / AT | 0), m0 = tm[t];
      if (!edgy[t]) continue;
      if (TH && TH.hard) {
        const f3 = (i, j) => { const m = tm[clamp(j, 0, mh - 1) * mw + clamp(i, 0, mw - 1)]; return m === 2 ? 1 : m === 1 ? 0 : m0 === 2 ? 1 : 0; };
        for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) { const sx = px * D + di, sy = py * D + dj, [cx, cy] = TH.slab(sx, sy); mat[sy * W + sx] = m0 !== 1 && m0 !== 2 ? m0 : softEdge(cx * inv, cy * inv, 3, f3) > 0.5 ? 2 : 1; } continue;
      }
      if (TH) { const own = m0 === 2 ? 1 : 0, f2 = (i, j) => { const m = tm[clamp(j, 0, mh - 1) * mw + clamp(i, 0, mw - 1)]; return m === 2 ? 1 : m === 1 ? 0 : own; }, big1 = TH.puff ? 0 : (vnoise(px / 25, py / 25, 16) - 0.5) * 12, big2 = TH.puff ? 0 : (vnoise(px / 25, py / 25, 17) - 0.5) * 12; for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) mat[(py * D + dj) * W + px * D + di] = TH.puff && (m0 === 9 || softEdge(px + di * inv, py + dj * inv, 4, (i, j) => tm[clamp(j, 0, mh - 1) * mw + clamp(i, 0, mw - 1)] === 9 ? 1 : 0) > 0.5) ? 9 : softEdge(px + di * inv + big1, py + dj * inv + big2, TH.puff ? 2 : 11, f2) > 0.5 ? 2 : 1; continue; }
      for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) {
        const qx = (px + di * inv) / 11, qy = (py + dj * inv) / 11, wx = (vnoise(qx, qy, 11) - 0.5) * 12, wy = (vnoise(qx, qy, 12) - 0.5) * 12;
        const tx2 = clamp(Math.floor((px + di * inv + wx) / AT), 0, mw - 1), ty2 = clamp(Math.floor((py + dj * inv + wy) / AT), 0, mh - 1), m2 = tm[ty2 * mw + tx2];
        mat[(py * D + dj) * W + px * D + di] = NATURAL(m2) ? m2 : m0;
      }
    }

    const pe = new Uint8Array(mw * mh); if (!indoor && tm.includes(3)) {
      const Q = tex('cob'), z = 2 / D, near = (tx, ty, f) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (f(tm[clamp(ty + j, 0, mh - 1) * mw + clamp(tx + i, 0, mw - 1)])) return true; return false; }, memo = new Map();
      const laid = (cx, cy) => { const k = cy * 65536 + cx; let q = memo.get(k); if (q === undefined) { const r = hash2(cx, cy, 91), e = softEdge(cx / 2, cy / 2, 9, (i, j) => { const m = tm[clamp(j, 0, mh - 1) * mw + clamp(i, 0, mw - 1)]; return m === 1 || m === 2 ? 0 : 1; }); q = e > (r < 0.12 ? 0.8 : r > 0.86 ? 0.2 : 0.42 + r * 0.16); memo.set(k, q); } return q; };
      const wild = (sx, sy, tx, ty) => { let best = 1e9, m = 1; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = tm[clamp(ty + j, 0, mh - 1) * mw + clamp(tx + i, 0, mw - 1)]; if (q !== 1 && q !== 2) continue; const dx = Math.max(0, (tx + i) * T - sx, sx - (tx + i + 1) * T), dy = Math.max(0, (ty + j) * T - sy, sy - (ty + j + 1) * T), d = dx * dx + dy * dy + (vnoise(sx / 15, sy / 15, 15 + q) - 0.5) * 60; if (d < best) { best = d; m = q; } } return m; };
      const tiles = []; for (let ty = 0; ty < mh; ty++) for (let tx = 0; tx < mw; tx++) { const m = tm[ty * mw + tx]; if (m === 3 ? near(tx, ty, q => q === 1 || q === 2) : (m === 1 || m === 2) && near(tx, ty, q => q === 3)) { pe[ty * mw + tx] = 1; tiles.push([tx, ty]); } }
      const each = function* (f) { for (const [tx, ty] of tiles) for (let J = 0; J < T; J++) { if (!(J & 7)) yield; for (let I = 0; I < T; I++) { const sx = tx * T + I, sy = ty * T + J; f(sx, sy, tx, ty, (Math.floor(sy * z) % Q.H) * Q.W + Math.floor(sx * z) % Q.W); } } };
      yield* each((sx, sy, tx, ty, q) => { const i = sy * W + sx, on = laid(Math.max(0, Math.floor(sx * z) + Q.ox[q]), Math.max(0, Math.floor(sy * z) + Q.oy[q])); if (on) mat[i] = 3; else if (mat[i] === 3) mat[i] = wild(sx, sy, tx, ty); });
      const thin = []; yield* each((sx, sy, tx, ty, q) => { const i = sy * W + sx; if (mat[i] === 3 && Q.id[q] < 0 && [i - 2, i + 2, i - 2 * W, i + 2 * W].some(k => mat[k] === 1 || mat[k] === 2)) thin.push(i, wild(sx, sy, tx, ty)); }); for (let k = 0; k < thin.length; k += 2) mat[thin[k]] = thin[k + 1];
    }
    const slabSh = (sx, sy) => { for (let k = 1; k <= 2 * D; k++) if (M(sx, sy - k) === 3) return 0.3 - k * inv * 0.08; return 0; };

    for (let ty = 0; ty < mh; ty++, yield) for (let tx = 0; tx < mw; tx++) {
      const wm = tm[ty * mw + tx]; if (wm !== 7 && wm !== 8) continue;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const nx = tileMat(tx + sx, ty), ny = tileMat(tx, ty + sy);
        if (nx === wm || ny === wm || tx + sx < 0 || ty + sy < 0 || tx + sx >= mw || ty + sy >= mh) continue;
        const RC = 10, ccx = tx * AT + (sx < 0 ? RC : AT - RC), ccy = ty * AT + (sy < 0 ? RC : AT - RC);
        for (let j = 0; j < RC * D; j++) for (let i = 0; i < RC * D; i++) {
          const qx = sx < 0 ? tx * AT * D + i : (tx + 1) * AT * D - 1 - i, qy = sy < 0 ? ty * AT * D + j : (ty + 1) * AT * D - 1 - j;
          if (((qx + 0.5) * inv - ccx) ** 2 + ((qy + 0.5) * inv - ccy) ** 2 > RC * RC) mat[qy * W + qx] = sy < 0 ? ny : nx;
        }
      }
    }

    if (!indoor || o.cave) for (let ty = 0; ty < mh; ty++, yield) for (let tx = 0; tx < mw; tx++) {
      const m0 = tm[ty * mw + tx]; if (m0 !== 7 && m0 !== 8) continue;
      for (const [sx, sy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const n = tileMat(tx + sx, ty + sy); if (n === m0 || tx + sx < 0 || ty + sy < 0 || tx + sx >= mw || ty + sy >= mh || grid[ty][tx] === '=' || 'SDu'.includes(grid[ty + sy][tx + sx])) continue;
        for (let i = 0; i < T; i++) { const X = tx * T + i, Y = ty * T + i, w0 = Math.max(0, (vnoise((sx ? Y : X) / 17, (sx ? tx + sx : ty + sy) * 3.1, 14) - 0.22) * 5.4 * D) | 0; for (let d = 0; d < w0; d++) mat[sx ? Y * W + (sx < 0 ? tx * T + d : (tx + 1) * T - 1 - d) : (sy < 0 ? ty * T + d : (ty + 1) * T - 1 - d) * W + X] = n; } }
    }


    const wUp = new Uint8Array(W * H), wSide = new Uint8Array(W * H), wetRow = new Uint8Array(mh);
    let bx0 = mw, by0 = mh, bx1 = -1, by1 = -1;
    for (let ty = 0; ty < mh; ty++, yield) for (let tx = 0; tx < mw; tx++) if (tm[ty * mw + tx] === 7) { wetRow[ty] = 1; bx0 = Math.min(bx0, tx); by0 = Math.min(by0, ty); bx1 = Math.max(bx1, tx); by1 = Math.max(by1, ty); }
    if (bx1 >= 0) {
      const X0 = bx0 * T, Y0 = by0 * T, BW = (bx1 - bx0 + 1) * T, BH = (by1 - by0 + 1) * T, n = BW * BH, CAP = 6 * D, DCAP = 4 * D;
      const Lf = new Uint8Array(n), Rt = new Uint8Array(n), Dn = new Uint8Array(n), DL = new Uint8Array(n), DR = new Uint8Array(n);

      const step = (inMap, nq, nl, arr) => !inMap ? 0 : mat[nq] !== 7 ? 1 : arr[nl] ? arr[nl] + 1 : 0;
      for (let y = 0; y < BH; y++, yield) {
        const sy = Y0 + y;
        for (let x = 0; x < BW; x++) { const sx = X0 + x, q = sy * W + sx, l = y * BW + x; if (mat[q] !== 7) continue; Lf[l] = step(sx > 0, q - 1, l - 1, x > 0 ? Lf : null); }
        for (let x = BW - 1; x >= 0; x--) { const sx = X0 + x, q = sy * W + sx, l = y * BW + x; if (mat[q] !== 7) continue; Rt[l] = step(sx < W - 1, q + 1, l + 1, x < BW - 1 ? Rt : null); }
        for (let x = 0; x < BW; x++) {
          const sx = X0 + x, q = sy * W + sx; if (mat[q] !== 7 || sy === 0) continue;
          wUp[q] = mat[q - W] !== 7 ? 1 : wUp[q - W] && wUp[q - W] < 12 * D ? wUp[q - W] + 1 : 0;
        }
      }
      for (let y = BH - 1; y >= 0; y--, yield) {
        const sy = Y0 + y, below = sy < H - 1, inB = y < BH - 1;
        for (let x = 0; x < BW; x++) {
          const sx = X0 + x, q = sy * W + sx, l = y * BW + x; if (mat[q] !== 7) continue;
          Dn[l] = step(below, q + W, l + BW, inB ? Dn : null);
          DL[l] = step(below && sx > 0, q + W - 1, l + BW - 1, inB && x > 0 ? DL : null);
          DR[l] = step(below && sx < W - 1, q + W + 1, l + BW + 1, inB && x < BW - 1 ? DR : null);

          const big = 999, o = Math.min(Lf[l] || big, Rt[l] || big, Dn[l] || big), dg = Math.min(DL[l] || big, DR[l] || big), ko = o <= CAP ? o : big, kd = dg <= DCAP ? dg : big;
          wSide[q] = ko === big && kd === big ? 0 : ko <= kd ? ko : kd + D;
        }
      }
    }
    const M = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : mat[y * W + x];
    const N1 = smoothN(w, h, 4, 60, 1), N2 = smoothN(w, h, 2, 17, 2); NZ = { N2 };
    const bankN = new Float32Array(W); for (let sx = 0; sx < W; sx++) bankN[sx] = vnoise(sx * inv / 8, 0, 4);
    const a = new Art(W, H), AD = a.d;
    const lavaIn = (x, y) => x >= 0 && y >= 0 && x < w && y < h && tm[(y / AT | 0) * mw + (x / AT | 0)] === 8;
    const hot = o.cave ? new Uint8Array(W * H) : null, z2 = 2 / D;
    const caveAt = (Q, n, sx, sy) => { const q = (Math.floor(sy * z2) % Q.H) * Q.W + Math.floor(sx * z2) % Q.W; if (Q.id[q] < 0 && vnoise(sx * inv / 34, sy * inv / 30, 24) > 0.6) hot[sy * W + sx] = 1; put(sx, sy, pk(PAL.cave, Q.v[q] * 0.92 + n + (hash2(sx, sy, 3) - 0.5) * 0.06, sx, sy)); };
    const put = (x, y, c, al) => { const i = (y * W + x) << 2; AD[i] = c[0]; AD[i + 1] = c[1]; AD[i + 2] = c[2]; AD[i + 3] = al === undefined ? 255 : al; };
    if (HL) HL.begin({ w, h, W, H, mw, mh, grid, sm: smoothN });
    if (TH) TH.begin({ w, h, W, H, mw, mh, grid, sm: smoothN });
    for (let py = 0; py < h; py++, yield) for (let px = 0; px < w; px++) {
     const n1 = N1(px, py), n2 = N2(px, py), t = (py / AT | 0) * mw + (px / AT | 0), tmt = tm[t];
     if (TH && (tmt === 1 || tmt === 2) && !edgy[t]) {
       for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) { const sx = px * D + di, sy = py * D + dj, r = hash2(sx, sy, 3), v = tmt === 1 ? TH.g(sx, sy, sx * inv, sy * inv, n1, n2, r) : TH.p(sx, sy, sx * inv, sy * inv, n1, n2, r, 0); put(sx, sy, pk(TH.R, v, sx, sy)); }
       continue;
     }
     if (HL && ((tmt === 6 && HL.floor) || (tmt === 5 && HL.wood))) { const f = tmt === 6 ? 'floor' : 'wood'; for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) { const sx = px * D + di, sy = py * D + dj, v = HL[f](sx, sy, sx * inv, sy * inv, n1, n2, hash2(sx, sy, 3)); put(sx, sy, pk(HL.R, v, sx, sy)); } continue; }
     if (!edgy[t] && (tmt === 1 || (tmt === 2 && !o.paved && !(HL && HL.sand)) || tmt === 9)) {
       if (tmt === 9) continue;
       const base = tmt === 1 ? 0.46 + (n1 - 0.5) * GA + (n2 - 0.5) * GA * 0.4 : 0.52 + (n1 - 0.5) * 0.36 + (n2 - 0.5) * 0.2, k3 = tmt === 1 ? 0.05 : 0.1, RP = tmt === 1 ? PAL.grass : PAL.sand;
       for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) { const sx = px * D + di, sy = py * D + dj; put(sx, sy, pk(RP, base + (hash2(sx, sy, 3) - 0.5) * k3, sx, sy)); }
       continue;
     }
     if (tmt === 6 && o.cave) {
       const Q = tex('cave'), n = (n1 - 0.5) * 0.4 + (n2 - 0.5) * 0.14; for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) { const sx = px * D + di, sy = py * D + dj; caveAt(Q, n, sx, sy); } continue;
     }
     if (tmt === 6) {
       const row = py / 24 | 0, U = px + (row & 1) * 12, sid = U / 24 | 0, sv = hash2(sid, row, 8), L = 24 * D - 1, jx0 = (U - sid * 24) * D, jy0 = (py - row * 24) * D;
       const ib = 2 + (sv < 0.15 ? -1 : sv > 0.9 ? 1 : 0), cr = hash2(sid, row, 64) < 0.08;
       for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) {
         const sx = px * D + di, sy = py * D + dj, jx = jx0 + di, jy = jy0 + dj;
         if (jx === 0 || jy === 0) { put(sx, sy, PAL.stone[0]); continue; }
         let i = ib; if (jy <= D || jx <= D) i++; else if (jy > L - D || jx > L - D) i--;
         if (hash2(sx >> 1, sy >> 1, 13) < 0.012) i--;
         if (cr) { const fx = jx * inv, fy = jy * inv; if (Math.abs(fx - 6 - Math.floor(fy * 0.7 * D) * inv) < inv && fy > 4 && fy < 18) i = 0; }
         put(sx, sy, PAL.stoneF[clamp(i, 0, 4)]);
       }
       continue;
     }
     if (tmt === 5) {
       const row = py / 8 | 0, len = 40 + (hash2(row, 0, 5) * 24 | 0), U = px + row * 17, pid = U / len | 0, jx0 = (U - pid * len) * D, jy0 = (py - row * 8) * D;
       const hv = hash2(row, pid, 6), ib = 2 + (hv < 0.18 ? -1 : hv > 0.9 ? 1 : 0), g1 = vnoise(px / 6, row * 3, 7) > 0.66, g2 = D > 1 && vnoise(px / 5, row * 3 + 1, 8) > 0.72;
       const knot = hash2(pid, row, 62) < 0.25 && (U - pid * len) === (hash2(pid, row, 63) * (len - 8) | 0) + 4;
       for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) {
         const sx = px * D + di, sy = py * D + dj, jx = jx0 + di, jy = jy0 + dj;
         if (jy === 0 || jx === 0) { put(sx, sy, PAL.wood[0]); continue; }
         let i = ib; if (jy <= D) i++; else if (jy >= 7 * D) i--;
         if (jy === 4 * D && g1) i--; else if (g2 && jy === 2 * D + 1) i--;
         if (knot && (jy * inv | 0) > 2 && (jy * inv | 0) < 6) i -= 2;
         put(sx, sy, PAL.floorW[clamp(i, 0, 4)]);
       }
       continue;
     }
     if (tmt === 3 && !pe[t]) {
       const Q = tex('cob'), moss = vnoise(px / 13, py / 13, 23) > 0.72, n = (n1 - 0.5) * 0.3 + (n2 - 0.5) * 0.14;
       for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) { const sx = px * D + di, sy = py * D + dj, q = (Math.floor(sy * z2) % Q.H) * Q.W + Math.floor(sx * z2) % Q.W; put(sx, sy, Q.id[q] < 0 && moss ? pk(PAL.grass, 0.35 + hash2(sx, sy, 25) * 0.3, sx, sy) : pk(PAL.plaza, Q.v[q] + n + (hash2(sx, sy, 3) - 0.5) * 0.06, sx, sy)); }
       continue;
     }
     if (tmt === 8 && lavaIn(px - 10, py) && lavaIn(px + 10, py) && lavaIn(px, py - 10) && lavaIn(px, py + 10) && lavaIn(px - 9, py - 9) && lavaIn(px + 9, py - 9) && lavaIn(px - 9, py + 9) && lavaIn(px + 9, py + 9)) continue;
     for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) {
      const sx = px * D + di, sy = py * D + dj, m = mat[sy * W + sx]; if (m === 9) continue;
      const X = sx * inv, Y = sy * inv, n3 = hash2(sx, sy, 3);
      if (TH && (m === 1 || m === 2)) {
        let v, rim = 0; const nb = (dx, dy) => { const q = M(sx + dx, sy + dy); return q && q !== m; };
        if (m === 1) { v = TH.g(sx, sy, X, Y, n1, n2, n3); if (!TH.hard) { if (nb(0, 1) || nb(1, 0) || nb(-1, 0)) v = 0.06; else if (nb(0, 3) || nb(0, 5)) v -= 0.16; else if (nb(0, -1) || nb(0, -3)) v += 0.2; } }
        else { for (const k of [2 * D, 4 * D, 9 * D]) if (nb(-k, 0) || nb(k, 0) || nb(0, -k) || nb(0, k)) { rim = k < 3 * D ? 0.5 : k < 5 * D ? 0.4 : 0.2; break; } v = TH.p(sx, sy, X, Y, n1, n2, n3, rim); if (!TH.hard) for (let k = 1; k <= 4 * D; k++) if (M(sx, sy - k) === 1) { v -= 0.36 - k * inv * 0.08; break; } }
        if (pe[t]) v -= slabSh(sx, sy); put(sx, sy, pk(TH.R, v, sx, sy)); continue;
      }
      if (m === 1) {
        let v = 0.46 + (n1 - 0.5) * GA + (n2 - 0.5) * GA * 0.4 + (n3 - 0.5) * 0.05;
        const below = M(sx, sy + 1), above = M(sx, sy - 1), side = M(sx - 1, sy) !== 1 || M(sx + 1, sy) !== 1;
        if (below !== 1 && below) { put(sx, sy, PAL.grass[0]); continue; }
        const b2 = M(sx, sy + D + 1); if (b2 !== 1 && b2) v -= 0.22;
        if (side && M(sx - 1, sy) !== 0 && M(sx + 1, sy) !== 0) { put(sx, sy, PAL.grass[0]); continue; }
        if (above !== 1 && above) v += 0.25;
        else if (D > 1) { const a2 = M(sx, sy - D); if (a2 !== 1 && a2) v += 0.12; }
        if (pe[t]) v -= slabSh(sx, sy); put(sx, sy, pk(PAL.grass, v, sx, sy));
      } else if (m === 6 && HL && HL.floor) { const v = HL.floor(sx, sy, X, Y, n1, n2, n3); put(sx, sy, pk(HL.R, v, sx, sy));
      } else if (m === 2 && HL && HL.sand) { const v = HL.sand(sx, sy, X, Y, n1, n2, n3) - (M(sx, sy - 3) !== 2 ? 0.2 : 0); put(sx, sy, pk(HL.R, v, sx, sy));
      } else if (m === 2) {
        let v = 0.52 + (n1 - 0.5) * 0.36 + (n2 - 0.5) * 0.2 + (n3 - 0.5) * 0.1;
        if (o.paved) { let rim = 0; for (const k of [4 * D, 9 * D]) if (M(sx - k, sy) === 1 || M(sx + k, sy) === 1 || M(sx, sy - k) === 1 || M(sx, sy + k) === 1) { rim = k < 5 * D ? 0.5 : 0.24; break; }
          const Q = tex('pave'), q = (Math.floor(sy * z2) % Q.H) * Q.W + Math.floor(sx * z2) % Q.W, id = Q.id[q]; if (id > 0.26 + rim + (n1 - 0.5) * 0.5) { put(sx, sy, pk(PAL.plaza, Q.v[q] + (n2 - 0.5) * 0.24 + (n3 - 0.5) * 0.06, sx, sy)); continue; } }
        for (let k = 1; k <= 3 * D; k++) if (M(sx, sy - k) === 1) { v -= 0.34 - k * inv * 0.07; break; }
        if (pe[t]) v -= slabSh(sx, sy);
        put(sx, sy, pk(PAL.sand, v, sx, sy));
      } else if (m === 3) {
        const Q = tex('cob'), q = (Math.floor(sy * z2) % Q.H) * Q.W + Math.floor(sx * z2) % Q.W; if (Q.id[q] < 0 && vnoise(px / 13, py / 13, 23) > 0.72) { put(sx, sy, pk(PAL.grass, 0.35 + hash2(sx, sy, 25) * 0.3, sx, sy)); continue; }
        const lit = M(sx, sy - 1) !== 3 || M(sx - 1, sy) !== 3 ? 0.14 : M(sx, sy + 1) !== 3 || M(sx, sy + 2) !== 3 ? -0.26 : 0; put(sx, sy, pk(PAL.plaza, Q.v[q] + lit + (n1 - 0.5) * 0.3 + (n2 - 0.5) * 0.14 + (n3 - 0.5) * 0.06, sx, sy));
      } else if (m === 4) {
        let edge = 99; for (let k = 1; k <= 3 * D && edge === 99; k++) if (M(sx - k, sy) !== 4 || M(sx + k, sy) !== 4 || M(sx, sy - k) !== 4 || M(sx, sy + k) !== 4) edge = k;
        if (edge === 1) put(sx, sy, PAL.plaza[1]);
        else if (edge <= 3 * D) put(sx, sy, pk(PAL.plaza, edge <= 2 * D ? 0.85 : 0.6, sx, sy));
        else put(sx, sy, pk(PAL.soil, 0.45 + (n3 - 0.5) * 0.5 + (n2 - 0.5) * 0.3, sx, sy));
      } else if (m === 5) {

        const row = Y / 8 | 0, len = 40 + (hash2(row, 0, 5) * 24 | 0), U = X + row * 17, pid = U / len | 0;
        const jx = Math.floor((U - pid * len) * D + 1e-6), jy = Math.floor((Y - row * 8) * D + 1e-6);
        if (jy === 0 || jx === 0) { put(sx, sy, PAL.wood[0]); continue; }
        let i = 2 + (hash2(row, pid, 6) < 0.18 ? -1 : hash2(row, pid, 6) > 0.9 ? 1 : 0);
        if (jy <= D) i++; else if (jy >= 7 * D) i--;
        if (jy === 4 * D && vnoise(X / 6, row * 3, 7) > 0.66) i--;
        else if (D > 1 && jy === 2 * D + 1 && vnoise(X / 5, row * 3 + 1, 8) > 0.72) i--;
        const kx = (hash2(pid, row, 63) * (len - 8) | 0) + 4, ky = jy * inv | 0;
        if (hash2(pid, row, 62) < 0.25 && (jx * inv | 0) === kx && ky > 2 && ky < 6) i -= 2;
        put(sx, sy, PAL.floorW[clamp(i, 0, 4)]);
      } else if (m === 6 && o.cave) { caveAt(tex('cave'), (n1 - 0.5) * 0.4 + (n2 - 0.5) * 0.14, sx, sy);
      } else if (m === 6) {

        const row = Y / 24 | 0, off = (row & 1) * 12, U = X + off, sid = U / 24 | 0, sv = hash2(sid, row, 8);
        const jx = Math.floor((U - sid * 24) * D + 1e-6), jy = Math.floor((Y - row * 24) * D + 1e-6), L = 24 * D - 1;
        if (jx === 0 || jy === 0) { put(sx, sy, PAL.stone[0]); continue; }
        let i = 2 + (sv < 0.15 ? -1 : sv > 0.9 ? 1 : 0);
        if (jy <= D || jx <= D) i++; else if (jy > L - D || jx > L - D) i--;
        if (hash2(sx >> 1, sy >> 1, 13) < 0.012) i--;
        const fx = jx * inv, fy = jy * inv;
        if (hash2(sid, row, 64) < 0.08 && Math.abs(fx - 6 - Math.floor(fy * 0.7 * D) * inv) < inv && fy > 4 && fy < 18) i = 0;
        put(sx, sy, PAL.stoneF[clamp(i, 0, 4)]);
      } else if (m === 7) {

        const q = sy * W + sx, up = wUp[q], sd = wSide[q];
        if (up >= 1 && up <= 4 * D) {
          let v = 0.66 - up * inv * 0.1 + (hash2(sx >> 1, sy, 4) - 0.5) * 0.12 + ((sy + (bankN[sx] * 3 * D | 0)) % (3 * D) === 0 ? -0.1 : 0);
          put(sx, sy, up === 1 ? PAL.bank[3] : up === 4 * D ? PAL.bank[0] : pk(PAL.bank, v, sx, sy));
        } else if (sd === 1) put(sx, sy, [30, 54, 70]);
        else if (up > 4 * D && up <= 10 * D) put(sx, sy, [6, 18, 40], 120 - (up * inv - 5) * 18);
        else if (sd >= 2 && sd <= 3 * D + 1) put(sx, sy, [150, 220, 220], [0, 0, 90, 55, 28][Math.ceil((sd - 1) * inv) + 1]);
      } else if (m === 8) {

        let d = 99; for (let k = 1; k <= 4 * D && d === 99; k++) if (M(sx - k, sy) !== 8 || M(sx + k, sy) !== 8 || M(sx, sy - k) !== 8 || M(sx, sy + k) !== 8) d = k;
        if (d === 99) continue;
        const dd = d * inv + (vnoise(X / 5, Y / 5, 71) > 0.55 ? 1 : 0);
        if (dd <= 1) put(sx, sy, [30, 18, 22]);
        else if (dd <= 2) put(sx, sy, pk([[52, 24, 24], [74, 32, 26]], 0.3 + hash2(sx, sy, 72) * 0.6, sx, sy));
        else if (dd <= 3) put(sx, sy, [110, 30, 16], 170);
        else if (dd <= 4) put(sx, sy, [150, 40, 14], 70);
      }
     }
    }
    if (o.rim) { const Q = tex('pave'), rr = 6 * D; for (let ty = by0 - 1; ty <= by1 + 1; ty++) for (let tx = bx0 - 1; tx <= bx1 + 1; tx++) for (let y = ty * T; y < ty * T + T; y++) for (let x = tx * T; x < tx * T + T; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H || mat[y * W + x] === 7) continue; let near = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) if (M(Math.round(x + a * rr), Math.round(y + b * rr)) === 7 || M(Math.round(x + a * rr / 2), Math.round(y + b * rr / 2)) === 7) { near = 1; break; }
      if (!near) continue; const q = ((y + 7) % Q.H) * Q.W + (x + 11) % Q.W; put(x, y, G.paint.pick(G.paint.R.STONE, Q.v[q] + 0.02)); } }

    const MA = (x, y) => M(x * D, y * D);
    const dot = (x, y, c) => { for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) a.px(x * D + i, y * D + j, c); };
    if (!TH) for (let cy = 0; cy < h; cy += 8, yield) for (let cx = 0; cx < w; cx += 8) {
      const r = hash2(cx, cy, 31), x = cx + (hash2(cx, cy, 32) * 7 | 0), y = cy + (hash2(cx, cy, 33) * 7 | 0);
      const here = MA(x, y); let ok = true; for (const [dx, dy] of [[-2, -3], [3, -3], [-2, 2], [3, 2]]) if (MA(x + dx, y + dy) !== here) ok = false;
      if (!ok) continue;
      if (here === 1 && r < 0.2) {
        if (D === 1) {
          const c0 = PAL.grass[0], c1 = PAL.grass[2], c2 = PAL.grass[4];
          a.px(x, y, c0); a.px(x + 2, y, c0); a.px(x, y - 1, c1); a.px(x + 2, y - 1, c1); a.px(x - 1, y - 2, c2); a.px(x + 3, y - 2, c2); a.px(x + 1, y - 1, c1); a.px(x + 1, y - 2, c2);
        } else {
          const bx = x * D + D, by = (y + 1) * D - 1, n = 3 + (hash2(cx, cy, 35) * 2 | 0);
          for (let b = 0; b < n; b++) {
            const off = (b - (n - 1) / 2) * 1.3, ht = Math.round((2.6 + hash2(cx + b, cy, 36) * 1.8 - Math.abs(off) * 0.3) * D), lean = off * 0.5;
            for (let t = 0; t <= ht; t++) {
              const k = t / ht, px = Math.round(bx + (off + lean * k * k) * D * 0.5), c = PAL.grass[k < 0.34 ? 0 : k < 0.7 ? 2 : k < 0.95 ? 4 : 5];
              a.px(px, by - t, c); if (k < 0.5) a.px(px + (off < 0 ? -1 : 1), by - t, PAL.grass[k < 0.25 ? 0 : 1]);
            }
          }
        }
      } else if (here === 1 && r < 0.235 && !SNOWY) {
        const fc = rgb(['#f4f0e0', '#ffd84a', '#ff9ab8', '#c8a8ff'][hash2(cx, cy, 34) * 4 | 0]);
        if (D === 1) { a.px(x, y, fc); a.px(x - 1, y, fc); a.px(x + 1, y, fc); a.px(x, y - 1, fc); a.px(x, y + 1, fc); a.px(x, y, rgb('#ffe066')); a.px(x, y + 2, PAL.grass[0]); }
        else {
          const ox = x * D, oy = y * D, lt = fc.map(v => Math.min(255, v + 24)), dk = fc.map(v => v * 0.78 | 0), hc = rgb('#ffe066'), core = rgb('#d88a28');
          for (let t = 2; t <= 2 * D + 1; t++) a.px(ox, oy + D + t, PAL.grass[t < 4 ? 1 : 0]);
          a.px(ox + 1, oy + D + 3, PAL.grass[3]); a.px(ox + 2, oy + D + 2, PAL.grass[4]);
          for (const [i, j] of [[0, -D], [D, 0], [0, D], [-D, 0]]) for (let v = 0; v < D; v++) for (let u = 0; u < D; u++) a.px(ox + i + u, oy + j + v, u + v === 0 ? lt : u + v >= 2 * D - 2 ? dk : fc);
          for (let v = 0; v < D; v++) for (let u = 0; u < D; u++) a.px(ox + u, oy + v, u + v >= 2 * D - 2 && D > 1 ? core : hc);
        }
      } else if (here === 2 && r < 0.08) {
        if (D === 1) { a.px(x, y, PAL.sand[0]); a.px(x + 1, y, PAL.sand[1]); a.px(x, y - 1, PAL.sand[4]); }
        else {
          const ox = x * D, oy = y * D;
          for (const [i, j, c] of [[0, 0, 3], [1, 0, 2], [2, 0, 2], [0, 1, 2], [1, 1, 1], [2, 1, 1], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0]]) a.px(ox + i, oy + j, PAL.sand[c]);
          a.px(ox, oy, PAL.sand[4]);
        }
      }
    }

    const matA = new Uint8Array(w * h); for (let py = 0; py < h; py++, yield) for (let px = 0; px < w; px++) matA[py * w + px] = mat[py * D * W + px * D];
    return { art: a, mat, hot, matA, w: W, h: H, aw: w, ah: h, D, wUp, wSide, wetRow };
  }




  function* bakeRaised(a, grid, mw, mh, TH, HL) {
    const full = (x, y) => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!solidW(x + i, y + j)) return false; return true; }, thick = (x, y) => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (full(x + i, y + j)) return true; return false; };
    const DEEP = {};
    const D = G.R, inv = 1 / D, T = AT * D, N2 = NZ.N2, ftopA = new Int16Array(T), AD = a.d, AW = a.w;
    const put = (x, y, c) => { const i = (y * AW + x) << 2; AD[i] = c[0]; AD[i + 1] = c[1]; AD[i + 2] = c[2]; AD[i + 3] = 255; };
    const inb = (x, y) => x >= 0 && y >= 0 && x < mw && y < mh;
    const is = (x, y, set) => inb(x, y) && set.includes(grid[y][x]);
    const solidW = (x, y) => !inb(x, y) || 'Ww'.includes(grid[y][x]);
    for (let ty = 0; ty < mh; ty++) for (let tx = 0; tx < mw; tx++, yield) {
      const c = grid[ty][tx]; if (!'#Ww'.includes(c) || (TH && c === '#')) continue;
      const cliff = c === '#', set = cliff ? '#' : 'Ww', above = is(tx, ty - 1, set), left = is(tx - 1, ty, set), right = is(tx + 1, ty, set);
      let below, faceTop, faceStart, faceEnd;
      if (cliff) { below = is(tx, ty + 1, set); faceTop = below ? 99 : 8; }
      else {
        below = solidW(tx, ty + 1);
        if (!below) { faceTop = above ? 0 : 8; faceStart = above ? (ty - 1) * AT + 12 : ty * AT + 8; faceEnd = (ty + 1) * AT; }
        else if (inb(tx, ty + 2) && !solidW(tx, ty + 2)) { faceTop = 12; faceStart = ty * AT + 12; faceEnd = (ty + 2) * AT; }
        else faceTop = 99;
      }
      if (HL && !cliff) {
        const O = []; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!solidW(tx + i, ty + j)) O.push([i, j]);
        if (!O.length && faceTop >= 99) { const k = (ty & 3) * 4 + (tx & 3), P = DEEP[k] || (DEEP[k] = (() => { const q = new Uint8ClampedArray(T * T * 4); for (let J = 0; J < T; J++) for (let I = 0; I < T; I++) { const x = (tx & 3) * T + I, y = (ty & 3) * T + J, v = HL.deep(x, y, hash2(x, y, 3)), c = pk(HL.R, v, x, y), n = (J * T + I) * 4; q[n] = c[0]; q[n + 1] = c[1]; q[n + 2] = c[2]; q[n + 3] = 255; } return q; })()); for (let J = 0; J < T; J++) AD.set(P.subarray(J * T * 4, (J + 1) * T * 4), ((ty * T + J) * AW + tx * T) * 4); continue; }
        const thk = thick(tx, ty), ft = faceTop >= 99 ? 999 : faceTop * D, fs = faceStart * D, L = (faceEnd - faceStart) * D;
        for (let J = 0; J < T; J++) for (let I = 0; I < T; I++) { const sx = tx * T + I, sy = ty * T + J, r = hash2(sx, sy, 3); let v;
          if (J < ft) { let e = 99; for (const [i, j] of O) if (j < 1 || ft > 99) e = Math.min(e, Math.max(i < 0 ? I : i > 0 ? T - 1 - I : 0, j < 0 ? J : j > 0 ? T - 1 - J : 0)); if (ft < 99) e = Math.min(e, ft - 1 - J); v = G.wallTop(HL, sx, sy, e, r, thk); }
          else { const d = sy - fs; v = HL.face(sx, sy, d / L, d, r, L); if (d < 5) v -= 0.3 - d * 0.05; if (!left && I < 4) v += I ? 0.1 : -0.5; if (!right && I > T - 6) v -= I === T - 1 ? 0.5 : 0.2; if (d === L - 1) v = 0; }
          put(sx, sy, pk(HL.R, v < 0 ? 0 : v, sx, sy)); }
        if (!below && ty + 1 < mh) for (let J = 0; J < 14; J++) for (let I = 0; I < T; I++) { const q = (((ty + 1) * T + J) * AW + tx * T + I) * 4, k = 0.5 + J / 14 * 0.5; AD[q] *= k; AD[q + 1] *= k; AD[q + 2] = AD[q + 2] * k + 6 * (1 - k); }
        if (!solidW(tx + 1, ty) && tx + 1 < mw) for (let J = 0; J < T; J++) for (let I = 0; I < 12; I++) { const q = ((ty * T + J) * AW + (tx + 1) * T + I) * 4, k = 0.62 + I / 12 * 0.38; AD[q] *= k; AD[q + 1] *= k; AD[q + 2] = AD[q + 2] * k + 5 * (1 - k); }
        continue;
      }
      const top = cliff ? PAL.grassTop : c === 'W' ? PAL.wallW : PAL.wallS, face = cliff ? PAL.cliff : c === 'W' ? PAL.plankW : PAL.brickS;
      const fS = faceStart * D, depthS = (faceEnd - faceStart) * D, railS = Math.round((faceEnd - faceStart) * 0.62) * D;
      for (let I = 0; I < T; I++) ftopA[I] = faceTop >= 99 ? 99 * D : cliff ? faceTop * D + 1 + (hash2(tx * T + I, ty, 21) * 3 * D | 0) : faceTop * D;
      for (let j = 0; j < AT; j++) for (let i = 0; i < AT; i++) {
       const ax = tx * AT + i, ay = ty * AT + j, n2c = cliff ? N2(ax, ay) : 0; let nT = -1, nF = -1, nP = -1, nB = -1;
       for (let dj = 0; dj < D; dj++) for (let di = 0; di < D; di++) {
        const I = i * D + di, J = j * D + dj, sx = tx * T + I, sy = ty * T + J, X = sx * inv, Y = sy * inv;
        const ftop = ftopA[I];
        if (J < ftop) {
          let v = cliff ? 0.56 + (n2c - 0.5) * 0.3 + (hash2(sx, sy, 3) - 0.5) * 0.06 : 0.42 + ((nT < 0 ? (nT = vnoise(ax / 6, ay / 6, 3)) : nT) - 0.5) * 0.16;
          if ((!above && J === 0) || (!left && I === 0) || (!right && I === T - 1) || J === ftop - 1) { put(sx, sy, cliff ? PAL.grass[0] : top[0]); continue; }
          if ((!above && J === 1) || J === ftop - 2) v += 0.3; else if (D > 1 && ((!above && J <= D) || J >= ftop - D - 1)) v += 0.12;
          put(sx, sy, pk(top, v, sx, sy));
        } else if (cliff) {
          const d = J - ftop, depth = T - ftop;
          let v = 0.62 - d / depth * 0.36 + (hash2(sx, sy, 5) - 0.5) * 0.08;
          if ((sy + ((nF < 0 ? (nF = vnoise(ax / 9, ty, 6)) : nF) * 3 * D | 0)) % (5 * D) === 0) v -= 0.18; if (d === 0) v -= 0.3; else if (d < D) v -= 0.15;
          if (!left && I < 2 * D) v -= 0.2; if (!right && I > T - 1 - 2 * D) v -= 0.25;
          if (J === T - 1 || (!left && I === 0) || (!right && I === T - 1)) { put(sx, sy, face[0]); continue; }
          put(sx, sy, pk(face, v, sx, sy));
        } else {
          const d = sy - fS, k = d / depthS;
          let v = 0.66 - k * 0.3;
          if (d < 2 * D) v -= d < D ? 0.38 : 0.26;
          const toe = (depthS - d) * inv; if (toe <= 3) v -= 0.2 + (3 - toe) * 0.06;
          if (c === 'W') {
            const P = (X + 2) % 7, plank = Math.floor(P * D + 1e-6), r = d - railS;
            if (plank === 0) v -= 0.3; else if (plank === 1) v += 0.1;
            v += (hash2((X + 2) / 7 | 0, 0, 44) - 0.5) * 0.14 + ((nP < 0 ? (nP = vnoise(ax / 3, ay / 9, 45)) : nP) - 0.5) * 0.1;
            if (r >= 0 && r < 2 * D) { put(sx, sy, PAL.beam[r === 0 ? 3 : r < D ? 2 : r < 2 * D - 1 ? 1 : 0]); continue; }
            if (d >= 2 * D && d < 5 * D) { put(sx, sy, d === 2 * D ? PAL.beam[3] : pk(PAL.beam, d < 3 * D ? 0.75 : 0.4, sx, sy)); continue; }
          } else {
            const da = d * inv, row = da / 6 | 0, off = (row & 1) * 6, bxA = (X + off) % 12, bx = Math.floor(bxA * D + 1e-6), by = Math.floor((da - row * 6) * D + 1e-6);
            if (by === 0 || bx === 0) { put(sx, sy, face[0]); continue; }
            v += (hash2((X + off) / 12 | 0, row, 46) - 0.5) * 0.22 + (by <= D ? 0.14 : by >= 5 * D ? -0.1 : 0) + (bx <= D ? 0.06 : 0) + ((nB < 0 ? (nB = vnoise(ax / 5, ay / 5, 47)) : nB) - 0.5) * 0.08;
            if (hash2((X + off) / 12 | 0, row, 48) < 0.06 && by > D) { put(sx, sy, pk(PAL.grass, 0.3 + (bx & 1) * 0.2, sx, sy)); continue; }
          }
          if (!left && I < 2 * D) v -= 0.2; if (!right && I > T - 1 - 2 * D) v -= 0.25;
          put(sx, sy, pk(face, v, sx, sy));
        }
       }
      }

      if (!below && ty + 1 < mh) for (let J = 0; J < (cliff ? 4 : 6) * D; J++) for (let I = 0; I < T; I++) {
        const sx = tx * T + I, sy = (ty + 1) * T + J, q = (sy * a.w + sx) * 4, k = (cliff ? 0.6 : 0.5) + J * inv * (cliff ? 0.1 : 0.08);
        a.d[q] *= k; a.d[q + 1] *= k; a.d[q + 2] = a.d[q + 2] * k + 8;
      }
    }
  }


  const WATER = [0, 1, 2, 3].map(f => {

    const a = new Art(96 * R, 96 * R), T2 = Math.PI * 2, ph = f * Math.PI / 2;
    for (let sy = 0; sy < 96 * R; sy++) for (let sx = 0; sx < 96 * R; sx++) { const x = sx / R, y = sy / R;
      const s = Math.sin(T2 * (x / 96 + 2 * y / 96) + ph) * 0.5 + Math.sin(T2 * (2 * x / 96 - y / 96) - ph) * 0.35 + Math.sin(T2 * (3 * x / 96 + 3 * y / 96) + ph * 2) * 0.15;
      a.px(sx, sy, pick(PAL.water, 0.4 + s * 0.08, sx, sy));
    }
    for (let i = 0; i < 12; i++) {
      const N = 96 * R, len = (3 + (hash2(i, 0, 8) * 5 | 0)) * R, x0 = ((hash2(i, 1, 8) * 96 | 0) + Math.round(Math.sin(ph + i) * 2)) * R, y0 = (hash2(i, 2, 8) * 96 | 0) * R, on = (f + i) % 4 !== 0;
      if (!on) continue;
      for (let k = 0; k < len; k++) { const x = (x0 + k + N) % N; a.px(x, y0, PAL.water[k === 0 || k === len - 1 ? 4 : 5]); a.px(x, (y0 + 1) % N, PAL.water[2]); }
      if (len > 4 * R) for (let k = R; k < len - 2 * R; k++) a.px((x0 + k + 2 * R + N) % N, (y0 + 3 * R) % N, PAL.water[4]);
    }
    return G.hd(a.canvas(), R);
  });



  const LAVA_R = ramp('#e0501a', 6, 0.5);
  const LAVA = G.lavaTex = [0, 1, 2, 3].map(f => {
    const a = new Art(96 * R, 96 * R), T2 = Math.PI * 2, ph = f * Math.PI / 2;
    for (let sy = 0; sy < 96 * R; sy++) for (let sx = 0; sx < 96 * R; sx++) { const x = sx / R, y = sy / R;
      const s = Math.sin(T2 * (x / 96 + y / 48) + ph) * 0.5 + Math.sin(T2 * (2 * x / 96 - y / 96) - ph) * 0.3 + Math.sin(T2 * (3 * x / 96 + 2 * y / 96) + ph * 2) * 0.2;
      const c = Math.sin(T2 * 3 * x / 96 + ph * 0.25 + Math.sin(T2 * y / 48) * 1.3) * Math.sin(T2 * 3 * y / 96 - ph * 0.25 + Math.sin(T2 * x / 96) * 1.6);
      const n = c + Math.sin(T2 * (5 * x / 96 + 2 * y / 96) + ph * 0.5) * Math.sin(T2 * (7 * y / 96 - 3 * x / 96)) * 0.2;
      if (n > 0.74) a.px(sx, sy, n > 0.84 ? [58, 26, 26] : [84, 32, 26]);
      else if (n > 0.6) a.px(sx, sy, [150, 44, 18]);
      else a.px(sx, sy, pick(LAVA_R, 0.5 + s * 0.24 + (n > 0.45 ? 0.32 : 0), sx, sy));
    }
    return G.hd(a.canvas(), R);
  });


  const POISON_R = ramp('#3e5a2a', 6, 0.34), POISON_P = ramp('#5a3a6a', 5, 0.3);
  const POISON = [0, 1, 2, 3].map(f => {
    const a = new Art(96 * R, 96 * R), T2 = Math.PI * 2, ph = f * Math.PI / 2;
    for (let sy = 0; sy < 96 * R; sy++) for (let sx = 0; sx < 96 * R; sx++) { const x = sx / R, y = sy / R;
      const s = Math.sin(T2 * (x / 96 + y / 48) + ph * 0.5) * 0.5 + Math.sin(T2 * (2 * x / 96 - y / 96) - ph * 0.5) * 0.3;
      const wx = x + Math.sin(T2 * (y / 48) + ph * 0.5) * 7 + Math.sin(T2 * (x / 32 + y / 96)) * 4, wy = y + Math.sin(T2 * (x / 48) - ph * 0.5) * 6 + Math.sin(T2 * (y / 32 - x / 96) + 1) * 4;
      const n = Math.sin(T2 * (wx / 96 + wy / 48)) + Math.sin(T2 * (wx / 48 - wy / 96) + 2) * 0.8, bd = Math.abs((n * 1.7 + 9) % 1 - 0.5);
      if (n > 0.95) a.px(sx, sy, pick(POISON_P, 0.3 + (n - 0.95) * 0.7 + (bd < 0.07 ? 0.4 : 0), sx, sy));
      else a.px(sx, sy, pick(POISON_R, 0.34 + s * 0.12 + (bd < 0.06 ? 0.3 : bd < 0.12 ? 0.14 : 0) + (n < -1.1 ? 0.16 : 0), sx, sy));
    }
    for (let i = 0; i < 9; i++) {
      const cx = hash2(i, 1, 9) * 96 * R, cy = hash2(i, 2, 9) * 96 * R, g = (f + i) % 4, rr = [1.5, 2.5, 3.5, 4.5][g], N = 96 * R; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y * 1.2); if (d > rr || (g === 3 && d < rr - 1.2)) continue; a.px((cx + x + N) % N | 0, (cy + y + N) % N | 0, g === 3 ? [150, 190, 80] : x + y < -1 ? [226, 240, 150] : d > rr - 1 ? [70, 100, 40] : [156, 196, 84]); }
    }
    return G.hd(a.canvas(), R);
  });




  const SPR = {};
  function once(key, fn) { return SPR[key] || (SPR[key] = fn()); }
  const HD = 2, fl = Math.floor;
  function HArt(w, h) { this.w = w; this.h = h; this.a = new Art(w * HD, h * HD); this.W = w * HD; this.H = h * HD; this.d = this.a.d; }
  const HP = HArt.prototype;
  const hclip = o => o && o.clip ? Object.assign({}, o, { clip: (X, Y) => o.clip((X + 0.5) / HD, (Y + 0.5) / HD) }) : o;
  HP.px = function (x, y, c, al) { const X = fl(x) * HD, Y = fl(y) * HD; for (let j = 0; j < HD; j++) for (let i = 0; i < HD; i++) this.a.px(X + i, Y + j, c, al); return this; };
  HP.dot = function (x, y, c, al) { this.a.px(fl(x * HD), fl(y * HD), c, al); return this; };
  HP.P = function (X, Y, c, al) { this.a.px(X, Y, c, al); return this; };
  HP.has = function (x, y) { return this.a.has(fl(x * HD), fl(y * HD)); };
  HP.hasP = function (X, Y) { return this.a.has(X, Y); };
  HP.ball = function (cx, cy, rx, ry, R, o) { this.a.ball(cx * HD, cy * HD, rx * HD, ry * HD, R, hclip(o)); return this; };
  HP.slab = function (x, y, w, h, R, o) { this.a.slab(Math.round(x * HD), Math.round(y * HD), Math.round(w * HD), Math.round(h * HD), R, hclip(o)); return this; };
  HP.rect = function (x, y, w, h, c) { this.a.rect(Math.round(x * HD), Math.round(y * HD), Math.round(w * HD), Math.round(h * HD), c); return this; };
  HP.line = function (x0, y0, x1, y1, c) { this.a.line(x0 * HD, y0 * HD, x1 * HD, y1 * HD, c); return this; };
  HP.outline = function (k) { this.a.outline(k); return this; };
  HP.seams = function (k) { this.a.seams(k); return this; };
  HP.canvas = function () { return G.hd(this.a.canvas(), HD); };
  HP.each = function (fn) { for (let Y = 0; Y < this.H; Y++) for (let X = 0; X < this.W; X++) fn(X, Y, (X + 0.5) / HD, (Y + 0.5) / HD); return this; };

  function cellOf(X, Y, s, seed) {
    const gx = fl(X / s), gy = fl(Y / s); let best = 9, bx = 0, by = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = gx + i, cy = gy + j, px = (cx + 0.15 + hash2(cx, cy, seed) * 0.7) * s, py = (cy + 0.15 + hash2(cx, cy, seed + 1) * 0.7) * s;
      const dx = (X + 0.5 - px) / s, dy = (Y + 0.5 - py) / s, d = dx * dx + dy * dy; if (d < best) { best = d; bx = dx; by = dy; }
    }
    return [bx, by, Math.sqrt(best)];
  }

  const LV = (() => { const v = [-0.5, -0.72, 0.48], n = Math.hypot(...v); return v.map(q => q / n); })();
  function foliage(a, clumps, L, seed, o) {
    o = o || {}; const s = o.cell || 7, A = a.a;
    for (const [cx, cy, rx, ry, lift] of clumps) {
      const X0 = fl((cx - rx - 1) * HD), X1 = Math.ceil((cx + rx + 1) * HD), Y0 = fl((cy - ry - 1) * HD), Y1 = Math.ceil((cy + ry + 1) * HD);
      for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
        const u = ((X + 0.5) / HD - cx) / rx, v = ((Y + 0.5) / HD - cy) / ry, r2 = u * u + v * v; if (r2 > 1.3) continue;
        const [dx, dy, d] = cellOf(X, Y, s, seed);
        if (r2 > 1 + (0.45 - d) * 0.6) continue;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
        let b = (u * LV[0] + v * LV[1] + nz * LV[2]) * 0.5 + 0.38 + (lift || 0);
        b += (-dx - dy) * 0.36 - (d > 0.55 ? 0.2 : 0) + (hash2(X, Y, seed + 5) - 0.5) * 0.04;
        A.px(X, Y, pick(L, b, X, Y));
      }
    }
  }

  function crackLine(a, pts, D, Lt) { for (let i = 0; i < pts.length - 1; i++) { a.line(pts[i][0] + 0.5, pts[i][1] + 0.5, pts[i + 1][0] + 0.5, pts[i + 1][1] + 0.5, Lt); a.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], D); } }
  const WHITE = rgb('#ffffff'), MOSS = ramp('#5a8a3a', 4, 0.34);
  function moss(a, r, n, x0, x1, y0, y1) {
    for (let i = 0; i < n; i++) {
      const X = fl((x0 + r() * (x1 - x0)) * HD), Y = fl((y0 + r() * (y1 - y0)) * HD); if (!a.hasP(X, Y) || !a.hasP(X + 2, Y + 1)) continue;
      a.P(X, Y, MOSS[3]).P(X + 1, Y, MOSS[2]).P(X - 1, Y + 1, MOSS[2]).P(X, Y + 1, MOSS[1]).P(X + 1, Y + 1, MOSS[1]).P(X + 2, Y + 1, MOSS[0]);
    }
  }

  function pine(seed) {
    const a = new HArt(40, 64), cx = 20, base = 62;
    a.each((X, Y, x, y) => { if (y < base - 8 || y > base + 0.5 || Math.abs(x - cx) > 2) return; a.P(X, Y, pick(PAL.trunk, 0.78 - (x - cx + 2) / 4 * 0.6 - (hash2(X, Y >> 2, seed) < 0.15 ? 0.2 : 0), X, Y)); });
    for (const [by, hw, h] of [[base - 6, 17, 14], [base - 17, 14, 13], [base - 28, 11, 12], [base - 38, 8, 11], [base - 47, 5, 9]]) {
      for (let J = 0; J < h * HD; J++) {
        const jj = J / HD, Y = by * HD + 1 - J, w = hw * (1 - jj / h) + 1;
        for (let X = Math.round((cx - w) * HD); X <= Math.round((cx + w) * HD); X++) {
          const x = (X + 0.5) / HD, e = (x - cx) / w;
          if (J < 3 && hash2(X, by, seed + 3) < [0.55, 0.3, 0.12][J]) continue;
          const snowLine = h * 0.5 + Math.sin(x * 0.9 + seed + by) * 1.6;
          if (jj >= snowLine) a.P(X, Y, pick(SNOWC, 0.82 - e * 0.35 - (jj < snowLine + 0.6 ? 0.3 : 0) + (hash2(X, Y, seed + 4) < 0.04 ? 0.3 : 0), X, Y));
          else {
            const needle = (((e < 0 ? X + Y : X - Y) & 3) === 0) && hash2(X, Y >> 1, seed + 6) < 0.8;
            a.P(X, Y, pick(PINE, 0.55 - e * 0.28 - (jj < 1 ? 0.22 : 0) + (hash2(X, Y, seed) - 0.5) * 0.12 - (needle ? 0.14 : 0), X, Y));
          }
        }
      }
    }
    a.seams(0.8);
    return a.outline().canvas();
  }

  function iceBlock() {
    const a = new HArt(24, 30);
    a.slab(1, 9, 22, 20, ICEC, { gx: 0.35, gy: 0.3, lift: -0.06 }); a.slab(1, 3, 22, 6.5, ICEC, { lift: 0.28, gy: 0.2 });
    a.rect(1, 9, 22, 0.5, ICEC[5]); a.rect(1, 3, 22, 0.5, ICEC[5]);
    a.line(3.5, 26, 13, 11.5, ICEC[5]); a.line(3, 26, 12.5, 11.5, WHITE); a.line(7.5, 26, 11, 20.5, ICEC[5]);
    crackLine(a, [[16, 12], [19, 19], [17, 24]], ICEC[1], ICEC[4]); a.line(19, 19, 21, 21, ICEC[1]);
    for (const [x, y] of [[6, 14], [9.5, 20], [14, 23], [18, 6], [11, 16]]) a.dot(x, y, ICEC[5]);
    a.dot(6, 5, WHITE).dot(6.5, 5, WHITE).dot(7, 5, WHITE).dot(6.5, 5.5, WHITE);
    return a.outline(0.35).canvas();
  }

  const ICES = [[104, 164, 212], [132, 192, 230], [156, 212, 240], [176, 224, 246], [196, 234, 250], [218, 244, 253], [240, 251, 255], [255, 255, 255]];
  function iceTile(mask, tx, ty) {
    const a = new HArt(AT, AT), E = AT * HD, Q = TEX.ice || (TEX.ice = cellTex(4, 96, 1, 111)), v = (tx * 3 + ty) % 3;
    a.each((X, Y, x, y) => {
      const sx = tx * AT * 2 + x * 2, sy = ty * AT * 2 + y * 2, n = vnoise(sx / 44, sy / 36, 112), q = (fl(sy) % Q.H) * Q.W + fl(sx) % Q.W, gl = (sx + sy) % 128;
      let c = pick(ICES, Q.id[q] < 0 && n > 0.42 ? 0.92 : 0.46 + (n - 0.5) * 0.34 + (gl < 5 && n > 0.5 ? 0.3 : gl > 9 && gl < 11 && n > 0.5 ? 0.2 : 0), X, Y);
      if (hash2(X, Y, 30 + v) < 0.004) c = [255, 255, 255];
      if ((mask & 1) && Y < 4) c = Y === 0 ? [250, 254, 255] : Y === 1 ? [236, 248, 255] : [214, 240, 252];
      if ((mask & 2) && Y >= E - 4) c = Y >= E - 1 ? ICEC[0] : Y >= E - 2 ? ICEC[1] : ICEC[2];
      if ((mask & 4) && X < 2) c = X ? [226, 246, 255] : [240, 251, 255]; if ((mask & 8) && X >= E - 2) c = X === E - 1 ? ICEC[0] : ICEC[1];
      a.P(X, Y, c, 235);
    });
    return a.canvas();
  }

  function crackRock() {
    const a = new HArt(30, 27), R = ramp('#a89a80', 6, 0.42);
    a.ball(15, 15, 13, 11, R, { noise: 0.1, seed: 9 }); a.ball(10, 9, 7, 5.5, R, { lift: 0.12, noise: 0.08, seed: 4 });
    const D = R[0], Lt = R[4];
    for (const [x0, y0, x1, y1] of [[15, 4, 12, 10], [12, 10, 17, 15], [17, 15, 13, 21], [13, 21, 15, 25], [17, 15, 23, 17], [12, 10, 6, 12]]) { a.line(x0 + 1, y0, x1 + 1, y1, Lt); a.line(x0, y0, x1, y1, D); a.line(x0 + 0.5, y0, x1 + 0.5, y1, D); }
    for (const [x, y] of [[20, 6], [8, 18], [24, 21], [19, 23]]) { a.dot(x, y, D); a.dot(x + 0.5, y + 0.5, D); a.dot(x + 0.5, y, Lt); }
    return a.outline().canvas();
  }

  function switchPost(on) {
    const a = new HArt(20, 32), R = ramp('#8a8c98', 5, 0.4), O = on ? ramp('#e8b830', 5, 0.4) : ramp('#3a7ad0', 5, 0.42);
    a.slab(5, 14, 10, 15, R, { gx: 0.5, gy: 0.15, noise: 0.06, seed: 3 }); a.slab(3, 27, 14, 4, R, { gx: 0.4 }); a.slab(4, 12, 12, 3, R, { lift: 0.15 });
    a.rect(3, 27, 14, 0.5, R[4]); a.rect(4, 12, 12, 0.5, R[4]); a.rect(5, 14.5, 10, 0.5, R[1]);
    a.rect(5, 20, 10, 0.5, R[0]); a.rect(5, 20.5, 10, 0.5, R[3]);
    for (const [dx, dy] of [[0, -1.5], [-1.5, 0], [1.5, 0], [0, 1.5], [-0.5, -1], [0.5, -1], [-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5], [-0.5, 1], [0.5, 1]]) a.dot(10 + dx, 23.5 + dy, R[1]);
    a.slab(4.5, 9, 1.5, 4, R, { lift: 0.1 }); a.slab(14, 9, 1.5, 4, R, { lift: -0.1 });
    a.ball(10, 7, 5.6, 5.6, O, { lift: 0.18 });
    a.dot(8, 4, WHITE).dot(7.5, 4.5, WHITE).dot(8.5, 4, WHITE).dot(7.5, 5, O[4]).dot(12.5, 9.5, O[4]);
    return a.outline().canvas();
  }
  function lantern() {
    const a = new HArt(20, 44);
    a.slab(5, 40, 8, 3, PAL.plaza); a.rect(5, 40, 8, 0.5, PAL.plaza[4]);
    a.slab(8, 8, 2, 33, PAL.beam, { gx: 0.8, gy: 0.1 }); a.rect(8, 8, 0.5, 33, PAL.beam[3]);
    a.slab(8, 7, 9, 2, PAL.beam, { gy: 0.6 }); a.rect(8, 7, 9, 0.5, PAL.beam[3]); a.rect(15, 9, 0.5, 1, PAL.beam[0]);
    a.slab(12, 10, 6, 2, PAL.gold); a.rect(12, 10, 6, 0.5, PAL.gold[3]);
    a.ball(15, 17, 4.6, 6, PAL.red, { lift: 0.22 });
    for (const k of [-2.6, 0, 2.6]) for (let y = 11.5; y <= 22.5; y += 0.5) { const q = 1 - ((y - 17) / 6) ** 2; if (q > 0) a.dot(15 + k * Math.sqrt(q), y, PAL.red[1]); }
    a.slab(12, 22, 6, 2, PAL.gold); a.rect(12, 22, 6, 0.5, PAL.gold[3]);
    a.rect(15, 24, 0.5, 3, PAL.gold[2]); a.rect(14.5, 26.5, 1.5, 1, PAL.gold[1]); a.rect(14.5, 27.5, 1.5, 1.5, PAL.red[2]);
    return a.outline().canvas();
  }
  function fence() {
    const a = new HArt(26, 24), r = G.rng(5);
    for (const y of [10, 16]) {
      a.slab(0, y, 26, 3, PAL.wood, { gy: 0.5, noise: 0.05, seed: y }); a.rect(0, y, 26, 0.5, PAL.wood[4]);
      for (let i = 0; i < 4; i++) { const x = r() * 22; a.line(x, y + 1.5, x + 2 + r() * 2, y + 1.5, PAL.wood[1]); }
    }
    for (const x of [2, 20]) {
      a.slab(x, 4, 4, 18, PAL.wood, { gx: 0.5, lift: -0.05 }); a.rect(x + 0.5, 3, 3, 1, PAL.wood[3]); a.rect(x + 1, 2.5, 2, 0.5, PAL.wood[3]); a.rect(x, 4, 0.5, 18, PAL.wood[4]);
      a.line(x + 1.5, 6, x + 1.5, 9, PAL.wood[1]); a.line(x + 2.5, 14, x + 2.5, 20, PAL.wood[1]);
      for (const y of [11.5, 17.5]) a.dot(x + 2, y, PAL.rock[0]).dot(x + 1.5, y - 0.5, PAL.rock[3]);
    }
    return a.outline().canvas();
  }
  function grave(v) {
    const a = new HArt(22, 26), r = G.rng(31 + v);
    a.slab(3, 20, 16, 4, PAL.rock, { lift: -0.1 }); a.rect(3, 20, 16, 0.5, PAL.rock[4]);
    a.slab(5, 5, 12, 16, PAL.rock, { clip: (x, y) => y > 8 || Math.hypot(x - 11, y - 9) < 6.3, lift: 0.08, noise: 0.08, seed: 5 + v });
    for (let y = 9; y < 18; y += 3) { a.rect(8, y, v ? 6 : 5, 0.5, PAL.rock[0]); a.rect(8, y + 0.5, v ? 6 : 5, 0.5, PAL.rock[3]); }
    if (v) crackLine(a, [[15, 6], [14, 9], [15.5, 12]], PAL.rock[0], PAL.rock[3]);
    moss(a, r, 4, 5, 17, 16, 21);
    return a.outline().canvas();
  }
  const lion = face => G.critters.spr('g' + face);
  function bamboo(seed) {

    const a = new HArt(36, 78), r = G.rng(seed), Bm = PAL.bamboo, base = 76;
    const st = [0, 1, 2].map(k => ({ x: 5 + k * 10 + (r() * 3 | 0), top: 6 + (r() * 16 | 0), lean: (r() - 0.5) * 0.06 }));
    const leaf = (x0, y0, dir, len, slope, R, lv) => {
      for (let T = 0; T <= len * HD; T++) {
        const t = T / HD, X = fl((x0 + dir * t) * HD), Y = fl((y0 + t * slope) * HD), w = t < 0.6 || t > len - 1.2 ? 1 : t < len * 0.5 ? 4 : t < len - 2.5 ? 3 : 2;
        for (let jj = 0; jj < w; jj++) a.P(X, Y + jj, R[Math.max(0, Math.min(R.length - 1, lv - (jj ? 1 : 0) - (jj > 1 ? 1 : 0) + (t < 1.5 ? 1 : 0)))]);
      }
    };
    const sprays = (front) => st.forEach((s, k) => {
      for (let i = 0; i < 5; i++) {
        const y = s.top + 2 + i * 6 + (r() * 3 | 0), x = s.x + 1 + Math.round((base - y) * s.lean), dir = (i + k) % 2 ? 1 : -1;
        if (front !== (i % 2 === 0)) continue;
        const L = front ? PAL.leafB : PAL.leaf, lv = front ? 4 : 2;
        leaf(x + dir * 1.5, y, dir, 7 + (r() * 4 | 0), 0.45, L, lv); leaf(x + dir * 1.5, y + 1, dir, 5 + (r() * 3 | 0), 0.9, L, lv - 1);
        if (i === 0) leaf(x + 1, y - 1, -dir, 6, 0.6, L, lv);
      }
    });
    sprays(false);
    const COL = [Bm[3], Bm[4], Bm[4], Bm[3], Bm[3], Bm[2], Bm[2], Bm[1]];
    for (const s of st) for (let Y = s.top * HD; Y <= base * HD + 1; Y++) {
      const y = Y / HD, X0 = fl((s.x + (base - y) * s.lean) * HD), node = (y - s.top) % 13;
      for (let i = 0; i < 8; i++) a.P(X0 + i, Y, node < 0.5 ? (i < 2 ? Bm[1] : Bm[0]) : node < 1 ? Bm[4] : node < 1.5 && i > 4 ? Bm[2] : COL[i]);
      if (node < 1) { a.P(X0 - 1, Y, node < 0.5 ? Bm[0] : Bm[3]); a.P(X0 + 8, Y, Bm[0]); }
      if (node > 4 && node < 8 && hash2(X0, fl(y / 13), seed) < 0.5) a.P(X0 + 1, Y, WHITE);
    }
    for (const s of st) { const X0 = fl((s.x + (base - s.top) * s.lean) * HD), Y = s.top * HD; a.P(X0 + 2, Y - 1, Bm[3]).P(X0 + 3, Y - 1, Bm[3]).P(X0 + 4, Y - 1, Bm[2]).P(X0 + 5, Y - 1, Bm[2]); }
    sprays(true);
    a.seams(0.8);
    return a.outline().canvas();
  }
  function lily(k) {
    const Q = new G.paint.Px(34, 26), L = G.paint.R.GREEN, r = [12, 9, 14][k], cx = 16, cy = 16; for (let y = -r * 0.6; y < r * 0.6; y++) for (let x = -r; x < r; x++) { const q = (x / r) ** 2 + (y / (r * 0.6)) ** 2; if (q < 1 && !(x > 0 && Math.abs(y) < x * 0.4)) Q.set(cx + x, cy + y, G.paint.pick(L, 0.66 - x / r * 0.18 - y / r * 0.2 - (q > 0.8 ? 0.22 : 0) - (Math.abs(x) < 1 || Math.abs(y - x * 0.5) < 0.6 ? 0.1 : 0))); }
    if (k === 0) for (const [x, y, c] of [[-3, -3, 0], [3, -3, 0], [-2, -5, 0], [2, -5, 0], [0, -6, 1], [0, -3, 1], [-1, -1, 0], [1, -1, 0]]) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) Q.set(cx + x + a, cy + y + b, rgb(c ? '#fff0e0' : '#ff8aa8')); return Q.edge().cv();
  }
  function counter() {

    const a = new HArt(26, 26), Gd = PAL.gold;
    a.slab(0, 9, 26, 15, PAL.red, { lift: -0.22, gx: 0.05 });
    a.slab(3.5, 12.5, 19, 9, PAL.red, { lift: -0.12, gx: 0.15 });
    a.rect(3, 12, 20, 0.5, Gd[1]); a.rect(3, 21.5, 20, 0.5, Gd[2]); a.rect(3, 12, 0.5, 10, Gd[2]); a.rect(22.5, 12, 0.5, 10, Gd[1]);
    for (const [x, y] of [[3, 12], [22.5, 12], [3, 21.5], [22.5, 21.5]]) a.dot(x, y, Gd[3]);
    a.rect(0, 23.5, 26, 0.5, PAL.red[0]);
    a.slab(0, 3, 26, 6, PAL.wood, { lift: 0.22, gx: 0.05, gy: 0.3 }); a.rect(0, 3, 26, 0.5, PAL.wood[4]); a.rect(0, 9, 26, 0.5, Gd[1]); a.rect(0, 8.5, 26, 0.5, PAL.wood[1]);
    for (const [x, y, l] of [[3, 5, 6], [12, 6.5, 8], [19, 5, 4]]) a.line(x, y, x + l, y, PAL.wood[2]);
    return a.outline().canvas();
  }
  function sign() {
    const a = new HArt(26, 30);
    a.slab(11, 16, 3, 13, PAL.beam, { gx: 0.7 }); a.rect(11, 16, 0.5, 13, PAL.beam[3]);
    a.slab(2, 4, 22, 14, PAL.wood, { lift: 0.12, noise: 0.05, seed: 6 }); a.rect(2, 4, 22, 0.5, PAL.wood[4]); a.rect(2, 17.5, 22, 0.5, PAL.wood[0]); a.rect(2, 10.75, 22, 0.5, PAL.wood[1]);
    const r = G.rng(8);
    for (const [y, w2] of [[7.5, 14], [13.5, 13]]) { let x = 6; while (x < 6 + w2) { const l = 1 + r() * 2.5; a.rect(x, y, Math.min(l, 6 + w2 - x), 1, PAL.beam[0]); x += l + 0.5 + r(); } }
    for (const [x, y] of [[3, 5], [22.5, 5], [3, 16.5], [22.5, 16.5]]) a.dot(x, y, PAL.rock[1]);
    return a.outline().canvas();
  }
  function stump() {
    const a = new HArt(20, 16);
    a.slab(4, 6, 12, 8, PAL.trunk, { gx: 0.5 }); a.ball(4.5, 13, 1.8, 1.2, PAL.trunk); a.ball(15.5, 13.2, 1.6, 1, PAL.trunk, { lift: -0.1 });
    for (const x of [6, 8.5, 11, 13.5]) a.line(x, 9, x, 13.5, PAL.trunk[0]);
    a.ball(10, 6, 6, 3, PAL.wood, { lift: 0.25 });
    a.each((X, Y, x, y) => { const q = Math.hypot((x - 10) / 6, (y - 6) / 3); if (q < 0.85 && (q * 4.5) % 1 < 0.2) a.P(X, Y, PAL.wood[1]); });
    a.dot(10, 6, PAL.wood[0]);
    return a.outline().canvas();
  }
  function bridgeTile(cap) {
    const a = new HArt(AT, AT);
    a.each((X, Y, x, y) => {
      const plank = y % 6, pid = fl(y / 6); let v = 0.58 + (hash2(pid, 0, 5) - 0.5) * 0.18 + (vnoise(x / 7, pid * 3, 4) - 0.5) * 0.12;
      if (plank >= 5.5) v = 0.04; else if (plank >= 5) v -= 0.3; else if (plank < 0.5) v += 0.18;
      if (Math.abs(plank - 2.7 - Math.sin(x * 0.32 + pid * 2.1) * 0.9) < 0.25) v -= 0.12;
      let c = pick(PAL.wood, v, X, Y);
      if (plank >= 2.5 && plank < 3 && (Math.abs(x - 4.25) < 0.25 || Math.abs(x - 19.75) < 0.25)) c = PAL.rock[0];
      a.P(X, Y, c);
    });
    if (cap & 1) { a.slab(0, 0, 3, AT, PAL.beam, { gx: 0.6, gy: 0 }); a.rect(0, 0, 0.5, AT, PAL.beam[3]); }
    if (cap & 2) { a.slab(AT - 3, 0, 3, AT, PAL.beam, { gx: 0.6, gy: 0 }); a.rect(AT - 3, 0, 0.5, AT, PAL.beam[3]); a.rect(AT - 0.5, 0, 0.5, AT, PAL.beam[0]); }
    return a.canvas();
  }

  function liftTile(on) {
    const a = new HArt(AT, AT), B = ramp('#a07a44', 5, 0.3), L = on ? '#8fe0ff' : '#4a3a2a';
    a.rect(0, 0, AT, AT, PAL.stone[0]); a.slab(1, 1, AT - 2, AT - 2, B, { lift: 0.12, noise: 0.05, seed: 7 });
    a.rect(1, AT - 2, AT - 2, 1, B[0]); a.rect(AT - 2, 1, 1, AT - 2, B[0]); a.rect(1, 1, AT - 2, 0.5, B[4]);
    for (const [x, y] of [[3, 3], [AT - 4.5, 3], [3, AT - 4.5], [AT - 4.5, AT - 4.5]]) { a.rect(x, y, 1.5, 1.5, B[4]); a.rect(x + 0.5, y + 1, 1, 0.5, B[0]); }
    const c = AT / 2; for (const [x0, y0, w, h] of [[6, 6, AT - 12, 1], [6, AT - 7, AT - 12, 1], [6, 6, 1, AT - 12], [AT - 7, 6, 1, AT - 12]]) a.rect(x0, y0, w, h, L);
    for (const [x, y] of [[c + 1, 8], [c - 1, 10.5], [c + 1, 12.5], [c - 1, 14.5]]) a.rect(x - 1, y, 2, 2, L);
    return a.canvas();
  }
  function rug() {
    const a = new HArt(AT, AT), Gd = PAL.gold;
    for (let x = 2.5; x < 22; x += 1) { a.rect(x, 2, 0.5, 1, PAL.paper[1]); a.rect(x, 21, 0.5, 1, PAL.paper[1]); }
    a.slab(2, 3, 20, 18, PAL.red, { lift: 0.05, noise: 0.04, seed: 3 });
    a.rect(4, 5, 16, 0.5, Gd[2]); a.rect(4, 18.5, 16, 0.5, Gd[2]); a.rect(4, 5, 0.5, 14, Gd[2]); a.rect(19.5, 5, 0.5, 14, Gd[2]);
    a.rect(5, 6, 14, 0.5, Gd[1]); a.rect(5, 17.5, 14, 0.5, Gd[1]); a.rect(5, 6, 0.5, 12, Gd[1]); a.rect(18.5, 6, 0.5, 12, Gd[1]);
    for (let k = 0; k <= 4; k += 0.5) { a.dot(11.5 - k, 8 + k, Gd[3]); a.dot(12 + k, 8 + k, Gd[3]); a.dot(11.5 - k, 15.5 - k, Gd[3]); a.dot(12 + k, 15.5 - k, Gd[3]); }
    a.rect(11.5, 11.5, 1, 1, Gd[2]); a.dot(11.5, 11.5, Gd[3]);
    return a.canvas();
  }



  const crescents = (C1, C2, R) => Array.from({ length: 16 }, (_, i) => {
    const a = new Art(64, 64), head = i / 16 * Math.PI * 2, span = 1.7, c = 32;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c, r = Math.hypot(dx, dy);
      let d = Math.atan2(dy, dx) - head; d = ((d % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      if (d < -0.12 || d > span) continue;
      const u = Math.max(0, d) / span, th = d < 0 ? 5.5 * (1 - (-d / 0.12) ** 2) : 6.5 * Math.pow(1 - u, 0.8);
      if (r > R || r < R - th) continue;
      const k = (R - r) / Math.max(1, th), al = Math.round(255 * (1 - u * 0.75));
      a.px(x, y, rgb(k < 0.22 ? '#ffffff' : k < 0.6 ? C1 : C2), al);
    }
    return a.canvas();
  });
  const CRESCENT = [crescents('#ffe066', '#ff9a20', 29), crescents('#8af4ff', '#3aa8e8', 26)];

  const dyed = {}, dyeArt = (kind, k, fn) => dyed[kind + k] || (dyed[kind + k] = fn(G.DYE[k]));

  const lightShot = (C1, C2) => [0, 1].map(f => {
    const a = new Art(22, 22), c = 10.5;
    for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) {
      let dx = x + 0.5 - c - 0.5, dy = y + 0.5 - c - 0.5; if (f) { const r = (dx + dy) / Math.SQRT2, s = (dx - dy) / Math.SQRT2; dx = r; dy = s; }
      const ax = Math.abs(dx), ay = Math.abs(dy), L = f ? 7 : 10.5;
      const core = 1 - (ax + ay) / 4.6, arm = Math.max(1 - ay / 1.4 - ax / L, 1 - ax / 1.4 - ay / L), k = Math.max(core * 1.5, arm);
      if (k <= 0.06) continue;
      a.px(x, y, rgb(k > 0.8 ? '#ffffff' : k > 0.45 ? C1 : C2), Math.round(255 * Math.min(1, k * 1.9)));
    }
    return a.canvas();
  });
  const LIGHT_SHOT = lightShot('#9af6ff', '#3aa8e8');

  const crescentShot = (C1, C2) => [0, 1, 2, 3].map(dir => {
    const a = new Art(26, 26);
    for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) {
      const u = i - 12.5, v = j - 12.5; let p, q;
      if (dir === 3) { p = u; q = v; } else if (dir === 2) { p = -u; q = v; } else if (dir === 0) { p = v; q = u; } else { p = -v; q = u; }
      const d1 = Math.hypot(p + 2, q), d2 = Math.hypot(p + 7.5, q * 0.92);
      if (d1 > 11 || d2 <= 11) continue;
      a.px(i, j, rgb(d1 > 9.6 ? '#ffffff' : d2 > 12.6 ? C1 : C2));
    }
    return a.outline(0.55).canvas();
  });
  const CRESCENT_SHOT = crescentShot('#fff6cf', '#ffd23a');


  const glowArt = (C1, C2) => [0, 1].map(full => [0, 1].map(f => {
    const a = new Art(15, 15), c = 7, W = rgb('#ffffff'), C = rgb(C1), B = rgb(C2);
    if (f === 0) { const L = full ? 6 : 4; for (let k = -L; k <= L; k++) { const col = Math.abs(k) < 2 ? W : Math.abs(k) < L - 1 ? C : B; a.px(c + k, c, col); a.px(c, c + k, col); } }
    else { const r0 = full ? 4.5 : 3; for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { const r = Math.hypot(x - c, y - c); if (Math.abs(r - r0) < 0.7) a.px(x, y, C); } }
    a.px(c, c, W); a.px(c - 1, c, W); a.px(c + 1, c, W); a.px(c, c - 1, W); a.px(c, c + 1, W);
    if (full) for (const [sx, sy] of [[2, 2], [12, 3], [3, 12], [12, 11]]) if ((sx + f) & 1) a.px(sx, sy, W);
    return a.canvas();
  }));
  const GLOW = [glowArt('#ffe066', '#ff9a20'), glowArt('#8af4ff', '#3aa8e8')];
  const SLASH = [0, 1, 2, 3].map(dir => {
    const a = new Art(40, 40);
    for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) {
      const u = i - 19.5, v = j - 19.5; let p, q;
      if (dir === 3) { p = u; q = v; } else if (dir === 2) { p = -u; q = v; } else if (dir === 0) { p = v; q = u; } else { p = -v; q = u; }
      const d1 = Math.hypot(p + 6, q), d2 = Math.hypot(p + 14, q);
      if (d1 <= 18 && d2 > 19 && p > -3) a.px(i, j, rgb(d1 > 16 ? '#fffbe0' : d1 > 12.5 ? '#ffe066' : '#ffb020'));
    }
    return a.canvas();
  });


  const CHAR = ramp('#3e2c2a', 5, 0.3);
  function deadTree(seed) {
    const a = new HArt(36, 48), r = G.rng(seed);
    a.each((X, Y, x, y) => {
      if (y < 16 || y >= 47) return;
      const w = 3 + (y > 40 ? (y - 40) * 0.6 : 0) + Math.sin(y * 0.7 + seed) * 0.2; if (x < 18 - w || x > 18 + w) return;
      let c = pick(CHAR, 0.72 - (x - 18 + w) / (w * 2) * 0.5 + (hash2(X, Y >> 1, seed) - 0.5) * 0.12 - (hash2(X, Y >> 2, seed + 3) < 0.12 ? 0.25 : 0), X, Y);
      if (hash2(X >> 1, Y >> 2, seed + 9) < 0.025 && Math.abs(x - 18) < w - 1) c = rgb(hash2(X, Y, 4) < 0.5 ? '#ff6a1a' : '#c83a14');
      a.P(X, Y, c);
    });
    const branch = (x, y, ang, len, th) => {
      for (let T = 0; T <= len * HD; T++) {
        const t = T / HD, bx = x + Math.cos(ang) * t, by = y - Math.sin(ang) * t, tt = Math.max(0.5, th * (1 - t / len * 0.5));
        for (let k = 0; k < tt; k += 0.5) a.dot(bx + k * Math.sin(ang), by + k * Math.cos(ang) * 0.5, CHAR[k < 0.5 ? 2 : k + 0.5 >= tt ? 0 : 1]);
      }
      return [x + Math.cos(ang) * len, y - Math.sin(ang) * len];
    };
    for (const [ang, len, y0] of [[1.2, 14, 18], [2.1, 12, 22], [0.6, 10, 26], [2.6, 8, 30]]) {
      const [ex, ey] = branch(18, y0, ang + (r() - 0.5) * 0.3, len, 2), sub = branch(ex, ey, ang + (r() < 0.5 ? 0.5 : -0.5), 5, 1);
      if (r() < 0.6) a.dot(sub[0], sub[1], rgb('#ff8a2a')).dot(sub[0] + 0.5, sub[1], rgb('#ffd060')).dot(sub[0], sub[1] + 0.5, rgb('#c84a1a'));
    }
    return a.outline(0.3).canvas();
  }

  function barricade() {
    const a = new HArt(24, 30);
    for (const [x, top] of [[1, 6], [6, 3], [11, 5], [16, 2], [20, 6]]) {
      for (let Y = top * HD; Y < 29 * HD; Y++) for (let I = 0; I < 4 * HD; I++) {
        const y = Y / HD, i = (I + 0.5) / HD, cut = top + 3 - y;
        if (cut > 0 && (i < cut * 0.7 || i > 4 - cut * 0.7)) continue;
        let v = 0.75 - i * 0.16 + (hash2(x, fl(y), 9) - 0.5) * 0.1 + (cut > 0 ? 0.12 : 0);
        if (hash2(I + x * 7, Y >> 2, 11) < 0.1) v -= 0.15;
        a.P(x * HD + I, Y, pick(PAL.wood, v, x * HD + I, Y));
      }
    }
    for (const y of [12, 22]) for (let X = 0; X < a.W; X++) {
      for (let k = 0; k < 2; k++) a.P(X, y * HD + k, PAL.paper[((X + k) >> 1) & 1 ? 1 : 2]);
      a.P(X, y * HD + 2, PAL.beam[1]);
    }
    return a.outline(0.3).canvas();
  }


  const maps = {}, mapLRU = [];



  const STAMP = {
    shell: { m: ['..aba..', '.abcba.', 'abcbcba', '.bcbcb.', '..ddd..'], c: { a: [244, 206, 196], b: [222, 162, 150], c: [255, 236, 226], d: [160, 112, 104] } },
    star: { m: ['...a...', '..aba..', 'aabcbaa', '.abbba.', '.ab.ba.', '.a...a.'], c: { a: [214, 96, 52], b: [246, 146, 70], c: [255, 214, 140] } },
    coral: { m: ['a..a..a', 'b.ab.ab', 'bb.b.bb', '.bbbbb.', '..bbb..', '...b...', '..cbc..'], c: { a: [255, 196, 186], b: [226, 92, 112], c: [140, 56, 78] } },
    coral2: { m: ['.a...a.', '.b.a.b.', 'ab.b.ba', '.bbbbb.', '..bbb..', '..cbc..'], c: { a: [255, 232, 150], b: [236, 150, 60], c: [140, 82, 40] } },
    pebble: { m: ['.ab..', 'abbc.', '.cc.a', '....c'], c: { a: [196, 214, 216], b: [132, 156, 164], c: [82, 102, 112] } }
  };
  function* palaceArt(g, grid, mw, mh, HL) {
    const A = g.art.d, D = g.D, W = g.w, T = AT * D, iv = 1 / D;
    const ch = (tx, ty) => tx >= 0 && ty >= 0 && tx < mw && ty < mh ? grid[ty][tx] : 'w';
    const sandN = smoothN(g.aw, g.ah, 2, 20, 31), mossN = smoothN(g.aw, g.ah, 2, 8, 32);
    const mix = (i, c, k) => { A[i] += (c[0] - A[i]) * k; A[i + 1] += (c[1] - A[i + 1]) * k; A[i + 2] += (c[2] - A[i + 2]) * k; };
    if (!HL) for (let py = 0; py < g.h; py++, yield) for (let px = 0; px < W; px++) {
      const i = (py * W + px) * 4; if (!A[i + 3]) continue;
      const X = px * iv, Y = py * iv, wall = ch(px / T | 0, py / T | 0) === 'w', l = A[i] * 0.3 + A[i + 1] * 0.55 + A[i + 2] * 0.15;
      if (wall) {
        A[i] = l * 0.34 + 4; A[i + 1] = l * 0.68 + 16; A[i + 2] = l * 0.84 + 34;
        const m = mossN(X, Y); if (m > 0.66) mix(i, [46 + l * 0.15, 118 + l * 0.2, 92 + l * 0.1], Math.min(0.5, (m - 0.66) * 4));
      } else {
        A[i] = l * 0.4 + 10; A[i + 1] = l * 0.8 + 26; A[i + 2] = l * 0.82 + 40;
        const sd = sandN(X, Y); if (sd > 0.64) mix(i, [118 + l * 0.34, 130 + l * 0.32, 108 + l * 0.26], Math.min(0.5, (sd - 0.64) * 2.6));
      }
    }
    const put = (ax, ay, c) => {
      if (ax < 0 || ay < 0 || ax >= g.aw || ay >= g.ah) return;
      for (let j = 0; j < D; j++) for (let k = 0; k < D; k++) { const i = ((ay * D + j) * W + ax * D + k) * 4; A[i] = c[0]; A[i + 1] = c[1]; A[i + 2] = c[2]; A[i + 3] = 255; }
    };
    const stamp = (name, ax, ay, z = 1) => { const S = STAMP[name]; S.m.forEach((row, j) => { for (let k = 0; k < row.length; k++) if (S.c[row[k]]) for (let b = 0; b < z * z; b++) put(ax + k * z + (b % z), ay + j * z + (b / z | 0), S.c[row[k]]); }); };
    const weed = (ax, ay, h, sd) => {
      for (let j = 0; j < h; j++) { const x = ax + Math.round(Math.sin(j * 0.32 + sd * 6) * 2.4 * (j / h)), tip = j > h - 3;
        put(x, ay - j, [30, 92 + j * 2, 64]); if (!tip) put(x + 1, ay - j, [64, 150 + j, 88]); if (!tip && j > 2) put(x + 2, ay - j, [104, 190, 112]); if (j % 4 === 3 && !tip) put(x - 1, ay - j, [46, 124, 76]); }
    };
    for (let ty = 1; ty < mh; ty++, yield) for (let tx = 0; tx < mw; tx++) {
      if (ch(tx, ty) !== 'k') continue; const ox = tx * AT, oy = ty * AT, r = hash2(tx, ty, 61);
      if (ch(tx, ty - 1) === 'w' && ch(tx, ty - 2) === 'w' && ch(tx - 1, ty) === 'k' && ch(tx + 1, ty) === 'k') {
        if (r < 0.34) { weed(ox + 3 + (hash2(tx, ty, 62) * 6 | 0), oy + 18, 16 + (hash2(tx, ty, 63) * 6 | 0), r); weed(ox + 12 + (hash2(tx, ty, 64) * 6 | 0), oy + 15, 11 + (hash2(tx, ty, 65) * 5 | 0), r + 0.3); }
        else if (r < 0.52) stamp(r < 0.43 ? 'coral' : 'coral2', ox + 3 + (hash2(tx, ty, 66) * 6 | 0), oy + 2, 2);
      } else if (r < 0.035) stamp('shell', ox + 4 + (hash2(tx, ty, 67) * 12 | 0), oy + 6 + (hash2(tx, ty, 68) * 10 | 0));
      else if (r < 0.055) stamp('star', ox + 4 + (hash2(tx, ty, 69) * 12 | 0), oy + 6 + (hash2(tx, ty, 70) * 10 | 0));
      else if (r < 0.1) stamp('pebble', ox + 4 + (hash2(tx, ty, 71) * 14 | 0), oy + 6 + (hash2(tx, ty, 72) * 12 | 0));
    }
  }

  const CAUSTIC = (() => {
    const N = 96 * R, a = new Art(N, N), T2 = Math.PI * 2;
    for (let sy = 0; sy < N; sy++) for (let sx = 0; sx < N; sx++) {
      const x = sx / R / 96, y = sy / R / 96;
      const u = Math.sin(T2 * (2 * x + 0.35 * Math.sin(T2 * 2 * y) + 0.12 * Math.sin(T2 * 3 * y + 1))), v = Math.sin(T2 * (2 * y + 0.35 * Math.sin(T2 * 2 * x + 2) + 0.12 * Math.sin(T2 * 3 * x)));
      const k = Math.max(0, 1 - Math.abs(u) * 4.5, 1 - Math.abs(v) * 4.5); if (k > 0) a.px(sx, sy, [190, 250, 255], Math.round(k * k * 255));
    }
    return G.hd(a.canvas(), R);
  })();
  function caustics(t, camX, camY) {
    ctx.globalCompositeOperation = 'lighter';
    [[0.09, 9, 5], [0.08, -7, 8]].forEach(([al, vx, vy], n) => {
      ctx.globalAlpha = al; const ox = (((-camX + t * vx + n * 40) % 96) + 96) % 96 - 96, oy = (((-camY + t * vy + n * 23) % 96) + 96) % 96 - 96;
      for (let y = oy; y < VH; y += 96) for (let x = ox; x < VW; x += 96) ctx.drawImage(CAUSTIC, x, y);
    });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  function coolRock(tx, ty, X, Y) {
    const left = G.coolLeft(tx, ty) || 0, r = hash2(tx, ty, 95), hot = left < 2.5 ? 1 - left / 2.5 : 0;
    ctx.fillStyle = '#2e2a2c'; ctx.fillRect(X, Y, AT, AT); ctx.fillStyle = '#423b3c'; ctx.fillRect(X + 2, Y + 2, AT - 6, AT - 7); ctx.fillStyle = '#56504e'; ctx.fillRect(X + 3, Y + 3, AT - 10, 2);
    ctx.fillStyle = '#1e1a1c'; ctx.fillRect(X, Y + AT - 3, AT, 3);
    const g = hot > 0 ? (Math.floor(NOW * (6 + hot * 10)) % 2 ? 0.5 + hot * 0.5 : 0.3 + hot * 0.4) : 0.22;
    ctx.fillStyle = `rgba(255,${120 + hot * 80 | 0},40,${g})`;
    const a = 4 + (r * 8 | 0), b = 6 + (hash2(tx, ty, 96) * 8 | 0), c = 4 + (hash2(tx, ty, 97) * 10 | 0);
    ctx.fillRect(X + a, Y + b, 7, 1); ctx.fillRect(X + a + 6, Y + b, 1, 5); ctx.fillRect(X + c, Y + 15 + (r * 4 | 0), 6, 1); if (r > 0.5) ctx.fillRect(X + 4, Y + 5, 1, 4);
  }

  function signOf(d, x0, x1, y1) { const q = d.exits.find(e => e.y === y1 && e.x >= x0 && e.x <= x1), t = q && G.maps[q.to]; return t && t.indoor && !t.dungeon ? t.name : ''; }




  let job = null;

  const bakeSet = (d, i) => (typeof i === 'string' ? d.switches[+i.slice(1)] : d.mechs[i]).set;
  function mapKey(name) {
    const d = G.maps[name], F = (G.st && G.st.flags) || {}, bk = []; (d.mechs || []).forEach((mc, i) => { if (mc.bake && F['mk_' + name + i]) bk.push(i); });
    (d.switches || []).forEach((s, i) => { if (s.bake && F['sw_' + name + '_' + s.x + '_' + s.y] && (s.need || []).every(([x, y]) => F['sw_' + name + '_' + x + '_' + y])) bk.push('s' + i); }); return [bk.length ? name + '#' + bk.join(',') : name, bk];
  }
  function prep(name, ms) {
    const [key, bk] = mapKey(name); if (maps[key]) return true;
    if (!job || job.key !== key) job = { key, it: bakeMap(name, key, bk), pal: Object.assign({}, PAL), snowy: false, nz: null };
    const keep = Object.assign({}, PAL), end = performance.now() + ms, J = job; let r; Object.assign(PAL, J.pal); SNOWY = J.snowy; NZ = J.nz;
    try { do r = J.it.next(); while (!r.done && performance.now() < end); } finally { J.pal = Object.assign({}, PAL); J.snowy = SNOWY; J.nz = NZ; Object.assign(PAL, keep); SNOWY = false; }
    if (r.done) job = null; return r.done;
  }
  function mapOf(name) {
    const [key] = mapKey(name); if (!maps[key]) prep(name, 1e9);
    if (mapLRU[mapLRU.length - 1] !== key) { mapLRU.splice(mapLRU.indexOf(key), 1); mapLRU.push(key); } return maps[key];
  }


  let LIVE = null; const DRAIN = 1.4, WETC = '~rt4p&l=6';
  function liveMap(st) {
    const name = st.map, [key, bk] = mapKey(name), Q = LIVE;
    if (!Q || Q.grid !== st.grid || Q.name !== name || (Q.key !== key && (G.noAhead || !maps[Q.key]))) LIVE = { name, grid: st.grid, key, bk };
    else if (Q.key !== key) {
      const dr = {}, was = {}, d = G.maps[name]; let any = false; for (const i of Q.bk) for (const [x, y, c] of bakeSet(d, i)) was[x + ',' + y] = c;
      for (const i of bk) if (!Q.bk.includes(i)) for (const [x, y, c] of bakeSet(d, i)) { const k = x + ',' + y, o = was[k] || d.base[y][x]; if (WETC.includes(o) && !WETC.includes(c)) { dr[k] = o; any = true; } }
      if (!maps[key]) { Q.wait = key; Q.dr = dr; return maps[Q.key]; }
      LIVE = { name, grid: st.grid, key, bk, old: any ? maps[Q.key] : null, dr, t0: st.t };
    }
    if (LIVE.old && st.t - LIVE.t0 > DRAIN) LIVE.old = LIVE.dr = null;
    return mapOf(name);
  }
  const pending = () => !!(LIVE && LIVE.wait && G.st && LIVE.grid === G.st.grid && !maps[mapKey(LIVE.name)[0]]);
  let OFF = null;
  function drainFade(st, M, camX, camY, x0, y0, x1, y1, wf) {
    const Q = LIVE; if (!Q || !Q.old || Q.old === M) return; const a = 1 - (st.t - Q.t0) / DRAIN, W = bctx.canvas.width, H = bctx.canvas.height; if (a <= 0) return;
    if (!OFF || OFF.width !== W || OFF.height !== H) OFF = G.mk(W, H); const o = OFF.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.setTransform(R, 0, 0, R, 0, 0); o.imageSmoothingEnabled = false; let n = 0;
    const was = (x, y) => Q.dr[x + ',' + y]; for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if ('p&'.includes(was(tx, ty) || '-')) { foulTile(o, was(tx, ty), tx, ty, camX, camY, wf); n++; } else if (was(tx, ty)) n++;
    if (!n) return; G.water.surface(o, was, { x0, y0, x1, y1, camX, camY, t: st.t }, c => !!c && '~rt4'.includes(c), null, Q.old.shore); o.drawImage(Q.old.ground, -camX, -camY);
    bctx.save(); bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalAlpha = Math.min(1, a); bctx.drawImage(OFF, 0, 0); bctx.restore();
  }

  function foulTile(g, c, tx, ty, camX, camY, wf) { const X = tx * AT - camX, Y = ty * AT - camY; g.drawImage(POISON[wf], (tx * AT) % 96, (ty * AT) % 96, AT, AT, X, Y, AT, AT); if (c === '&') { g.fillStyle = 'rgba(20,8,28,0.5)'; g.fillRect(X, Y, AT, AT); } }

  function* canvasG(a) { const c = G.mk(a.w, a.h), g = c.getContext('2d'), I = new ImageData(a.d, a.w, a.h), n = Math.max(16, 1e6 / a.w | 0); for (let y = 0; y < a.h; y += n) { g.putImageData(I, 0, 0, 0, y, a.w, Math.min(n, a.h - y)); yield; } return c; }
  function* bakeMap(name, key, bk) {
    const d = G.maps[name], mw = d.w, mh = d.h; let grid = d.base;
    if (bk.length) { grid = grid.map(r => r.slice()); for (const i of bk) for (const [x, y, c] of bakeSet(d, i)) grid[y][x] = c; }

    const snow = d.theme === 'snow', keep = { grass: PAL.grass, grassTop: PAL.grassTop, sand: PAL.sand, cliff: PAL.cliff, bank: PAL.bank };
    const dune = d.theme === 'desert';
    const sky = d.theme === 'sky', heaven = d.theme === 'heaven'; Object.assign(keep, { stone: PAL.stone, stoneF: PAL.stoneF, wallS: PAL.wallS, brickS: PAL.brickS });
    if (snow) Object.assign(PAL, SNOWPAL); if (dune) Object.assign(PAL, DUNEPAL); if (sky) Object.assign(PAL, SKYPAL); if (heaven) Object.assign(PAL, HEAVENPAL); SNOWY = snow || dune || sky;
    const TH = G.terra[d.theme], HL = G.halls[d.theme]; if (TH) Object.assign(PAL, TH.pal); if (HL) Object.assign(PAL, HL.pal);
    const g = yield* buildGround(grid, mw, mh, d.indoor, { paved: name === 'hub', rim: d.fishSpot === 'pond' || d.fishSpot === 'canal', cave: d.theme === 'lava' || d.theme === 'bog', th: TH, hall: HL }); const late = HL && HL.rough; if (!late) yield* bakeRaised(g.art, grid, mw, mh, TH, HL);  if (HL) yield* G.strewOn(g.art, grid, mw, mh, g.mat, HL);
    if (TH) { yield; yield* G.strewOn(g.art, grid, mw, mh, g.mat, TH); const HT = d.heights; yield; yield* G.cliffs(g.art, HT ? G.heights.mask(grid, HT) : grid, mw, mh, HT ? Object.assign(Object.create(TH), { high: 62 }) : TH); if (HT) yield* G.heights.paint(g.art, grid, mw, mh, TH, HT); }
    Object.assign(PAL, keep); SNOWY = false;
    if (d.sky) {
      const D = g.art.d, w = g.w;
      for (let py = 0; py < g.h; py++, yield) for (let px = 0; px < w; px++) {
        const q = py * w + px; if (g.mat[q] === 9 || !D[q * 4 + 3]) continue;
        let k = 0; for (let j = 1; j <= 5 * g.D; j++) { if (py + j < g.h && g.mat[q + j * w] === 9) { k = Math.ceil(j / g.D); break; } }
        if (k) { const f = [0, 0.5, 0.6, 0.7, 0.8, 0.9][k]; D[q * 4] *= f; D[q * 4 + 1] *= f * 0.98; D[q * 4 + 2] = Math.min(255, D[q * 4 + 2] * f + 18); }
        else if (py > 0 && g.mat[q - w] === 9) { D[q * 4] = Math.min(255, D[q * 4] + 30); D[q * 4 + 1] = Math.min(255, D[q * 4 + 1] + 30); D[q * 4 + 2] = Math.min(255, D[q * 4 + 2] + 34); }
      }
    }
    if (dune && !TH) {
      const D = g.art.d, w = g.w, iv = 1 / g.D, dn = smoothN(g.aw, g.ah, 2, 26, 7);
      for (let py = 0; py < g.h; py++, yield) for (let px = 0; px < w; px++) {
        if (g.mat[py * w + px] !== 1) continue;
        const X = px * iv, Y = py * iv, s = ((Y + dn(X, Y) * 14 + Math.sin(X / 11) * 2.2) % 8 + 8) % 8, i = (py * w + px) * 4;
        if (s < iv) { D[i] *= 0.9; D[i + 1] *= 0.87; D[i + 2] *= 0.84; } else if (s < 2 * iv) { D[i] = Math.min(255, D[i] * 1.05); D[i + 1] = Math.min(255, D[i + 1] * 1.05); D[i + 2] = Math.min(255, D[i + 2] * 1.03); }
      }
    }
    if (!HL && d.theme === 'ruin') {
      const D = g.art.d; for (let i = 0; i < D.length; i += 4) { if (!(i & 0x3ffff)) yield; if (!D[i + 3]) continue; const l = D[i] * 0.3 + D[i + 1] * 0.55 + D[i + 2] * 0.15; D[i] = Math.min(255, l * 0.86 + D[i] * 0.2 + 30); D[i + 1] = l * 0.7 + D[i + 1] * 0.15 + 16; D[i + 2] = l * 0.46 + D[i + 2] * 0.1 + 4; }
    }
    if (!HL && d.theme === 'ice') {
      const D = g.art.d; for (let i = 0; i < D.length; i += 4) { if (!(i & 0x3ffff)) yield; if (!D[i + 3]) continue; const l = D[i] * 0.3 + D[i + 1] * 0.55 + D[i + 2] * 0.15; D[i] = l * 0.62 + D[i] * 0.1 + 22; D[i + 1] = l * 0.8 + D[i + 1] * 0.1 + 34; D[i + 2] = Math.min(255, l * 0.95 + D[i + 2] * 0.1 + 62); }
    }
    if (d.theme === 'water') yield* palaceArt(g, grid, mw, mh, HL);
    if (TH && TH.puff) yield* G.puffs(g, grid, mw, mh, TH);
    if (!TH && d.theme === 'ash' || d.theme === 'lava') {
      const D = g.art.d, cave = d.theme === 'lava';
      for (let i = 0; i < D.length; i += 4) { if (!(i & 0x3ffff)) yield;
        if (!D[i + 3]) continue; const l = D[i] * 0.3 + D[i + 1] * 0.55 + D[i + 2] * 0.15;
        if (cave && g.hot[i >> 2] && !'#Ww'.includes(grid[(i >> 2) / g.w / (AT * g.D) | 0][(i >> 2) % g.w / (AT * g.D) | 0])) { const k = 0.5 + vnoise((i >> 2) % g.w / 7, ((i >> 2) / g.w | 0) / 7, 2) * 0.5; D[i] = 232 * k; D[i + 1] = 92 * k; D[i + 2] = 30 * k; continue; }
        D[i] = l * (cave ? 0.8 : 0.88) + D[i] * 0.16 + (cave ? 16 : 14); D[i + 1] = l * (cave ? 0.6 : 0.6) + D[i + 1] * 0.1 + (cave ? 4 : 0); D[i + 2] = l * (cave ? 0.56 : 0.48) + D[i + 2] * 0.08 + (cave ? 10 : 0);
      }
    }
    if (!TH && !HL && (d.theme === 'grave' || d.theme === 'tomb')) {
      const D = g.art.d, tomb = d.theme === 'tomb';
      for (let i = 0; i < D.length; i += 4) { if (!(i & 0x3ffff)) yield;
        if (!D[i + 3]) continue; const l = D[i] * 0.3 + D[i + 1] * 0.55 + D[i + 2] * 0.15;
        if (tomb) { D[i] = l * 0.72 + D[i] * 0.1 + 4; D[i + 1] = l * 0.8 + D[i + 1] * 0.1 + 10; D[i + 2] = l * 0.7 + D[i + 2] * 0.1 + 6; }
        else { D[i] = l * 0.62 + D[i] * 0.14 + 14; D[i + 1] = l * 0.66 + D[i + 1] * 0.12 + 10; D[i + 2] = l * 0.7 + D[i + 2] * 0.1 + 22; }
      }
    }
    if (!TH && !HL && (d.theme === 'storm' || d.theme === 'tower')) {
      const D = g.art.d, tower = d.theme === 'tower';
      for (let i = 0; i < D.length; i += 4) { if (!(i & 0x3ffff)) yield;
        if (!D[i + 3]) continue; const l = D[i] * 0.3 + D[i + 1] * 0.55 + D[i + 2] * 0.15;
        if (tower) { D[i] = l * 0.7 + D[i] * 0.1 + 10; D[i + 1] = l * 0.72 + D[i + 1] * 0.1 + 10; D[i + 2] = Math.min(255, l * 0.82 + D[i + 2] * 0.12 + 30); }
        else { D[i] = l * 0.5 + D[i] * 0.22 + 6; D[i + 1] = l * 0.62 + D[i + 1] * 0.22 + 8; D[i + 2] = Math.min(255, l * 0.66 + D[i + 2] * 0.2 + 24); }
      }
    }
    if (!TH && !HL && (d.theme === 'mech' || d.theme === 'works')) {
      const D = g.art.d, works = d.theme === 'works';
      for (let i = 0; i < D.length; i += 4) { if (!(i & 0x3ffff)) yield;
        if (!D[i + 3]) continue; const l = D[i] * 0.3 + D[i + 1] * 0.55 + D[i + 2] * 0.15;
        if (works) { D[i] = l * 0.78 + D[i] * 0.1 + 14; D[i + 1] = l * 0.68 + D[i + 1] * 0.1 + 8; D[i + 2] = l * 0.55 + D[i + 2] * 0.08; }
        else { D[i] = l * 0.62 + D[i] * 0.16 + 16; D[i + 1] = l * 0.6 + D[i + 1] * 0.12 + 10; D[i + 2] = l * 0.52 + D[i + 2] * 0.1 + 6; }
      }
    }
    if (!TH && d.theme === 'swamp' || d.theme === 'bog') {
      const D = g.art.d, bog = d.theme === 'bog';
      for (let i = 0; i < D.length; i += 4) { if (!(i & 0x3ffff)) yield;
        if (!D[i + 3]) continue; const l = D[i] * 0.3 + D[i + 1] * 0.55 + D[i + 2] * 0.15;
        if (bog) { D[i] = l * 0.6 + D[i] * 0.1 + 4; D[i + 1] = l * 0.78 + D[i + 1] * 0.12 + 12; D[i + 2] = l * 0.62 + D[i + 2] * 0.1 + 10; }
        else { D[i] = l * 0.55 + D[i] * 0.15 + 10; D[i + 1] = l * 0.62 + D[i + 1] * 0.2 + 6; D[i + 2] = l * 0.56 + D[i + 2] * 0.15 + 16; }
      }
    }
    if (late) yield* bakeRaised(g.art, grid, mw, mh, TH, HL);


    let fx0 = mw, fy0 = mh, fx1 = -1, fy1 = -1;
    for (let ty = 0; ty < mh; ty++) for (let tx = 0; tx < mw; tx++) if (MAT(grid[ty][tx]) === 7) { fx0 = Math.min(fx0, tx); fy0 = Math.min(fy0, ty); fx1 = Math.max(fx1, tx); fy1 = Math.max(fy1, ty); }
    const foam = fx1 < 0 ? null : yield* (function* () {
      const gD = g.D, iv = 1 / gD, T = AT * gD, ox = fx0 * T, oy = fy0 * T, w = (fx1 - fx0 + 1) * T, h = (fy1 - fy0 + 1) * T, A = [0, 1, 2].map(() => new Art(w, h)), lo = [1.2, 2.4, 4.2], sp = [1, 1.6, 2.4];
      for (let y = oy; y < oy + h; y++, yield) {
        if (!g.wetRow[y / T | 0]) continue;
        for (let x = ox; x < ox + w; x++) {
          const q = y * g.w + x; if (g.mat[q] !== 7) continue;
          const sd = g.wSide[q], up = g.wUp[q], dd = Math.min(sd || 99, up >= 5 * gD ? up - 3 * gD : 99); if (dd < gD || dd > 7 * gD) continue;
          const X = x * iv, Y = y * iv;
          for (let f = 0; f < 3; f++) {
            if (dd < Math.floor(lo[f] * gD) || dd > Math.ceil((lo[f] + sp[f]) * gD) + 1) continue;
            const nz = vnoise((X | 0) / 7, (Y | 0) / 7, 40 + f); if (f && nz < 0.42) continue; const want = Math.round((lo[f] + nz * sp[f]) * gD);
            if (dd === want && (!f ? hash2(X >> 1, Y >> 1, 50) < 0.94 : hash2(X >> 2, Y >> 1, 50 + f) < 0.85)) A[f].px(x - ox, y - oy, [230, 246, 255], 200);
            else if (dd === want + 1 && hash2(x, y, 52 + f) < 0.25) A[f].px(x - ox, y - oy, [200, 236, 255], 120);
          }
        }
      }
      const imgs = []; for (const a of A) imgs.push(G.hd(yield* canvasG(a), gD)); return { x: fx0 * AT, y: fy0 * AT, imgs };
    })();

    const keepH = { roof: PAL.roof, beam: PAL.beam }; if (d.theme === 'sky') Object.assign(PAL, { roof: ramp('#e0b040', 6, 0.42), beam: ramp('#b8302a', 4, 0.3) });
    const houses = [], seen = new Set(), isH = (x, y) => x >= 0 && y >= 0 && x < mw && y < mh && 'RHD'.includes(grid[y][x]);
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
      if (!isH(x, y) || seen.has(x + ',' + y)) continue;
      let x1 = x, y1 = y; while (isH(x1 + 1, y)) x1++; while (isH(x, y1 + 1)) y1++;
      for (let j = y; j <= y1; j++) for (let i = x; i <= x1; i++) seen.add(i + ',' + j);
      let nR = 0; while (grid[y + nR][x] === 'R') nR++;
      const doors = []; for (let i = x; i <= x1; i++) if (grid[y1][i] === 'D') doors.push(i - x);
      yield; houses.push({ x0: x, y0: y, x1, y1, img: yield* G.paint.house(x1 - x + 1, nR, y1 - y + 1 - nR, doors, signOf(d, x, x1, y1), d.theme === 'sky', d.roof && G.townRoof[d.roof]) });
    }
    Object.assign(PAL, keepH);
    yield; const ground = G.hd(yield* canvasG(g.art), g.D), M = { ground, mat: g.matA, foam, houses, mw, mh };
    yield; if (foam) M.shore = G.water.shoreMap(d.base, mw, mh, c => '~=rt4'.includes(c));
    M.beds = yield* G.water.shoals(d, d.base);
    yield; if (!d.indoor) M.depth = G.light.depthMap(d.heights ? G.heights.mask(d.base, d.heights) : d.base, mw, mh, c => { const q = G.tiles[c]; return q && (q.solid || q.grass) && !q.deep && !'RHDLVU"'.includes(c); });
    if (d.sky) for (let i = 0; i < 4; i++) yield* skyCloudG(i); if (d.heights && d.heights.abyss) yield* G.heights.backG(name, d, TH);
    mapLRU.push(key); while (mapLRU.length > 4) delete maps[mapLRU.shift()];
    return (maps[key] = M);
  }



  function door(kind, vertical, ring) {
    const W = 48, H = 28, a = new HArt(W, H), dark = rgb('#160e14'), RC = ramp(ring ? '#3a86e0' : '#e0503a', 4, 0.4);
    a.each((X, Y, x, y) => {
      if (x < 5 || x >= W - 5 || y < 5) return;
      if (kind === '/') { if (y < 8) a.P(X, Y, y < 7 ? pick(PAL.rock, 0.5 - (y - 5) * 0.1, X, Y) : PAL.rock[0]); return; }
      if (kind === '?') {
        const sl = (y - 5) % 4; let c = pick(PAL.rock, 0.55 - (y - 5) / 23 * 0.25 - (sl < 1 ? -0.15 : sl >= 3 ? 0.12 : 0), X, Y); if (sl >= 3.5) c = PAL.rock[0];
        a.P(X, Y, c); return;
      }
      if (kind === 'n') {
        const pl = (x - 5) % 6, pid = fl((x - 5) / 6), v = 0.52 + (hash2(pid, 0, 81) - 0.5) * 0.25 - (y - 5) / 23 * 0.22;
        const grain = Math.abs(((y * 0.8 + pid * 3 + Math.sin(y * 0.5 + pid) * 0.6) % 3) - 1.5) < 0.2 && pl > 1 && pl < 5;
        let c = pl < 0.5 ? PAL.wood[0] : pick(PAL.wood, v + (pl < 1 ? 0.12 : 0) - (pl >= 5.5 ? 0.1 : 0) - (grain ? 0.08 : 0), X, Y);
        for (const by of [9, 22]) if (y >= by && y < by + 2) { c = y < by + 0.5 ? PAL.rock[3] : y < by + 1.5 ? PAL.rock[1] : PAL.rock[0]; if (Math.abs(pl - 3) < 0.5 && y >= by + 0.5 && y < by + 1.5) c = y < by + 1 ? PAL.rock[4] : PAL.rock[2]; }
        a.P(X, Y, c);
      } else if (kind === 'N') {
        let c = x >= 23.5 && x < 24.5 ? dark : pick(PAL.red, 0.55 - (y - 5) / 23 * 0.25 - (x > 24 ? 0.08 : 0), X, Y);
        if ((Math.abs(x - 7.25) < 0.25 || Math.abs(x - 21.75) < 0.25 || Math.abs(x - 26.25) < 0.25 || Math.abs(x - 40.75) < 0.25) && y > 7.5 || Math.abs(y - 7.75) < 0.25 && Math.abs(x - 24) > 2.5 && x > 7 && x < 41) c = PAL.gold[1];
        const dx = (x - 8) % 6, dy = (y - 8) % 5;
        if (x > 8 && y > 8 && dx < 1.5 && dy < 1.5 && Math.abs(x - 24) > 7.5) { const q = Math.hypot(dx - 0.75, dy - 0.75); if (q < 0.8) c = dx < 0.6 && dy < 0.6 ? PAL.gold[3] : dx + dy < 1.6 ? PAL.gold[2] : PAL.gold[1]; }
        a.P(X, Y, c);
      } else if (kind === '!') {
        let c = pick(PAL.stone, 0.62 - (y - 5) / 23 * 0.3 - (x - 5) / 38 * 0.12 + (hash2(X, Y, 57) - 0.5) * 0.06, X, Y);
        const d = Math.hypot(x - 24, y - 16);
        if (d < 5.5 && d > 3.2) c = (x - 24) + (y - 16) < -4 && d > 4 ? rgb('#8ad8b0') : rgb(d < 4.3 ? '#4fa884' : '#2e6a54');
        if ((x - 5) % 13 < 0.5 || y < 5.5) c = PAL.stone[0]; else if ((x - 5) % 13 < 1) c = PAL.stone[4];
        a.P(X, Y, c);
      } else {
        let c = dark; const bx = (x - 5) % 5;
        if (bx >= 2 && bx < 4) c = pick(PAL.rock, (bx < 2.5 ? 0.85 : bx < 3 ? 0.65 : bx < 3.5 ? 0.45 : 0.28) - (y - 5) / 23 * 0.3, X, Y);
        if (y >= 13 && y < 15) c = PAL.rock[y < 13.5 ? 4 : y < 14 ? 3 : y < 14.5 ? 2 : 1];
        a.P(X, Y, c);
      }
    });

    a.slab(0, 0, W, 5, PAL.stone, { lift: 0.2 }); a.slab(0, 4, 5, H - 4, PAL.stone, { lift: 0.08 }); a.slab(W - 5, 4, 5, H - 4, PAL.stone, { lift: -0.12 });
    a.rect(0, 0, W, 0.5, PAL.stone[4]); a.rect(5, 4.5, W - 10, 0.5, PAL.stone[0]);
    for (const x of [12, 24, 36]) a.rect(x, 0.5, 0.5, 4, PAL.stone[1]);
    for (const y of [11, 18, 25]) { a.rect(0, y, 5, 0.5, PAL.stone[1]); a.rect(W - 5, y, 5, 0.5, PAL.stone[1]); }
    if (kind === 'n') {
      a.each((X, Y, x, y) => { const d = Math.hypot(x - 24, y - 13.5); if (d < 3.8 && d > 2.4 && y < 13.5) a.P(X, Y, PAL.rock[d < 3.1 ? 4 : 2]); });
      a.slab(20, 13, 8, 8, PAL.gold, { lift: 0.15 }); a.rect(20, 13, 8, 0.5, PAL.gold[3]); a.rect(27.5, 13, 0.5, 8, PAL.gold[0]);
      a.rect(23, 15, 2, 1.5, dark); a.rect(23.5, 16.5, 1, 2, dark);
    } else if (kind === '?' || kind === '/') {
      const cy = kind === '?' ? 16 : 2.5, R = kind === '?' ? 6 : 2.2;
      a.each((X, Y, x, y) => { const dx = x - 24, dy = y - cy, d = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), tooth = kind === '?' && Math.cos(ang * 8) > 0.2 ? 1.6 : 0; if (d >= R + tooth) return; a.P(X, Y, d < R * 0.35 ? dark : pick(RC, 0.75 - dy / R * 0.3 - d / R * 0.2, X, Y)); });
    } else if (kind === 'N') {
      a.each((X, Y, x, y) => { const d = Math.hypot(x - 24, y - 16.5); if (d >= 7.5) return; let c = pick(PAL.gold, 0.75 - d / 7.5 * 0.4 - (y - 8) / 18 * 0.2, X, Y); if (d < 4.4 && d > 3.4) c = PAL.red[1]; else if (d >= 6.9) c = PAL.gold[0]; a.P(X, Y, c); });
      a.rect(23, 14, 2, 3, dark); a.rect(22, 17, 4, 2, dark);
      a.slab(5, 5, W - 10, 2, PAL.gold, { lift: 0.1 }); a.rect(5, 5, W - 10, 0.5, PAL.gold[3]);
    }
    a.outline(0.3);
    if (!vertical) return a.canvas();
    const A = a.a, b = new HArt(H, W), bw = b.a.w;
    for (let Y = 0; Y < A.h; Y++) for (let X = 0; X < A.w; X++) { const i = (Y * A.w + X) * 4, j = (X * bw + Y) * 4; for (let k = 0; k < 4; k++) b.d[j + k] = A.d[i + k]; }
    return b.canvas();
  }



  const CLOTH = ramp('#34427c', 5, 0.32), LAC = ramp('#b4362a', 5, 0.36), INK = ramp('#2c201c', 3, 0.22), CARPET = ramp('#9c2e2a', 5, 0.3),
    ROPE = ramp('#cc3a30', 4, 0.38), STRAW = ramp('#d2ac5a', 5, 0.3), CLAY = ramp('#b46a3c', 4, 0.32), JADE = ramp('#3f8a78', 4, 0.36), PEB = ramp('#8e8c94', 4, 0.36),
    DFONT = G.FONT;
  function writeOn(c, lines, cx, cy, size, col, gap, flat) {
    const D = HD, t = G.mk(c.width, c.height), x = t.getContext('2d');
    x.font = `bold ${size * D}px ${DFONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000';
    lines.forEach((s, i) => x.fillText(s, cx * D, (cy + (i - (lines.length - 1) / 2) * (gap || size + 1)) * D));
    const im = x.getImageData(0, 0, t.width, t.height), d = im.data, sh = new Uint8Array(d.length / 4);
    for (let i = 0; i < sh.length; i++) sh[i] = d[i * 4 + 3] > 120 ? 1 : 0;
    const out = c.getContext('2d'), o = out.getImageData(0, 0, c.width, c.height), q = o.data, [r, g, b] = rgb(col), W = c.width;
    for (let i = 0; i < sh.length; i++) {
      if (sh[i]) { q[i * 4] = r; q[i * 4 + 1] = g; q[i * 4 + 2] = b; q[i * 4 + 3] = 255; }
      else if (!flat && (i % W) > 0 && i > W && sh[i - 1 - W]) { q[i * 4] = 24; q[i * 4 + 1] = 12; q[i * 4 + 2] = 10; q[i * 4 + 3] = 255; }
    }
    out.putImageData(o, 0, 0); return c;
  }
  function arcDots(a, cx, cy, rx, ry, t0, t1, c) { for (let t = t0; t <= t1; t += 0.5 / Math.max(rx, ry)) a.dot(cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, c); }
  function cloudMark(a, cx, cy, s, c) {
    arcDots(a, cx - 5 * s, cy, 3 * s, 3 * s, Math.PI, Math.PI * 2, c); arcDots(a, cx, cy - 1.5 * s, 4 * s, 4 * s, Math.PI, Math.PI * 2, c); arcDots(a, cx + 5 * s, cy, 3 * s, 3 * s, Math.PI, Math.PI * 2, c);
    a.line(cx - 9 * s, cy + 0.5, cx + 8 * s, cy + 0.5, c); arcDots(a, cx - 9 * s, cy - 1.5 * s, 2 * s, 2 * s, Math.PI * 0.5, Math.PI * 1.9, c);
  }
  function knot(a, x, y) {
    a.line(x, 0, x, y - 4, ROPE[1]); a.slab(x - 3, y - 3, 6, 6, ROPE, { lift: 0.1 });
    for (let k = -2; k <= 2; k += 2) { a.line(x - 3, y + k, x + 3, y + k, ROPE[0]); a.line(x + k, y - 3, x + k, y + 3, ROPE[0]); }
    a.ball(x, y + 4.5, 1.4, 1.4, PAL.gold); for (let i = -1; i <= 1; i++) a.rect(x + i - 0.25, y + 6, 0.5, 6 - Math.abs(i), ROPE[i ? 1 : 2]);
  }

  function gallery() {
    const W = 432, H = 58, a = new HArt(W, H), Gd = PAL.gold;
    a.slab(8, 8, W - 16, 41, CLOTH, { gy: 0.35, lift: -0.06 });
    for (let x = 22; x < W - 14; x += 22) { a.rect(x, 9, 0.5, 39, CLOTH[1]); a.rect(x + 0.5, 9, 0.5, 39, CLOTH[3]); }
    for (const [x, y, s] of [[40, 22, 0.9], [100, 40, 0.7], [150, 24, 0.8], [282, 24, 0.8], [334, 40, 0.7], [392, 22, 0.9], [216, 42, 0.6]]) cloudMark(a, x, y, s, CLOTH[3]);
    a.rect(8, 48, W - 16, 1.5, Gd[2]); a.rect(8, 48, W - 16, 0.5, Gd[3]);
    for (let x = 9; x < W - 9; x += 2) a.rect(x, 49.5, 0.5, 2.5 + (x % 4 ? 0 : 1.5), Gd[x % 4 ? 1 : 2]);
    a.slab(0, 52, W, 6, PAL.wood, { gy: 0.4 }); a.rect(0, 52, W, 0.5, PAL.wood[4]);
    a.slab(0, 0, W, 9, LAC, { gy: 0.55 }); a.rect(0, 1, W, 0.5, Gd[3]); a.rect(0, 7.5, W, 0.5, Gd[1]);
    for (let x = 14; x < W - 10; x += 16) a.dot(x, 4.5, Gd[3]).dot(x + 0.5, 5, Gd[1]);
    for (const px of [0, W - 9]) {
      a.slab(px, 0, 9, 54, LAC, { gx: 0.65 }); a.rect(px, 0, 9, 2.5, Gd[2]); a.rect(px, 0, 9, 0.5, Gd[3]);
      for (const y of [20, 40]) { a.rect(px, y, 9, 1.5, Gd[2]); a.rect(px, y, 9, 0.5, Gd[3]); }
      a.slab(px - 1, 52, 11, 6, INK, { lift: 0.1 });
    }
    for (const x of [24, W - 24]) knot(a, x, 16);
    a.slab(30, 30.5, 372, 2, Gd, { gy: 0.5 }); for (const x of [30, 402]) a.ball(x, 31.5, 2.2, 2.2, Gd);
    for (const x of [62, 140, 216, 292, 370]) { a.line(x, 9, x, 30.5, INK[2]); a.rect(x - 1, 29.5, 2.5, 1, INK[1]); }
    return a.outline(0.5).canvas();
  }

  function runner() {
    const W = 72, H = 120, a = new HArt(W, H), Gd = PAL.gold;
    a.slab(0, 0, W, H, CARPET, { gx: 0.15, noise: 0.03, seed: 4 }); a.rect(0, 0, W, 1, CARPET[0]);
    for (const k of [3, W - 4]) { a.rect(k, 2, 1, H - 2, Gd[2]); a.rect(k + 0.5, 2, 0.5, H - 2, Gd[3]); }
    for (let y = 8; y < H - 30; y += 14) { const c = Gd[1]; a.line(36, y, 40, y + 4, c); a.line(40, y + 4, 36, y + 8, c); a.line(36, y + 8, 32, y + 4, c); a.line(32, y + 4, 36, y, c); a.dot(36, y + 4, Gd[2]); }
    arcDots(a, 36, 93, 15, 6.5, 0, Math.PI * 2, Gd[2]); arcDots(a, 36, 93, 13.5, 5.5, 0, Math.PI * 2, Gd[1]);
    a.rect(4, 80, W - 8, 1, rgb('#e6dcc6')); a.rect(4, 81, W - 8, 0.5, CARPET[1]);
    return a.canvas();
  }

  function railing() {
    const W = 336, H = 26, a = new HArt(W, H), Gd = PAL.gold, n = 7, step = (W - 6) / n;
    for (let i = 0; i < n; i++) {
      const x0 = i * step + 3, x1 = x0 + step;
      for (let x = x0; x <= x1; x += 0.5) { const t = (x - x0) / step, y = 9 + Math.sin(t * Math.PI) * 6; a.rect(x, y, 0.5, 2, ROPE[1]); a.dot(x, y, ROPE[3]); }
      const mx = (x0 + x1) / 2; a.rect(mx, 17, 0.5, 3, Gd[2]); a.dot(mx, 20, ROPE[2]);
    }
    for (let i = 0; i <= n; i++) {
      const x = i * step + 0.5; a.slab(x, 6, 5, 17, LAC, { gx: 0.6 }); a.rect(x, 6, 0.5, 17, LAC[4]);
      a.slab(x - 0.5, 21.5, 6, 3, INK); a.ball(x + 2.5, 5, 3, 2.6, Gd, { lift: 0.15 }); a.rect(x, 9, 5, 1, Gd[2]);
    }
    return a.outline().canvas();
  }

  function slingRack() {
    const W = 48, H = 46, a = new HArt(W, H), Wd = PAL.wood, Gd = PAL.gold;
    for (const x of [2, 42]) a.slab(x, 2, 4, 43, PAL.beam, { gx: 0.6 });
    a.slab(5, 4, 38, 26, Wd, { lift: -0.12, noise: 0.05, seed: 9 }); for (const y of [12, 21]) a.rect(5, y, 38, 0.5, Wd[1]);
    for (const [x, c] of [[13, PAL.trunk], [24, Wd], [35, PAL.trunk]]) {
      a.rect(x - 0.5, 7, 1, 1, Gd[1]); a.slab(x - 1, 14, 2, 12, c, { gx: 0.6 }); a.line(x, 15, x - 4, 8, c[2]); a.line(x + 0.5, 15, x - 3.5, 8, c[1]);
      a.line(x, 15, x + 4, 8, c[2]); a.line(x + 0.5, 15, x + 4.5, 8, c[1]); a.line(x - 4, 8.5, x + 4, 8.5, INK[1]); a.slab(x - 1.5, 9, 3, 2, ROPE, {});
    }
    a.slab(0, 30, W, 4, Wd, { gy: 0.5 }); a.rect(0, 30, W, 0.5, Wd[4]);
    a.ball(12, 27, 4, 3.6, CLAY, { lift: 0.15 }); a.rect(9, 23, 6, 1.5, CLAY[3]); a.ball(12, 23.5, 2.6, 1, PEB, {});
    a.ball(25, 27.5, 3.5, 3, STRAW, {}); a.line(22, 25, 28, 25, INK[1]);
    a.ball(36, 28, 3, 2.4, PEB, {}); a.ball(38.5, 28.5, 2, 1.8, PEB, {});
    return a.outline().canvas();
  }

  function prizeCab() {
    const W = 48, H = 56, a = new HArt(W, H), Gd = PAL.gold;
    a.slab(1, 6, 46, 49, INK, { gx: 0.4, lift: 0.08 }); a.slab(4, 9, 40, 43, ramp('#4a2e22', 4, 0.26), { lift: -0.15 });
    for (const y of [22, 37]) { a.slab(4, y, 40, 2, INK, { gy: 0.5 }); a.rect(4, y, 40, 0.5, Gd[1]); }
    a.rect(1, 6, 46, 0.5, Gd[2]); a.slab(0, 4, 48, 3, LAC, { gy: 0.5 });
    a.ball(12, 18, 5, 3.6, ramp('#e08a2a', 4, 0.34), { lift: 0.1 }); for (const x of [10, 12.5, 15]) a.rect(x, 15.5, 0.5, 2.5, INK[0]); a.ball(8, 15.5, 2.2, 2, ramp('#e08a2a', 4, 0.34), {}); a.dot(7.5, 15, INK[0]);
    a.slab(21, 14, 7, 7, LAC, { gx: 0.5 }); a.ball(24.5, 14, 3.5, 1.2, PAL.paper, {}); a.dot(22, 17, Gd[3]); a.dot(27, 17, Gd[3]);
    a.rect(36.5, 13, 0.5, 9, PAL.beam[2]); for (const [dx, dy, c] of [[-3, -3, '#e64a3a'], [3, -3, '#ffd23a'], [-3, 3, '#4aa0e8'], [3, 3, '#6ad06a']]) a.ball(37 + dx * 0.8, 12 + dy * 0.8, 2, 2, ramp(c, 3, 0.3), {});
    a.line(12, 26, 17, 31, rgb('#f0e2b4')); a.line(17, 31, 12, 36, rgb('#f0e2b4')); a.line(12, 36, 7, 31, rgb('#f0e2b4')); a.line(7, 31, 12, 26, rgb('#f0e2b4')); a.slab(9, 29, 6, 4, ramp('#5a9ae0', 3, 0.3), {}); a.line(12, 36, 15, 36, ROPE[2]);
    a.ball(25, 33, 3.4, 3.4, Gd, { lift: 0.15 }); a.ball(25, 28.5, 2.2, 2.2, Gd, { lift: 0.2 }); a.rect(24.5, 26, 1, 1, PAL.beam[2]);
    arcDots(a, 37, 32, 4, 2.6, 0, Math.PI * 2, JADE[2]); arcDots(a, 37, 32, 3.4, 2, 0, Math.PI * 2, JADE[3]);
    for (const [x, c] of [[9, LAC], [17, LAC], [30, LAC]]) { a.slab(x, 42, 6, 9, c, { lift: 0.05 }); a.rect(x + 2, 45, 2, 2, Gd[2]); }
    a.ball(40, 47, 3.6, 4.4, JADE, { lift: 0.15 }); a.rect(38.5, 42, 3, 1.5, JADE[2]);
    a.slab(19, 0, 10, 10, LAC, {}); a.outline();
    return writeOn(a.canvas(), ['賞'], 24, 5.2, 7, '#ffe066');
  }

  function priceBoard() {
    const a = new HArt(28, 34), Wd = PAL.wood;
    for (const x of [4, 21.5]) a.slab(x, 4, 2.5, 29, PAL.beam, { gx: 0.6 });
    a.slab(1, 2, 26, 22, Wd, { lift: 0.08 }); a.rect(1, 2, 26, 0.5, Wd[4]); a.slab(3, 4, 22, 18, PAL.paper, { lift: 0.1 });
    a.outline();
    return writeOn(a.canvas(), ['PLAY', '10+'], 14, 13, 7, '#a81e16', 8, true);
  }

  function pelletBarrel() {
    const a = new HArt(24, 28), r = G.rng(12);
    a.slab(3, 6, 18, 20, PAL.wood, { gx: 0.55, noise: 0.04, seed: 3 }); for (const x of [8, 12, 16]) a.rect(x, 7, 0.5, 19, PAL.wood[1]);
    for (const y of [9, 21]) { a.rect(3, y, 18, 1.5, PAL.rock[1]); a.rect(3, y, 18, 0.5, PAL.rock[3]); }
    a.ball(12, 6, 9, 3, PAL.wood, { lift: -0.2 }); a.ball(12, 6, 7.6, 2.2, PEB, { lift: 0.1 });
    for (let i = 0; i < 14; i++) a.dot(6 + r() * 12, 4.5 + r() * 3, r() < 0.5 ? PEB[3] : PEB[0]);
    return a.outline().canvas();
  }

  function bench() {
    const a = new HArt(48, 22), Wd = PAL.wood;
    for (const x of [5, 39]) { a.slab(x, 10, 4, 11, PAL.beam, { gx: 0.6 }); }
    a.slab(1, 7, 46, 5, Wd, { gy: 0.45, noise: 0.04, seed: 8 }); a.rect(1, 7, 46, 0.5, Wd[4]); a.line(6, 9, 20, 9, Wd[2]); a.line(28, 9.5, 40, 9.5, Wd[2]);
    a.ball(38, 4, 4, 3.4, JADE, { lift: 0.18 }); a.rect(36.5, 0.5, 3, 1, JADE[1]); a.line(42, 3, 44.5, 1.5, JADE[2]); a.slab(32, 3.5, 2, 3, JADE, {});
    a.slab(27, 4.5, 3, 3, PAL.paper, {});
    return a.outline().canvas();
  }

  function pottedPlant() {
    const a = new HArt(24, 38);
    foliage(a, [[12, 13, 9, 9, 0.05], [7, 17, 5, 5, -0.05], [17, 17, 5, 5, -0.05], [12, 7, 6, 5, 0.12]], PAL.leaf, 41);
    a.slab(5, 24, 14, 12, JADE, { gx: 0.55, lift: 0.05 }); a.rect(4, 23, 16, 2, JADE[2]); a.rect(4, 23, 16, 0.5, JADE[3]); a.rect(6, 29, 12, 0.5, JADE[3]);
    return a.outline().canvas();
  }

  const DKW = ramp('#5a3a26', 5, 0.3), LTW = ramp('#c08a52', 5, 0.3), BLUE = ramp('#3a6ab0', 4, 0.36), PORC = ramp('#e4e8ee', 4, 0.2), BURL = ramp('#b89a66', 4, 0.3), GREEN = ramp('#5aa040', 4, 0.36);

  function jar(a, x, y, w, h, R, lid) { const L = lid || R; a.ball(x, y - h / 2, w / 2, h / 2, R, { lift: 0.12 }); a.rect(x - w * 0.3, y - h - 1, w * 0.6, 1.5, L[Math.min(2, L.length - 2)]); a.rect(x - w * 0.3, y - h - 1, w * 0.6, 0.5, L[L.length - 1]); }
  function bottle(a, x, y, h, R) { a.slab(x - 2, y - h * 0.65, 4, h * 0.65, R, { gx: 0.55 }); a.slab(x - 1, y - h, 2, h * 0.38, R, {}); a.rect(x - 1.5, y - h - 0.5, 3, 1, PAL.wood[1]); a.dot(x - 1, y - h * 0.55, R[3]); }
  function box(a, x, y, w, h, R) { a.slab(x - w / 2, y - h, w, h, R, { gx: 0.4, lift: 0.05 }); a.rect(x - w / 2, y - h, w, 0.5, R[3]); a.rect(x - w / 2, y - h * 0.5, w, 0.5, PAL.gold[1]); }
  function bowls(a, x, y, n, R) { for (let i = 0; i < n; i++) a.ball(x, y - 1.2 - i * 1.6, 4, 1.6, R || PORC, { lift: 0.1 }); }
  function shelfGoods(a, x0, x1, y, seed) {
    const r = G.rng(seed); let x = x0 + 3;
    while (x < x1 - 4) {
      const k = r() * 6 | 0;
      if (k === 0) { jar(a, x + 3, y, 7, 8, CLAY); x += 9; }
      else if (k === 1) { bottle(a, x + 2, y, 9, [BLUE, JADE, PORC][r() * 3 | 0]); x += 6; }
      else if (k === 2) { box(a, x + 4, y, 8, 5 + (r() * 3 | 0), [LAC, PAL.beam, JADE][r() * 3 | 0]); x += 10; }
      else if (k === 3) { bowls(a, x + 4, y, 2 + (r() * 2 | 0)); x += 10; }
      else if (k === 4) { for (let i = 0; i < 3; i++) a.slab(x + i * 2.5, y - 8, 2.2, 8, PAL.paper, { gx: 0.5 }); a.rect(x, y - 5, 7.5, 1, LAC[2]); x += 10; }
      else { jar(a, x + 3.5, y, 7, 6, BLUE, PORC); for (let i = 0; i < 3; i++) a.dot(x + 1.5 + i * 2, y - 3, PORC[3]); x += 10; }
      x += 1 + r() * 2;
    }
  }
  function hangString(a, x, y0, n, kind) {
    a.line(x, y0, x, y0 + n * 3, PAL.straw ? PAL.straw[1] : STRAW[1]);
    for (let i = 0; i < n; i++) { const y = y0 + 2 + i * 3, dx = (i % 2 ? 1 : -1) * 0.8;
      if (kind === 'garlic') a.ball(x + dx, y, 1.8, 1.6, PORC, { lift: 0.15 });
      else if (kind === 'chili') { a.slab(x + dx - 0.7, y - 1, 1.4, 3, LAC, {}); a.dot(x + dx, y - 1.2, GREEN[2]); }
      else { a.ball(x, y + 1.5, 2, 2, PAL.gold, { lift: 0.1 }); a.ball(x, y - 1, 1.3, 1.3, PAL.gold, {}); } }
  }

  function storeWall() {
    const W = 432, a = new HArt(W, 58);
    a.slab(0, 4, W, 50, DKW, { gy: 0.3, lift: -0.1, noise: 0.03, seed: 5 });
    for (let x = 0; x <= W; x += 72) { a.slab(Math.min(x, W - 5), 4, 5, 50, PAL.beam, { gx: 0.6 }); }
    for (const [y, s] of [[22, 11], [37, 12], [52, 13]]) { shelfGoods(a, 5, W - 5, y - 0.5, s); a.slab(2, y, W - 4, 2.5, LTW, { gy: 0.5 }); a.rect(2, y, W - 4, 0.5, LTW[4]); }
    a.slab(0, 0, W, 5, PAL.beam, { gy: 0.5 }); a.rect(0, 4.5, W, 0.5, PAL.gold[1]);
    for (const [x, k, n] of [[30, 'garlic', 4], [46, 'chili', 5], [150, 'gourd', 2], [300, 'chili', 5], [318, 'garlic', 4], [400, 'gourd', 2]]) hangString(a, x, 5, n, k);
    return a.outline(0.5).canvas();
  }

  function longCounter(n, goods) {
    const W = n * 24, a = new HArt(W, 34), Gd = PAL.gold;
    a.slab(0, 13, W, 20, LTW, { lift: -0.2, gx: 0.05 });
    for (let x = 3; x < W - 3; x += 24) { a.slab(x, 16, 18, 14, LTW, { lift: -0.08 }); a.rect(x, 16, 18, 0.5, LTW[1]); a.rect(x, 29.5, 18, 0.5, LTW[3]); a.dot(x + 9, 23, Gd[2]); }
    a.slab(0, 9, W, 5, DKW, { gy: 0.4, lift: 0.2 }); a.rect(0, 9, W, 0.5, DKW[4]); a.rect(0, 13.5, W, 0.5, Gd[1]);
    goods(a, W);
    return a.outline().canvas();
  }
  function storeCounter() {
    return longCounter(9, (a, W) => {
      a.slab(14, 3, 20, 7, PAL.beam, {}); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) a.ball(16.5 + i * 3.8, 4.8 + j * 2, 1, 0.8, LAC, {}); a.rect(14, 6.2, 20, 0.5, PAL.gold[2]);
      a.rect(60, 1, 0.5, 9, PAL.beam[2]); a.line(52, 2, 68, 2, PAL.beam[2]); for (const x of [52, 68]) { a.line(x, 2, x, 5, PAL.rock[2]); a.ball(x, 6, 3, 1.2, PAL.gold, {}); } a.slab(58, 9, 4, 1, PAL.beam, {});
      jar(a, 96, 10, 9, 8, ramp('#e8e0f0', 3, 0.18)); for (let i = 0; i < 6; i++) a.dot(93 + (i % 3) * 3, 5 + (i >> 1 & 1) * 2.5, rgb(['#ff7a7a', '#ffd23a', '#7ad07a'][i % 3]));
      for (let i = 0; i < 3; i++) a.slab(124 + i * 0.5, 7 - i * 1.6, 14, 1.8, i === 1 ? PAL.paper : ramp('#3a5a9a', 3, 0.3), {});
      a.slab(158, 4, 6, 6, PAL.beam, {}); for (const dx of [-1.5, 0, 1.5]) a.line(161 + dx, 4, 161 + dx * 1.6, -0.5, PAL.beam[3]);
      jar(a, 190, 10, 10, 8, CLAY); jar(a, 202, 10, 7, 6, JADE);
    });
  }
  function innCounter() {
    return longCounter(7, (a, W) => {
      a.slab(14, 6, 18, 4, PAL.paper, { lift: 0.1 }); a.rect(23, 6, 0.5, 4, PAL.paper[0]); for (let i = 0; i < 3; i++) { a.line(15.5, 7 + i, 21.5, 7 + i, INK[2]); a.line(24.5, 7 + i, 30.5, 7 + i, INK[2]); }
      a.slab(38, 7, 8, 3, INK, {}); a.line(40, 6, 47, 2, PAL.beam[3]); a.dot(47, 2, INK[0]);
      a.ball(70, 7, 3.5, 3, PAL.gold, { lift: 0.2 }); a.rect(69.5, 3, 1, 1.5, PAL.gold[1]);
      a.ball(120, 6.5, 3.6, 4, PORC, { lift: 0.12 }); a.rect(119, 1.5, 2, 2, PORC[2]); for (let i = 0; i < 3; i++) a.dot(118.5 + i * 1.5, 6, BLUE[1]);
      for (const [dx, dy, c] of [[-2.5, -4, '#ff8ab0'], [0, -6, '#ffd23a'], [2.5, -4.5, '#ff8ab0']]) { a.line(120, 1, 120 + dx, 1 + dy, GREEN[1]); a.ball(120 + dx, 1 + dy, 1.4, 1.4, ramp(c, 3, 0.3), {}); }
      a.slab(88, 5, 12, 5, ramp('#3a5a9a', 3, 0.3), {}); a.rect(88, 5, 12, 0.5, PAL.paper[2]);
    });
  }

  function herbCabinet() {
    const W = 72, a = new HArt(W, 48);
    a.slab(1, 8, 70, 38, DKW, { gx: 0.3, lift: 0.05 }); a.rect(1, 8, 70, 0.5, DKW[4]);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const x = 4 + i * 11, y = 11 + j * 6.6;
      a.slab(x, y, 10, 5.6, LTW, { lift: -0.05 }); a.rect(x, y, 10, 0.5, LTW[4]); a.rect(x + 3, y + 1, 4, 1.4, PAL.paper[1]); a.dot(x + 5, y + 3.6, PAL.gold[3]); }
    for (const x of [4, 66]) a.slab(x, 45, 3, 3, DKW, {});
    jar(a, 14, 8, 9, 7, CLAY); jar(a, 56, 8, 8, 6, BLUE, PORC); box(a, 35, 8, 10, 4, LAC);
    return a.outline().canvas();
  }

  function sacks() {
    const a = new HArt(48, 30);
    a.ball(14, 19, 11, 10, BURL, { lift: 0.08 }); a.slab(10, 6, 8, 5, BURL, {}); a.rect(9, 9, 10, 1.5, ROPE[1]);
    a.ball(34, 20, 11, 9, BURL, { lift: 0.1 }); a.ball(34, 12.5, 8.5, 3, PORC, { lift: 0.15 }); a.ball(34, 12, 8.5, 3, BURL, { clip: (x, y) => y > 12.5 });
    for (let i = 0; i < 6; i++) a.dot(29 + i * 2, 12 + (i % 2), PORC[1]);
    a.line(6, 22, 22, 22, BURL[1]); a.line(26, 24, 42, 24, BURL[1]);
    return a.outline().canvas();
  }

  function clothRack() {
    const a = new HArt(48, 46), cols = ['#c83a3a', '#3a6ab0', '#e0b040', '#5aa070', '#a058b0', '#e8e0d0'];
    for (const x of [1, 43]) a.slab(x, 4, 4, 41, PAL.beam, { gx: 0.6 });
    for (const [y, o] of [[16, 0], [29, 2], [42, 4]]) { a.slab(1, y, 46, 2.5, LTW, { gy: 0.5 }); for (let i = 0; i < 5; i++) { const R = ramp(cols[(i + o) % 6], 4, 0.34); a.slab(6 + i * 7.6, y - 9, 7, 9, R, { gx: 0.6 }); a.ball(9.5 + i * 7.6, y - 9, 3.5, 1.2, R, { lift: 0.2 }); } }
    a.slab(1, 3, 46, 2, PAL.beam, {}); a.slab(18, 4, 12, 10, ramp('#d0503a', 4, 0.3), { gx: 0.5 }); for (let x = 19; x < 30; x += 2) a.rect(x, 13.5, 1, 1.5, PAL.gold[2]);
    return a.outline().canvas();
  }

  function jarShelf() {
    const a = new HArt(48, 46);
    for (const x of [1, 43]) a.slab(x, 4, 4, 41, PAL.beam, { gx: 0.6 });
    a.slab(1, 20, 46, 2.5, LTW, { gy: 0.5 }); a.slab(1, 3, 46, 2, PAL.beam, {});
    shelfGoods(a, 4, 44, 20, 31); jar(a, 14, 44, 16, 18, CLAY, DKW); jar(a, 34, 44, 15, 16, ramp('#6a4a3a', 4, 0.3), DKW);
    for (const x of [14, 34]) { a.slab(x - 3, 30, 6, 6, LAC, {}); }
    return a.outline().canvas();
  }

  function basketTable() {
    const a = new HArt(48, 28);
    for (const x of [3, 41]) a.slab(x, 16, 4, 11, DKW, { gx: 0.6 }); a.slab(0, 13, 48, 4, LTW, { gy: 0.5 }); a.rect(0, 13, 48, 0.5, LTW[4]);
    for (const [x, fill] of [[10, 'veg'], [25, 'egg'], [39, 'rad']]) {
      if (fill === 'veg') for (let i = 0; i < 5; i++) a.ball(x - 4 + i * 2, 6 + (i % 2), 2.4, 3, GREEN, { lift: 0.15 });
      if (fill === 'egg') for (let i = 0; i < 5; i++) a.ball(x - 4 + i * 2, 8 - (i % 2) * 1.5, 1.6, 1.9, PAL.paper, { lift: 0.2 });
      if (fill === 'rad') for (let i = 0; i < 3; i++) { a.ball(x - 3 + i * 3, 7, 1.8, 3, PORC, { lift: 0.15 }); a.line(x - 3 + i * 3, 4, x - 3.5 + i * 3, 1, GREEN[2]); }
      a.slab(x - 6, 8, 12, 5, BURL, { gy: 0.4 }); for (let i = 0; i < 4; i++) a.line(x - 5 + i * 3, 8.5, x - 5 + i * 3, 12.5, BURL[1]);
    }
    return a.outline().canvas();
  }

  function umbrellaJar() {
    const a = new HArt(24, 40);
    for (const [x, c, t] of [[8, '#d04a3a', -1.5], [12, '#e0b040', 0], [16, '#4a9a6a', 1.5]]) { const R = ramp(c, 4, 0.3); a.line(x + t * 4, 2, x, 22, PAL.beam[2]); a.slab(x - 1.5 + t * 2, 6, 3, 14, R, { gx: 0.5 }); a.dot(x + t * 4, 2, PAL.beam[1]); }
    jar(a, 12, 39, 16, 19, PORC, BLUE); a.rect(5, 28, 14, 1, BLUE[1]); for (let i = 0; i < 4; i++) a.dot(7 + i * 3.4, 32, BLUE[1]);
    return a.outline().canvas();
  }

  function rugArt(w, h, R) {
    const a = new HArt(w, h), Gd = PAL.gold;
    a.slab(0, 0, w, h, R, { noise: 0.03, seed: 7 }); a.rect(0, 0, w, 1, R[0]);
    for (const k of [3]) { a.rect(k, k, w - 2 * k, 0.6, Gd[2]); a.rect(k, h - k, w - 2 * k, 0.6, Gd[1]); a.rect(k, k, 0.6, h - 2 * k, Gd[2]); a.rect(w - k, k, 0.6, h - 2 * k, Gd[1]); }
    arcDots(a, w / 2, h / 2, Math.min(w, h) * 0.22 * (w / h > 1.5 ? 1.6 : 1), Math.min(w, h) * 0.22, 0, Math.PI * 2, Gd[2]);
    for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; a.dot(w / 2 + Math.cos(t) * 4, h / 2 + Math.sin(t) * 3, Gd[3]); }
    for (const [x, y] of [[8, 8], [w - 8, 8], [8, h - 8], [w - 8, h - 8]]) { a.dot(x, y, Gd[3]); a.dot(x - 1, y, Gd[1]); a.dot(x + 1, y, Gd[1]); a.dot(x, y - 1, Gd[1]); a.dot(x, y + 1, Gd[1]); }
    return a.canvas();
  }

  function innWall() {
    const W = 432, a = new HArt(W, 58), r = G.rng(3);
    a.slab(0, 4, W, 50, LTW, { gy: 0.3, lift: -0.08 });
    for (let x = 2; x < W; x += 6) a.rect(x, 6, 0.5, 46, LTW[1]); for (let y = 8; y < 52; y += 6) a.rect(0, y, W, 0.5, LTW[1]);
    for (let x = 0; x <= W; x += 72) a.slab(Math.min(x, W - 5), 4, 5, 50, PAL.beam, { gx: 0.6 });
    a.slab(0, 50, W, 4, PAL.beam, { gy: 0.5 }); a.slab(0, 0, W, 5, PAL.beam, { gy: 0.5 }); a.rect(0, 4.5, W, 0.5, PAL.gold[1]);
    for (const x of [48, 372]) { a.slab(x, 18, 14, 34, LAC, { lift: 0.05 }); a.rect(x, 18, 14, 0.5, LAC[4]); a.rect(x + 6.5, 15, 1, 3, PAL.beam[1]); }
    a.slab(186, 22, 60, 26, PAL.paper, { lift: 0.08 }); a.rect(184, 21, 64, 1.5, PAL.beam[2]); a.rect(184, 47.5, 64, 1.5, PAL.beam[2]);
    for (const [x, h, s] of [[196, 12, 9], [212, 18, 12], [230, 10, 8]]) for (let i = 0; i < s; i++) { a.line(x - s + i, 46, x, 46 - h, ramp('#6a8aa0', 3, 0.3)[1]); a.line(x + s - i, 46, x, 46 - h, ramp('#6a8aa0', 3, 0.3)[i % 2]); }
    a.ball(236, 30, 3, 3, LAC, {}); a.line(192, 40, 236, 40, ramp('#8ab0c0', 3, 0.2)[2]);
    a.slab(92, 34, 70, 2.5, PAL.beam, { gy: 0.5 }); for (let i = 0; i < 6; i++) { jar(a, 98 + i * 11.5, 34, 8, 8, i % 2 ? CLAY : ramp('#6a4a3a', 4, 0.3), DKW); a.slab(96 + i * 11.5, 28, 4, 3.5, LAC, {}); }
    a.slab(276, 24, 60, 18, DKW, { lift: 0.05 }); for (let i = 0; i < 6; i++) { a.dot(282 + i * 9.6, 27, PAL.gold[3]); a.line(282 + i * 9.6, 27, 282 + i * 9.6, 30, PAL.rock[2]); a.slab(280 + i * 9.6, 30, 4, 7, LTW, {}); a.dot(282 + i * 9.6, 33, LAC[2]); }
    a.outline(0.5);
    return writeOn(writeOn(a.canvas(), ['客', '似', '雲', '來'], 55, 35, 6.5, '#f6cc4a', 8), ['賓', '至', '如', '歸'], 379, 35, 6.5, '#f6cc4a', 8);
  }

  function wineJars() {
    const W = 72, a = new HArt(W, 46);
    a.slab(0, 40, W, 6, DKW, { gy: 0.4 }); a.rect(0, 40, W, 0.5, DKW[4]);
    for (const [x, s] of [[12, 1], [36, 1.1], [60, 0.95]]) {
      jar(a, x, 41, 20 * s, 26 * s, CLAY); a.ball(x, 41 - 26 * s - 1, 6 * s, 2.4, LAC, { lift: 0.15 }); a.rect(x - 6 * s, 41 - 26 * s, 12 * s, 1, ROPE[1]);
      const cy = 41 - 13 * s; for (let i = -4; i <= 4; i++) { const w = 4 - Math.abs(i); a.rect(x - w, cy + i, w * 2, 1, LAC[i < 0 ? 3 : 2]); }
    }
    const c = a.outline().canvas();
    for (const [x, s] of [[12, 1], [36, 1.1], [60, 0.95]]) writeOn(c, ['酒'], x, 41 - 13 * s, 5.5, '#1e1010', 6, true);
    return c;
  }

  function innStairs() {
    const W = 120, H = 62, a = new HArt(W, H), n = 7;
    for (let i = 0; i < n; i++) { const x = 8 + i * 15, y = H - 8 - i * 7.5; a.slab(x, y, 112 - i * 15, 8, LTW, { gy: 0.5, lift: -0.05 * i }); a.rect(x, y, 112 - i * 15, 0.5, LTW[4]); a.rect(x, y + 3, 112 - i * 15, 0.5, LTW[1]); }
    a.slab(0, 4, 8, H - 4, DKW, { gx: 0.6 });
    for (let i = 0; i <= n; i++) { const x = 8 + i * 15, y = H - 8 - i * 7.5; a.slab(x, y - 12, 2.5, 12, PAL.beam, { gx: 0.6 }); }
    for (let x = 8; x < 8 + n * 15; x += 0.5) { const y = H - 8 - (x - 8) / 2 - 12; a.rect(x, y, 0.5, 2, LAC[2]); a.dot(x, y, LAC[4]); }
    return a.outline().canvas();
  }

  function diningTable() {
    const a = new HArt(72, 34);
    for (const x of [8, 64]) { a.slab(x - 5, 20, 10, 12, LTW, { gx: 0.55 }); a.ball(x, 20, 6, 2.6, LTW, { lift: 0.2 }); }
    for (const x of [22, 48]) a.slab(x, 16, 3, 16, DKW, { gx: 0.6 });
    a.slab(18, 11, 36, 6, LTW, { gy: 0.5, lift: 0.08 }); a.rect(18, 11, 36, 0.5, LTW[4]); a.rect(18, 16.5, 36, 0.5, LTW[0]);
    a.ball(28, 9, 4, 3.4, JADE, { lift: 0.18 }); a.rect(26.5, 5, 3, 1, JADE[1]); a.line(32, 8, 34.5, 6.5, JADE[2]);
    for (const x of [38, 42]) a.slab(x - 1, 9.5, 2.5, 2, PORC, {});
    a.ball(48, 12.5, 5, 1.6, PORC, { lift: 0.1 }); for (const [dx, dy] of [[-2.5, 0], [0, -0.8], [2.5, 0], [-1.2, -2.4], [1.2, -2.4]]) a.ball(48 + dx, 11 + dy, 1.8, 1.4, PAL.paper, { lift: 0.25 });
    return a.outline().canvas();
  }


  const DECOR = {
    gallery: [gallery, true, 0, -10], runner: [runner, true, 0, 0],
    railing: [railing, false, 0, -24, null], slingRack: [slingRack, false, 0, -44, null], prizeCab: [prizeCab, false, 0, -54, null],
    priceBoard: [priceBoard, false, -2, -32, [12, 21, 9, 3]], barrel: [pelletBarrel, false, 0, -26, [12, 21, 10, 3]],
    bench: [bench, false, 0, -20, [24, 21, 20, 3]], plant: [pottedPlant, false, 0, -36, [12, 21, 9, 3]],
    storeWall: [storeWall, true, 0, -10], storeCounter: [storeCounter, false, 0, -32, null], herbCabinet: [herbCabinet, false, 0, -46, null], sacks: [sacks, false, 0, -28, null],
    clothRack: [clothRack, false, 0, -44, null], jarShelf: [jarShelf, false, 0, -44, null], basketTable: [basketTable, false, 0, -26, [24, 21, 20, 3]], umbrellaJar: [umbrellaJar, false, 0, -38, [12, 21, 8, 3]],
    storeRug: [() => rugArt(144, 72, ramp('#2e4a7a', 5, 0.28)), true, 0, 0], innRug: [() => rugArt(72, 96, ramp('#7a2e3a', 5, 0.28)), true, 0, 0],
    innWall: [innWall, true, 0, -10], innCounter: [innCounter, false, 0, -32, null], wineJars: [wineJars, false, 0, -44, null], stairs: [innStairs, false, 0, -60, null], diningTable: [diningTable, false, 0, -32, [36, 21, 30, 4]]
  };
  const decorCache = {};
  function propOf(e) {
    if (e.pd) return e.pd; const tx = Math.floor(e.x / G.T), ty = Math.floor(e.y / G.T), [fn, flat, dx, dy, sh, bob] = DECOR[e.k] || G.townDecor[e.k], img = once('decor_' + e.k, fn), x = tx * AT + dx, foot = (ty + 1) * AT - 2;
    return (e.pd = flat ? { flat, img, x, y: ty * AT + dy } : { img, x, yy: foot + dy, y: foot - 1, bob, sh: sh ? [tx * AT + sh[0], ty * AT + sh[1], sh[2], sh[3]] : null });
  }
  function decorOf(map) {
    if (decorCache[map]) return decorCache[map];
    const flat = [], obj = [];
    for (const [k, tx, ty] of G.maps[map].decor || []) {
      const [fn, isFlat, dx, dy, sh, bob] = DECOR[k] || G.townDecor[k], img = once('decor_' + k, fn), x = tx * AT + dx;
      if (isFlat) flat.push({ img, x, y: ty * AT + dy });
      else { const foot = (ty + 1) * AT - 2; obj.push({ img, x, yy: foot + dy, y: foot - 1, bob, sh: sh ? [tx * AT + sh[0], ty * AT + sh[1], sh[2], sh[3]] : null }); }
    }
    return (decorCache[map] = { flat, obj });
  }

  const rustles = (st, it) => { const p = st.p, hit = e => Math.abs(e.x * K - it.bx) < 13 && e.y * K > it.by - 20 && e.y * K < it.by + 6; return !!(p && p.walk && hit(p)); };
  const tufts = new Map();
  function tuftOf(im) {
    let c = tufts.get(im); if (c) return c; const w = im.width, h = im.height, hd = im.hd || 1; c = G.mk(w, h); const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    for (let i = 0; i < w; i += 2) { const u = Math.abs(i / w - 0.5) * 2; if (u > 0.86) continue; const top = Math.round(h * (0.56 + 0.3 * u * u * u + (hash2(i >> 1, 3, 9) - 0.5) * 0.16) / 2) * 2; x.drawImage(im, i / hd, top / hd, 2 / hd, (h - top) / hd, i, top, 2, h - top); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(190,226,120,0.3)'; x.fillRect(i, top, 2, 2); x.globalCompositeOperation = 'source-over'; }
    c.hd = im.hd; tufts.set(im, c); return c;
  }


  const DUNE_H = 17, DUNES = new Map(); let DRAMP = null;
  function dune(tx, ty, at) {
    if (at(tx - 1, ty) === 'A') return null; let n = 1; while (at(tx + n, ty) === 'A') n++;
    let key = MAPD.theme + tx + ',' + ty; for (let j = -1; j <= 1; j++) for (let i = -1; i <= n; i++) key += at(tx + i, ty + j); let im = DUNES.get(key);
    if (!im) {
      if (DUNES.size > 40) DUNES.clear(); DRAMP = DRAMP || G.paint.ramp(['#6e4426', '#9c6a38', '#c99652', '#e8c27c', '#fbe2a6', '#fff6d4'], 12);
      const P = 7, X0 = tx * AT - P, Y0 = ty * AT, W = n * AT + P * 2, top = DUNE_H + 4, H = AT + top + 5, a = new Art(W * R, H * R), wall = c => !c || c === 'w', off = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= n + 2; i++) { const c = at(tx + i, ty + j); if (c !== 'A' && !wall(c)) off.push([(tx + i) * AT, (ty + j) * AT]); }
      const cell = (X, Y) => at(Math.floor(X / AT), Math.floor(Y / AT));
      const E = (X, Y) => { const x = X + (vnoise(X / 10, Y / 10, 344) - 0.5) * 9, y = Y + (vnoise(X / 10, Y / 10, 345) - 0.5) * 7; let d = 60; for (const [ox, oy] of off) { const u = Math.max(ox - x, 0, x - ox - AT), v = Math.max(oy - y, 0, y - oy - AT), q = Math.hypot(u, v * 1.15); if (q < d) d = q; } return d; };
      const hgt = (X, Y) => { const d = Math.max(0, E(X, Y) - 1.5); return d / (d + 9) * DUNE_H * 1.45 * (0.82 + vnoise(X / 21, Y / 17, 341) * 0.32); };
      for (let sx = 0; sx < W * R; sx++) {
        const X = X0 + (sx + 0.5) / R; let lim = 1e9;
        for (let k = (AT + 5) * R - 1; k >= -4 * R; k--) {
          const Y = Y0 + (k + 0.5) / R, c = cell(X, Y); if (wall(c)) continue; const last = at(Math.floor(X / AT), ty + 1) !== 'A', first = at(Math.floor(X / AT), ty - 1) !== 'A'; if ((k >= AT * R && !last) || (k < 0 && !first)) continue;
          const f = E(X, Y), gy = k + top * R; if (f <= 1.5) { if (E(X - 4, Y - 3) > 1.5 && gy < lim) a.px(sx, gy, [58, 30, 14], 80); continue; }
          const h = hgt(X, Y), sy = Math.round(gy - h * R); if (sy >= lim) continue;
          const dx = hgt(X + 1, Y) - hgt(X - 1, Y), dy = hgt(X, Y + 1) - hgt(X, Y - 1), rip = Math.sin((h * 1.5 + X * 0.16 + vnoise(X / 12, Y / 9, 342) * 5) * 1.35) * 0.045, l = 0.46 + Math.max(-0.3, Math.min(0.3, dx * 0.15)) + Math.max(-0.12, Math.min(0.2, -dy * 0.07)) + (h / DUNE_H - 0.5) * 0.16 + rip + (hash2(sx, k, 343) - 0.5) * 0.05 - (f < 2.6 ? 0.16 : 0);
          const col = DRAMP[Math.max(0, Math.min(DRAMP.length - 1, Math.round(l * (DRAMP.length - 1))))]; for (let y = sy; y < Math.min(lim, gy + 1); y++) a.px(sx, y, col); lim = sy;
        }
      }
      im = { img: G.hd(a.canvas(), R), dx: 12 + P, dy: 21 + top }; DUNES.set(key, im);
    }
    return [im.img, im.dx, im.dy, 0, 0];
  }

  const TOPS = new Map(); function topOf(im) {
    if (TOPS.has(im)) return TOPS.get(im); const w = im.width, h = im.height, d = im.getContext('2d').getImageData((w >> 1) - 2, 0, 5, h).data; let y = 0; while (y < h - 1 && d[(y * 5 + 2) * 4 + 3] < 128) y++;
    const r = y * G.ih(im) / h; TOPS.set(im, r); return r;
  }

  const SLOPE = {};
  function slopeArt(st, camX, camY) {
    const m = st.map, S = SLOPE[m] || (SLOPE[m] = slopeMake(m)), rope = st.flags && st.flags.dvRope;
    for (const o of S) { if (o.rope && !rope) continue; const X = o.x * AT - camX, Y = o.y * AT - camY; if (X > VW || Y > VH || X + o.im.width / R < 0 || Y + o.im.height / R < 0) continue; ctx.drawImage(o.im, X, Y, o.im.width / R, o.im.height / R); }
  }
  function slopeMake(map) {
    const hex = L => L.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const vn = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (a, b) => hash2(a, b, s); return (h(X, Y) * (1 - u) + h(X + 1, Y) * u) * (1 - v) + (h(X, Y + 1) * (1 - u) + h(X + 1, Y + 1) * u) * v; };
    const make = (tw, th, fn) => { const c = G.mk(Math.round(tw * AT * R), Math.round(th * AT * R)), g = c.getContext('2d'), D = g.createImageData(c.width, c.height); for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const q = fn(x / (AT * R), y / (AT * R), x, y); if (!q) continue; const i = (y * c.width + x) * 4; D.data[i] = q[0]; D.data[i + 1] = q[1]; D.data[i + 2] = q[2]; D.data[i + 3] = q[3] == null ? 255 : q[3]; } g.putImageData(D, 0, 0); return c; };
    const tone = (P, v, x, y) => P[cl(Math.floor(v * (P.length - 1) + (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16), 0, P.length - 1)];
    const ROPE = hex(['#3a2418', '#7a5430', '#b88a4c', '#e6c480']);

    const rope = (tw, th, pts, knots) => { const k = AT * R, L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * k); return make(tw, th, (a, b, x, y) => { let best = 99, at = 0, sd = 0; for (let i = 1; i < pts.length; i++) { const ax = pts[i - 1][0] * k, ay = pts[i - 1][1] * k, ux = pts[i][0] * k - ax, uy = pts[i][1] * k - ay, ll = ux * ux + uy * uy, t = cl(((x - ax) * ux + (y - ay) * uy) / ll, 0, 1), d = Math.hypot(x - ax - ux * t, y - ay - uy * t); if (d < best) { best = d; at = L[i - 1] + Math.sqrt(ll) * t; sd = (ux * (y - ay) - uy * (x - ax)) / Math.sqrt(ll); } } const kn = knots && at > 8 && Math.abs(((at + 6) % knots) - knots / 2) < 4 ? 2 : 0, w = 2.6 + kn; if (best > w + 1.2) return null; if (best > w) return ROPE[0]; return ROPE[kn ? (sd > 1.5 ? 3 : sd < -2 ? 1 : 2) : ((at + sd * 1.4) % 7 + 7) % 7 < 1.6 ? 1 : sd > 0.8 ? 3 : 2]; }); };
    if (map === 'valley') {
      const P = hex(['#3c241e', '#5c3a2a', '#805438', '#a47448', '#c4945c', '#dcb47c']), cx = 1.9;
      const sand = make(3.8, 2.9, (a, b, x, y) => {
        const n = vn(a * 5, b * 5, 91), top = b < 0.95, hw = top ? 0.5 + b * 0.22 : 0.71 + 0.95 * Math.sin(cl((b - 0.95) / 0.75, 0, 1) * 1.57), dx = (a - cx) / hw, low = top ? 0 : Math.hypot(dx, (b - 1.15) / 1.35); const e = (top ? Math.abs(dx) : Math.max(Math.abs(dx) * 0.98, low)) + (n - 0.5) * 0.34; if (e > 1 || (e > 0.88 && (BY[(y & 3) * 4 + (x & 3)] / 16) > (1 - e) / 0.12)) return null;
        const st1 = Math.sin(a * 34 + vn(a * 3, b * 2, 92) * 5) * 0.09, rip = Math.sin(low * 24 + n * 4) * 0.07; return tone(P, top ? 0.42 + b * 0.16 + st1 - dx * 0.16 : 0.66 - low * 0.24 + rip - dx * 0.14 + (n - 0.5) * 0.14, x, y); });
      return [{ im: sand, x: 33.6, y: 0 }, { im: rope(1.6, 2, [[0.8, -0.1], [0.76, 0.4], [0.82, 0.9], [0.78, 1.28], [0.9, 1.44], [1.12, 1.46], [1.2, 1.36], [1.06, 1.28], [0.92, 1.36]], 26), x: 34.7, y: 0, rope: 1 }];
    }
    const P = hex(['#4e2c20', '#74442c', '#9a6238', '#bf8448', '#dca45c', '#f0c47e']);
    const sand = make(2.5, 2.7, (a, b, x, y) => {
      const n = vn(a * 4, b * 4, 95), dx = (a - 1.25) / 1.12, e = Math.max(Math.abs(dx), 1 - b / 0.55) + (n - 0.5) * 0.3; if (e > 1 || (e > 0.82 && (BY[(y & 3) * 4 + (x & 3)] / 16) > (1 - e) / 0.18)) return null;
      const w = b * (2.6 + b * 0.5) + dx * dx * 0.9 + n * 0.5, f = w - Math.floor(w); return tone(P, 0.8 - b * 0.2 + (f < 0.16 ? -0.2 : f < 0.34 ? 0.1 : 0.05 - f * 0.12) - Math.max(0, Math.abs(dx) - 0.75) * 0.5 + (n - 0.5) * 0.1, x, y); });
    const W = hex(['#2c1a14', '#5a3824', '#84583a', '#ac7c50', '#d0a472']);
    const peg = make(0.6, 1.2, (a, b, x, y) => { const cx = 0.3, u = (a - cx) / 0.13, sh = Math.hypot((a - 0.36) / 0.22, (b - 1.06) / 0.08); if (b < 1.08 && b > 0.08 && Math.abs(u) < 1) { if (Math.abs(u) > 0.72 || b < 0.12 || b > 1.05) return W[0]; if (b < 0.2) return W[4]; const s = (a * 48 + 0) % 5 < 1 ? -0.15 : 0; return tone(W, 0.62 - u * 0.4 + s, x, y); } return sh < 1 ? [30, 14, 12, 110] : null; });
    return [{ im: sand, x: 12.75, y: 27.3 }, { im: peg, x: 12.2, y: 28.65 }, { im: rope(1.6, 1.4, [[0.3, 0.42], [0.55, 0.46], [0.36, 0.52], [0.56, 0.56], [0.75, 0.74], [1, 0.9], [1.1, 1.15], [1.08, 1.5]], 26), x: 12.2, y: 28.65, rope: 1 }];
  }
  function tanukiPeek(list, st, tx, ty, bx, by, o) {
    const add = (k, x, y, z) => { const F = G.critters.get(k); list.push({ y: by + z, img: F.im, tuft: true, x: bx + x - F.at[0], yy: by + y - F.at[1] }); }, t = (st.t + hash2(tx, ty, 31) * 7) % 7;
    add('tnkLeaf', 1, topOf(o[0]) - o[2] + 1, 0.02);
    if (t > 4 && t < 5.4) add('tnkTail', o[3] - 5, Math.sin(st.t * 9) * 0.5, -0.01);
    if (t > 3.2 && t < 5.8) add(t < 3.32 || t > 5.68 || (t > 4.5 && t < 4.62) ? 'tnkHalf' : t < 3.9 ? 'tnkEyeL' : t < 4.9 ? 'tnkEyeR' : 'tnkEye', 0, -8, 0.03);
  }
  function drawTanuki(st, e, x, y) {
    const cr = (k, f, X, Y, left) => { const F = G.critters.get(k, f), q = v => Math.round(v * R) / R; if (!left) { ctx.drawImage(F.im, q(X) - F.at[0], q(Y) - F.at[1]); return; } ctx.save(); ctx.translate(q(X), q(Y)); ctx.scale(-1, 1); ctx.drawImage(F.im, -F.at[0], -F.at[1]); ctx.restore(); };
    if (e.st < 0.55) { const at = (a, b) => (st.grid[b] || '')[a] || ' ', o = objAt('Q', e.tx, e.ty, at), j = Math.sin(st.t * 70) * 1.2; ctx.drawImage(o[0], x - o[1] + j, y - o[2]); cr('tnkLeaf', 0, x + 1 + j, y + topOf(o[0]) - o[2] + 1); cr('tnkEye', 0, x + j, y - 8); return; }
    const u = e.st - 0.55; if (u < 0.9) { cr('tnkShock', Math.floor(st.t * 12) % 12, x, y - Math.max(0, Math.sin(Math.min(1, u / 0.35) * Math.PI)) * 9); return; }
    cr('tnkRun', Math.floor(st.t * 16) % 8, x, y, e.dir < 0);
  }
  function objAt(c, tx, ty, at) {
    if ((c === 'K' || c === 'o') && G.heights.hidden(MAPD, tx, ty, c)) return null;
    const v = hash2(tx, ty, 77);
    switch (c) {
      case 'T': { const TH = G.terra[MAPD.theme], s = TH && TH.trees ? once('tree_' + MAPD.theme + (v * 6 | 0), () => G.paint.tree(11 + (v * 6 | 0) * 13, false, TH.trees[(v * 6 | 0) % TH.trees.length])) : TH && TH.tree ? once('tree_' + MAPD.theme + (v * 4 | 0), () => G.paint.tree(11 + (v * 4 | 0) * 13, false, TH.tree)) : once('tree' + (v * 4 | 0), () => G.paint.tree(11 + (v * 4 | 0) * 13, false)); return [s, 29 - ((hash2(tx, ty, 78) - 0.5) * 6 | 0), 62, 10, 4, 1]; }
      case 'Y': { const s = once('treeY' + (v * 2 | 0), () => G.paint.tree(77 + (v * 2 | 0) * 7, true)); return [s, 29, 62, 10, 4, 1]; }
      case 'b': { const tm = MAPD.theme, TH = G.terra[tm]; if (TH && TH.bush) return [once('bush_' + tm + (v * 3 | 0), () => G.paint.bush(3 + (v * 3 | 0) * 5, 0, TH.bush)), 15, 23, 11, 4, 0.4]; }
        return [once('bush' + (v * 3 | 0), () => G.paint.bush(3 + (v * 3 | 0) * 5, v * 3 | 0)), 15, 23, 11, 4, 0.4];
      case 'o': case 'Q': { const D = MAPD, ring = (x, y) => { const q = at(x, y); return (q === 'o' || q === 'Q') && !G.heights.hidden(D, x, y, 'o'); };
        if (D.heights && (ring(tx - 1, ty) || ring(tx + 1, ty) || ring(tx, ty - 1) || ring(tx, ty + 1))) return [G.heights.menhir(hash2(tx, ty, 78) * 7 | 0, G.terra[D.theme], D.theme, !ring(tx, ty - 1) && [2, 3, 4, 5, 6].some(k => ring(tx, ty - k) || 'vaMm'.includes(at(tx, ty - k) || ' '))), 15 + (hash2(tx, ty, 79) - 0.5) * 5, 41 + hash2(tx, ty, 80) * 5, 11, 4]; }
        if (SNOWMAP) return [once('srock' + (v * 3 | 0), () => G.paint.rock(4 + (v * 3 | 0) * 5, null, SNOWC)), 14, 19, 11, 4];
        { const tm = MAPD.theme, TH = G.terra[tm] || G.halls[tm]; if (TH && TH.rock) return [once('rock_' + tm + (v * 5 | 0), () => G.paint.rock(4 + (v * 5 | 0) * 5, TH.rock)), 14 + (at(tx + 1, ty) === 'S' ? 6 : at(tx - 1, ty) === 'S' ? -6 : at(tx + 1, ty - 1) === 'S' ? 3 : at(tx - 1, ty - 1) === 'S' ? -3 : 0), 19, 11, 4]; }
        return [once('rock' + (v * 3 | 0), () => G.paint.rock(4 + (v * 3 | 0) * 5)), 14, 19, 11, 4];
      case 'E': { const TH = G.terra[MAPD.theme]; if (TH && TH.pine) return [once('pineN' + (v * 4 | 0), () => G.paint.pine(7 + (v * 4 | 0) * 5, TH.pine, TH.pal.grass)), 22, 64, 12, 4, 1]; }
        return [once('pine' + (v * 3 | 0), () => pine(7 + (v * 3 | 0) * 5)), 20, 62, 13, 4];
      case 'I': return [once('iceblock', iceBlock), 12, 27, 0, 0];
      case 'v': return [once('crack', crackRock), 15, 24, 12, 4];
      case 'j': case 'J': return [once('sw' + c, () => switchPost(c === 'J')), 10, 29, 8, 3];
      case 'L': return [once('lantern', lantern), 9, 42, 6, 2];
      case 'f': return [once('fence', fence), 13, 21, 0, 0];
      case 'G': { const tm = MAPD.theme, TH = G.terra[tm]; if (TH) return [once('tomb_' + tm + (v * 4 | 0), () => G.paint.tomb(v * 4 | 0, G.terra.grave.rock, TH.pal.grass)), 17, 34, 11, 3]; }
        return [once('grave' + (v * 2 | 0), () => grave(v * 2 | 0)), 11, 24, 9, 3];
      case 'X': { const f = at(tx - 1, ty) === 'X' ? -2 : at(tx + 1, ty) === 'X' ? 2 : 0; return [once('lion' + f, () => lion(f)), 15, 32, 13, 4]; }
      case 'B': { const TH = G.terra[MAPD.theme]; if (TH && TH.bamboo) return [once('bambooN' + (v * 5 | 0), () => G.paint.bamboo(90 + (v * 5 | 0) * 7, TH.bamboo)), 19 - ((hash2(tx, ty, 78) - 0.5) * 6 | 0), 78, 11, 3, 0.4]; }
        return [once('bamboo' + (v * 3 | 0), () => bamboo(90 + (v * 3 | 0))), 17, 76, 12, 3];
      case 'c': return [once('counter', counter), 13, 23, 0, 0];
      case 'K': { const tm = MAPD.theme, TH = G.terra[tm]; if (TH && TH.dead) { const i = v * 5 | 0, sm = 'oQG'.includes(at(tx, ty - 1) || ' ') || 'oQG'.includes(at(tx, ty - 2) || ' '); return [once('dead_' + tm + i + sm, () => G.paint.deadTree(140 + i * 13, TH.dead, sm)), 30 - ((hash2(tx, ty, 78) - 0.5) * 8 | 0), 60, 8, 3, 0.35]; } }
        return [once('dead' + (v * 3 | 0), () => deadTree(140 + (v * 3 | 0) * 13)), 18, 46, 9, 3];
      case 'z': return [once('barricade', barricade), 12, 27, 0, 0];
      case 'U': return [G.spr.brazierU, 10, 29, 8, 3];
      case 'V': return [G.spr.brazierV[Math.floor(NOW * 7 + tx * 0.7) % 2], 10, 29, 8, 3];
      case 'M': case 'a': return G.mistAt(c, tx, ty, at, NOW);
      case 'Z': return [G.spr.slab, 12, 24, 0, 0];
      case '4': { if (at(tx, ty - 1) === '4') return null; const f = Math.floor(NOW * 8) % 4; return [G.spr.wheel[G.st.flags['rev_' + G.st.map] ? 3 - f : f], 16, 22, 0, 0]; }
      case '1': return [G.spr.shootTile, 10, 22, 8, 2];
      case '3': return [G.spr.rootClump, 13, 37, 12, 3];
      case '8': case '9': return [G.spr.crystal[c === '9' ? 1 : 0], 10, 33, 10, 3];
      case '*': return [G.spr.source[Math.floor(NOW * 3 + tx) % 2], 24, 31, 0, 0];
      case '-': return [G.spr.source[2], 24, 31, 0, 0];
      case '(': return [G.spr.bigshroom, 9, 31, 10, 3];
      case '@': { const rv = G.st && G.st.flags['rev_' + G.st.map] ? -1 : 1, f = ((Math.floor(NOW * 7) * rv) % 4 + 4) % 4; return [G.spr.mill[f], 20, 63, 15, 4]; }
      case 'A': return dune(tx, ty, at);
      case 'C': return [G.spr.cactus[v * 2 | 0], 11, 33, 8, 3];
      case 'x': return [G.spr.pillar[v * 2 | 0], 9, 35, 9, 3];
      case 'e': return [G.spr.post[0], 8, 33, 7, 3];
      case 'g': return [G.spr.post[1 + (Math.floor(NOW * 8 + tx) % 2)], 8, 33, 7, 3];
      case 'm': return [G.spr.tgate[Math.floor(NOW * 3 + tx * 0.7) % 3 === 0 ? 1 : 0], 12, 27, 0, 0];
      case '%': return [G.spr.gearblade[Math.floor(NOW * 12 + tx) % 2], 12, 27, 0, 0];
      case '$': return [G.spr.crate, 12, 23, 11, 3];
      case '|': return [G.spr.chimney, 10, 41, 9, 3];
      case 'n': case 'N': case 'q': case '!': case '?': case '/': {
        const nx = (a, b) => (!MAPD.dungeon || Math.floor(a / 20) === Math.floor(b / 20)) && at(a, ty) === c;  const [dx, dy] = G.doorOf ? G.doorOf(tx, ty) : [tx, ty]; const ring = '?/'.includes(c) ? Math.max(0, (MAPD.gears || []).findIndex(g => [...(g.on || []), ...(g.off || [])].some(q => q[0] === dx && q[1] === dy))) : 0;
        if (nx(tx - 1, tx) || nx(tx + 1, tx)) { if (nx(tx - 1, tx)) return null; return [once('door' + c + ring, () => door(c, false, ring)), 12, 25, 0, 0]; }
        if (at(tx, ty - 1) === c) return null; return [once('doorV' + c + ring, () => door(c, true, ring)), 14, 21, 0, 0];
      }
      case '`': { const gs = MAPD.gears || [], i = Math.max(0, gs.findIndex(g => g.lever[0] === tx && g.lever[1] === ty)); return [G.spr.lever[i % 2][G.gearOn && G.gearOn(i) ? 1 : 0], 16, 37, 13, 4]; }
    }
    return null;
  }
  function flatAt(c, tx, ty, at) {
    switch (c) {
      case '=': { const cap = (at(tx, ty - 1) === '=' ? 0 : 0) | (at(tx - 1, ty) === '=' ? 0 : 1) | (at(tx + 1, ty) === '=' ? 0 : 2); return once('bridge' + cap, () => bridgeTile(cap)); }
      case 'S': case 'u': return G.stairArt(MAPD, c, tx, ty, at);
      case 'Z': { const e = (MAPD.exits || []).find(q => q.x === tx && q.y === ty && q.tile === 'S'); return e ? G.stairArt(MAPD, 'S', tx, ty, at) : null; }
      case 's': return once('stump', stump);
      case '[': case ']': return once('lift' + c, () => liftTile(c === ']'));
      case '2': return G.spr.shootCut;
      case '^': return once('rug', rug);
      case 'o': case 'i': case '7': {
        const ic = (x, y) => { const q = at(x, y); return q === 'i' || q === '7' || (q === 'o' && (at(x - 1, y) === 'i') + (at(x + 1, y) === 'i') + (at(x, y - 1) === 'i') + (at(x, y + 1) === 'i') >= 2); };
        if (!ic(tx, ty)) return null; { const md = MAPD, TH = G.terra[md.theme]; if (TH && TH.ice && 'io'.includes(md.base[ty][tx])) return null; }
        const m = (ic(tx, ty - 1) ? 0 : 1) | (ic(tx, ty + 1) ? 0 : 2) | (ic(tx - 1, ty) ? 0 : 4) | (ic(tx + 1, ty) ? 0 : 8), u = tx & 7, w = ty & 7; return once('ice' + m + '_' + u + w, () => iceTile(m, u, w));
      }
    }
    return null;
  }


  const shadowCache = {};

  function shadow(rx, ry) {
    const k = rx + ',' + ry; if (shadowCache[k]) return shadowCache[k];
    const W = (rx * 2 + 1) * R, H = (ry * 2 + 1) * R, a = new Art(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = ((x + 0.5) / R - rx - 0.5) / (rx + 0.5), v = ((y + 0.5) / R - ry - 0.5) / (ry + 0.5), r2 = u * u + v * v;
      if (r2 <= 1) a.px(x, y, [18, 22, 44], r2 < 0.45 ? 110 : r2 < 0.8 ? 86 : 64);
    }
    return (shadowCache[k] = G.hd(a.canvas(), R));
  }


  const FP = 1 / R, snap = v => Math.round(v * R) / R;
  function dot(x, y, w, h, c) { if (c) ctx.fillStyle = c; ctx.fillRect(snap(x), snap(y), Math.max(FP, snap(w)), Math.max(FP, snap(h))); }

  function disc(cx, cy, r, c) {
    r = snap(r); if (r < FP) return; cx = snap(cx); cy = snap(cy); if (c) ctx.fillStyle = c;
    for (let yy = -r; yy < r - 1e-6; yy += FP) { const m = yy + FP / 2, w = snap(Math.sqrt(Math.max(0, r * r - m * m))); if (w > 0) ctx.fillRect(cx - w, cy + yy, w * 2, FP); }
  }

  function cluster(list, rim, body, hi) {
    for (const [x, y, r] of list) disc(x, y, r, rim);
    for (const [x, y, r] of list) disc(x - FP, y - FP, r - FP, body);
    if (hi) for (const [x, y, r] of list) if (r >= 2.5) disc(x - r * 0.38, y - r * 0.42, r * 0.32, hi);
  }

  function twinkle(x, y, len, core, ray) {
    x = snap(x); y = snap(y); len = snap(len);
    if (len > 0) { ctx.fillStyle = ray; ctx.fillRect(x - len, y, len * 2 + FP, FP); ctx.fillRect(x, y - len, FP, len * 2 + FP); }
    ctx.fillStyle = core; ctx.fillRect(x - FP, y, FP * 3, FP); ctx.fillRect(x, y - FP, FP, FP * 3);
  }

  function chip(x, y, w, h, C) { x = snap(x); y = snap(y); w = Math.max(FP * 2, snap(w)); h = Math.max(FP * 2, snap(h)); dot(x, y, w, h, C[1]); dot(x, y, w - FP, FP, C[2]); dot(x + FP, y + h - FP, w - FP, FP, C[0]); }

  function streak(x, y, a, len, head, tail) { const n = Math.max(1, Math.round(len * R)); for (let i = 0; i < n; i++) { const s = i * FP; dot(x + Math.cos(a) * s, y + Math.sin(a) * s, FP, FP, i > n * 0.55 ? head : tail); } }

  const parts = [];


  function rainSplash(st, wet, at, camX, camY) {
    const n = Math.round(70 * wet), P = 0.42;
    for (let i = 0; i < n; i++) {
      const u = st.t / P + i * 0.618, slot = Math.floor(u), age = u - slot;
      const sx = hash2(slot, i, 91) * (VW + 20) - 10, sy = hash2(slot, i, 92) * (VH + 20) - 10, c = at(Math.floor((sx + camX) / AT), Math.floor((sy + camY) / AT));
      if ((c === '#' || c === 'K') && G.heights.drop(G.maps[st.map], Math.floor((sx + camX) / AT), Math.floor((sy + camY) / AT))) continue;
      if ('~=rt'.includes(c || '#')) {
        ctx.globalAlpha = (1 - age) * 0.8; ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = FP * 2; ctx.beginPath(); ctx.ellipse(snap(sx), snap(sy), 1.5 + age * 8, 0.8 + age * 3.4, 0, 0, 6.29); ctx.stroke();
        if (age > 0.3) { ctx.globalAlpha = (1 - age) * 0.5; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(snap(sx), snap(sy), (age - 0.3) * 8, (age - 0.3) * 3.4, 0, 0, 6.29); ctx.stroke(); }
      } else if (age < 0.5) {
        const k = age / 0.5; ctx.globalAlpha = (1 - k) * 0.85; ctx.strokeStyle = '#e4f0ff'; ctx.lineWidth = FP * 2; ctx.beginPath(); ctx.ellipse(snap(sx), snap(sy), 1 + k * 3, 0.5 + k * 1.2, 0, 0, 6.29); ctx.stroke();
        dot(sx - 1 - k * 2, sy - 1 - k * 3 + k * k * 3, FP * 2, FP * 2, '#f0f8ff'); dot(sx + 1 + k * 2, sy - 1 - k * 2.4 + k * k * 2.4, FP * 2, FP * 2, '#f0f8ff');
      }
    }
    ctx.globalAlpha = 1;
  }

  function rainFx(st, wet, camX, camY) {
    ctx.fillStyle = `rgba(18,26,56,${0.36 * wet})`; ctx.fillRect(0, 0, VW, VH);
    const n = Math.round(170 * wet);
    for (const [far, col, sp, len] of [[1, 'rgba(190,208,240,0.5)', 260, 10], [0, 'rgba(232,240,255,0.78)', 380, 17]]) {
      ctx.strokeStyle = col; ctx.lineWidth = far ? FP : FP * 2; ctx.beginPath();
      for (let i = far; i < n; i += 2) {
        const v = sp * (0.85 + hash2(i, 0, 93) * 0.3), x0 = hash2(i, 1, 93) * VW, y0 = hash2(i, 2, 93) * VH;
        let x = x0 - st.t * v * 0.26 - camX * (far ? 0.1 : 0.25), y = y0 + st.t * v - camY * (far ? 0.1 : 0.25);
        x = snap(((x % VW) + VW) % VW) + FP / 2; y = snap(((y % VH) + VH) % VH);
        ctx.moveTo(x, y); ctx.lineTo(x - len * 0.26, y + len);
      }
      ctx.stroke();
    }
  }
  function particles(st, kind, camX, camY) {
    if (!kind) return;
    while (parts.length < 26) parts.push({ x: Math.random() * VW, y: Math.random() * VH, p: Math.random() * 6.28, s: 0.6 + Math.random() * 0.8 });
    if (kind === 'rain') {
      const seg = (c, a, b) => { ctx.strokeStyle = c; ctx.lineWidth = FP; ctx.beginPath(); parts.forEach((q, i) => { const t = st.t * (0.9 + q.s * 0.3); let x = q.x - t * 90 - camX * 0.2 + i * 37, y = q.y + t * 300 - camY * 0.2; x = ((x % VW) + VW) % VW; y = ((y % VH) + VH) % VH; x = snap(x) + FP / 2; y = snap(y); ctx.moveTo(x - 4 * a, y + 13 * a); ctx.lineTo(x - 4 * b, y + 13 * b); }); ctx.stroke(); };
      seg('rgba(190,210,240,0.42)', 0, 0.75); seg('rgba(235,242,255,0.7)', 0.75, 1); return;
    }
    if (kind === 'bubble') {
      parts.forEach((q, i) => {
        const t = st.t * q.s; let x = q.x + Math.sin(t * 2.2 + q.p) * 4 - camX * 0.1, y = q.y - t * 22 - camY * 0.1;
        x = snap(((x % VW) + VW) % VW); y = snap(((y % VH) + VH) % VH); const big = i % 4 === 0;
        ctx.globalAlpha = 0.55; ctx.strokeStyle = '#c8f4ff'; ctx.lineWidth = FP; ctx.beginPath(); ctx.arc(x, y, big ? 2.5 : 1.5, 0, 6.29); ctx.stroke();
        ctx.globalAlpha = 0.9; dot(x - (big ? 1 : 0.5), y - (big ? 1 : 0.5), FP, FP, '#ffffff');
      });
      ctx.globalAlpha = 1; return;
    }
    const col = kind === 'petal' ? ['#ffb4c8', '#fff0f4', '#ff90b0'] : kind === 'leaf' ? ['#9ad860', '#6ab040', '#c8e890'] : kind === 'ember' ? ['#ffb040', '#ff7020', '#ffe080'] : kind === 'spirit' ? ['#8affc8', '#c8ffe8', '#5ad8a8'] : kind === 'snow' ? ['#ffffff', '#e8f2ff', '#d0e4f8'] : kind === 'sand' ? ['#f0d8a0', '#d8b070', '#fff0c8'] : kind === 'spore' ? ['#c8f080', '#a8d060', '#d8b0f0'] : kind === 'gleam' ? ['#fff0b0', '#ffe066', '#ffffff'] : ['#fff6d8', '#e8e0ff'];
    const ember = kind === 'ember' || kind === 'spirit' || kind === 'spore' || kind === 'gleam', snow = kind === 'snow', sand = kind === 'sand', leafy = kind === 'leaf' || kind === 'petal';
    const core = kind === 'ember' ? '#fff4c0' : kind === 'spirit' ? '#f0fff8' : kind === 'spore' ? '#f4ffd8' : '#ffffff';
    parts.forEach((q, i) => {
      const t = st.t * q.s;
      let x = q.x + t * (kind === 'dust' ? 3 : ember ? 4 : snow ? 5 : sand ? 60 : 14) + Math.sin(t * 1.7 + q.p) * (snow ? 10 : 6) - camX * 0.15, y = q.y + t * (kind === 'dust' ? -2 : ember ? -16 : snow ? 13 : sand ? 4 : 9) + Math.cos(t * 1.3 + q.p) * 3 - camY * 0.15;
      x = snap(((x % VW) + VW) % VW); y = snap(((y % VH) + VH) % VH);
      ctx.globalAlpha = kind === 'dust' ? 0.35 + Math.sin(t * 2 + q.p) * 0.25 : ember ? 0.5 + Math.sin(t * 4 + q.p) * 0.4 : 0.9;
      if (snow) {
        ctx.globalAlpha = 0.85;
        if (i % 3 === 0) { const c = col[2]; dot(x - 2, y, 4 + FP, FP, c); dot(x, y - 2, FP, 4 + FP, c); for (const [a, b] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) dot(x + a, y + b, FP, FP, c); dot(x - FP, y - FP, FP * 3, FP * 3, '#ffffff'); }
        else { disc(x + 1, y + 1, 1, col[i % 2]); dot(x + 1, y + 1.5, FP, FP, col[2]); }
        return;
      }
      if (sand) { ctx.globalAlpha = 0.55 + Math.sin(t * 3 + q.p) * 0.2; const L = i % 3 ? 3 : 5; dot(x, y, L, FP, col[i % 3]); dot(x + L - 1, y, 1, FP, col[2]); if (i % 2) dot(x + 1, y + FP, L - 2, FP, col[1]); return; }
      if (leafy) {
        const s = Math.sin(t * 3 + q.p), c = col[i % 3], d = kind === 'leaf' ? '#3e7a34' : '#e07098';
        if (s > 0.35) { dot(x, y + FP, 3, 1, c); dot(x + FP, y, 2, FP, c); dot(x + FP, y + FP, 2, FP, col[2] === c ? col[0] : col[2]); dot(x + 2, y + 1 + FP, 1, FP, d); }
        else if (s > -0.35) { dot(x + FP, y, 1, 2, c); dot(x + FP, y, FP, 1, col[2] === c ? col[0] : col[2]); dot(x + 1, y + 1 + FP, FP, FP, d); }
        else { dot(x, y, 2.5, 1, c); dot(x + FP, y + 1, 2, FP, d); }
        return;
      }
      if (ember) {
        const c = col[i % col.length]; ctx.globalAlpha *= 0.55; dot(x - FP, y, FP * 4, FP * 2, c); dot(x, y - FP, FP * 2, FP * 4, c);
        ctx.globalAlpha = Math.min(1, ctx.globalAlpha / 0.55); dot(x, y, FP * 2, FP * 2, Math.sin(t * 4 + q.p) > 0.3 ? core : c); return;
      }
      ctx.fillStyle = col[i % col.length]; dot(x, y, kind === 'dust' ? 1 : 1.5, FP * 2); if (kind !== 'dust' && Math.sin(t * 3 + q.p) > 0) dot(x + 1, y + 1, FP, FP);
    });
    ctx.globalAlpha = 1;
  }



  function skyBack(st, camX, camY) {
    const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#5a78d0'); g.addColorStop(0.6, '#9ab4ec'); g.addColorStop(1, '#d4e0fa');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 9; i++) {
      const L = i % 3, sp = 0.2 + L * 0.12, im = skyCloud(i % 4), z = [0.5, 1, 1][L], w = 230 * z, h = 110 * z, X = ((i * 173 + st.t * (3 + L * 3) - camX * sp) % (VW + 300) + VW + 300) % (VW + 300) - 290, Y = ((i * 97 - camY * sp) % (VH + 140) + VH + 140) % (VH + 140) - 125;
      ctx.globalAlpha = [0.4, 0.6, 0.85][L]; ctx.drawImage(im, Math.round(X * R) / R, Math.round(Y * R) / R, w, h);
    }
    ctx.globalAlpha = 1;
  }
  const SKYC = [];
  const skyCloud = n => SKYC[n] || drain(skyCloudG(n));
  function* skyCloudG(n) {
    if (SKYC[n]) return SKYC[n]; const W = 460, H = 220, c = G.mk(W, H), g = c.getContext('2d'), I = g.createImageData(W, H), B = [], CL = [[178, 190, 232], [198, 208, 242], [218, 226, 250], [236, 241, 255], [255, 255, 255]];
    for (let i = 0; i < 16; i++) { const u = (i + 0.5) / 16 * 2 - 1, k = 1 - u * u; B.push([W / 2 + u * W * 0.4, H * 0.66 - k * hash2(i, n, 401) * H * 0.36, 20 + k * (26 + hash2(i, n, 402) * 26)]); }
    for (let y = 0; y < H; y++, yield) for (let x = 0; x < W; x++) {
      let d = 0, s = 0, best = -9; for (const [a, b, r] of B) { const q = 1 - Math.hypot(x - a, (y - b) * 1.15) / r; if (q > 0) d += q; if (q > best) { best = q; s = -(y - b) / r * 0.5 - (x - a) / r * 0.2; } }
      if (!d) continue; d += (vnoise(x / 16, y / 12, 403 + n) - 0.5) * 0.5 * Math.min(1, d * 3); const a = Math.min(1, Math.max(0, d * 2.6)) * Math.min(1, Math.max(0, (H * 0.86 - y) / 46)); if (a <= 0.02) continue;
      const v = 0.62 + s * 0.6 - (y / H - 0.45) * 0.5 + (vnoise(x / 20, y / 14, 409 + n) - 0.5) * 0.3, C = CL[Math.max(0, Math.min(4, Math.floor(v * 5 + (hash2(x >> 1, y >> 1, 3) - 0.5) * 0.5)))], i = (y * W + x) * 4; I.data[i] = C[0]; I.data[i + 1] = C[1]; I.data[i + 2] = C[2]; I.data[i + 3] = Math.round(a * 6) / 6 * 255;
    }
    g.putImageData(I, 0, 0); return (SKYC[n] = c);
  }

  const PHASE = [0, 1].map(v => {
    const N = AT * R, a = new Art(N, N), CL = ramp('#eef0fc', 5, 0.22);
    for (const [x, y, r] of v ? [[6, 8, 6.5], [16, 7, 7], [9, 16, 7], [18, 16, 6], [12, 12, 8]] : [[7, 7, 7], [17, 9, 6.5], [6, 17, 6], [16, 17, 7], [12, 12, 8]]) a.ball(x * R, y * R, r * R, r * 0.9 * R, CL, { lift: 0.12 });
    for (let x = 0; x < N; x++) for (let y = N - 1; y >= 0; y--) if (a.has(x, y)) { a.px(x, y, rgb('#b8b4d8')); for (let k = 1; k < R + 1; k++) if (y - k >= 0 && a.has(x, y - k)) a.px(x, y - k, rgb(k < R ? '#c2bee0' : '#ccc8e6')); break; }
    return G.hd(a.canvas(), R);
  });


  const DIRS = [[0, 1], [0, -1], [-1, 0], [1, 0]];
  const ENTGLOW = { wisp: [46, [90, 200, 255], 0.8], lanternghost: [58, [120, 255, 200], 0.8], magma: [46, [255, 120, 50], 0.7], firebat: [40, [255, 130, 60], 0.6], salamander: [40, [255, 120, 50], 0.5], ballspark: [46, [150, 210, 255], 0.8], stormlet: [36, [160, 200, 255], 0.5], boltkid: [34, [170, 210, 255], 0.4], tbird: [36, [255, 240, 140], 0.4], shroom: [36, [200, 120, 255], 0.5], icecrystal: [40, [150, 220, 255], 0.5], jelly: [34, [140, 220, 255], 0.5] },
    SHOTGLOW = { flame: [84, [255, 150, 70], 0.9], fire: [84, [255, 150, 70], 0.9], ghostfire: [64, [120, 230, 255], 0.8], crescent: [84, [255, 200, 100], 0.8], ray: [60, [255, 230, 150], 0.7], zap: [70, [160, 210, 255], 0.8], ice: [60, [150, 220, 255], 0.7], iceShot: [80, [150, 220, 255], 0.8], iceShard: [44, [150, 220, 255], 0.5], bolt: [64, [110, 190, 255], 0.6], gbolt: [60, [190, 110, 255], 0.8], pureShot: [70, [180, 250, 255], 0.7], sparkShot: [56, [160, 210, 255], 0.8], poisonShot: [44, [170, 230, 80], 0.5], bubble: [40, [160, 235, 90], 0.45], leafdart: [36, [150, 240, 110], 0.4] }, CYANGLOW = [96, 226, 255];

  function inShade(M, at, k, px, py) {
    for (const h of M.houses) { const v = (py - (h.y1 + 1) * AT + 3) / k[1], H = (h.y1 - h.y0 + 1) * AT * 0.72, x = px - v * k[0]; if (v > 0 && v < H && x > h.x0 * AT && x < (h.x1 + 1) * AT) return true; }
    const qx = px - 40 * k[0], qy = py - 40 * k[1], tx = Math.floor(qx / AT), ty = Math.floor(qy / AT);
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = at(tx + i, ty + j); if ((c === 'T' || c === 'Y') && ((qx - (tx + i) * AT - 12) / 20) ** 2 + ((qy - (ty + j) * AT - 21) / 6) ** 2 < 1) return true; }
    return false;
  }
  const CASTS = { npc: 1, pet: 1, stall: 1, sign: 1, chest: 1, pot: 1, block: 1, sentry: 1, board: 1, altar: 1, lampstand: 1, station: 1, gather: 1, camel: 1, wolfcub: 1, pup: 1, wind: 1, icespring: 1, runlamp: 1 }, NOCAST = { carp: 1, turret: 1, sandworm: 1, twister: 1, ghosthand: 1, mirage: 1, leech: 1 };
  function draw(st, opt) {
    opt = opt || {};
    const M = liveMap(st), grid = st.grid, mw = st.mw, mh = st.mh, indoor = !!G.maps[st.map].indoor;
    MAPD = G.maps[st.map]; const theme = MAPD.theme; SNOWMAP = theme === 'snow'; NOW = st.t;
    const at = (x, y) => x >= 0 && y >= 0 && x < mw && y < mh ? grid[y][x] : null;

    const camX = Math.round(st.cam.x * K * R) / R, camY = Math.round(st.cam.y * K * R) / R, A = v => Math.round(v * K);
    bctx.setTransform(R, 0, 0, R, 0, 0); bctx.imageSmoothingEnabled = false; bctx.globalAlpha = 1; bctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0c0a12'; ctx.fillRect(0, 0, VW, VH);
    if (G.maps[st.map].sky) skyBack(st, camX, camY);
    if (G.maps[st.map].heights && G.maps[st.map].heights.abyss) G.heights.back(ctx, st, camX, camY, G.maps[st.map], G.terra[theme]);
    const x0 = Math.floor(camX / AT), y0 = Math.floor(camY / AT), x1 = x0 + Math.ceil(VW / AT), y1 = y0 + Math.ceil(VH / AT);

    const dry = LIVE.wait && LIVE.dr, wat = dry ? (x, y) => dry[x + ',' + y] || at(x, y) : at;
    const wf = Math.floor(st.t * 3) % 4, lavaMap = !!G.maps[st.map].lava, lf = Math.floor(st.t * 1.6) % 4;
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = wat(tx, ty);
      if (c === 'l' || (c === '=' && lavaMap)) { ctx.drawImage(LAVA[lf], (tx * AT) % 96, (ty * AT) % 96, AT, AT, tx * AT - camX, ty * AT - camY, AT, AT); continue; }
      if (c === '6') { coolRock(tx, ty, tx * AT - camX, ty * AT - camY); continue; }
      if (c === 'p' || c === '&') foulTile(ctx, c, tx, ty, camX, camY, wf);
    }
    const WV = { x0, y0, x1, y1, camX, camY, t: st.t }, md1 = G.maps[st.map];
    G.water.surface(ctx, wat, WV, c => c && '~rt4'.includes(c) || (c === '=' && !lavaMap), indoor ? null : md1.flow, M.shore);
    G.water.clean(ctx, at, WV, st.map, st.grid, POISON, wf);

    ctx.drawImage(M.ground, -camX, -camY); drainFade(st, M, camX, camY, x0, y0, x1, y1, wf);
    if (M.foam) { const F = (i, a) => { if (a > 0.02) { ctx.globalAlpha = a; ctx.drawImage(M.foam.imgs[i], M.foam.x - camX, M.foam.y - camY); } }; F(0, 0.85); F(1, 0.8 * Math.max(0, Math.sin(st.t * 1.5))); F(2, 0.55 * Math.max(0, Math.sin(st.t * 1.5 - 1))); ctx.globalAlpha = 1; }
    for (let ty = y0 - 1; ty <= y1 + 3; ty++) for (let tx = x0 - 2; tx <= x1 + 2; tx++) { const f = flatAt(at(tx, ty), tx, ty, at); if (f) ctx.drawImage(f, tx * AT - camX + (f.ax !== undefined ? -f.ax : (AT - G.iw(f)) >> 1), ty * AT - camY + (f.ay !== undefined ? -f.ay : (AT - G.ih(f)) >> 1)); }

    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (at(tx, ty) !== '0') continue; const X = tx * AT - camX, Y = ty * AT - camY, o = (a, b) => at(a, b) === '0';
      ctx.fillStyle = '#06050a'; ctx.fillRect(X, Y, AT, AT);
      if (!o(tx, ty - 1)) { const h = Math.round(AT * 0.34); ctx.fillStyle = '#24202c'; ctx.fillRect(X, Y, AT, h); ctx.fillStyle = '#16131c'; ctx.fillRect(X, Y + h - K, AT, K); ctx.fillStyle = '#4a4454'; ctx.fillRect(X, Y, AT, K); for (let i = 0; i < 3; i++) { ctx.fillStyle = '#1c1924'; ctx.fillRect(X + Math.round(AT * (0.2 + i * 0.3)), Y + K, K, h - 2 * K); } }
      ctx.fillStyle = '#5a5464'; if (!o(tx - 1, ty)) ctx.fillRect(X, Y, K, AT); if (!o(tx + 1, ty)) ctx.fillRect(X + AT - K, Y, K, AT); if (!o(tx, ty + 1)) { ctx.fillRect(X, Y + AT - K, AT, K); ctx.fillStyle = '#7a7486'; ctx.fillRect(X, Y + AT - K, AT, Math.max(1, K >> 1)); }
    }
    const DEC = decorOf(st.map); for (const f of DEC.flat) ctx.drawImage(f.img, f.x - camX, f.y - camY);
    for (const e of st.ents) if (e.type === 'prop' && !e.dead) { const q = propOf(e); if (q.flat) ctx.drawImage(q.img, q.x - camX, q.y - camY); }
    if (G.maps[st.map].fishSpot === 'pond') for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (at(tx, ty) !== '~' || hash2(tx, ty, 57) < 0.42) continue; if (at(tx - 1, ty) !== '~' && at(tx + 1, ty) !== '~') continue; const im = once('lily' + (hash2(tx, ty, 58) * 3 | 0), () => lily(hash2(tx, ty, 58) * 3 | 0)), up = at(tx, ty - 1) !== '~' ? 9 : 2, dn = at(tx, ty + 1) !== '~' ? 6 : 1, lf = at(tx - 1, ty) !== '~' ? 6 : 0;
      ctx.drawImage(im, tx * AT - camX + lf + Math.round((hash2(tx, ty, 59) * (AT - 18 - lf) + Math.sin(st.t * 0.8 + tx) * 0.8) * R) / R, ty * AT - camY + up + Math.round((hash2(tx, ty, 60) * (AT - 12 - up - dn)) * R) / R);
    }
    if (theme === 'water') caustics(st.t, camX, camY);
    const wet = st.rain || 0; if (wet > 0.02) rainSplash(st, wet, at, camX, camY);
    if (G.maps[st.map].gallery && !st.mini && G.spr.lantern) { const im = G.spr.lantern; for (const lx of [60, 160, 250]) ctx.drawImage(im, A(lx - 6) - camX, A(32) - camY, G.iw(im) * K, G.ih(im) * K); }
    G.water.rapids(ctx, at, WV, G.flowAt, M.beds); if (theme === 'water' || theme === 'ruin') G.water.falls(ctx, M.falls || (M.falls = G.water.fallSpots(md1.base, mw, mh)), WV); if (!opt.noPlayer) G.water.wake(ctx, st, at, WV);
    if (st.quick) drawQuick(st, at, camX, camY, wf);

    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (at(tx, ty) !== ':') continue; const X = tx * AT - camX, Y = ty * AT - camY, ph = G.phaseT(st.t, tx, ty);
      if (ph < 2.6) { const warn = ph > 2.0, fade = ph < 0.25 ? ph / 0.25 : 1; ctx.globalAlpha = fade * (warn ? (Math.floor(st.t * 14) % 2 ? 0.45 : 0.95) : 1); ctx.drawImage(PHASE[(tx + ty) & 1], X, Y); ctx.globalAlpha = 1; }
      else { const k = (ph - 2.6) / 1.4; ctx.strokeStyle = `rgba(240,244,255,${0.16 + k * 0.3})`; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.strokeRect(X + 2.5, Y + 2.5, AT - 5, AT - 5); ctx.setLineDash([]); }
    }
    if (G.games) G.games.under(ctx, PHASE, K, camX, camY);

    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (at(tx, ty) !== '5') continue; const X = tx * AT - camX, Y = ty * AT - camY, [s, k] = G.tideAt(tx, ty), r = hash2(tx, ty, 91);
      ctx.fillStyle = 'rgba(30,12,8,0.42)'; ctx.fillRect(X, Y, AT, AT);
      ctx.fillStyle = s === 1 ? `rgba(255,${90 + k * 60 | 0},30,${0.25 + k * 0.55})` : 'rgba(200,60,20,0.35)';
      for (let i = 0; i < 3; i++) { const a = hash2(tx, ty, 101 + i), b = hash2(tx, ty, 111 + i), L = 3 + (hash2(tx, ty, 121 + i) * 7 | 0), cx = X + 2 + (a * (AT - 6) | 0), cy = Y + 2 + (b * (AT - 6) | 0);
        if (hash2(tx, ty, 131 + i) < 0.5) { ctx.fillRect(cx, cy, Math.min(L, X + AT - cx), 1); ctx.fillRect(cx + (L >> 1), cy + 1, Math.min(3, X + AT - cx), 1); } else { ctx.fillRect(cx, cy, 1, Math.min(L, Y + AT - cy)); ctx.fillRect(cx + 1, cy + (L >> 1), 1, Math.min(3, Y + AT - cy - (L >> 1))); } }
      if (s === 1) {
        ctx.fillStyle = `rgba(255,110,30,${k * 0.4 * (k > 0.75 && Math.floor(st.t * 14) % 2 ? 0.5 : 1)})`; ctx.fillRect(X, Y, AT, AT);
        const b = (st.t * 2.4 + r) % 1, bx = X + 4 + (hash2(tx, ty, 92 + Math.floor(st.t * 2.4 + r)) * (AT - 8) | 0), by = Y + 4 + (hash2(tx, ty, 93 + Math.floor(st.t * 2.4 + r)) * (AT - 8) | 0);
        ctx.fillStyle = `rgba(255,220,120,${(1 - b) * k})`; ctx.fillRect(bx - 1, by - 1, 3 + (b * 3 | 0), 3 + (b * 3 | 0));
      } else if (s === 2) { const a = Math.min(1, k * 8, (1 - k) * 5); ctx.globalAlpha = Math.max(0.35, a); ctx.drawImage(LAVA[lf], (tx * AT) % 96, (ty * AT) % 96, AT, AT, X, Y, AT, AT); ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,140,50,0.12)'; ctx.fillRect(X, Y, AT, AT); }
    }

    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (at(tx, ty) !== '7') continue; const X = tx * AT - camX, Y = ty * AT - camY, r = hash2(tx, ty, 141);
      ctx.fillStyle = 'rgba(190,240,255,0.28)'; ctx.fillRect(X, Y, AT, AT);
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; const o = (r * 10 | 0);
      for (let i = 0; i < 6; i++) { ctx.fillRect(X + o + i, Y + 4 + 6 - i, 1, 1); ctx.fillRect(X + o + 8 + i, Y + 14 + 6 - i, 1, 1); }
      const tw = (st.t * 0.7 + r * 5) % 5; if (tw < 0.25) { const k = Math.sin(tw / 0.25 * Math.PI), sx = X + 4 + (hash2(tx, ty, 142) * (AT - 8) | 0), sy = Y + 4 + (hash2(tx, ty, 143) * (AT - 8) | 0); ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fillRect(sx - 2, sy, 5, 1); ctx.fillRect(sx, sy - 2, 1, 5); }
    }

    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (at(tx, ty) !== '9') continue; const X = tx * AT + AT / 2 - camX, Y = ty * AT - camY, a = 0.16 + Math.sin(st.t * 3 + tx) * 0.06;
      const gr = ctx.createRadialGradient(X, Y, 2, X, Y, AT * 1.6); gr.addColorStop(0, `rgba(150,240,255,${a * 2})`); gr.addColorStop(1, 'rgba(150,240,255,0)'); ctx.fillStyle = gr; ctx.fillRect(X - AT * 1.6, Y - AT * 1.6, AT * 3.2, AT * 3.2);
    }

    const beltAt = Math.floor(st.t * 16 * K);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = at(tx, ty), bl = c && G.tiles[c] && G.tiles[c].belt; if (!bl) continue; const X = tx * AT - camX, Y = ty * AT - camY, hz = bl[0] !== 0;
      ctx.fillStyle = '#34323c'; ctx.fillRect(X, Y, AT, AT); ctx.fillStyle = '#26242c';
      for (let i = 0; i < 4; i++) { const s = ((beltAt * (bl[0] + bl[1]) + i * 6) % AT + AT) % AT; if (hz) ctx.fillRect(X + s, Y + 3, 1, AT - 6); else ctx.fillRect(X + 3, Y + s, AT - 6, 1); }
      ctx.fillStyle = '#6e7080'; if (hz) { ctx.fillRect(X, Y, AT, 2); ctx.fillRect(X, Y + AT - 2, AT, 2); } else { ctx.fillRect(X, Y, 2, AT); ctx.fillRect(X + AT - 2, Y, 2, AT); }
    }
    ctx.fillStyle = '#d8a83a';
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = at(tx, ty), bl = c && G.tiles[c] && G.tiles[c].belt; if (!bl) continue; const X = tx * AT - camX, Y = ty * AT - camY, hz = bl[0] !== 0, s = beltAt % 12;
      for (let k = -1; k < 2; k++) {
        const o = k * 12 + s; if (Math.abs(o - 6) > 8 && at(tx + bl[0] * Math.sign(o - 6), ty + bl[1] * Math.sign(o - 6)) !== c) continue; const cx = X + 12 + (hz ? bl[0] * (o - 6) : 0), cy = Y + 12 + (hz ? 0 : bl[1] * (o - 6));
        if (cx < X || cx > X + AT - 1 || cy < Y || cy > Y + AT - 1) continue;
        for (let j = 0; j < 5; j++) { const a = j - 2, b = 2 - Math.abs(a); if (hz) ctx.fillRect(cx + bl[0] * b - (bl[0] < 0 ? 1 : 0), cy + a * 2 - 1, 2, 2); else ctx.fillRect(cx + a * 2 - 1, cy + bl[1] * b - (bl[1] < 0 ? 1 : 0), 2, 2); }
      }
    }

    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = at(tx, ty); if (c !== 'p' && c !== 't') continue; const X = tx * AT - camX, Y = ty * AT - camY;
      if (c === 't') {
        const r = hash2(tx, ty, 5), al = (G.water.age(tx, ty, st.t) - 1) / 1.2; if (r > 0.26 || al <= 0) continue; let ok = true; for (let j = -1; j < 2 && ok; j++) for (let i = -1; i < 2; i++) if (at(tx + i, ty + j) !== 't') { ok = false; break; } if (!ok) continue;
        const n = r < 0.07 ? 0 : r < 0.18 ? 1 : 2, im = once('lily' + n, () => lily(n)); ctx.globalAlpha = Math.min(1, al); ctx.drawImage(im, X + Math.round((hash2(tx, ty, 59) * 6 + Math.sin(st.t * 0.8 + tx) * 0.8) * R) / R, Y + Math.round((4 + hash2(tx, ty, 60) * 6) * R) / R); ctx.globalAlpha = 1; continue;
      }
      for (let i = 0; i < 2; i++) {
        const ph = (st.t * (0.5 + hash2(tx, ty, i) * 0.5) + hash2(tx, ty, i + 4)) % 1, bx = X + 4 + (hash2(tx, ty, i + 9) * 16 | 0), by = Y + 5 + (hash2(tx, ty, i + 13) * 14 | 0);
        if (ph < 0.7) { ctx.strokeStyle = 'rgba(200,240,110,0.65)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(bx, by, 1 + ph * 2.5, 0, Math.PI * 2); ctx.stroke(); }
        else if (ph < 0.8) { ctx.fillStyle = 'rgba(220,250,150,0.8)'; ctx.fillRect(bx - 3, by - 1, 1, 1); ctx.fillRect(bx + 3, by - 1, 1, 1); ctx.fillRect(bx, by - 4, 1, 1); }
      }
    }

    const list = [];
    const wade = e => {
      const tx = Math.floor(e.x / G.T), ty = Math.floor((e.y - 3) / G.T); if (at(tx, ty) !== 'b') return;
      const im = tuftOf(objAt('b', tx, ty, at)[0]); list.push({ y: A(e.y) + 0.01, img: im, tuft: true, x: e.x * K - G.iw(im) / 2 + (e.walk || e.enemy ? Math.sin(st.t * 14 + tx) * 0.7 : 0), yy: A(e.y) - G.ih(im) + 4 });
    };
    if (st.p && !opt.noPlayer && !(st.p.air > 0)) wade(st.p);
    for (const e of st.ents) if (e.enemy && !e.dead && !e.hidden && !e.under && !e.ghost && !e.boss && !(e.air > 0) && !(e.jump > 0)) wade(e);
    for (let ty = y0 - 1; ty <= y1 + 3; ty++) for (let tx = x0 - 2; tx <= x1 + 2; tx++) {
      const o = objAt(at(tx, ty), tx, ty, at); if (!o) continue;
      const bx = tx * AT + 12, by = ty * AT + 21;
      list.push({ y: by, img: o[0], x: bx - o[1], yy: by - o[2], sh: o[3] ? [bx, by, o[3], o[4]] : null, sway: o[5], bx, by });
      if (at(tx, ty) === 'Q') tanukiPeek(list, st, tx, ty, bx, by, o);
    }
    for (const o of DEC.obj) list.push({ y: o.y, img: o.img.fr ? o.img.fr[Math.floor(st.t * 6 + o.x) % o.img.fr.length] : o.img, x: o.x, yy: o.yy + (o.bob ? Math.round(Math.sin(st.t * 1.5 + o.x) * 0.8 * R) / R : 0), sh: o.sh });
    for (const hs of M.houses) {
      const x = hs.x0 * AT - G.paint.EAVE, y = (hs.y1 + 1) * AT - G.ih(hs.img); if (x > camX + VW || x + G.iw(hs.img) < camX || y > camY + VH || (hs.y1 + 1) * AT < camY) continue;
      list.push({ y: (hs.y1 + 1) * AT - 2, img: hs.img, x, yy: y, sh: null, house: hs });
    }
    for (const e of st.ents) {
      if (e.hidden) continue;
      if (e.type === 'prop') { const q = propOf(e); if (!q.flat) list.push({ y: q.y, img: q.img.fr ? q.img.fr[Math.floor(st.t * 6 + q.x) % q.img.fr.length] : q.img, x: q.x, yy: q.yy + (q.bob ? Math.round(Math.sin(st.t * 1.5 + q.x) * 0.8 * R) / R : 0), sh: q.sh }); continue; }
      const F = e.enemy || e.mov || MOVER.has(e.type) ? AP : A, ex = F(e.x), ey = F(e.y);
      if (e.type !== 'web' && (ex < camX - 40 || ex > camX + VW + 40 || ey < camY - 20 || ey > camY + VH + 60)) continue;
      list.push({ y: e.type === 'fx' ? 1e9 : e.type === 'steam' ? ey + 72 : e.type === 'stormlet' ? ey + 60 : e.type === 'leech' && e.state === 'latched' ? ey + 4 : e.type === 'puddle' || e.type === 'wave' || e.type === 'trap' || e.type === 'plate' || e.type === 'cloudhole' ? ey - 1e6 : ey, e, ex, ey });
    }
    if (st.p && !opt.noPlayer) list.push({ y: A(st.p.y), e: st.p, player: true, ex: AP(st.p.x), ey: AP(st.p.y) });
    list.sort((a, b) => a.y - b.y);
    if (!opt.noFx) for (const e of st.ents) if (e.boss && !e.dead && !e.dying && !e.under && (e.wake > 0 || e.tough > 0)) bossRing(ctx, e, Math.round(e.x * K) - camX, Math.round(e.y * K) - camY, st.t);
    if (!opt.noFx) genPools(st, camX, camY);
    if (G.quests && st.flags) G.quests.ground(ctx, st, camX, camY);
    if (st.map === 'desert' || st.map === 'valley') slopeArt(st, camX, camY);
    if (!opt.noFx) G.ult.under(ctx, st, camX, camY);
    const MD = G.light.moodOf(st), SH = G.light.shade, lamps = [];

    if (MD.k) for (const it of list) if (it.e && (it.player || it.e.type === 'npc')) it.e.dk = inShade(M, at, MD.k, it.ex, it.ey);
    if (MD.k) SH.begin();
    for (const it of list) {
      let s = it.sh;
      if (it.e) { const t = it.e.type; if (t === 'dclone') s = null;  else if (t === 'boss' && it.e.kind === 'demon') s = (it.e.vis == null || it.e.vis > 0.3) ? [it.ex, it.ey, 16, 4] : null; else if (t === 'gflag' || t === 'stub' || t === 'glowlamp') s = null; else if (t === 'tsoldier') s = [it.ex, it.ey, 8, 2]; else if (t === 'block') s = [it.ex, it.ey + 1, 12, 3]; else if (t === 'bargate') s = [it.ex, it.ey + 1, 12, 2]; else if (t === 'mistghost') s = it.e.mist ? null : [it.ex, it.ey, 6, 2]; else if (t === 'cloudbeast') s = it.e.mist ? null : [it.ex, it.ey, 7, 2]; else if (t === 'boss' && it.e.kind === 'toad') s = it.e.vis > 0.2 ? [it.ex, it.ey, Math.max(10, Math.round(30 - (it.e.air || 0) * 0.12)), 6] : null; else if (t === 'frog') s = [it.ex, it.ey, 7, 2]; else if (t === 'leech') s = ['crawl', 'curl', 'spring'].includes(it.e.state) ? [it.ex, it.ey, 7, 2] : null; else if (t === 'stormlet') s = [it.ex, it.ey, it.e.state === 'follow' && it.e.charge > 1 ? 9 : 7, 2]; else if (t === 'carp') { const c = it.e; s = c.state === 'flop' || c.state === 'stuck' ? [it.ex, it.ey, 10, 3] : c.state === 'leap' && c.back ? null : c.state === 'aim' || c.state === 'leap' ? [A(c.tx), A(c.ty), Math.round(4 + 8 * (c.state === 'aim' ? Math.min(1, c.st / 0.6) : 1)), 3] : null; } else if (t === 'mud') s = it.e.state === 'walk' ? [it.ex, it.ey, 10, 3] : null; else if (t === 'mudlet') s = [it.ex, it.ey, 6, 2]; else if (t === 'puppet') s = [it.ex, it.ey, 7, 2]; else if (t === 'snowroll') s = [it.ex, it.ey, Math.round(it.e.r * 1.3), Math.round(2 + it.e.r * 0.2)]; else if (t === 'sandfox') s = it.e.under ? null : [it.ex, it.ey, 8, 2]; else if (t === 'boltkid') s = [it.ex, it.ey, 8, 2]; else if (t === 'webspider') s = [it.ex, it.ey, 13, 3]; else if (t === 'cloudram') s = [it.ex, it.ey, it.e.full > 0 ? 13 : 11, 3]; else if (t === 'xbow') s = [it.ex, it.ey, 10, 3]; else if (t === 'roller') s = [it.ex, it.ey, 9, 2]; else if (t === 'boss' && it.e.kind === 'mecha') s = it.e.state === 'prone' || it.e.dying ? [it.ex, it.ey - 14, 34, 9] : [it.ex, it.ey, 26, 6]; else if (t === 'shroom') s = [it.ex, it.ey, 8, 2]; else if (t === 'boss' && it.e.kind === 'drum') s = (it.e.vis == null || it.e.vis > 0.3) ? [it.ex, it.ey, 26, 6] : null; else if (t === 'guard') s = [it.ex, it.ey, 8, 2]; else if (t === 'tbird' || t === 'ballspark' || t === 'flag') s = [it.ex, it.ey, 4, 1]; else if (t === 'boss' && it.e.kind === 'queen') s = it.e.under || it.e.vis < 0.3 || it.e.state === 'erupt' ? null : [it.ex, it.ey, 28, 6]; else if (t === 'scorpion') s = [it.ex, it.ey, 9, 2]; else if (t === 'sandworm') s = it.e.under ? null : [it.ex, it.ey, 7, 2]; else if (t === 'vulture') s = [it.ex, it.ey, 6, 1]; else if (t === 'mirage') s = [it.ex, it.ey, 5, 2]; else if (t === 'sentry') s = [it.ex, it.ey, 14, 3]; else if (t === 'boss' && it.e.kind === 'general') s = it.e.vis > 0.3 ? [it.ex, it.ey, 22, 5] : null; else if (t === 'boss' && it.e.kind === 'wolf') s = it.e.under ? null : [it.ex, it.ey, 26, 5]; else if (t === 'boss' && it.e.kind === 'crow') s = [it.ex, it.ey, Math.max(8, Math.round(20 - (it.e.air || 0) * 0.18)), 4]; else if (t === 'boss') s = it.e.kind === 'catfish' ? (['stun', 'fly', 'hop'].includes(it.e.state) ? [it.ex, it.ey, 24, 5] : null) : it.e.vis > 0.2 ? [it.ex, it.ey, 20, 5] : null; else if (t === 'shoot' || t === 'bomb' || t === 'jelly') s = [it.ex, it.ey, 6, 2]; else if (t === 'kappa' || t === 'crab' || t === 'twister' || t === 'hopz' || t === 'salamander' || t === 'magma' || t === 'snowman' || t === 'snowwolf' || (t === 'zombie' && it.e.state !== 'down' && it.e.state !== 'rise') || t === 'skeleton' || (t === 'ghosthand' && !it.e.under)) s = [it.ex, it.ey, 8, 2]; else if (t === 'hopper' || (t === 'mole' && !it.e.under) || t === 'icecrystal') s = [it.ex, it.ey, 7, 2]; else if (t === 'bee' || t === 'firebat' || t === 'icebat') s = [it.ex, it.ey, 4, 1]; else if ((it.player && !st.p.hole) || t === 'npc' || t === 'archer') s = [it.ex, it.ey, 7, 2]; else if (t === 'ghost' || t === 'wisp' || t === 'lanternghost') s = [it.ex, it.ey, 5, 2]; else if (t === 'chest' || t === 'sign') s = [it.ex, it.ey, 9, 2]; else if (t === 'pot') s = [it.ex, it.ey, 7, 2]; else if (t === 'pick') s = [it.ex, it.ey, 3, 1]; }
      if (!s && !(MD.k && it.house)) continue;
      if (!MD.k) { const im = shadow(s[2], s[3]); ctx.drawImage(im, s[0] - s[2] - camX, s[1] - s[3] - camY); continue; }
      if (it.house) { const h = it.house, wx = h.x0 * AT - camX, wy = (h.y1 + 1) * AT - 3 - camY, ww = (h.x1 - h.x0 + 1) * AT; const sky = G.maps[st.map].sky;
        if (sky) { SH.ctx.save(); SH.ctx.beginPath(); for (let y = h.y1; y < h.y1 + 8; y++) for (let x = h.x0 - 8; x < h.x1 + 9; x++) { const c = at(x, y); if (c && c !== ';' && c !== ':') SH.ctx.rect(x * AT - camX, y * AT - camY, AT, AT); } SH.ctx.clip(); }
        SH.wall(wx, wy, ww, (h.y1 - h.y0 + 1) * AT * 0.72, MD.k); if (sky) SH.ctx.restore(); continue; }
      const X = s[0] - camX, Y = s[1] - camY; SH.spot(X, Y, s[2] * 0.85, s[3] * 0.85);
      if (it.img) SH.cast(it.img, s[0] - it.x, s[1] - it.yy, X, Y - 1, MD.k);
      else if (it.player) { if (!st.p.sinkT && !st.p.hole && !(st.p.cloak > 0)) { const o = ctx; ctx = SH.ctx; try { SH.actor(() => drawPlayer0(st, 0, 0, camX, camY, true), X, Y - 1, MD.k); } finally { ctx = o; } } }
      else if (CASTS[it.e.type] || (it.e.enemy && !it.e.guard && !NOCAST[it.e.type] && !(it.e.vis < 0.9))) { const o = ctx; ctx = SH.ctx; try { SH.actor(() => drawEnt(st, it.e, 0, 0, true), X, Y - 1, MD.k); } finally { ctx = o; } }
    }
    if (MD.k) SH.end(bctx, MD.sh);

    for (const it of list) {
      if (it.img) {
        if (it.tuft) { ctx.drawImage(it.img, Math.round((it.x - camX) * R) / R, Math.round((it.yy - camY) * R) / R); continue; }
        const X = it.x - camX, Y = it.yy - camY, p = st.p, big = it.sway === 1; if (big && p && p.y * K < it.by && p.y * K > it.by - 58 && Math.abs(p.x * K - it.bx) < 26) ctx.globalAlpha = 0.6;
        if (!it.sway || opt.noFx) ctx.drawImage(it.img, X, Y);
        else { const n = big ? 7 : 3, am = !big && rustles(st, it) ? 3.2 : 1, tw = am > 1 ? st.t * 9 : 0, H = G.ih(it.img), W = G.iw(it.img), h = H / n; for (let i = 0; i < n; i++) { const k = 1 - i / n, dx = Math.round((Math.sin(st.t * 1.25 + tw + it.bx * 0.026 + i * 0.4) + Math.sin(st.t * 2.3 + it.bx * 0.04) * 0.4) * k * k * 1.7 * am * it.sway * R) / R; ctx.drawImage(it.img, 0, i * h, W, h, X + dx, Y + i * h, W, h); } }
        ctx.globalAlpha = 1; continue;
      }
      const e = it.e, x = it.ex - camX, y = it.ey - camY;
      if (it.player) { const air = Math.round((st.p.air || 0) * K); if (air) drawCloud(x, y - air + 2, st.t); drawPlayer(st, x, y - air - Math.round((st.p.dropY || 0) * K), camX, camY); continue; }
      if (e.flash > 0 && !e.enemy && Math.floor(e.flash * 30) % 2) continue;
      if (e.guard) { ctx.globalAlpha = 0.62 + Math.sin(st.t * 5) * 0.12; drawEnt(st, e, x, y); ctx.globalAlpha = 1; continue; }
      drawEnt(st, e, x, y);
      if (e.ice > 0 && !e.dead) drawFrozen(e, x, y);
    }

    const lava = [], LT = (x, y, r, c, a, w, h, hot) => lamps.push([x - camX, y - camY, r, c, a, w, h, hot]), FIRE = [255, 158, 74];
    for (let ty = y0 - 3; ty <= y1 + 3; ty++) for (let tx = x0 - 3; tx <= x1 + 3; tx++) {
      const c = at(tx, ty), X = tx * AT + 12, Y = ty * AT + 12;
      if (c === 'l' || (c === '5' && G.tideAt(tx, ty)[0] === 2)) lava.push([X - camX, Y - camY]);
      else if (c === 'L') LT(X + 3, Y - 10, 72, FIRE, 1); else if (c === 'V') LT(X, Y - 16, 76, FIRE, 1);
      else if (c === '9') LT(X, Y - 10, 56, [140, 230, 255], 0.8); else if (c === ']' || c === 'g') LT(X, Y - 6, 44, [120, 190, 255], 0.8);
      else if (c === '(') LT(X, Y - 10, 40, [200, 120, 255], 0.6); else if (c === '*') LT(X, Y - 6, 50, [170, 240, 80], 0.6); else if (c === 'a') LT(X, Y - 6, 40, [180, 220, 110], 0.2); else if (c === 'p' && hash2(tx, ty, 66) < 0.4) LT(X, Y, 34, [170, 230, 80], 0.4);
      else if (c === '|') LT(X, Y - 24, 40, [255, 140, 60], 0.6);
    }
    for (const hs of M.houses) for (const [wx, wy, w, h] of hs.img.lit || []) LT(hs.x0 * AT - G.paint.EAVE + wx, (hs.y1 + 1) * AT - G.ih(hs.img) + wy, 52, [255, 176, 92], 0.75, w, h);
    if (indoor && !G.maps[st.map].dungeon) for (const [a, b] of [[0.25, 0.3], [0.75, 0.3], [0.5, 0.7]]) LT(mw * AT * a, mh * AT * b, 130, [255, 190, 120], 0.35);
    for (const e of st.ents) {
      if (e.dead || e.hidden) continue; const X = A(e.x), Y = A(e.y), ql = G.quests && G.quests.lightOf(st, e), k = ql || (e.type === 'shot' ? SHOTGLOW[e.kind] : ENTGLOW[e.type] || (e.boss && lavaMap ? [60, [255, 130, 60], 0.5] : null)); if (k) LT(X, Y - (e.type === 'shot' ? 0 : 14), k[0], e.kind === 'crescent' && e.hero ? CYANGLOW : k[1], k[2], 0, 0, e.type === 'shot');
      if (e.type === 'fx' && (e.kind === 'hitspark' || e.kind === 'hitring')) LT(X, Y, 80, [255, 214, 150], 1 - e.t / e.life, 0, 0, true);
      if (e.type === 'fx' && (e.kind === 'boom' || e.kind === 'flare')) LT(X, Y, 170, [255, 180, 96], Math.max(0, 1 - e.t / 0.45), 0, 0, true);
    }
    const SP = opt.noLight ? null : G.light.spell(st); if (SP) for (const [x, y, r, c, a] of SP.lights) LT(A(x), A(y), r, c, a, 0, 0, true);
    if (!opt.noLight) G.light.lightUp(ctx, st, MD, lamps, lava, camX, camY, SP.dim, M.depth);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalCompositeOperation = 'source-over';
    if (wet > 0.02) rainFx(st, wet, camX, camY); else if (!opt.noFx) particles(st, lavaMap ? 'ember' : theme === 'grave' || theme === 'tomb' ? 'spirit' : theme === 'snow' || theme === 'ice' ? 'snow' : theme === 'desert' ? 'sand' : theme === 'storm' ? 'rain' : theme === 'swamp' || theme === 'bog' ? 'spore' : theme === 'mech' || theme === 'works' ? 'ember' : theme === 'sky' || theme === 'heaven' ? 'gleam' : theme === 'water' ? 'bubble' : indoor ? 'dust' : st.map === 'forest' ? 'leaf' : 'petal', camX, camY);
    if (theme === 'storm') { ctx.fillStyle = 'rgba(16,20,44,0.08)'; ctx.fillRect(0, 0, VW, VH); }
    const gale = G.maps[st.map].gale;
    if (gale) { ctx.fillStyle = st.flags.windpearl ? 'rgba(230,240,255,0.25)' : 'rgba(230,240,255,0.55)'; for (let i = 0; i < 26; i++) { const gx = (gale.x0 * G.T + ((i * 53) % ((gale.x1 - gale.x0 + 1) * G.T))) * K - camX, len = 10 + (i % 4) * 5, span = (gale.y1 - gale.y0 + 2) * G.T * K, gy = gale.y0 * G.T * K - camY + ((st.t * (220 + (i % 5) * 30) + i * 41) % span); ctx.fillRect(gx | 0, gy | 0, 1, len); } }
    { const r = st.room;
      for (const wd of (r && G.windList ? G.windList(G.maps[st.map]) : [])) {
        if (!wd.rooms.includes(r.rx + ',' + r.ry)) continue; const w = G.windLive(wd, st.t); if (!w.on && !w.warn) continue;
        const vx = w.v[0], vy = w.v[1], rc = wd.rect, RWp = rc ? rc[2] * AT : G.ROOM.w * AT, RHp = rc ? rc[3] * AT : G.ROOM.h * AT, ox = (rc ? rc[0] * AT : r.rx * G.ROOM.w * AT) - camX, oy = (rc ? rc[1] * AT : r.ry * G.ROOM.h * AT) - camY;
        ctx.save(); ctx.beginPath(); for (let j = 0; j < G.ROOM.h; j++) { let a = -1, b = -1; for (let i = 0; i < G.ROOM.w; i++) { const c = at(r.rx * G.ROOM.w + i, r.ry * G.ROOM.h + j), q = G.tiles[c]; if (q && (!q.solid || q.door)) { if (a < 0) a = i; b = i; } } if (a >= 0) ctx.rect((r.rx * G.ROOM.w + a) * AT - camX, (r.ry * G.ROOM.h + j) * AT - camY, (b - a + 1) * AT, AT); } ctx.clip();
        const calm = st.flags.windpearl && !wd.drum; if (w.on && !calm) { ctx.fillStyle = wd.drum ? 'rgba(150,180,240,0.13)' : 'rgba(214,170,100,0.16)'; ctx.fillRect(ox, oy, RWp, RHp); }
        ctx.fillStyle = wd.drum ? (w.on ? 'rgba(214,230,255,0.72)' : 'rgba(200,218,250,0.28)') : calm ? 'rgba(230,200,140,0.22)' : w.on ? 'rgba(244,218,160,0.78)' : 'rgba(236,206,146,0.3)';
        for (let i = 0; i < (w.on ? 64 : 12); i++) { const sp = 260 + (i % 5) * 50, len = (8 + (i % 4) * 5) * 2, a = (i * 0.618 % 1) * (vx ? RHp : RWp), b = ((st.t * sp * K / 2 + i * 97) % ((vx ? RWp : RHp) + 40)) - 20, along = (vx || vy) > 0 ? b : (vx ? RWp : RHp) - b;
          if (vx) ctx.fillRect(ox + along | 0, oy + a | 0, len, 2); else ctx.fillRect(ox + a | 0, oy + along | 0, 2, len); }
        ctx.restore();
      } }
    if (!opt.noLight) G.light.grade(ctx, MD);
    if (st.flash > 0) { ctx.fillStyle = `rgba(235,240,255,${Math.min(0.75, st.flash * 2.2)})`; ctx.fillRect(0, 0, VW, VH); }
    if (st.hurtFx > 0) { const a = Math.min(0.62, st.hurtFx * 1.7), g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.22, VW / 2, VH / 2, VW * 0.5); g.addColorStop(0, 'rgba(220,16,24,0)'); g.addColorStop(0.6, `rgba(220,16,24,${a * 0.45})`); g.addColorStop(1, `rgba(220,16,24,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }
    if (st.map === 'forest') {
      for (let i = 0; i < 6; i++) {
        const t = st.t * (0.08 + i * 0.013), mx = ((i * 157 + t * 420 - camX * 0.6) % (VW + 240) + VW + 240) % (VW + 240) - 120, my = ((i * 97 + Math.sin(t + i) * 30 - camY * 0.6) % (VH + 160) + VH + 160) % (VH + 160) - 80, r = 90 + (i % 3) * 30;
        const g = ctx.createRadialGradient(mx, my, 0, mx, my, r); g.addColorStop(0, 'rgba(226,236,246,0.22)'); g.addColorStop(1, 'rgba(226,236,246,0)'); ctx.fillStyle = g; ctx.fillRect(mx - r, my - r, r * 2, r * 2);
      }
    }
    if (G.maps[st.map].fog) fog(st, G.maps[st.map].fog, camX, camY);
    const md0 = G.maps[st.map], fr0 = md0.floors && st.room && md0.floors.find(F => st.room.rx >= F.x && st.room.ry >= F.y && st.room.rx < F.x + F.w && st.room.ry < F.y + F.h);
    const dr0 = md0.darkRooms && st.room && md0.darkRooms[st.room.rx + ',' + st.room.ry];
    const dk = dr0 != null ? dr0 : fr0 && fr0.dark != null ? fr0.dark : md0.dark || 0, ecl = (st.eclipse || 0) * 0.94;
    if (dk || ecl > 0.01) darkness(st, Math.max(dk, ecl), at, camX, camY, x0, y0, x1, y1, lavaMap);
    return buf;
  }



  const dbuf = G.mk(G.BW, G.BH), dctx = dbuf.getContext('2d'); dctx.setTransform(R, 0, 0, R, 0, 0);
  function darkness(st, alpha, at, camX, camY, x0, y0, x1, y1, lavaMap) {
    const p = st.p, lamp = p && p.items.includes('lamp'), out = !G.maps[st.map].indoor;
    const fl = st.flare > 0 ? Math.min(1, st.flare / 0.6) : 0;
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, VW, VH);
    dctx.fillStyle = `rgba(${out ? '8,10,34' : '5,4,14'},${alpha * (1 - fl * 0.8)})`; dctx.fillRect(0, 0, VW, VH);
    dctx.globalCompositeOperation = 'destination-out'; G.ult.lit(dctx, st, camX, camY);
    const light = (x, y, r, k) => { r *= K; if (r <= 1 || k <= 0) return; const g = dctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(0.5, `rgba(0,0,0,${k * 0.8})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = g; dctx.fillRect(x - r, y - r, r * 2, r * 2); };
    if (p) light(AP(p.x) - camX, AP(p.y - 8) - camY, (st.eclipse > 0 && !G.maps[st.map].dark ? 46 : (lamp ? 80 : 48) * (out ? 1.3 : 1)) + Math.sin(st.t * 5) * 1.5, 1);
    for (let ty = y0 - 4; ty <= y1 + 4; ty++) for (let tx = x0 - 4; tx <= x1 + 4; tx++) {
      const c = at(tx, ty), X = tx * AT + 12 - camX, Y = ty * AT + 4 - camY;
      if (c === 'V') light(X, Y, 74 + Math.sin(st.t * 8 + tx) * 2, 1);
      else if (c === 'L') light(X + 3, Y - 6, 52, 0.95);
      else if (c === 'l' && lavaMap) light(X, Y + 8, 22, 0.6);
    }
    for (const e of st.ents) {
      if (e.dead || e.hidden) continue; const X = Math.round(e.x * K) - camX, Y = Math.round(e.y * K) - camY;
      if (e.type === 'lanternghost') light(X, Y - 20, 40, 0.95);
      else if (e.eater && e.flame) light(X, Y - 14, 34, 0.95);
      else if (e.type === 'wisp') light(X, Y - 18, 34, 0.9);
      else if (e.type === 'shot' && (e.kind === 'flame' || e.kind === 'fire' || e.kind === 'ghostfire')) light(X, Y, 26, 0.9);
      else if (e.type === 'fx' && (e.kind === 'boom' || e.kind === 'flare')) light(X, Y, e.kind === 'flare' ? 130 : 50, 1 - e.t / 0.45);
      else if (e.type === 'pick' && e.kind === 'peach') light(X, Y - 6, 18, 0.6);
      else if (e.type === 'chest' && !e.open) light(X, Y - 8, 16, 0.45);
    }
    dctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(dbuf, 0, 0, VW, VH);

    ctx.globalCompositeOperation = 'lighter';
    for (const e of st.ents) {
      if (e.dead) continue; const X = Math.round(e.x * K) - camX, Y = Math.round(e.y * K) - camY;
      if (e.boss && e.kind === 'general' && e.shade && !e.dying && e.vis > 0.5) {
        const blink = Math.floor(st.t * 2.3) % 7 === 0 ? 0.2 : 1;
        for (const ox of [-4, 3]) { ctx.fillStyle = `rgba(255,50,30,${0.9 * blink})`; ctx.fillRect(X + ox, Y - 48, 3, 2); ctx.fillStyle = `rgba(255,60,40,${0.25 * blink})`; ctx.fillRect(X + ox - 2, Y - 50, 7, 6); }
      }
      if (e.type === 'tiangou' && e.shade) { const red = e.state === 'crouch' || e.state === 'lunge', ex = X + e.face * 10, ey = Y - 13 - (e.state === 'crouch' ? -3 : 0); ctx.fillStyle = red ? 'rgba(255,60,40,0.95)' : 'rgba(255,220,90,0.8)'; ctx.fillRect(ex - 1, ey - 1, 3, 2); ctx.fillStyle = red ? 'rgba(255,60,40,0.3)' : 'rgba(255,220,90,0.22)'; ctx.fillRect(ex - 3, ey - 3, 7, 6); }
      if (e.eater && e.flame) { const q = Math.floor(st.t * 9) % 3, s = Math.sin(st.t * 7) * 0.5, F = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round((X + a) * R) / R, Math.round((Y + b) * R) / R, w, h); }; F('#e8561c', -3, -15, 6, 5); F('#e8561c', -2, -18 - (q > 0), 4, 4); F('#ff9a2c', -2, -15, 4, 5); F('#ff9a2c', -1 + s, -20 - q * 0.5, 1.5, 4); F('#ffe07a', -1, -14, 2, 3.5); F('#fff8d8', -0.5, -12.5, 1, 1.5); }
      if (e.type === 'lanternghost') { ctx.fillStyle = 'rgba(120,255,200,0.5)'; ctx.fillRect(X - 1, Y - 22 - Math.round(Math.sin(e.t * 3) * 3), 3, 3); }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function bossRing(ctx, e, x, y, t) {
    ctx.save();
    if (e.wake > 0) { const R = 33 * K; ctx.fillStyle = `rgba(255,70,50,${0.1 + e.wake * 0.2})`; ctx.beginPath(); ctx.ellipse(x, y, R * e.wake, R * e.wake, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = `rgba(255,110,80,${0.45 + e.wake * 0.5})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, R, R, 0, 0, 6.2832); ctx.stroke(); }
    else { const a = (e.tough < 1 ? 0.5 + 0.5 * Math.sin(t * 22) : 1) * (0.75 + 0.25 * Math.sin(t * 5)), rx = 30 * K, ry = 12 * K; ctx.strokeStyle = `rgba(190,112,10,${0.6 * a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y - 1, rx, ry, 0, 0, 6.2832); ctx.stroke();  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,205,90,${0.75 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 1, rx, ry, 0, 0, 6.2832); ctx.stroke(); ctx.fillStyle = `rgba(255,190,70,${0.16 * a})`; ctx.fill(); for (let i = 0; i < 10; i++) { const q = i * 0.6283 + t * 0.9, h = 3 + ((i * 7 + t * 14) % 9); ctx.fillStyle = `rgba(255,225,130,${0.7 * a * (1 - h / 13)})`; ctx.fillRect(Math.round(x + Math.cos(q) * rx), Math.round(y - 1 + Math.sin(q) * ry - h), 1, 3); } }
    ctx.restore();
  }



  function fog(st, alpha, camX, camY) {
    const p = st.p, c = st.fogClear || 0, A0 = alpha * (c > 2 ? 0.12 : c > 0 ? 0.12 + (1 - c / 2) * 0.88 : 1);
    if (A0 <= 0.01) return;
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, VW, VH);
    const md = G.maps[st.map], [fr, fg, fb] = md.fogCol || [176, 192, 170], [hr, hg, hb] = md.fogCol ? md.fogCol.map(v => Math.min(255, v + 22)) : [206, 218, 200];
    dctx.fillStyle = `rgba(${fr},${fg},${fb},${A0})`; dctx.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 7; i++) {
      const t = st.t * (0.05 + i * 0.011), mx = ((i * 157 + t * 400 - camX * 0.7) % (VW + 260) + VW + 260) % (VW + 260) - 130, my = ((i * 97 + Math.sin(t * 2 + i) * 40 - camY * 0.7) % (VH + 180) + VH + 180) % (VH + 180) - 90, r = 80 + (i % 3) * 34;
      const g = dctx.createRadialGradient(mx, my, 0, mx, my, r); g.addColorStop(0, `rgba(${hr},${hg},${hb},${A0 * 0.55})`); g.addColorStop(1, `rgba(${hr},${hg},${hb},0)`); dctx.fillStyle = g; dctx.fillRect(mx - r, my - r, r * 2, r * 2);
    }
    dctx.globalCompositeOperation = 'destination-out';
    if (p) { const X = AP(p.x) - camX, Y = AP(p.y - 8) - camY, r = (md.fogR || 64) * K; const g = dctx.createRadialGradient(X, Y, r * 0.3, X, Y, r); g.addColorStop(0, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = g; dctx.fillRect(X - r, Y - r, r * 2, r * 2); }
    dctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(dbuf, 0, 0, VW, VH);
  }

  function drawToad(st, e, x, y) {
    const S = G.spr.toad, air = Math.round((e.air || 0) * K), sh = e.shake > 0 ? Math.round(Math.sin(e.t * 70) * 1.5) : 0;
    const stun = e.state === 'stun' || (e.state === 'recover' && e.st < 0.3) || e.dying;
    const im = stun ? S.stun[Math.floor(e.t * 6) % 2] : e.state === 'gape' || e.state === 'choke' ? S.gape : air > 6 ? S.air : S.idle[Math.floor(e.t * 2.5) % 2];
    const my = y - 18;
    if (e.state === 'leap' && e.air > 100) { const k = 0.5 + 0.5 * Math.sin(st.t * 20); ctx.strokeStyle = `rgba(255,60,40,${0.45 + k * 0.45})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 2, 34, 13, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y - 2, 12, 5, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (e.state === 'tongue' && e.tx != null && !e.fired) { ctx.strokeStyle = Math.floor(st.t * 12) % 2 ? 'rgba(255,60,40,0.9)' : 'rgba(255,60,40,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(x, my); ctx.lineTo(x + e.tx * 110 * K, my + e.ty * 110 * K); ctx.stroke(); ctx.setLineDash([]); }
    if (vis(e) <= 0) return;
    ctx.drawImage(im, x - 38 + sh, y - 56 - air);
    if (e.dying && Math.floor(e.t * 16) % 2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(im, x - 38, y - 56 - air); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    if (e.state === 'gape') { const k = 0.6 + 0.4 * Math.sin(st.t * 14); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, my - 2, 0, x, my - 2, 22); g.addColorStop(0, `rgba(190,255,90,${0.55 * k})`); g.addColorStop(1, 'rgba(120,220,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - 22, my - 24, 44, 44); ctx.globalCompositeOperation = 'source-over'; }
    if (e.tlen > 0) { const ex = x + e.tx * e.tlen * K, ey = my + e.ty * e.tlen * K; ctx.strokeStyle = '#a03a58'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, my); ctx.lineTo(ex, ey); ctx.stroke(); ctx.strokeStyle = '#e8708e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, my); ctx.lineTo(ex, ey); ctx.stroke(); ctx.lineCap = 'butt'; ctx.fillStyle = '#f090a8'; ctx.beginPath(); ctx.ellipse(ex, ey, 5, 4, 0, 0, Math.PI * 2); ctx.fill(); }
    if (e.state === 'stun' && !e.dying) stars(x, y - 44, e.t);
  }
  const vis = e => Math.max(0, Math.min(1, e.vis == null ? 1 : e.vis));



  const ELCOL = { fire: [255, 110, 40], ice: [120, 210, 255], poison: [150, 220, 60], dark: [150, 70, 220] };
  function drawDemon(st, e, x, y, own) {
    const B = own || e, S = G.spr.demon, air = Math.round((B.air || 0) * K), stun = !own && (e.state === 'stun' || e.dying), bob = stun ? 0 : Math.round(Math.sin(e.t * 2.2) * 2);
    const sh = B.shake > 0 ? Math.round(Math.sin(e.t * 70) * 1.5) : 0, cast = !own && ['volley', 'split', 'storm', 'orb', 'shift'].includes(e.state) || (own && own.state === 'split');
    if (!own && e.state === 'orb' && e.tx != null && !(e.orb && e.orb.back)) {
      const tx = x + (e.tx - e.x) * K, ty = y + (e.ty - e.y) * K, lock = e.orb && e.orb.fly, k = 0.5 + 0.5 * Math.sin(st.t * 18);
      ctx.strokeStyle = `rgba(255,50,40,${lock ? 0.9 : 0.4 + k * 0.4})`; ctx.lineWidth = 2; if (!lock) ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.ellipse(tx, ty - 2, 30 * K, 23 * K, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(tx, ty - 2, 10 * K, 7 * K, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    const a = vis(e); if (a <= 0) return;
    const im = stun ? S.stun : cast ? S.cast : S.idle[Math.floor(e.t * 2) % 2], X = x - 28 + sh, Y = y - 72 - air + bob;
    if (!own && e.barrier && e.elem) {
      const c = ELCOL[e.elem], k = 0.6 + 0.4 * Math.sin(st.t * 5), cy = y - air - 36 * K + bob;
      ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, cy, 10, x, cy, 52); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.7, `rgba(${c},${0.22 * k})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, cy, 40, 58, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgb(${c})`; for (let i = 0; i < 6; i++) { const t = st.t * 1.8 + i * 1.047; ctx.fillRect(Math.round(x + Math.cos(t) * 34), Math.round(cy + Math.sin(t) * 50 * Math.cos(t * 0.5)), 2, 2); }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = a; ctx.drawImage(im, X, Y); ctx.globalAlpha = 1;
    if ((e.dying || (!own && e.state === 'shift')) && Math.floor(e.t * 16) % 2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45; ctx.drawImage(im, X, Y); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    if (cast && !stun) { const k = 0.6 + 0.4 * Math.sin(st.t * 16); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) { const g = ctx.createRadialGradient(x + s * 24, Y + 15, 0, x + s * 24, Y + 15, 12); g.addColorStop(0, `rgba(230,170,255,${0.7 * k})`); g.addColorStop(1, 'rgba(160,80,255,0)'); ctx.fillStyle = g; ctx.fillRect(x + s * 24 - 12, Y + 3, 24, 24); } ctx.globalCompositeOperation = 'source-over'; }
    if (stun && !e.dying) stars(x, Y + 10, e.t);
    if (!own && e.orb) {
      const O = e.orb, ox = x + (O.x - e.x) * K, oy = y + (O.y - e.y) * K, r = O.r * K;
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, r * 1.3); g.addColorStop(0, 'rgba(10,0,20,1)'); g.addColorStop(0.6, 'rgba(60,10,90,0.95)'); g.addColorStop(0.85, 'rgba(150,40,200,0.6)'); g.addColorStop(1, 'rgba(150,40,200,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, r * 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,80,80,0.85)'; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < 3; i++) { const a0 = st.t * 7 + i * 2.1; ctx.moveTo(ox + Math.cos(a0) * r, oy + Math.sin(a0) * r); ctx.lineTo(ox + Math.cos(a0 + 0.3) * r * 0.7, oy + Math.sin(a0 + 0.3) * r * 0.7); ctx.lineTo(ox + Math.cos(a0 + 0.5) * r * 1.05, oy + Math.sin(a0 + 0.5) * r * 1.05); }
      ctx.stroke();
    }
  }
  function arrows(st, e, x, y) {
    ctx.fillStyle = Math.floor(st.t * 10) % 2 ? 'rgba(255,70,50,0.85)' : 'rgba(255,70,50,0.4)'; for (let i = 1; i <= 5; i++) { const d = (18 + i * 14) * K, ax = x + e.dx * d, ay = y - 4 + e.dy * d * 0.8; ctx.beginPath(); ctx.moveTo(ax + e.dx * 6, ay + e.dy * 6); ctx.lineTo(ax - e.dy * 5, ay + e.dx * 5); ctx.lineTo(ax + e.dy * 5, ay - e.dx * 5); ctx.fill(); }
  }

  function partGlow(st, e, x, y, r) {
    const q = e.part; if (!q) return; const k = 0.5 + 0.5 * Math.sin(st.t * 9); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 1.7); g.addColorStop(0, `rgba(255,220,110,${q.flash > 0.15 ? 0.95 : 0.18 + 0.22 * k})`); g.addColorStop(1, 'rgba(255,190,70,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    ctx.globalCompositeOperation = 'source-over'; stars(x, y - r - 3, e.t);
  }
  function drawMecha(st, e, x, y) {
    const S = G.spr.mecha, sh = e.shake > 0 ? Math.round(Math.sin(e.t * 70) * 1.5) : 0, fast = e.phase >= 2 ? 0.75 : 1;
    const ox = x + e.arm * 20 * K, oy = y - 22 * K;
    if (e.state === 'punch' && !e.fist && e.ax != null) { ctx.strokeStyle = Math.floor(st.t * 12) % 2 ? 'rgba(255,60,40,0.9)' : 'rgba(255,60,40,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + e.ax * (e.reach || 140) * K, oy + e.ay * (e.reach || 140) * K); ctx.stroke(); ctx.setLineDash([]); }
    if (e.state === 'rush' && !e.fired && e.dx != null) arrows(st, e, x, y);
    if (e.state === 'spin' && e.st < 0.6 * fast) { const k = 0.5 + 0.5 * Math.sin(st.t * 20); ctx.strokeStyle = `rgba(255,60,40,${0.45 + k * 0.45})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 4, 38 * K, 22 * K, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (vis(e) <= 0) return;
    const spinning = e.state === 'spin' && e.st >= 0.6 * fast && e.st < 0.6 * fast + 1.3;
    let im, ax = 32, ay = 64;
    if (e.state === 'prone' || e.dying) { im = S.prone[Math.floor(e.t * 4) % 2]; ay = 44; }
    else if (e.state === 'jam' || e.state === 'up' || e.state === 'rise') im = S.jam;
    else if (e.state === 'spin') im = S.spin;
    else if (e.fist) im = e.arm < 0 ? S.noL : S.noR;
    else im = S.front[e.state === 'walk' ? Math.floor(e.st / (0.5 * fast)) % 2 : 0];
    if (spinning && Math.floor(e.t * 14) % 2) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(im, -ax, y - ay); ctx.restore(); } else ctx.drawImage(im, x - ax + sh, y - ay);
    if (spinning) { ctx.strokeStyle = 'rgba(235,235,250,0.7)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const a0 = e.t * 14 + i * 2.1; ctx.beginPath(); ctx.ellipse(x, y - 30, 40, 14, 0, a0, a0 + 1.1); ctx.stroke(); } }
    if (e.dying && Math.floor(e.t * 16) % 2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(im, x - ax, y - ay); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    if (e.state === 'prone' && !e.dying) { const k = 0.6 + 0.4 * Math.sin(st.t * 10); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - 22, 0, x, y - 22, 20); g.addColorStop(0, `rgba(120,210,255,${0.6 * k})`); g.addColorStop(1, 'rgba(60,150,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 20, y - 42, 40, 40); ctx.globalCompositeOperation = 'source-over'; }
    if (e.state === 'rise' && e.st > e.riseT - 0.5 && Math.floor(st.t * 10) % 2) { ctx.fillStyle = '#ffb060'; ctx.fillRect(x - 7, y - 51, 4, 3); ctx.fillRect(x + 4, y - 51, 4, 3); }
    if (e.fist) {
      const fx = ox + e.ax * e.fist.len * K, fy = oy + e.ay * e.fist.len * K, n = Math.max(1, Math.floor(e.fist.len / 7));
      const tug = e.state === 'stuck' && e.shake > 0 ? 2.5 : e.state === 'stuck' ? 0.7 : 0;
      ctx.fillStyle = '#9aa0b0'; for (let i = 1; i < n; i++) { const k = i / n, j = tug * Math.sin(st.t * 50 + i * 1.7) * Math.sin(k * Math.PI); ctx.fillRect(Math.round(ox + (fx - ox) * k - e.ay * j) - 1, Math.round(oy + (fy - oy) * k + e.ax * j) - 1, 3, 3); }
      const hit = e.part && e.part.flash > 0.15 ? Math.round(Math.sin(st.t * 80) * 1.5) : 0; ctx.drawImage(G.spr.mechaFist, fx - 12 + hit, fy - 10, 24, 21); if (e.state === 'stuck') partGlow(st, e, fx, fy, 11);
    }
  }

  function drawGeneral(st, e, x, y) {
    const S = G.spr, R = e.face > 0, sh = e.shake > 0 ? Math.round(Math.sin(e.t * 70) * 1.5) : 0;
    const up = (e.state === 'sweep' && !e.fired) || e.state === 'douse' || e.state === 'summon', f = e.state === 'walk' ? Math.floor(e.t * 4) % 2 : 0;
    const im = up ? (R ? S.generalUpR : S.generalUp) : (R ? S.generalR : S.general)[f], vis = Math.max(0, Math.min(1, e.vis)), h = Math.round(G.ih(im) * vis), bx = x - (R ? 26 : 30) + sh;
    if (e.state === 'sweep' && !e.fired && !e.shade) {
      const k = Math.min(1, e.st / (e.wind || 0.6)), a0 = R ? -Math.PI / 2 : Math.PI / 2;
      ctx.strokeStyle = `rgba(255,60,40,${0.35 + k * 0.5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 4, 46 * K, 46 * K * 0.55, 0, a0, a0 + Math.PI); ctx.stroke();
    }
    if (vis < 1) { ctx.fillStyle = '#3a2c24'; ctx.beginPath(); ctx.ellipse(x, y + 1, 24, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#5a4434'; ctx.beginPath(); ctx.ellipse(x, y, 19, 3.5, 0, 0, Math.PI * 2); ctx.fill(); }
    let al = e.shade ? 0.16 : 1; if (e.dying) al = Math.max(0.2, e.vis);
    ctx.globalAlpha = al; if (h > 0) ctx.drawImage(im, 0, 0, G.iw(im), h, bx, y + 2 - h, G.iw(im), h); ctx.globalAlpha = 1;
    if (e.dying && Math.floor(e.t * 16) % 2 && h > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(im, 0, 0, G.iw(im), h, bx, y + 2 - h, G.iw(im), h); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    if (e.state === 'sweep' && e.fired && e.st - e.wind < 0.2) {
      const k = (e.st - e.wind) / 0.2, a0 = R ? -Math.PI / 2 : Math.PI / 2, dir = R ? 1 : -1;
      ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - k)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y - 14, 40 * K, 40 * K * 0.55, 0, a0 + dir * 0, a0 + dir * Math.PI * Math.min(1, k * 1.6 + 0.2), !R); ctx.stroke();
    }
    if (e.state === 'stagger' && !e.dying) { ctx.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const a = e.t * 5 + i * 2.1; ctx.fillRect(Math.round(x + Math.cos(a) * 12), Math.round(y - 70 + Math.sin(a) * 3), 2, 2); } }
    if (e.state === 'douse' && !e.fired) { ctx.fillStyle = 'rgba(160,140,220,0.6)'; for (let i = 0; i < 8; i++) { const a = i * 0.785 + e.t * 4, r = 20 + (e.st * 50 % 30); ctx.fillRect(Math.round(x + Math.cos(a) * r * 1.4), Math.round(y - 30 + Math.sin(a) * r * 0.6), 3, 2); } }
  }




  const QM = new Map(); let qc = null;
  function quickMask(st, q, set, key) {
    const k = st.map + key; if (QM.has(k)) return QM.get(k); if (QM.size > 12) QM.clear();
    const up = G.maps[st.map].indoor ? 0.09 : 0;
    const P = 8, w = (q.x1 - q.x0 + 1) * AT + P * 2, h = (q.y1 - q.y0 + 1) * AT + P * 2, ox = q.x0 * AT - P, oy = q.y0 * AT - P, a = new Art(w * R, h * R), b = new Art(w * R, h * R), on = (i, j) => set.has(i + ',' + j) ? 1 : 0;
    for (let y = 0; y < h * R; y++) for (let x = 0; x < w * R; x++) { const X = ox + x / R, Y = oy + y / R, f = softEdge(X, Y, 11, on) + up; if (f <= 0.5 || (up && 'wq'.includes((st.grid[Math.floor(Y / AT)] || '')[Math.floor(X / AT)] || 'w'))) continue; a.px(x, y, [0, 0, 0]); if (f < 0.6) b.px(x, y, [66, 34, 18], f < 0.54 ? 150 : 80); }
    const r = { mask: G.hd(a.canvas(), R), rim: G.hd(b.canvas(), R), w, h, ox, oy }; QM.set(k, r); return r;
  }
  function drawQuick(st, at, camX, camY, wf) {
    const hall = !!G.maps[st.map].indoor;
    for (const q of st.quick.comps) {
      if ((q.x1 + 1) * AT < camX - 30 || q.x0 * AT > camX + VW + 30 || (q.y1 + 1) * AT < camY - 40 || q.y0 * AT > camY + VH + 30) continue;
      const cx = Math.round(q.cx * K) - camX, cy = Math.round(q.cy * K) - camY, X0 = q.x0 * AT - camX, Y0 = q.y0 * AT - camY, Wd = (q.x1 - q.x0 + 1) * AT, Ht = (q.y1 - q.y0 + 1) * AT;
      for (const mir of [false, true]) {
        ctx.save(); ctx.beginPath(); let any = false;
        for (const [tx, ty] of q.cells) { const c = at(tx, ty), T0 = c && G.tiles[c]; if (!T0 || !T0.quick || !!T0.mirage !== mir) continue; ctx.rect(tx * AT - camX, ty * AT - camY, AT, AT); any = true; }
        if (!any) { ctx.restore(); continue; }
        let back = null, MK = null;
        { const set = new Set(); for (const [tx, ty] of q.cells) { const c = at(tx, ty), T0 = c && G.tiles[c]; if (T0 && T0.quick && !!T0.mirage === mir) set.add(tx + ',' + ty); }
          MK = quickMask(st, q, set, [q.x0, q.y0, mir, set.size].join()); if (!qc) qc = G.mk(G.BW, G.BH).getContext('2d'); back = ctx; ctx = qc; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, G.BW, G.BH); ctx.setTransform(R, 0, 0, R, 0, 0); ctx.imageSmoothingEnabled = false; ctx.save();
        }
        if (!mir) {
          if (hall) { ctx.fillStyle = '#8a5a34'; ctx.fillRect(X0 - 8, Y0 - 8, Wd + 16, Ht + 16); for (let i = 0; i < Wd * Ht / 60; i++) { ctx.fillStyle = i & 1 ? 'rgba(66,38,18,0.3)' : 'rgba(214,166,104,0.26)'; ctx.fillRect(snap(X0 - 6 + hash2(i, q.x0, 351) * (Wd + 12)), snap(Y0 - 6 + hash2(i, q.y0, 352) * (Ht + 12)), i % 5 ? FP : 1, FP); } }
          ctx.fillStyle = 'rgba(120,76,32,0.22)'; ctx.fillRect(X0 - 8, Y0 - 8, Wd + 16, Ht + 16);
          const R = Math.hypot(Wd, Ht) * 0.6, spin = st.t * (q.vortex ? 1.7 : 1);
          for (let r = 5; r < R; r += 7) {
            const a0 = spin * (36 / (r + 8)) + r * 0.37;
            ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(84,52,22,0.34)';
            for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.72, 0, a0 + k * 2.094, a0 + k * 2.094 + 1.1); ctx.stroke(); }
            ctx.lineWidth = 1 / R; ctx.strokeStyle = 'rgba(255,232,180,0.34)';
            for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(cx, cy, r + 2, (r + 2) * 0.72, 0, a0 + k * 2.094 + 0.2, a0 + k * 2.094 + 0.9); ctx.stroke(); }
          }
          const rr = q.vortex ? 34 : 15, g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, 'rgba(36,20,8,0.75)'); g.addColorStop(1, 'rgba(36,20,8,0)'); ctx.fillStyle = g; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
        } else {
          ctx.globalAlpha = 0.7 + Math.sin(st.t * 2.3) * 0.12;
          for (let ty = q.y0 - 1; ty <= q.y1 + 1; ty++) for (let tx = q.x0 - 1; tx <= q.x1 + 1; tx++) ctx.drawImage(WATER[wf], (tx * AT) % 96, (ty * AT) % 96, AT, AT, tx * AT - camX, ty * AT - camY, AT, AT);
          for (let i = 3; i < Ht; i += 5) for (let j = 0; j * 26 < Wd; j++) {
            const h = hash2(i, j, 171), L = 5 + h * 11 + Math.sin(st.t * 2 + h * 20) * 4; if (h < 0.35) continue; ctx.fillStyle = h > 0.8 ? 'rgba(255,255,255,0.55)' : 'rgba(210,246,250,0.32)';
            ctx.fillRect(snap(X0 + j * 26 + hash2(j, i, 172) * 20 + Math.sin(st.t * 1.6 + i * 0.5) * 5), Y0 + i, snap(L), h > 0.8 ? FP : 1); }
          ctx.globalAlpha = 1;
        }
        { ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(MK.mask, MK.ox - camX, MK.oy - camY); ctx.restore(); ctx = back; ctx.restore(); ctx.drawImage(qc.canvas, 0, 0, VW, VH); ctx.drawImage(MK.rim, MK.ox - camX, MK.oy - camY); }
        if (mir) { const k = 0.45 + Math.sin(st.t * 1.7) * 0.15; ctx.globalAlpha = k; for (const [ox, s] of [[4, 0], [Wd - 6, 1]]) { const px = X0 + ox + Math.round(Math.sin(st.t * 3 + s) * 2); ctx.drawImage(once('palmN' + s, () => G.paint.palm(s)), px - 30, Y0 + 10 - 58); } ctx.globalAlpha = 1; }
      }
    }
  }

  function drawRipple(x, y, t, shake, s) {
    const j = shake ? Math.round(Math.sin(t * 50) * 1.5) : 0, rx = 12 * s, ry = 4 * s;
    for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * 0.5) % 1; ctx.strokeStyle = `rgba(110,74,36,${0.5 * (1 - u)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, rx + u * 10 * s, ry + u * 4 * s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = `rgba(250,226,170,${0.35 * (1 - u)})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(x, y - FP * 2, rx + u * 10 * s, ry + u * 4 * s, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    ctx.fillStyle = 'rgba(110,76,40,0.45)'; ctx.beginPath(); ctx.ellipse(x + j, y + 1, rx + 2, ry + 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e0bc80'; ctx.beginPath(); ctx.ellipse(x + j, y, rx, ry * 1.6, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c89c5c'; ctx.fillRect(snap(x + j - rx), snap(y - FP), snap(rx * 2), FP);
    dot(x + j - rx * 0.5, y - ry * 1.6 + 1, rx * 0.6, 1, '#f4dca8'); dot(x + j - rx * 0.42, y - ry * 1.6 + 1, rx * 0.3, FP, '#fff2d0');
    for (let i = 0; i < 5; i++) dot(x + j - rx * 0.7 + i * rx * 0.33 + Math.sin(i * 2.7) * 2, y - ry * (0.5 + (i % 2) * 0.5), FP, FP, i % 2 ? '#c8a060' : '#fff0c8');
    if (shake) for (let i = 0; i < 6; i++) { const a = t * 9 + i * 1.05; chip(x + Math.cos(a) * rx, y - 4 - Math.abs(Math.sin(a * 2)) * 6 * s, 2, 2, ['#9a7440', '#c8a060', '#ecd09a']); }
  }
  function drawWaterRipple(x, y, t, shake) {
    const j = shake ? Math.round(Math.sin(t * 50) * 1.5) : 0;
    ctx.fillStyle = 'rgba(20,44,70,0.38)'; ctx.beginPath(); ctx.ellipse(x + j, y - 3, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 2; i++) { const u = (t * 1.3 + i * 0.5) % 1; ctx.strokeStyle = `rgba(226,246,255,${0.55 * (1 - u)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y - 3, 8 + u * 12, 3 + u * 4, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (shake) for (let i = 0; i < 5; i++) { const a = t * 11 + i * 1.26; dot(x + Math.cos(a) * 9, y - 6 - Math.abs(Math.sin(a * 1.7)) * 7, 2, 2, i % 2 ? '#d8f4ff' : '#ffffff'); }
  }
  function drawBogRipple(x, y, t, shake) {
    const j = shake ? Math.round(Math.sin(t * 50) * 1.5) : 0;
    ctx.fillStyle = 'rgba(20,26,6,0.6)'; ctx.beginPath(); ctx.ellipse(x + j, y - 3, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 3; i++) { const u = (t * (shake ? 2.2 : 1.1) + i * 0.37) % 1; ctx.strokeStyle = `rgba(236,255,150,${0.95 * (1 - u)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x - 6 + i * 6 + j, y - 4 - u * 3, 1 + u * 2.4, 0, Math.PI * 2); ctx.stroke(); }
  }
  function stars(x, y, t) {
    for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1, sx = snap(x + Math.cos(a) * 10), sy = snap(y + Math.sin(a) * 3);
      dot(sx - 1, sy, 3, 1, '#e8a820'); dot(sx, sy - 1, 1, 3, '#e8a820'); dot(sx - 1 + FP, sy, 2, 1 - FP, '#ffd23a'); dot(sx, sy - 1 + FP, 1 - FP, 2, '#ffd23a'); dot(sx, sy, 1 - FP, 1 - FP, '#fffbe0');
      if (Math.sin(t * 9 + i * 2) > 0.3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(sx + u * 1.5 + FP, sy + v * 1.5 + FP, FP, FP, '#fff2a0'); } }

  function drawGust(e, x, y) {
    const k = Math.min(1, e.t / 0.65), w = 10 + k * 12;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(e.vy, e.vx));
    for (let i = 0; i < 3; i++) { const off = -i * 9 - (e.t * 60) % 9, al = (0.85 - i * 0.22) * (1 - k * 0.5);
      ctx.strokeStyle = `rgba(200,226,248,${al * 0.6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(off, 0, 4 + i, w - i * 2, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${al})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(off + 0.5, 0, 4 + i, w - i * 2, 0, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke(); }
    ctx.globalAlpha = 0.9; for (let i = 0; i < 7; i++) { const u = (e.t * 3 + i / 7) % 1; chip(-u * 28, Math.sin(i * 2.3 + e.t * 8) * w * 0.8, i % 3 ? 1.5 : 2, 1.5, ['#a88050', '#e0c48c', '#fff0c8']); } ctx.globalAlpha = 1;
    ctx.restore();
  }



  const POOL = []; function bogPool(e, x, y, t) {
    const v = Math.abs(Math.round(e.x * 3 + e.y * 7)) % 4;
    if (!POOL[v]) { const W = 72, H = 36, a = new Art(W * R, H * R), C = [[52, 26, 66], [66, 92, 34], [98, 142, 44], [138, 186, 62], [196, 232, 104]];
      for (let j = 0; j < H * R; j++) for (let i = 0; i < W * R; i++) { const u = (i / R - W / 2) / 33, w = (j / R - H / 2) / 15, g = Math.atan2(w, u), d = Math.hypot(u, w) + Math.sin(g * 3 + v * 2) * 0.07 + Math.sin(g * 5 + v) * 0.05 + 0.08, n = G.vnoise(i / 9, j / 5, 200 + v); if (d > 1) continue; a.px(i, j, C[d > 0.92 ? 0 : d > 0.8 ? 1 : n > 0.68 && w < 0.3 ? (n > 0.8 ? 4 : 3) : 2], d > 0.92 ? 215 : 235); }
      POOL[v] = G.hd(a.canvas(), R); }
    const im = POOL[v], k = Math.min(1, e.t / 0.35); ctx.drawImage(im, x - 36 * k, y - 18 * k, 72 * k, 36 * k);
    for (let i = 0; i < 2; i++) { const u = (t * 0.45 + i * 0.5 + v * 0.23) % 1, bx = x - 12 + ((v * 7 + i * 17) % 26), by = y - 3 + (i ? 4 : -2); ctx.strokeStyle = `rgba(222,250,140,${0.8 * (1 - u)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(bx, by - u * 2, 1 + u * 2.6, 0, Math.PI * 2); ctx.stroke(); }
  }

  function genPools(st, camX, camY) {
    const e = st.ents.find(o => o.boss && o.kind === 'general' && !o.dead); if (!e) return; const rx = Math.floor(e.x / 320), ry = Math.floor(e.y / 192);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let ty = ry * 12; ty < ry * 12 + 12; ty++) for (let tx = rx * 20; tx < rx * 20 + 20; tx++) { if ((st.grid[ty] || [])[tx] !== 'V') continue; const x = (tx * 16 + 8) * K - camX, y = (ty * 16 + 12) * K - camY, a = 50 * K, b = a / 1.2, f = 1 + Math.sin(st.t * 7 + tx) * 0.06;
      ctx.save(); ctx.translate(x, y); ctx.scale(1, b / a); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, a); g.addColorStop(0, `rgba(255,170,70,${0.3 * f})`); g.addColorStop(0.75, `rgba(255,150,60,${0.17 * f})`); g.addColorStop(1, 'rgba(255,140,50,0.05)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, a, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(255,200,110,${0.2 * f})`; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  function drawQueen(st, e, x, y) {
    const S = G.spr, sh = e.shake > 0 ? Math.round(Math.sin(e.t * 70) * 1.5) : 0;
    if (e.state === 'under' || (e.state === 'erupt' && e.st < 0.5)) {
      drawRipple(x, y, e.t, e.state === 'erupt' ? 1 : 0, 2);
      if (e.state === 'erupt') { const k = e.st / 0.5; ctx.strokeStyle = `rgba(255,60,40,${0.35 + k * 0.5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 26 * K, 26 * K * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); }
      return;
    }
    if (e.state === 'stun' || e.state === 'blown' || e.state === 'right' || e.dying) {
      const im = S.queenFlip[e.state === 'stun' && !e.dying ? Math.floor(e.t * 8) % 2 : 0], air = e.state === 'blown' ? Math.round(Math.sin(Math.min(1, e.st / 0.5) * Math.PI) * 24) : 0;
      if (e.dying) ctx.globalAlpha = Math.max(0.2, e.vis);
      ctx.drawImage(im, x - 33 + sh, y - 42 - air);
      if (e.dying && Math.floor(e.t * 16) % 2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(im, x - 33, y - 42); ctx.globalCompositeOperation = 'source-over'; }
      ctx.globalAlpha = 1;
      if (e.state === 'stun' && !e.dying) stars(x, y - 52, e.t);
      return;
    }
    const raise = (e.state === 'stab' || e.state === 'spray') && !e.fired, im = raise ? S.queenUp : S.queen[e.state === 'walk' ? Math.floor(e.t * 5) % 2 : 0];
    const vis = Math.max(0, Math.min(1, e.vis)), h = Math.round(G.ih(im) * vis), ox = x, oy = y - Math.round(14 * K);
    if (e.state === 'stab' && !e.fired && e.ax != null && Math.floor(st.t * 12) % 2) {
      ctx.fillStyle = 'rgba(255,70,50,0.85)'; for (let i = 2; i <= 12; i++) { const d = i * 8 * K; ctx.fillRect(Math.round(ox + e.ax * d) - 2, Math.round(oy + e.ay * d) - 2, 4, 4); }
    }
    if (vis < 1) { ctx.fillStyle = '#8a6438'; ctx.beginPath(); ctx.ellipse(x, y + 1, 30, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#c8a060'; ctx.beginPath(); ctx.ellipse(x, y, 24, 5, 0, 0, Math.PI * 2); ctx.fill(); }
    if (h > 0) ctx.drawImage(im, 0, 0, G.iw(im), h, x - 33 + sh, y + 2 - h, G.iw(im), h);
    if (e.dying && Math.floor(e.t * 16) % 2 && h > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(im, 0, 0, G.iw(im), h, x - 33, y + 2 - h, G.iw(im), h); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    if (e.state === 'stuck' || (e.state === 'stab' && e.fired && e.st - e.wind < 0.35)) {
      const L = e.reach * K + (e.state === 'stuck' && e.shake > 0 ? Math.sin(st.t * 45) * 1.5 : 0), bx = x + 23, by = y - 34;
      if (e.state === 'stuck') { const px = ox + e.ax * L, py = oy + e.ay * L; ctx.fillStyle = '#8a6438'; ctx.beginPath(); ctx.ellipse(px, py + 5, 15, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#d8b070'; ctx.beginPath(); ctx.ellipse(px, py + 3, 11, 4, 0, 0, Math.PI * 2); ctx.fill(); }
      const N = Math.max(8, Math.ceil(Math.hypot(ox + e.ax * L - bx, oy + e.ay * L - by) / 7)); for (let i = 0; i <= N; i++) { const k = i / N, px = bx + (ox + e.ax * L - bx) * k, py = by + (oy + e.ay * L - by) * k - Math.sin(k * Math.PI) * 16, r = 6.4 - k * 2.4; ctx.fillStyle = '#4a1a30'; ctx.beginPath(); ctx.ellipse(px, py, r + 1, r * 0.8 + 1, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = i % 2 ? '#a04a6a' : '#8a3a5a'; ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill(); }
      const tx = ox + e.ax * L, ty = oy + e.ay * L; ctx.fillStyle = '#f4e8c0'; ctx.beginPath(); ctx.moveTo(tx + e.ax * 10, ty + e.ay * 10); ctx.lineTo(tx - e.ay * 4, ty + e.ax * 4); ctx.lineTo(tx + e.ay * 4, ty - e.ax * 4); ctx.fill(); ctx.fillStyle = '#ff5030'; ctx.fillRect(Math.round(tx + e.ax * 9) - 1, Math.round(ty + e.ay * 9) - 1, 3, 3); if (e.state === 'stuck') partGlow(st, e, tx, ty, 11);
    }
    if (e.state === 'spray' && !e.fired) { ctx.fillStyle = 'rgba(232,200,140,0.8)'; for (let i = 0; i < 6; i++) { const a = e.t * 6 + i * 1.05; ctx.fillRect(Math.round(x + Math.cos(a) * 30), Math.round(y - 14 + Math.sin(a) * 6), 3, 2); } }
  }

  function drawThunder(st, e, x, y) {
    if (e.t < 0) return;
    if (!e.hit) { const k = Math.min(1, e.t / e.warn), on = Math.floor(st.t * (8 + k * 16)) % 2, r = (13 + (1 - k) * 8) * K; ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,246,170,${on ? 0.4 + k * 0.5 : 0.18 + k * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = `rgba(255,255,240,${on ? 0.5 + k * 0.4 : 0.2})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(x, y, r - 1.5, r * 0.5 - 1, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = `rgba(140,200,255,${0.12 + k * 0.25})`; ctx.beginPath(); ctx.ellipse(x, y, r * 0.55, r * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; return; }
    const s = e.t - e.warn;
    if (s < 1.2) { ctx.fillStyle = `rgba(30,24,40,${0.45 * (1 - s / 1.2)})`; ctx.beginPath(); ctx.ellipse(x, y, 13, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = `rgba(14,10,20,${0.4 * (1 - s / 1.2)})`; ctx.beginPath(); ctx.ellipse(x, y, 7, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
    if (s > 0.28) return;
    const pts = [[x, y]]; let px = x, py = y; while (py > -20) { py -= 14 + ((e.seed * 7 + pts.length * 13) % 9); px += (((e.seed * 31 + pts.length * 17) % 23) - 11) * 0.9; pts.push([px, py]); }
    const fade = 1 - s / 0.28, forks = [];
    for (let i = 2; i < pts.length - 1; i += 2) { const [a, b] = pts[i], d = ((e.seed * 13 + i * 29) % 2) ? 1 : -1; forks.push([[a, b], [a + d * 7, b + 6], [a + d * 11, b + 13]]); }
    ctx.globalCompositeOperation = 'lighter';
    for (const [w, c] of [[7, `rgba(120,170,255,${0.5 * fade})`], [3, `rgba(200,230,255,${fade})`], [1.5, 'rgba(255,255,255,1)']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); }
    for (const [w, c] of [[2, `rgba(140,190,255,${0.55 * fade})`], [FP, `rgba(255,255,255,${fade})`]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const f of forks) f.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); }
    const g = ctx.createRadialGradient(x, y, 0, x, y, 34); g.addColorStop(0, `rgba(255,255,255,${0.9 * fade})`); g.addColorStop(1, 'rgba(140,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 34, y - 34, 68, 68);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + e.seed, r = 6 + (1 - fade) * 16; twinkle(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.45, 1.5 * fade, '#ffffff', 'rgba(170,215,255,0.9)'); }
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawDrum(st, e, x, y) {
    const S = G.spr.drumbeast, sh = e.shake > 0 ? Math.round(Math.sin(e.t * 70) * 1.5) : 0, stun = e.state === 'stun' || e.dying;
    const im = stun ? S.stun : (e.state === 'beat' || e.state === 'swipe') && !e.fired ? S.beat : e.state === 'charge' ? S.charge : S.idle[e.state === 'walk' ? Math.floor(e.t * 3) % 2 : 0];
    if (e.state === 'charge' && !e.fired && e.dx != null) arrows(st, e, x, y);
    if (e.state === 'swipe' && !e.fired) { ctx.strokeStyle = `rgba(255,70,50,${0.3 + e.st / 0.45 * 0.5})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 44 * K, 22 * K, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.globalAlpha = Math.max(0, Math.min(1, e.vis == null ? 1 : e.vis)); ctx.drawImage(im, x - 38 + sh, y - 62); ctx.globalAlpha = 1;
    if (e.dying && Math.floor(e.t * 16) % 2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(im, x - 38, y - 62); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    const drums = () => [0, 1, 2, 3, 4].map(i => { const ang = Math.PI * (1.12 + i * 0.19); return [x + Math.cos(ang) * 31 - 0, y - 62 + 30 + Math.sin(ang) * 23 + (stun ? 8 : e.state === 'charge' ? 4 : 0)]; });
    if ((e.state === 'beat' && e.fired && e.st < 0.9) || e.state === 'rise') { ctx.globalCompositeOperation = 'lighter'; for (const [dx, dy] of drums()) for (let i = 0; i < 3; i++) { const a = st.t * 30 + i * 2.1 + dx; ctx.strokeStyle = i & 1 ? 'rgba(255,246,160,0.9)' : 'rgba(140,210,255,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + Math.cos(a) * 6, dy + Math.sin(a) * 6 - 4); ctx.lineTo(dx + Math.cos(a + 0.5) * 11, dy + Math.sin(a + 0.5) * 9 - 6); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over'; }
    if (stun && !e.dying) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const a = st.t * 13 + i * 1.05, r = 20 + Math.sin(st.t * 21 + i) * 6; ctx.strokeStyle = i & 1 ? 'rgba(255,246,160,0.8)' : 'rgba(140,210,255,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y - 26 + Math.sin(a) * r * 0.7); ctx.lineTo(x + Math.cos(a + 0.2) * (r + 8), y - 26 + Math.sin(a + 0.2) * (r + 8) * 0.7); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(80,80,90,0.55)'; for (const [dx, dy] of drums()) { const u = (st.t * 0.8 + dx * 0.01) % 1; ctx.beginPath(); ctx.ellipse(dx + Math.sin(u * 6) * 3, dy - 6 - u * 16, 3 + u * 4, 2.5 + u * 3, 0, 0, Math.PI * 2); ctx.fill(); } }
    if (e.state === 'bonk') stars(x, y - 66, e.t);
  }

  const bb = (w, h) => ({ width: w * 2, height: h * 2, hd: 2 });
  Object.assign(G.spr, {
    carp: [bb(30, 20), bb(30, 20)], sandworm: [bb(22, 28), bb(22, 28)], scorpion: [bb(28, 22), bb(28, 22), bb(28, 22)], scorpionR: [bb(28, 22), bb(28, 22), bb(28, 22)], scorpionFlip: bb(28, 18),
    tbird: [bb(24, 18), bb(24, 18)], stormlet: [bb(24, 20), bb(24, 20), bb(24, 20), bb(24, 20)], shroom: [bb(20, 24), bb(20, 24)], leech: [bb(30, 17), bb(30, 17)], puppet: [bb(16, 24), bb(16, 24), bb(16, 24)],
    xbowBase: bb(20, 14), xbowArm: [bb(18, 12), bb(18, 12)], mirrorboy: [bb(20, 26), bb(20, 26), bb(20, 26)], tiangou: [bb(30, 20), bb(30, 20), bb(30, 20), bb(30, 20)], tiangouShade: [bb(30, 20), bb(30, 20), bb(30, 20), bb(30, 20)],
    catHead: [bb(64, 40), bb(64, 40)], catBelly: [bb(72, 34), bb(72, 34)], crow: [bb(60, 48), bb(60, 48)], crowDown: bb(56, 30), wolf: [bb(64, 46), bb(64, 46)],
    wolfA: [bb(64, 46), bb(64, 46)], wolfR: [bb(64, 46), bb(64, 46)], wolfAR: [bb(64, 46), bb(64, 46)], toad: { idle: [bb(76, 58), bb(76, 58)], gape: bb(76, 58), air: bb(76, 58), stun: [bb(76, 58), bb(76, 58)] }, mecha: { front: [bb(64, 66), bb(64, 66)], spin: bb(64, 66), noL: bb(64, 66), noR: bb(64, 66), jam: bb(64, 66), prone: [bb(64, 48), bb(64, 48)] },
    demon: { idle: [bb(56, 74), bb(56, 74)], cast: bb(56, 74), stun: bb(56, 74) }, general: [bb(56, 66), bb(56, 66)], generalUp: bb(56, 66), generalR: [bb(56, 66), bb(56, 66)], generalUpR: bb(56, 66),
    queen: [bb(66, 54), bb(66, 54)], queenUp: bb(66, 54), queenFlip: [bb(66, 44), bb(66, 44)], drumbeast: { idle: [bb(76, 64), bb(76, 64)], beat: bb(76, 64), charge: bb(76, 64), stun: bb(76, 64) }
  });

  const blanks = new Map(), blank = im => { const k = im.width + 'x' + im.height + 'x' + (im.hd || 1); let r = blanks.get(k); if (!r) { r = G.mk(im.width, im.height); if (im.hd) r.hd = im.hd; blanks.set(k, r); } return r; };
  const WARN = new Set('mud mudlet magma leech hopper shroom hopz ghost jelly lanternghost mistghost wisp ballspark cloudbeast stormlet mirage zombie guard snowwolf archer kappa skeleton puppet tsoldier marionette tiangou mirrorboy snowman mole crab firebat icebat bee vulture tbird salamander scorpion frog xbow turret icecrystal ghosthand kitbot paperdoll cloudram'.split(' ')), WIND = { wind: 1, crouch: 1, coil: 1, warn: 1, aim: 1, swell: 1, raise: 1, brace: 1, bite: 1 };
  const MOVER = new Set('lamb pet shot fx pick bomb carp wave dclone thunder spring block'.split(' '));
  function drawBeast(st, e, x, y, shade) {
    const F = G.beasts.pick(e, st.t), B = F.def, A = B.at ? B.at(e, st.t) : {}, X = x + (A.dx || 0), Y = y + (A.dy || 0), im = !shade && e.flash > (e.boss ? 0.27 : 0.13) ? G.paint.white(F.im) : F.im; e.im0 = F.im;
    const T0 = ctx.getTransform(), GA = ctx.globalAlpha, body = () => {
      if (A.hide) return; ctx.save(); ctx.setTransform(T0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = GA * (A.alpha == null ? 1 : Math.max(0, Math.min(1, A.alpha)));
      if (B.pre) B.pre(ctx, e, X, Y, st.t, F);
      if (A.rot) { ctx.translate(X, Y - A.ry); ctx.rotate(A.rot); ctx.translate(-X, A.ry - Y); }
      if (A.flip) { ctx.translate(X * 2, 0); ctx.scale(-1, 1); }
      const w = G.iw(im), h = G.ih(im); if (A.rise != null && A.rise < 1) { const v = Math.round((F.at[1] + 2) * A.rise); if (v > 0) ctx.drawImage(im, 0, 0, w, v, X - F.at[0], Y + 2 - v, w, v); } else ctx.drawImage(im, X - F.at[0], Y - F.at[1]);
      ctx.restore(); if (!shade && B.post) B.post(ctx, e, X, Y, st.t, F);
    };
    if (A.hide && B.pre) { ctx.save(); B.pre(ctx, e, X, Y, st.t, F); ctx.restore(); }
    if (shade) return body();
    if (B.fx) {
      let done = false; G.skin = p => { if (p === G.spr.mechaFist) return p; if (!done) { done = true; body(); } return blank(p); }; try { drawEnt0(st, e, x, y); } finally { G.skin = null; } if (!done) body();
    } else body();
    const q = B.star && B.star(e); if (q) stars(x + q[0], y + q[1], e.t);
    if (e.boss || !e.enemy) return; e.w0 = !WARN.has(e.type) || !(WIND[e.state] || e.wind > 0 || e.aim > 0) ? null : e.w0 == null ? st.t : e.w0;
    if (B.bang && F.act === 'wind') { if (e.w1 == null) e.w1 = st.t; } else e.w1 = null; const w0 = e.w0 != null ? e.w0 : e.w1; if (w0 != null && !A.hide) bang(X, Y - F.at[1] - 3, st.t - w0);
  }
  function drawEnt(st, e, x, y, shade) {
    if (e.type === 'fx' && e.kind === 'corpse') { const F = G.beasts.corpse(e); if (!shade) ctx.drawImage(F.im, x - F.at[0], y - F.at[1] + (F.def.cdy || 0)); return; }
    if (G.beasts.hasE(e)) return drawBeast(st, e, x, y, shade);
    if (e.type !== 'npc' || !e.dk || shade) return drawEnt0(st, e, x, y);
    G.skin = G.paint.dark; try { drawEnt0(st, e, x, y); } finally { G.skin = null; }
  }
  function bang(x, y, s) { const z = 0.5 * (1 + (1 - Math.min(1, s / 0.14)) * 1.2), r = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a * z, y + b * z, w * z, h * z); }; r(-4, -15, 8, 19, '#3a0a18'); r(-2, -13, 4, 9, '#ffd84a'); r(-2, -2, 4, 4, '#ffd84a'); }
  function drawEnt0(st, e, x, y) {
    const S = G.spr;
    const put = (im, ax, ay) => ctx.drawImage(im, x - ax, y - ay);
    switch (e.type) {
      case 'npc': { const F = G.npc(e.spr, e.t, e.face, e.mov ? e.walkN : null); put(F.im, F.at[0], F.at[1]); if (G.quests && !e.fest && G.quests.mark(e.id)) bang(x, y - F.at[1] - 5 + Math.round(Math.sin(st.t * 4) * 1.4 * R) / R, 1); break; }
      case 'tanuki': drawTanuki(st, e, x, y); break;
      case 'gflag': case 'lamb': G.games.drawEnt(ctx, st, e, x, y); break;
      case 'pet': case 'stall': case 'toy': G.folk.drawEnt(ctx, st, e, x, y); break;
      case 'sign': put(once('sign', sign), 13, 29); break;
      case 'chest': { const im = S.chest[e.open ? 1 : 0]; put(im, G.iw(im) >> 1, G.ih(im) - 2); break; }
      case 'pot': { const im = S.pot[e.grey ? 1 : 0]; put(im, 10, G.ih(im) - 2); break; }
      case 'shot': if (e.kind === 'ray') {
        const n = Math.hypot(e.vx, e.vy) || 1, ux = e.vx / n, uy = e.vy / n; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255,210,90,0.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - ux * 14, y - uy * 14); ctx.lineTo(x + ux * 4, y + uy * 4); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,230,0.95)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); break;
      }
      if (e.kind === 'crescent' && e.hero === 1) {
        const dk = G.dyeNow(st), dc = dk ? G.DYE[dk].out : null, im = (dk ? dyeArt('light', dk, D => lightShot(D.light, D.deep)) : LIGHT_SHOT)[Math.floor(e.t * 14) % 2], tx = e.vx * K * 0.022, ty = e.vy * K * 0.022;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, 14); g.addColorStop(0, `rgba(${dc || '120,230,255'},0.55)`); g.addColorStop(1, `rgba(${dc || '60,160,255'},0)`); ctx.fillStyle = g; ctx.fillRect(x - 14, y - 14, 28, 28); ctx.restore();
        ctx.globalAlpha = 0.22; put(im, 11 + Math.round(tx * 2), 11 + Math.round(ty * 2)); ctx.globalAlpha = 0.45; put(im, 11 + Math.round(tx), 11 + Math.round(ty)); ctx.globalAlpha = 1; put(im, 11, 11); break;
      }
      if (e.kind === 'crescent') {
        const dk = G.dyeNow(st), im = (dk ? dyeArt('shot', dk, D => crescentShot(D.light, D.deep)) : CRESCENT_SHOT)[e.dir], tx = Math.round(e.vx * K * 0.03), ty = Math.round(e.vy * K * 0.03);
        ctx.globalAlpha = 0.35; put(im, 13 + tx, 13 + ty); ctx.globalAlpha = 1; put(im, 13, 13); break;
      } if (e.kind === 'gust') { drawGust(e, x, y); break; } if (e.kind === 'leafdart') { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(e.vy, e.vx)); ctx.drawImage(S.leafdart, -6, -4); ctx.restore(); break; }
      if (e.kind === 'gbolt') { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(e.vy, e.vx)); ctx.drawImage(S.gbolt, -6, -2); ctx.restore(); break; }
      { const im = e.kind === 'arrow' ? S.arrow[e.vx < 0 ? 0 : 1] : S[e.kind]; put(im, G.iw(im) >> 1, G.ih(im) >> 1); break; }
      case 'boss': if (e.kind === 'demon') { drawDemon(st, e, x, y); break; } if (e.kind === 'mecha') { drawMecha(st, e, x, y); break; } if (e.kind === 'toad') { drawToad(st, e, x, y); break; } if (e.kind === 'drum') { drawDrum(st, e, x, y); break; } if (e.kind === 'queen') { drawQueen(st, e, x, y); break; } if (e.kind === 'general') { drawGeneral(st, e, x, y); break; } if (e.kind === 'wolf') { drawWolf(st, e, x, y); break; } if (e.kind === 'catfish') { drawCatfish(st, e, x, y); break; } if (e.kind === 'crow') drawCrow(st, e, x, y); break;
      case 'sandworm': {
        if (e.under) { drawRipple(x, y, e.t, e.state === 'warn' ? 1 : 0, 1); break; }
        const k = e.state === 'down' ? Math.max(0, 1 - e.st / 0.3) : e.state === 'up' && e.st < 0.15 ? e.st / 0.15 : 1, im = S.sandworm[e.state === 'up' && Math.floor(e.t * 6) % 2 ? 1 : 0], h = Math.round(G.ih(im) * k), wob = e.state === 'stun' ? Math.round(Math.sin(e.t * 12) * 2) : 0;
        if (h > 0) ctx.drawImage(im, 0, 0, G.iw(im), h, x - 11 + wob, y + 2 - h, G.iw(im), h);
        if (e.state === 'stun') stars(x, y - 44, e.t);
        break;
      }
      case 'scorpion': {
        if (e.state === 'flip') { const im = S.scorpionFlip; put(im, 14, G.ih(im) - 2 + Math.floor(e.t * 10) % 2); stars(x, y - 24, e.t); break; }
        const raise = e.state === 'raise' || e.state === 'stab', im = (e.face > 0 ? S.scorpionR : S.scorpion)[raise ? 2 : e.state === 'walk' ? Math.floor(e.t * 6) % 2 : 0], sq = e.state === 'raise' ? Math.round(Math.sin(e.t * 60)) : 0;
        put(im, 14 + sq, G.ih(im) - 1); break;
      }
      case 'sentry': { put(G.critters.spr(st.sentryT > 0 || (st.p && st.p.blow) ? 's1' : 's0'), 15, 35); break; }
      case 'qfake': drawRipple(x, y, e.t, 0, 2); break;
      case 'thunder': drawThunder(st, e, x, y); break;
      case 'flag': { const s = e.t > 0.7 && Math.floor(st.t * 14) % 2; put(S.flagPlant, 3, 29); if (s) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; put(S.flagPlant, 3, 29); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } break; }
      case 'tbird': { const im = S.tbird[Math.floor(e.t * (e.dive > 0 ? 14 : 8)) % 2]; put(im, 12, 30); if (e.dive > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,246,160,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 6, y - 22); ctx.lineTo(x, y - 17); ctx.lineTo(x + 6, y - 22); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; } break; }
      case 'puppet': {
        const j = e.state === 'wind' ? Math.round(Math.sin(e.t * 60)) : 0, im = S.puppet[e.state === 'wind' || e.state === 'dash' ? 2 : e.state === 'walk' ? Math.floor(e.t * 5) % 2 : 0];
        if (e.state === 'wind') { const D = [[0, 1], [0, -1], [-1, 0], [1, 0]][e.face]; ctx.fillStyle = Math.floor(st.t * 12) % 2 ? 'rgba(255,70,50,0.85)' : 'rgba(255,70,50,0.4)'; for (let i = 1; i <= 3; i++) ctx.fillRect(x + D[0] * i * 12 - 2, y - 6 + D[1] * i * 12 - 2, 4, 4); }
        if (e.face === 2) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(im, -8 + j, y - 23); ctx.restore(); } else put(im, 8 + j, 23);
        if (e.state === 'dizzy') stars(x, y - 26, e.t);
        break;
      }
      case 'mirrorboy': {
        const v = e.dir === 0 ? 0 : e.dir === 1 ? 1 : 2, im = S.mirrorboy[v], w = G.iw(im), h = G.ih(im), bob = Math.round(Math.sin(e.t * 3) * 1);
        ctx.save(); ctx.translate(x, y - bob); if (e.dir === 2) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h + 1); ctx.restore();
        const D = [[0, 1], [0, -1], [-1, 0], [1, 0]][e.dir], mx = x + D[0] * 11, my = y - 10 - bob + (e.dir === 1 ? -2 : 0);
        if (e.dir !== 1 && (e.state === 'glint' || e.rf > 0)) {
          const k = e.state === 'glint' ? Math.min(1, e.st / 0.6) : e.rf / 0.25, r = e.state === 'glint' ? 4 + k * 8 : 9;
          ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(mx, my, 0, mx, my, r * 1.6); gr.addColorStop(0, `rgba(255,250,210,${0.4 + k * 0.5})`); gr.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = gr; ctx.fillRect(mx - r * 1.6, my - r * 1.6, r * 3.2, r * 3.2);
          if (e.state === 'glint') { ctx.fillStyle = `rgba(255,255,235,${0.6 + k * 0.4})`; ctx.fillRect(Math.round(mx - r), Math.round(my), Math.round(r * 2), 1); ctx.fillRect(Math.round(mx), Math.round(my - r), 1, Math.round(r * 2)); }
          ctx.globalCompositeOperation = 'source-over';
        }
        break;
      }
      case 'tiangou': {
        if (e.orb) {
          const ox = Math.round(e.orb.x * K) - (Math.round(e.x * K) - x), oy = Math.round(e.orb.y * K) - (Math.round(e.y * K) - y) - Math.min(24, e.orb.t * 60) - Math.sin(e.orb.t * 3) * 2;
          ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(ox, oy, 0, ox, oy, 22); gr.addColorStop(0, 'rgba(255,230,140,0.75)'); gr.addColorStop(1, 'rgba(255,180,60,0)'); ctx.fillStyle = gr; ctx.fillRect(ox - 22, oy - 22, 44, 44); ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = '#ffe070'; ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(ox - 1.5, oy - 1.5, 2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(255,220,110,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + e.orb.t * 1.5; ctx.moveTo(ox + Math.cos(a) * 7, oy + Math.sin(a) * 7); ctx.lineTo(ox + Math.cos(a) * 10, oy + Math.sin(a) * 10); } ctx.stroke();
        }
        const run = ['prowl', 'retreat', 'flee', 'regulp'].includes(e.state), f = e.state === 'howl' ? 3 : e.state === 'lunge' || e.state === 'crouch' ? 2 : run ? Math.floor(e.t * 9) % 2 : 0;
        const im = (e.shade ? S.tiangouShade : S.tiangou)[f], w = G.iw(im), h = G.ih(im), j = e.state === 'crouch' ? Math.round(Math.sin(e.t * 50)) : 0;
        ctx.save(); ctx.translate(x + j, y + (e.state === 'crouch' ? 2 : 0)); if (e.face < 0) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h + 1); ctx.restore();
        if (e.shade) { ctx.fillStyle = 'rgba(200,200,255,0.8)'; for (let i = 0; i < 4; i++) { const k = (e.t * 0.7 + i * 0.27) % 1; if (k < 0.5) ctx.fillRect(Math.round(x + Math.sin(i * 7.3) * 10), Math.round(y - 6 - (i * 13 % 11)), 1, 1); } }
        if (e.state === 'howl' && !e.shade) { ctx.globalCompositeOperation = 'lighter'; const k = Math.min(1, e.st / 0.9), mx = x + e.face * 14, my = y - 20; for (let i = 0; i < 6; i++) { const a = i * 1.05 + e.t * 3, r = 18 * (1 - k) + 2; ctx.fillStyle = `rgba(255,220,120,${0.7 * (1 - k * 0.5)})`; ctx.fillRect(Math.round(mx + Math.cos(a) * r), Math.round(my + Math.sin(a) * r * 0.7), 2, 2); } ctx.globalCompositeOperation = 'source-over'; }
        if (e.state === 'spit') stars(x, y - 22, e.t);
        break;
      }
      case 'marionette': {
        const down = e.state === 'slump' || (e.state === 'rise' && e.st < 0.35), f = e.state === 'wind' || e.state === 'kick' ? 2 : (e.state === 'stalk' || e.mv > 0) ? Math.floor(e.t * 6) % 2 : 0;
        const j = e.state === 'wind' ? Math.round(Math.sin(e.t * 50)) : 0;
        const lift = e.state === 'yank' ? Math.round(Math.sin(Math.min(1, e.st / 0.2) * Math.PI) * 6) : e.state === 'rise' ? Math.round(Math.max(0, 0.7 - e.st) * 8) : e.state === 'stalk' ? Math.round(Math.abs(Math.sin(e.st * 7)) * 3) : 0;
        const bx = Math.round(x + Math.sin(e.t * 1.7) * 2), by = Math.round(y - 46 - Math.sin(e.t * 2.3) - (e.state === 'yank' ? 4 : 0));
        if (down) put(S.marionetteSlump, 12, 15); else put(S.marionette[f], 9 - j, 26 + lift);
        ctx.strokeStyle = 'rgba(240,236,220,0.8)'; ctx.lineWidth = 0.5; ctx.beginPath();
        if (e.state === 'slump') for (const ox of [-8, 0, 8]) { const w = Math.sin(e.t * 2.4 + ox) * 2; ctx.moveTo(bx + ox, by); ctx.quadraticCurveTo(bx + ox + w, by + 5, bx + ox - w, by + 9); }
        else if (down) { const k = e.st / 0.35; for (const [ox, tx, ty] of [[-8, -7, -2], [0, -6, -8], [8, 14, -10]]) { ctx.moveTo(bx + ox, by); ctx.lineTo(bx + ox + (x + tx - bx - ox) * k, by + (y + ty - by) * k); } }
        else { const hd = [[[-5.5, -8.5], [5.5, -8.5]], [[-6.5, -17.5], [5.5, -8.5]], [[-6.5, -18], [6.5, -18]]][f]; ctx.moveTo(bx, by); ctx.lineTo(x - j, y - 24.5 - lift); for (const [i, [hx, hy]] of hd.entries()) { ctx.moveTo(bx + (i ? 8 : -8), by); ctx.lineTo(x - j + hx, y - lift + hy); } }
        ctx.stroke();
        ctx.fillStyle = '#5a3418'; ctx.fillRect(bx - 9, by - 1, 18, 2.5); ctx.fillRect(bx - 1, by - 6, 2.5, 11); ctx.fillStyle = '#cc9056'; ctx.fillRect(bx - 9, by - 1, 18, 1); ctx.fillRect(bx - 1, by - 6, 1, 11);
        if (e.state === 'slump') stars(x - 4, y - 16, e.t);
        break;
      }
      case 'xbow': {
        put(S.xbowBase, 10, 12); const a = [Math.PI / 2, -Math.PI / 2, Math.PI, 0][e.face];
        if (e.aim > 0) { ctx.strokeStyle = Math.floor(st.t * 14) % 2 ? 'rgba(255,60,40,0.8)' : 'rgba(255,60,40,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + Math.cos(a) * 80, y - 9 + Math.sin(a) * 80); ctx.stroke(); }
        ctx.save(); ctx.translate(x, y - 9); ctx.rotate(a); ctx.drawImage(S.xbowArm[e.aim > 0 ? 1 : 0], -7, -6); ctx.restore(); break;
      }
      case 'board': { put(S.board, 14, 29); if (G.questReady && G.questReady() && Math.floor(st.t * 2.5) % 2) { ctx.fillStyle = '#ffe066'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 52, 3, 7); ctx.fillRect(Math.round(x) - 1, Math.round(y) - 43, 3, 3); } break; }
      case 'spring': {
        put(S.spring, 12, 16); const k = 0.5 + 0.5 * Math.sin(st.t * 2.4);
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(120,230,255,${0.16 + k * 0.14})`; ctx.beginPath(); ctx.ellipse(x, y - 7, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 4; i++) { const u = (st.t * 0.45 + i / 4) % 1; ctx.fillStyle = `rgba(190,250,255,${0.9 * (1 - u)})`; ctx.fillRect(Math.round(x - 6 + i * 4 + Math.sin(st.t * 1.7 + i * 2) * 1.5), Math.round(y - 9 - u * 22), 1, 2); }
        ctx.globalCompositeOperation = 'source-over'; break;
      }
      case 'altar': { put(S.altar, 13, 32); drawPearl(ctx, x, y - 27, 6.5, e.n != null ? e.n : G.shardCount ? G.shardCount() : 0, st.t); break; }
      case 'cloudpad': {
        put(S.cloudpad, 20, 20);
        const on = st.map !== 'hub' || st.flags.jindou, k = 0.5 + 0.5 * Math.sin(st.t * 3);
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,230,140,${(on ? 0.22 : 0.08) * (0.6 + k * 0.4)})`; ctx.beginPath(); ctx.ellipse(x, y - 8, 17, 7, 0, 0, Math.PI * 2); ctx.fill();
        if (on) { ctx.fillStyle = 'rgba(255,240,180,0.8)'; for (let i = 0; i < 3; i++) { const u = (st.t * 0.6 + i / 3) % 1; ctx.fillRect(Math.round(x - 12 + i * 12 + Math.sin(st.t * 2 + i) * 2), Math.round(y - 10 - u * 26), 1, 2); } }
        ctx.globalCompositeOperation = 'source-over'; break;
      }
      case 'block': if (e.coffin) put(G.critters.spr('coffin'), 13, 29); else put(S.block, 12, 27); break;
      case 'bargate': put(S.bargate, 12, 28); break;
      case 'plate': put(S.plate[e.heavy ? 'heavy' : 'light'][e.down ? 1 : 0], 11, 20); break;
      case 'dclone': if (e.owner) drawDemon(st, e, x, y, e.owner); break;
      case 'trap': put(S.trap[e.up ? 2 : e.warn ? 1 : 0], 12, 20); break;
      case 'ring': { const im = S.ringShot[Math.floor(e.t * 16) % 2]; ctx.globalAlpha = 0.35; put(im, 6 + Math.round(e.vx * 0.02), 6); ctx.globalAlpha = 1; put(im, 6, 6); break; }
      case 'shroom': {
        if (e.swell > 0) { const k = 1 - e.swell / 0.8; ctx.strokeStyle = `rgba(170,230,80,${0.3 + k * 0.6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 2, 30 * K, 30 * K / 1.3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = `rgba(170,230,80,${0.08 + k * 0.12})`; ctx.fill(); }
        const j = e.swell > 0 ? Math.round(Math.sin(e.t * 50)) : 0; put(S.shroom[e.swell > 0 ? 1 : 0], 10 + j, 23); break;
      }
      case 'puddle': {
        const k = Math.max(0, Math.min(1, e.t / 0.3, (e.life - e.t) / 0.8)); ctx.globalAlpha = k;
        if (e.big) { bogPool(e, x, y, st.t); ctx.globalAlpha = 1; break; }
        ctx.fillStyle = '#4a2e5a'; ctx.beginPath(); ctx.ellipse(x, y, 16, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#6a9a34'; ctx.beginPath(); ctx.ellipse(x - 1, y - 1, 12, 4.2, 0, 0, Math.PI * 2); ctx.fill();
        if (Math.floor(e.t * 3 + e.x) % 2) { ctx.fillStyle = '#d8f070'; ctx.fillRect(x + 3, y - 3, 2, 2); } else { ctx.fillStyle = '#b080d0'; ctx.fillRect(x - 5, y - 2, 2, 2); }
        ctx.globalAlpha = 1; break;
      }
      case 'wave': { const r = (e.r0 + e.t * e.v) * K, k = Math.max(0, 1 - (e.r0 + e.t * e.v) / e.max); ctx.strokeStyle = `rgba(210,190,140,${0.25 + k * 0.6})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y - 2, r, r / 1.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = `rgba(255,250,220,${k * 0.6})`; ctx.lineWidth = 1; ctx.stroke(); break; }
      case 'leech': {
        const im = S.leech[Math.floor(e.t * (e.state === 'crawl' ? 6 : 3)) % 2], w = G.iw(im), h = G.ih(im);
        if (e.state === 'lurk') { drawBogRipple(x, y, e.t, false); break; }
        if (e.state === 'coil') drawBogRipple(x, y, e.t, true);
        ctx.save(); ctx.translate(x, y - Math.round((e.air || 0) * K)); if (e.face > 0) ctx.scale(-1, 1);
        if (e.state === 'coil') { const up = Math.min(1, e.st / 0.25); ctx.beginPath(); ctx.rect(-30, -50, 60, 48); ctx.clip(); ctx.translate(0, 10 - up * 12); ctx.rotate(1.1 + Math.sin(e.t * 22) * 0.18); ctx.drawImage(im, -w / 2 + 4, -h / 2 - 2); }
        else if (e.state === 'spring') { ctx.rotate((0.5 - Math.min(1, e.st / 0.42)) * 1.2); ctx.drawImage(im, -w / 2, -h / 2 - 2); }
        else if (e.state === 'latched') { const s = 0.82 + Math.sin(e.t * 10) * 0.07; ctx.translate(0, -20); ctx.rotate(1.25); ctx.scale(s, s); ctx.drawImage(im, -w / 2, -h / 2); }
        else if (e.state === 'curl') { ctx.rotate(Math.sin(e.t * 14) * 0.2); ctx.drawImage(im, -w / 2, -h + 3); }
        else ctx.drawImage(im, -w / 2, -h + 3);
        ctx.restore();
        if (e.state === 'curl') stars(x, y - 16, e.t);
        break;
      }
      case 'stormlet': {
        const ch = e.charge || 0, dk = e.state === 'follow' && ch > 1.0, im = S.stormlet[(dk ? 2 : 0) + Math.floor(e.t * 3) % 2], hy = 50 + Math.round(Math.sin(e.t * 3) * 2), sh = dk && ch > 1.6 ? Math.round(Math.sin(e.t * 60)) : 0;
        if (e.state === 'follow' && ch > 0.3) { ctx.fillStyle = 'rgba(170,210,255,0.7)'; for (let i = 0; i < 4; i++) { const u = (e.t * 2.6 + i * 0.27) % 1; ctx.fillRect(Math.round(x - 9 + i * 6), Math.round(y - hy + 8 + u * (hy - 10)), 1, 3); } }
        ctx.globalAlpha = e.state === 'spent' ? 0.55 : 1; put(im, (G.iw(im) >> 1) + sh, hy + (G.ih(im) >> 1)); ctx.globalAlpha = 1;
        if (dk && Math.floor(e.t * 12) % 3 === 0) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,246,160,0.9)'; ctx.lineWidth = 1; ctx.beginPath(); const a = e.t * 7; ctx.moveTo(x + Math.cos(a) * 14, y - hy + Math.sin(a) * 6); ctx.lineTo(x + Math.cos(a) * 18 + 3, y - hy + Math.sin(a) * 6 + 4); ctx.lineTo(x + Math.cos(a) * 16, y - hy + Math.sin(a) * 6 + 7); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
        break;
      }
      case 'carp': {
        const tgt = (e.state === 'aim' || (e.state === 'leap' && !e.back));
        if (tgt) { const tx = x + (e.tx - e.x) * K, ty = y + (e.ty - e.y) * K, k = e.state === 'aim' ? Math.min(1, e.st / 0.6) : 1; ctx.strokeStyle = `rgba(255,80,60,${0.35 + 0.45 * (Math.floor(st.t * 10) % 2)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(tx, ty, 5 + 9 * k, 2 + 3 * k, 0, 0, Math.PI * 2); ctx.stroke(); }
        if (e.state === 'swim' || e.state === 'aim') { drawWaterRipple(x, y, e.t, e.state === 'aim'); break; }
        const im = S.carp[Math.floor(e.t * (e.state === 'flop' ? 9 : 6)) % 2], w = G.iw(im), h = G.ih(im);
        ctx.save(); ctx.translate(x, y - Math.round((e.air || 0) * K)); if (e.face > 0) ctx.scale(-1, 1);
        if (e.state === 'leap') { const k = Math.min(1, e.st / (e.back ? 0.55 : 0.7)); ctx.rotate((0.5 - k) * 1.3); ctx.drawImage(im, -w / 2, -h / 2 - 4); }
        else if (e.state === 'stuck') { ctx.save(); ctx.beginPath(); ctx.rect(-30, -60, 60, 62); ctx.clip(); ctx.translate(0, -14); ctx.rotate(1.2); ctx.drawImage(im, -w / 2 + 4, -h / 2 - 6); ctx.restore(); ctx.fillStyle = 'rgba(206,242,255,0.72)'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1; ctx.stroke(); }
        else { ctx.rotate(Math.sin(e.t * 18) * 0.18); ctx.drawImage(im, -w / 2, -h + 4); }
        ctx.restore();
        if (e.state === 'flop') stars(x, y - 22, e.t);
        break;
      }
      case 'spike': if (e.icy) {
        if (e.t < 0) break;
        if (e.t < e.warn) {
          const k = e.t / e.warn; ctx.fillStyle = `rgba(20,40,90,${0.2 + k * 0.35})`; ctx.beginPath(); ctx.ellipse(x, y - 2, 3 + k * 6, 1.5 + k * 2.4, 0, 0, Math.PI * 2); ctx.fill();
          if (k > 0.35) { const yy = y - 6 - (1 - k) * 140; ctx.drawImage(S.icicle, x - 5, Math.round(yy) - 24); }
        } else { const u = e.t - e.warn; if (u < 0.3) { ctx.globalAlpha = 1 - u / 0.3; ctx.drawImage(S.icicle, x - 5, y - 26); ctx.globalAlpha = 1; } const k = Math.min(1, u / 0.4), cols = ['#e8f8ff', '#9ad8f4', '#5ab0e0']; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, r = 3 + k * 14; ctx.fillStyle = cols[i % 3]; ctx.globalAlpha = 1 - k; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 4 + Math.sin(a) * r * 0.5 - 8 * k + k * k * 10), 3, 2); } ctx.globalAlpha = 1; }
        break;
      } if (e.fire) {
        if (e.t < 0) break;
        ctx.globalCompositeOperation = 'lighter';
        if (e.t < e.warn) {
          const k = e.t / e.warn; ctx.fillStyle = `rgba(255,${90 + k * 80},30,${0.25 + k * 0.4})`; ctx.beginPath(); ctx.ellipse(x, y - 2, 6 + k * 6, 2.5 + k * 2.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffd060'; for (let i = 0; i < 4; i++) { const a = e.t * 7 + i * 1.6, r = 3 + k * 6; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 2 + Math.sin(a) * r * 0.45 - k * 3), 2, 2); }
        } else {
          const u = e.t - e.warn, k = u < 0.06 ? u / 0.06 : u > 0.4 ? Math.max(0, 1 - (u - 0.4) / 0.2) : 1, h = Math.round(44 * k);
          if (h > 0) for (let j = 0; j < h; j += 2) { const q = j / h, w = Math.round((7 - q * 4) + Math.sin(e.t * 40 + j) * 1.5); ctx.fillStyle = q < 0.3 ? 'rgba(255,240,170,0.9)' : q < 0.7 ? 'rgba(255,170,50,0.85)' : 'rgba(255,90,30,0.7)'; ctx.fillRect(x - w, y - j - 2, w * 2, 2); }
        }
        ctx.globalCompositeOperation = 'source-over';
        break;
      } if (e.water) {
        if (e.t < 0) break;
        if (e.t < e.warn) {
          const k = e.t / e.warn; ctx.fillStyle = 'rgba(40,90,150,0.55)'; ctx.beginPath(); ctx.ellipse(x, y - 2, 6 + k * 6, 2.5 + k * 2.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(220,245,255,0.9)'; for (let i = 0; i < 4; i++) { const a = e.t * 9 + i * 1.6, r = 2 + k * 6; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 2 + Math.sin(a) * r * 0.45 - (i & 1)), 2, 2); }
        } else {
          const u = e.t - e.warn, k = u < 0.06 ? u / 0.06 : u > 0.4 ? Math.max(0, 1 - (u - 0.4) / 0.2) : 1, h = Math.round(42 * k), wob = Math.round(Math.sin(e.t * 40));
          if (h > 0) {
            ctx.fillStyle = 'rgba(70,140,220,0.85)'; ctx.fillRect(x - 6 + wob, y - h, 12, h);
            ctx.fillStyle = 'rgba(170,225,255,0.9)'; ctx.fillRect(x - 3 + wob, y - h, 4, h); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2 + wob, y - h, 2, h);
            ctx.fillStyle = 'rgba(230,248,255,0.95)'; for (let i = 0; i < 6; i++) { const a = i * 1.05 + e.t * 12; ctx.fillRect(Math.round(x + Math.cos(a) * 8), Math.round(y - h + Math.sin(a) * 3), 3, 3); }
            ctx.fillStyle = 'rgba(200,235,255,0.7)'; ctx.beginPath(); ctx.ellipse(x, y - 1, 11, 3.5, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
        break;
      } {
        if (e.t < 0) break;
        if (e.t < e.warn) {
          const k = e.t / e.warn, j = Math.floor(e.t * 30) % 2;
          ctx.fillStyle = 'rgba(60,36,20,0.75)'; ctx.beginPath(); ctx.ellipse(x, y - 2, 6 + k * 5, 2.5 + k * 2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#2a1a10'; for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, r = 3 + k * 7; ctx.fillRect(Math.round(x + Math.cos(a) * r) + j, Math.round(y - 2 + Math.sin(a) * r * 0.45), 2, 1); }
          if (k > 0.6) { ctx.fillStyle = '#f4f0d0'; ctx.fillRect(x - 1 + j, y - 4, 2, 2); }
        } else {
          const u = e.t - e.warn, k = u < 0.07 ? u / 0.07 : u > 0.4 ? Math.max(0, 1 - (u - 0.4) / 0.2) : 1, im = S.spike, h = Math.round(G.ih(im) * k);
          if (h > 0) ctx.drawImage(im, 0, 0, G.iw(im), h, x - 7, y + 1 - h, G.iw(im), h);
        }
        break;
      }
      case 'bomb': {
        const left = e.fuse - e.t, im = S.bombObj[Math.floor(e.t * 10) % 2]; if (e.afloat) { const q = (e.t * 0.9) % 1; G.water.ring(ctx, x, y - 1, 7 + q * 7, 0.7 * (1 - q)); G.water.ring(ctx, x, y - 1, 7, 0.7); } put(im, 8, 16 - (e.afloat ? Math.round(1.5 + Math.sin(e.t * 5)) : 0));
        if (left < 1.2 && Math.floor(e.t * (left < 0.5 ? 24 : 12)) % 2) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,60,30,0.7)'; ctx.beginPath(); ctx.arc(x, y - 6, 9, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
        break;
      }
      case 'pick': if (e.life > 2 || Math.floor(e.t * 10) % 2) { const im = S[e.kind], z = e.t < 0.34 ? Math.sin(e.t / 0.34 * Math.PI) * 17 : e.t < 0.54 ? Math.sin((e.t - 0.34) / 0.2 * Math.PI) * 6 : Math.abs(Math.sin((e.t - 0.54) * 5)) * 3; put(im, G.iw(im) >> 1, G.ih(im) + Math.round(z)); } break;
      case 'fx': drawFx(e, x, y); break;
      default: if (G.quests) G.quests.drawEnt(ctx, st, e, x, y);
    }
  }

  function drawCatfish(st, e, x, y) {
    const S = G.spr, sh = e.shake > 0 ? Math.round(Math.sin(e.t * 70) * 1.5) : 0, land = ['fly', 'stun', 'hop'].includes(e.state);
    if (land) {
      const im = S.catBelly[e.state === 'stun' ? Math.floor(e.t * 6) % 2 : 0], air = Math.round((e.air || 0) * K);
      if (e.dying) ctx.globalAlpha = Math.max(0.2, e.vis);
      ctx.drawImage(im, x - 36, y - 30 - air);
      if (e.dying && Math.floor(e.t * 16) % 2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(im, x - 36, y - 30 - air); ctx.globalCompositeOperation = 'source-over'; }
      ctx.globalAlpha = 1;
      if (e.state === 'stun' && !e.dying) { ctx.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const a = e.t * 5 + i * 2.1; ctx.fillRect(Math.round(x - 18 + Math.cos(a) * 9), Math.round(y - 34 + Math.sin(a) * 3), 2, 2); } }
      return;
    }

    if (e.vis < 1) {
      ctx.fillStyle = 'rgba(8,18,30,0.42)'; ctx.beginPath(); ctx.ellipse(x + Math.sin(e.t * 3) * 2, y - 4, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(220,245,255,0.35)'; ctx.lineWidth = 1; const r = (e.t * 20) % 24; ctx.beginPath(); ctx.ellipse(x, y - 4, 10 + r, 3 + r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const vis = Math.max(0, Math.min(1, e.vis)); if (vis <= 0) return;
    const im = S.catHead[e.state === 'inhale' ? 1 : 0], h = Math.round(G.ih(im) * vis), wide = e.state === 'gulp' ? 8 : 0;
    ctx.drawImage(im, 0, 0, G.iw(im), h, x - 32 + sh - wide / 2, y + 2 - h, G.iw(im) + wide, h);
    ctx.strokeStyle = 'rgba(230,248,255,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + 1, 26 + Math.sin(e.t * 6) * 2, 5, 0, 0, Math.PI * 2); ctx.stroke();
    if (e.state === 'inhale' && e.st > 0.3) {
      ctx.fillStyle = 'rgba(235,250,255,0.8)';
      for (let i = 0; i < 10; i++) { const a = i * 0.63, r = 70 - ((e.t * 90 + i * 23) % 64); ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 12 + Math.sin(a) * r * 0.7), 3, 1); }
    }
  }


  function drawCrow(st, e, x, y) {
    const S = G.spr, sh = e.shake > 0 ? Math.round(Math.sin(e.t * 70) * 1.5) : 0, air = Math.round((e.air || 0) * K);
    if (e.state === 'swoop' && e.tx != null && !e.fired) {
      const mx = x + Math.round((e.tx - e.x) * K), my = y + Math.round((e.ty - e.y) * K), r = 10 + Math.sin(st.t * 20) * 2;
      ctx.strokeStyle = 'rgba(255,60,40,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(mx, my - 2, r, r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,60,40,0.9)'; ctx.fillRect(mx - 1, my - 8, 2, 4); ctx.fillRect(mx - 1, my + 2, 2, 3); ctx.fillRect(mx - 14, my - 3, 4, 2); ctx.fillRect(mx + 10, my - 3, 4, 2);
    }
    const down = e.state === 'stun' || (e.state === 'fall' && e.air < 8) || (e.state === 'reignite' && !e.fired) || e.dying;
    if (down) {
      const im = S.crowDown; if (e.dying) ctx.globalAlpha = Math.max(0.2, e.vis);
      ctx.drawImage(im, x - 28 + sh, y - 26);
      if (e.dying && Math.floor(e.t * 16) % 2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(im, x - 28, y - 26); ctx.globalCompositeOperation = 'source-over'; }
      ctx.globalAlpha = 1;
      if (e.state === 'stun' && !e.dying) {
        ctx.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const a = e.t * 5 + i * 2.1; ctx.fillRect(Math.round(x + Math.cos(a) * 10), Math.round(y - 30 + Math.sin(a) * 3), 2, 2); }
        ctx.fillStyle = 'rgba(220,220,230,0.5)'; for (let i = 0; i < 3; i++) { const u = (e.t * 0.8 + i / 3) % 1; ctx.fillRect(Math.round(x - 8 + i * 8 + Math.sin(u * 6 + i) * 3), Math.round(y - 16 - u * 26), 3, 3); }
      }
      if (e.state === 'reignite') { const k = e.st / 0.6; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,140,40,${0.2 + k * 0.5})`; for (let i = 0; i < 8; i++) { const a = i * 0.785 + e.t * 3, r = 10 + k * 14; ctx.fillRect(Math.round(x + Math.cos(a) * r) - 2, Math.round(y - 12 + Math.sin(a) * r * 0.5) - 4, 4, 6); } ctx.globalCompositeOperation = 'source-over'; }
      return;
    }
    const im = S.crow[Math.floor(e.t * (e.state === 'swoop' && e.fired ? 3 : 7)) % 2], bx = x - 30 + sh, by = y - air - G.ih(im) + 8;

    const blz = e.blaze > 0, hot = e.state === 'fan' && !e.fired ? 1.6 : e.state === 'reignite' ? 1.8 : blz ? 1.45 + Math.sin(e.t * 14) * 0.1 : 1, cy = by + 26, R = 30 * hot;
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, cy, 0, x, cy, R); g.addColorStop(0, blz ? 'rgba(255,236,170,0.6)' : 'rgba(255,170,60,0.45)'); g.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = g; ctx.fillRect(x - R, cy - R, R * 2, R * 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(im, bx, by);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 10; i++) { const a = i * 0.63 + e.t * 2, u = (e.t * 1.6 + i * 0.37) % 1, r = 14 + (i % 3) * 5; ctx.fillStyle = u < 0.4 ? 'rgba(255,230,140,0.8)' : 'rgba(255,120,40,0.7)'; ctx.fillRect(Math.round(x + Math.cos(a) * r * 1.3), Math.round(cy + Math.sin(a) * r * 0.6 - u * 14), 2, 3); }
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawFrozen(e, x, y) {
    const w = 26, h = 28, X = x - 13, Y = y - 27; ctx.fillStyle = 'rgba(150,215,255,0.4)'; ctx.fillRect(X, Y, w, h);
    ctx.fillStyle = 'rgba(110,180,240,0.35)'; ctx.fillRect(X, Y + h - 5, w, 5); ctx.fillRect(X + w - 4, Y, 4, h - 5);
    ctx.fillStyle = 'rgba(200,240,255,0.35)'; ctx.fillRect(X, Y, w, 3);
    ctx.strokeStyle = 'rgba(232,250,255,0.9)'; ctx.lineWidth = FP; ctx.strokeRect(X + FP / 2, Y + FP / 2, w - FP, h - FP);
    ctx.strokeStyle = 'rgba(90,160,220,0.7)'; ctx.beginPath(); ctx.moveTo(X + FP, Y + h - FP / 2); ctx.lineTo(X + w - FP / 2, Y + h - FP / 2); ctx.lineTo(X + w - FP / 2, Y + FP); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 16; k++) ctx.fillRect(X + 3 + k * FP, Y + 12 - k * FP, FP, FP); for (let k = 0; k < 8; k++) ctx.fillRect(X + 4 + k * FP, Y + 15 - k * FP, FP, FP);
    ctx.fillRect(X + 3, Y + 3, 3, FP); ctx.fillRect(X + 3, Y + 3, FP, 2);
    ctx.fillStyle = 'rgba(200,236,255,0.7)'; for (let k = 0; k < 10; k++) ctx.fillRect(X + 16 + ((k * 3) % 4) * FP, Y + 8 + k * FP * 2, FP, FP * 2);
    twinkle(X + w - 5, Y + 4, 1.5, '#ffffff', 'rgba(230,250,255,0.9)');
    if (e.ice < 0.6 && Math.floor(e.t * 12) % 2) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(X, Y, w, h); }
  }


  function drawWolf(st, e, x, y) {
    const S = G.spr, R = e.face > 0, sh = e.shake > 0 ? Math.round(Math.sin(e.t * 70) * 1.5) : 0, air = Math.round((e.air || 0) * K);
    const moving = ['prowl', 'charge'].includes(e.state) && !(e.state === 'charge' && !e.fired), f = moving ? Math.floor(e.t * (e.state === 'charge' ? 12 : 6)) % 2 : 0;
    const bare = (R ? S.wolfR : S.wolf)[f], arm = (R ? S.wolfAR : S.wolfA)[f], crouch = e.state === 'charge' && !e.fired ? 3 : 0, bx = x - 32 + sh, by = y - 44 - air + crouch;
    if (e.state === 'charge' && !e.fired && e.dx != null) {
      ctx.fillStyle = Math.floor(st.t * 12) % 2 ? 'rgba(255,70,50,0.9)' : 'rgba(255,170,120,0.8)';
      for (let i = 1; i <= 5; i++) { const px = x + e.dx * (20 + i * 14) * K, py = y - 4 + e.dy * (20 + i * 14) * K; ctx.fillRect(Math.round(px) - 2, Math.round(py) - 2, 4, 4); }
    }
    if (e.state === 'pounce' && e.land && e.fired < 2) { const k = Math.min(1, e.st / 0.35), X = x + (e.land[0] - e.x) * K, Y = y + (e.land[1] - e.y) * K; ctx.fillStyle = `rgba(255,70,50,${0.12 + 0.18 * k})`; ctx.beginPath(); ctx.ellipse(X, Y, 26 * K * k, 20 * K * k, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = `rgba(255,110,80,${0.5 + 0.4 * k})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(X, Y, 26 * K, 20 * K, 0, 0, 6.2832); ctx.stroke(); }
    if (e.armor && !e.dying) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, by + 26, 0, x, by + 26, 36); g.addColorStop(0, `rgba(140,210,255,${e.armor === 1 ? 0.14 : 0.28})`); g.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 36, by - 10, 72, 72); ctx.globalCompositeOperation = 'source-over'; }
    if (e.dying) ctx.globalAlpha = Math.max(0.2, e.vis);
    ctx.drawImage(e.armor ? arm : bare, bx, by);
    if (e.state === 'refreeze' && e.armor < 2) { ctx.globalAlpha = Math.min(1, e.st / 1.1) * 0.85; ctx.drawImage(arm, bx, by); ctx.globalAlpha = 1; }
    if (e.dying && Math.floor(e.t * 16) % 2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(bare, bx, by); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = 1;
    if (e.state === 'charge' && e.fired) { ctx.fillStyle = 'rgba(235,245,255,0.75)'; for (let i = 0; i < 6; i++) { const u = (e.t * 3 + i / 6) % 1; ctx.fillRect(Math.round(x - e.dx * (16 + u * 26) * K + Math.sin(i * 2.1) * 8), Math.round(y - 3 - e.dy * (16 + u * 26) * K - u * 6), 3, 3); } }
    if (e.state === 'stagger' || (e.melt > 0 && !e.armor && e.state !== 'refreeze' && Math.floor(e.t * 3) % 3 === 0)) { ctx.fillStyle = `rgba(235,240,248,${e.state === 'stagger' ? 0.7 : 0.35})`; for (let i = 0; i < 4; i++) { const u = (e.t * 0.9 + i / 4) % 1; ctx.fillRect(Math.round(x - 14 + i * 9 + Math.sin(u * 6 + i) * 3), Math.round(by + 16 - u * 26), 4, 4); } }
    if (e.state === 'bonk') { ctx.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const a = e.t * 6 + i * 2.1; ctx.fillRect(Math.round(x + (R ? 18 : -18) + Math.cos(a) * 8), Math.round(by + 6 + Math.sin(a) * 3), 2, 2); } }
  }

  function drawCloud(x, y, t) {
    for (const [ox, oy, r] of [[0, 0, 7], [-7, 1, 5], [7, 1, 5], [-3, -3, 4], [4, -3, 4]]) { ctx.fillStyle = 'rgba(170,186,224,0.95)'; ctx.beginPath(); ctx.ellipse(x + ox, y + oy + 1, r + 1, r * 0.6 + 1, 0, 0, Math.PI * 2); ctx.fill(); }
    for (const [ox, oy, r] of [[0, 0, 7], [-7, 1, 5], [7, 1, 5], [-3, -3, 4], [4, -3, 4]]) { ctx.fillStyle = '#dfe8f8'; ctx.beginPath(); ctx.ellipse(x + ox, y + oy, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x + ox - FP, y + oy - FP * 2, r - FP * 2, r * 0.6 - FP * 2, 0, 0, Math.PI * 2); ctx.fill(); }
    for (let i = 0; i < 2; i++) { const a = t * 4 + i * 3.1; dot(x + Math.cos(a) * 9, y + 3 + Math.sin(a) * 2, FP, FP, 'rgba(255,255,255,0.8)'); }
  }
  function drawFx(e, x, y) {
    const k = e.t / (e.life || 0.45);
    if (e.kind === 'chips') {
      for (const c of e.parts) { const t = e.t, tl = (c.vz + Math.sqrt(c.vz * c.vz + 2 * 465 * 10)) / 465, u = t - tl, z = u < 0 ? 10 + c.vz * t - 232 * t * t : Math.max(0, c.vz * 0.6 * u - 232 * u * u), f = u < 0 ? t : tl + u * 0.6, r = c.r * (1 - k * k); if (r < 0.3) continue; ctx.fillStyle = c.c; const s = Math.ceil(r * 2) / 2; ctx.fillRect(snap(x + c.vx * f), snap(y + c.vy * f - z), s, s); } return;
    }
    if (e.kind === 'hitspark') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(e.a * 6.28); ctx.fillStyle = '#fff6d0'; for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); const a = 4 + k * 13, b = (i & 1 ? 10 : 17) * (1 - k), w = 1.3 * (1 - k); ctx.beginPath(); ctx.moveTo(a, -w); ctx.lineTo(a + b, 0); ctx.lineTo(a, w); ctx.fill(); } G.light.glow(ctx, 0, 0, 25, [255, 220, 150], 1 - k); ctx.restore(); return;
    }
    if (e.kind === 'hitring') {
      const r = 6 + 29 * Math.sqrt(k); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,232,170,${1 - k})`; ctx.lineWidth = 4.5 * (1 - k) + 0.5; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.74, 0, 0, 6.29); ctx.stroke(); G.light.glow(ctx, x, y, 46, [255, 190, 110], (1 - k) * 0.9); ctx.restore(); return;
    }
    if (e.kind === 'coinfly') {
      const q = k * k, tx = x + (315 - x) * q, ty = y + (15 - y) * q - Math.sin(k * Math.PI) * 20, im = G.spr.coin, w = Math.abs(Math.cos(e.t * 12)); ctx.drawImage(im, tx - G.iw(im) / 2 * w, ty - G.ih(im) / 2, G.iw(im) * w, G.ih(im)); return;
    }
    if (e.kind === 'clink') {
      const u = 1 - k, L = 2 + u * 5;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * u; ctx.fillStyle = '#ffe9a0'; ctx.fillRect(snap(x - 2.5), snap(y - 2.5), 5, 5); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      twinkle(x, y, L, '#ffffff', k < 0.5 ? '#fff3b0' : '#ffc84a');
      if (k < 0.6) { twinkle(x, y, L * 0.45, '#ffffff', '#ffffff'); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, r = 2 + k * 9; dot(x + Math.cos(a) * r, y + Math.sin(a) * r, FP * 2, FP * 2, i % 2 ? '#ffe066' : '#ffffff'); } }
      return;
    }
    if (e.kind === 'smoke') {
      const L = []; for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, r = 3 + k * 11; L.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 - k * 10, 4.5 + k * 6 - (i % 2) * 1.5]); }
      ctx.globalAlpha = 0.95 * (1 - k * k); cluster(L, '#c4c8de', '#ffffff', null); ctx.globalAlpha = 1;
      return;
    }
    if (e.kind === 'bloom') {
      if (k < 0.45) { const u = k / 0.45; ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,220,150,${0.8 - u * 0.5})`; ctx.lineWidth = 3.5 - u * 1.5; ctx.beginPath(); ctx.ellipse(x, y, 4 + u * 16, (4 + u * 16) * 0.75, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = `rgba(255,255,240,${1 - u * 0.6})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(x, y, 4 + u * 16, (4 + u * 16) * 0.75, 0, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + u * 2, r = 4 + u * 16; twinkle(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75, 2 * (1 - u), '#ffffff', 'rgba(255,240,190,0.9)'); }
        ctx.globalCompositeOperation = 'source-over'; }
      if (k > 0.3) { const u = (k - 0.3) / 0.7;
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4 + u * 1.4, r = 14 + u * 16, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.75 + u * u * 10;
          ctx.save(); ctx.translate(px, py); ctx.rotate(a + u * 5); ctx.globalAlpha = 1 - u * u;
          ctx.fillStyle = '#e888a8'; ctx.beginPath(); ctx.ellipse(FP, FP, 6.5, 3.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffb8d0'; ctx.beginPath(); ctx.ellipse(0, 0, 6.5 - FP, 3.3 - FP, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff4f8'; ctx.beginPath(); ctx.ellipse(-1.6, -0.8, 2.8, 1.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f098b8'; ctx.fillRect(-4, -FP / 2, 7, FP);
          ctx.restore(); }
        ctx.globalAlpha = 1; }
      return;
    }
    if (e.kind === 'bubble') { const yy = y - k * 14, r = 1.5 + k * 1.5; ctx.fillStyle = `rgba(150,210,80,${0.25 * (1 - k)})`; ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = `rgba(190,240,110,${1 - k})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1 - k; dot(x - r * 0.5, yy - r * 0.6, FP, FP, '#f4ffd8'); ctx.globalAlpha = 1; return; }
    if (e.kind === 'spore') { ctx.globalAlpha = 1 - k; for (let i = 0; i < 18; i++) { const a = i * 0.349 + 0.2, r = 6 + k * 44, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.7 - k * 6; disc(px + 1.5, py + 1.5, 1.5, i % 2 ? '#8ab040' : '#8a58b8'); disc(px + 1.5 - FP, py + 1.5 - FP, 1, i % 2 ? '#c8f06e' : '#b47ade'); dot(px + 1, py + 1, FP, FP, i % 2 ? '#f4ffd0' : '#ecd8ff'); } ctx.globalAlpha = 1; return; }
    if (e.kind === 'mudsplat') { const C = [['#3e342a', '#6a5a48', '#9a8a70'], ['#241e18', '#3e342a', '#5a4c3c'], ['#6a5a48', '#9a8a70', '#c4b494']]; for (let i = 0; i < 12; i++) { const a = i * 0.52 + 0.2, r = 3 + k * (14 + (i % 3) * 5); chip(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6 - 8 * k + k * k * 20, i % 4 ? 3 : 2, i % 4 ? 2.5 : 2, C[i % 3]); } return; }
    if (e.kind === 'purify') { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(120,200,255,${0.6 * (1 - k)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 4 + k * 12, 2 + k * 5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = `rgba(235,250,255,${0.9 * (1 - k)})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(x, y - FP, 4 + k * 12, 2 + k * 5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1 - k; for (let i = 0; i < 4; i++) twinkle(x - 8 + i * 5 + 1, y - 3 - k * 12 - (i % 2) * 4 + 1, 1, '#ffffff', 'rgba(180,235,255,0.9)'); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; return; }
    if (e.kind === 'zap') { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const a = i * 1.05 + e.x, r = 4 + k * 14, P = [[x, y], [x + Math.cos(a) * r * 0.5 + Math.sin(a * 3) * 3, y + Math.sin(a) * r * 0.5], [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7]];
      for (const [w, c] of [[1.5, `rgba(${i & 1 ? '255,226,120' : '110,180,255'},${0.7 * (1 - k)})`], [FP, `rgba(255,255,255,${1 - k})`]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); P.forEach(([u, v], j) => j ? ctx.lineTo(u, v) : ctx.moveTo(u, v)); ctx.stroke(); }
      dot(P[2][0], P[2][1], FP, FP, '#ffffff'); } ctx.globalCompositeOperation = 'source-over'; }
    if (e.kind === 'steam') { const L = []; for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 3 + k * 10, s = 5 + k * 4; L.push([x + Math.cos(a) * r, y - k * 22 - (i % 3) * 4, s / 2]); } ctx.globalAlpha = 0.8 * (1 - k); cluster(L, '#c4c4d0', '#f0f0f4', null); ctx.globalAlpha = 1; return; }
    if (e.kind === 'mirror') {
      const r = 8 + e.t / 0.45 * 90; ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,214,120,${0.7 * (1 - k)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,235,${1 - k})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(200,160,255,${0.6 * (1 - k)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, r * 0.8, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1 - k; for (let i = 0; i < 8; i++) { const a = i * 0.785 + k * 2; twinkle(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.62, 2, '#ffffff', 'rgba(255,240,190,0.9)'); } ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over'; return;
    }
    if (e.kind === 'flare') {
      const r = 10 + k * 140; ctx.globalCompositeOperation = 'lighter';
      if (k < 0.6) { const g = ctx.createRadialGradient(x, y, 0, x, y, 60); g.addColorStop(0, `rgba(255,250,220,${0.7 * (1 - k / 0.6)})`); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 60, y - 60, 120, 120); }
      ctx.strokeStyle = `rgba(255,220,150,${0.7 * (1 - k)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,240,${1 - k})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; return;
    }
    if (e.kind === 'burn') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; for (let i = 0; i < 9; i++) { const u = (k + i / 9) % 1, fx = x - 12 + i * 3 + Math.sin(i * 2 + k * 9) * 2, fy = y - u * 26, s = 1 - u * 0.5;
        dot(fx, fy, 3 * s + FP, 4 * s, u < 0.4 ? '#ffb040' : '#e0501c'); dot(fx + FP, fy + 1, 2 * s, 2.5 * s, u < 0.4 ? '#ffe68c' : '#ff8a30'); dot(fx + 1, fy - FP, FP, FP * 2, '#fff4c0'); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; return; }
    if (e.kind === 'sand') { const C = [['#c8a060', '#f0d8a0', '#fff4d8'], ['#9a7440', '#c8a060', '#e8c888'], ['#e0c08a', '#fff0c8', '#ffffff']]; ctx.globalAlpha = 1 - k; for (let i = 0; i < 11; i++) { const a = i * 0.57, r = 4 + k * (16 + (i % 3) * 5); chip(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6 - k * 10, i % 2 ? 2.5 : 3, 2, C[i % 3]); if (i % 3 === 0) dot(x + Math.cos(a + 0.3) * r * 0.8, y + Math.sin(a + 0.3) * r * 0.5 - k * 12, FP, FP, '#fff0c8'); } ctx.globalAlpha = 1; return; }
    if (e.kind === 'shimmer') { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const r = 4 + k * (14 + i * 6); ctx.strokeStyle = `rgba(255,${170 + i * 30},${150 + i * 30},${0.75 * (1 - k)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y - i * 5, r, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = `rgba(255,255,240,${0.6 * (1 - k)})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(x, y - i * 5 - FP, r, r * 0.5, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      ctx.globalAlpha = 1 - k; for (let i = 0; i < 3; i++) twinkle(x + Math.sin(i * 2.4 + k * 4) * (6 + k * 12), y - 6 - i * 6 - k * 8, 1.5, '#ffffff', 'rgba(255,220,200,0.9)'); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; return; }
    if (e.kind === 'frost') { ctx.globalAlpha = 1 - k; for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 2 + k * 9, px = x + Math.cos(a) * r + 1, py = y + Math.sin(a) * r * 0.6 + 1; twinkle(px, py, 1.5, '#ffffff', 'rgba(190,235,255,0.95)'); dot(px - 1, py - 1, FP, FP, 'rgba(220,245,255,0.9)'); dot(px + 1, py + 1, FP, FP, 'rgba(220,245,255,0.9)'); } ctx.globalAlpha = 1; return; }
    if (e.kind === 'icebreak') { const C = [['#b8e4f8', '#e8f8ff', '#ffffff'], ['#5ab0e0', '#9ad8f4', '#d8f2ff'], ['#2a78b0', '#5ab0e0', '#9ad8f4']]; for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = 3 + k * (12 + (i % 3) * 4), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.6 - 6 * k + k * k * 18; chip(px, py, 3, 2, C[i % 3]); if (i % 3 === 0 && k < 0.5) twinkle(px + 1, py - 1, 1, '#ffffff', 'rgba(230,250,255,0.9)'); } return; }
    if (e.kind === 'puff') { const L = []; for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.5, r = 4 + k * 14, s = Math.max(1, 7 - k * 6); L.push([x + Math.cos(a) * r, y + Math.sin(a) * r - k * 9, s / 2 + FP]); } ctx.globalAlpha = 1 - k; cluster(L, '#c8cce4', '#ffffff', null); ctx.globalAlpha = 1; }
    else if (e.kind === 'shard') {
      const C = [['#2a4c90', '#3a72c8', '#7aa4e0'], ['#b8c4dc', '#e8eef8', '#ffffff'], ['#1a2e60', '#2a4c90', '#4a74c0'], ['#4a74c0', '#7aa4e0', '#c0d8f8']];
      ctx.globalAlpha = 1 - k * 0.6; for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = 3 + k * (12 + (i % 3) * 4); chip(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 + k * k * 16, i % 2 ? 3 : 2, i % 3 ? 2 : 2.5, C[i % 4]); }
      ctx.globalAlpha = 1;
    }
    else if (e.kind === 'boom') {
      const r = 8 + k * 34;
      ctx.globalCompositeOperation = 'lighter';
      if (k < 0.5) { const g = ctx.createRadialGradient(x, y, 0, x, y, 30 * (1 - k)); g.addColorStop(0, 'rgba(255,255,220,1)'); g.addColorStop(0.5, 'rgba(255,200,80,0.9)'); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g; ctx.fillRect(x - 32, y - 32, 64, 64); }
      ctx.strokeStyle = `rgba(255,120,30,${(1 - k) * 0.8})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 4, r, r * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(255,236,150,${1 - k})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(x, y + 4 - FP, r - FP, r * 0.6 - FP, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      const L = []; for (let i = 0; i < 7; i++) { const a = i * 0.9, rr = 6 + k * 22, s = 9 - k * 4; L.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.6 - k * 14, s / 2 - 0.5]); }
      ctx.globalAlpha = 0.7 * (1 - k) * Math.min(1, 0.35 + k * 2.5); cluster(L, '#66626e', '#8a8694', '#aeaab8'); ctx.globalAlpha = 1;
      if (k < 0.32) { const u = k / 0.32; disc(x, y, 11 * (1 - u) + 2, '#ff8a24'); disc(x - FP, y - 1, 8 * (1 - u) + 1.5, '#ffd060'); disc(x - 1, y - 2, 4.5 * (1 - u) + 1, '#fffbe0'); }
      for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, rr = 6 + k * 30 + (i % 3) * 3, hx = x + Math.cos(a) * rr, hy = y + Math.sin(a) * rr * 0.6 - k * k * 6; streak(hx, hy, a + Math.PI, 3 * (1 - k) + FP, '#ffd060', '#ff7a20'); dot(hx - FP, hy - FP, FP * 2, FP * 2, '#fff4c0'); }
    }
    else if (e.kind === 'splash') {
      ctx.strokeStyle = `rgba(160,215,245,${0.8 * (1 - k)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y + 4, 8 + k * 20, 3 + k * 7, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(240,252,255,${1 - k})`; ctx.lineWidth = FP; ctx.beginPath(); ctx.ellipse(x, y + 4 - FP, 8 + k * 20, 3 + k * 7, 0, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1 - k * 0.7; for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 9), r = 4 + k * 18, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 1.3 + k * k * 26; dot(px, py, 2.5, 3, '#a8dcf4'); dot(px, py, 2, 2.5, '#eaf8ff'); dot(px + FP, py + FP, FP, FP, '#ffffff'); } ctx.globalAlpha = 1;
    }
    else if (e.kind === 'rubble') { const C = [['#7a6c54', '#a89a80', '#d4c8ac'], ['#463c30', '#6a5e4c', '#8e8068'], ['#9c9078', '#c8bca0', '#ece2c8'], ['#3a2614', '#5a3c22', '#7c5634']]; for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.2, r = 3 + k * (14 + (i % 3) * 5); chip(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6 - 10 * k + k * k * 22, i % 2 ? 3 : 2, i % 4 ? 2 : 2.5, C[i % 4]); } }
    else if (e.kind === 'spark') {
      if (k < 0.3) { const u = 1 - k / 0.3; twinkle(x, y, 5 * u + 1, '#ffffff', 'rgba(255,236,150,0.95)'); dot(x - 1.5 * u - FP, y - FP, 3 * u + FP * 3, FP * 3, '#fff8d0'); dot(x - FP, y - 1.5 * u - FP, FP * 3, 3 * u + FP * 3, '#fff8d0'); dot(x - FP, y - FP, FP * 3, FP * 3, '#ffffff'); }
      for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 3 + k * 15, hx = x + Math.cos(a) * r, hy = y + Math.sin(a) * r;
        streak(hx, hy, a + Math.PI, 3.5 - k * 2, '#ffe890', '#ffc040'); dot(hx - 1, hy - 1, 2, 2, '#ffe070'); dot(hx - 1, hy - 1, 2 - FP, 2 - FP, '#fff6c0'); dot(hx - FP, hy - FP, FP * 2, FP * 2, '#ffffff'); }
    }
    else { const C = [['#2f6a34', '#4c9a48', '#7cc060'], ['#4c9a48', '#7cc060', '#b8e890'], ['#1e4a24', '#2f6a34', '#4c9a48']]; for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 3 + k * 18, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r + k * k * 12; chip(px, py, 3, 2, C[i % 3]); dot(px + FP, py + 1, 2, FP, C[i % 3][0]); } }
  }
  function line(x0, y0, x1, y1, col) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); ctx.fillStyle = col;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let i = 0; i < 600; i++) { ctx.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }

  function drawPlayer(st, x, y, camX, camY) {
    const c = st.p.cloak || 0, s = Math.round(Math.min(1, st.p.sinkT || 0) * 20);
    if (s) { ctx.save(); ctx.beginPath(); ctx.rect(x - 60, y - 90, 120, 92); ctx.clip(); }
    const ht = st.p.hole ? st.p.hole.t : 0, hk = ht > 0.12 ? Math.ceil(Math.min(1, (ht - 0.12) / 0.48) * 7) / 7 : 0;
    if (ht > 0.6) { const n = ht < 0.7 ? 4 : ht < 0.8 ? 2 : ht < 0.9 ? 0 : -1, X = Math.round(x), Y = Math.round(y - 7); if (n >= 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(X - n, Y, n * 2 + 1, 1); ctx.fillRect(X, Y - n, 1, n * 2 + 1); if (n > 2) ctx.fillRect(X - 1, Y - 1, 3, 3); } return; }
    if (hk) { ctx.save(); ctx.translate(x, y - 8); ctx.scale(1 - hk * 0.86, 1 - hk * 0.86); ctx.translate(-x, -(y - 8)); }
    if (c > 0) ctx.globalAlpha = c < 1 && Math.floor(c * 10) % 2 ? 0.7 : 0.32; drawPlayer0(st, x, y + s, camX, camY); ctx.globalAlpha = 1;
    if (hk) ctx.restore();
    if (s) { ctx.restore(); ctx.fillStyle = '#9a7448'; ctx.beginPath(); ctx.ellipse(x, y + 2, 13, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#c8a060'; for (let i = 0; i < 5; i++) { const a = st.t * 6 + i * 1.26; ctx.fillRect(Math.round(x + Math.cos(a) * 12), Math.round(y + 1 + Math.sin(a) * 3), 2, 2); } }
    if (st.p.dash) { const w = G.spr.itemWheel; for (const s of [-1, 1]) { ctx.save(); ctx.translate(x + s * 6, y - 2); ctx.rotate(st.t * 24 * s); ctx.drawImage(w, -8, -8); ctx.restore(); } }
  }

  const cl01 = v => Math.max(0, Math.min(1, v)), swing = p => cl01((0.26 - p.atk) / 0.15), ARC = [[0.625, 2.517], [3.766, 5.658], [4.279, 2.004], [-1.138, 1.138]];
  const arcOf = p => { const q = swing(p), [a, b] = ARC[p.dir]; return [a, a + (b - a) * (1 - (1 - q) * (1 - q)), b]; };
  function stick(h, an, gx, gy, L) {
    const g = ctx, r = (x, y, w, z, c) => { g.fillStyle = c; g.fillRect(x, y, w, z); }; g.save(); g.translate(gx, gy); g.rotate(an); g.scale(0.5, 0.5);
    if (h) { r(-8, -3, L + 4, 6, '#26304a'); r(2, -2, L - 8, 2, '#c8e4ec'); r(2, 0, L - 9, 2, '#7a9ab8'); r(-2, -5, 4, 10, '#f0c050'); r(-8, -1, 6, 3, '#e07098'); }
    else { r(-18, -2.5, L + 18, 5, '#2a1418'); r(-16, -1.5, L + 14, 3, '#c03a2c'); r(-16, -1.5, L + 14, 1, '#f0805a'); r(L - 12, -2.5, 12, 4, '#ffd860'); r(-18, -2.5, 8, 4, '#ffd860'); }
    g.restore();
  }
  function slashArc(h, p, x, y, hot, dye) {
    const [a, end] = arcOf(p), s = Math.sign(ARC[p.dir][1] - a), fade = cl01(p.atk / 0.1), W = dye ? [G.DYE[dye].out, G.DYE[dye].inn] : h ? ['120,220,255', '236,252,255'] : ['255,168,50', '255,246,200'], g = ctx; if (Math.abs(end - a) < 0.02) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y - 11); g.scale(0.5, 0.4);
    for (const [r0, r1, col, al] of (hot ? [[72, 26, W[0], 0.42]] : []).concat([[64, 34, W[0], 0.55], [62, 48, W[1], 0.9]])) { const st0 = end - s * Math.min(Math.abs(end - a), 2.3); g.beginPath(); for (let i = 0; i <= 22; i++) { const an = st0 + (end - st0) * i / 22; g.lineTo(Math.cos(an) * r0, Math.sin(an) * r0); } for (let i = 22; i >= 0; i--) { const q = i / 22, an = st0 + (end - st0) * q, r = r0 + (r1 - r0) * Math.pow(q, 1.5); g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.fillStyle = `rgba(${col},${al * fade})`; g.fill(); }
    if (hot) for (let k = 0; k < 5; k++) { const an = end - s * k * 0.3, r = 66 + (k * 7) % 12, z = 5 - k * 0.7; g.fillStyle = `rgba(${W[1]},${fade * (1 - k * 0.16)})`; g.fillRect(Math.cos(an) * r - z / 2, Math.sin(an) * r - z / 2, z, z); }
    g.restore();
  }


  function bodyPts(F) {
    if (F.pts) return F.pts; const im = F.im, d = G.paint.raw(im).data, h = im.hd || 1, L = F.pts = [];
    for (let y = 1; y < im.height; y += 4) for (let x = 1; x < im.width; x += 4) if (d[(y * im.width + x) * 4 + 3] > 150) L.push(x / h - F.at[0], y / h - F.at[1]);
    return L;
  }
  G.swingOver = (p, e, t) => {
    if (!G.beasts.hasE(e)) return false; const F = G.beasts.pick(e, t), A = F.def.at ? F.def.at(e, t) : {}; if (A.hide) return false;
    const L = bodyPts(F), D = DIRS[p.dir], [a, b] = ARC[p.dir], lo = Math.min(a, b), hi = Math.max(a, b), need = Math.max(1, Math.min(L.length / 2 * 0.1, 16));
    const ox = (e.x - p.x) * K + (A.dx || 0) - D[0] * 3.5, oy = (e.y - p.y) * K + (A.dy || 0) + 11 - D[1] * 2; let n = 0;
    for (let i = 0; i < L.length; i += 2) {
      const u = ((A.flip ? -L[i] : L[i]) + ox) / 32, v = (L[i + 1] + oy) / 25.6; if (u * u + v * v > 1) continue;
      let q = Math.atan2(v, u); while (q < lo) q += Math.PI * 2; if (q <= hi && ++n >= need) return true;
    }
    return false;
  };
  let atkEnd = -9;
  function heroPose(st, p) {
    if (p.pose) return p.pose;
    if (st.hold || (st.fishing && st.fishing.phase === 'caught')) return ['hold', Math.floor(st.t * 10) % 16];
    return G.heroGait(st, ...heroPose0(st, p));
  }
  function heroPose0(st, p) {
    const t = st.t, w = Math.floor(p.walk * 2), fi = st.fishing; if (p.atk > 0) atkEnd = t; if (atkEnd > t) atkEnd = -9;
    if (fi && fi.phase !== 'caught') return fi.phase === 'wait' || fi.phase === 'cast' ? ['fish', Math.floor(t * 8) % 16] : ['reel', Math.floor(t * 12) % 6];
    if (p.whirl > 0) return ['atk', 4]; if (p.pole) return ['atk', 3];
    if (p.atk > 0) return ['atk', p.atk > 0.28 ? 0 : p.atk > 0.24 ? 1 : p.atk > 0.11 ? 2 + Math.min(2, Math.floor(swing(p) * 3)) : p.atk > 0.03 ? 5 : 6];
    if (p.hole) return ['hurt', 0];
    if (p.inv > 0.85) return ['hurt', p.inv > 0.98 ? 0 : 1];
    if (p.chg && p.chargeK > 0.02) return p.walk ? ['chgw', w % 12] : ['chg', Math.floor(t * 14) % 12];
    if (t - (p.pushAt || -9) < 0.1) return ['push', Math.floor(t * 9) % 8];
    if (p.walk) return ['walk', w % 8]; const rec = 0.14 - (t - atkEnd); if (rec > 0) return ['atk', rec > 0.07 ? 7 : 8];
    return ['idle', Math.floor(t * 8) % 32];
  }
  function drawPlayer0(st, x, y, camX, camY, shade) {
    const p = st.p; if (!shade && !p.hole && p.inv > 0 && p.inv < 0.85 && Math.floor(p.inv * 14) % 2) return;
    const D = DIRS[p.dir], [mn, mi, md] = heroPose(st, p), charging = p.chg && p.atk <= 0;
    let wA = null, show = st.hold || p.hole || mn === 'hold' ? 0 : md == null ? p.dir : md;
    if (p.whirl > 0) { wA = p.whirlA - (1 - p.whirl / p.whirlMax) * Math.PI * 2; const q = ((Math.round(wA / (Math.PI / 2)) % 4) + 4) % 4; show = [3, 0, 2, 1][q]; }
    const F = G.heroMove(p.hero, show, mn, mi), [ax, ay] = F.at, P = G.paint, im2 = p.dk && !shade ? P.dark(F.im) : F.im;
    if (p.atk > 0 || p.pole) { x += D[0] * F.go / 2; y += D[1] * F.go * 0.3; }
    if (shade) { ctx.drawImage(im2, x - ax, y - ay); return; }
    const hand = F.hand ? [x + F.hand[0] / 2, y + F.hand[1] / 2] : [x + D[0] * 4, y - 11], hx = hand[0], hy = hand[1], len = p.hero === 0 ? 22 : 18;
    const grip = () => { const u = Math.round((hx - x + ax) * 2) / 2 - 2, v = Math.round((hy - y + ay) * 2) / 2 - 2; ctx.drawImage(im2, u, v, 4, 4, x - ax + u, y - ay + v, 4, 4); };
    const weapon = () => {
      if (p.pole) {
        const L = Math.round((8 + p.pole.len) * K);
        for (let i = 0; i < L; i++) {
          const px = hx + D[0] * i, py = hy + D[1] * i;
          ctx.fillStyle = i < 4 || i > L - 5 ? '#ffd23a' : (i & 3) === 0 ? '#e85a3a' : '#c8302a';
          ctx.fillRect(px - (D[1] ? 1 : 0), py - (D[0] ? 1 : 0), D[0] ? 1 : 3, D[1] ? 1 : 3); ctx.fillStyle = 'rgba(20,10,30,0.5)'; ctx.fillRect(px + (D[1] ? 2 : 0), py + (D[0] ? 2 : 0), 1, 1);
        }
        ctx.fillStyle = '#fff6c0'; ctx.fillRect(hx + D[0] * L - 2, hy + D[1] * L - 2, 4, 4); return grip();
      }
      if (wA !== null) { stick(p.hero, Math.atan2(Math.sin(wA) * 0.8, Math.cos(wA)), hx, hy, 44); return grip(); }
      if (p.atk > 0) { const an = arcOf(p)[1]; stick(p.hero, Math.atan2(Math.sin(an) * 0.8, Math.cos(an)), hx, hy, 48); return grip(); }
      if (charging && F.hand) { stick(p.hero, Math.atan2(D[1], D[0]), hx, hy, len * 2); grip(); }
    };
    const glow = () => {
      if (!charging || p.chargeK <= 0.15) return;
      const dk = G.dyeNow(st), g = (dk ? dyeArt('glow', dk, D => glowArt(D.light, D.deep)) : GLOW[p.hero])[p.chargeK >= 1 ? 1 : 0][Math.floor(st.t * 20) % 2];
      ctx.drawImage(g, hx + D[0] * (len + 1) - 7, hy + D[1] * (len + 1) - 7);
    };
    const back = (wA !== null ? show : p.dir) === 1 || F.under; if (back) weapon();

    const fi = st.fishing, rod = () => {
      const pull = mn === 'reel' ? Math.sin(st.t * 14) * 1.5 + 4 : 0, fx = Math.round(fi.vx * K) - camX, fy = Math.round((fi.vy - fi.vh) * K) - camY, bx = Math.round(hx), by = Math.round(hy);
      const tx = bx + Math.round(D[0] * (13 - pull)), ty = Math.round(D[1] > 0 ? Math.max(hy + 5, Math.min(hy + 15 - pull, fy - 4)) : D[1] ? Math.min(hy - 12, Math.max(hy - 31 + pull, fy + 5)) : hy - 17 + pull);
      line(bx, by, tx, ty, '#c9a24a'); if (D[1]) line(bx + 1, by, tx + 1, ty, '#7a5424'); else line(bx, by + 1, tx, ty, '#7a5424');
      line(tx, ty, fx, fy, 'rgba(240,240,240,0.8)'); if (D[1] > 0) grip();
    };
    if (fi && fi.phase !== 'caught' && D[1] < 0) rod();
    ctx.drawImage(im2, x - ax, y - ay);
    if (!back) weapon(); glow();
    if (wA !== null) {
      const dk = G.dyeNow(st), C = dk ? dyeArt('cres' + p.hero, dk, D => crescents(D.light, D.deep, p.hero ? 26 : 29)) : CRESCENT[p.hero], idx = ((Math.round(wA / (Math.PI * 2) * 16) % 16) + 16) % 16, prev = (idx + 1) % 16;
      ctx.globalAlpha = 0.35; ctx.drawImage(C[prev], x - 32, y - 14 - 32); ctx.globalAlpha = 1;
      ctx.drawImage(C[idx], x - 32, y - 14 - 32);
    }
    if (p.atk > 0) slashArc(p.hero, p, x, y, st.flags && st.flags.tforge, G.dyeNow(st));
    if (p.spin > 0) { const d = Math.floor(p.spin * 25) % 4, o = [0, 3, 1, 2]; for (let i = 0; i < 2; i++) { const dd = o[(d + i * 2) % 4], E = DIRS[dd]; ctx.drawImage(SLASH[dd], x + E[0] * 25 - 20, y - 11 + E[1] * 25 - 20); } }
    if (st.hold && G.spr[st.hold]) {
      const im = G.spr[st.hold], hx = x - (G.iw(im) >> 1), hy = y - 40 - G.ih(im), r = 13 + Math.sin(st.t * 6) * 1.5;
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, hy + G.ih(im) / 2, 0, x, hy + G.ih(im) / 2, r); g.addColorStop(0, 'rgba(255,230,140,0.55)'); g.addColorStop(1, 'rgba(255,200,80,0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, hy + G.ih(im) / 2 - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(im, hx, hy);
    }
    if (fi && fi.phase === 'caught') { const F1 = G.fishFrame(fi.fish, 1, Math.floor(st.t * 10)); ctx.drawImage(F1.im, Math.round((x - F1.at[0]) * R) / R, Math.round((y - 48 - F1.at[1] + Math.sin(st.t * 4)) * R) / R); }
    else if (fi) {
      if (D[1] >= 0) rod(); const fx = Math.round(fi.vx * K) - camX, fy = Math.round((fi.vy - fi.vh) * K) - camY;
      if (fi.phase !== 'cast') { ctx.fillStyle = 'rgba(210,235,255,0.75)'; const r = 4 + Math.floor((st.t * (fi.phase === 'wait' ? 3 : 8)) % 3) * 2, wy = Math.round(fi.vy * K) - camY + 2; ctx.fillRect(fx - r, wy, r * 2 + 1, 1); ctx.fillRect(fx - r + 2, wy + 1, r * 2 - 3, 1); }
      if (fi.vh > -3) { ctx.fillStyle = '#e8402f'; ctx.fillRect(fx - 2, fy - 3, 4, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(fx - 2, fy, 4, 2); ctx.fillStyle = '#1a1020'; ctx.fillRect(fx - 1, fy - 5, 1, 2); }
    }
  }


  function drawPearl(c, x, y, r, n, t) {
    const full = n >= 9, pulse = 0.5 + 0.5 * Math.sin(t * 3);
    c.save(); c.globalCompositeOperation = 'lighter';
    const gr = r * (full ? 3.4 : 1.5 + n * 0.13), g = c.createRadialGradient(x, y, 0, x, y, gr);
    g.addColorStop(0, `rgba(255,232,150,${(full ? 0.6 : 0.06 + n * 0.04) * (0.75 + pulse * 0.25)})`); g.addColorStop(1, 'rgba(255,190,110,0)');
    c.fillStyle = g; c.fillRect(x - gr, y - gr, gr * 2, gr * 2); c.restore();
    for (let i = 0; i < 9; i++) {
      const a0 = -Math.PI / 2 + i * Math.PI * 2 / 9, a1 = a0 + Math.PI * 2 / 9;
      c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a0, a1); c.closePath();
      if (i < n) { const g2 = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r); g2.addColorStop(0, '#ffffff'); g2.addColorStop(0.45, '#fff0b8'); g2.addColorStop(1, '#e8a040'); c.fillStyle = g2; }
      else c.fillStyle = 'rgba(38,34,58,0.6)';
      c.fill(); if (!full) { c.strokeStyle = i < n ? 'rgba(255,250,225,0.85)' : 'rgba(140,130,175,0.55)'; c.lineWidth = 0.6; c.stroke(); }
    }
    c.strokeStyle = full ? 'rgba(255,250,225,0.95)' : 'rgba(80,72,104,0.9)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    if (full) { c.fillStyle = 'rgba(255,250,215,0.9)'; for (let i = 0; i < 4; i++) { const a = t * 1.2 + i * Math.PI / 2, d = r * 1.9 + Math.sin(t * 4 + i) * 1.5; c.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d * 0.8), 1, 1); } }
  }

  function icon(st, e) {
    const N = 140 * R, c = G.mk(N, N), old = ctx; ctx = c.getContext('2d'); ctx.setTransform(R, 0, 0, R, 0, 0); ctx.imageSmoothingEnabled = false;
    try { drawEnt(st, e, 70, 116); } catch (err) {  }
    ctx = old;
    const d = c.getContext('2d').getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const o = G.hd(G.mk(x1 - x0 + 1, y1 - y0 + 1), R); o.getContext('2d').drawImage(c, -x0, -y0); return o;
  }

  function figure(w, h, fn) {
    const c = G.hd(G.mk(w * R, h * R), R), old = ctx; ctx = c.getContext('2d'); ctx.setTransform(R, 0, 0, R, 0, 0); ctx.imageSmoothingEnabled = false;
    try { fn(); } finally { ctx = old; } return c;
  }
  const figEnt = (st, e, w, h, px, py) => figure(w, h, () => drawEnt(st, e, px, py)), figHero = (st, w, h, px, py) => figure(w, h, () => drawPlayer0(st, px, py, 0, 0));
  G.world = { prep, pending, mapOf, draw, propOf, buf, drawPearl, icon, figEnt, figHero };
})();

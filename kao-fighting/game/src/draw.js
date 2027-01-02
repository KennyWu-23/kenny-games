// 畫人物：身體用程式照骨架畫（衣服、胖瘦都跟著人物檔），頭用頭像圖。怎麼畫、為什麼這樣畫見 docs/character-art.md。
{
  const INK = '#33222a', { clamp, lerp } = KAO, rad = Math.PI / 180;
  KAO.heads = {};                                              // '人物id/表情' → 圖
  KAO.loadHeads = () => Promise.all(KAO.roster.flatMap(c => Object.entries(c.head.img || {}).map(([face, file]) => new Promise(ok => {
    const im = new Image(); im.onload = () => { KAO.heads[c.id + '/' + face] = im; ok(); }; im.onerror = () => { console.warn('找不到頭像', c.name, file); ok(); }; im.src = KAO.ASSETS + 'heads/' + file;
  }))));

  // ---------- 小工具
  const tone = hex => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255]; return `rgb(${c.map((v, i) => Math.round(v * [0.82, 0.76, 0.84][i])).join()})`; }, dim = (hex, k) => '#' + [16, 8, 0].map(s => Math.round(clamp((parseInt(hex.slice(1), 16) >> s & 255) * k, 0, 255)).toString(16).padStart(2, '0')).join('');
  // 手腳的中線：經過關節但轉彎是圓的
  const curve = (a, e, b) => { const c = { x: e.x + (e.x - (a.x + b.x) / 2) * 0.5, y: e.y + (e.y - (a.y + b.y) / 2) * 0.5 }; return t => ({ x: (1 - t) ** 2 * a.x + 2 * t * (1 - t) * c.x + t * t * b.x, y: (1 - t) ** 2 * a.y + 2 * t * (1 - t) * c.y + t * t * b.y, a: Math.atan2(2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y), 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x)) }); };
  // 沿著中線的圓管；cap0、cap1 兩端鼓出去多少（1＝半圓）。grow 整根變粗、(dx, dy) 亮面往哪邊偏：
  // 描邊就是底下一根粗一點的黑管、亮面就是上面一根細一點的管子，不用 stroke 和 clip，快三倍以上（人多時差很多）
  const tube = (c, t0, t1, r, cap0 = 1, cap1 = 1) => (g, grow = 0, dx = 0, dy = 0) => {
    const da = c(t1).a - c(t0).a, n = Math.min(20, 6 + Math.ceil(Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) * 8)), m = 7, L = [], E = [];   // 越彎取越多點：太少膝蓋會一折一折的，直的取多了只是變慢
    for (let i = 0; i <= n; i++) { const k = i / n, p = c(lerp(t0, t1, k)), s = Math.sin(p.a), o = Math.cos(p.a), h = (o * dy - s * dx) / 2; L.push([p.x - s * h, p.y + o * h, s, o, r(k) + grow - Math.abs(h)]); }
    for (let i = 1; i < m; i++) E.push([Math.cos(i / m * Math.PI), Math.sin(i / m * Math.PI)]);
    const end = ([x, y, s, o, q], cap, d) => { const len = (q - grow) * cap + grow; for (const [u, v] of E) { const a = u * q * d, b = v * len * d; g.lineTo(x + s * a + o * b, y - o * a + s * b); } };
    g.beginPath(); for (const [x, y, s, o, q] of L) g.lineTo(x + s * q, y - o * q); end(L[n], cap1, 1); for (let i = n; i >= 0; i--) { const [x, y, s, o, q] = L[i]; g.lineTo(x - s * q, y + o * q); } end(L[0], cap0, -1); g.closePath();
  };
  const LW = 3, paint = (g, t, col, dx, dy) => { t(g); g.fillStyle = tone(col); g.fill(); t(g, 0, dx, dy); g.fillStyle = col; g.fill(); }, edge = (g, t) => { t(g, LW); g.fillStyle = INK; g.fill(); };
  const pipe = (g, t, col, dx, dy) => { edge(g, t); paint(g, t, col, dx, dy); };   // 一根管子：描邊＋兩階明暗（暗面在背後和下面）

  // ---------- 頭。有頭像圖就用圖（tools/heads/ 產生）；還沒有圖就畫一張同樣風格的臨時的臉
  const FACE = 'M118 300 C98 360 104 432 146 480 C190 528 262 552 324 553 C392 552 454 524 488 472 C518 422 524 356 516 290 C508 168 424 98 314 98 C200 98 122 180 118 300 Z', EAR = 'M132 356 C104 326 72 346 82 386 C90 424 118 440 140 430 Z';
  const HAIR = {
    short: 'M150 376 C112 336 92 250 128 168 C166 82 262 34 360 40 C472 48 556 122 550 232 C548 268 538 292 526 308 C518 284 508 262 494 246 C470 260 440 252 416 232 C380 262 320 262 282 236 C256 268 214 280 190 276 C184 306 182 342 178 372 Z',
    bald: 'M150 376 C110 352 100 296 120 250 C140 246 160 262 168 290 C174 316 178 346 176 372 Z',
  }, BACK = { long: 'M150 130 C70 220 56 400 84 560 C96 626 210 640 300 600 L500 600 C560 560 560 420 536 280 Z', bun: 'M250 74 C250 24 212 -6 168 2 C120 10 92 56 112 102 C130 142 190 150 226 124 Z' };
  const P2 = {}, path = d => P2[d] ||= new Path2D(d);
  const cartoon = (g, h, face) => {
    const ink = '#2b1c22', big = (d, col, lw) => { const p = path(d); g.lineWidth = lw; g.strokeStyle = ink; g.stroke(p); g.fillStyle = col; g.fill(p); }, line = (d, w, col = ink) => { g.lineWidth = w; g.strokeStyle = col; g.stroke(path(d)); }, hair = HAIR[h.style] || HAIR.short;
    g.lineCap = g.lineJoin = 'round'; if (BACK[h.style]) big(BACK[h.style], h.hair, 24); big(FACE, h.skin, 23); big(hair, h.hair, 24); big(EAR, h.skin, 12); g.fillStyle = h.skin; g.fill(path(FACE));
    g.save(); g.clip(path(FACE)); g.globalAlpha = 0.5; g.fillStyle = tone(h.skin); g.fill(path('M90 300 L176 300 C168 400 200 500 330 560 L360 600 L60 600 Z')); g.globalAlpha = 0.45; g.fillStyle = '#f08c78'; for (const [x, y, r] of [[206, 458, 30], [468, 454, 22]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.55, 0, 0, 7); g.fill(); } g.restore(); g.fillStyle = h.hair; g.fill(path(hair));
    for (const [x, w] of [[248, 1], [426, 0.92]]) {
      const y = 368, L = x < 330 ? 1 : -1;
      if (face === 'win') { line(`M${x - 40 * w} ${y + 14} Q${x} ${y - 40} ${x + 40 * w} ${y + 14}`, 15); continue; } if (face === 'hurt') { line(`M${x - 30 * L} ${y - 28} L${x + 28 * L} ${y + 2} L${x - 30 * L} ${y + 30}`, 15); continue; }
      const mad = face === 'attack', top = mad ? -24 : -34, a = top + (mad && L < 0 ? 14 : 0), b = top + (mad && L > 0 ? 14 : 0), E = path(`M${x - 42 * w} ${y + a + 10} Q${x} ${y + top - 14} ${x + 42 * w} ${y + b + 10} C${x + 44 * w} ${y + 20} ${x + 28 * w} ${y + 42} ${x} ${y + 43} C${x - 28 * w} ${y + 42} ${x - 44 * w} ${y + 20} ${x - 42 * w} ${y + a + 10} Z`);
      const dot = (dx, dy, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7); g.fill(); }; g.fillStyle = '#fff'; g.fill(E); g.save(); g.clip(E); dot(5, 4, 29 * w, 40, '#33201c'); dot(5, 20, 20 * w, 18, '#80503a'); dot(5, 2, 13 * w, 19, '#1c1014'); dot(16 * w, -13, 10, 10, '#fff'); dot(-6 * w, 24, 5, 5, '#fff'); g.restore(); line(`M${x - 45 * w} ${y + a + 14} Q${x} ${y + top - 18} ${x + 45 * w} ${y + b + 14}`, 14);
    }
    for (const d of { attack: ['M180 272 Q240 276 310 318', 'M368 318 Q424 276 482 272'], hurt: ['M184 306 Q236 282 288 266', 'M386 266 Q434 282 474 306'], win: ['M184 286 Q232 258 298 278', 'M376 278 Q430 258 476 284'] }[face] || ['M182 296 Q228 272 298 292', 'M376 292 Q430 272 478 294']) line(d, 17, h.hair);
    if (h.glasses) for (const x of [248, 426]) { g.lineWidth = 11; g.strokeStyle = ink; g.beginPath(); g.ellipse(x, 366, 66, 56, 0, 0, 7); g.stroke(); }
    line('M346 444 Q358 454 346 460', 8, tone(h.skin));
    if (face === 'attack' || face === 'win') { const d = face === 'win' ? 'M286 464 Q344 478 408 458 Q400 530 348 534 Q296 530 286 464 Z' : 'M308 480 Q350 462 392 476 Q404 528 352 532 Q302 528 308 480 Z'; g.fillStyle = '#8e2c36'; g.fill(path(d)); line(d, 8); } else line(face === 'hurt' ? 'M304 512 Q320 484 338 500 Q354 516 370 496 Q386 482 398 506' : 'M310 484 Q350 512 392 480', 9);
  };
  // 在 (0,0) 畫一顆頭，r 是頭的半徑。圖是 640×640 的畫布；head.scale／dx／dy 可以微調
  KAO.drawHead = (g, c, r, face) => {
    const im = KAO.heads[c.id + '/' + face] || KAO.heads[c.id + '/normal'], h = r * 2.1 * c.head.scale; g.save(); g.translate(c.head.dx * r, c.head.dy * r);
    if (im) g.drawImage(im, -h / 2, -h / 2, h, h * im.height / im.width); else { g.scale(h / 640, h / 640); g.translate(-320, -306); cartoon(g, c.head, face); } g.restore();
  };

  // ---------- 整個人
  KAO.drawFighter = (g, c, m, k, { face = 'normal', alt = false, flash = false, move = null, t = 0 } = {}) => {
    const o = alt ? { ...c.outfit, ...c.alt } : c.outfit, skin = c.head.skin, r = m.limb / 2, dir = k.dir, sx = dir * r * 0.42, sy = -r * 0.22, sq = k.sq || 1, neck = '#' + [0.88, 0.73, 0.66].map((v, i) => Math.round((parseInt(skin.slice(1), 16) >> (16 - i * 8) & 255) * v).toString(16).padStart(2, '0')).join('');
    // 大絕招：背後發光，不要蓋在人身上
    if (flash) { const q = g.createRadialGradient(k.hip.x, k.hip.y - 30, 10, k.hip.x, k.hip.y - 30, m.H * 0.75); q.addColorStop(0, 'rgba(255,225,140,.4)'); q.addColorStop(1, 'rgba(255,225,140,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.beginPath(); g.arc(k.hip.x, k.hip.y - 30, m.H * 0.75, 0, 7); g.fill(); g.restore(); }
    g.save(); if (sq !== 1) { const { x, y } = k; g.translate(x, y); g.scale(2 - sq, sq); g.translate(-x, -y); }
    const arm = (p, near, watch = near && o.watch) => {
      const q = near ? 1 : 0.88, s = dim(skin, near ? 1 : 0.92), v = curve(...p), h = p[2], e = v(1), R = m.hand, len = Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y) + Math.hypot(h.x - p[1].x, h.y - p[1].y), full = { long: 0.86, mid: 0.68 }[o.sleeve] || 0.5, cut = Math.min(full, full * (m.upper + m.fore) / len);
      pipe(g, tube(v, o.sleeve === 'none' ? 0 : 0.3, 1, () => r * 0.84), s, sx, sy);
      if (watch) { tube(v, 0.6, 0.73, () => r * 0.9, 0.25, 0.25)(g); g.fillStyle = o.glow || '#2f2c38'; g.fill(); const w = v(0.665); g.beginPath(); g.arc(w.x + sx * 0.5, w.y + sy, r * 0.4, 0, 7); g.fillStyle = '#dfeaf0'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#8b94a6'; g.stroke(); }
      // 拳頭：圓圓的手套形，只留拇指和兩道指縫
      g.save(); g.translate(h.x, h.y); g.rotate(e.a); g.scale(1, dir); const F = z => { z.beginPath(); z.moveTo(-R * 0.86, 0); z.bezierCurveTo(-R * 0.9, -R * 1.05, R * 0.2, -R * 1.2, R * 0.82, -R * 0.72); z.bezierCurveTo(R * 1.28, -R * 0.3, R * 1.2, R * 0.62, R * 0.66, R * 0.9); z.bezierCurveTo(-R * 0.1, R * 1.16, -R * 0.84, R * 0.86, -R * 0.86, 0); z.closePath(); };
      // 張開的手掌（招式寫 palm）、只伸食指（point）、比 YA（peace）：手指從拳頭前面伸出去
      const point = near && (move?.point || move?.peace), open = near && move?.palm || point; if (open) { g.lineCap = 'round'; for (const [w, c] of [[R * 0.56 + LW * 2, INK], [R * 0.56, s]]) { g.strokeStyle = c; g.lineWidth = w; for (const [x, y, u, z] of move?.peace ? [[0.5, -0.45, 2.2, -0.95], [0.6, 0, 2.3, 0.3]] : point ? [[0.5, -0.45, 2.3, -0.5]] : [[0.7, -0.62, 1.75, -0.92], [0.8, -0.2, 2.1, -0.3], [0.8, 0.24, 2.05, 0.34], [0.6, 0.62, 1.7, 0.92], [0, -0.8, 0.5, -1.7]]) { g.beginPath(); g.moveTo(x * R, y * R); g.lineTo(u * R, z * R); g.stroke(); } } }
      F(g); g.lineJoin = 'round'; if (!open || point) { g.lineWidth = LW * 2; g.strokeStyle = INK; g.stroke(); } if (point) { g.lineWidth = R * 0.56; g.strokeStyle = s; g.stroke(new Path2D(`M${R * 0.4} ${-R * 0.45} L${R * 1.2} ${-R * 0.47}`)); } g.fillStyle = open ? s : tone(s); g.fill(); g.save(); g.translate(R * 0.09, -R * 0.08); g.scale(0.9, 0.9); F(g); g.fillStyle = s; g.fill(); g.restore(); g.strokeStyle = '#b9775a'; g.lineWidth = 2; g.lineCap = 'round'; for (const y of open ? [] : [0.12]) { g.beginPath(); g.moveTo(R * 1.02, y * R); g.quadraticCurveTo(R * 0.82, (y + 0.05) * R, R * 0.68, (y - 0.02) * R); g.stroke(); } if (!open) { g.beginPath(); g.moveTo(R * 0.5, -R * 0.84); g.quadraticCurveTo(R * 0.62, -R * 0.3, R * 0.12, -R * 0.26); g.stroke(); } g.restore();
      // 袖子：肩膀圓、袖口微微張開，看得到袖子裡面
      if (o.sleeve === 'none') return;
      const z = v(cut); g.save(); pipe(g, tube(v, 0.02, cut, n => r * lerp(1.12, 1.5, n), 1, 0.34), dim(move?.wear && t > 3 ? move.wear : o.top, q), sx * 1.2, sy);
      g.translate(z.x, z.y); g.rotate(z.a); g.strokeStyle = 'rgba(90,50,40,.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(-r * 0.42, 0, r * 0.46, r * 1.36, 0, -1.35, 1.35); g.stroke(); g.restore();
    };
    const who = c, leg = (p, toe, near, on) => {
      const q = near ? 1 : 0.86, f = p[2], F = m.shoe, u = m.foot, v = curve(...p), short = o.pants === 'short', slim = o.pants === 'slim', w = r * (short || slim ? 1 : 1.2), pant = dim(o.bottom, q), shoe = dim(o.shoes, q);
      const sh = Math.atan2((f.x - p[1].x) * dir, f.y - p[1].y) / rad, P = clamp(toe - k.rot, sh - 55, sh + 72), bend = clamp(-P, 0, 48) * on;
      const c = v(0.86), T = [Math.cos(c.a), Math.sin(c.a)], N = [T[1] * dir, -T[0] * dir], cu = (x, y) => [c.x + N[0] * x + T[0] * y, c.y + N[1] * x + T[1] * y];   // 跟著小腿的點
      const at = (o, P) => { const C = Math.cos(P * rad), S = Math.sin(P * rad); return (x, y) => [o[0] + C * dir * x + S * dir * y, o[1] - S * x + C * y]; }, ft = at([f.x, f.y], P), B = ft(F * 0.34, u), t2 = at(B, P + bend), tp = (x, y) => t2(x - F * 0.34, y - u);   // 跟著腳掌、跟著腳趾的點
      const c0 = who.drawShoe && (top => who.drawShoe(g, { ft, tp, cu, F, u, w, o, top, tint: v => dim(v, q) }));   // 自己的鞋子花紋：先畫鞋面（top 是 false，不會超出鞋子），褲管蓋上去以後再畫一次鞋舌
      const bz = (z, a, b, c) => z.bezierCurveTo(...a, ...b, ...c);
      const S = z => { z.beginPath(); z.moveTo(...cu(-w, 0)); bz(z, cu(-w, u * 0.55), ft(-F * 0.33, -u * 0.25), ft(-F * 0.34, u * 0.3)); bz(z, ft(-F * 0.35, u * 0.8), ft(-F * 0.3, u), ft(-F * 0.16, u)); z.quadraticCurveTo(...ft(F * 0.12, u * 0.94), ...B); z.lineTo(...tp(F * 0.52, u)); bz(z, tp(F * 0.74, u), tp(F * 0.78, u * 0.46), tp(F * 0.67, u * 0.08)); bz(z, tp(F * 0.58, -u * 0.22), ft(F * 0.4, -u * 0.24), ft(F * 0.3, -u * 0.42)); bz(z, ft(F * 0.24, -u * 0.6), cu(w, u * 0.5), cu(w, 0)); z.closePath(); };
      const L = tube(v, 0, 0.9, n => r * (slim ? 1.24 + 0.34 * n - 0.64 * n * n : 1.3 + 0.845 * n - 0.945 * n * n), 0.7, 0.1), shin = tube(v, 0.3, 0.9, () => r, 0, 0.1), shorts = tube(v, 0, 0.52, n => r * lerp(1.35, 1.72, n), 0.7, 0.16);
      edge(g, short ? shin : L); if (short) edge(g, shorts); S(g); g.lineJoin = 'round'; g.lineWidth = LW * 2; g.strokeStyle = INK; g.stroke();
      g.fillStyle = tone(shoe); g.fill(); g.save(); g.clip(); g.translate(dir * F * 0.03, -u * 0.14); S(g); g.fillStyle = shoe; g.fill(); g.translate(-dir * F * 0.03, u * 0.14); c0?.(false); g.beginPath(); g.moveTo(...ft(-F * 0.5, u * 0.62)); g.quadraticCurveTo(...ft(0, u * 0.6), ...ft(F * 0.34, u * 0.6)); g.lineTo(...tp(F, u * 0.56)); g.lineTo(...tp(F, u * 2)); g.lineTo(...tp(F * 0.34, u * 2)); g.lineTo(...ft(-F * 0.5, u * 2)); g.fillStyle = dim(o.sole || '#8fa6ba', q); g.fill(); g.restore();
      g.lineCap = 'round'; g.strokeStyle = dim('#7c8ba0', q); g.lineWidth = 2; if (!c0) for (const i of [0, 1]) { g.beginPath(); g.moveTo(...ft(F * (0.16 + i * 0.13), -u * (0.2 - i * 0.16))); g.lineTo(...ft(F * (0.29 + i * 0.12), -u * (0.4 - i * 0.2))); g.stroke(); }
      // 褲管蓋住鞋口，褲腳只有一條細線，不再是整圈黑框
      if (short) paint(g, shin, dim(skin, near ? 1 : 0.92), sx, sy); else paint(g, L, pant, sx, sy); const h0 = cu(-w, u * 0.1), h1 = cu(w, u * 0.1); g.strokeStyle = 'rgba(51,34,42,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(...h0); g.quadraticCurveTo(...cu(0, u * 0.42), ...h1); g.stroke(); c0?.(true);
      if (short) { const e = v(0.52), n = [Math.sin(e.a) * r * 1.72, -Math.cos(e.a) * r * 1.72]; g.beginPath(); g.moveTo(e.x + n[0], e.y + n[1]); g.quadraticCurveTo(e.x + Math.cos(e.a) * r * 0.5, e.y + Math.sin(e.a) * r * 0.5, e.x - n[0], e.y - n[1]); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); paint(g, shorts, pant, sx, sy); return; }
      const kn = v(0.5), A = v(0.2), Z = v(0.8), fold = Math.abs(Math.atan2(Math.sin(Z.a - A.a), Math.cos(Z.a - A.a))); if (fold > 0.5) { const sd = -dir, n = [Math.sin(kn.a) * sd, -Math.cos(kn.a) * sd]; g.strokeStyle = dim(o.bottom, q * 0.68); g.beginPath(); g.moveTo(kn.x + n[0] * r * 1.25, kn.y + n[1] * r * 1.25); g.lineTo(kn.x + n[0] * r * 0.35, kn.y + n[1] * r * 0.35); g.stroke(); }
    };
    const under = typeof move?.under === 'function' ? move.under(t) : move?.under;   // 可以寫成函式：前幾格在人後面，揮出來以後在前面
    if (move?.prop && under) { g.save(); move.prop(g, { m, k, t, mv: move, o }); g.restore(); g.lineCap = g.lineJoin = 'round'; }
    if (!k.cross && !k.front) arm(k.ab, false);
    const a = Math.atan2(k.sh.y - k.hip.y, k.sh.x - k.hip.x) + Math.PI / 2, T = m.torso, n = m.half, b = m.belly, x = n * 0.28;
    const spine = fn => { g.save(); g.translate(k.hip.x, k.hip.y); g.rotate(a); g.scale(dir, 1); fn(); g.restore(); };
    leg(k.lb, k.tb, false, k.gb); leg(k.lf, k.tf, true, k.gf);
    spine(() => {
      const B = z => { z.beginPath(); z.moveTo(-n * 0.4, -T * 1.12); z.bezierCurveTo(-n * 1.0, -T * 1.12, -n * 1.16, -T * 0.82, -n * 1.04, -T * 0.46); z.bezierCurveTo(-n * 0.98, -T * 0.3, -n * 1.12, -T * 0.16, -n * 1.1, -n * 0.06); z.bezierCurveTo(-n * 0.9, n * 0.26, n * 0.9, n * 0.3, n * 1.12 + b, -n * 0.06); z.bezierCurveTo(n * 1.16 + b, -T * 0.16, n * 1.02 + b * 1.5, -T * 0.3, n * 1.04 + b, -T * 0.48); z.bezierCurveTo(n * 1.14, -T * 0.84, n * 0.96, -T * 1.12, n * 0.4, -T * 1.12); z.closePath(); };
      B(g); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); g.fillStyle = o.top; g.fill(); g.save(); B(g); g.clip();
      const band = (y, col) => { g.beginPath(); g.moveTo(-n * 2, y); g.quadraticCurveTo(x, y + n * 0.34, n * 3, y - 2); g.lineTo(n * 3, n * 3); g.lineTo(-n * 2, n * 3); g.fillStyle = col; g.fill(); }; band(-T * 0.62, o.band || o.top); band(-T * 0.4, o.low || o.top);
      const polo = o.collar === 'polo'; if (polo) { g.strokeStyle = 'rgba(90,50,40,.65)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, -T * 0.86); g.quadraticCurveTo(x + 1.5, -T * 0.72, x + 0.5, -T * 0.58); g.stroke(); g.fillStyle = o.button || '#a5603a'; for (const y of [0.76, 0.64]) { g.beginPath(); g.arc(x + 3.4, -T * y, 1.7, 0, 7); g.fill(); } }
      c.drawBody?.(g, m, o);
      g.fillStyle = 'rgba(60,24,70,.2)'; g.beginPath(); g.moveTo(-n * 2, -T * 1.3); g.lineTo(-n * 0.4, -T * 1.3); g.bezierCurveTo(-n * 0.86, -T * 0.7, -n * 0.66, -T * 0.1, -n * 0.1, n * 1.2); g.lineTo(-n * 2, n * 1.2); g.fill(); g.beginPath(); g.ellipse(n * 0.1, -T * 1.2, n * 1.2, T * 0.42, 0, 0, 7); g.fill(); g.restore();
      g.beginPath(); g.ellipse(x, -T * 1.06, n * 0.46, T * 0.16, 0, 0, 7); g.fillStyle = neck; g.fill(); if (!polo) { g.lineWidth = 4; g.strokeStyle = dim(o.inner || o.top, 0.72); g.stroke(); }
      if (polo) for (const s of [-1, 1]) { const C = z => { z.beginPath(); z.moveTo(x, -T * 0.86); z.bezierCurveTo(x + s * n * 0.16, -T * 0.72, x + s * n * 0.56, -T * 0.74, x + s * n * 0.72, -T * 0.92); z.quadraticCurveTo(x + s * n * 0.8, -T * 1.12, x + s * n * 0.5, -T * 1.18); z.quadraticCurveTo(x + s * n * 0.34, -T * 0.98, x, -T * 0.86); z.closePath(); }; C(g); g.lineWidth = 4.8; g.strokeStyle = INK; g.stroke(); g.fillStyle = dim(o.top, 1.03); g.fill(); }
      c.drawBag?.(g, m, o, a * dir);                           // 掛在身上的包包，會超出衣服的範圍
    });
    if (k.cross) {                                             // 雙手抱胸：前臂交疊，一手塞在手臂下、一手搭在上臂
      const at = (X, Y) => { const s = Math.sin(a), q = Math.cos(a); return { x: k.hip.x + X * dir * q - Y * s, y: k.hip.y + X * dir * s + Y * q }; }, R = (p, e, h) => [at(...p), at(...e), at(...h)];
      arm(R([n * 0.9, -T * 0.86], [n * 1.5, -T * 0.34], [-n * 0.62, -T * 0.4]), false); arm(R([-n * 0.9, -T * 0.86], [-n * 1.5, -T * 0.2], [n * 0.86, -T * 0.34]), true);
    }
    g.save(); g.translate(k.neck.x, k.neck.y); g.rotate((k.tilt + (k.lag || 0)) * rad); g.scale(dir, 1); g.translate(0, -m.headR * 0.84); KAO.drawHead(g, c, m.headR, face); g.restore();
    if (move?.prop && !under) { g.save(); move.prop(g, { m, k, t, mv: move, o }); g.restore(); g.lineCap = g.lineJoin = 'round'; }
    if (move?.over) { g.save(); move.over(g, { m, k, t, mv: move, o }); g.restore(); g.lineCap = g.lineJoin = 'round'; }
    if (!k.cross) arm(k.af, true); if (k.front) arm(k.ab, true, false); g.restore();
  };
  // 標題、選角畫面用：原地站著的人
  KAO.drawStand = (g, c, x, y, size, t, opt = {}) => {
    const m = KAO.metrics(c.body), P = c.poses; g.save(); g.translate(x, y); g.scale(size, size); KAO.drawFighter(g, c, m, KAO.skeleton(m, opt.win ? P.win : KAO.idlePose(P, t), 0, 0, opt.dir || 1), { move: opt.win ? c.winProp : null, t, ...opt }); g.restore();
  };
}

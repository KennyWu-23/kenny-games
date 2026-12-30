'use strict';
// 對話框的大頭像：每個會說話的人一張，點的大小跟世界畫面一樣，造型跟鎮上的小人、主角一致。
// 頭頂、斗笠、龍角會超出框外。會眨眼，字一個一個打出來時嘴巴會動。
// 圖在 facepics.js（從 tools/faces/ 的 png 打包，跑 tools/faces/build.py）；這裡只管拼起來、放進框裡。
(function () {
  const W = 170, H = 196, FRAME = [16, 56, 138]; // 整張圖的大小；框的左上角和邊長（一個遊戲單位 = 3 點）
  // 每個人：a 整張圖，b 閉眼、t 張嘴（只存不一樣的那一小塊：[左, 上, 圖]）；圖都包在程式裡，不用另外下載
  const img = s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; return i; }, ok = i => i.complete && i.naturalWidth > 0;
  const P = {}; for (const k in G.FACEPICS) { const q = G.FACEPICS[k]; P[k] = { a: img(q.a), b: q.b && [q.b[0], q.b[1], img(q.b[2])], t: q.t && [q.t[0], q.t[1], img(q.t[2])] }; }
  delete G.FACEPICS;
  const store = {}, big = {}, blank = G.hd(G.mk(W, H), 3), id = (key, S) => key + (S.talk ? 't' : S.blink ? 'b' : '');
  // G.face(誰, { blink, talk })：拼好的圖會留著，第二次直接拿。hd = 3：一個遊戲單位 3 點。圖還沒解開（剛開網頁那一下）先給空白的，不留著
  G.face = function (key, S) {
    S = S || {}; const k = id(key, S); if (store[k]) return store[k];
    const p = P[key], d = S.talk ? p.t : S.blink ? p.b : null; if (!ok(p.a) || (d && !ok(d[2]))) return blank;
    const c = G.mk(W, H), x = c.getContext('2d'); x.drawImage(p.a, 0, 0); if (d) x.drawImage(d[2], d[0], d[1]); return store[k] = G.hd(c, 3);
  };
  G.faceKeys = Object.keys(P); G.FACE = { W, H, FRAME }; const BASE = ['hero0', 'hero1', 'elder', 'villager', 'owner', 'merchant', 'innkeeper', 'fisher'];
  // 照螢幕的倍率先放大成整數倍（一點還是方方的），再縮到剛好的大小，點才不會忽大忽小；s 是畫布上一個遊戲單位幾個像素
  function scaled(key, S, s) {
    const n = Math.max(1, Math.ceil(s / 3 - 0.01)), f = G.face(key, S); if (n === 1 || f === blank) return f; const k = id(key, S), b = big[k]; if (b && b.n === n) return b;
    const c = G.mk(W * n, H * n), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(f, 0, 0, W * n, H * n); c.n = n; return big[k] = G.hd(c, 3 * n);
  }
  function frame(x2, x, y, a) { // 框的底色：頭後面一團暖光
    x2.fillStyle = '#2e2a48'; x2.fillRect(x, y, a, a); const g = x2.createRadialGradient(x + a * 0.35, y + a * 0.26, 2, x + a / 2, y + a / 2, a * 0.74); g.addColorStop(0, 'rgba(255,226,150,0.5)'); g.addColorStop(1, 'rgba(255,226,150,0)'); x2.fillStyle = g; x2.fillRect(x, y, a, a);
  }
  const border = (x2, x, y, a) => { x2.strokeStyle = '#c8a860'; x2.lineWidth = 1; x2.strokeRect(x + 0.5, y + 0.5, a - 1, a - 1); x2.strokeStyle = 'rgba(255,240,190,0.45)'; x2.lineWidth = 0.4; x2.strokeRect(x + 1.2, y + 1.2, a - 2.4, a - 2.4); };
  // 對話框的頭像（46×46 的框）：頭、帽子可以蓋過框的上緣和兩側一點，肩膀以下留在框裡
  G.drawFace = function (x2, key, x, y, S, s) {
    const a = 46, im = scaled(key, S, s), whole = Math.abs(s / 3 - Math.round(s / 3)) < 0.01; frame(x2, x, y, a); border(x2, x, y, a);
    x2.save(); x2.beginPath(); x2.rect(x - 6, y - 19, a + 12, 19 + a * 0.66); x2.rect(x + 1, y + a * 0.66, a - 2, a * 0.34 - 1); x2.clip();
    x2.imageSmoothingEnabled = !whole; x2.imageSmoothingQuality = 'high'; x2.drawImage(im, x - FRAME[0] / 3, y - FRAME[1] / 3); x2.restore();
  };
  // 沒有大頭像的魔王：把牠自己的圖放進框裡，頭對著框的中間（F0：beasts 的一格，at 是腳底）
  G.drawFaceArt = function (x2, F0, x, y) {
    const a = 46, im = F0.im, k = 1.35 / G.K, w = im.width * k; frame(x2, x, y, a); border(x2, x, y, a);
    x2.save(); x2.beginPath(); x2.rect(x + 1, y + 1, a - 2, a - 2); x2.clip(); x2.imageSmoothingEnabled = false; x2.drawImage(im, x + a / 2 - w / 2, y - 10, w, im.height * k); x2.restore();
  };
  // 小一點、整顆頭都在框裡的頭像（存檔畫面）
  G.drawFaceIn = function (x2, key, x, y, a, s) {
    frame(x2, x, y, a); x2.save(); x2.imageSmoothingEnabled = true; x2.imageSmoothingQuality = 'high'; x2.drawImage(scaled(key, {}, s), 3 / 3, 8 / 3, 164 / 3, 164 / 3, x + 0.5, y + 0.5, a - 1, a - 1); x2.restore(); border(x2, x, y, a);
  };
  // 開場時趁空檔一張一張先畫好，第一次講話才不會頓一下
  G.warmFaces = function (keys) { const L = []; for (const S of [{}, { talk: 1 }, { blink: 1 }]) for (const k of keys || BASE) if (P[k] && !store[id(k, S)]) L.push([k, S]); const idle = window.requestIdleCallback || (f => setTimeout(f, 60)), go = () => { const q = L.shift(); if (!q) return; G.face(...q); setTimeout(() => idle(go), 120); }; setTimeout(() => idle(go), 600); };
})();

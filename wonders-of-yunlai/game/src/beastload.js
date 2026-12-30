'use strict';
// 妖怪的圖什麼時候畫：全部 7 千多格，一般妖怪每格 1～2 毫秒、魔王 10～20 毫秒，等到要用才畫會卡，所以在背景執行緒（Worker）先畫好，主畫面只拿結果。
//   plan(地圖)：進地圖時排好順序——這張地圖的妖怪先畫站立和走路，再畫其他動作，最後畫隔壁地圖的
//   ready(地圖)：站立和走路都好了沒有（換地圖全黑時等它，最多等 1.5 秒）
//   later()：要用的那格還沒好，就插隊去畫，這一瞬間先用同一個動作最接近的格子；連一格都沒有才當場畫
// 開不了背景執行緒的瀏覽器，改用每格畫面剩下的時間慢慢畫（pump）。G.beasts.sync = true：全部當場畫（檢查工具用，每次結果都一樣）
(function () {
  const B = G.beasts, { BEAST, store, size } = B;
  const SKIN = { wolf: ['wolfA', 'wolfC'], guard: ['guardC'], stormlet: ['stormletD'], tiangou: ['tiangouS'], turret: ['turretW'], mole: ['molehole'], mud: ['mudlet'], bamboo: ['shoot'], catfish: ['jelly'], general: ['zombie'], queen: ['queen0'], drum: ['drum4', 'ballspark'], mecha: ['puppet', 'puppetA', 'mecha1', 'mecha0'], puppet: ['puppetA'], snowbadger: ['snowroll'], lanternghost: ['mistghost'], sandfox: ['sandfoxB'], boltkid: ['boltkidB'], cloudram: ['cloudramF', 'cloudhole'], webspider: ['web'], kitbot: ['kitbotH', 'kitbotB', 'kitbotL', 'kitpart0', 'kitpart1', 'kitpart2'] }; // 換皮的樣子、會叫出來的小兵
  const dirs = k => ({ 1: [0], 2: [3, 2], 4: [0, 1, 2, 3] })[BEAST[k].dirs], id = j => j.join(), have = ([k, a, i, d]) => store[k + a + d] && store[k + a + d][i];
  const jobs = (k, acts) => acts.flatMap(a => dirs(k).flatMap(d => Array.from({ length: size(k, a)[0] }, (_, i) => [k, a, i, d])));
  const kinds = map => { const r = new Set(); for (const e of G.maps[map].ents) { const k = B.key(e); if (BEAST[k]) { r.add(k); (SKIN[k] || []).forEach(q => r.add(q)); } } return [...r]; };
  const BASE = ['idle', 'walk'], base = map => kinds(map).flatMap(k => jobs(k, BASE.filter(a => BEAST[k].acts.includes(a)))), rest = map => kinds(map).flatMap(k => jobs(k, BEAST[k].acts.filter(a => !BASE.includes(a))));
  let list = [], at = 0, fly = 0, wk = null, dead = false; const sent = new Set(), first = {};
  // 背景畫好的先只存點陣資料，真的要用才放進畫布
  const real = q => { if (q.im) return q; const im = G.mk(q.w, q.h), px = new ImageData(q.d, q.w, q.h); im.getContext('2d').putImageData(px, 0, 0); im.hd = 2; im.px = px; q.im = im; q.d = null; return q; };
  function worker() {
    if (wk || dead) return wk;
    try {
      const src = 'const window = self, G = { rgb: ' + G.rgb + ', mk: (w, h) => { const c = { width: w, height: h, getContext: () => ({ putImageData: i => { c.d = i.data; } }) }; return c; } };' + G.drawSrc.map(f => '(' + f + ')();').join('\n') +
        'onmessage = m => { const [k, a, i, d] = m.data, F = G.beasts.BEAST[k].draw(a, i, d).done(d === 2); postMessage([m.data, F.im.width, F.im.height, F.im.d, F.at], [F.im.d.buffer]); };';
      wk = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      wk.onmessage = m => { const [j, w, h, d, p] = m.data, [k, a, i, q] = j, S = store[k + a + q] || (store[k + a + q] = []); fly -= cost(k); sent.delete(id(j)); if (!S[i]) S[i] = { w, h, d, at: p }; feed(); };
      wk.onerror = () => { dead = true; wk = null; sent.clear(); fly = 0; };
    } catch (e) { dead = true; wk = null; }
    return wk;
  }
  const cost = k => BEAST[k].boss ? 5 : 1, send = j => { const q = id(j); if (sent.has(q) || have(j)) return; sent.add(q); fly += cost(j[0]); wk.postMessage(j); };
  function feed() { if (!worker()) return; while (fly < 16 && at < list.length) send(list[at++]); if (at >= list.length) { list = []; at = 0; } }
  B.plan = map => {
    if (B.sync || !G.maps[map]) return; const near = [...new Set((G.maps[map].exits || []).map(e => e.to))].filter(m => G.maps[m] && m !== map);
    const keep = new Set([map, ...near].flatMap(kinds)); let n = 0; for (const q in store) n += store[q].length; if (n > 3500) for (const q in store) if (![...keep].some(k => q.startsWith(k))) delete store[q]; // 走過很多地方以後，把用不到的丟掉，記憶體才不會一直長
    list = [map, ...near].flatMap((m, i) => i ? base(m) : [...base(m), ...rest(m)]).concat(near.flatMap(rest)).filter(j => !have(j)); at = 0; feed();
  };
  B.want = k => { if (B.sync || !BEAST[k]) return; list.push(...jobs(k, BEAST[k].acts.filter(a => a !== 'die')).filter(j => !have(j))); feed(); }; // 打到一半才會換的樣子：先排進去畫
  B.ready = map => B.sync || !G.maps[map] || (first[map] = first[map] || base(map)).every(have);
  B.left = () => list.length - at + sent.size;
  B.pump = ms => { if (!dead || B.sync) return; const end = performance.now() + ms; while (at < list.length && performance.now() < end) { const [k, a, i, d] = list[at++]; B.get(k, a, i, d); } };
  B.later = (k, a, i, d, S) => {
    if (B.sync || !worker()) return null; for (let q = i; q < Math.min(size(k, a)[0], i + 4); q++) send([k, a, q, d]);
    for (let q = 1; q < size(k, a)[0]; q++) for (const v of [i - q, i + q]) if (S[v]) return real(S[v]); return null;
  };
  B.real = real;
})();

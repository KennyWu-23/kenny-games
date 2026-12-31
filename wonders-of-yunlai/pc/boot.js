'use strict';
// PC 版的開頭：先把存檔從檔案放進遊戲、等字型載好，再照 index.html 原本的順序載入遊戲程式（清單由 build.js 放在 window.PCLIST）
(async () => {
  const MINE = /^(kenny_games_adventure_slot\d|yunlai_cfg|yunlai_lang)$/, set = Storage.prototype.setItem;
  for (const k of Object.keys(localStorage)) if (MINE.test(k)) localStorage.removeItem(k); // 以檔案為準（Steam 雲端可能剛換過）
  for (const k in PC.data) set.call(localStorage, k, PC.data[k]);
  if (!PC.data.yunlai_lang && PC.lang) { set.call(localStorage, 'yunlai_lang', PC.lang); PC.save('yunlai_lang', PC.lang); } // 第一次玩：照 Steam 選的語言
  Storage.prototype.setItem = function (k, v) { if (this === localStorage && MINE.test(k) && !PC.save(k, String(v))) throw new Error('寫不進硬碟'); set.call(this, k, v); };

  const add = src => { const s = document.createElement('script'); s.async = false; s.src = src; document.body.appendChild(s); return new Promise((ok, no) => { s.onload = ok; s.onerror = () => no(new Error('讀不到 ' + src)); }); };
  await add('src/lang.js');
  const id = LANG.id, face = { tw: ['Microsoft JhengHei', 'DFKai-SB'], cn: ['Microsoft YaHei', 'KaiTi'], en: ['Segoe UI', 'Georgia', 'Microsoft JhengHei', 'DFKai-SB'] }[id];
  await Promise.all(face.map(f => document.fonts.load(`bold 20px "${f}"`, id === 'en' ? 'Ag' : '\u4e2d')).concat(id === 'tw' ? document.fonts.load('bold 20px "Microsoft JhengHei"', '\u7b80') : []));
  const L = [], dw = document.write; document.write = h => { for (const m of h.matchAll(/src="([^"]+)"/g)) L.push(m[1]); }; // LANG.load 原本是直接寫進網頁，這裡只收集檔名
  for (const s of PCLIST) if (s.load) LANG.load(s.load); else if (s.src !== 'src/lang.js') L.push(s.src);
  document.write = dw; await Promise.all(L.map(add)); G.warmFaces(); G.warmHero();

  // 成就：每秒看一次現在的紀錄，達成就通知 Steam（條件寫在 steam/store.js；舊存檔讀進來也會補）
  window.module = {}; await add('ach.js'); const todo = new Map(module.exports.ACH.flatMap(g => g[1]).map(a => [a.id, a])); delete window.module;
  setInterval(() => { const s = G.st; if (!s || !s.p || s.dream || !['play', 'ending'].includes(s.mode)) return; for (const [k, a] of todo) { let ok = false; try { ok = a.test(s.flags, s.p, G); } catch (e) { /* 紀錄還不齊 */ } if (ok) { todo.delete(k); PC.ach(k); } } }, 1000);

  let t = 0; const show = () => { document.documentElement.style.cursor = ''; clearTimeout(t); t = setTimeout(() => { document.documentElement.style.cursor = 'none'; }, 2000); }; addEventListener('mousemove', show); show(); // 滑鼠不動 2 秒就藏起來
})().catch(e => { document.getElementById('err').textContent += 'ERR ' + e.message + '\n'; });

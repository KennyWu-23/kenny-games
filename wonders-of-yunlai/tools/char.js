// 角色圖（在 play_t.html 裡跑，char_docs.sh 用）：主角每個動作、鎮上人物、守門石獸、妖怪、魔王，跟遊戲裡一樣打光，畫在透明底上
//   會動的做成一排影格（n 格），網頁用 CSS 播放。會走路的妖怪放走路，其他的放平常的樣子（特效和身體的週期不同，所以自動找「第幾格跟第一格最像」當作循環的長度）
//   順便印出每種妖怪出沒的地圖、血量、每座迷宮的魔王血量和鑰匙數，給 char_docs.js 填進說明文字。印成 JSON
(() => { try {
  const R = G.R, W = G.world, res = { img: {}, mob: {}, dun: {} };
  const base = Object.assign({}, G.st, { fishing: null, hold: null, dialog: null });
  const pix = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  function bbox(cs) { // 所有影格共用的外框（才不會一格一格跳動）；門檻放低，身上的光暈才不會被切成方形
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const w = cs[0].width;
    for (const c of cs) { const d = pix(c); for (let i = 3; i < d.length; i += 4) if (d[i] > 6) { const p = i >> 2, x = p % w, y = (p / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    return x1 < 0 ? null : [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
  }
  const raw = CanvasRenderingContext2D.prototype;
  function sheet(cs, fps) {
    const b = bbox(cs); if (!b) return null; const [x, y, w, h] = b, o = document.createElement('canvas'); o.width = w * cs.length; o.height = h; const g = o.getContext('2d');
    cs.forEach((c, i) => g.putImageData(c.getContext('2d').getImageData(x, y, w, h), i * w, 0));
    return { n: cs.length, w, h, fps, src: o.toDataURL('image/png') };
  }
  // ── 主角 ──
  const hero = (h, dir, o, t) => W.figHero(Object.assign({}, base, { t, fishing: o.fishing || null, p: Object.assign({}, G.st.p, { hero: h, dir, walk: 0, atk: 0, whirl: 0, pole: null, inv: 0, chg: false, chargeK: 0, pushAt: -9, spin: 0, cloak: 0, dk: false }, o) }), 112, 88, 56, 62);
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  for (const h of [0, 1]) {
    const put = (k, cs, fps) => { res.img['hero' + h + '_' + k] = sheet(cs, fps); };
    for (let d = 0; d < 4; d++) put('dir' + d, [hero(h, d, {}, 0.01)], 0);
    [['f', 0], ['b', 1], ['s', 3]].forEach(([k, d]) => { put('idle_' + k, seq(32, i => hero(h, d, {}, (i + 0.5) / 8)), 8); put('walk_' + k, seq(12, i => hero(h, d, { pose: ['walk', i] }, 1)), h ? 26 : 24); });
    { // 衝刺的小跑、舉寶物；拿武器的動作往左往右是不同的圖
      put('dash', seq(12, i => hero(h, 3, { pose: ['dash', i] }, 1)), 40); put('hold', seq(16, i => hero(h, 0, { pose: ['hold', i] }, 1)), 10);
      // 走一段停下來、左右來回：照遊戲的時間播
      { const gait = (k, L) => { const s = Object.assign({}, base, { t: 500 + h * 50, p: Object.assign({}, G.st.p, { hero: h, dir: 3, walk: 0 }) }), F = []; for (let r = 0; r < 2; r++) for (const [d, sec] of L) for (let i = 0; i < Math.round(sec * 60); i++) { s.t += 1 / 60; if (d < 0) s.p.walk = 0; else { s.p.dir = d; s.p.walk += 0.2; } const q = G.heroGait(s, d < 0 ? 'idle' : 'walk', Math.floor(s.t * 8) % 32); if (r && i % 2 === 0) F.push([q[0], q[1], q[2] == null ? s.p.dir : q[2]]); } put(k, F.map(q => hero(h, q[2], { pose: [q[0], q[1]] }, 1)), 30); };
        gait('stop', [[3, 0.6], [-1, 0.8]]); gait('turn', [[3, 0.5], [2, 0.5]]); }
      [['l', 2], ['r', 3]].forEach(([k, d]) => put('chgw_' + k, seq(12, i => hero(h, d, { pose: ['chgw', i], chg: true, chargeK: 1 }, 20 + i / 24)), 24));
      put('atk_l', seq(20, i => { const s = i / 30; return hero(h, 2, { atk: Math.max(0, 0.3 - s) }, 170 + h * 10 + s); }), 24);
    }
    // 攻擊：照遊戲的時間（0.3 秒揮完、0.14 秒收勢），每 1/30 秒一格，後面停一下再重來
    [['f', 0], ['s', 3]].forEach(([k, d]) => { const T0 = 100 + h * 10 + d; put('atk_' + k, seq(20, i => { const s = i / 30; return hero(h, d, { atk: Math.max(0, 0.3 - s) }, T0 + s); }), 24); });
    put('chg', seq(12, i => hero(h, 0, { chg: true, chargeK: 1 }, 20 + (i + 0.5) / 14)), 14);
    put('whirl', seq(16, i => hero(h, 3, { whirl: 1 - i / 16, whirlMax: 1, whirlA: 0 }, 30)), h ? 40 : 30);
    put('push', seq(8, i => hero(h, 3, { pushAt: 40 + (i + 0.5) / 9 }, 40 + (i + 0.5) / 9)), 9);
    put('hurt', [hero(h, 0, { inv: 1 }, 50), hero(h, 0, { inv: 0.9 }, 50)], 5);
    const px = 56 / G.K, py = 62 / G.K; // 釣魚線從手連到浮標：把主角放在畫面 (56, 62) 對應的世界座標
    put('fish', seq(16, i => hero(h, 3, { x: px, y: py, fishing: { phase: 'wait', bx: px + 26, by: py, vx: px + 26, vy: py, vh: 0, t: 1 } }, 60 + (i + 0.5) / 8)), 8);
  }
  // ── 妖怪、魔王、鎮上人物 ──
  function loop(mk, w, h, px, py, fps, max) {
    const st = Object.assign({}, base), cs = seq(max + 1, i => { const t = 4 + i / fps, e = mk(); e.t = t; if (e.seed !== undefined) e.seed = 0; return W.figEnt(Object.assign(st, { t }), e, w, h, px, py); });
    const D = cs.map(pix), diff = (a, b) => { let s = 0; for (let i = 3; i < a.length; i += 8) s += Math.abs(a[i] - b[i]) + Math.abs(a[i - 2] - b[i - 2]); return s; };
    let mx = 0; for (let i = 1; i <= max; i++) mx = Math.max(mx, diff(D[0], D[i])); if (!mx) return sheet([cs[0]], 0); // 完全不動：一格就好
    let best = max, bs = 1e18; for (let n = 8; n <= max; n++) { const s = diff(D[0], D[n]) + diff(D[1], D[Math.min(max, n + 1)]) * (n < max ? 1 : 1.2); if (s < bs) { bs = s; best = n; } }
    return sheet(cs.slice(0, best), fps);
  }
  function beast(k, e, w, h, px, py, fps, max) { // 同一隻從頭用到尾，動作才會接得起來
    const B = G.beasts.BEAST[k]; if (!B.acts.includes('walk') || G.dev.ICON_POSE[k]) return loop(() => e, w, h, px, py, fps, max);
    const [n, f] = G.beasts.size(k, 'walk'), st = Object.assign({}, base); return sheet(seq(n, i => { const t = 4 + i / f; e.t = t; e.force = ['walk', i, B.dirs === 2 ? 3 : 0]; return W.figEnt(Object.assign(st, { t }), e, w, h, px, py); }), f);
  }
  const rnd = Math.random; let sd = 7; Math.random = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }; // 亂數固定：每次匯出都一樣
  const reset = () => { sd = 7; };
  const MOB = G.dev.BESTIARY.map(b => b[0]);
  for (const t of MOB) res.img['mob_' + t] = beast(t, (reset(), Object.assign(G.dev.spawn({ type: t, x: 0, y: 0 }), { flash: 0 }, G.dev.ICON_POSE[t] || {})), 120, 120, 60, 96, 12, 24);
  for (const t of ['shoot', 'mudlet']) res.img['mob_' + t] = beast(t, (reset(), { type: t, x: 0, y: 0, hp: 1, enemy: true, poison: t === 'mudlet', flash: 0, kt: 0, hop: 0.5, hopT: 0, wx: 0, wy: 0, wt: 0 }), 120, 120, 60, 96, 12, 24);
  const BP = { bamboo: {}, catfish: { state: 'idle' }, crow: {}, wolf: { state: 'prowl' }, general: { state: 'walk' }, queen: { state: 'walk' }, drum: { state: 'walk' }, toad: {}, mecha: { state: 'walk' }, demon: { state: 'hover' } };
  for (const k in BP) res.img['boss_' + k] = beast(k, (reset(), Object.assign(G.dev.spawn({ type: 'boss', kind: k, name: k, x: 0, y: 0, pool: [0, 0, 10, 5] }), { flash: 0, state: 'idle', vis: 1, under: false, shake: 0, st: 0.5, dead: false, air: k === 'crow' || k === 'demon' ? 6 : 0 }, BP[k])), 180, 180, 90, 140, 10, 20);
  for (const k of G.faceKeys) res.img['face_' + k] = sheet([G.face(k)], 0); // 對話框的大頭像
  for (const s of ['elder', 'villager', 'owner', 'merchant', 'innkeeper', 'fisher', 'soupaunt', 'boatwright', 'fishkid', 'grandpa', 'herbgran', 'mason', 'drumkid', 'bathaunt', 'hunter', 'snowkid', 'camelman', 'bowlman', 'teller', 'smith', 'gearmaid', 'cogboy', ...Object.keys(G.folk.WHO)]) res.img['npc_' + s] = loop(() => ({ type: 'npc', spr: s, x: 0, y: 0 }), 80, 80, 40, 60, 8, 32);
  // 鎮上的動物（folk.js 的 PETS、critters.js）：休息一段＋走路一段；時間照遊戲裡的規則挑，剛好是站著／低頭那一段
  {
    const D = G.folk.PETS, show = (e, fr) => fr.map(o => W.figEnt(Object.assign({}, base, { t: o.t }), Object.assign({ x: 0, y: 0, face: 1, seed: 0, wn: 0 }, e, o), 120, 120, 60, 90));
    const at = (i, pk) => { for (let q = 0; q < 400; q++) { const t0 = q + ((8 - i * 3 % 8) % 8) / 8, L = seq(8, k => t0 + (k + 0.5) / 8); if (L.every(t => ((t * 0.35 + i * 0.3) % 1 < 0.45) === pk)) return L; } return seq(8, k => (k + 0.5) / 8); };
    for (const [k, i] of [['dog', 0], ['hen', 0], ['chick', 0], ['cat', 0], ['cat', 1], ['duck', 0], ['duck', 2], ['goat', 0], ['goat', 1], ['bunny', 0], ['donkey', 0], ['napcat', 0]]) {
      const P = D[k], e = { type: 'pet', k, i, rest: 0 }, sit = P.sit, a = at(i, false).map(t => ({ t })), b = at(i, true).map(t => ({ t, happy: sit ? 1 : 0 })), id = 'pet_' + k + i;
      res.img[id] = sheet(show(e, P.still ? a : sit ? [...a, ...b, ...b] : [...a, ...b]), 8); if (P.still) continue;
      res.img[id + '_w'] = sheet(show(e, seq(8, q => ({ t: 1, mov: true, wn: (q + 0.5) * P.step }))), Math.round((k === 'bunny' ? P.run : P.v) / P.step));
    }
    const live = (id, e, n, fps) => { res.img['pet_' + id] = sheet(show(e, seq(n, q => ({ t: (q + 0.5) / fps }))), fps); };
    live('wolfcub', { type: 'wolfcub', up: 0 }, 16, 5); live('wolfcub_s', { type: 'wolfcub', up: 1 }, 16, 9); live('wolfcub_w', { type: 'pupf', go: 1 }, 12, 18);
    live('camel', { type: 'camel' }, 16, 5); live('camel_w', { type: 'camel', lost: true }, 16, 5); live('wind', { type: 'wind', v: 1 }, 1, 1); live('wind_w', { type: 'wind', v: 1, mv: true }, 8, 11);
  }
  Math.random = rnd;
  // 魚和道具：確認文件裡的圖跟遊戲現在的一樣（char_docs.js 直接換上，沒變的檔名不會變）
  const one = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').putImageData(im.getContext('2d').getImageData(0, 0, im.width, im.height), 0, 0); return { n: 1, w: im.width, h: im.height, fps: 0, src: c.toDataURL('image/png') }; };
  for (const f in G.fish) res.img['fish_' + f] = one(G.fishImg(f));
  res.img.other_sentry = one(G.critters.get('sentry', 0).im); res.img.other_lion = one(G.critters.get('gate', 0).im); // 其他角色：守門石獸、石獅
  const S = G.spr, ic = { key: S.key, bigkey: S.bigkey, dmap: S.dmap, compass: S.compass, token: S.token, coin: S.coin, orb: S.orb, hpick: S.hpick, hsmall: S.hsmall, peach: S.peach, peachbit: S.peachBit, red: S.gourdR, green: S.gourdG, gourds: S.gourdE, windpearl: S.itemPearl, poisonpearl: S.itemPearlG, wheel: S.itemWheel, jindou: S.itemJindou, rod: S.itemRod, goldHook: S.itemHook, tmap: S.qmap, tbell: S.qbell, tforge: S.qforge };
  for (const k of ['bomb', 'pole', 'water', 'fire', 'cloud', 'ice', 'mirror', 'lamp', 'cloak', 'fan', 'flag', 'vase', 'ring']) ic[k] = S['item' + k[0].toUpperCase() + k.slice(1)];
  for (const k in ic) res.img['item_' + k] = ic[k] ? one(ic[k]) : null;
  // ── 資料 ──
  for (const t of MOB) { const e = G.dev.spawn({ type: t, x: 0, y: 0 }); res.mob[t] = { hp: e.hp, maps: Object.keys(G.maps).filter(m => m !== 'ztest' && G.maps[m].ents.some(q => q.type === t)).map(m => ({ n: G.maps[m].name, dun: !!G.maps[m].dungeon })) }; }
  for (const m in G.maps) if (G.maps[m].dungeon && m !== 'ztest') { const d = G.maps[m], b = d.ents.find(e => e.type === 'boss' && !e.guard); res.dun[b.kind || 'bamboo'] = { n: d.name, hp: d.bossHp, keys: d.ents.filter(e => e.type === 'chest' && e.item === 'key').length, pots: d.ents.filter(e => e.type === 'pot' && e.key).length }; }
  res.fish = G.fish; res.bestiary = MOB.length;
  out('JSON' + JSON.stringify(res) + 'END');
} catch (err) { out('ERR ' + err.message + ' ' + (err.stack || '').split('\n').slice(1, 3).join(' ')); } })();

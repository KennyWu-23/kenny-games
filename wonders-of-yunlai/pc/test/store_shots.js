'use strict';
// 拍 Steam 商店要的遊戲截圖：用 PC 版的真實畫面（1920×1080），每個場景真的按鍵玩，拍好幾格再挑。用法（在 pc/，先跑過 node build.js）：
//   npx electron test/store_shots.js tw|cn|en [場景編號…]   圖存在 test/out/store/<語言>_<編號>_<第幾格>.png
// 挑好的那一格（PICK）拍完會自動存一份到 steam/shots/<語言>/
const { app } = require('electron'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), lang = A.find(a => /^(tw|cn|en)$/.test(a)) || 'tw', only = A.filter(a => /^\d+$/.test(a)).map(Number);
const dir = path.join(__dirname, '.data'), out = path.join(__dirname, 'out/store'), wait = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(dir, { recursive: true }); fs.rmSync(path.join(dir, 'saves'), { recursive: true, force: true });
fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({ yunlai_lang: lang, fullscreen: false }));
app.commandLine.appendSwitch('force-device-scale-factor', '1'); // 不管螢幕縮放幾倍，拍出來都剛好 1920×1080
global.YUNLAI_TEST = { dir, win: { width: 1920, height: 1080, useContentSize: true, minWidth: 0 } };
const LIB = fs.readFileSync(path.join(__dirname, '../../tools/checks/q_lib.js'), 'utf8') + `
const P = st.p, F = st.flags, dn = c => dispatchEvent(new KeyboardEvent('keydown', { code: c })), up = c => dispatchEvent(new KeyboardEvent('keyup', { code: c }));
const until = async (fn, ms = 9000) => { const e = performance.now() + ms; while (!fn() && performance.now() < e) await S(4); return !!fn(); };
const ALL = 'cellar palace lavacave icepalace tomb sandcity tower bogcave gearworks'.split(' ');
const ready = async () => { await until(() => !st.fade && st.mode === 'play'); await W(900); st.dialog = st.hold = st.toast = st.banner = null; st.lampFx = null; };
// 進度：照遊戲真的會有的樣子擺——打倒前 n 隻魔王，那幾座迷宮的道具、寶物、蟠桃都要有（拍出來的每一張都要是玩得到的狀態）
const GOT = [['bomb', 'token'], ['water', 'pole'], ['fire', 'cloud'], ['ice', 'mirror'], ['cloak', 'lamp'], ['fan', 'windpearl'], ['flag', 'wheel'], ['vase', 'poisonpearl'], ['ring', 'jindou']];
const WAY = ['forest cellar', 'river palace reedbay', 'valley lavacave', 'frost icepalace hotspring', 'grave tomb', 'desert sandcity poplar', 'mountain tower drumvil', 'swamp bogcave', 'gearcity gearworks bellwork', 'skyway cloudpalace'];
const stage = (n, o = {}) => { const bag = [...GOT.slice(0, n).flat(), ...(o.more || [])]; P.items = bag.filter(k => !['token', 'windpearl', 'wheel', 'poisonpearl', 'jindou'].includes(k)); bag.forEach(k => { if (!P.items.includes(k)) F[k] = true; });
  ALL.slice(0, n).forEach(k => { F['boss_' + k] = true; F['pk_peach_' + k] = true; }); WAY.slice(0, n + 1).join(' ').split(' ').forEach(m => { F['vis_' + m] = true; }); F.vis_hub = true; F.lampN = 9; F.pbits = o.pbits || 0; P.maxHp = 8 + 2 * (n + Math.floor(F.pbits / 4)); P.hp = P.maxHp - (o.lost || 0); P.mp = 100; P.inv = 0; P.item = o.item || P.items[P.items.length - 1] || null; P.money = st.coinShow = o.money || 100; P.gourds = ['r', 'g', 'r', 'e'].slice(0, Math.min(4, Math.ceil(n / 2))); };
const snap = n => { window.FRZ = 1; window.WANT = n; return new Promise(r => { window.DONE = r; }); };
const put = (...L) => L.map(([type, x, y, o]) => { const e = D.spawn({ type, x, y, ...o }); if (e && !st.ents.includes(e)) st.ents.push(e); return e; });
`;
// 每個場景：[編號, 名稱, 網址參數, 程式]
const PICK = { town: 3, crescent: 1, icepath: 1, drum: 1, demon: 5, festival: 0, fishing: 3, skate: 3, talk: 0, map: 1 }, dest = path.join(__dirname, '../../steam/shots', lang); fs.mkdirSync(dest, { recursive: true });
const SC = [
  [1, 'town', 'map=hub&hero=0&x=19&y=17', `await ready(); stage(1, { money: 86 }); P.dir = 0; for (const [i, x, y] of [[0, 17, 18], [1, 17, 18], [2, 17, 18], [3, 17, 18], [4, 17, 18], [5, 17, 18]]) { P.x = x * 16 + 8; P.y = y * 16 + 13; await W(1700); st.toast = null; await snap(i); }`],
  [2, 'crescent', 'map=river&hero=0&x=20&y=14', `await ready(); stage(7, { pbits: 8, item: 'flag', money: 132 }); const O = []; for (let y = 6; y < st.mh - 6; y++) for (let x = 10; x < st.mw - 10; x++) { let n = 0; for (let j = -4; j < 5; j++) for (let i = -7; i < 8; i++) n += (D.canStand((x + i) * 16 + 8, (y + j) * 16 + 13) ? 1 : 0) * (!i || !j ? 3 : 1); O.push([n, x, y]); } O.sort((a, b) => b[0] - a[0]); const [, X, Y] = O[0]; L.push(st.map + ' ' + O[0]);
    P.x = X * 16 + 8; P.y = Y * 16 + 13; st.ents = st.ents.filter(e => !e.enemy); await W(600); P.dir = 3; dn('KeyZ'); await until(() => P.chg); await W(1500); st.ents = st.ents.filter(e => !e.enemy); const M = ["crab","kappa","archer","crab","archer","kappa","archer"]; put(...[[3, 0], [-3.3, 0], [0, -3], [0.2, 3], [5, -2], [-5, -2.4], [-4.6, 2.6]].map(([x, y], i) => [M[i % M.length], X + x, Y + y])); await W(260); up('KeyZ');
    for (let i = 0; i < 9; i++) { await W(45); await snap(i); }`],
  [3, 'icepath', 'map=icepalace&hero=1&x=62&y=30&item=ice', `await ready(); stage(3, { more: ['ice'], pbits: 4, money: 74 }); P.dir = 3; const bat = () => st.ents.filter(e => e.type === 'icebat').forEach((e, i) => { e.x = (i ? 74.5 : 70.5) * 16; e.y = (i ? 33 : 27.6) * 16; P.inv = 0; P.hp = P.maxHp; }); bat(); await key('KeyX', 30); await W(900); bat(); await snap(0); dn('ArrowRight'); for (let i = 0; i < 14; i++) { bat(); await W(50); } up('ArrowRight'); bat(); await W(60); bat(); await snap(1); P.dir = 3; await key('KeyX', 30); for (let i = 2; i < 8; i++) { await W(150); await snap(i); }`],
  [4, 'drum', 'map=tower&hero=0&x=90&y=9', `await ready(); stage(6, { more: ['flag'], pbits: 5, lost: 3, money: 143 }); await read(); await W(300); const e = st.ents.find(o => o.boss), T = 16, X = 84 * T + 8, Yy = 4 * T + 12, GX = 95 * T + 8; for (const [x, y] of [[84, 4], [95, 4], [84, 8], [95, 8]]) st.grid[y][x] = 'e'; st.grid[4][95] = 'g';
    e.x = GX - 72; e.y = Yy; e.under = false; e.vis = 1; e.phase = 1; e.drums = Math.max(3, e.drums || 3); e.runs = 0; e.state = 'charge'; e.fired = 1; e.dx = 1; e.dy = 0; e.st = 0.9; P.x = 91 * T; P.y = 7 * T + 2; P.dir = 3; const d0 = e.drums; for (let i = 0; i < 2; i++) { await W(60); await snap(i); } await until(() => e.state !== 'charge', 3000); for (let i = 2; i < 9; i++) { await W(50); await snap(i); }`],
  [5, 'demon', 'map=cloudpalace&hero=1&x=66&y=9', `await ready(); stage(9, { pbits: 9, lost: 5, money: 217 }); await read(); await W(400); const B = st.ents.find(e => e.boss); B.phase = 3; B.hp = Math.ceil(B.hp * 0.25); B.state = 'orb'; B.st = 0; B.fired = 0; B.next = null; for (let i = 0; i < 12; i++) { await W(330); P.hp = Math.max(P.hp, 21); await snap(i); }`],
  [6, 'festival', 'map=hub&hero=0&x=19&y=14', `await ready(); stage(9, { pbits: 9 }); st.fest = { t: 0 }; for (let i = 0; i < 6; i++) F['qlamp' + i] = true; P.x = 19.5 * 16 + 8; P.y = 14.4 * 16 + 14; st.ents = st.ents.filter(e => !['npc', 'fx', 'pet', 'stall', 'toy'].includes(e.type)).concat(G.quests.crowd()); for (let i = 0; i < 8; i++) { await W(1100); await snap(i); }`],
  [7, 'fishing', 'map=poplar&hero=1&x=13&y=9', `F.rod = true; F.book = { crucian: 20, koi: 40, sandloach: 15 }; await ready(); stage(6, { pbits: 5, money: 118 });
    let best; for (let y = 9; y < 14 && !best; y++) for (let x = 11; x < 13 && !best; x++) if (D.canStand(x * 16 + 8, y * 16 + 13) && st.grid[y][x - 1] === '~') best = [x, y]; best = best || [13, 11]; P.x = best[0] * 16 + 8; P.y = best[1] * 16 + 13; P.dir = 2;
    await key('KeyF'); await until(() => st.fishing && st.fishing.phase === 'bite', 15000); st.fishing.fish = 'liuli'; st.fishing.win = 9; await W(150); await snap(0); await key('KeyZ', 20); for (let i = 0; i < 400 && st.fishing && st.fishing.phase === 'reel'; i++) { const f = st.fishing; f.ten < 0.55 && !f.strug ? dn('KeyZ') : up('KeyZ'); await W(40); if (i === 30) { up('KeyZ'); await snap(1); } } up('KeyZ'); await W(500); await snap(2); await W(400); await snap(3);`],
  [8, 'skate', 'map=hotspring&hero=0&x=30&y=18', `F.s_skate = 1; F.skateWin = 1; await ready(); stage(4, { pbits: 4, money: 96 }); D.talkTo('snowball'); await read(0); await until(() => G.games.on() && !st.fade, 9000); const X = G.games, K = {}, set = (c, v) => { if (!!K[c] === !!v) return; K[c] = v; v ? dn(c) : up(c); };
    const t0 = st.t; let n = 0, last = 0; while (X.on() && X.state() && !X.state().over && st.t - t0 < 16 && n < 9) { const q = X.state(), N = X.FLAGS.length, a = X.FLAGS[q.k % N], b = X.FLAGS[(q.k + 1) % N], d = Math.hypot(a[0] - P.x, a[1] - P.y), nr = d < 34, tx = nr ? a[0] * .55 + b[0] * .45 : a[0], ty = nr ? a[1] * .55 + b[1] * .45 : a[1], ex = tx - P.x - (P.ivx || 0) * .28, ey = ty - P.y + 3 - (P.ivy || 0) * .28;
      set('ArrowRight', ex > 5); set('ArrowLeft', ex < -5); set('ArrowDown', ey > 5); set('ArrowUp', ey < -5); await W(90); if (st.t - t0 > 5 && st.t - last > 0.9) { last = st.t; await snap(n++); } } ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].forEach(c => up(c));`],
  [9, 'talk', 'map=hub&hero=1&x=19&y=14', `await ready(); await W(2500); { const o = npc('tudi'); P.x = o.x - 20; P.y = o.y + 1; P.dir = 3; D.tryInteract(); } await W(3000); await snap(0); dn('KeyZ'); await W(40); up('KeyZ'); await W(3000); await snap(1); dn('KeyZ'); await W(40); up('KeyZ'); await W(3000); await snap(2);`],
  [10, 'map', 'map=hub&hero=0&x=19&y=16', `await ready(); stage(9, { pbits: 10, item: 'fan', money: 268 }); F.rod = F.goldHook = F.fishMaster = true; F.book = Object.fromEntries(Object.keys(G.fish).map(k => [k, G.fish[k].size[1]])); await key('Escape'); await W(300); await snap(0); st.pause = { sel: 1, items: { sel: 9 } }; await W(500); await snap(1); st.pause = null; await W(100); await key('Escape'); for (let i = 0; i < 4; i++) { await key('ArrowDown'); await W(80); } await key('KeyZ'); await W(900); await snap(2);`],
];
app.on('browser-window-created', (_, w) => { const c = w.webContents, js = s => c.executeJavaScript(s); c.setAudioMuted(true); c.setFrameRate(60);
  c.on('console-message', e => { if (/error/i.test(e.level)) console.log('ERR ' + e.message.slice(0, 200)); });
  const until = async (s, ms = 25000) => { for (let t = 0; t < ms; t += 100) { if (await js(s).catch(() => 0)) return 1; await wait(100); } return 0; };
  c.once('did-finish-load', async () => { try { w.setContentSize(1920, 1080);
    for (const [no, name, q, code] of SC) { if (only.length && !only.includes(no)) continue; const id = `${lang}_${String(no).padStart(2, '0')}_${name}`;
      for (const f of fs.readdirSync(out)) if (f.startsWith(id)) fs.unlinkSync(path.join(out, f));
      await c.loadURL('yunlai://game/index.html?' + q); if (!await until('!!(window.G && G.st && G.st.mode === "play" && !G.st.fade)')) { console.log('NG ' + id + ' 進不去'); continue; }
      await js(`{ const R = requestAnimationFrame.bind(window), H = []; window.requestAnimationFrame = f => window.FRZ ? H.push(f) : R(f); window.THAW = () => { window.FRZ = 0; H.splice(0).forEach(f => R(f)); }; } 0`);
      let end = null; js(`(async () => { ${LIB}\n${code}\nreturn L.join('\\n'); })()`).then(r => { end = r || 'ok'; }, e => { end = 'ERR ' + e; }); let n = 0; const t0 = Date.now();
      while (end === null && Date.now() - t0 < 60000) { const k = await js('window.WANT == null ? null : String(window.WANT)'); if (k === null) { await wait(8); continue; } await wait(120); const im = await c.capturePage(); fs.writeFileSync(path.join(out, `${id}_${k}.png`), im.toPNG()); if (+k === PICK[name]) fs.writeFileSync(path.join(dest, `${id.slice(3)}.jpg`), im.toJPEG(94)); if (!n++) console.log(id, JSON.stringify(im.getSize())); await js('{ const d = DONE; window.WANT = null; THAW(); d(); } 0'); }
      console.log((end === null ? 'NG 超過時間 ' : '') + id + ' ' + n + ' 張 ' + (end === 'ok' ? '' : end) + await js('document.getElementById("err").textContent')); }
    app.exit(0); } catch (e) { console.log('NG ' + e.stack); app.exit(1); } });
  setTimeout(() => { console.log('NG 超過時間'); app.exit(1); }, 560000); });
require('../build/app/main.js');

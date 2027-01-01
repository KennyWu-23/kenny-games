'use strict';
// 預告片的每一段：q 網址參數、sec 錄幾秒、off 畫面往上裁幾點（0 留狀態列，20 裁掉上面）、code 怎麼玩（rec() 開始錄）
const C = module.exports = {};
C.scout = `G.noHud = true; await ready(); const c = document.createElement('canvas'); c.width = 1920; c.height = 1110; const x = c.getContext('2d'), R = []; x.font = '22px sans-serif';
  for (let y = 4; y < st.mh - 4; y++) for (const d of [3, 2]) for (let a = 8; a < st.mw - 14; a++) { let n = 0; while (n < 12 && D.canStand((a + n) * 16 + 8, y * 16 + 13) && !((G.tiles[st.grid[y][a + n]] || {}).slow)) n++; if (n >= 7) { let v = new Set(); for (let j = -6; j < 7; j++) for (let i = -6; i < 16; i++) v.add((st.grid[y + j] || [])[a + i]); R.push([v.size + Math.random(), a, y, d]); } }
  R.sort((a, b) => b[0] - a[0]); const K = []; for (const r of R) if (K.length < 9 && K.every(k => Math.hypot(k[1] - r[1], (k[2] - r[2]) * 1.4) > 11)) K.push(r); const cv = document.getElementById('game');
  for (let i = 0; i < K.length; i++) { const [, a, y, d] = K[i]; P.x = (a + 3) * 16 + 8; P.y = y * 16 + 13; P.dir = 3; P.inv = 99; await W(900); const X = i % 3 * 640, Y = (i / 3 | 0) * 370; x.drawImage(cv, 0, 0, 1920, 1080, X, Y, 640, 360); x.fillStyle = '#000'; x.fillRect(X, Y, 120, 28); x.fillStyle = '#ff0'; x.fillText(a + ',' + y, X + 6, Y + 22); } return c.toDataURL('image/jpeg', 0.85);`;
// 找一塊空地，放一圈這張地圖自己的妖怪
const OPEN = `const open = () => { const O = []; for (let y = 6; y < st.mh - 6; y++) for (let x = 10; x < st.mw - 10; x++) { let n = 0; for (let j = -4; j < 5; j++) for (let i = -7; i < 8; i++) n += (D.canStand((x + i) * 16 + 8, (y + j) * 16 + 13) ? 1 : 0) * (!i || !j ? 3 : 1); O.push([n, x, y]); } return O.sort((a, b) => b[0] - a[0])[0]; };
const ring = (X, Y, M, L) => put(...L.map(([x, y], i) => [M[i % M.length], X + x, Y + y]));
`;
// 集氣放出四方月牙／光點，打飛一圈妖怪
const burst = (map, hero, M, n) => ({ q: `map=${map}&hero=${hero}`, sec: 1.9, code: `${OPEN} stage(${n}, { pbits: 8, money: 132 }); SAFE = 1; const [, X, Y] = open(); at(X, Y, 3); clear(); await W(700); dn('KeyZ'); await until(() => P.chg); await W(1400); clear(); ring(X, Y, ${JSON.stringify(M)}, [[3, 0], [-3.3, 0], [0, -3], [0.2, 3], [5, -2], [-5, -2.4], [-4.6, 2.6], [5, 2.4]]); await W(120); rec(); await W(330); up('KeyZ'); await W(500); P.dir = 3; go4(1, 0); await W(200); go4(0, 0); await tap('KeyZ'); await W(9000);` });
C.a1 = burst('river', 0, ['crab', 'kappa', 'archer'], 7); C.a2 = burst('valley', 1, ['salamander', 'firebat', 'salamander'], 7);
// 風火輪衝過去，一路揮棍射出月牙
C.a3 = { q: 'map=desert&hero=0', sec: 1.9, code: `${OPEN} stage(8, { pbits: 9, money: 204 }); SAFE = 1; const [, X, Y] = open(); clear(); at(X - 6, Y, 3); await W(900); ring(X, Y, ['mirage', 'vulture', 'mirage'], [[1, 0], [3.4, 0.2], [5.4, -0.3], [2, -2.2], [4, 2.1]]); await W(80); rec(); go4(1, 0); await W(160); await tap('KeyC'); await W(420); for (let i = 0; i < 5; i++) { await tap('KeyZ'); await W(290); }` };
// 雷令旗：天上劈雷
C.a4 = { q: 'map=mountain&hero=1', sec: 2.2, code: `${OPEN} stage(8, { pbits: 9, item: 'flag', money: 188 }); SAFE = 1; const [, X, Y] = open(); clear(); at(X, Y, 3); await W(900); ring(X + 2, Y, ['tbird', 'guard'], [[0.4, 0.8], [1.6, -0.8], [-0.6, -1.2], [2, 1.4], [0.6, 2]]); await W(60); await tap('KeyX'); await W(100); rec(); go4(-1, 0); await W(420); go4(0, 0); P.dir = 3; await W(9000);` };
C.b = { q: 'map=hub&hero=0&intro=4.6', sec: 9.5, off: 20, raw: 1, code: `window.REC = true; await new Promise(() => 0);` };
// 十個地區：主角走過去
const walk = (map, hero, x, y, d = 1, more = '') => ({ q: `map=${map}&hero=${hero}`, sec: 1.7, off: 10, nohud: 1, code: `stage(9, { pbits: 9 }); SAFE = 1; at(${x}, ${y}, ${d > 0 ? 3 : 2}); await W(1400); at(${x}, ${y}); go4(${d}, 0); await W(150); ${more} rec(); await W(9000);` });
Object.assign(C, { c1: walk('forest', 0, 14, 14), c2: walk('river', 1, 24, 17), c3: walk('valley', 0, 12, 17), c4: walk('frost', 1, 12, 4), c5: walk('grave', 0, 25, 7), c6: walk('desert', 1, 10, 17), c7: walk('mountain', 0, 8, 17), c8: walk('swamp', 1, 25, 15, 1, `P.item = 'fan'; await tap('KeyX');`), c9: walk('gearcity', 0, 19, 13), c10: walk('skyway', 1, 15, 14) });
// 釣魚、摸狗、滑冰、逛小鎮（前三段的玩法跟拍截圖時一樣）
const shot = n => { const m = new RegExp(`\\[\\d+, '${n}', '([^']*)', \`([\\s\\S]*?)\`\\],`).exec(require('fs').readFileSync(__dirname + '/store_shots.js', 'utf8')); return [m[1], m[2].replace(/await snap\([^)]*\);?/g, '')]; };
{ const [q, c] = shot('fishing'); C.e1 = { q, sec: 5.2, off: 20, nohud: 1, code: c.replace('await ready();', '').replace('await key(\'KeyZ\', 20);', 'rec(); await key(\'KeyZ\', 20); st.fishing.prog = Math.max(st.fishing.prog || 0, 0.6);') + ' await W(9000);' }; }
C.e2 = { q: 'map=hub&hero=1&x=19&y=17', sec: 3.2, off: 10, nohud: 1, code: `stage(5); const e = st.ents.find(o => o.type === 'pet' && /dog/.test(o.k)); const near2 = () => { for (const [d, x] of [[3, -15], [2, 15]]) if (D.canStand(e.x + x, e.y)) { P.x = e.x + x; P.y = e.y; P.dir = d; return; } }; near2(); await W(900); near2(); await W(60); rec(); await W(300); await tap('KeyZ'); await W(9000);` };
{ const [q, c] = shot('skate'); C.e3 = { q, sec: 3.2, off: 20, nohud: 1, code: c.replace('await ready();', '').replace(/last = st\.t; *n\+\+;?|last = st\.t;/g, 'last = st.t; rec();') }; }
C.e4 = { q: 'map=hub&hero=0', sec: 3.2, off: 10, nohud: 1, code: `stage(6); await W(300); at(7, 14, 3); await W(1500); go4(1, 0); rec(); await W(9000);` };
C.f = { q: 'map=hub&hero=0&x=19&y=14', sec: 13.5, off: 0, nohud: 1, code: `const LQ = ['lampHub', 'lampReed', 'lampThunder', 'lampSpring', 'lampPoplar', 'lampBell'], snd_ = n => G.sound.play(n, 0.6); stage(9, { pbits: 9 }); st.fest = { t: 0 }; at(19.5, 14.5, 0); st.ents = st.ents.filter(e => !['npc', 'fx', 'pet', 'stall', 'toy'].includes(e.type)).concat(G.quests.crowd()); await W(1500); rec(); for (let i = 0; i < 6; i++) { await W(i ? 1154 : 600); F['s_' + LQ[i]] = 2; snd_('lamp'); } await W(9000);` };
// 魔王戰：自動玩家真的打，錄長一點再挑精彩的幾秒
const boss = require('./trailer_boss.js');
Object.assign(C, { d1: boss(2, 0, 0.5, 4, 13, 'e.phase = 2;'), d2: boss(3, 1, 0.66, 0.4, 13, 'e.phase = 2;', '', 'lure:1,'), d3: boss(6, 0, 0.6, 4, 13, 'e.phase = 2;'), d4: boss(9, 1, 0.3, 4.1, 8, 'e.phase = 3;', "if (t > 4 && !window.OB) { OB = 1; e.state = 'orb'; e.st = 0; e.fired = 0; e.next = null; e.gx = null; st.ents.forEach(o => { if (o.type === 'shot' || o.type === 'thunder') o.dead = true; }); }") });

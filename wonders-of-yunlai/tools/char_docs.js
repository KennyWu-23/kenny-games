// 更新 docs/game_guide.html 的主角、鎮上人物、妖怪、魔王、釣魚圖鑑、道具：換上 char.js 匯出的圖，並用遊戲資料填出沒地點、血量、數量
//   只換每張卡片的圖和這些數字，其他說明文字是手寫的，留著不動（要改說明直接改 game_guide.html）
// 用法：node char_docs.js <char.js 印出的 JSON 檔>（char_docs.sh 會自動跑）
const fs = require('fs'), path = require('path');
const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), F = path.join(__dirname, '..', 'docs', 'game_guide.html');
let doc = fs.readFileSync(F, 'utf8'); const NL = doc.includes('\r\n') ? '\r\n' : '\n'; doc = doc.replace(/\r\n/g, '\n');
const bad = [], r1 = v => Math.round(v * 10) / 10;
// 一張圖：只有一格就是普通的 <img>；很多格就排成一排，用 CSS 一格一格播
function pic(key, alt, s, maxH) {
  const i = D.img[key]; if (!i) { bad.push('沒有圖 ' + key); return ''; } if (maxH) s = Math.min(s, maxH / i.h);
  const w = r1(i.w * s), h = r1(i.h * s);
  if (i.n < 2) return `<img src="${i.src}" width="${w}" height="${h}" alt="${alt}">`;
  return `<span class="an" style="--n:${i.n};--w:${w}px;--h:${h}px;--d:${r1(i.n / i.fps * 100) / 100}s"><img src="${i.src}" alt="${alt}"></span>`;
}
function section(id, fn) { // 對那一節的每張卡片跑一次 fn(卡片 HTML, code, 名字)
  const a = doc.indexOf(`<section id="${id}"`), b = doc.indexOf('</section>', a); if (a < 0) { bad.push('找不到 ' + id); return; }
  let s = doc.slice(a, b), n = 0;
  s = s.replace(/<article [\s\S]*?<\/article>/g, c => { const m = c.match(/<h3>([\s\S]*?)<code>([^<]+)<\/code>/); if (!m) return c; n++; return fn(c, m[2].split('·').pop().trim(), m[1].replace(/<[^>]*>[^<]*<\/[^>]*>/g, '').trim(), m[2]); });
  doc = doc.slice(0, a) + s + doc.slice(b); return n;
}
const setPic = (c, h) => c.replace(/<div class="pic">[\s\S]*?<\/div>/, () => `<div class="pic">${h}</div>`);
const setDd = (c, dt, v) => { const re = new RegExp(`(<dt>${dt}</dt><dd>)[\\s\\S]*?(</dd>)`); if (!re.test(c)) bad.push('沒有「' + dt + '」'); return c.replace(re, (m, a, b) => a + v + b); };

// 主角
section('heroes', (c, code, name) => {
  const h = 'hero' + code.replace(/\D/g, ''), f = (k, cap, s) => `<figure>${pic(k === 'face' ? 'face_' + h : h + '_' + k, name + cap, s || 1.5)}<figcaption>${cap}</figcaption></figure>`;
  const row = (t, a) => `      <h4>${t}</h4><div class="pics">${a.join('')}</div>`;
  const pics = [row('對話頭像', [f('face', '講話時', 1)]), row('四個方向', [['dir0', '下'], ['dir1', '上'], ['dir2', '左'], ['dir3', '右']].map(q => f(...q))),
    row('站著、走路', [f('idle_f', '站著'), f('idle_s', '站著（側面）'), f('walk_f', '走路'), f('walk_b', '走路（背面）'), f('walk_s', '走路（側面）'), f('stop', '起步和停下'), f('turn', '轉身'), f('dash', '衝刺')]),
    row('攻擊', [f('atk_f', '揮擊（正面）'), f('atk_l', '揮擊（往左）'), f('atk_s', '揮擊（往右）'), f('whirl', '集氣迴旋斬')]),
    row('其他動作', [f('chg', '集氣'), f('chgw_l', '邊走邊集氣（往左）'), f('chgw_r', '邊走邊集氣（往右）'), f('hold', '舉起寶物'), f('push', '推東西'), f('hurt', '受傷'), f('fish', '釣魚')])].join('\n');
  return c.replace(/<article class="card hero">[\s\S]*?(?=\s*<h3>)/, () => `<article class="card hero">\n${pics}`);
});
let nPet = 0; // 鎮上的動物（class="card pet"）：休息、走動（小狼多一個坐著的），放大到卡片放得下
const petPic = (c, code, name) => {
  nPet++; const L = [['', '休息'], ['_s', '醒來'], ['_w', '走動']].map(q => ['pet_' + code + q[0], name + q[1]]).filter((q, i) => D.img[q[0]] || !i), W = L.reduce((n, q) => n + (D.img[q[0]] || { w: 0 }).w, 0), z = Math.min(2.5, (196 - 18 * (L.length - 1)) / W);
  return setPic(c, L.map(q => pic(q[0], q[1], z, 160)).join(''));
};
const nNpc = section('npcs', (c, code, name) => c.includes('card pet') ? petPic(c, code, name) : setPic(c, pic('face_' + code, name + '的對話頭像', 1) + pic('npc_' + code, name, 1.5))) - nPet;
// 妖怪：圖、出沒地點、血量
const nMob = section('enemies', (c, code, name) => {
  c = setPic(c, pic('mob_' + code, name, 1.5, 138)); const m = D.mob[code]; if (!m) return c;
  return setDd(setDd(c, '出沒', m.maps.map(q => `<span class="tag${q.dun ? ' dun' : ''}">${q.n}</span>`).join('')), '血量', m.hp);
});
for (const t in D.mob) if (!doc.includes(`<code>${t}</code>`)) bad.push('文件裡沒有妖怪 ' + t);
{ // 每一區有幾種
  const a = doc.indexOf('<section id="enemies"'), b = doc.indexOf('</section>', a);
  const s = doc.slice(a, b).split(/(?=<h3 class="group")/).map((p, i) => i ? p.replace(/<small>\d+ 種<\/small>/, `<small>${(p.match(/<article /g) || []).length} 種</small>`) : p.replace(/共 \d+ 種/, `共 ${nMob} 種`)).join('');
  doc = doc.slice(0, a) + s + doc.slice(b);
}
section('bosses', (c, code, name) => { const d = D.dun[code]; if (!d) bad.push('沒有魔王 ' + code); const note = (c.match(/<dt>血量<\/dt><dd>\d+(（[^<]*）)<\/dd>/) || [])[1] || ''; /* 血量後面手寫的說明留著 */ return setDd(setPic(c, pic('boss_' + code, name, 1.5, 226)), '血量', d.hp + note); });
section('others', (c, code, name) => setPic(c, pic('other_' + code, name, 2, 108)));
const nFish = section('fish', (c, code, name) => setPic(c, pic('fish_' + code, name, 2)));
const nItem = section('items', (c, code, name) => setPic(c, pic('item_' + code, name, 2)));
{ // 道具四類各有幾種
  const a = doc.indexOf('<section id="items"'), b = doc.indexOf('</section>', a), n = doc.slice(a, b).split(/<h3 class="group"/).slice(1).map(p => (p.match(/<article /g) || []).length);
  doc = doc.slice(0, a) + doc.slice(a, b).replace(/<h2>道具<small>[^<]*<\/small>/, `<h2>道具<small>主道具 ${n[0]} 種、寶物 ${n[1]} 種、迷宮裡用的 ${n[2]} 種、回復和消耗品 ${n[3]} 種</small>`) + doc.slice(b);
}
{ // 懸賞告示牌、彈弓三種難度：直接照 game.js 的數字
  const g = fs.readFileSync(path.join(__dirname, '../game/src/game.js'), 'utf8'), arr = n => { const a = g.indexOf('const ' + n + ' = ['), b = g.indexOf('\n  ];', a); return new Function('return ' + g.slice(g.indexOf('[', a), b) + ']')(); };
  const put = (k, h) => { const a = doc.indexOf('<!--' + k + '-->'), b = doc.indexOf('<!--/' + k + '-->'); if (a < 0 || b < a) bad.push('找不到 ' + k); else doc = doc.slice(0, a) + '<!--' + k + '-->' + h + doc.slice(b); };
  const B = arr('QUESTS'), S = arr('SLING'), i = q => q.name.indexOf('的'), tr = c => '\n      <tr>' + c.map(v => '<td>' + v + '</td>').join('') + '</tr>';
  put('BOUNTY', '<table class="t q"><thead><tr><th>地區</th><th>要打的妖怪</th><th>幾隻</th><th>賞金</th></tr></thead><tbody>' + B.map(q => tr([q.name.slice(0, i(q)), q.name.slice(i(q) + 1) + (q.type === 'boltkid' ? '（兩隻一組，各算一隻）' : ''), q.n + ' 隻', q.reward.money ? q.reward.money + ' 兩' : '<b>葫蘆瓶</b>'])).join('') + '\n    </tbody></table>');
  const how = ['燈籠慢，打中的範圍大', '燈籠比較快，打中的範圍小一點', '燈籠最快，而且忽快忽慢，打中的範圍最小'];
  put('SLING', '<table class="t q" style="margin-top:12px"><thead><tr><th>難度</th><th>玩一局</th><th>彈丸</th><th>每盞</th><th>三盞全中</th><th>特色</th></tr></thead><tbody>' + S.map((L, k) => tr([L.name, L.cost + ' 兩', L.shots + ' 顆', L.pay + ' 兩', '再加 ' + L.bonus + ' 兩（淨賺 ' + (L.pay * 3 + L.bonus - L.cost) + ' 兩）', how[k]])).join('') + '\n    </tbody></table>');
}
const ver = /const VERSION = '([\d.]+)'/.exec(fs.readFileSync(path.join(__dirname, '../game/src/game.js'), 'utf8'))[1];
doc = doc.replace(/<p class="sub">[\s\S]*?<\/p>/, () => `<p class="sub">主角 2 位、鎮上人物 ${nNpc} 位、鎮上的動物 ${nPet} 種、六座小鎮和支線任務、其他角色 2 個、妖怪 ${nMob} 種（圖鑑收 ${D.bestiary} 種，另外 ${nMob - D.bestiary} 種是召喚或分裂出來的）、地形 43 種、十座迷宮（配置圖和流程）、魔王 10 隻，釣魚圖鑑的 ${nFish} 種魚，道具 ${nItem} 種（怎麼拿、有什麼用），音樂 40 首（可以直接試聽），以及遊戲裡的全部文案（可以搜尋）。圖片都是直接從遊戲的繪圖程式匯出的（${ver} 版，跟遊戲裡一樣打過光），放大顯示；會動的就是遊戲裡的動作。</p>`);
// 樣式（第一次才加）
if (!doc.includes('.an {')) doc = doc.replace('  .walk {', `  .an { display:block; width:var(--w); height:var(--h); overflow:hidden; margin:auto; flex:none; } .pic .an { margin:0; }
  .an img { width:calc(var(--w) * var(--n)); height:var(--h); max-width:none; animation:an var(--d) steps(var(--n)) infinite; } @keyframes an { to { transform:translateX(-100%); } }
  @media (prefers-reduced-motion:reduce) { .an img { animation:none; } }
  #heroes .grid.wide { grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr)); } .hero h4 { margin:10px 0 4px; font-size:13px; font-weight:normal; color:var(--dim); } .hero .pics { gap:10px; justify-content:space-evenly; } .hero .pics img { margin:auto; } .hero .pics .an img { margin:0; }
  .walk {`);
if (bad.length) { console.log('有問題，沒有寫入：\n  ' + bad.join('\n  ')); process.exit(1); }
fs.writeFileSync(F, doc.replace(/\n/g, NL)); console.log(`已更新 docs/game_guide.html：主角、鎮上人物、妖怪 ${nMob} 種、魔王、魚 ${nFish} 種、道具 ${nItem} 種`);

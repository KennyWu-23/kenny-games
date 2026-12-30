// text_docs.js：把遊戲裡所有的文字抽出來、分好類，寫成 docs/game_text.js，設定集（game_guide.html）的「全部文案」一節讀這個檔案
//   改了台詞、說明或提示之後，從 wonders-of-yunlai/ 跑一次：node tools/text_docs.js
//   加 --list 會印出每一組有幾句；有字分不到類會列在「其他」
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n'), HAN = /[\u4e00-\u9fff]/;

// ───── 1. 抽字串：{ l: 第幾行, t: 文字, pre: 同一行前面的程式, gap: 跟上一個字串之間的程式 } ─────
function strings(src) {
  const out = []; let i = 0, line = 1, last = '', end = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i); line += src.slice(i, e).split('\n').length - 1; i = e + 2; continue; }
    if (c === '/' && /[(,=:;!&|?{}[\n]/.test(last)) { i++; let k = 0; while (src[i] !== '\n' && (src[i] !== '/' || k)) { if (src[i] === '\\') i++; else if (src[i] === '[') k = 1; else if (src[i] === ']') k = 0; i++; } i++; last = '/'; continue; }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1; while (src[j] !== c) { if (src[j] === '\\') j++; j++; }
      const t = src.slice(i + 1, j); out.push({ l: line, t: t.replace(/\\n/g, '\n').replace(/\\(.)/g, '$1'), pre: src.slice(src.lastIndexOf('\n', i) + 1, i), gap: src.slice(end, i) });
      line += t.split('\n').length - 1; i = end = j + 1; last = c; continue;
    }
    if (!/\s/.test(c)) last = c; i++;
  }
  return out;
}

// ───── 2. 換成看得懂的樣子：{act} → 按鍵；會變的數字和名字 → ○；兩種說法 → 甲／乙 ─────
const KEY = { act: 'Z', magic: 'X', dash: 'C', red: 'V', green: 'B', fish: 'F', esc: 'Esc', bgm: 'M', up: '↑', down: '↓', left: '←', right: '→' };
function show(t) {
  for (let g = 0; g < 9 && t.includes('${'); g++) {
    const a = t.lastIndexOf('${'); let k = 1, b = a + 2; while (b < t.length && k) { if (t[b] === '{') k++; if (t[b] === '}') k--; b++; }
    const L = [...t.slice(a + 2, b - 1).matchAll(/'([^']*)'/g)].map(m => m[1]).filter(s => HAN.test(s) || /^(red|green)$/.test(s)); t = t.slice(0, a) + (L.length ? L.join('／') : '○') + t.slice(b);
  }
  return t.replace(/\{(\w+)／(\w+)\}/g, (m, a, b) => KEY[a] && KEY[b] ? KEY[a] + '／' + KEY[b] : m).replace(/\{(\w+)\}/g, (m, k) => KEY[k] || '○').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]*>/g, '').trim();
}

// ───── 3. 名字和小鎮 ─────
const GM = read('game/src/game.js'), WHO = {}; for (const m of GM.match(/const SPEAKER = \{.*/)[0].matchAll(/(\w+): \['([^']+)'/g)) WHO[m[1]] = m[2];
const guide = read('docs/game_guide.html'), TOWN = [], HOME = {};
{ const a = guide.indexOf('<section id="npcs"'), s = guide.slice(a, guide.indexOf('</section>', a)); for (const p of s.split('<h3 class="group" id="n-').slice(1)) { const t = p.slice(0, p.indexOf('"')); TOWN.push(t); for (const m of p.matchAll(/<h3>([^<]+)<code>/g)) HOME[m[1]] = t; } }

// ───── 4. 分類 ─────
const TABS = ['主線故事', '鎮上的人', '支線任務', '地點和牌子', '道具和商店', '妖怪和戰鬥', '選單'], G = {}; TABS.forEach(t => { G[t] = new Map(); });
// 「＠」開頭是主角自己說的；byHero 裡沒有「＠」的，是別人對他說的或旁白，標成「玩悟空時」
const put = (tab, head, name, who, t, l) => { t = show(t); if (!HAN.test(t) || /^(悟空|小龍女)$/.test(t) && t === who || /^零一二三/.test(t)) return; let me = who || ''; if (/^＠/.test(t)) { t = t.slice(1); me = me === '悟空' || me === '小龍女' ? me : '主角'; } else if (me === '悟空' || me === '小龍女') me = '玩' + me + '時'; const H = G[tab], k = head + '|' + name; if (!H.has(k)) H.set(k, []); const L = H.get(k); if (!L.some(r => r[0] === me && r[1] === t)) L.push([me, t]); };
// 悟空的說法、小龍女的說法：byHero('…', '…')
const hero = (L, i) => /(byHero|hero)\($/.test(L[i].pre) ? '悟空' : i && /^\s*,\s*$/.test(L[i].gap) && /(byHero|hero)\($/.test(L[i - 1].pre) ? '小龍女' : '';
const lineOf = (src, re) => { const i = src.split('\n').findIndex(l => re.test(l)); if (i < 0) throw new Error('程式改過了，找不到分段的地方：' + re); return i + 1; };

// ── game.js：從哪一行開始算哪一類（用程式裡的字找，不怕行數變；一樣的分類可以出現好幾次）──
const HINT = ['妖怪和戰鬥', '戰鬥提示'], CUT = [
  [/^'use strict'/, '選單', '選單', '按鍵、手把'], [/^ {2}\/\/ ─+ 音效 ─/, ...HINT, '走路、機關'], [/^ {2}const SPEAKER = /], [/^ {2}function talkTo\(/, '道具和商店', '商店', '雜貨鋪、藥鋪'], [/^ {2}const QUESTS = /, '道具和商店', '商店', '懸賞告示'],
  [/^ {2}function drinkSpring/, '道具和商店', '商店', '靈泉、仙泉'], [/^ {2}\/\/ 土地公指路：/, '主線故事', '故事', '土地公的指路', '土地公'], [/^ {4}merchant\(\) \{/, 'NPC'], [/^ {2}\/\/ 蟠桃：體力上限加一顆心/, '道具和商店', '道具', '拿到東西的時候'], [/^ {2}\/\/ ── 迷宮的門 ──/, ...HINT, '門、石獅、登雲台'],
  [/^ {2}\/\/ ─+ 戰鬥 ─/, ...HINT, '走路、機關'], [/^ {2}const BOSS_LINE = /, '主線故事', '故事', '打倒魔王之後', 'PAIR'], [/^ {2}const SHARD_LINE = /, '主線故事', '故事', '打倒魔王之後', 'SHARD'], [/^ {2}function shardMsg/, '主線故事', '故事', '打倒魔王之後'], [/^ {2}function lampNotice/, '主線故事', '故事', '三階段燈籠'], [/^ {2}\/\/ 冰面：速度慢慢追上/, ...HINT, '走路、機關'], [/^ {2}const ITEMS = \{/, '道具和商店', '道具', '主道具'],
  [/^ {2}\/\/ ── 芭蕉扇的風/, ...HINT, '走路、機關'], [/^ {2}\/\/ ─+ 魔王（共通） ─/, ...HINT, '魔王共同'], [/^ {2}\/\/ ─+ 開場演出 ─/, '主線故事', '故事', '開場'], [/^ {2}\/\/ ─+ 結局 ─/, '主線故事', '故事', '結局'], [/^ {2}function playerDown/, '主線故事', '故事', '倒下、重新挑戰'], [/^ {2}function hurt\(/, ...HINT, '走路、機關'],
  [/^ {2}\/\/ ─+ 小遊戲：彈弓打燈籠 ─/, '道具和商店', '商店', '彈弓屋'], [/^ {2}\/\/ ─+ 存檔 ─/, '選單', '選單', '存檔'], [/^ {2}\/\/ ─+ 妖怪圖鑑 ─/, '妖怪和戰鬥', '圖鑑', '妖怪圖鑑'], [/^ {2}\/\/ ─+ 暫停選單 ─/, '選單', '選單', '暫停選單、設定'], [/^ {2}const KEYITEM = \{/, '道具和商店', '道具', '寶物'], [/^ {4}\/\/ 統計$/, '選單', '選單', '暫停選單、設定']];
const BOSS = {}; { let k = ''; for (const l of read('game/src/maps.js').split('\n')) { const m = l.match(/^ {4}(\w+): (?:\{|\(\(\) => \{)$/), b = l.match(/type: 'boss'[^}]*?name: '([^']+)'/); if (m) k = m[1]; if (b && !BOSS[k]) BOSS[k] = b[1]; } }
const npc = (id, t, l, who) => { const n = WHO[id]; if (!n || !HOME[n]) return false; put('鎮上的人', HOME[n], n, who, t, l); return true; };
{
  const L = GM.split('\n'), at = CUT.map(c => [lineOf(GM, c[0]), c.slice(1)]); L.forEach((l, i) => { const m = l.match(/^ {2}\/\/ ─{5,} (?:最後的)?魔王：([^（]+)（/); if (m) at.push([i + 1, [...HINT, m[1]]]); }); at.sort((a, b) => a[0] - b[0]);
  const own = []; let cur = ''; L.forEach((l, i) => { const m = l.match(/^ {4}(\w+)\(\) \{$/); if (m) cur = m[1]; if (/^ {2}\}/.test(l)) cur = ''; own[i + 1] = cur; });
  const Q = strings(GM); Q.forEach((q, i) => {
    let c = null; for (const a of at) if (a[0] <= q.l) c = a[1]; if (!c || !c[0]) return; if (/key: $/.test(q.pre)) return; // 存檔用的代號，畫面上看不到
    if (/很久以前，就是它|那時候有六個地方的人|六盞燈|人也一樣叫得回來|人也可以。/.test(q.t) && c[2] === '幻天魔君') return put('主線故事', '故事', '決戰之前', hero(Q, i) || '幻天魔君', q.t, q.l);
    if (c[2] === '妖怪圖鑑') { const m = q.pre.match(/\['\w+', '([^']+)', '([^']+)', $/); if (m) return put(c[0], c[1], c[2], m[1] + '（' + m[2] + '）', q.t, q.l); if (/\['\w+', ('[^']+', )?$/.test(q.pre)) return; }
    if (/^(主道具|寶物)$/.test(c[2])) { const nm = GM.split('\n')[q.l - 1].match(/^ {4}\w+: \{ name: '([^']+)'/); if (nm && q.t === nm[1]) return; if (nm) return put(c[0], c[1], c[2], nm[1], q.t, q.l); }
    const h = hero(Q, i); if (c[0] === 'NPC') { if (!npc(own[q.l], q.t, q.l, h)) put('鎮上的人', '其他', '其他', h, q.t, q.l); return; }
    const bk = BOSS[([...q.pre.matchAll(/(\w+): /g)].pop() || [])[1]] || '', pair = c[3] === 'PAIR' ? (/: \[$/.test(q.pre) ? '悟空' : '小龍女') + '・' + bk : c[3] === 'SHARD' ? bk + '的碎片' : c[3]; put(c[0], c[1], c[2], h || (/^土地公$/.test(pair || '') ? '' : pair), q.t, q.l);
  });
}

// ── maps.js：每張地圖一組（地名、牌子、牆上的字、機關提示）；店和住家算在小鎮裡 ──
{
  const s = read('game/src/maps.js'), own = []; let k = '', nm = '', town = '', head = ''; const AREA = ['迷霧竹林', '赤沙河', '赤焰谷', '寒霜嶺', '荒墳坡', '蜃氣沙漠', '鳴雷山', '幽影沼澤', '千機城', '雲海天路'];
  s.split('\n').forEach((l, i, A) => { const m = l.match(/^ {4}(\w+): (?:\{|\(\(\) => \{)$/); if (m) { k = m[1]; let j = i, x = null; while (j < i + 300 && !(x = A[j].match(/^ {6,8}name: '([^']+)'(.*)/))) j++; if (x) { nm = x[1]; if (k === 'hub' || /town: true/.test(x[2])) town = nm; head = k === 'hub' || /town: true/.test(x[2]) ? '小鎮' : /theme: 'shop'/.test(x[2]) ? '小鎮' : /dungeon: true/.test(x[2]) ? '迷宮' : '野外'; } } own[i + 1] = k ? [head, head === '小鎮' && !TOWN.includes(nm) ? town : nm, head === '小鎮' && !TOWN.includes(nm) ? nm : ''] : null; });
  const fish = [lineOf(s, /^ {2}G\.fish = |^ {4}crucian:/), lineOf(s, /^ {4}camelbell:/)];
  for (const q of strings(s)) { if (q.l < lineOf(s, /^ {4}hub: \{$/)) { if (q.l >= fish[0] - 1 && q.l <= fish[1]) put('道具和商店', '圖鑑', '魚', '', q.t, q.l); continue; } const o = own[q.l]; if (o) put('地點和牌子', o[0], o[1], o[2], q.t, q.l); }
}

// ── quests.js：任務頁一個任務一組；每個人的話放到那個人底下 ──
{
  const s = read('game/src/quests.js'), L = s.split('\n'), Q = strings(s), own = []; let cur = '', sec = ''; const TALE = lineOf(s, /^ {2}const TALE = /), TALE2 = lineOf(s, /六鄉燈會：六盞燈都亮了/);
  L.forEach((l, i) => { const m = l.match(/^ {4}(\w+): \[\s*$/), h = l.match(/^ {2}\/\/ ─{5,} (.+?) ─/); if (h) { sec = h[1]; cur = ''; } if (/^ {2}\}/.test(l)) cur = ''; if (m) cur = m[1]; own[i + 1] = [sec, cur, (l.match(/^ {4}\{ id: '\w+'.*? name: '([^']+)'/) || [])[1]]; });
  Q.forEach((q, i) => {
    const [sc, id, qn] = own[q.l], h = hero(Q, i); if (qn) return put('支線任務', '任務頁', qn, '', q.t, q.l); if (q.l >= TALE && q.l < TALE2) return npc('teller', q.t, q.l, h); if (id && npc(id, q.t, q.l, h)) return;
    if (q.l >= TALE2 && /每個人的事/.test(sc)) return put('支線任務', '六鄉燈會', '燈會當天', h, q.t, q.l); if (/每個人的事/.test(sc)) return put('支線任務', '六鄉燈會', '驛站開通、燈會的客人', h, q.t, q.l);
    if (/結局/.test(sc)) return put('主線故事', '故事', '結局', h, q.t, q.l); put('支線任務', '其他', /小遊戲/.test(sc) ? '釣魚賽、打鼓、猜碗' : /驛站/.test(sc) ? '驛站' : /地圖上的東西/.test(sc) ? '撿東西、送東西' : '任務頁、花燈、傳聞', h, q.t, q.l);
  });
}

// ── folk*.js：居民平常的話；兩個人聊天的另外放，照順序標出誰說的 ──
for (const f of ['folk', 'folk2', 'folk3']) {
  const s = read('game/src/' + f + '.js'), L = s.split('\n'), Q = strings(s), own = []; let cur = '', chat = null; const bowl = f === 'folk' ? [lineOf(s, /破碗爺：碗裡的夢/), lineOf(s, /─ 走動 ─/)] : [0, 0];
  L.forEach((l, i) => { const m = l.match(/^ {4}(\w+): \{\s*$/) || l.match(/^\s*WHO\.(\w+) = /) || l.match(/F\.WHO\.(\w+) = /), one = l.match(/^\s*L\('(\w+)'/), c = l.match(/ids: \['(\w+)', '(\w+)'\]/); if (c) chat = [WHO[c[1]], WHO[c[2]]]; else if (!/^\s+\[/.test(l)) chat = null; if (/^ {2}\}/.test(l)) cur = ''; if (m) cur = m[1]; own[i + 1] = [one ? one[1] : cur, chat]; });
  Q.forEach((q, i) => {
    const [id, ch] = own[q.l], h = hero(Q, i); if (!HAN.test(q.t)) return; const n = q.pre.match(/\[([01]), [^\[]*$/); if (ch && ch[0] && n) return put('鎮上的人', '兩個人聊天', ch.join('和'), ch[+n[1]], q.t, q.l);
    if (q.l > bowl[0] && q.l < bowl[1]) return npc('beggar', q.t, q.l, h); if (/courier|MAIL|NEWS/.test(id) || f === 'folk3' && /蘆灣村的信|NEWS/.test(q.pre)) return npc('courier', q.t, q.l, h);
    const k = [...q.pre.matchAll(/(\w+): (?:\(\w*\) => |a => |\{|\[)/g)].map(m => m[1]).filter(m => WHO[m]).pop(); if (k && npc(k, q.t, q.l, h)) return; if (id && npc(id, q.t, q.l, h)) return;
    if (f === 'folk3' && q.l > lineOf(s, /^ {2}const NEWS = /) && q.l < lineOf(s, /^ {2}const NEWS = /) + 7) return npc('courier', q.t, q.l, h); put('鎮上的人', '其他', /[汪喵咩嚕喔]|（/.test(q.t) ? '小動物' : '玩耍、走路時喊的', h, q.t, q.l);
  });
}

// ── 其他檔案 ──
for (const q of strings(read('game/src/foes.js'))) put(...HINT, '第 5 座迷宮以後的妖怪', '', q.t, q.l);
for (const q of strings(read('game/src/townfix.js'))) if (show(q.t).length > 2) put('道具和商店', '商店', '刀光染料、替雲來鎮添東西', '', q.t, q.l);
{ // 小遊戲：小雪球說的話標上名字，小雲羊那段是旁白
  const s = read('game/src/games.js'), B = lineOf(s, /─ 雲海天路：/), C = lineOf(s, /─ 畫面 ─/); for (const q of strings(s)) put('支線任務', '其他', q.l > C ? '小遊戲畫面上的字' : q.l > B ? '小雲羊' : '滑冰比賽', q.l < B && show(q.t).length > 5 && !/^領到/.test(q.t) ? '小雪球' : '', q.t, q.l);
}
for (const f of ['towns.js', 'towns2.js', 'world.js']) for (const q of strings(read('game/src/' + f))) if (show(q.t).length > 1) put('地點和牌子', '小鎮', '招牌、掛字', '', q.t, q.l);

for (const q of strings(read('game/index.html').match(/<script>[\s\S]*?<\/script>/g).join('\n').replace(/<\/?script>/g, ''))) put('選單', '選單', '載入', '', q.t.replace(/（$/, ''), q.l);

// ───── 5. 故事怎麼接（手寫；劇情改了要一起改） ─────
const MAIN = [['地方', '土地公說什麼', '魔王的線索', '魔王', '這時打開的支線'],
  ['開場', '黑雲伸出一隻手，奪走鎮雲珠，碎成九片', '—', '—', '剛到雲來鎮'],
  ['迷霧竹林', '令牌被偷，藏在竹林地窖', '竹子冒出來前，地上先裂開', '青竹妖', '雲燈、給姊姊的信'],
  ['赤沙河', '石獅讓路，去水府', '讓牠吞點不好消化的', '鯰魚大王', '魚燈、大鯰魚、賭約'],
  ['赤焰谷', '河往西，伸縮棍打對岸機關', '水龍珠澆得熄牠的火', '火鴉王', '梅燈、三味藥、雪人'],
  ['寒霜嶺', '飛雲履跳過熔岩溝', '火葫蘆融冰甲，引牠撞柱', '霜狼', '落單的狼崽'],
  ['荒墳坡', '照妖鏡照出假石頭', '引到燭光底下打', '殭屍將軍', '駝鈴燈'],
  ['蜃氣沙漠', '隱身衣騙過石獸', '尾巴插在沙裡時打', '沙蠍女王', '鼓燈'],
  ['鳴雷山', '定風珠走過狂風', '引牠撞發光的雷樁', '雷鼓獸', '（鼓燈做完）'],
  ['幽影沼澤', '風火輪衝過毒沼', '淨瓶沖掉毒水', '蟾蜍王', '走馬燈、阿齒、最後一爐火'],
  ['千機城', '避毒珠走過毒水', '拳頭卡在牆裡時打', '木甲將軍', '六鄉燈會'],
  ['天外雲宮', '筋斗雲上登雲台', '法寶全都會用上', '幻天魔君', '結局']];
const LINES = [['故事', '怎麼接'],
  ['鎮雲珠是怎麼來的', '蘆灣村找到珍珠 → 胡楊驛磨圓 → 暖泉村洗亮 → 聽雷村點火 → 銅鈴坊做底座 → 雲來鎮每年等大家來'],
  ['一封信', '客棧老闆娘 → 灣嬸 → 燈會重逢 → 結局輪流吃飯'],
  ['三斤薑', '灣嬸 → 藥婆 → 薑農'],
  ['師徒', '船匠 ↔ 老鐵匠 → 新槌子 → 燈會拉正衣領'],
  ['老搭檔', '碗攤老闆 ↔ 彈弓屋老闆 → 招牌掛回去'],
  ['三十年的賭約', '老漁翁 ↔ 阿爺 → 一起釣魚'],
  ['最後一封信', '阿快 → 破碗爺（以前點燈的人）'],
  ['夜明珠', '寶石商人 → 主角 → 小胖 → 寶石商人改賣彈珠'],
  ['十隻都贏過', '破碗爺的夢 → 他的身世 → 豆子嬸的感想'],
  ['黑雲以前也來過', '土地公說舊事 → 幻天魔君 → 結局']];

// ───── 6. 輸出 ─────
const data = TABS.map(t => { const m = new Map(); for (const [k, L] of G[t]) { const [h, n] = k.split('|'); if (!m.has(h)) m.set(h, []); m.get(h).push([n, L]); } let e = [...m]; if (t === '鎮上的人') e.sort((a, b) => (TOWN.indexOf(a[0]) + 99) % 99 - (TOWN.indexOf(b[0]) + 99) % 99); if (t === '主線故事') { const O = ['開場', '土地公的指路', '打倒魔王之後', '三階段燈籠', '倒下、重新挑戰', '決戰之前', '結局']; e.forEach(x => x[1].sort((a, b) => O.indexOf(a[0]) - O.indexOf(b[0]))); } return [t, e]; });
const all = data.flatMap(([, e]) => e.flatMap(([, g]) => g.flatMap(([, L]) => L))), n = all.length, c = all.reduce((a, r) => a + (r[1].match(/[\u4e00-\u9fff]/g) || []).length, 0);
fs.writeFileSync(path.join(ROOT, 'docs/game_text.js'), '// 由 tools/text_docs.js 產生，不要手改。[分頁, [[標題, [[組名, [[誰說的, 文字]…]]…]]…]]\nwindow.GAME_TEXT = ' + JSON.stringify({ n, c, main: MAIN, lines: LINES, tabs: data }).replace(/\],\["(?=[^"]*",\[\[)/g, '],\n["').replace(/<\//g, '<\\/') + ';\n');
if (process.argv.includes('--list')) for (const [t, e] of data) { console.log('■ ' + t); for (const [h, g] of e) console.log('  ' + h + '：' + g.map(([k, L]) => k + ' ' + L.length).join('、')); }
console.log('已更新 docs/game_text.js：' + n + ' 句、' + c + ' 字');

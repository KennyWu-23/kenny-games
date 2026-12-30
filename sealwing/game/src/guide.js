// 設定集（docs/game_guide.html）的程式：圖直接用 game/assets，數值讀 data.js，台詞讀 scene1.js～scene9.js，音效用 audio.js。
import { EQUIP, SLOT, F, DASH, BREATH, CUT, STEPS, REST, GAIT, RUN, STROLL, SLOW, CHAIN, STEP, SKILLS, ITEMS, FOES, need, newParty } from './data.js';
import { openAudio, sfx } from './audio.js';
import { readLines } from './lines.js';
import scene10 from 'script:scene10.js'; import scene11 from 'script:scene11.js'; import scene12 from 'script:scene12.js'; import scene13 from 'script:scene13.js'; import scene14 from 'script:scene14.js'; import scene15 from 'script:scene15.js'; import scene16 from 'script:scene16.js'; import scene17 from 'script:scene17.js'; import scene18 from 'script:scene18.js'; import scene19 from 'script:scene19.js'; import scene20 from 'script:scene20.js'; 
import town from 'script:townfolk.js'; import abbey from 'script:abbey.js'; import city from 'script:city.js'; import road from 'script:road.js';
import scene1 from 'script:scene1.js'; import scene2 from 'script:scene2.js'; import scene3 from 'script:scene3.js'; import scene4 from 'script:scene4.js'; import scene5 from 'script:scene5.js'; import scene6 from 'script:scene6.js'; import scene7 from 'script:scene7.js'; import scene8 from 'script:scene8.js'; import scene9 from 'script:scene9.js';

const IMG = '../game/assets/', $ = s => document.querySelector(s), el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const pics = {}, pic = n => pics[n] ||= Object.assign(new Image(), { src: IMG + n });

// ── 會動的小圖：draw(時間) 自己決定畫哪一格
const movers = []; let speed = 1, clock = 0, last = 0, drawn = false;
function mover(w, h, zoom, draw) {
  const c = el('canvas', 'px'), g = c.getContext('2d'); c.width = w; c.height = h; c.style.width = w * zoom + 'px'; c.style.aspectRatio = `${w}/${h}`; movers.push({ c, g, draw, key: null }); return c;
}
const seen = new IntersectionObserver(es => es.forEach(e => { e.target.seen = e.isIntersecting; }), { rootMargin: '600px' });
function loop(ms) {
  clock += Math.min(.05, (ms - last) / 1000) * speed; last = ms;
  const all = !drawn && Object.values(pics).every(i => i.naturalWidth); drawn ||= all;                 // 圖一到齊就先全部畫一次，捲下去才不會看到空的
  for (const m of movers) if (m.c.seen || all) { m.g.clearRect(0, 0, m.c.width, m.c.height); m.draw(m.g, clock); }
  requestAnimationFrame(loop);
}
const put = (g, im, sx, sy, w, h, dx = 0, dy = 0) => { if (im.complete && im.naturalWidth) g.drawImage(im, sx, sy, w, h, dx, dy, w, h); };

// ── 地圖上的人：96×152 一格，列＝正面、朝左、背面、朝右；欄見 data.js 的 STEPS
const DIRS = ['正面', '朝左', '背面', '朝右'], CX = 8, CY = 18, CW = 80, CH = 134, RUN_S = GAIT.run.step / RUN, WALK_S = GAIT.walk.step / STROLL;       // 裁掉四周的空白；跑一輪、走一輪幾秒（跟遊戲一樣）
const COL = { stand: t => t % 2.6 > 1.5 ? REST : 0, walk: t => GAIT.walk.at + Math.floor(t / WALK_S * STEPS) % STEPS, run: t => GAIT.run.at + Math.floor(t / RUN_S * STEPS) % STEPS };
const LADY = { stand: t => t % 2.6 > 1.5 ? 25 : 0, walk: t => 1 + Math.floor(t / (.66 / .8) * STEPS) % STEPS };                                       // 白髮女子只會走，步子小、走得慢
const body = (id, act, row, zoom) => mover(CW, CH, zoom, (g, t) => put(g, pic(id + '.png'), (id === 'lady' ? LADY : COL)[act](t) * 96 + CX, row * 152 + CY, CW, CH));
function rowOf(id, act, name, zoom, note) { const d = el('div', 'act ' + act); d.append(el('h4', '', `${name}<small>${note}</small>`)); const r = el('div', 'stage'); DIRS.forEach((n, i) => { const f = el('figure'); f.append(body(id, act, i, zoom), el('figcaption', '', n)); r.append(f); }); d.append(r); return d; }

// ── 戰鬥小人：192×176 一格、一排 11 格
const seq = (...a) => { const all = a.reduce((s, x) => s + x[1], 0); return t => { t %= all; for (const [f, d] of a) if ((t -= d) < 0) return f; return a[0][0]; }; };
const fight = (id, f) => { const c = mover(184, 158, 2, (g, t) => { const k = f(t); put(g, pic(id + '_b.png'), k % 11 * 192 + 4, (k / 11 | 0) * 176 + 18, 184, 158); }); return c; };
const cyc = (a, n, d) => t => a + Math.floor(t / d) % n, still = f => () => f;
const cut = (a, k = 1) => [[a, .06], [a + 1, .08], [a + 2, .04], [a + 3, .07], [a + 4, .05], [a + 5, .12], [a + 6, .06]].map(([f, d]) => [f, d * k]);
const MOVES = id => [['待命', cyc(F.idle, BREATH, 1 / 12.6)], ['衝過去', cyc(F.run, DASH, .035)], [id === 'doulun' ? '攻擊（兩刀）' : '攻擊', id === 'doulun' ? seq([F.idle, .5], ...cut(F.a), ...cut(F.b)) : seq([F.idle, .5], ...cut(F.a))], ['防禦', still(F.guard)], ['被打中', seq([F.idle, .8], [F.hurt, .3])],
  [id === 'doulun' ? '四連擊' : '神偷術', id === 'doulun' ? seq([F.idle, .5], [F.a, .05], [F.a + CUT.up, .5], ...[F.a, F.b, F.a, F.b].flatMap(a => cut(a, .65))) : seq([F.idle, .5], [F.b, .06], [F.b + 1, .1], [F.b + 2, .04], [F.b + CUT.hit, .35])], [id === 'doulun' ? '聚氣術' : '用道具', seq([F.idle, .5], [F.cast, .6], [F.use, .5])], ['打贏', still(F.win)], ['倒下', still(F.down)]].filter((_, i) => id === 'doulun' || id === 'patia' || i < 5 || i === 8);      // 敵人不會用特技

// ── 人物
const FACE = { doulun: { calm: '平常', stern: '警戒', annoyed: '不耐煩', shout: '大喊' }, patia: { calm: '平常', smile: '微笑', grin: '得意', shock: '嚇到', shout: '大喊', worry: '傻眼' }, alus: { calm: '平常', tense: '緊張' }, lady: { calm: '平靜' }, claire: { calm: '平常', worry: '憂心' }, oden: { calm: '平常', sly: '話中有話' }, des: { calm: '平常', stern: '嚴厲' }, kris: { calm: '平常', sly: '冷笑' } }, FIGHTER = ['doulun', 'patia', 'mil', 'mil2', 'mil3', 'des', 'bk', 'kris'];      // FIGHTER：已經有戰鬥動作的人
const MEN = [
  ['doulun', '多倫', '市民團員・雙刀', '嘴硬、怕麻煩，其實會救人。碰到預言，或聽到卡莉蓮恩的名字就不舒服；頭痛是伏筆。', '雙手抱胸，不太想理人'],
  ['patia', '派蒂亞', '小偷・水屬性・短刀', '機靈、愛裝熟、天不怕地不怕。沒有家，一個人長大；進巢穴是來找朋友的。', '一手叉腰，重心放在一隻腳上'],
  ['jis', '吉絲', '市民團員・多倫的同伴', '跟宜安一搭一唱，最愛鬧多倫。把派蒂亞丟給多倫照顧的就是他。', '一手搭在皮帶上，另一手垂著'],
  ['ian', '宜安', '市民團員・多倫的同伴', '話比吉絲少一點，心比較軟，會幫派蒂亞說話。', '雙手叉在皮帶上，手肘往外'],
  ['alus', '阿路思', '聖麗慈騎士團新人・用劍', '認真、寡言、對人有禮，第一次出這種任務。原作的另一位主角，後面會輪到玩家跟著他走。', '站得筆直，雙手貼著身體'],
  ['lady', '白髮女子', '身分不明', '在巢穴深處獨自走出來，光著腳，白髮長到腳踝。問她什麼都不回答，只會指路。', '兩手垂著，靜靜看著前方'],
  ['knight', '騎士', '聖麗慈騎士團・三個人同一套裝備', '兩個老鳥滿腦子賞金和摸魚，隊長只管催人動。誰也說不清教徒的消息是誰報的。', '站得筆直，披風垂在背後'],
  ['cult', '法莉亞教徒', '拜卡莉蓮恩的邪教徒・三個人', '從頭到腳纏著灰布，像石像一樣，只露出一雙粉紅色的眼睛。唸咒把自己的命獻出去，跟周圍的人同歸於盡。', '雙手合在胸前唸咒'],
  ['mil', '菲莉', '市民團員・據點', '棕髮、棕色外套，跟多倫認識很久。多倫闖回來那次，跟孫一起擋在前面。', ''],
  ['mil2', '阿真', '市民團員・據點', '金髮、綠色外套。把多倫當成好朋友，也因此最氣他，一個人先衝上來。', ''],
  ['mil3', '孫', '市民團員・據點', '深藍色頭髮和外套。多倫闖回來那次，跟菲莉一起擋在前面。', ''],
  ['des', '迪斯伯特', '市民團隊長・有點像貴族', '對部下客氣、講話有分寸。暗中跟奧登巴克往來，奉命除掉多倫，最後卻放他走。', ''],
  ['kris', '克里斯', '黑騎士團的首領', '黑色長髮、黑色鎧甲。講話慢條斯理，殺人之前也不提高聲音。', ''],
  ['bk', '黑騎士', '黑騎士團', '從頭到腳包在黑色鎧甲裡，看不到臉，也幾乎不說話。', ''],
  ['claire', '克蕾亞', '公主', '冷靜、會追問。不否定預言，也不盲信；提到父親克萊曼慈王，語氣就輕了下來。', ''],
  ['oden', '奧登巴克', '主教', '表面恭敬，話中有話。總是先問別人怎麼想，自己的答案只說一半。', ''],
  ['rio', '里歐', '解讀預言的老者', '說話慢條斯理，知道的事比誰都多。原作沒有頭像，只看得到背影。', ''],
];
const COURT = { claire: [[0, '坐在桌子後面'], [2, '閉上眼睛']], rio: [[4, '背對鏡頭'], [6, '轉頭']], oden: [[8, '背對鏡頭，拄著手杖'], [10, '轉頭看里歐']] };      // 皇宮的三個人還沒有走路圖：court.png 的第幾格（一格 144×152，下一格是吸氣）
// 劇情裡才用到的姿勢：數字＝down.png 的第幾格（一格 136×112）；其他＝自己一張圖，96×152 一格、輪流放兩格（圖名、從第幾格開始）；第二項給函式＝自己排哪一格放多久，第三項＝一格多寬
const lie = (k, n) => { const f = el('figure'), y = k > 3 ? 0 : 42; f.append(mover(136, 112 - y, 2, g => put(g, pic('pose.png'), k * 136, y, 136, 112 - y)), el('figcaption', '', n)); return f; };      // 第一章的姿勢（pose.png）
const POSE = { doulun: [[6, '護住派蒂亞'], [['ache', 0], '頭痛，一手扶著額頭'], [['pose', 0], '倒在地上'], [['pose', 5], '坐在地上，不想說話']], patia: [[['pose', 4], '跪著，握住他的手']], lady: [[['lady_pose', 0], '拉住阿路思的手'], [['lady_pose', 2], '背對鏡頭，指著牆']], alus: [[0, '昏倒'], [1, '醒來坐起'], [['alus_slash', t => { t %= 4.2; const [a, b, s, d] = [[0, 0, 0, .7], [1, 3, .7, .5], [4, 9, 1.2, .42], [10, 13, 1.62, .4], [14, 18, 2.02, .18], [19, 23, 2.2, .3], [23, 23, 2.5, 2]].findLast(q => t >= q[2]); return Math.min(b, a + Math.floor((t - s) / d * (b - a + 1))); }, 176], '背對鏡頭，一劍劈下']], knight: [[2, '倒下（仰著）'], [3, '倒下（披風蓋著）']], jis: [[4, '倒下']], ian: [[5, '倒下']] };
const looks = (id, name) => { const e = el('div', 'act'), q = el('div', 'faces'); e.append(el('h4', '', '頭像表情')); for (const [k, n] of Object.entries(FACE[id])) { const g = el('figure'); g.append(Object.assign(new Image(), { src: `${IMG}face/${id}_${k}.webp`, alt: name + n, loading: 'lazy' }), el('figcaption', '', n)); q.append(g); } e.append(q); return e; };
function people() {
  for (const [id, name, job, text, pose] of MEN) {
    const c = el('article', 'man'); c.id = id; const h = el('div', 'who'); if (FACE[id]) h.append(Object.assign(new Image(), { src: `${IMG}face/${id}_calm.webp`, alt: name, className: 'big' }));
    const t = el('div'); t.append(el('h3', '', `${name}<small>${job}</small>`), el('p', '', text)); h.append(t); c.append(h);
    if (id === 'cult') { const d = el('div', 'act stand'), r = el('div', 'stage'), f = el('figure'); d.append(el('h4', '', `站著<small>${pose}</small>`)); f.append(mover(CW, CH, 2, (g, t) => put(g, pic('cult.png'), CX + (t % 3.4 > 1.7 ? 96 : 0), CY, CW, CH)), el('figcaption', '', '正面')); r.append(f); d.append(r); c.append(d); $('#men').append(c); continue; }
    if (COURT[id]) { const d = el('div', 'act stand'), r = el('div', 'stage'); d.append(el('h4', '', '姿勢<small>這一段沒有人走動，走路圖等劇情用到再做</small>')); for (const [k, n] of COURT[id]) { const f = el('figure'); f.append(mover(96, CH, 2, (g, t) => put(g, pic('court.png'), (k + (t % 3.2 > 1.7 ? 1 : 0)) * 144 + 24, CY, 96, CH)), el('figcaption', '', n)); r.append(f); } d.append(r); c.append(d); if (FACE[id]) c.append(looks(id, name)); $('#men').append(c); continue; }
    c.append(rowOf(id, 'stand', '站著', 2, pose)); const two = el('div', 'two'); if (id === 'lady') two.append(rowOf(id, 'walk', '走', 1.5, '走得很慢，裙襬和長髮跟著擺')); else two.append(rowOf(id, 'run', '跑', 1.5, '平常移動就是跑'), rowOf(id, 'walk', '走', 1.5, '按住 Shift，劇情裡也會用')); c.append(two);
    if (FIGHTER.includes(id)) {
      const b = el('div', 'act'); b.append(el('h4', '', '戰鬥<small>一律面向左邊，敵人在左</small>')); const r = el('div', 'fights'); for (const [n, f] of MOVES(id)) { const g = el('figure'); g.append(fight(id, f), el('figcaption', '', n)); r.append(g); } b.append(r); c.append(b);
    }
    if (POSE[id]) { const d = el('div', 'act'), r = el('div', 'fights'); d.append(el('h4', '', '劇情姿勢<small>不能走動，只在劇情裡出現</small>')); for (const [k, n] of POSE[id]) { if (k[0] === 'pose') { r.append(lie(k[1], n)); continue; } const f = el('figure'); if (k[0]) { const w = k[2] || 96, c = typeof k[1] === 'function' ? k[1] : t => k[1] + (t % 3.4 > 1.7 ? 1 : 0), top = k[2] ? 0 : CY; f.append(mover(w, CH + CY - top, 2, (g, t) => put(g, pic(k[0] + '.png'), c(t) * w, top, w, CH + CY - top)), el('figcaption', '', n)); r.append(f); continue; } const y = k === 1 || k === 6 ? 0 : 46; f.append(mover(136, 112 - y, 2, g => put(g, pic('down.png'), k * 136, y, 136, 112 - y)), el('figcaption', '', n)); r.append(f); } d.append(r); c.append(d); }
    if (FACE[id]) c.append(looks(id, name));
    $('#men').append(c);
  }
}

// ── 敵人：同一張圖，用顏色和大小分
function foes() {
  for (const [id, k] of Object.entries(FOES)) {
    const c = el('article', 'foe'), st = el('div', 'stage'), tint = '#' + (k.tint ?? 0xffffff).toString(16).padStart(6, '0');
    if (k.man) { if (id === 'mil2' || id === 'mil3') { continue; } st.append(fight(k.man, cyc(F.idle, BREATH, 1 / 12.6)), fight(k.man, seq([F.idle, .5], ...cut(F.a)))); } else if (k.pic) for (const f of [0, k.cols - 1]) st.append(mover(136, 96, 1.5, (g, t) => put(g, pic(k.pic + '.png'), (f || (t % 1.4 > .7 ? 1 : 0)) * 136, 0, 136, 96)));
    else for (const open of [0, 1]) st.append(mover(148, 96, k.size * 1.5, (g, t) => { const s = .05 + .05 * Math.sin(t * 2.6 + open), w = 148 * (1 + s * .3), h = 96 * (1 - s * .35), im = pic('clam.png'); if (!im.naturalWidth) return; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.drawImage(im, open * 148, 0, 148, 96, (148 - w) / 2, 96 - h, w, h); if (k.tint) { g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, 148, 96); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, open * 148, 0, 148, 96, (148 - w) / 2, 96 - h, w, h); g.globalCompositeOperation = 'source-over'; } }));
    c.append(st, el('h3', '', k.name), el('dl', '', `<dt>HP</dt><dd>${k.hp}</dd><dt>攻擊</dt><dd>${k.atk.join('～')}</dd><dt>集氣</dt><dd>${(1 / k.spd).toFixed(1)} 秒滿</dd><dt>經驗值</dt><dd>${k.exp}</dd><dt>賽格</dt><dd>${k.money}</dd><dt>掉恢復劑</dt><dd>${k.loot ? Math.round(k.loot * 100) + '%' : '不會'}</dd>`)); c.dataset.id = id; $('#foes').append(c);
  }
}

// ── 戰鬥數值
const table = (head, rows) => `<div class="tw"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function numbers() {
  const L = newParty().list, who = k => L.filter(d => d.skills.includes(k)).map(d => d.name).join('、');
  $('#party').innerHTML = table(['人物', '等級', 'HP', 'AP', '一刀的威力', '一次砍幾刀', '集氣條滿一次'], L.map(d => [d.name, d.lv, d.hpMax, d.apMax, d.atk, d.hits, (1 / d.spd).toFixed(1) + ' 秒']));
  $('#skills').innerHTML = table(['特技', '誰會', 'AP', 'XP', '效果'], Object.entries(SKILLS).map(([k, s]) => [s.name + (k === 'focus' ? '<em>暫定</em>' : ''), who(k), s.ap, s.xp, s.tip]));
  $('#items').innerHTML = table(['道具', '效果'], Object.values(ITEMS).map(i => [i.name, i.tip]));
  $('#equip').innerHTML = table(['裝備', '部位', '誰能用', '效果', '價錢', '說明'], Object.values(EQUIP).map(e => [e.name, SLOT[e.slot], e.who ? { doulun: '多倫', patia: '派蒂亞' }[e.who] : '兩個人都行', [['攻擊', e.atk], ['防禦', e.def], ['敏捷', e.dex]].filter(x => x[1]).map(([n, v]) => n + (v > 0 ? ' +' : ' ') + v).join('、'), e.cost ? e.cost + ' 賽格' : '買不到', e.tip]));
  $('#levels').innerHTML = table(['等級', ...[4, 5, 6, 7, 8].map(n => `${n} → ${n + 1}`)], [['要多少經驗值', ...[4, 5, 6, 7, 8].map(need)]]);
  $('#rules').innerHTML = [`每人一條集氣條，滿了就能下指令；選指令的時候其他人和敵人的條還在跑，只是慢成 ${Math.round(SLOW * 100)}%。`, `${CHAIN} 秒內接著打中同一隻，HIT 就往上加，換人接著打也算；每多一下傷害多 ${Math.round(STEP * 100)}%，最多兩倍。`, '敵人腳下的方格變成紅色驚嘆號，表示牠快出手了。', '最外層按 X 是「先等等」，等另一個人也集滿了再一起上。', '防禦：傷害剩四成，到下次輪到自己為止。', '逃跑：第一次七成，失敗後下一次一定成功；劇情戰不能逃。', '打輸了 HP 補滿、東西還原，再試一次。', '升一級：HP 上限 +10、AP 上限 +5，一刀的威力多倫 +2、派蒂亞 +3。'].map(t => `<li>${t}</li>`).join('');
}

// ── 台詞：把劇本裡的台詞照順序列出來
function lines() {
  const WHO = { dS: ['多倫', 'doulun'], pS: ['派蒂亞', 'patia'], jS: ['吉絲'], iS: ['宜安'], bd: ['多倫', 'doulun'], bp: ['派蒂亞', 'patia'], aS: ['阿路思', 'alus'], kaS: ['騎士'], kbS: ['騎士'], kcS: ['騎士隊長'], lS: ['阿路思', 'alus'], wS: ['白髮女子', 'lady'], cS: ['克蕾亞', 'claire'], rS: ['里歐'], oS: ['奧登巴克', 'oden'], hdS: ['多倫', 'doulun'], hpS: ['派蒂亞', 'patia'], c1S: ['法莉亞教徒'], c2S: ['法莉亞教徒'], c3S: ['法莉亞教徒'] }, box = $('#lines');
  for (const [title, src] of [['第一段　寶箱相遇', scene1], ['第二段　空地會合', scene2], ['第三段　吊橋、自爆、倖存', scene3], ['第四段　橋斷了', scene4], ['第五段　石碑', scene5], ['第六段　白髮女子', scene6], ['第七段　牆破了', scene7], ['第八段　洞穴外面', scene8], ['第九段　皇宮', scene9]]) {
    const sec = el('details', 'scene'); sec.open = false;
    sec.append(el('summary', '', title)); box.append(sec); let part;
    for (const m of src.slice(src.indexOf('// ── ')).matchAll(/\/\/ ── (.+)|\b(dS|pS|jS|iS|bd|bp|aS|lS|wS|cS|rS|oS|hdS|hpS|kaS|kbS|kcS|c1S|c2S|c3S)\('((?:[^'\\]|\\.)*)'(?:, '(\w+)')?(?:, '(\w+)')?(?:, \w+)?\)|g\.play\([^']*'([^']*)'|\bread\(\d, '([^']*)'/g)) {
      if (m[1]) { sec.append(el('h3', '', m[1].split('：')[0])); part = el('div', 'talk'); sec.append(part); continue; }
      if (m[6]) { part.append(el('p', 'do', '玩家操作：' + m[6])); continue; }
      if (m[7]) { m[2] = 'pS'; m[3] = m[7]; m[5] = 'verse'; }                                   // 唸石碑的詩
      const [name, id] = WHO[m[2]], face = id ? m[4] || 'calm' : null, think = [m[4], m[5]].includes('think'), soft = [m[4], m[5]].includes('soft'), verse = m[5] === 'verse', poem = m[4] === 'poem', r = el('div', 'line' + (think ? ' think' : verse || poem ? ' verse' : soft ? ' soft' : ''));
      r.append(id ? Object.assign(new Image(), { src: `${IMG}face/${id}_${face}.webp`, alt: '', loading: 'lazy' }) : el('span', 'noface')); r.append(el('p', '', `<b>${name}${think ? '（心裡想）' : verse ? '（唸石碑）' : poem ? '（唸預言）' : soft ? '（小聲）' : ''}</b>${m[3].replace(/\\n/g, '<br>')}`)); part.append(r);
    }
  }
}

// 第十段以後和居民的台詞：lines.js 直接從劇本讀，不用一句一句登記
const FACEID = { 多倫: 'doulun', 派蒂亞: 'patia', 阿路思: 'alus', 白髮女子: 'lady', 克蕾亞: 'claire', 奧登巴克: 'oden', 迪斯伯特: 'des', 克里斯: 'kris', 克蕾米歐: 'abbot', 西斯: 'sis', 西娜: 'sina' };
function more() {
  const box = $('#lines'), part2 = (title, src, open) => {
    const sec = el('details', 'scene'); sec.open = open; sec.append(el('summary', '', title)); let part = null;
    for (const o of readLines(src)) {
      if (o.head) { sec.append(el('h3', '', o.head)); part = null; continue; } if (!part) { part = el('div', 'talk'); sec.append(part); } if (o.tip) { part.append(el('p', 'do', '玩家操作：' + o.tip)); continue; }
      const id = FACEID[o.who], r = el('div', 'line' + (o.think ? ' think' : o.soft ? ' soft' : '')); r.append(id ? Object.assign(new Image(), { src: `${IMG}face/${id}_${o.face || 'calm'}.webp`, alt: '', loading: 'lazy' }) : el('span', 'noface')); r.append(el('p', '', `<b>${o.who}${o.think ? '（心裡想）' : o.soft ? '（小聲）' : ''}</b>${o.text.replace(/\n/g, '<br>')}`)); part.append(r);
    }
    box.append(sec);
  };
  [['第十段　西倫森林', scene10], ['第十一段　市民團的據點', scene11], ['第十二段　陷害', scene12], ['第十三段　派蒂亞脫逃', scene13], ['第十四段　跳崖', scene14], ['第十五段　惡夢、阿德修道院', scene15], ['第十六段　馬達里', scene16], ['第十七段　回市民團', scene17], ['第十八段　黑騎士', scene18], ['第十九段　通行證', scene19], ['第二十段　首都的晚上', scene20]].forEach(([t, s]) => part2(t, s, s === scene20));
  [['居民　阿德修道院', abbey], ['居民　馬達里', town], ['居民　首都西郊', road], ['居民　首都耶林', city]].forEach(([t, s]) => part2(t, s.replace(/\/\/ ── .*/g, ''), false));
}
// ── 居民：folk.png 每人 6 格（正面、朝左、背面，各兩格呼吸），順序跟 world.js 的 FOLK 一樣
const TOWN = ['聖職者', '修女　尼爾', '阿德的修士　西斯、西特', '院長　克蕾米歐', '修女　拉亞', '修絲　馬達里的教會', '魔法師　奧登巴克的手下', '宜凡　研究元素的老人', '武器店主人、羅安', '魔法師　旅館的客人', '婦人', '愛瑞斯、拉蒂兒', '利達　賣花的', '愛利西阿　首都來的貴族小姐', '羅詹尼　首都的旅館', '年輕女子', '村民', '老人', '店主', '阿菲德　畫家', '馬里斯', '管理官', '守衛', '捷恩', '小孩', '西娜'];
function folk() { const box = $('#folk'), d = el('div', 'folk'), p = el('div', 'fights'); for (const [k, n] of [[1, '聖職者倒在地下室'], [2, '西斯倒下'], [3, '院長倒下'], [6, '院長撐著地面']]) p.append(lie(k, n)); TOWN.forEach((n, i) => { const f = el('figure'), r = el('div', 'trio'); for (const c of [0, 2, 4]) r.append(mover(CW, CH, 1, (g, t) => { const k = i * 6 + c + ((t + i * .4) % 3 > 1.7 ? 1 : 0); put(g, pic('folk.png'), k % 12 * 96 + CX, (k / 12 | 0) * 152 + CY, CW, CH); })); f.append(r, el('figcaption', '', n)); d.append(f); }); box.append(d, el('h3', '', '倒下和跪著的姿勢'), p); }

// ── 音效
const SOUND = { 寶箱: { rattle: '寶箱晃動', lid: '箱蓋打開', item: '得到東西' }, 移動: { leap: '跳起來', land: '落地', dash: '衝過去', flee: '逃跑' }, '第三段': { gust: '谷裡的風', creak: '橋吱吱響', snap: '木板斷掉', aura: '教徒發光', stop: '時間停住', back: '時間回來', boom: '自爆', wisp: '光點出現', away: '光點飛走', fall: '撐起身體' }, '第四段': { quake: '洞穴大搖', tremor: '洞穴小搖' }, '第五段': { throb: '頭痛' }, '第七段': { unsheathe: '拔劍', smash: '牆破了' }, '第一章': { splash: '掉進河裡', coin: '付錢' }, 戰鬥: { start: '開打', slash: '多倫的刀', knife: '派蒂亞的短刀', hit: '打中', crack: '打在殼上', break: '敵人被打倒', guard: '防禦', warn: '敵人快出手', charge: '蓄力', steal: '偷東西', heal: '恢復' }, 選單: { ready: '集氣滿了', move: '移動', ok: '決定', no: '不行' } };
function sounds() { for (const [g, o] of Object.entries(SOUND)) { const d = el('div', 'snd'); d.append(el('h4', '', g)); for (const [k, n] of Object.entries(o)) { const b = el('button', '', n); b.type = 'button'; b.onclick = () => { openAudio(); setTimeout(() => sfx(k), 40); }; d.append(b); } $('#sounds').append(d); } }

for (const n of ['clam.png', 'down.png', 'pose.png', 'ache.png', 'lady_pose.png', 'alus_slash.png', ...MEN.flatMap(([id]) => FIGHTER.includes(id) ? [id + '.png', id + '_b.png'] : COURT[id] ? [] : [id + '.png']), 'court.png', 'folk.png', 'mcap.png', 'mbird.png', 'mworm.png', 'mbeet.png']) pic(n);                          // 先載入，圖到齊才能一次畫完
people(); folk(); foes(); numbers(); lines(); more(); sounds();
for (const m of movers) seen.observe(m.c);
for (const b of document.querySelectorAll('#speed button')) b.onclick = () => { speed = +b.dataset.v; document.querySelectorAll('#speed button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
document.addEventListener('play', e => document.querySelectorAll('audio').forEach(a => a !== e.target && a.pause()), true);
requestAnimationFrame(ms => { last = ms; loop(ms); });

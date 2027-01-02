// 設定集（docs/game_guide.html）的程式：圖直接用 game/assets，數值讀 data.js，台詞讀 scene1.js～scene9.js，音效用 audio.js。
import { CROWD, EQUIP, SLOT, F, DASH, BREATH, CUT, STEPS, REST, GAIT, RUN, STROLL, SLOW, CHAIN, STEP, SKILLS, ITEMS, FOES, ACTS, BW, BH, need, newParty } from './data.js';
import { openAudio, sfx } from './audio.js';
import { readLines } from './lines.js';
import { drawAtlas } from './atlasview.js';
import scene10 from 'script:scene10.js'; import scene11 from 'script:scene11.js'; import scene12 from 'script:scene12.js'; import scene13 from 'script:scene13.js'; import scene14 from 'script:scene14.js'; import scene15 from 'script:scene15.js'; import scene16 from 'script:scene16.js'; import scene17 from 'script:scene17.js'; import scene18 from 'script:scene18.js'; import scene19 from 'script:scene19.js'; import scene20 from 'script:scene20.js';
import scene21 from 'script:scene21.js'; import scene22 from 'script:scene22.js'; import scene23 from 'script:scene23.js'; import scene24 from 'script:scene24.js'; import scene25 from 'script:scene25.js'; import scene26 from 'script:scene26.js'; import scene27 from 'script:scene27.js'; import scene28 from 'script:scene28.js'; import scene29 from 'script:scene29.js'; import scene30 from 'script:scene30.js'; import scene31 from 'script:scene31.js'; import scene32 from 'script:scene32.js'; import scene33 from 'script:scene33.js'; import scene34 from 'script:scene34.js'; import scene35 from 'script:scene35.js'; import scene36 from 'script:scene36.js'; import scene37 from 'script:scene37.js'; import scene38 from 'script:scene38.js'; import scene39 from 'script:scene39.js'; import siegefolk from 'script:siegefolk.js'; import maxfolk from 'script:maxfolk.js'; import sikafolk from 'script:sikafolk.js'; import spirefolk from 'script:spirefolk.js';
import scene40 from 'script:scene40.js'; import scene41 from 'script:scene41.js'; import scene42 from 'script:scene42.js'; import scene43 from 'script:scene43.js'; import scene44 from 'script:scene44.js'; import scene45 from 'script:scene45.js'; import scene46 from 'script:scene46.js'; import scene47 from 'script:scene47.js'; import scene48 from 'script:scene48.js'; import scene49 from 'script:scene49.js'; import scene50 from 'script:scene50.js'; import scene51 from 'script:scene51.js'; import scene52 from 'script:scene52.js';
import scene53 from 'script:scene53.js'; import scene54 from 'script:scene54.js'; import scene55 from 'script:scene55.js'; import scene56 from 'script:scene56.js'; import scene57 from 'script:scene57.js'; import scene58 from 'script:scene58.js'; import scene59 from 'script:scene59.js'; import scene60 from 'script:scene60.js'; import scene61 from 'script:scene61.js'; import scene62 from 'script:scene62.js'; import scene63 from 'script:scene63.js'; import scene64 from 'script:scene64.js'; import scene65 from 'script:scene65.js'; import scene66 from 'script:scene66.js'; import scene67 from 'script:scene67.js'; import scene68 from 'script:scene68.js'; import scene69 from 'script:scene69.js'; import scene70 from 'script:scene70.js'; import scene71 from 'script:scene71.js'; import scene72 from 'script:scene72.js'; import scene73 from 'script:scene73.js'; import scene74 from 'script:scene74.js'; import scene75 from 'script:scene75.js'; import scene76 from 'script:scene76.js'; import scene77 from 'script:scene77.js'; import scene78 from 'script:scene78.js'; import scene79 from 'script:scene79.js'; import scene80 from 'script:scene80.js'; import scene81 from 'script:scene81.js'; import scene82 from 'script:scene82.js'; import scene83 from 'script:scene83.js'; import scene84 from 'script:scene84.js'; import scene85 from 'script:scene85.js'; import scene86 from 'script:scene86.js'; import scene87 from 'script:scene87.js'; import scene88 from 'script:scene88.js'; import scene89 from 'script:scene89.js'; import scene90 from 'script:scene90.js'; import scene91 from 'script:scene91.js'; import scene92 from 'script:scene92.js'; import scene93 from 'script:scene93.js'; import scene94 from 'script:scene94.js'; import scene95 from 'script:scene95.js'; import scene96 from 'script:scene96.js'; import minefolk from 'script:minefolk.js'; import riftfolk from 'script:riftfolk.js'; import stone from 'script:stone.js'; import fortfolk from 'script:fortfolk.js'; import esderfolk from 'script:esderfolk.js';
import town from 'script:townfolk.js'; import abbey from 'script:abbey.js'; import city from 'script:city.js'; import road from 'script:road.js'; import palace from 'script:palace.js'; import outer from 'script:outer.js'; import capfolk from 'script:capfolk.js'; import sebfolk from 'script:sebfolk.js'; import gypsy from 'script:gypsy.js'; import moorfolk from 'script:moorfolk.js';
import scene1 from 'script:scene1.js'; import scene2 from 'script:scene2.js'; import scene3 from 'script:scene3.js'; import scene4 from 'script:scene4.js'; import scene5 from 'script:scene5.js'; import scene6 from 'script:scene6.js'; import scene7 from 'script:scene7.js'; import scene8 from 'script:scene8.js'; import scene9 from 'script:scene9.js';

const IMG = '../game/assets/', $ = s => document.querySelector(s), el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const HD = new Set('doulun patia jis ian alus claire begg fion lady knight jel mil mil2 mil3 des kris bk'.split(' ')), D = 2;      // 圖都是遊戲裡用的兩倍細圖：主角和走跑的人在 hd/、居民在 folk/、怪物和特殊姿勢在 foe/
const pics = {}, pic = (n, dir = HD.has(n.replace(/_b$/, '')) ? 'hd' : 'foe') => pics[dir + n] ||= Object.assign(new Image(), { src: `${IMG}${dir}/${n}.webp` });

// ── 會動的小圖：draw(時間) 自己決定畫哪一格
const movers = []; let speed = 1, clock = 0, last = 0, drawn = false;
function mover(w, h, zoom, draw) {
  const c = el('canvas', 'px'), g = c.getContext('2d'); c.width = w * D; c.height = h * D; g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingQuality = 'high'; c.style.width = w * zoom + 'px'; c.style.aspectRatio = `${w}/${h}`; movers.push({ c, g, draw, key: null }); return c;
}
const seen = new IntersectionObserver(es => es.forEach(e => { e.target.seen = e.isIntersecting; }), { rootMargin: '600px' });
function loop(ms) {
  clock += Math.min(.05, (ms - last) / 1000) * speed; last = ms;
  const all = !drawn && Object.values(pics).every(i => i.naturalWidth); drawn ||= all;                 // 圖一到齊就先全部畫一次，捲下去才不會看到空的
  for (const m of movers) if (m.c.seen || all) { m.g.clearRect(0, 0, m.c.width, m.c.height); m.draw(m.g, clock); }
  requestAnimationFrame(loop);
}
const put = (g, im, sx, sy, w, h, dx = 0, dy = 0) => { if (im.complete && im.naturalWidth) g.drawImage(im, sx * D, sy * D, w * D, h * D, dx, dy, w, h); };

// ── 地圖上的人：96×152 一格，列＝正面、朝左、背面、朝右；欄見 data.js 的 STEPS
const DIRS = ['正面', '朝左', '背面', '朝右'], CX = 8, CY = 18, CW = 80, CH = 134, RUN_S = GAIT.run.step / RUN, WALK_S = GAIT.walk.step / STROLL;       // 裁掉四周的空白；跑一輪、走一輪幾秒（跟遊戲一樣）
const COL = { stand: t => t % 2.6 > 1.5 ? REST : 0, walk: t => GAIT.walk.at + Math.floor(t / WALK_S * STEPS) % STEPS, run: t => GAIT.run.at + Math.floor(t / RUN_S * STEPS) % STEPS };
const LADY = { stand: t => t % 2.6 > 1.5 ? 25 : 0, walk: t => 1 + Math.floor(t / (.66 / .8) * STEPS) % STEPS };                                       // 白髮女子只會走，步子小、走得慢
const body = (id, act, row, zoom) => mover(CW, CH, zoom, (g, t) => put(g, pic(id), (id === 'lady' ? LADY : COL)[act](t) * 96 + CX, row * 152 + CY, CW, CH));
function rowOf(id, act, name, zoom, note) { const d = el('div', 'act ' + act); d.append(el('h4', '', `${name}<small>${note}</small>`)); const r = el('div', 'stage'); DIRS.forEach((n, i) => { const f = el('figure'); f.append(body(id, act, i, zoom), el('figcaption', '', n)); r.append(f); }); d.append(r); return d; }

// ── 戰鬥小人：192×176 一格、一排 11 格
const seq = (...a) => { const all = a.reduce((s, x) => s + x[1], 0); return t => { t %= all; for (const [f, d] of a) if ((t -= d) < 0) return f; return a[0][0]; }; };
const fight = (id, f) => { const c = mover(184, 158, 2, (g, t) => { const k = f(t); put(g, pic(id + '_b'), k % 11 * 192 + 4, (k / 11 | 0) * 176 + 18, 184, 158); }); return c; };
const cyc = (a, n, d) => t => a + Math.floor(t / d) % n, still = f => () => f;
const cut = (a, k = 1) => [[a, .06], [a + 1, .08], [a + 2, .04], [a + 3, .07], [a + 4, .05], [a + 5, .12], [a + 6, .06]].map(([f, d]) => [f, d * k]);
const TEAM = ['doulun', 'patia', 'alus', 'claire', 'begg'];
const MOVES = id => [['待命', cyc(F.idle, BREATH, 1 / 12.6)], ['衝過去', cyc(F.run, DASH, .035)], [id === 'doulun' ? '攻擊（兩刀）' : '攻擊', id === 'doulun' ? seq([F.idle, .5], ...cut(F.a), ...cut(F.b)) : seq([F.idle, .5], ...cut(F.a))], ...(id === 'claire' ? [['往下刺（矮的敵人）', seq([F.idle, .5], ...cut(44))]] : []), ['防禦', still(F.guard)], ['被打中', seq([F.idle, .8], [F.hurt, .3])],
  [{ doulun: '四連擊', patia: '神偷術', alus: '三連擊' }[id] || '用魔法', TEAM.indexOf(id) > 2 ? seq([F.idle, .6], [F.cast, .9]) : id === 'alus' ? seq([F.idle, .5], [F.a, .05], [F.a + CUT.up, .5], ...[F.a, F.b, F.a].flatMap(a => cut(a, .65))) : id === 'doulun' ? seq([F.idle, .5], [F.a, .05], [F.a + CUT.up, .5], ...[F.a, F.b, F.a, F.b].flatMap(a => cut(a, .65))) : seq([F.idle, .5], [F.b, .06], [F.b + 1, .1], [F.b + 2, .04], [F.b + CUT.hit, .35])], [id === 'doulun' ? '聚氣術' : '用道具', seq([F.idle, .5], [F.cast, .6], [F.use, .5])], ['打贏', still(F.win)], ['倒下', still(F.down)]].filter((_, i) => TEAM.includes(id) || i < 5 || i === 8);      // 敵人不會用特技

// ── 人物
const FACE = { doulun: { calm: '平常', stern: '警戒', annoyed: '不耐煩', shout: '大喊' }, patia: { calm: '平常', smile: '微笑', grin: '得意', shock: '嚇到', shout: '大喊', worry: '傻眼' }, alus: { calm: '平常', tense: '緊張', smile: '微笑', shout: '大喊', worry: '擔心' }, lady: { calm: '平靜' }, claire: { calm: '平常', worry: '憂心', smile: '微笑', stern: '嚴肅', shock: '嚇到' }, begg: { calm: '平常', smile: '笑開懷' }, fion: { calm: '平常' }, jel: { calm: '平常' }, serin: { calm: '平常', smile: '微笑' }, oden: { calm: '平常', sly: '話中有話' }, des: { calm: '平常', stern: '嚴厲' }, kris: { calm: '平常', sly: '冷笑' } }, FIGHTER = ['doulun', 'patia', 'alus', 'claire', 'begg', 'fion', 'jel', 'knight', 'mil', 'mil2', 'mil3', 'des', 'bk', 'kris'];      // FIGHTER：已經有戰鬥動作的人
const MEN = [
  ['doulun', '多倫', '市民團員・雙刀', '嘴硬、怕麻煩，其實會救人。碰到預言，或聽到卡莉蓮恩的名字就不舒服；頭痛是伏筆。', '雙手抱胸，不太想理人'],
  ['patia', '派蒂亞', '小偷・水屬性・短刀', '機靈、愛裝熟、天不怕地不怕。沒有家，一個人長大；進巢穴是來找朋友的。', '一手叉腰，重心放在一隻腳上'],
  ['jis', '吉絲', '市民團員・多倫的同伴', '跟宜安一搭一唱，最愛鬧多倫。把派蒂亞丟給多倫照顧的就是他。', '一手搭在皮帶上，另一手垂著'],
  ['ian', '宜安', '市民團員・多倫的同伴', '話比吉絲少一點，心比較軟，會幫派蒂亞說話。', '雙手叉在皮帶上，手肘往外'],
  ['alus', '阿路思', '聖麗慈騎士團新人・用劍', '認真、寡言、對人有禮，第一次出這種任務。原作的另一位主角，第二十一段起常常輪到玩家跟著他走。皇宮政變那晚選擇護著公主；後來答應把靈魂交給佩莉亞，誰也沒說。', '站得筆直，雙手貼著身體'],
  ['claire', '克蕾亞', '公主・火魔法', '冷靜、會追問，不否定預言也不盲信。皇宮政變以後跟大家一起逃出來，決定自己去找會封印卡莉蓮恩的人。講到弟弟修米絲，語氣就軟了下來。第三十五段起是聖麗慈第九代國王，但她說打倒卡莉蓮恩以前不坐王位。', '站得直直的，雙手垂在兩側'],
  ['begg', '貝加路思', '失去記憶的老人・土魔法', '在波移富士山腳撿到的第五個人。瘦瘦的老人家，臉頰凹凹的。肚子餓、忘了自己是誰，名字是自己隨口取的。愛笑、愛湊熱鬧，偶爾會說出不像他會知道的事。', '圓兜帽蓋著頭，領口圍了好幾圈布，雙手垂在寬袖子裡'],
  ['fion', '菲奧林', '封印加工者・土魔法', '貝加路思恢復了原來的樣子：黑髮的年輕人。三百年前愛利思娜的僕人，也是唯一知道怎麼再封印卡莉蓮恩的人。用了太多魔法才會變老、忘記自己是誰。愛開玩笑，正經的事只講一半。', '跟貝加路思同一件長袍，同一套動作'],
  ['lady', '白髮女子（佩莉亞）', '卡莉蓮恩的分身', '在巢穴深處獨自走出來，光著腳，白髮長到腳踝，問她什麼都不回答，只會指路。第三十段在吉普賽人手裡被阿路思救下來，帶他回自己住的洞，問他願不願意把靈魂給她；第三十一段才知道她是誰。', '兩手垂著，靜靜看著前方'],
  ['knight', '騎士', '聖麗慈騎士團・三個人同一套裝備', '兩個老鳥滿腦子賞金和摸魚，隊長只管催人動。誰也說不清教徒的消息是誰報的。', '站得筆直，披風垂在背後'],
  ['cult', '法莉亞教徒', '拜卡莉蓮恩的邪教徒・三個人', '從頭到腳纏著灰布，像石像一樣，只露出一雙粉紅色的眼睛。唸咒把自己的命獻出去，跟周圍的人同歸於盡。', '雙手合在胸前唸咒'],
  ['jel', '捷萊特', '地下村的雙刀好手', '住在首都地底下的人推出來的代表。先打一場，才肯帶路。首都被攻擊的時候，騎士都跑了，他帶著地下人留下來守。', ''],
  ['mil', '菲莉', '市民團員・據點', '棕髮、棕色外套，跟多倫認識很久。多倫闖回來那次，跟孫一起擋在前面。', ''],
  ['mil2', '阿真', '市民團員・據點', '金髮、綠色外套。把多倫當成好朋友，也因此最氣他，一個人先衝上來。', ''],
  ['mil3', '孫', '市民團員・據點', '深藍色頭髮和外套。多倫闖回來那次，跟菲莉一起擋在前面。', ''],
  ['des', '迪斯伯特', '市民團隊長・有點像貴族', '對部下客氣、講話有分寸。暗中跟奧登巴克往來，奉命除掉多倫，最後卻放他走。首都的城牆倒了以後，跟奧登巴克翻臉。第六十三段才知道他其實是堤利安王子，克蕾亞的哥哥：他知道最後一首預言，所以一路把刻著預言的東西打壞。', ''],
  ['kris', '克里斯', '黑騎士團的首領', '黑色長髮、黑色鎧甲。講話慢條斯理，殺人之前也不提高聲音。修米絲死的那一晚再出現，披著暗紅色的披風。', ''],
  ['bk', '黑騎士', '黑騎士團', '從頭到腳包在黑色鎧甲裡，看不到臉，也幾乎不說話。', ''],
  ['oden', '奧登巴克', '主教', '表面恭敬，話中有話。總是先問別人怎麼想，自己的答案只說一半。', ''],
  ['rio', '里歐', '解讀預言的老者', '說話慢條斯理，知道的事比誰都多。原作沒有頭像，只看得到背影。', ''],
];
const COURT = { rio: [[4, '背對鏡頭'], [6, '轉頭']], oden: [[8, '背對鏡頭，拄著手杖'], [10, '轉頭看里歐']] };      // 里歐和奧登巴克沒有走路圖：court.png 的第幾格（一格 144×152，下一格是吸氣）
// 劇情裡才用到的姿勢：數字＝down.png 的第幾格（一格 136×112）；其他＝自己一張圖，96×152 一格、輪流放兩格（圖名、從第幾格開始）；第二項給函式＝自己排哪一格放多久，第三項＝一格多寬
const lie = (k, n) => { const f = el('figure'), y = k > 3 && k < 14 ? 0 : 42; f.append(mover(136, 112 - y, 2, g => put(g, pic('pose'), k * 136, y, 136, 112 - y)), el('figcaption', '', n)); return f; };      // 第一章的姿勢（pose.png）
const POSE = { doulun: [[['ache', 0], '頭痛，一手扶著額頭'], [['pose', 0], '倒在地上'], [['pose', 5], '坐在地上，不想說話'], [['pose', 8], '雙手抱頭，頭痛發作']], patia: [[['pose', 4], '跪著，握住他的手'], [['pose', 9], '坐在樹枝上'], [['pose', 17], '抱著膝蓋坐在地上'], [['pose', 12], '蹲著看'], [['pose', 14], '倒在地上']], claire: [[['pose', 7], '躲開，嚇到往後縮'], [['pose', 11], '坐著睡著'], [['pose', 15], '倒在地上'], [['pose', 20], '跪在弟弟身邊'], [['court', 0], '第九段：坐在書房的桌子後面'], [['court', 2], '第九段：閉上眼睛']], begg: [[['pose', 16], '昏倒']], alus: [[0, '昏倒'], [1, '醒來坐起'], [['pose', 10], '坐著睡著'], [['alus_slash', t => { t %= 4.2; const [a, b, s, d] = [[0, 0, 0, .7], [1, 3, .7, .5], [4, 9, 1.2, .42], [10, 13, 1.62, .4], [14, 18, 2.02, .18], [19, 23, 2.2, .3], [23, 23, 2.5, 2]].findLast(q => t >= q[2]); return Math.min(b, a + Math.floor((t - s) / d * (b - a + 1))); }, 176], '背對鏡頭，一劍劈下']], knight: [[2, '倒下（仰著）'], [3, '倒下（披風蓋著）']], jis: [[4, '倒下']], ian: [[5, '倒下']] };
// 劇情動畫：一格一格畫的連續動作。[說明, [圖…], 一格寬, 高, 放大, [[從第幾格, 到第幾格, 一秒幾格, 放幾秒（循環的才寫）]…]]；快慢跟 scene3、6、7 一樣
const FILM = {
  patia: [['腳下的木板掉了，抓住橋邊，再被拉上來', ['slip'], 256, 208, 2, [[0, 9, 20], [10, 21, 14, 1.4], [22, 29, 17], [30, 41, 14, 1.4], [42, 57, 13], [58, 69, 7, 1.7], [70, 81, 10], [81, 81, 1]]]],
  doulun: [['爆炸的瞬間撲過去護住派蒂亞', ['shield'], 192, 144, 2, [[0, 11, 22], [12, 15, 14], [16, 27, 14, 1.8], [16, 27, 8, 1.5], [28, 37, 9], [38, 49, 6, 2]]]],
  lady: [['抓住阿路思的手', ['hand_b', 'hand_a'], 192, 152, 2, [[0, 7, 12], [8, 13, 10], [14, 25, 10], [26, 33, 13], [34, 41, 9], [42, 47, 9], [48, 59, 5, 2.4], [60, 69, 8], [70, 79, 10], [79, 79, 1]]], ['背對鏡頭，舉手指著牆', ['point'], 96, 152, 2, [[0, 9, 13], [10, 21, 5, 4.8], [9, 0, 15], [0, 0, 1.4]]]],
};
const film = ([name, pics_, w, h, zoom, S]) => { const D = S.map(([a, b, f, s]) => s || (Math.abs(b - a) + 1) / f), all = D.reduce((x, y) => x + y, 0), f = el('figure'); f.append(mover(w, h, zoom, (g, t) => { t %= all; let i = 0; while (t >= D[i]) t -= D[i++]; const [a, b, fps] = S[i], n = a + (b < a ? -1 : 1) * (Math.floor(t * fps) % (Math.abs(b - a) + 1)); for (const p of pics_) put(g, pic(p), n % 16 * w, (n >> 4) * h, w, h); }), el('figcaption', '', name)); return f; };
const looks = (id, name, title = '頭像表情', set = id) => { const e = el('div', 'act'), q = el('div', 'faces'); e.append(el('h4', '', title)); for (const [k, n] of Object.entries(FACE[id])) { const g = el('figure'); g.append(Object.assign(new Image(), { src: `${IMG}face/${set}_${k}.webp`, alt: name + n, loading: 'lazy' }), el('figcaption', '', n)); q.append(g); } e.append(q); return e; };
function people() {
  for (const [id, name, job, text, pose] of MEN) {
    const c = el('article', 'man'); c.id = id; const h = el('div', 'who'); if (FACE[id]) h.append(Object.assign(new Image(), { src: `${IMG}face/${id === 'claire' ? 'claire2' : id}_calm.webp`, alt: name, className: 'big' }));
    const t = el('div'); t.append(el('h3', '', `${name}<small>${job}</small>`), el('p', '', text)); h.append(t); c.append(h);
    if (id === 'cult') { const d = el('div', 'act stand'), r = el('div', 'stage'), f = el('figure'); d.append(el('h4', '', `站著<small>${pose}</small>`)); f.append(mover(CW, CH, 2, (g, t) => put(g, pic('cult'), CX + (t % 3.4 > 1.7 ? 96 : 0), CY, CW, CH)), el('figcaption', '', '正面')); r.append(f); d.append(r); c.append(d); $('#men').append(c); continue; }
    if (COURT[id]) { const d = el('div', 'act stand'), r = el('div', 'stage'); d.append(el('h4', '', '姿勢<small>其他段的站姿在下面「居民」</small>')); for (const [k, n] of COURT[id]) { const f = el('figure'); f.append(mover(96, CH, 2, (g, t) => put(g, pic('court'), (k + (t % 3.2 > 1.7 ? 1 : 0)) * 144 + 24, CY, 96, CH)), el('figcaption', '', n)); r.append(f); } d.append(r); c.append(d); if (FACE[id]) c.append(looks(id, name)); $('#men').append(c); continue; }
    c.append(rowOf(id, 'stand', '站著', 2, pose)); const two = el('div', 'two'); if (id === 'lady') two.append(rowOf(id, 'walk', '走', 1.5, '走得很慢，裙襬和長髮跟著擺')); else two.append(rowOf(id, 'run', '跑', 1.5, '平常移動就是跑'), rowOf(id, 'walk', '走', 1.5, '按住 Shift，劇情裡也會用')); c.append(two);
    if (FIGHTER.includes(id)) {
      const b = el('div', 'act'); b.append(el('h4', '', '戰鬥<small>一律面向左邊，敵人在左</small>')); const r = el('div', 'fights'); for (const [n, f] of MOVES(id)) { const g = el('figure'); g.append(fight(id, f), el('figcaption', '', n)); r.append(g); } b.append(r); c.append(b);
    }
    if (POSE[id]) { const d = el('div', 'act'), r = el('div', 'fights'); d.append(el('h4', '', '劇情姿勢<small>不能走動，只在劇情裡出現</small>')); for (const [k, n] of POSE[id]) { if (k[0] === 'court') { const f = el('figure'); f.append(mover(96, CH, 2, (g, t) => put(g, pic('court'), (k[1] + (t % 3.2 > 1.7 ? 1 : 0)) * 144 + 24, CY, 96, CH)), el('figcaption', '', n)); r.append(f); continue; } if (k[0] === 'pose') { r.append(lie(k[1], n)); continue; } const f = el('figure'); if (k[0]) { const w = k[2] || 96, c = typeof k[1] === 'function' ? k[1] : t => k[1] + (t % 3.4 > 1.7 ? 1 : 0), top = k[2] ? 0 : CY; f.append(mover(w, CH + CY - top, 2, (g, t) => put(g, pic(k[0]), c(t) * w, top, w, CH + CY - top)), el('figcaption', '', n)); r.append(f); continue; } const y = k === 1 || k === 6 ? 0 : 46; f.append(mover(136, 112 - y, 2, g => put(g, pic('down'), k * 136, y, 136, 112 - y)), el('figcaption', '', n)); r.append(f); } d.append(r); c.append(d); }
    if (FILM[id]) { const d = el('div', 'act'), r = el('div', 'fights'); d.append(el('h4', '', '劇情動畫')); for (const x of FILM[id]) r.append(film(x)); d.append(r); c.append(d); }
    if (id === 'claire') c.append(looks(id, name, '頭像表情<small>逃出皇宮以後：旅行的衣服，跟小人同一套</small>', 'claire2'), looks(id, name, '頭像表情<small>第九段：皇宮裡的禮服，跟坐在書房的樣子同一套</small>'));
    else if (FACE[id]) c.append(looks(id, name));
    $('#men').append(c);
  }
}

// ── 敵人：同一張圖、同一個顏色的放在同一張卡，每個動作各播各的。怪物的動作表跟遊戲共用（data.js 的 ACTS）
const run_ = (...a) => { const D = a.map(([r, fps, p, q, s]) => s || (Math.abs(q - p) + 1) / fps), all = D.reduce((x, y) => x + y, 0); return t => { t %= all; let i = 0; while (t >= D[i]) t -= D[i++]; const [r, fps, p, q] = a[i], n = Math.abs(q - p) + 1; return [r, p + Math.sign(q - p) * (a[i][5] ? Math.floor(t * fps) % n : Math.min(n - 1, Math.floor(t * fps)))]; }; };      // [第幾排, 一秒幾格, 從, 到, 放幾秒（沒寫＝剛好播完）, 循環]
const of = (k, s) => [...ACTS[k].slice(0, 4), s, ACTS[k][5]];
const BEAST = [['待命', run_(of('idle', 8 / 7))], ['走動', run_(of('walk', 8 / 11))], ['準備出手', run_(of('idle', .6), of('wind', 1.2))], ['出手', run_(of('idle', .5), of('wind', .6), of('strike', .34), of('back'))], ['被打中', run_(of('idle', .7), of('hurt'))], ['倒下', run_(of('idle', .6), of('fall', 1.7))]];
const MAN = k => [['待命', cyc(F.idle, BREATH, 1 / 12.6)], ['衝過來', cyc(F.run, DASH, .035)], ['準備出手', seq([F.idle, .6], [F.a + CUT.up, 1])], [k.hits ? '出手（兩刀）' : '出手', seq([F.idle, .5], [F.a + CUT.up, .5], ...cut(F.a), ...(k.hits ? cut(F.b) : []))], ['被打中', seq([F.idle, .8], [F.hurt, .34])], ['倒下', seq([F.idle, .7], [F.hurt, .2], [F.down, 1.6])]];
const TIMES = { guard9: '第一次', guard10: '站起來以後再打一次', kris: '修道院後園（打不贏）', kris11: '皇宮的王座廳', sun11: '孫（首都）', fei11: '菲莉（首都）', zhen11: '阿真（首都）', mil11: '市民團員（首都，棕髮）', mil12: '市民團員（首都，金髮）', mare: '派蒂亞、克蕾亞各打一隻', mare2: '多倫的（大一點、偏紅）', kris50: '塔的最深處', kris50b: '菲奧林一個人打', des: '市民團（多倫去問清楚）', des55: '藍眼要塞（多倫、阿路思）', des56: '藍眼要塞（派蒂亞、克蕾亞、菲奧林）', teri: '神殿的石壁前', teri2: '皇宮走廊（多倫一個人）', pelia: '吉普賽人的樹林', pelia54: '菲奧林的木屋', pelia57: '藍眼要塞（多倫一個人）', pelia58: '藍眼要塞，大骨頭旁邊', isol: '西光聖塔', isol61: '埃思德倫的神殿', gob: '巢穴和森林', gob2: '闖進首都的', imp2: '神殿深處', wyv: '往埃思德倫的路、神殿', flamw: '起火的羅德索移', kris65: '塔頂（多倫一個人）', teri67: '受了重傷（阿路思一個人）', kalx: '另一個次元的王座', kalz: '克萊曼礦山', kalzf: '克萊曼礦山，燒起來以後', kalb: '幻象裡（多倫一個人）' };
function foes() {
  const all = {}; for (const [id, k] of Object.entries(FOES)) (all[k.man ? 'm' + k.man : (k.pic || 'clam') + (/^mare/.test(id) ? 'mare' : k.tint || '')] ||= []).push([id, k]);
  for (const set of Object.values(all)) {
    const [id, k] = set[0], c = el('article', 'foe'), st = el('div', 'acts'), im = pic(k.man ? k.man + '_b' : (k.pic || 'clam')), tint = '#' + (k.tint ?? 0xffffff).toString(16).padStart(6, '0');
    for (const [n, f] of k.man ? MAN(k) : BEAST) {
      const g = el('figure'); g.append(k.man ? mover(184, 128, 1.25, (g, t) => { const q = f(t); put(g, im, q % 11 * 192 + 4, (q / 11 | 0) * 176 + 48, 184, 128); }) : mover(BW, BH, 1.25, (g, t) => {
        const [r, q] = f(t); g.globalCompositeOperation = 'source-over'; put(g, im, q * BW, r * BH, BW, BH); if (!k.tint) return; g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, BW, BH); g.globalCompositeOperation = 'destination-in'; put(g, im, q * BW, r * BH, BW, BH); g.globalCompositeOperation = 'source-over';
      }), el('figcaption', '', n)); st.append(g);
    }
    const names = [...new Set(set.map(([, k]) => k.name))], row = (i, k) => [TIMES[i] || k.name, k.hp, k.atk.join('～'), (1 / k.spd).toFixed(1) + ' 秒', k.exp, k.money, k.loot ? Math.round(k.loot * 100) + '%' : '不會'];
    c.append(el('h3', '', names.join('、') + (k.man ? '' : `<small>身高是主角的 ${Math.round((k.tall || k.size) / 1.66 * 100)}%</small>`)), st, el('div', '', table([set.length > 1 ? '哪一種' : '', 'HP', '攻擊', '集滿一次', '經驗值', '賽格', '掉恢復劑'], set.map(([i, k]) => row(i, k))))); c.dataset.id = id; $('#foes').append(c);
  }
}

// ── 戰鬥數值
const table = (head, rows) => `<div class="tw"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const LEARN = { phoenix: '克蕾亞（通過火之神的試煉）', leaf: '阿路思（樹精靈分給他）', volt: '多倫（閃電精靈分給他）', cure: '派蒂亞（修道院）、貝加路思（賽比斯學）', raise: '派蒂亞（吉普賽營地學）', flames: '克蕾亞（跟魔法師學）', isle: '克蕾亞（吉普賽營地學）', hell: '克蕾亞（賽比斯、西卡拉學）', aid: '克蕾亞、派蒂亞（跟魔法師學）', slide: '貝加路思（吉普賽營地學）、菲奧林', rain: '菲奧林', soil: '菲奧林', bog: '菲奧林', rot: '菲奧林', hide: '菲奧林', storm: '克蕾亞（首都的胖魔法師教）', water: '派蒂亞（34 級）', haste: '派蒂亞（35 級）', cure2: '派蒂亞（36 級）', aid2: '派蒂亞（38 級）', qi: '阿路思（35 級）', charge: '多倫（36 級）', wall: '克蕾亞（37 級）' };
function numbers() {
  const P0 = newParty(), L = [...P0.list, ...P0.bench], who = k => L.filter(d => d.skills.includes(k)).map(d => d.name).join('、');
  $('#party').innerHTML = table(['人物', '等級', 'HP', 'AP', '一刀的威力', '一次砍幾刀', '集氣條滿一次'], L.map(d => [d.name, d.lv, d.hpMax, d.apMax, d.atk, d.hits, (1 / d.spd).toFixed(1) + ' 秒']));
  $('#skills').innerHTML = table(['特技', '誰會', 'AP', 'XP', '效果'], Object.entries(SKILLS).map(([k, s]) => [s.name + (k === 'focus' ? '<em>暫定</em>' : ''), who(k) || LEARN[k] || '', s.ap, s.xp, s.tip]));
  $('#items').innerHTML = table(['道具', '效果'], Object.values(ITEMS).map(i => [i.name, i.tip]));
  $('#equip').innerHTML = table(['裝備', '部位', '誰能用', '效果', '價錢', '說明'], Object.values(EQUIP).map(e => [e.name, SLOT[e.slot], e.who ? e.who.split(' ').map(id => L.find(d => d.id === id).name).join('、') : '每個人都行', [['攻擊', e.atk], ['防禦', e.def], ['敏捷', e.dex]].filter(x => x[1]).map(([n, v]) => n + (v > 0 ? ' +' : ' ') + v).join('、'), e.cost ? e.cost + ' 賽格' : '買不到', e.tip]));
  $('#levels').innerHTML = table(['等級', ...[4, 5, 6, 7, 8].map(n => `${n} → ${n + 1}`)], [['要多少經驗值', ...[4, 5, 6, 7, 8].map(need)]]);
  $('#rules').innerHTML = [`每人一條集氣條，滿了就能下指令；選指令的時候其他人和敵人的條還在跑，只是慢成 ${Math.round(SLOW * 100)}%。`, `${CHAIN} 秒內接著打中同一隻，HIT 就往上加，換人接著打也算；每多一下傷害多 ${Math.round(STEP * 100)}%，最多兩倍。`, '敵人腳下的方格變成紅色驚嘆號，表示牠快出手了。', '最外層按 X 是「先等等」，等另一個人也集滿了再一起上。', '防禦：傷害剩四成，到下次輪到自己為止。', '逃跑：第一次七成，失敗後下一次一定成功；劇情戰不能逃。', '打輸了 HP 補滿、東西還原，再試一次。', '升一級：HP 上限 +10、AP 上限 +5，一刀的威力多倫 +2、派蒂亞 +3。'].map(t => `<li>${t}</li>`).join('');
}

// ── 台詞：把劇本裡的台詞照順序列出來
function lines() {
  const WHO = { dS: ['多倫', 'doulun'], pS: ['派蒂亞', 'patia'], jS: ['吉絲'], iS: ['宜安'], bd: ['多倫', 'doulun'], bp: ['派蒂亞', 'patia'], aS: ['阿路思', 'alus'], kaS: ['騎士'], kbS: ['騎士'], kcS: ['騎士隊長'], lS: ['阿路思', 'alus'], wS: ['白髮女子', 'lady'], cS: ['克蕾亞', 'claire'], rS: ['里歐'], oS: ['奧登巴克', 'oden'], hdS: ['多倫', 'doulun'], hpS: ['派蒂亞', 'patia'], c1S: ['法莉亞教徒'], c2S: ['法莉亞教徒'], c3S: ['法莉亞教徒'] }, box = $('#lines');
  for (const [title, src] of [['第一段　寶箱相遇', scene1], ['第二段　空地會合', scene2], ['第三段　吊橋、自爆、倖存', scene3], ['第四段　橋斷了', scene4], ['第五段　石碑', scene5], ['第六段　白髮女子', scene6], ['第七段　牆破了', scene7], ['第八段　洞穴外面', scene8], ['第九段　皇宮', scene9]]) {
    const sec = el('details', 'scene'); sec.open = false; sec.dataset.title = title;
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
const FACEID = { 哈西德: 'hasi', 虎克瑪: 'hukma', 愛利思娜: 'eli', 奇萊: 'kirai', 貝加路思: 'begg', 捷萊特: 'jel', 巴克: 'buck', 賽琳: 'serin', 雲提娜: 'ven', 修米絲: 'hyumi', 卡莉蓮恩: 'kal', 佩莉亞: 'lady', 女人: 'lady', 多倫: 'doulun', 派蒂亞: 'patia', 阿路思: 'alus', 白髮女子: 'lady', 克蕾亞: 'claire2', 奧登巴克: 'oden', 迪斯伯特: 'des', 克里斯: 'kris', 克蕾米歐: 'abbot', 西斯: 'sis', 西娜: 'sina', 宜波特: 'ibote', 菲奧林: 'fion', '　': 'fion', 喬安: 'joan', 堤利安: 'teri', 閃電精靈: 'spark' };
function more() {
  const box = $('#lines'), part2 = (title, src, open) => {
    const sec = el('details', 'scene'); sec.open = open; sec.dataset.title = title; sec.append(el('summary', '', title)); let part = null;
    for (const o of readLines(src)) {
      if (o.head) { sec.append(el('h3', '', o.head)); part = null; continue; } if (!part) { part = el('div', 'talk'); sec.append(part); } if (o.tip || o.ask) { part.append(el('p', 'do', o.tip ? '玩家操作：' + o.tip : '選項：' + o.ask.join('／'))); continue; }
      const id = FACEID[o.who], face = FACE[id === 'claire2' ? 'claire' : id]?.[o.face] ? o.face : 'calm', r = el('div', 'line' + (o.think ? ' think' : o.soft ? ' soft' : '')); r.append(id ? Object.assign(new Image(), { src: `${IMG}face/${id}_${face}.webp`, alt: '', loading: 'lazy' }) : el('span', 'noface')); r.append(el('p', '', `<b>${o.who}${o.think ? '（心裡想）' : o.soft ? '（小聲）' : ''}</b>${o.text.replace(/\n/g, '<br>')}`)); part.append(r);
    }
    box.append(sec);
  };
  [['第十段　西倫森林', scene10], ['第十一段　市民團的據點', scene11], ['第十二段　陷害', scene12], ['第十三段　派蒂亞脫逃', scene13], ['第十四段　跳崖', scene14], ['第十五段　惡夢、阿德修道院', scene15], ['第十六段　馬達里', scene16], ['第十七段　回市民團', scene17], ['第十八段　黑騎士', scene18], ['第十九段　通行證', scene19], ['第二十段　首都的晚上', scene20], ['第二十一段　皇宮政變', scene21], ['第二十二段　密道與庭園', scene22], ['第二十三段　倉庫、地下水道', scene23], ['第二十四段　水道出口、修道院', scene24], ['第二十五段　公主的決定', scene25], ['第二十六段　白天的首都', scene26], ['第二十七段　道別', scene27], ['第二十八段　賽比斯', scene28], ['第二十九段　第五個人', scene29], ['第三十段　空的水晶', scene30], ['第三十一段　樹林裡的魔女', scene31], ['第三十二段　泉水和隱藏的預言', scene32], ['第三十三段　石壁上的字', scene33], ['第三十四段　破牆', scene34], ['第三十五段　第九代國王', scene35], ['第三十六段　三個國王', scene36], ['第三十七段　帶頭的巴宜', scene37], ['第三十八段　遲到的騎士', scene38], ['第三十九段　一半的預言', scene39], ['第四十段　門後面的人', scene40], ['第四十一段　茅草屋的賢人', scene41], ['第四十二段　太平的村子', scene42], ['第四十三段　十年的秘密', scene43], ['第四十四段　一匹白馬', scene44], ['第四十五段　聖地', scene45], ['第四十六段　移索德', scene46], ['第四十七段　很長的夢', scene47], ['第四十八段　岔路', scene48], ['第四十九段　看不見的牆', scene49], ['第五十段　妳的神的名字', scene50], ['第五十一段　奧登巴克', scene51], ['第五十二段　菲奧林', scene52], ['第五十三段　開門的卷軸', scene53], ['第五十四段　守水晶的人', scene54], ['第五十五段　藍眼要塞的門', scene55], ['第五十六段　燒起來的大廳', scene56], ['第五十七段　不會是他們的同伴', scene57], ['第五十八段　你的眼睛', scene58], ['第五十九段　慈悲的天使', scene59], ['第六十段　奇萊之劍', scene60], ['第六十一段　埃思德倫的神殿', scene61], ['第六十二段　奇萊', scene62], ['第六十三段　哥哥', scene63], ['第六十四段　最後的預言', scene64], ['第六十五段　修曼特家', scene65], ['第六十六段　塔頂', scene66], ['第六十七段　遺言', scene67], ['第六十八段　四根柱子', scene68], ['第六十九段　讓騎士去', scene69], ['第七十段　老騎士', scene70], ['第七十一段　時間妖精', scene71], ['第七十二段　唱歌', scene72], ['第七十三段　特利密亞山', scene73], ['第七十四段　次元的縫', scene74], ['第七十五段　另一個次元', scene75], ['第七十六段　卡莉蓮恩的宮', scene76], ['第七十七段　等你們很久了', scene77], ['第七十八段　約定', scene78], ['第七十九段　翅膀', scene79], ['第八十段　四個十字', scene80], ['第八十一段　十字湖', scene81], ['第八十二段　由害怕決定愛的命運', scene82], ['第八十三段　土之柱', scene83], ['第八十四段　木之柱', scene84], ['第八十五段　加里德', scene85], ['第八十六段　沒有時間了', scene86], ['第八十七段　光的十字', scene87], ['第八十八段　不要看我的臉', scene88], ['第八十九段　兩把劍', scene89], ['第九十段　守約', scene90], ['第九十一段　人類之王', scene91], ['第九十二段　羽毛', scene92], ['第九十三段　之後', scene93], ['第九十四段　三個人當中', scene94], ['第九十五段　去見朋友', scene95], ['第九十六段　不開始，就不會結束', scene96], ['可選　水之原石（第六十三段以後，吳利特泉）', stone]].forEach(([t, s]) => part2(t, s, s === scene80));
  [['居民　阿德修道院', abbey], ['居民　馬達里', town], ['居民　首都西郊', road], ['居民　首都耶林（晚上）', city], ['居民　皇宮', palace], ['居民　地下村、修道院後面', outer], ['居民　首都耶林（白天）', capfolk], ['居民　賽比斯', sebfolk], ['居民　吉普賽人的營地', gypsy], ['居民　東邊的荒野、魔法師的會議場', moorfolk], ['居民　首都被攻擊的那天和之後、火之神', siegefolk], ['居民　馬克斯家、賢人、雷物克樹林', maxfolk], ['居民　首都南門、牧場、西卡拉', sikafolk], ['機關　西光聖塔', spirefolk], ['機關　藍眼要塞', fortfolk], ['機關　羅德索移、埃思德倫', esderfolk], ['居民　第六十八段以後的首都和皇宮、特利密亞山、另一個次元', riftfolk], ['居民　加里德、公墓、礦山', minefolk]].forEach(([t, s]) => part2(t, s.replace(/\/\/ ── .*/g, ''), false));
}
// ── 居民：一人一張，第 0 格站著、1～12 走；列＝正面、朝左、背面（手上拿東西的人多一列朝右）。順序跟 data.js 的 CROWD 一樣
const TOWN = ['聖職者', '修女　尼爾', '阿德的修士　西斯、西特', '院長　克蕾米歐', '修女　拉亞', '修絲　馬達里的教會', '魔法師　奧登巴克的手下', '宜凡　研究元素的老人', '武器店主人、羅安', '魔法師　旅館的客人', '婦人', '愛瑞斯、拉蒂兒', '利達　賣花的', '愛利西阿　首都來的貴族小姐', '羅詹尼　首都的旅館', '年輕女子', '村民', '老人', '店主', '阿菲德　畫家', '馬里斯', '管理官', '守衛', '捷恩', '小孩', '西娜', '奧本夏瑪　騎士團', '奧登巴克　主教', '村民、地下人', '流浪的少年、地下人', '流浪的老人', '巴克　阿德修道院', '修米絲　克蕾亞的弟弟', '小丑', '莉娜　說故事的人', '潔西卡　首都', '加里歐斯　愛利歐思教會', '賽琳　賽比斯的妖精學者', '貝加路思', '丁　賽比斯', '西斯塔娜　賽比斯', '流浪的人', '流浪的婦人', '夏曼　教魔法的吉普賽人', '法蘭斯　賽比斯', '志米', '尼娜、馬麗', '奧本夏瑪　騎士團長（沒戴頭盔）', '安利克　圖書館二樓', '移索德　雲海上的山崖', '哈西德　雲海上的山崖', '里歐　解讀預言的老者', '馬克斯　以前的書記官', '愛密莉亞　馬克斯家', '哈利卡思　賢人', '喬安　西卡拉', '喬森　西卡拉', '艾諾　西卡拉', '拉德　守塔的人', '村長　西卡拉', '托馬斯　西卡拉', '雷尹　西卡拉', '德萊伊恩　樹精靈', '堤利安　克蕾亞的哥哥', '奇萊', '奧利波　守塔的人', '閃電精靈', '克蕾亞　小時候', '菲奧林', '法莉亞信徒', '虎克瑪　守護天使', '愛利思娜', '愛利思娜　小時候', '很久以前的國王', '妖精戰士　第一次封印的時候', '弓箭手', '克蕾亞　國王的樣子', '派蒂亞　禮服', '宜蕾恩', '捷宜克　礦工', '老礦工', '寡婦', '愛利思娜　老了以後'];
// 動物：[圖, 說明, 一格寬, 高, 放大, 第幾格]。豬、牛、小鹿三格是抬頭、低頭一半、吃草
const eat = t => { const k = Math.floor(t / .3) % 24; return k < 12 ? 0 : k === 12 || k === 23 || k % 6 === 2 ? 1 : 2; }, ZOO = [['horse', '馬', 109, 99, 2, () => 0], ['horser', '喬安騎馬去首都', 147, 116, 2, t => Math.floor(t * 31.5) % 12], ['opig', '豬　牧場', 66, 42, 2, eat], ['ocow', '牛　牧場', 102, 67, 2, eat], ['odeer', '瑞咪　比利的小鹿', 44, 46, 2, eat], ['ratty', '老鼠', 48, 28, 2, t => Math.floor(t * 8) % 2]];
function zoo() { const r = el('div', 'fights'); for (const [n, name, w, h, z, f] of ZOO) { const g_ = el('figure'); g_.append(mover(w, h, z, (g, t) => put(g, pic(n), f(t) * w, 0, w, h)), el('figcaption', '', name)); r.append(g_); } return r; }
function folk() { const box = $('#folk'), d = el('div', 'folk'), p = el('div', 'fights'); for (const [k, n] of [[1, '聖職者倒在地下室'], [2, '西斯倒下'], [3, '院長倒下'], [6, '院長撐著地面'], [13, '修米絲'], [18, '修米絲倒在王座前'], [19, '奧本夏瑪倒在城牆上']]) p.append(lie(k, n)); TOWN.forEach((n, i) => { const f = el('figure'), r = el('div', 'trio'); for (const c of [0, 1, 2]) r.append(mover(CW, CH, 1, (g, t) => { const s = (t + i * .37) % 4.1; put(g, pic(CROWD[i], 'folk'), (s < 1.62 ? 0 : 1 + Math.floor((s - 1.62) / .62 * 12) % 12) * 96 + CX, c * 152 + CY, CW, CH); })); f.append(r, el('figcaption', '', n)); d.append(f); }); box.append(d, el('h3', '', '倒下和跪著的姿勢'), p, Object.assign(el("h3", "", "動物"), { style: "margin:28px 0 12px" }), zoo()); }

// ── 音效
const SOUND = { 寶箱: { rattle: '寶箱晃動', lid: '箱蓋打開', item: '得到東西' }, 移動: { leap: '跳起來', land: '落地', dash: '衝過去', flee: '逃跑' }, '第三段': { gust: '谷裡的風', creak: '橋吱吱響', snap: '木板斷掉', aura: '教徒發光', stop: '時間停住', back: '時間回來', boom: '自爆', wisp: '光點出現', away: '光點飛走', fall: '撐起身體' }, '第四段': { quake: '洞穴大搖', tremor: '洞穴小搖' }, '第五段': { throb: '頭痛' }, '第七段': { unsheathe: '拔劍', smash: '牆破了' }, '第一章': { splash: '掉進河裡', coin: '付錢' }, 戰鬥: { start: '開打', slash: '多倫的刀', knife: '派蒂亞的短刀', hit: '打中', crack: '打在殼上', break: '敵人被打倒', guard: '防禦', warn: '敵人快出手', charge: '蓄力', steal: '偷東西', heal: '恢復' }, 選單: { ready: '集氣滿了', move: '移動', ok: '決定', no: '不行' } };
function sounds() { for (const [g, o] of Object.entries(SOUND)) { const d = el('div', 'snd'); d.append(el('h4', '', g)); for (const [k, n] of Object.entries(o)) { const b = el('button', '', n); b.type = 'button'; b.onclick = () => { openAudio(); setTimeout(() => sfx(k), 40); }; d.append(b); } $('#sounds').append(d); } }

for (const n of ['clam', 'down', 'pose', 'ache', 'alus_slash', 'slip', 'shield', 'hand_a', 'hand_b', 'point', ...MEN.flatMap(([id]) => FIGHTER.includes(id) ? [id, id + '_b'] : COURT[id] ? [] : [id]), 'court', 'mcap', 'mbird', 'mworm', 'mbeet', ...new Set(Object.values(FOES).flatMap(k => k.pic ? [k.pic] : []))]) pic(n); CROWD.forEach(n => pic(n, 'folk')); ZOO.forEach(([n]) => pic(n));                          // 先載入，圖到齊才能一次畫完
people(); folk(); foes(); numbers(); lines(); more(); drawAtlas(); sounds();
for (const m of movers) seen.observe(m.c);
for (const b of document.querySelectorAll('#speed button')) b.onclick = () => { speed = +b.dataset.v; document.querySelectorAll('#speed button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
document.addEventListener('play', e => document.querySelectorAll('audio').forEach(a => a !== e.target && a.pause()), true);
requestAnimationFrame(ms => { last = ms; loop(ms); });

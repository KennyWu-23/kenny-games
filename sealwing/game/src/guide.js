// 設定集（docs/game_guide.html）的程式：左邊目錄、一次一頁。圖直接用 game/assets，數值讀 data.js，台詞讀劇本（guidescript.js），文字和截圖清單在 guidedata.js
import { CROWD, EQUIP, SLOT, F, DASH, BREATH, CUT, STEPS, REST, GAIT, RUN, STROLL, SLOW, CHAIN, STEP, SKILLS, LEARN, ITEMS, FOES, ACTS, BW, BH, need, grow, stat, quick, newParty } from './data.js';
import { openAudio, sfx } from './audio.js';
import { STORY } from './atlas.js';
import { drawAtlas, zh } from './atlasview.js';
import { script, PLACES } from './guidescript.js';
import { MEN, TOWN, TIMES, HOW, SOUND, SHOTS, TRACKS, ARCS, KEYS, NOTES } from './guidedata.js';

const IMG = '../game/assets/', $ = s => document.querySelector(s), el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const img = (src, alt = '', cls = '') => Object.assign(new Image(), { src, alt, className: cls }), face = (id, k = 'calm', alt = '') => img(`${IMG}face/${id}_${k}.webp`, alt);
const HD = new Set('doulun patia jis ian alus claire begg fion lady knight jel mil mil2 mil3 des kris bk'.split(' ')), D = 2;      // 圖都是遊戲裡用的兩倍細圖：主角和走跑的人在 hd/、居民在 folk/、怪物和特殊姿勢在 foe/
const pics = {}, pic = (n, dir = HD.has(n.replace(/_b$/, '')) ? 'hd' : 'foe') => pics[dir + n] ||= Object.assign(new Image(), { src: `${IMG}${dir}/${n}.webp` });

// ── 會動的小圖：draw(時間) 自己決定畫哪一格。換頁以後不在畫面上的就丟掉
let movers = [], speed = 1, clock = 0, last = 0;
const seen = new IntersectionObserver(es => es.forEach(e => { e.target.seen = e.isIntersecting; }), { rootMargin: '300px' });
function mover(w, h, zoom, draw) {
  const c = el('canvas', 'px'), g = c.getContext('2d'); c.width = w * D; c.height = h * D; g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingQuality = 'high'; c.style.width = w * zoom + 'px'; c.style.aspectRatio = `${w}/${h}`; movers.push({ c, g, draw }); seen.observe(c); return c;
}
function loop(ms) {
  clock += Math.min(.05, (ms - last) / 1000) * speed; last = ms;
  for (const m of movers) if (m.c.seen) { m.g.clearRect(0, 0, m.c.width, m.c.height); m.draw(m.g, clock); }
  requestAnimationFrame(loop);
}
const tidy = () => { movers = movers.filter(m => m.c.isConnected || (seen.unobserve(m.c), false)); };
const put = (g, im, sx, sy, w, h, dx = 0, dy = 0) => { if (im.complete && im.naturalWidth) g.drawImage(im, sx * D, sy * D, w * D, h * D, dx, dy, w, h); };
const fig = (c, name) => { const f = el('figure'); f.append(c, el('figcaption', '', name)); return f; };

// ── 地圖上的人：96×152 一格，列＝正面、朝左、背面、朝右；欄見 data.js 的 STEPS
const DIRS = ['正面', '朝左', '背面', '朝右'], CX = 8, CY = 18, CW = 80, CH = 134, RUN_S = GAIT.run.step / RUN, WALK_S = GAIT.walk.step / STROLL;       // 裁掉四周的空白；跑一輪、走一輪幾秒（跟遊戲一樣）
const COL = { stand: t => t % 2.6 > 1.5 ? REST : 0, walk: t => GAIT.walk.at + Math.floor(t / WALK_S * STEPS) % STEPS, run: t => GAIT.run.at + Math.floor(t / RUN_S * STEPS) % STEPS };
const LADY = { stand: t => t % 2.6 > 1.5 ? 25 : 0, walk: t => 1 + Math.floor(t / (.66 / .8) * STEPS) % STEPS };                                       // 白髮女子只會走，步子小、走得慢
const body = (id, act, row, zoom) => mover(CW, CH, zoom, (g, t) => put(g, pic(id), (id === 'lady' ? LADY : COL)[act](t) * 96 + CX, row * 152 + CY, CW, CH));
const blink = (n, c, w, x = 0, per = 3.4) => mover(96, CH, 2, (g, t) => put(g, pic(n), (c + (t % per > per / 2 ? 1 : 0)) * w + x, CY, 96, CH));      // 兩格輪流：站著呼吸

// ── 戰鬥小人：192×176 一格、一排 11 格
const seq = (...a) => { const all = a.reduce((s, x) => s + x[1], 0); return t => { t %= all; for (const [f, d] of a) if ((t -= d) < 0) return f; return a[0][0]; }; };
const fight = (id, f) => mover(184, 158, 2, (g, t) => { const k = f(t); put(g, pic(id + '_b'), k % 11 * 192 + 4, (k / 11 | 0) * 176 + 18, 184, 158); });
const cyc = (a, n, d) => t => a + Math.floor(t / d) % n, still = f => () => f;
const cut = (a, k = 1) => [[a, .06], [a + 1, .08], [a + 2, .04], [a + 3, .07], [a + 4, .05], [a + 5, .12], [a + 6, .06]].map(([f, d]) => [f, d * k]);
const TEAM = ['doulun', 'patia', 'alus', 'claire', 'begg', 'fion'];
const MOVES = id => [['待命', cyc(F.idle, BREATH, 1 / 12.6)], ['衝過去', cyc(F.run, DASH, .035)], [id === 'doulun' ? '攻擊（兩刀）' : '攻擊', id === 'doulun' ? seq([F.idle, .5], ...cut(F.a), ...cut(F.b)) : seq([F.idle, .5], ...cut(F.a))], ...(id === 'claire' ? [['往下刺（矮的敵人）', seq([F.idle, .5], ...cut(44))]] : []), ['防禦', still(F.guard)], ['被打中', seq([F.idle, .8], [F.hurt, .3])],
  [{ doulun: '四連擊', patia: '神偷術', alus: '三連擊' }[id] || '用魔法', TEAM.indexOf(id) > 2 ? seq([F.idle, .6], [F.cast, .9]) : id === 'alus' ? seq([F.idle, .5], [F.a, .05], [F.a + CUT.up, .5], ...[F.a, F.b, F.a].flatMap(a => cut(a, .65))) : id === 'doulun' ? seq([F.idle, .5], [F.a, .05], [F.a + CUT.up, .5], ...[F.a, F.b, F.a, F.b].flatMap(a => cut(a, .65))) : seq([F.idle, .5], [F.b, .06], [F.b + 1, .1], [F.b + 2, .04], [F.b + CUT.hit, .35])], [id === 'doulun' ? '聚氣術' : '用道具', seq([F.idle, .5], [F.cast, .6], [F.use, .5])], ['打贏', still(F.win)], ['倒下', still(F.down)]].filter((_, i, a) => TEAM.includes(id) || i < 5 || i === a.length - 1);      // 敵人不會用特技

// ── 人物的姿勢、表情、劇情動畫
const FACE = { doulun: { calm: '平常', stern: '警戒', annoyed: '不耐煩', shout: '大喊' }, patia: { calm: '平常', smile: '微笑', grin: '得意', shock: '嚇到', shout: '大喊', worry: '傻眼' }, alus: { calm: '平常', tense: '緊張', smile: '微笑', shout: '大喊', worry: '擔心' }, lady: { calm: '平靜' }, claire: { calm: '平常', worry: '憂心', smile: '微笑', stern: '嚴肅', shock: '嚇到' }, begg: { calm: '平常', smile: '笑開懷' }, fion: { calm: '平常' }, jel: { calm: '平常' }, serin: { calm: '平常', smile: '微笑' }, oden: { calm: '平常', sly: '話中有話' }, des: { calm: '平常', stern: '嚴厲' }, kris: { calm: '平常', sly: '冷笑' } };
const FIGHTER = ['doulun', 'patia', 'alus', 'claire', 'begg', 'fion', 'jel', 'knight', 'mil', 'mil2', 'mil3', 'des', 'bk', 'kris'];      // 有戰鬥動作的人
const COURT = { rio: [[4, '背對鏡頭'], [6, '轉頭']], oden: [[8, '背對鏡頭，拄著手杖'], [10, '轉頭看里歐']] };      // 里歐和奧登巴克沒有走路圖：court 的第幾格（一格 144×152，下一格是吸氣）
const lie = (k, n) => { const y = k > 3 && k < 14 ? 0 : 42; return fig(mover(136, 112 - y, 2, g => put(g, pic('pose'), k * 136, y, 136, 112 - y)), n); };      // pose 的第幾格
// 劇情姿勢：數字＝down 的第幾格（一格 136×112）；[圖名, 第幾格]；第二項給函式＝自己排哪一格放多久，第三項＝一格多寬
const POSE = { doulun: [[['ache', 0], '頭痛，一手扶著額頭'], [['pose', 0], '倒在地上'], [['pose', 5], '坐在地上，不想說話'], [['pose', 8], '雙手抱頭，頭痛發作']], patia: [[['pose', 4], '跪著，握住他的手'], [['pose', 9], '坐在樹枝上'], [['pose', 17], '抱著膝蓋坐在地上'], [['pose', 12], '蹲著看'], [['pose', 14], '倒在地上']], claire: [[['pose', 7], '躲開，嚇到往後縮'], [['pose', 11], '坐著睡著'], [['pose', 15], '倒在地上'], [['pose', 20], '跪在弟弟身邊'], [['court', 0], '第九段：坐在書房的桌子後面'], [['court', 2], '第九段：閉上眼睛']], begg: [[['pose', 16], '昏倒']], alus: [[0, '昏倒'], [1, '醒來坐起'], [['pose', 10], '坐著睡著'], [['alus_slash', t => { t %= 4.2; const [a, b, s, d] = [[0, 0, 0, .7], [1, 3, .7, .5], [4, 9, 1.2, .42], [10, 13, 1.62, .4], [14, 18, 2.02, .18], [19, 23, 2.2, .3], [23, 23, 2.5, 2]].findLast(q => t >= q[2]); return Math.min(b, a + Math.floor((t - s) / d * (b - a + 1))); }, 176], '背對鏡頭，一劍劈下']], knight: [[2, '倒下（仰著）'], [3, '倒下（披風蓋著）']], jis: [[4, '倒下']], ian: [[5, '倒下']] };
// 劇情動畫：[說明, [圖…], 一格寬, 高, 放大, [[從第幾格, 到第幾格, 一秒幾格, 放幾秒（循環的才寫）]…]]；快慢跟 scene3、6、7 一樣
const FILM = {
  patia: [['腳下的木板掉了，抓住橋邊，再被拉上來', ['slip'], 256, 208, 2, [[0, 9, 20], [10, 21, 14, 1.4], [22, 29, 17], [30, 41, 14, 1.4], [42, 57, 13], [58, 69, 7, 1.7], [70, 81, 10], [81, 81, 1]]]],
  doulun: [['爆炸的瞬間撲過去護住派蒂亞', ['shield'], 192, 144, 2, [[0, 11, 22], [12, 15, 14], [16, 27, 14, 1.8], [16, 27, 8, 1.5], [28, 37, 9], [38, 49, 6, 2]]]],
  lady: [['抓住阿路思的手', ['hand_b', 'hand_a'], 192, 152, 2, [[0, 7, 12], [8, 13, 10], [14, 25, 10], [26, 33, 13], [34, 41, 9], [42, 47, 9], [48, 59, 5, 2.4], [60, 69, 8], [70, 79, 10], [79, 79, 1]]], ['背對鏡頭，舉手指著牆', ['point'], 96, 152, 2, [[0, 9, 13], [10, 21, 5, 4.8], [9, 0, 15], [0, 0, 1.4]]]],
};
const film = ([name, pics_, w, h, zoom, S]) => { const T = S.map(([a, b, f, s]) => s || (Math.abs(b - a) + 1) / f), all = T.reduce((x, y) => x + y, 0); return fig(mover(w, h, zoom, (g, t) => { t %= all; let i = 0; while (t >= T[i]) t -= T[i++]; const [a, b, fps] = S[i], n = a + (b < a ? -1 : 1) * (Math.floor(t * fps) % (Math.abs(b - a) + 1)); for (const p of pics_) put(g, pic(p), n % 16 * w, (n >> 4) * h, w, h); }), name); };
function pose([k, n]) {
  if (k[0] === 'court') return fig(blink('court', k[1], 144, 24, 3.2), n); if (k[0] === 'pose') return lie(k[1], n); if (k[0] === 'ache') return fig(blink('ache', k[1], 96), n);
  if (k[0]) return fig(mover(k[2], 152, 2, (g, t) => put(g, pic(k[0]), k[1](t) * k[2], 0, k[2], 152)), n);
  const y = k === 1 ? 0 : 46; return fig(mover(136, 112 - y, 2, g => put(g, pic('down'), k * 136, y, 136, 112 - y)), n);
}
const four = (id, act, zoom = 2) => DIRS.map((n, i) => fig(body(id, act, i, zoom), n));
// 一個人的動作，一次看一種：[分頁名, 說明, 排法, 怎麼畫]
function acts(id) {
  const m = MEN.find(m => m[0] === id), A = [];
  if (id === 'cult') return [['站著', m[4], 'row', () => [fig(blink('cult', 0, 96), '正面')]]];
  if (COURT[id]) A.push(['姿勢', '其他段的站姿在「居民」那一頁', 'row', () => COURT[id].map(([k, n]) => fig(blink('court', k, 144, 24, 3.2), n))]);
  else { A.push(['站著', m[4], 'row', () => four(id, 'stand')]); if (id !== 'lady') A.push(['跑', '平常移動就是跑', 'row', () => four(id, 'run')]); A.push(['走', id === 'lady' ? '走得很慢，裙襬和長髮跟著擺' : '按住 Shift 慢走，劇情裡也會用', 'row', () => four(id, 'walk')]); }
  if (FIGHTER.includes(id)) A.push(['戰鬥', TEAM.includes(id) ? '戰鬥時面向左邊，敵人在左' : '', 'grid', () => MOVES(id).map(([n, f]) => fig(fight(id, f), n))]);
  if (POSE[id] || FILM[id]) A.push(['劇情', '只在劇情裡出現的姿勢和動作', 'grid', () => [...(FILM[id] || []).map(film), ...(POSE[id] || []).map(pose)]]);
  if (FACE[id]) { const set = (s, t = '') => Object.entries(FACE[id]).map(([k, n]) => fig(face(s, k, m[1] + n), n + t)); A.push(['表情', '對話框用的頭像', 'faces', () => id === 'claire' ? [...set('claire2'), ...set('claire', '（第九段的禮服）')] : set(id)]); }
  return A;
}
let actNow = '站著';
function stage(id) {
  const A = acts(id), box = el('section', 'acts'), tabs = el('div', 'tabs'), note = el('p', 'note'), st = el('div'); const show = a => { actNow = a[0]; st.className = 'stage ' + a[2]; st.replaceChildren(...a[3]()); note.textContent = a[1]; [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', A[i] === a)); };
  for (const a of A) { const b = el('button', '', a[0]); b.type = 'button'; b.onclick = () => { show(a); tidy(); }; tabs.append(b); } const h = el('div', 'bar'); h.append(tabs, note); box.append(h, st); show(A.find(a => a[0] === actNow) || A[0]); return box;
}

// ── 五位主角：照遊戲的狀態畫面（menu.js、index.html 的 #menu）
const HEROES = ['patia', 'doulun', 'alus', 'claire', 'begg', 'fion'], JOIN = { patia: 4, doulun: 4, alus: 13, claire: 14, begg: 20, fion: 31 }, TOP = 46, LAST = { begg: 31 }, AGE = { begg: ['', '變年輕以前'], fion: ['貝加路思變年輕', '貝加路思變年輕'] };      // JOIN：加入時幾級（scene21、22、29）；TOP：結局時幾級（main.js 的 LEVEL）；貝加路思在第五十段、31 級變回年輕的菲奧林，兩個樣子各一張卡
let late = false;
function hero(id) {
  const old = id === 'fion' ? 'begg' : id, d = structuredClone([...newParty().list, ...newParty().bench].find(d => d.id === old)), first = Object.fromEntries(d.skills.map(k => [k, '一開始就會'])), up = Object.fromEntries(Object.entries(LEARN[id] || {}).map(([lv, k]) => [k, lv + ' 級學會']));
  while (d.lv < (late ? LAST[id] || TOP : JOIN[id])) grow(d); d.pic = id; if (id === 'begg') d.eq.weapon = 'beggar'; if (id === 'fion') { d.name = '菲奧林'; d.eq.weapon = 'fionrod'; } if (late && id === 'doulun') { d.hpMax += 100; d.apMax += 10; d.eq.weapon = 'kirai'; }      // 羅德索移的劍讓他變強
  d.how = { ...first, ...HOW[id], ...up }; if (late || id === 'fion') d.skills = Object.keys(d.how); return d;
}
function heroes(main) {
  main.append(el('h2', '', '五位主角')); const bar = el('div', 'bar when'), scr = el('div', 'screen'), team = el('div', 'team'), bag = el('div', 'bag'), below = el('div'); let now = 'patia';
  team.setAttribute('role', 'group'); bar.append(el('p', 'note', '點一個人，右邊看介紹，下面看動作。貝加路思在第五十段變回年輕的菲奧林，兩個樣子各一張卡。'));
  const sw = el('div', 'tabs'), sws = [['剛加入隊伍', false], ['結局時', true]].map(([n, v]) => { const b = el('button', '', n); b.type = 'button'; b.onclick = () => { late = v; all(); }; sw.append(b); return [b, v]; }); bar.append(sw);
  const gauge = (n, a, b, c, t) => `<span>${n}</span><i><u class="${c}" style="width:${a / b * 100}%"></u></i><em>${t || `${a} / ${b}`}</em>`;
  function cards() {
    team.replaceChildren(...HEROES.map(id => {
      const d = hero(id), b = el('button', 'card'); b.type = 'button'; b.dataset.id = id; b.setAttribute('aria-pressed', id === now); if (id === now) b.classList.add('on'); b.onclick = () => { location.hash = `#heroes/${id}`; };
      b.append(face(d.pic === 'claire' ? 'claire2' : d.pic, 'calm', ''), el('div', 'st', `<h3>${d.name}<small>LEVEL ${d.lv}</small>${AGE[id]?.[+late] ? `<small class="age">${AGE[id][+late]}</small>` : ''}</h3><div class="bars">${gauge('HP', d.hpMax, d.hpMax, 'hp')}${gauge('AP', d.apMax, d.apMax, 'ap')}${gauge('XP', 0, 100, 'xp')}${gauge('EXP', 0, need(d.lv), 'ex', d.lv > 20 && '跟劇情升級')}</div><p>攻擊 ${stat(d, 'atk')}　防禦 ${stat(d, 'def')}　敏捷 ${stat(d, 'dex')}</p><p>特技　${d.skills.map(k => SKILLS[k].name).join('、')}</p>`)); return b;
    }));
  }
  function detail() {
    const d = hero(now), m = MEN.find(m => m[0] === d.pic), list = el('div', 'rows'); bag.replaceChildren(el('h4', '', `${m[1]}<b>${m[2]}</b>`), el('p', 'about', m[3]), el('h4', '', `特技<b>集氣一次 ${(1 / quick(d)).toFixed(1)} 秒</b>`), list);
    Object.keys(d.how).forEach((k, i) => { const s = SKILLS[k], b = el('button', i ? '' : 'on', `<span>${s.name}</span><em>AP ${s.ap}${s.xp ? `　XP ${s.xp}` : ''}</em>`), p = el('p', '', `${s.tip}${d.how[k] ? `<small>${d.how[k]}</small>` : ''}`); b.type = 'button'; b.onclick = b.onmouseenter = b.onfocus = () => list.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); list.append(b, p); });
    const gear = Object.values(EQUIP).filter(e => e.who === (now === 'fion' ? 'begg' : now) && (now !== 'begg' || e !== EQUIP.fionrod)); if (gear.length) { const g = el('p', 'gear'); g.textContent = gear.map(e => e.name).join('、'); bag.append(el('h4', '', `只有${m[1]}能用`), g); }
  }
  const all = () => { sws.forEach(([b, v]) => b.setAttribute('aria-pressed', v === late)); cards(); detail(); const d = hero(now); below.replaceChildren(el('h3', 'sub', `${d.name}的動作`), stage(d.pic)); tidy(); };
  scr.append(team, bag); main.append(bar, scr, below); return a => { if (HEROES.includes(a)) now = a; all(); };
}

// ── 左邊挑、右邊看：groups＝[[小標題, [[代號, 小圖, 名字, 小字]…]]…]
function split(main, base, groups, draw, head) {
  const box = el('div', 'split'), side = el('div', 'list'), body = el('div', 'body'), A = {}; if (head) side.append(head); const list = el('nav'); side.append(list);
  for (const [t, L] of groups) { if (t) list.append(el('h3', '', t)); for (const [id, pic_, name, sub] of L) { const a = el('a', pic_ ? 'pic' : ''); a.href = `#${base}/${id}`; if (pic_) { const s = el('span', 'th'); s.append(pic_); a.append(s); } a.append(el('span', 'nm', `${name}${sub ? `<small>${sub}</small>` : ''}`)); list.append(a); A[id] = a; } }
  box.append(side, body); main.append(box); const first = groups[0][1][0][0];
  return id => { id = A[id] ? id : first; for (const k in A) k === String(id) ? A[k].setAttribute('aria-current', 'true') : A[k].removeAttribute('aria-current'); const a = A[id], r = a.offsetTop; if (r < side.scrollTop + 60 || r + a.offsetHeight > side.scrollTop + side.clientHeight - 20) side.scrollTop = r - side.clientHeight / 2; body.replaceChildren(); draw(id, body); tidy(); scrollTo(0, 0); };
}

function cast(main) {
  const L = MEN.filter(m => !['doulun', 'patia', 'alus', 'claire', 'begg', 'fion'].includes(m[0])), small = id => FACE[id] ? face(id) : id === 'cult' ? mover(96, 64, .7, g => put(g, pic('cult'), 0, 24, 96, 64)) : COURT[id] ? mover(96, 64, .7, g => put(g, pic('court'), COURT[id][1][0] * 144 + 24, 24, 96, 64)) : mover(96, 64, .7, g => put(g, pic(id), 0, 24, 96, 64));
  const of = ids => ids.map(id => { const m = L.find(m => m[0] === id); return [id, small(id), m[1].split('（')[0], m[2].split('・')[0]]; });
  return split(main, 'cast', [['敵人和對手', of(['lady', 'oden', 'des', 'kris', 'bk', 'cult'])], ['市民團和騎士團', of(['jis', 'ian', 'mil', 'mil2', 'mil3', 'knight'])], ['其他人', of(['rio', 'jel'])]], (id, box) => {
    const m = L.find(m => m[0] === id), h = el('div', 'who'); if (FACE[id]) h.append(face(id, 'calm', m[1])); h.append(el('div', '', `<h2>${m[1]}</h2><p class="job">${m[2]}</p><p>${m[3]}</p>`)); box.append(h, stage(id));
  });
}

// ── 居民和動物
const eat = t => { const k = Math.floor(t / .3) % 24; return k < 12 ? 0 : k === 12 || k === 23 || k % 6 === 2 ? 1 : 2; }, ZOO = [['horse', '馬', 109, 99, 2, () => 0], ['horser', '喬安騎馬去首都', 147, 116, 2, t => Math.floor(t * 31.5) % 12], ['opig', '豬，牧場', 66, 42, 2, eat], ['ocow', '牛，牧場', 102, 67, 2, eat], ['odeer', '瑞咪，比利的小鹿', 44, 46, 2, eat], ['ratty', '老鼠', 48, 28, 2, t => Math.floor(t * 8) % 2]];      // [圖, 說明, 一格寬, 高, 放大, 第幾格]
function folk(main) {
  main.append(el('h2', '', '居民和動物')); const bar = el('div', 'bar'), tabs = el('div', 'tabs'), note = el('p', 'note'), box = el('div'); bar.append(tabs, note); main.append(bar, box);
  const walk = (i, c, z) => mover(CW, CH, z, (g, t) => { const s = (t + i * .37) % 4.1; put(g, pic(CROWD[i], 'folk'), (s < 1.62 ? 0 : 1 + Math.floor((s - 1.62) / .62 * 12) % 12) * 96 + CX, c * 152 + CY, CW, CH); });
  const T = { all: ['居民', '點一個人，右邊看三個方向。', () => { const w = el('div', 'town'), grid = el('div', 'people'), side = el('aside', 'near'); const pick = i => { side.replaceChildren(el('h3', '', TOWN[i].replace('　', '<small>') + (TOWN[i].includes('　') ? '</small>' : '')), ...['正面', '朝左', '背面'].map((n, c) => fig(walk(i, c, 1.5), n))); [...grid.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); tidy(); }; TOWN.forEach((n, i) => { const b = el('button'); b.type = 'button'; b.append(walk(i, 0, 1), el('span', '', n.split('　')[0])); b.onclick = () => pick(i); grid.append(b); }); w.append(grid, side); box.replaceChildren(w); pick(0); }],
    lie: ['倒下和跪著', '只在劇情裡出現的姿勢。', () => { const s = el('div', 'stage grid'); for (const [k, n] of [[1, '聖職者倒在地下室'], [2, '西斯倒下'], [3, '院長倒下'], [6, '院長撐著地面'], [13, '修米絲'], [18, '修米絲倒在王座前'], [19, '奧本夏瑪倒在城牆上']]) s.append(lie(k, n)); box.replaceChildren(s); }],
    zoo: ['動物', '', () => { const s = el('div', 'stage grid'); for (const [n, name, w, h, z, f] of ZOO) s.append(fig(mover(w, h, z, (g, t) => put(g, pic(n), f(t) * w, 0, w, h)), name)); box.replaceChildren(s); }] };
  for (const k in T) { const a = el('a', 'tab', T[k][0]); a.href = `#folk/${k}`; a.dataset.k = k; tabs.append(a); }
  return a => { a = T[a] ? a : 'all'; note.textContent = T[a][1]; [...tabs.children].forEach(b => b.dataset.k === a ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); T[a][2](); tidy(); };
}

// ── 敵人：同一張圖、同一個顏色的放在一起。怪物的動作表跟遊戲共用（data.js 的 ACTS）
const run_ = (...a) => { const T = a.map(([r, fps, p, q, s]) => s || (Math.abs(q - p) + 1) / fps), all = T.reduce((x, y) => x + y, 0); return t => { t %= all; let i = 0; while (t >= T[i]) t -= T[i++]; const [r, fps, p, q] = a[i], n = Math.abs(q - p) + 1; return [r, p + Math.sign(q - p) * (a[i][5] ? Math.floor(t * fps) % n : Math.min(n - 1, Math.floor(t * fps)))]; }; };      // [第幾排, 一秒幾格, 從, 到, 放幾秒（沒寫＝剛好播完）, 循環]
const of = (k, s) => [...ACTS[k].slice(0, 4), s, ACTS[k][5]];
const BEAST = [['待命', run_(of('idle', 8 / 7))], ['走動', run_(of('walk', 8 / 11))], ['準備出手', run_(of('idle', .6), of('wind', 1.2))], ['出手', run_(of('idle', .5), of('wind', .6), of('strike', .34), of('back'))], ['被打中', run_(of('idle', .7), of('hurt'))], ['倒下', run_(of('idle', .6), of('fall', 1.7))]];
const MAN = k => [['待命', cyc(F.idle, BREATH, 1 / 12.6)], ['衝過來', cyc(F.run, DASH, .035)], ['準備出手', seq([F.idle, .6], [F.a + CUT.up, 1])], [k.hits ? '出手（兩刀）' : '出手', seq([F.idle, .5], [F.a + CUT.up, .5], ...cut(F.a), ...(k.hits ? cut(F.b) : []))], ['被打中', seq([F.idle, .8], [F.hurt, .34])], ['倒下', seq([F.idle, .7], [F.hurt, .2], [F.down, 1.6])]];
function beast(k, f, zoom) {
  const im = pic(k.man ? k.man + '_b' : k.pic || 'clam'); if (k.man) return mover(184, 128, zoom, (g, t) => { const q = f(t); put(g, im, q % 11 * 192 + 4, (q / 11 | 0) * 176 + 48, 184, 128); });
  const tint = '#' + (k.tint ?? 0xffffff).toString(16).padStart(6, '0'); return mover(BW, BH, zoom, (g, t) => { const [r, q] = f(t); g.globalCompositeOperation = 'source-over'; put(g, im, q * BW, r * BH, BW, BH); if (!k.tint) return; g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, BW, BH); g.globalCompositeOperation = 'destination-in'; put(g, im, q * BW, r * BH, BW, BH); g.globalCompositeOperation = 'source-over'; });
}
function foes(main) {
  const all = {}, S = {}; for (const [id, k] of Object.entries(FOES)) (all[k.man ? 'm' + k.man : (k.pic || 'clam') + (/^mare/.test(id) ? 'mare' : k.tint || '')] ||= []).push([id, k]); for (const s of Object.values(all)) S[s[0][0]] = s;
  const nameOf = s => [...new Set(s.map(([, k]) => k.name))].join('、'), items = f => Object.entries(S).filter(([, s]) => f(s[0][1])).map(([id, s]) => { const H = s.map(([, k]) => k.hp), a = Math.min(...H), b = Math.max(...H); return [id, beast(s[0][1], s[0][1].man ? MAN(s[0][1])[0][1] : () => [0, 0], .46), nameOf(s), `HP ${a}${b > a ? `～${b}` : ''}`]; });
  return split(main, 'foes', [['怪物', items(k => !k.man)], ['人類', items(k => k.man)]], (id, box) => {
    const s = S[id], k = s[0][1], st = el('div', 'stage grid three'); for (const [n, f] of k.man ? MAN(k) : BEAST) st.append(fig(beast(k, f, 1.5), n));
    box.append(el('h2', '', nameOf(s)), el('p', 'lead', k.man ? '' : `身高是主角的 ${Math.round((k.tall || k.size) / 1.66 * 100)}%`), st, el('div', '', table([s.length > 1 ? '哪一種' : '名字', 'HP', '攻擊', '集氣一次', '經驗值', '賽格', '掉恢復劑'], s.map(([i, k]) => [TIMES[i] || k.name, k.hp, k.atk.join('～'), (1 / k.spd).toFixed(1) + ' 秒', k.exp, k.money, k.loot ? Math.round(k.loot * 100) + '%' : '不會']))));
  });
}

// ── 大地圖
function atlas(main) { main.append(el('h2', '', '大地圖'), el('p', 'lead', '上了顏色的是遊戲裡走得到的地方，淡淡線條的還沒做。點紅色編號看那一段走過的路，點地名看那裡有什麼。'), el('div', 'atlas', '<div id="map"></div><aside id="card"></aside>'), el('h3', 'sub', '跟原作不一樣的地方'), el('p', 'note', '地圖上的藍色菱形。方位和道路怎麼相連照原作，距離是示意。'), Object.assign(el('div'), { id: 'diffs' })); let drawn = false; return a => { if (drawn) return; drawn = true; drawAtlas(+a); }; }

// ── 劇情：一段一頁，大意、截圖、台詞放在一起
const arc = n => ARCS.findLast(a => a[0] <= n)[1], isFolk = id => /^f\d/.test(id), titleOf = id => isFolk(id) ? PLACES[+id.slice(1)] : STORY[id - 1][1], noOf = id => isFolk(id) ? '居民和機關的台詞' : `第${zh(+id)}段`;
function line(o) {
  if (o.tip || o.ask) return el('p', 'do', o.tip ? '玩家操作：' + o.tip : '選項：' + o.ask.join('／')); const f = o.id && FACE[o.id === 'claire2' ? 'claire' : o.id]?.[o.face] ? o.face : 'calm', r = el('div', 'line' + (o.think ? ' think' : o.verse ? ' verse' : o.soft ? ' soft' : ''));
  r.append(o.id ? Object.assign(face(o.id, f), { loading: 'lazy' }) : el('span')); const how = o.think ? '心裡想' : o.verse || (o.soft ? '小聲' : ''); r.append(el('p', '', `<b>${o.who}${how ? `（${how}）` : ''}</b>${o.text.replace(/\n/g, '<br>')}`)); return r;
}
function story(main) {
  const find = el('div', 'find', '<input type="search" placeholder="搜尋台詞" aria-label="搜尋台詞">'), q = find.firstChild, groups = ARCS.map(([a, t], i) => [t, STORY.slice(a - 1, (ARCS[i + 1]?.[0] || 97) - 1).map(s => [s[0], null, `<i>${s[0]}</i>${s[1]}`])]); groups.push(['居民和機關的台詞', PLACES.map((n, i) => ['f' + i, null, n])]); let box;
  const go = split(main, 'story', groups, (id, b) => {
    box = b; q.value = ''; const n = +id, L = script(isFolk(id) ? id : n), btns = el('div', 'btns'), shots = SHOTS.filter(s => s[0] === n); b.append(el('p', 'no', isFolk(id) ? noOf(id) : `${noOf(id)}　${arc(n)}`), el('h2', '', titleOf(id)));
    if (isFolk(id)) b.append(el('p', 'lead', '點名字看那個人說的話。同一個人的話會跟著劇情變，這裡每一種都有；〇是會變的字，像錢或數字。'));
    else { b.append(el('p', 'lead', STORY[n - 1][3])); const a = (t, h, c) => { const e = el('a', c, t); e.href = h; btns.append(e); }; a('從這段開始玩', `../game/index.html#${n}`, 'go'); a('在大地圖上看', `#atlas/${n}`); if (n > 1) a('上一段', `#story/${n - 1}`); if (n < 96) a('下一段', `#story/${n + 1}`); b.append(btns); }
    if (shots.length) { const g = el('div', 'shots' + (shots.length === 1 ? ' one' : '')); for (const [, f, c, t] of shots) g.append(fig(Object.assign(img(`img/${f}.webp`, t), { loading: 'lazy', width: 1600, height: 900 }), c)); b.append(g); }
    if (isFolk(id)) { const tabs = el('div', 'tabs'), out = el('div', 'talk'), names = [...new Set(L.filter(o => o.who).map(o => o.who))], all = ['全部', ...names], show = w => { out.replaceChildren(...(w === '全部' ? L.filter(o => !o.head) : L.filter(o => o.who === w)).map(line)); [...tabs.children].forEach((t, i) => t.setAttribute('aria-pressed', all[i] === w)); }; for (const w of all) { const t = el('button', '', w); t.type = 'button'; t.onclick = () => show(w); tabs.append(t); } b.append(tabs, out); show(names[0]); return; }
    if (!L.some(o => o.who)) b.append(el('p', 'talk note', '這一段沒有人說話，只有畫面和音樂。')); const heads = L.filter(o => o.head), jump = el('div', 'tabs jump'); if (heads.length > 2) b.append(jump);
    let part = null; for (const o of L) { if (o.head) { const h = el('h3', 'sub', o.head), j = el('button', '', o.head); j.type = 'button'; j.onclick = () => h.scrollIntoView(); jump.append(j); b.append(h); part = null; continue; } if (!part) { part = el('div', 'talk'); b.append(part); } part.append(line(o)); }
    if (!isFolk(id) && n < 96) { const e = el('div', 'btns end'), x = el('a', 'go', `下一段　${titleOf(n + 1)}`); x.href = `#story/${n + 1}`; e.append(x); b.append(e); }
  }, find);
  let now; q.oninput = () => {
    const w = q.value.trim(); if (w.length < 2) { if (!w) { const v = q.value; go(now); q.value = v; } return; } const ids = [...STORY.map(s => s[0]), ...PLACES.map((_, i) => 'f' + i)]; let hits = 0; box.replaceChildren(); const n = el('p', 'lead'); box.append(el('h2', '', '搜尋結果'), n);
    for (const id of ids) { const L = script(id).filter(o => o.who && (o.text.replace(/\n/g, '').includes(w) || o.who === w)); if (!L.length) continue; hits += L.length; if (hits - L.length > 200) continue; const h = el('h3', 'sub'), a = el('a', '', `${noOf(id)}　${titleOf(id)}`), t = el('div', 'talk'); a.href = `#story/${id}`; h.append(a); t.append(...L.map(line)); box.append(h, t); }
    n.textContent = hits ? `「${w}」有 ${hits} 句${hits > 200 ? '，先列前面的' : ''}。` : `沒有人說過「${w}」。`; scrollTo(0, 0);
  };
  return id => { now = id; go(id); };
}

// ── 戰鬥、特技、道具、裝備
const table = (head, rows) => `<div class="tw"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const PARTY = [...newParty().list, ...newParty().bench], nameOf = id => id === 'fion' ? '菲奧林' : PARTY.find(d => d.id === id).name;
const defs = (title, L) => `<h3 class="sub">${title}</h3><dl class="defs">${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
function battle(main) {
  main.append(el('h2', '', '戰鬥'), el('p', 'lead', '每個人有一條集氣條，滿了就能下指令。選指令的時候時間還在走，只是變慢，所以誰先動、怎麼接著打都要自己抓。'), fig(img('img/battle.webp', '戰場上多倫和派蒂亞面對大巴宜，左上角是集氣條和指令'), '左上角是每個人的集氣條，右上角是輪到的人'));
  main.append(el('div', '', defs('打起來的規則', [['集氣', `滿了就能選指令。選的時候，其他人和敵人的條還在跑，慢成 ${Math.round(SLOW * 100)}%。`], ['連擊', `${CHAIN} 秒內接著打中同一隻，HIT 就往上加，換人接著打也算。每多一下傷害多 ${Math.round(STEP * 100)}%，最多兩倍。`], ['先等等', '最外層按 X 先不動，等另一個人也集滿了再一起上。'], ['敵人要出手了', '敵人腳下的方格變成紅色驚嘆號。'], ['防禦', '傷害剩四成，到下次輪到自己為止。'], ['逃跑', '第一次七成會成功，失敗的話下一次一定成功。劇情戰不能逃。'], ['打輸了', 'HP 補滿、東西還原，再試一次。']])
    + defs('狀態上的數字', [['HP', '歸零就倒下。'], ['AP', '用特技會花掉，休息或吃藥才會恢復。'], ['XP', '打中敵人或被打會增加，最多 100。有些特技要花 XP。'], ['EXP', '滿了升一級：HP 上限加 10、AP 上限加 5，攻擊加 3（多倫一次砍兩刀，每刀加 2）。第二十段以後等級落後的話，會跟著劇情補上。'], ['攻擊', '一刀的威力。'], ['防禦', '越高受的傷越小，40 點剛好剩一半。'], ['敏捷', '集氣條跑得比較快，每 10 點快 12%。']])));
  main.append(el('h3', 'sub', '特技')); const tabs = el('div', 'tabs'), out = el('div'), who = [['all', '全部'], ...['doulun', 'patia', 'alus', 'claire', 'begg', 'fion'].map(id => [id, nameOf(id)])];
  const first = { ...Object.fromEntries(PARTY.map(d => [d.id, d.skills])), fion: ['rock'] }, how = (id, k) => { if (first[id]?.includes(k)) return '一開始就會'; const lv = Object.entries(LEARN[id] || {}).find(([, s]) => s === k)?.[0]; return lv ? `${lv} 級` : HOW[id]?.[k]; };
  const show = w => { [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', who[i][0] === w)); out.innerHTML = table(['特技', w === 'all' ? '誰會' : '怎麼學會', 'AP', 'XP', '效果'], Object.entries(SKILLS).map(([k, s]) => [s, who.slice(1).filter(([id]) => how(id, k)).map(([id, n]) => w === 'all' ? n : id === w ? how(id, k) : '').filter(Boolean)]).filter(r => r[1].length).map(([s, h]) => [s.name, h.join('、'), s.ap, s.xp || '', s.tip])); };
  for (const [id, n] of who) { const b = el('button', '', n); b.type = 'button'; b.onclick = () => show(id); tabs.append(b); } main.append(tabs, out); show('all');
}
function items(main) {
  const sign = v => v ? (v > 0 ? '+' : '') + v : '', T = { use: ['道具', () => table(['道具', '效果', '價錢'], Object.values(ITEMS).filter(i => !i.key).map(i => [i.name, i.tip, i.cost ? i.cost + ' 賽格' : '買不到']))], ...Object.fromEntries(Object.entries(SLOT).map(([s, n]) => [s, [n, () => table([n, '誰能用', '攻擊', '防禦', '敏捷', '價錢', '說明'], Object.values(EQUIP).filter(e => e.slot === s).sort((a, b) => (b.atk || 0) + (b.def || 0) - (a.atk || 0) - (a.def || 0)).map(e => [e.name, e.who ? e.who.split(' ').map(nameOf).join('、') : '每個人', sign(e.atk), sign(e.def), sign(e.dex), e.cost ? e.cost + ' 賽格' : '買不到', e.tip]))]])), key: ['重要的東西', () => table(['名字', '說明'], Object.values(ITEMS).filter(i => i.key).map(i => [i.name, i.tip]))] };
  main.append(el('h2', '', '道具和裝備')); const tabs = el('div', 'tabs'), out = el('div', 'goods'), shop = fig(img('img/shop.webp', '武器和防具店的買賣畫面'), '馬達里的武器和防具店'); for (const k in T) { const a = el('a', 'tab', T[k][0]); a.href = `#items/${k}`; a.dataset.k = k; tabs.append(a); } main.append(tabs, out, shop);
  return a => { a = T[a] ? a : 'use'; [...tabs.children].forEach(b => b.dataset.k === a ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); out.innerHTML = T[a][1](); };
}

// ── 音樂和音效
function sound(main) {
  main.append(el('h2', '', '音樂和音效')); const play = el('div', 'player', '<b>點一首來聽</b>'), au = Object.assign(new Audio(), { controls: true, preload: 'none' }), A = []; play.append(au); main.append(play);
  const hit = (b, n, f) => { if (b.getAttribute('aria-pressed') === 'true') return au.paused ? au.play() : au.pause(); A.forEach(x => x.setAttribute('aria-pressed', x === b)); play.firstChild.textContent = n; au.src = `${IMG}${f}.ogg`; au.play().catch(() => { }); };
  for (const g of ['地方', '劇情', '戰鬥']) { const t = el('div', 'tracks'); for (const [k, f, n, d] of TRACKS) if (k === g) { const b = el('button', '', `<b>${n}</b><span>${d}</span>`); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => hit(b, n, f); A.push(b); t.append(b); } main.append(el('h3', 'sub', g === '地方' ? '地方的音樂' : g === '劇情' ? '劇情的音樂' : '戰鬥的音樂'), t); }
  main.append(el('h3', 'sub', '音效')); const s = el('dl', 'sfx'); for (const [g, o] of Object.entries(SOUND)) { const d = el('div'), dd = el('dd'); d.append(el('dt', '', g), dd); for (const [k, n] of Object.entries(o)) { const b = el('button', 'sfx1', n); b.type = 'button'; b.onclick = () => { openAudio(); setTimeout(() => sfx(k), 40); }; dd.append(b); } s.append(d); } main.append(s);
}

function notes(main) { main.append(el('h2', '', '製作筆記'), el('p', 'lead', '情節和順序照原作影片，台詞重寫。這裡記的是跟原作不同、或還沒確定的地方。')); for (const [t, d, L] of NOTES) { main.append(el('div', '', defs(t, L))); if (d) main.lastChild.firstChild.after(el('p', 'note', d)); } }

// ── 第一頁
function intro(main) {
  main.append(el('div', 'cover', '<div><h1>封翼之詩</h1><p>三百年前，卡莉蓮恩被封印在水晶裡，只留下愛利思娜的一首預言。</p><p>市民團的多倫在巴宜的巢穴裡，替小偷派蒂亞打開了一個會咬人的寶箱，故事從這裡開始。他們後來遇見騎士阿路思、公主克蕾亞，還有忘記自己是誰的老人貝加路思。五個人一起去找預言缺掉的那一半，和再封印她一次的方法。</p><div class="btns"><a class="go" href="../game/index.html">開始玩</a><a href="#story/1">看劇情</a></div></div>'));
  main.append(el('h3', 'sub', '五位主角')); const r = el('div', 'five'); for (const id of HEROES) { const m = MEN.find(m => m[0] === id), a = el('a'); a.href = `#heroes/${id}`; a.append(face(id === 'claire' ? 'claire2' : id), el('b', '', m[1]), el('span', '', id === 'fion' ? '貝加路思變回年輕的樣子' : m[2])); r.append(a); } main.append(r);
  main.append(el('div', '', defs('操作', KEYS)), el('p', 'note', '想從某一段開始玩，到「劇情」挑一段，按「從這段開始玩」。網址最後改成 #22.3，會從第二十二段的第三小段開始。主線走完以後再繼續，會回到進礦山以前的加里德，每個地方都可以去。'));
}

// ── 目錄和換頁
const PAGES = { intro: ['遊戲介紹', intro], heroes: ['五位主角', heroes, 1], cast: ['其他人物', cast, 1], folk: ['居民和動物', folk, 1], foes: ['敵人', foes, 1], atlas: ['大地圖', atlas], story: ['劇情和台詞', story], battle: ['戰鬥和特技', battle], items: ['道具和裝備', items], sound: ['音樂和音效', sound], notes: ['製作筆記', notes] };
const MENU = [['', ['intro']], ['人物', ['heroes', 'cast', 'folk', 'foes']], ['世界', ['atlas', 'story']], ['玩法', ['battle', 'items']], ['其他', ['sound', 'notes']]];
let at = null, go = null;
function route() {
  let [p, a] = decodeURIComponent(location.hash.slice(1)).split('/'); if (!PAGES[p]) p = 'intro'; const main = $('main');
  if (p !== at) { at = p; main.replaceChildren(); main.className = p; go = PAGES[p][1](main) || null; $('#speed').hidden = !PAGES[p][2]; document.title = `${PAGES[p][0]}｜封翼之詩設定集`; document.querySelectorAll('#menu a').forEach(e => e.dataset.p === p ? e.setAttribute('aria-current', 'page') : e.removeAttribute('aria-current')); scrollTo(0, 0); }
  go?.(a); tidy();
}
for (const [t, L] of MENU) { if (t) $('#menu').append(el('h3', '', t)); for (const p of L) { const a = el('a', '', PAGES[p][0]); a.href = '#' + p; a.dataset.p = p; $('#menu').append(a); } }
for (const b of document.querySelectorAll('#speed button')) b.onclick = () => { speed = +b.dataset.v; document.querySelectorAll('#speed button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
addEventListener('hashchange', route); route(); requestAnimationFrame(ms => { last = ms; loop(ms); });

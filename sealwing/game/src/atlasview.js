// 設定集的大地圖：照 atlas.js 畫成一張手繪風的圖，點編號看劇情、點地名看那裡有什麼
import { SIZE, PLACES, ROADS, STORY, DIFFS } from './atlas.js';

const NS = 'http://www.w3.org/2000/svg', $ = s => document.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const sv = (t, a = {}, kids = []) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); e.append(...[kids].flat()); return e; };
const INK = '#33241a', FAR = '#b3a07f', KIND = { town: '城鎮', cave: '山洞、城堡', spot: '其他地點', pillar: '元素柱' };
const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, r1 = v => Math.round(v * 10) / 10;
const zh = n => n < 10 ? '一二三四五六七八九'[n - 1] : (n < 20 ? '' : '一二三四五六七八九'[(n / 10 | 0) - 1]) + '十' + (n % 10 ? '一二三四五六七八九'[n % 10 - 1] : '');

// 平滑的線：通過每一點
const curve = ps => ps.slice(1).reduce((d, p, i) => { const a = ps[i - 1] || ps[i], b = ps[i], c = ps[i + 2] || p; return d + `C${r1(b[0] + (p[0] - a[0]) / 6)},${r1(b[1] + (p[1] - a[1]) / 6)} ${r1(p[0] - (c[0] - b[0]) / 6)},${r1(p[1] - (c[1] - b[1]) / 6)} ${p[0]},${p[1]}`; }, `M${ps[0]}`);
const pts = r => [PLACES[r[0]].at, ...r[3], PLACES[r[1]].at];

// 走過的路：每兩個地點之間在已經通的路上找最短的；a~b 是走地下，a^b 是坐馬車（還沒做出來的大路也算）
function trail(go) {
  const out = [], land = ROADS.filter(r => r[2] !== 'under'), open = land.filter(r => r[4]), len = r => pts(r).slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts(r)[i][0], p[1] - pts(r)[i][1]), 0); let at = null;
  const walk = (a, b, ok = open) => {
    const D = { [a]: 0 }, from = {}, todo = new Set([a]);
    while (todo.size) { const n = [...todo].sort((x, y) => D[x] - D[y])[0]; todo.delete(n); for (const r of ok) if (r[0] === n || r[1] === n) { const m = r[0] === n ? r[1] : r[0], d = D[n] + len(r); if (d < (D[m] ?? 1e9)) { D[m] = d; from[m] = [n, r]; todo.add(m); } } }
    for (let n = b; n !== a; n = from[n][0]) out.push(from[n][1]);
  };
  for (const s of go.slice(1)) { const [a, b] = s.split(/[~^]/); if (at && at !== a) walk(at, a); at = a; if (b) { s.includes('^') ? walk(a, b, land) : out.push(ROADS.find(r => r[2] === 'under')); at = b; } }
  return [...new Set(out)];
}
const stops = go => go.slice(go.length > 1 ? 1 : 0).flatMap(s => s.split(/[~^]/)).filter((s, i, a) => s !== a[i - 1]);

// ── 地形：山、樹、水。做好的地方上色，還沒做的只留線條
const hill = (x, y, s, on) => sv('g', { transform: `translate(${x} ${y}) scale(${s})`, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', stroke: on ? '#6b4d34' : '#cdbb97', 'stroke-width': 2.4 / s }, [sv('path', { d: 'M-30,14C-20,2 -12,-20 -2,-24C6,-20 16,0 30,14Z', fill: on ? '#c8a981' : 'none' }), sv('path', { d: 'M-2,-24C2,-12 0,-4 8,14C16,14 24,14 30,14C16,0 6,-20 -2,-24Z', fill: on ? '#9b7a58' : 'none', stroke: 'none' }), sv('path', { d: 'M-2,-24C2,-12 -1,-6 4,4M12,-4L15,4' })]);
const tree = (x, y, s, on) => sv('g', { transform: `translate(${x} ${y}) scale(${s})`, stroke: on ? '#4d5a35' : '#cdbb97', 'stroke-width': 2 / s, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, [sv('path', { d: 'M0,6V14' }), sv('path', { d: 'M0,-18C8,-8 11,0 11,6C5,9 -5,9 -11,6C-11,0 -8,-8 0,-18Z', fill: on ? '#8c9c63' : 'none' })]);
const pond = (x, y, rx, ry, on) => { const p = [...Array(9)].map((_, i) => { const a = i / 9 * Math.PI * 2, k = .82 + rnd(x + i) * .3; return [r1(x + Math.cos(a) * rx * k), r1(y + Math.sin(a) * ry * k)]; }); return sv('g', { fill: on ? '#a9c3c4' : 'none', stroke: on ? '#5f8791' : '#c3b795', 'stroke-width': 2 }, [sv('path', { d: curve([...p, p[0]]) + 'Z' }), sv('path', { d: `M${x - rx * .4},${y - 2}q${rx * .2},-5 ${rx * .4},0t${rx * .4},0`, fill: 'none' })]); };
const HILLS = [[660, 64, .9], [540, 104, .8], [716, 76, .7], [1400, 92, 1], [1516, 96, 1.1], [1500, 190, .9], [1385, 190, .8], [1160, 100, .8], [1410, 690, .7], [1525, 680, .9], [1530, 930, .9], [1400, 975, .8], [40, 860, .8]];
const HILLS_ON = [[850, 236, 1.05], [896, 262, .85], [856, 290, .7], [585, 1050, 1.25], [640, 1046, 1], [700, 1050, .8], [430, 1046, .9], [608, 1108, .8], [960, 1136, .9], [856, 1130, .8]];
const WOODS = [[300, 650, 5], [350, 730, 4], [250, 640, 3], [250, 530, 4], [980, 420, 4], [1080, 320, 4], [1110, 580, 4], [1050, 840, 3], [1390, 1040, 4], [1240, 1010, 3], [150, 1040, 4], [180, 860, 3], [320, 270, 4], [160, 560, 3], [1000, 1000, 4], [1340, 820, 3]];
const WOODS_ON = [[720, 360, 5], [730, 420, 4], [880, 402, 0], [700, 330, 3], [560, 500, 4], [400, 590, 3], [560, 620, 4], [740, 640, 3], [740, 790, 5], [930, 860, 3], [530, 850, 4], [410, 850, 3], [420, 950, 4], [310, 1120, 4], [640, 950, 3], [800, 1196, 3], [590, 1160, 0], [610, 1010, 0], [430, 1160, 3], [760, 1230, 0], [930, 1230, 3]];
// 已經做好的範圍（淡淡的草色）
const LAND = [[640, 300, 90], [790, 210, 130], [960, 300, 120], [950, 470, 110], [1000, 640, 130], [980, 800, 120], [940, 980, 110], [990, 1130, 110], [980, 1290, 90], [760, 1330, 70], [540, 1345, 60], [260, 1320, 90], [170, 1150, 90], [180, 950, 90], [350, 880, 110], [170, 870, 60], [84, 800, 60], [130, 700, 60], [230, 630, 60], [220, 530, 60], [340, 490, 80], [440, 390, 100]];

function icon(p, on) {
  const c = on ? INK : FAR, f = on ? '#d9a35a' : '#eee3c7', k = { stroke: c, 'stroke-width': 3, fill: f, 'stroke-linejoin': 'round' };
  if (p.t === 'town') return sv('g', { transform: p.big ? 'scale(1.35)' : '' }, [sv('path', { ...k, d: 'M-22,14V-4L-12,-16L-2,-4V14Z' }), sv('path', { ...k, d: 'M2,14V-14L12,-28L22,-14V14Z', fill: on ? '#c26a3c' : f }), sv('path', { ...k, d: 'M9,14V3H15V14', fill: c })]);
  if (p.t === 'cave') return sv('path', { ...k, d: 'M-20,14C-20,-8 -10,-20 0,-20C10,-20 20,-8 20,14ZM-9,14C-9,2 -5,-5 0,-5C5,-5 9,2 9,14Z', 'fill-rule': 'evenodd', fill: on ? '#a78a6b' : f });
  if (p.t === 'pillar') return sv('path', { ...k, d: 'M-5,20V-6H-17V-16H-5V-28H5V-16H17V-6H5V20Z', fill: f });
  return sv('circle', { ...k, r: p.small ? 7 : 10 });
}

export function drawAtlas() {
  const box = $('#map'); if (!box) return; const svg = sv('svg', { viewBox: `0 0 ${SIZE}`.replace(',', ' '), role: 'group', 'aria-label': '大地圖' }), layer = () => { const g = sv('g'); svg.append(g); return g; };
  svg.append(sv('defs', {}, [sv('filter', { id: 'soft', x: '-20%', y: '-20%', width: '140%', height: '140%' }, sv('feGaussianBlur', { stdDeviation: 26 })), sv('radialGradient', { id: 'old', cx: '50%', cy: '50%', r: '75%' }, [sv('stop', { offset: '62%', 'stop-color': '#c9a96f', 'stop-opacity': 0 }), sv('stop', { offset: '100%', 'stop-color': '#a37a45', 'stop-opacity': .5 })])]));
  const land = LAND.map(([x, y]) => [x, y]); svg.append(sv('path', { d: curve([...land, land[0]]) + 'Z', fill: '#c3bd84', opacity: .62, filter: 'url(#soft)' }), sv('ellipse', { cx: 1175, cy: 1215, rx: 175, ry: 95, fill: '#c3bd84', opacity: .62, filter: 'url(#soft)' }), sv('rect', { width: SIZE[0], height: SIZE[1], fill: 'url(#old)' }), sv('rect', { x: 16, y: 16, width: SIZE[0] - 32, height: SIZE[1] - 32, fill: 'none', stroke: '#7b5c36', 'stroke-width': 3 }), sv('rect', { x: 24, y: 24, width: SIZE[0] - 48, height: SIZE[1] - 48, fill: 'none', stroke: '#7b5c36', 'stroke-width': 1 }));
  const deco = layer(); deco.append(...[[1080, 660, 30, 14], [300, 1290, 40, 14], [380, 1010 + 26, 30, 11], [1345, 622, 66, 26]].map(a => pond(...a, false)), ...[[650, 588 + 22, 40, 13], [700, 886, 36, 12], [470, 906, 34, 14], [690, 520, 18, 7]].map(a => pond(...a, true)));
  deco.append(...HILLS.map(a => hill(...a, false)), ...HILLS_ON.map(a => hill(...a, true)));
  for (const [L, on] of [[WOODS, false], [WOODS_ON, true]]) for (const [x, y, n] of L) for (let i = 0; i < n; i++) deco.append(tree(r1(x + (i - n / 2) * 20 + rnd(x + i) * 6), r1(y + (rnd(y + i * 3) - .5) * 22), .85 + rnd(i + x) * .3, on));

  const roads = layer(), draw = (r, extra) => sv('path', { d: curve(pts(r)), fill: 'none', 'stroke-linecap': 'round', ...extra });
  for (const r of ROADS.filter(r => !r[4])) roads.append(draw(r, { stroke: '#c0ab82', 'stroke-width': r[2] === 'road' ? 4 : 3, 'stroke-dasharray': r[2] === 'road' ? '' : '2 10' }));
  for (const r of ROADS.filter(r => r[4] && r[2] !== 'under')) roads.append(draw(r, { stroke: '#7b5c36', 'stroke-width': r[2] === 'road' ? 11 : 7 }));
  for (const r of ROADS.filter(r => r[4] && r[2] !== 'under')) roads.append(draw(r, { stroke: '#e9d3a0', 'stroke-width': r[2] === 'road' ? 6 : 3 }));
  for (const r of ROADS.filter(r => r[2] === 'under')) roads.append(draw(r, { stroke: '#2f5a78', 'stroke-width': 4, 'stroke-dasharray': '3 9' }));
  const way = layer(), places = layer(), nums = layer(), card = $('#card'), N = {}, Q = {}; let now = 0;
  const press = (g, f, label) => { g.setAttribute('tabindex', 0); g.setAttribute('role', 'button'); g.setAttribute('aria-label', label); g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
  const mark = (id, ways) => { for (const k in N) N[k].classList.toggle('on', +k === id); way.replaceChildren(...ways.map(r => draw(r, { class: 'trail', ...(r[2] === 'under' ? { 'stroke-dasharray': '3 16' } : {}) }))); };

  // 右邊的說明
  const key = el('div', 'key'), sample = (kids, t) => key.append(sv('svg', { viewBox: '0 0 44 22' }, kids), el('span', '', t));
  sample([sv('path', { d: 'M2,11H42', stroke: '#7b5c36', 'stroke-width': 8 }), sv('path', { d: 'M2,11H42', stroke: '#e9d3a0', 'stroke-width': 4 })], '已經走得到的路'); sample(sv('path', { d: 'M2,11H42', stroke: '#c0ab82', 'stroke-width': 3 }), '還沒做的大路'); sample(sv('path', { d: 'M4,11H42', stroke: '#c0ab82', 'stroke-width': 3, 'stroke-dasharray': '1 7', 'stroke-linecap': 'round' }), '還沒做的小路'); sample(sv('path', { d: 'M4,11H42', stroke: '#2f5a78', 'stroke-width': 3, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }), '地下水道');
  sample(sv('circle', { cx: 22, cy: 11, r: 8, fill: '#8a3f1f' }), '劇情編號'); sample(sv('path', { d: 'M22,2L31,11L22,20L13,11Z', fill: '#2f5a78' }), '跟原作不一樣的地方');
  const show = (...kids) => card.replaceChildren(...kids, key), btn = (t, f, off) => { const b = el('button', '', t); b.type = 'button'; b.disabled = !!off; b.onclick = f; return b; };
  const read = n => { const d = [...document.querySelectorAll('#lines details')].find(e => e.dataset.title.startsWith(`第${zh(n)}段`)); if (d) { d.open = true; d.scrollIntoView(); } };
  function story(n) {
    const [no, name, go, what] = STORY[n - 1], s = stops(go), row = el('div', 'btns'), go2 = el('a', 'go', '從這段開始玩'), step = el('div', 'btns'); now = n; go2.href = `../game/index.html#${no}`;
    row.append(go2, btn('看台詞', () => read(no))); step.append(btn('上一段', () => story(n - 1), n < 2), btn('下一段', () => story(n + 1), n === STORY.length)); mark(n, trail(go));
    show(el('div', '', `<div class="no">第${zh(no)}段${no < 10 ? '　序章' : '　第一章'}</div><h3>${name}</h3>`), el('p', '', what), el('p', 'way', s.map(k => PLACES[k].name).join(' → ')), row, step);
  }
  function place(k) {
    const p = PLACES[k], mine = STORY.filter(s => stops(s[2]).includes(k)), row = el('div', 'btns'); mark(0, []); row.append(...mine.map(s => btn(s[0] + '　' + s[1], () => story(s[0]))));
    show(el('div', '', `<div class="no">${KIND[p.t]}${p.maps ? '' : '　還沒做'}</div><h3>${p.name}</h3>`), ...(p.maps ? [el('p', '', '遊戲裡有：' + p.maps + '。')] : []), ...(p.note ? [el('p', 'way', p.note)] : []), ...(mine.length ? [el('p', 'way', '在這裡發生的劇情'), row] : []));
  }

  for (const [k, p] of Object.entries(PLACES)) {
    if (p.t === 'dot') continue; const on = !!p.maps, g = sv('g', { transform: `translate(${p.at[0]} ${p.at[1]})`, class: 'place' + (on ? '' : ' far') }), fs = p.big ? 34 : p.t === 'town' ? 29 : p.small ? 21 : 24, side = p.lab === 'l' || p.lab === 'r', w = p.t === 'town' ? 34 : p.small ? 16 : 28;
    g.append(icon(p, on), sv('text', { x: side ? (p.lab === 'l' ? -w : w) : 0, y: side ? 8 : (p.big ? 24 : p.t === 'town' ? 16 : p.t === 'pillar' ? 20 : p.small ? 8 : 12) + fs, 'text-anchor': side ? (p.lab === 'l' ? 'end' : 'start') : 'middle', 'font-size': fs, 'font-weight': p.t === 'town' ? 700 : 500 }, p.name));
    press(g, () => place(k), p.name); places.append(g); Q[k] = g;
  }
  const count = {};
  for (const s of STORY) { const k = s[2][0], [ox, oy, per] = PLACES[k].num, i = count[k] = (count[k] ?? -1) + 1, g = sv('g', { class: 'num', transform: `translate(${PLACES[k].at[0] + ox + i % per * 38} ${PLACES[k].at[1] + oy + (i / per | 0) * 38})` }, [sv('circle', { r: 17 }), sv('text', { y: 7, 'text-anchor': 'middle', 'font-size': 19 }, String(s[0]))]); press(g, () => story(s[0]), `第${zh(s[0])}段　${s[1]}`); nums.append(g); N[s[0]] = g; }
  DIFFS.forEach(([at, t], i) => { const g = sv('g', { class: 'diff', transform: `translate(${at})`.replace(',', ' ') }, [sv('path', { d: 'M0,-20L20,0L0,20L-20,0Z' }), sv('text', { y: 7, 'text-anchor': 'middle', 'font-size': 19 }, 'ABCDEF'[i])]); press(g, () => $('#diffs').scrollIntoView({ block: 'center' }), '跟原作不一樣：' + t); nums.append(g); });
  // 圖名和方位
  svg.append(sv('g', { transform: 'translate(150 130)' }, [sv('text', { 'text-anchor': 'middle', 'font-size': 46, 'font-weight': 700, 'letter-spacing': 6 }, '封翼之詩'), sv('text', { y: 38, 'text-anchor': 'middle', 'font-size': 22 }, '世界地圖')]), sv('g', { transform: 'translate(1505 1275)', stroke: '#7b5c36', 'stroke-width': 2.5, fill: '#eee3c7', 'stroke-linejoin': 'round' }, [sv('circle', { r: 34, fill: 'none' }), sv('path', { d: 'M0,-46L9,0L0,46L-9,0Z' }), sv('path', { d: 'M0,-46L9,0H-9Z', fill: '#8a3f1f' }), sv('path', { d: 'M-46,0L0,-7L46,0L0,7Z' }), sv('text', { y: -54, 'text-anchor': 'middle', 'font-size': 24, stroke: 'none' }, '北')]));
  box.append(svg); story(STORY.length);
  $('#diffs').innerHTML = `<div class="tw"><table><thead><tr>${['', '地方', '原作', '現在的遊戲', '建議'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${DIFFS.map((d, i) => `<tr><td><i>${'ABCDEF'[i]}</i></td>${d.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

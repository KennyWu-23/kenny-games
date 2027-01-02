// 設定集的內容。招式示範是真的開一場對打、照劇本按鍵，所以動作、判定、火花都跟遊戲一樣。
(async () => {
  KAO.ASSETS = '../game/assets/'; await KAO.loadHeads();
  const $ = (tag, attr = {}, ...kids) => { const e = document.createElement(tag); for (const k in attr) k === 'html' ? e.innerHTML = attr[k] : k.startsWith('on') ? e[k] = attr[k] : e.setAttribute(k, attr[k]); e.append(...kids); return e; };
  const main = document.querySelector('#main'), nav = document.querySelector('#nav'), R = KAO.roster, family = R.filter(c => !c.draft), demo = R.filter(c => c.draft), X = KAO.TEXT;
  // ---- 一次只看一頁：左邊目錄、右邊內容，點到才做那一頁。subs 是頁面裡的小段落，網址 #小段落 也會打開那一頁
  const pages = [], page = (group, id, name, small, subs, build, more) => pages.push({ group, id, name, small, subs, build, ...more });
  const sub = (s, id, name, small = '') => { s.append($('h3', { class: 'group', id }, name, $('small', {}, small))); s.jump.append($('a', { href: '#' + id }, name)); };
  const make = p => { if (p.el) return p.el; const s = p.el = $('section', { id: p.id }); s.jump = $('div', { class: 'jump' }); if (!p.c) s.append($('h2', {}, p.name, $('small', {}, p.small))); if (p.subs.length > 1) s.append(s.jump); main.append(s); p.build(s, p); return s; };
  const open = id => {
    const p = pages.find(p => p.id === id || p.subs.includes(id)) || pages[0]; make(p); for (const q of pages) { if (q.el) q.el.hidden = q !== p; q.link.toggleAttribute('aria-current', q === p); }
    document.title = `${p.name}｜高家大亂鬥設定集`; const at = id !== p.id && document.getElementById(id); if (at) at.scrollIntoView(); else scrollTo(0, 0); if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = p.link.offsetLeft - 40; return p;
  };
  const sec = f => (f / KAO.FPS).toFixed(2).replace(/0$/, '') + ' 秒', round = v => Math.round(v * 10) / 10;
  const table = (head, rows) => $('table', { class: 't' }, $('tr', {}, ...head.map(h => $('th', {}, h))), ...rows.map(r => $('tr', {}, ...r.map(c => $('td', {}, ...[].concat(c))))));

  // ---- 會動的畫布：看得到的才更新
  let tick = 0;
  const live = new Set(), seen = new IntersectionObserver(es => es.forEach(e => { e.target.vis = e.isIntersecting; }), { rootMargin: '80px' }), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // 小畫布用 CPU 畫（willReadFrequently）：這麼多小圓弧，CPU 比顯示卡快兩倍多
  const canvas = (w, h, draw, step) => { const c = $('canvas', { style: `aspect-ratio:${w}/${h}` }), d = Math.min(2, devicePixelRatio || 1) * 1.25; c.width = w * d; c.height = h * d; const g = c.getContext('2d', { willReadFrequently: w < 600 }), o = { c, step, paint() { g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); draw(g); } }; live.add(o); seen.observe(c); o.paint(); return c; };
  let last = performance.now(), acc = 0;
  const loop = now => { acc = Math.min(acc + now - last, 80); last = now; let n = 0; while (acc >= 1000 / 60) { acc -= 1000 / 60; n++; } if (n) for (const o of live) if (o.c.vis && !document.hidden && !(calm && o.once)) { for (let i = 0; i < n; i++) o.step?.(); o.paint(); o.once = true; } requestAnimationFrame(loop); };

  // ---- 招式示範。gap 兩人身體之間的距離、act(格) 1P 按的鍵、foe(格) 2P 按的鍵、len 幾格重來、want 一定要發生的事（tools/guide.sh 檢查）
  const demos = [];
  const show = (a, b, { w = 340, h = 218, gap = 30, act = () => ({}), foe = () => ({}), len = 110, zoom = 0.62, hide = -1, mid = 0, setup, want, hp, name }) => {
    let f, t; const rec = { name, want, got: new Set() }; demos.push(rec);
    const start = () => {
      f = new KAO.Fight({ p: [a, b], cpu: [null, null], seed: 7, plain: true }); f.mute = true; const M = f.M, [p, q] = M.f, d = p.m.push + q.m.push + gap; M.phase = 'fight'; M.t = 0; t = 0;
      p.x = 1000 - d / 2; q.x = 1000 + d / 2; p.energy = q.energy = 100; setup?.(M, p, q); p.bones(); q.bones(); f.cam = { x: 1000 + mid, z: 1 };
    };
    start();
    const c = canvas(w, h, g => {
      g.save(); g.translate(w / 2, h - 14); g.scale(zoom, zoom); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(-w / zoom, 0, w * 2 / zoom, 30); g.translate(-KAO.W / 2, -KAO.GROUND); f.world(g, t, {}, hide);
      if (hp) { const p = f.M.f[0], x = p.x - f.cam.x + KAO.W / 2, y = KAO.GROUND + p.y - p.m.H - 16; g.fillStyle = '#2a1d24'; g.fillRect(x - 53, y - 3, 106, 16); g.fillStyle = '#5a3038'; g.fillRect(x - 50, y, 100, 10); g.fillStyle = '#f2b632'; g.fillRect(x - 50, y, 100 * p.hp / p.c.stats.hp, 10); }
      g.restore();
    }, () => { if (t >= len) start(); f.advance(act(t, f.M), foe(t, f.M)); for (const e of f.M.events) rec.got.add(e.k); t++; });
    rec.run = () => { start(); while (t < len) { f.advance(act(t, f.M), foe(t, f.M)); for (const e of f.M.events) rec.got.add(e.k); t++; } start(); };
    return c;
  };
  // 每支示範的遠近都一樣，同一個人在哪一格都一樣大；要看得比較高就把畫布加高，要看得比較寬就佔兩格
  const ZOOM = 0.62, frame = (need, wide) => ({ zoom: ZOOM, h: Math.round(218 * ZOOM / need), ...(wide ? { w: 721 } : {}) });
  const press = (at, k, hold = {}) => t => ({ ...(t >= at - 6 && t < at + 4 ? hold : {}), ...(t >= at && t < at + 3 ? k : {}) });
  const LEVEL = { mid: ['站著蹲著都擋得住', ''], low: ['要蹲著擋', 'low'], high: ['要站著擋', 'high'] }, hitsOf = mv => mv.shot?.hits || 1;
  // 每種按法的示範劇本
  const PLAY = {
    punch: { act: press(20, { punch: 1 }), gap: 30 }, kick: { act: press(20, { kick: 1 }), gap: 30 }, cpunch: { act: press(20, { punch: 1 }, { down: 1 }), gap: 30 }, sweep: { act: press(20, { kick: 1 }, { down: 1 }), gap: 30 },
    apunch: { act: t => t < 3 ? { up: 1, right: 1 } : t >= 22 && t < 25 ? { punch: 1 } : {}, gap: 120, mid: 40 }, akick: { act: t => t < 3 ? { up: 1, right: 1 } : t >= 22 && t < 25 ? { kick: 1 } : {}, gap: 120, mid: 40 },
    // 絕招照種類站遠近，指令是真的一個方向一個方向按
  };
  const play = (c, id, foe, more = {}) => {
    const mv = c.moves[id], far = mv.shot ? 150 : mv.vy ? 30 : 110, o = { ...(PLAY[id] || { act: KAO.typing(id, 26), gap: far, mid: mv.vx > 8 && !mv.vy ? (mv.rank > 3 ? 170 : 110) : mv.vy && mv.rank < 4 ? 50 : 0, len: mv.rank > 3 ? 170 : mv.shot?.g ? 130 : 115, zoom: mv.shot?.lob ? 0.42 : mv.vy || mv.rank > 3 && mv.vx ? 0.47 : ZOOM }), want: 'hit', name: c.name + ' ' + mv.name, ...mv.demo, ...more };
    Object.assign(o, frame(o.zoom || ZOOM, o.zoom < ZOOM && !(mv.vy && mv.rank < 4)));
    if (mv.freeze) Object.assign(o, { gap: 80, len: 140, mid: 20, want: mv.stone ? 'stone' : 'pause', act: t => t > 68 && t < 78 ? { right: 1 } : t > 80 && t < 84 ? { kick: 1 } : KAO.typing(id, 26)(t) });
    if (mv.hold) Object.assign(o, { gap: 90, len: 140, want: 'pause', foe: t => t < 38 ? { right: 1 } : t > 60 ? { left: 1 } : {}, act: t => t > 56 && t < 62 ? { right: 1 } : t > 64 && t < 68 ? { kick: 1 } : KAO.typing(id, 26)(t) });
    if (mv.shot?.foresee) Object.assign(o, { gap: 220, foe: () => ({ left: 1 }), zoom: 0.5 }, frame(0.5, true));
    if (mv.hush) Object.assign(o, { want: 'hush', foe: KAO.typing('236P', 70, -1) });
    if (mv.tax) Object.assign(o, { want: 'tax', setup: (M, p, q) => { p.energy = 20; q.energy = 60; } });
    if (mv.use === 'taunt') Object.assign(o, { want: 'taunt', len: 100 });
    if (mv.use === 'undo') Object.assign(o, { gap: 26, len: 170, hp: true, want: 'undo', mid: -60, setup: (M, p, q) => { q.energy = 0; }, foe: press(14, { kick: 1 }), act: t => t > 60 && t < 84 ? { left: 1 } : KAO.typing(id, 98)(t) });
    const cv = show(c, foe, o); if (o.w) cv.classList.add('two'); return cv;
  };
  const moveCard = (c, id, key, foe, more) => {
    const mv = c.moves[id], n = hitsOf(mv), tags = [], many = mv.shot?.fan?.length;
    if (many) tags.push($('span', { class: 'tag' }, `傷害 ${mv.dmg} × ${many} 個`), $('span', { class: 'tag' }, LEVEL[mv.level][0])); else if (mv.dmg) { tags.push($('span', { class: 'tag' }, mv.bill ? `傷害 ${mv.dmg}～${mv.dmg + mv.bill}` : n > 1 ? `傷害 ${mv.dmg} × ${n} 下` : `傷害 ${mv.dmg}`)); tags.push($('span', { class: 'tag ' + LEVEL[mv.level][1] }, LEVEL[mv.level][0])); }
    if (mv.freeze) tags.push($('span', { class: 'tag' }, `定住 ${sec(mv.freeze)}`), $('span', { class: 'tag' }, LEVEL[mv.level][0]));
    if (mv.hold) tags.push($('span', { class: 'tag' }, `時間停 ${sec(mv.hold)}`), $('span', { class: 'tag high' }, '擋不住')); if (mv.around) tags.push($('span', { class: 'tag' }, '前後都打得到')); if (mv.tax) tags.push($('span', { class: 'tag' }, `拿走最多 ${mv.tax} 氣`), $('span', { class: 'tag' }, LEVEL[mv.level][0])); if (mv.boost) tags.push($('span', { class: 'tag' }, `攻擊力＋${Math.round((KAO.BOOST - 1) * 100)}%，${sec(mv.boost)}`));
    if (mv.hush) tags.push($('span', { class: 'tag' }, `對手 ${sec(mv.hush)}放不出絕招`), $('span', { class: 'tag' }, LEVEL[mv.level][0]));
    tags.push($('span', { class: 'tag' }, mv.shot?.lob ? `按下後 ${sec(mv.s + mv.shot.at + mv.shot.lob)}砸下來` : `按下後 ${sec(mv.s + (mv.shot?.lead || 0))}${mv.dmg ? '打出去' : '生效'}`)); if (mv.down) tags.push($('span', { class: 'tag down' }, '打中倒地')); if (KAO.cost(mv)) tags.push($('span', { class: 'tag' }, `用 ${KAO.cost(mv)} 氣`));
    const say = mv.say ? $('p', {}, `喊：「${mv.say}」`) : '';
    return $('div', { class: 'card inner' }, play(c, id, foe, more), $('h3', {}, mv.name, mv.en ? $('small', { style: 'margin-left:8px;opacity:.7' }, mv.en) : '', $('span', { class: 'key' }, key)), $('p', {}, mv.desc || ''), say, $('div', {}, ...tags));
  };

  // 不用按的被動招式
  const autoCard = (c, foe) => $('div', { class: 'card inner' }, show(c, foe, { gap: 14, len: 110, mid: -20, want: 'radar', name: c.name + ' ' + c.radar.name, setup: (M, p) => { p.radar = c.radar.cd; }, foe: press(24, { punch: 1 }), act: t => t > 44 && t < 52 ? { right: 1 } : t > 54 && t < 58 ? { kick: 1 } : {} }), $('h3', {}, c.radar.name, $('span', { class: 'key' }, '自動')), $('p', {}, c.radar.desc),
    $('div', {}, $('span', { class: 'tag' }, `開場 ${Math.round(c.radar.first / KAO.FPS)} 秒後充飽`), $('span', { class: 'tag' }, `用掉後 ${Math.round(c.radar.cd / KAO.FPS)} 秒再充飽`), $('span', { class: 'tag' }, '不用氣')));

  // 看一場電腦對打（放在首頁最下面）
  const watch = s => {
    sub(s, 'live', '看一場電腦對打', '跟遊戲畫面完全一樣，含血條和字幕；每一場的人、左右和場景都是隨機的'); let f, was = ''; const pick = L => L[Math.random() * L.length | 0];
    // 每一場隨機挑兩個家人、左右隨機、場景隨機，不會連續兩場一模一樣
    const P = () => { const o = family.length > 1 ? family : R; let a, b, k; do { a = pick(o); b = pick(o.filter(c => c !== a)) || a; k = a.id + b.id; } while (k === was && o.length > 1); was = k; f = new KAO.Fight({ p: [a, b], cpu: [1, 1], seed: Math.random() * 1e9 | 0, stage: pick(KAO.stages).id }); f.mute = true; }; P(); const pads = [new KAO.Pad(), new KAO.Pad()], app = { keyboard: { tapped: () => false }, debug: false };
    const c = canvas(1280, 720, g => { g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.clip(); f.draw(g, tick, app); g.restore(); }, () => { if (f.M.phase === 'done' && f.end++ > 200) P(); else if (f.M.phase !== 'done') f.step(pads, app); });
    c.style.maxWidth = '900px'; c.style.margin = 'auto'; s.append($('div', { class: 'card' }, c, $('div', { class: 'btns', style: 'justify-content:center' }, $('button', { onclick: P }, '換一場'), $('button', { onclick: e => { app.debug = !app.debug; e.target.textContent = app.debug ? '關掉打擊範圍' : '顯示打擊範圍'; } }, '顯示打擊範圍'))));
  };

  // ---- 首頁：全員一覽
  const LINES = KAO.SLOTS.filter(([id]) => family.some(c => c.moves[id])), homeOf = c => KAO.stages.find(s => s.home === c.id);
  page('', 'home', '首頁', '', ['heroes', 'all', 'live'], s => {
    s.querySelector('h2').remove(); const c = $('canvas', { class: 'logo' }), d = Math.min(2, devicePixelRatio || 1); c.width = 900 * d; c.height = 190 * d; const g = c.getContext('2d'); g.scale(d, d); KAO.text(g, X.title, 450, 84, 118, { col: '#ffe15a', w: 0.24 }); KAO.text(g, X.sub, 450, 168, 34);
    s.prepend(c, $('p', { class: 'sub' }, `人物 ${family.length} 位、場景 ${KAO.stages.length} 個、音效 ${KAO.SOUNDS.length} 種。會動的就是遊戲裡的動作，招式示範是真的在打。`));
    sub(s, 'heroes', '人物', '點人物看招式、動作和表情');
    s.append($('div', { class: 'cast' }, ...family.map(c => $('a', { class: 'card', href: '#c-' + c.id }, canvas(150, 172, g => KAO.drawStand(g, c, 68, 162, 0.66, tick), () => {}), $('b', {}, c.name), $('span', {}, c.title), homeOf(c) ? $('i', {}, `主場：${homeOf(c).name}`) : ''))));
    sub(s, 'all', '全員招式表', '同一個按法，每個人放同一類的招');
    const auto = family.some(c => c.radar), cell = (c, id) => { const v = c.moves[id]; return v ? $('span', v.rank > 3 ? { class: 'big' } : {}, v.name) : '－'; };
    s.append($('div', { class: 'scroll' }, table(['', ...LINES.map(([, key]) => key), ...(auto ? [X.auto] : [])], family.map(c => [$('a', { href: '#c-' + c.id }, c.name), ...LINES.map(([id]) => cell(c, id)), ...(auto ? [c.radar?.name || '－'] : [])]))));
    watch(s);
  });

  // ---- 人物：一個人一頁，分「招式、動作、表情和衣服」；切到下一個人時停在同一種
  const TABS = [['own', '招式'], ['act', '動作'], ['face', '表情和衣服']]; let tab = 'own';
  const showTab = t => { tab = t; for (const e of document.querySelectorAll('[data-tab]')) { if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', e.dataset.tab === t); else e.hidden = e.dataset.tab !== t; } };
  {
    const FACE = { normal: '平常', attack: '出招', hurt: '被打', win: '贏了', focus: '專注（開場、大絕招）', roar: '大吼（媽媽怒吼）', gaze: '瞪人（媽媽凝視）', tease: '鬼臉（枕頭大戰，眼睛要閉不閉）', strain: '憋氣（超級臭屁）', sing: '唱歌', shh: '噓（小聲一點）' };
    for (const [n, c] of family.entries()) page('人物', 'c-' + c.id, c.name, '', [], s => {
      const foe = demo[1] || R.find(o => o !== c) || c, kid = demo[0] || foe, a = c.about || { dl: [], list: [] };
      const faces = Object.keys(c.head.img || { normal: 1 }).map(f => $('figure', {}, canvas1(110, 116, g => { g.translate(55, 62); KAO.drawHead(g, c, 50, f); }), $('figcaption', {}, FACE[f] || f)));
      const act = (name, o) => $('figure', {}, show(c, foe, { w: 148, h: 176, zoom: 0.68, gap: 500, hide: 1, name: c.name + ' ' + name, ...o, setup: (M, p, q) => { p.x = 1000; if (!o.near) q.x = 1600; o.setup?.(M, p, q); } }), $('figcaption', {}, name)), atk = k => t => t >= 16 && t < 19 ? k : {};
      const beside = (M, p, q) => { q.x = p.x + p.m.push + q.m.push + 6; };
      const acts = [
        act('站著', { len: 210 }), act('走路', { w: 250, len: 100, act: t => t < 44 ? { right: 1 } : { left: 1 }, setup: (M, p) => { p.x = 905; } }), act('蹲下', { len: 90, act: t => t > 18 && t < 66 ? { down: 1 } : {} }), act('跳', { len: 80, h: 296, act: t => t > 10 && t < 13 ? { up: 1 } : {} }),
        act('防禦', { len: 80, near: true, setup: beside, foe: atk({ punch: 1 }), act: t => t > 16 && t < 50 ? { left: 1 } : {}, want: 'guard' }), act('被打到', { len: 70, near: true, setup: beside, foe: atk({ punch: 1 }), want: 'hit' }), act('倒地、爬起來', { w: 250, len: 130, near: true, mid: -50, setup: beside, foe: t => t >= 10 ? { down: 1, kick: t >= 16 && t < 19 } : {}, want: 'hit' }),
        act('開場', { len: 110, setup: M => { M.phase = 'intro'; M.t = 0; } }), act('勝利', { len: 150, setup: (M, p) => { p.go('win'); } }),
      ];
      const st = c.stats, sw = o => [['上衣', o.top], ['褲子', o.bottom], ['鞋子', o.shoes]].flatMap(([n, v]) => [$('span', { class: 'sw', style: 'background:' + v }), n + '　']);
      const both = $('div', { class: 'pics' }, ...[false, true].map(alt => $('figure', {}, canvas(170, 190, g => KAO.drawStand(g, c, 78, 176, 0.72, tick, { alt }), () => {}), $('figcaption', {}, alt ? '兩邊選同一個人時，2P 的顏色' : '平常的衣服'))));
      const bar = (name, v, q) => $('div', { class: 'bar' }, $('span', {}, name), $('i', {}, $('b', { style: `width:${Math.round(KAO.clamp(q, 0.05, 1) * 100)}%` })), $('em', {}, v)), rel = v => (v - 0.7) / 0.6, near = d => { const o = family[(n + d + family.length) % family.length]; return $('a', { class: 'btn', href: '#c-' + o.id }, d < 0 ? `‹ ${o.name}` : `${o.name} ›`); };
      const own = [...KAO.SLOTS.filter(([id]) => c.moves[id]).map(([id, key]) => moveCard(c, id, key, foe)), ...(c.radar ? [autoCard(c, foe)] : []), ...Object.keys(KAO.MOVES).filter(id => c.moves[id].name !== KAO.MOVES[id].name).map(id => moveCard(c, id, KEYS[id], foe, { gap: 110 }))];
      s.append($('div', { class: 'card who' },
        $('div', { class: 'fig' }, canvas(190, 214, g => KAO.drawStand(g, c, 86, 202, 0.84, tick), () => {})),
        $('div', {}, $('h2', {}, c.name, $('code', {}, c.en || c.id)), $('p', { class: 'say' }, `「${c.title}」`), $('dl', {}, ...a.dl.flatMap(([k, v]) => [$('dt', {}, k), $('dd', {}, v)]), ...(homeOf(c) ? [$('dt', {}, X.home), $('dd', {}, homeOf(c).name)] : []), $('dt', {}, '勝利台詞'), $('dd', {}, `「${c.lines.win}」`)), $('div', { class: 'bars' }, bar('血', st.hp, (st.hp - 70) / 50), bar('力氣', st.power, rel(st.power)), bar('速度', st.speed, rel(st.speed)), bar('跳躍', st.jump, rel(st.jump)))),
        $('ul', {}, ...a.list.map(v => { const q = v.indexOf('：'); return $('li', {}, ...(q > 0 && q < 6 ? [$('b', {}, v.slice(0, q)), v.slice(q)] : [v])); }))),
        $('div', { class: 'tabs' }, ...TABS.map(([t, name]) => $('button', { 'data-tab': t, 'aria-pressed': t === tab, onclick: () => showTab(t) }, t === 'own' ? `${name} ${own.length}` : name)), $('span', {}), ...(family.length > 1 ? [near(-1), near(1)] : [])),
        $('div', { 'data-tab': 'own' }, $('div', { class: 'grid wide' }, ...own), $('p', { class: 'legend' }, '一般的拳腳大家都一樣，看「', $('a', { href: '#moves' }, '普通招式'), '」。')),
        $('div', { 'data-tab': 'act' }, $('div', { class: 'pics' }, ...acts)),
        $('div', { 'data-tab': 'face' }, $('h4', {}, '表情'), $('div', { class: 'pics' }, ...faces), $('h4', {}, '衣服'), both, $('p', {}, ...sw(c.outfit))));
      showTab(tab);
    }, { c });
    page('人物', 'c-demo', '測試人物', '只是用來試不同身材，全家到齊後會刪掉，不用看細節', [], s => {
    s.append($('div', { class: 'grid' }, ...demo.map(c => $('div', { class: 'card' }, canvas(230, 170, g => KAO.drawStand(g, c, 108, 158, 0.68, tick), () => {}), $('h3', {}, c.name), $('p', {}, `${c.title.replace('測試用：', '')}；${c.body.cm} 公分。絕招：${KAO.SLOTS.filter(([id]) => c.moves[id]).map(([id]) => c.moves[id].name).join('、')}`)))));
    });
  }

  // ---- 普通招式
  page('遊戲', 'moves', '普通招式', '每個人都有這六招，動作共用，打的距離跟著身材變', ['six', 'combo'], s => {
    const c = family[0] || R[0], foe = demo[0] || R[1] || c;
    sub(s, 'six', '六招'); s.append($('p', { class: 'legend' }, '下面的招式用測試人物示範。標「要蹲著擋」「要站著擋」的，擋錯姿勢會被打到。'));
    s.append($('div', { class: 'grid wide' }, ...Object.keys(KAO.MOVES).map(id => moveCard(foe, id, KEYS[id], demo[1] || c))));
    sub(s, 'combo', '連段', '打中以後，可以馬上接更大的招：拳 → 腳 → 絕招 → 大絕招'); const k = demo[1] || foe;
    s.append($('div', { class: 'grid wide' }, $('div', { class: 'card' }, show(c, k, { gap: 14, len: 130, name: '連段', want: 'hit', act: t => t >= 16 && t < 19 ? { punch: 1 } : t >= 24 && t < 27 ? { kick: 1 } : KAO.typing('236K', 46, 1, 3)(t) }), $('h3', {}, '拳 → 腳 → 絕招'), $('p', {}, '連段越長，每一下越不痛（每多一下少 12%，最低剩 40%）；連到第 8 下對手一定倒地。')),
      $('div', { class: 'card' }, show(c, k, { gap: 14, len: 120, name: '兩邊同時出拳', want: 'hit', act: press(20, { punch: 1 }), foe: press(20, { punch: 1 }) }), $('h3', {}, '同時出拳'), $('p', {}, '兩邊同一瞬間打到，就是兩個人都痛；同時倒下算平手。')),
      $('div', { class: 'card' }, show(c, foe, { gap: 14, len: 120, name: '擋住', want: 'guard', foe: press(20, { kick: 1 }), act: t => t > 21 && t < 60 ? { left: 1 } : {} }), $('h3', {}, '防禦'), $('p', {}, '按住後退方向就會擋。擋普通招式不扣血，擋絕招會扣一點點，但不會因為擋而輸。'))));
  });

  // ---- 絕招類型
  page('遊戲', 'types', '絕招類型', '配招用：每個人的絕招都從這幾種變化，不夠再加新的', [], s => {
    const a = demo[0] || R[0], b = demo[1] || R[1] || a;
    const fake = type => ({ ...a, moves: { ...a.moves, '236P': KAO.special(type) } });
    s.append($('div', { class: 'grid wide' }, ...['shot', 'dash', 'rise'].map(type => { const mv = KAO.SPECIALS[type], big = Object.keys(KAO.SPECIALS).find(k => k.toLowerCase() === 'super' + type), g = { shot: 150, dash: 110, rise: 30 }[type]; return $('div', { class: 'card' }, show(fake(type), b, { act: KAO.typing('236P', 26), gap: g, mid: type === 'dash' ? 90 : 0, ...frame(type === 'rise' ? 0.47 : ZOOM), name: '類型 ' + mv.label, want: 'hit' }), $('h3', {}, mv.label), $('p', {}, `適合：${mv.fit}`), $('h4', {}, '大絕招版'), show(fake(big), b, { act: KAO.typing('236P', 26), len: 170, gap: g, mid: type === 'dash' ? 150 : 0, ...frame(type === 'rise' ? 0.47 : ZOOM), name: '類型 大' + mv.label, want: 'hit' })); })));
  });

  // ---- 規則和按鍵
  page('遊戲', 'rules', '規則和按鍵', '數字都直接讀遊戲的設定', ['win', 'cmds', 'keys', 'cpu'], s => {
    
    sub(s, 'win', '規則'); s.append(table(['項目', '內容'], [
      ['勝負', `一回合 ${KAO.ROUND_SEC} 秒，先贏 ${KAO.WINS} 回合。時間到比剩下的血；血一樣或同時倒下算平手，兩邊都加一勝。`],
      ['氣', `開場 30，最多 100，下一回合會留著。用拳腳打中加最多，被打、擋住也會加一點；用絕招打中加得少，大絕招不加。一般絕招不用氣，大絕招要 ${KAO.SUPER}；少數招式不一樣（看人物的卡片）。`],
      ['飛行道具', '自己丟出去的還在場上時，不能再丟第二個（大絕招除外）。'],
      ['防禦', '按住後退方向。大部分攻擊站著蹲著都擋得住；掃腿要蹲著擋，跳起來的攻擊要站著擋。'],
      ['倒地', '倒在地上和剛爬起來的時候打不到。'],
      ['身材', '打擊範圍就是畫出來的手腳，高的打得比較遠、也比較容易被打到。矮的人出招會多伸長一點，不會太吃虧。'],
      ['氣功互撞', '兩邊的飛行道具撞在一起會抵消；大絕招可以抵好幾顆。'],
      ['主場', `${KAO.stages.filter(s => s.home).map(s => `${s.name}是${KAO.fighter(s.home).name}的`).join('、')}。在自己的主場${X.homeUp}；兩邊都選同一個人，兩邊都有。`],
      ['牆邊', '把人打到牆邊後，換自己會被推開，所以不能在牆角一直連打。'],
    ]));
    sub(s, 'cmds', '絕招怎麼按', '照拳皇的方式：方向一個接一個，最後按拳或腳。「前」是對手那邊，「後」是背後');
    const ARROW = { 1: '↙', 2: '↓', 3: '↘', 4: '←', 6: '→' }, keysOf = (id, b) => { const K = { 2: 'S', 4: 'A', 6: 'D' }; return [...id].map(d => K[d]).filter(Boolean).concat(b).join('　'); }, KIND = { '236P': '遠程，直直飛出去', '214P': '第二招遠程，飛法不一樣（例如會彈的）', '236K': '衝撞', '623P': '往上打，對付跳過來的人', '214K': '每個人自己的特別招式', '236236P': `大絕招，遠的，要 ${KAO.SUPER} 氣`, '236236K': `第二招大絕招，每個人不一樣，要 ${KAO.SUPER} 氣` };
    s.append(table(['指令', '方向（對手在右邊）', '1P 鍵盤', '全家統一放哪一類'], Object.entries(KIND).map(([id, kind]) => { const c = KAO.COMMANDS.find(c => c.id === id.slice(0, -1)), b = id.endsWith('P'); return [KAO.SLOTS.find(s => s[0] === id)[1], c.type.map(d => ARROW[d]).join(' ') + (b ? ' ＋拳' : ' ＋腳'), keysOf(c.type.join('') === '623' ? '626' : c.id, b ? 'F' : 'G'), kind]; })));
    s.append($('ul', {}, ...['同一個指令每個人放同一類的招，換人玩也知道怎麼按。', '斜的方向沒按到也算：下、前分開按，或下不放開直接按前，都出得來。', '拳腳早按一點點、方向晚到一點點，也會出絕招。', '同時像兩個指令時，先看「下前下前」，再看「前下前」，最後才是「下前、下後」。往前走一段再按下前，算「下前」。', '氣不夠放大絕招時，會改出「下前」的那一招。', '拳或腳打中後馬上按指令，可以接成連段。', '忘記怎麼按：選角畫面和暫停畫面（Esc）都有出招表。'].map(v => $('li', {}, v))));
    sub(s, 'keys', '按鍵', '一個人玩時，兩組都能用'); s.append(table(['', ...X.keyHead], [...X.keys, ['選單', 'W S 或 A D 選、F 或 Enter 決定、G 返回', '方向鍵選、< 決定、> 返回'], ['其他', 'Esc 暫停、M 靜音', '0 顯示打擊範圍（調整用）']]));
    sub(s, 'cpu', '電腦對手', '跟人一樣只能按鍵，不會偷看'); s.append(table(['強度', '反應'], X.levels.map((n, i) => [n, ['想得久、常常忘記擋', '會擋、會接簡單的連段', '幾乎不發呆，大部分攻擊都會擋'][i]])));
  });

  // ---- 場景、特效、音效、音樂
  page('遊戲', 'stages', '場景', '選完角色後選場景；在自己的主場打有加成', [], s => {
    s.append($('div', { class: 'grid two' }, ...KAO.stages.map(st => $('div', { class: 'card' }, canvas(1280, 720, g => { g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.clip(); g.translate(640, 620); g.translate(-1000, 0); st.draw(g, { x: 1000, z: 1 }, tick); g.restore(); }, () => {}), $('h3', {}, st.name, $('code', {}, st.id), ...(st.home ? [$('span', { class: 'tag' }, X.homeOf(KAO.fighter(st.home).name))] : [$('span', { class: 'tag wip' }, '暫時的圖')])), $('p', {}, st.home ? `${KAO.fighter(st.home).name}在這裡${X.homeUp}。` : '沒有人有加成。')))));
  });
  page('遊戲', 'sounds', '聲音和特效', '目前是程式合成的暫時音效', ['fx', 'sfx', 'music'], s => {
    sub(s, 'fx', '特效', '打中、擋住時的火花'); const FX = [['hit', '打中'], ['hit', '重擊、絕招打中', { big: true }], ['guard', '擋住'], ['dust', '起跳、落地'], ['undo', '復原（juju）'], ['radar', '媽媽雷達（安妮）']];
    s.append($('div', { class: 'pics' }, ...FX.map(([k, n, more]) => { const fx = new KAO.Fx(); let t = 0; return $('figure', {}, canvas(170, 150, g => { g.translate(85, k === 'dust' ? 110 : 75); g.scale(0.8, 0.8); fx.draw(g); }, () => { if (t++ % 42 === 0) fx.add(k, 0, 0, more); fx.step(); }), $('figcaption', {}, n)); })));
    sub(s, 'sfx', '音效', `${KAO.SOUNDS.length} 種，點名稱就能聽`); // 名字後面寫（某人）的是那個人專用的，一個人一排
    const who = n => n.match(/（(.+?)）/)?.[1].replace(/唱到高音$/, '') || '', hear = L => $('div', { class: 'btns' }, ...L.map(([k, n, big]) => $('button', { onclick: () => { if (!KAO.sound.ctx) KAO.sound.init(); KAO.sound.start(); KAO.sound.play(k, big); } }, n.replace(/（.+?）/, ''))));
    for (const w of ['', ...family.map(c => c.name)]) { const L = KAO.SOUNDS.filter(q => who(q[1]) === w); if (L.length) s.append($('h4', {}, w || '大家共用'), hear(L)); }
    sub(s, 'music', '音樂', '還沒有'); s.append($('p', {}, '預計：標題、選角、每個場景各一首、勝利。人物和場景定了再做。'));
  });

  // ---- 文案
  page('其他', 'script', '全部文案', '遊戲裡看得到的字都在這裡', ['t-hero', 't-ui'], s => {
    const c = family.concat(demo), flat = Object.entries({ 標題: [X.title, X.sub, ...X.modes, X.titleHint], 選角: [X.pick, X.ready, X.cpu, X.level, ...X.levels, X.start, X.soloHint, X.duoHint], 選場景: [X.place, X.anyPlace, X.homeOf('○○'), X.homeUp, X.noHome, X.placeHint], 對打: [X.round(1), X.round(2), X.round(3), X.fight, X.ko, X.time, X.combo(3), X.energy, X.energyFull, X.noEnergy, X.ime, X.skills, X.skillHint, X.auto, X.radar], 結果: [X.win('○○'), X.draw, ...X.after], 暫停: [X.pause, ...X.pauseMenu] });
    sub(s, 't-hero', '人物的台詞'); s.append(table(['誰', '介紹', '出招時喊', '贏的時候'], c.filter(v => !v.draft).map(v => [v.name, v.title, $('span', {}, ...KAO.SLOTS.filter(([id]) => v.moves[id]?.say).flatMap(([id]) => [`${v.moves[id].name}：「${v.moves[id].say}」`, $('br')])), `「${v.lines.win}」`])));
    sub(s, 't-ui', '畫面上的字'); s.append(table(['在哪裡', '文字'], flat.map(([k, v]) => [k, v.join('　｜　')])));
  });

  // ---- 進度
  page('其他', 'todo', '進度', '還沒決定的事和接下來要做的', ['ask', 'next'], s => {
    
    sub(s, 'ask', '要 Kenny 決定'); s.append($('ul', {}, ...['juju 奶爸衝刺車上的小孩，要不要改成小瓶子的臉', '五個人的衣服要怎麼微調（安妮的牛仔褲和鞋子照片看不到，是我配的）', '推上公開的 repo 之前：名字、照片特徵畫成的臉、職業、身高體重這些，哪些可以公開', '指令好不好按：太難出、還是太容易不小心出；一般絕招不用氣會不會太強'].map(v => $('li', {}, v))));
    sub(s, 'next', '接下來'); s.append(table(['項目', '現在', '之後'], [['人物', `${family.map(c => c.name).join('、')} 換成新畫風，衣服還會微調`, '一位一位做，到齊後刪掉測試人物'], ['場景', '兩個暫時的', '家裡、常去的地方，換成正式的圖'], ['音樂', '沒有', '標題、選角、場景、勝利'], ['音效', '暫時的', '換成比較有打擊感的，也可以錄每個人的叫聲'], ['強弱平衡', '電腦互打量過一輪', '人物到齊再調，最後要真人試'], ['之後再決定', '', '投技、手把、一個人連打全家的闖關模式、手機觸控、連線對打']]));
  });

  // ---- 完成
  let was = null; for (const p of pages) { if (p.group !== was) { was = p.group; if (was) nav.append($('b', {}, was)); } p.link = $('a', { href: '#' + p.id }); if (p.c) p.link.append(canvas1(28, 28, g => { g.translate(14, 15.5); KAO.drawHead(g, p.c, 12, 'normal'); })); p.link.append(p.name); nav.append(p.link); }
  live.add({ c: { vis: true }, step: () => { tick++; }, paint() {} }); requestAnimationFrame(loop);
  const here = () => open(decodeURIComponent(location.hash.slice(1)) || 'home'); addEventListener('hashchange', here); here();
  // tools/guide.sh 用：把每一頁都做出來，跑完全部示範，看目錄和頁面裡的連結有沒有斷
  window.KAO_GUIDE = { ready: true, open, showTab, pages: pages.map(p => p.id), check() { pages.forEach(make); for (const d of demos) d.run(); const links = [...document.querySelectorAll('a[href^="#"]')].filter(a => { const id = a.getAttribute('href').slice(1); return !document.getElementById(id) || !pages.some(p => p.id === id || p.subs.includes(id)); }).map(a => a.textContent); open('home'); return { n: demos.length, bad: demos.filter(d => d.want && !d.got.has(d.want)).map(d => `${d.name}：應該要有 ${d.want}，只有 ${[...d.got].join('、')}`), links }; } };
  // 不會動的小圖
  function canvas1(w, h, draw) { const c = $('canvas', { style: `width:${w}px` }), d = Math.min(2, devicePixelRatio || 1) * 1.25; c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d); draw(g); return c; }
})();
const KEYS = { punch: 'F 拳', kick: 'G 腳', cpunch: '蹲著按拳', sweep: '蹲著按腳', apunch: '跳起來按拳', akick: '跳起來按腳' };

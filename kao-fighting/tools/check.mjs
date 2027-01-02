// 規則檢查，不開瀏覽器：node tools/check.mjs [每一對打幾場]。電腦對打分成幾份同時跑（最多 4 份）。
// 人物資料、關節有沒有反折、每個人打每個人打不打得到、防禦規則、電腦對打會不會出錯和勝率。
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import os from 'node:os'; import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
const game = path.join(path.dirname(fileURLToPath(import.meta.url)), '../game'), html = fs.readFileSync(path.join(game, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), box = vm.createContext({ console });
for (const f of files) vm.runInContext(fs.readFileSync(path.join(game, f), 'utf8'), box, { filename: f });
const KAO = box.KAO, R = KAO.roster; let bad = 0; const fail = (...a) => { bad++; console.log('✗', ...a); }, done = s => console.log('・', s);

const rules = () => {
// 人物檔
for (const f of fs.readdirSync(path.join(game, 'roster'))) if (!f.startsWith('_') && !files.includes('roster/' + f)) fail('index.html 沒有載入', f);
for (const c of R) {
  for (const f of Object.values(c.head.img || {})) if (!fs.existsSync(path.join(game, 'assets/heads', f))) fail(c.name, '的頭像不存在', f);
  for (const k of ['skin', 'hair']) if (!/^#[0-9a-f]{6}$/i.test(c.head[k])) fail(c.name, '的', k, '要寫成 #rrggbb'); for (const o of [c.outfit, c.alt]) for (const k of ['top', 'bottom', 'shoes']) if (!/^#[0-9a-f]{6}$/i.test(o[k])) fail(c.name, '的', k, '要寫成 #rrggbb');
}
for (const s of KAO.stages) if (s.home && !KAO.fighter(s.home)) fail('場景', s.name, '的主場寫錯人', s.home);
{ const go = home => { const M = new KAO.Match(R[0], R[1], 7, home), [x, y] = M.f, e = [x.energy, y.energy]; M.phase = 'fight'; M.t = 0; x.x = 1000 - x.m.push; y.x = 1000 + y.m.push; x.bones(); y.bones(); for (let i = 0; i < 40; i++) M.step(i ? {} : { punch: true }, {}); return { e, dmg: y.c.stats.hp - y.hp }; }, a = go(null), b = go(R[0].id);
  if (!(a.dmg > 0) || Math.abs(b.dmg / a.dmg - KAO.HOME.power) > 1e-6) fail('主場的力氣加成不對', a.dmg, b.dmg); if (b.e[0] - a.e[0] !== KAO.HOME.energy || b.e[1] !== a.e[1]) fail('主場的氣不對', a.e, b.e); }
done(`人物 ${R.length} 個、場景 ${KAO.stages.length} 個`);
for (const [n, page, to] of [['設定集', '../docs/game_guide.html', '../game/'], ['動作檢查頁', '../tools/motion/index.html', '../../game/']]) { const t = fs.readFileSync(path.join(game, page), 'utf8'); for (const f of files) if (f !== 'src/main.js' && !t.includes(`"${to}${f}"`)) fail(n + '沒有載入', f); }
// 按鍵不可以撞在一起
const keys = KAO.KEYS.flatMap(k => Object.values(k).flat()); if (new Set(keys).size !== keys.length) fail('兩邊的按鍵重複');
// 關節
for (const [n, p] of [...Object.entries(KAO.POSES), ...Array.from({ length: 40 }, (_, i) => ['走路 ' + i, KAO.walkPose(i / 20, i % 2 > 0)]), ...R.flatMap(c => Object.entries(c.poses).filter(([k, v]) => v !== KAO.POSES[k]).map(([k, v]) => [c.name + ' ' + k, v]))]) { if (p.cross) continue; for (const a of ['af', 'ab']) if (p[a + '2'] < p[a + '1']) fail(n, a, '手肘反折'); for (const l of ['lf', 'lb']) if (p[l + '2'] > p[l + '1']) fail(n, l, '膝蓋反折'); }
done(`姿勢 ${Object.keys(KAO.POSES).length} 個`);

// 走路：踩在地上的腳不可以滑、鞋子不可以插進地板
for (const c of R) for (const dir of ['right', 'left']) {
  const M = new KAO.Match(c, R[0], 3); M.phase = 'fight'; M.t = 0; M.f[0].x = 800; M.f[1].x = 1300; let last, worst = 0;
  for (let t = 0; t < 70; t++) { M.step({ [dir]: true }, {}); const f = M.f[0]; if (t < 12) continue; const now = ['lf', 'lb'].map((l, i) => ({ x: f.k[l][2].x, on: f.pose[i ? 'by' : 'fy'] < 1e-3 })); if (last) now.forEach((q, i) => { if (q.on && last[i].on) worst = Math.max(worst, Math.abs(q.x - last[i].x)); }); last = now; }
  if (worst > 0.5) fail(`${c.name} 走路腳會滑，一格 ${worst.toFixed(1)}`);
}
done('走路腳不滑');

// 直接進到開打，兩個人面對面站好
const arena = (a, b, gap = 4) => { const M = new KAO.Match(a, b, 7); M.phase = 'fight'; M.t = 0; const [x, y] = M.f, d = x.m.push + y.m.push + gap; x.x = 1000 - d / 2; y.x = 1000 + d / 2; x.energy = y.energy = 100; x.bones(); y.bones(); return M; };
const run = (M, n, f1, f2) => { const ev = []; for (let i = 0; i < n; i++) { M.step(f1?.(i) || {}, f2?.(i) || {}); ev.push(...M.events.map(e => ({ ...e }))); } return ev; };
const tap = b => i => i === 0 ? b : {}, low = b => i => i < 3 ? { down: true } : i === 3 ? { down: true, ...b } : { down: true };
const MOVES = { 拳: tap({ punch: true }), 腳: tap({ kick: true }), 蹲拳: low({ punch: true }), 掃腿: low({ kick: true }) }, skills = c => KAO.SLOTS.filter(([id]) => c.moves[id]), typed = id => KAO.typing(id, 18);

// 指令：照鍵盤上真的會有的按法，按完要出對的招。每一段是「按著哪些鍵×幾格」，面向左的自動左右對調
{
  const c = R.find(c => c.moves['623P'] && c.moves['214K'] && c.moves['236K']), KEY = { S: 'down', D: 'right', A: 'left', W: 'up', F: 'punch', G: 'kick' }, WANT = [
    ['下前＋拳，有按到斜的', 'S4 SD3 D3 DF3', '236P'], ['下前＋拳，很慢', 'S12 SD10 D9 DF3', '236P'], ['下前＋拳，很快', 'S1 SD1 DF2', '236P'], ['下、前分開按', 'S4 -3 D3 DF3', '236P'], ['下不放開就按前＋拳', 'S5 SD3 SDF3', '236P'], ['先放開前才按拳', 'S4 D4 -4 F3', '236P'], ['拳早按了一點，前才到', 'S4 SF2 SDF2 DF3', '236P'],
    ['蹲很久再下前', 'S60 SD4 D2 DF3', '236P'], ['往前走一段再下前', 'D30 S4 SD3 D3 DF3', '236P'], ['下前＋腳', 'S4 SD3 D3 DG3', '236K'], ['下後＋拳', 'S4 SA3 A3 AF3', '214P'], ['下後＋腳', 'S4 A3 AG3', '214K'],
    ['前下前＋拳，標準按法', 'D4 S4 SD3 SDF3', '623P'], ['前下前＋拳，沒按斜的', 'D4 -2 S4 -2 D3 DF3', '623P'], ['邊走邊前下前＋拳', 'D40 S4 SD3 SDF3', '623P'],
    ['下前下前＋拳', 'S4 SD2 D3 S3 SD2 D3 DF3', '236236P'], ['下前下前＋拳，沒按斜的', 'S4 D4 S4 D4 DF3', '236236P'], ['下前下前＋拳，第二個下沒放開前', 'S4 SD2 D3 SD4 D3 DF3', '236236P'], ['氣不夠時的大絕招', 'S4 SD2 D3 S3 SD2 D3 DF3', '236P', 50], ['氣不夠時的復原', 'S4 A3 AG3', 'kick', 0],
    ['下前下前＋腳', 'S4 SD2 D3 S3 SD2 D3 DG3', '236236K'], ['下前下前＋腳，沒按斜的', 'S4 D4 S4 D4 DG3', '236236K'], ['氣不夠時的下前下前＋腳', 'S4 SD2 D3 S3 SD2 D3 DG3', '236K', 50],
    ['下前下前＋腳，按腳前方向放開了一格', 'S3 D4 S4 D3 -1 D3 DG3', '236236K'], ['下前＋拳，按拳前方向放開了一下', 'S4 D4 -3 DF3', '236P'], ['往前點兩下再出拳', 'D4 -2 D4 -2 DF3', 'punch'], ['很久以前的下前，又往前走', 'S4 D4 -12 D4 -2 DF3', 'punch'],
    ['站著出拳', '-9 F3', 'punch'], ['走路出拳', 'D30 DF3', 'punch'], ['後退出拳', 'A20 AF3', 'punch'], ['蹲著出拳', 'S20 SF3', 'cpunch'], ['蹲著擋完出掃腿', 'SA20 SAG3', 'sweep'], ['站著擋完、蹲下掃腿', 'A20 SA6 SG3', 'sweep'], ['下前按太久以前', 'S4 D4 -25 F3', 'punch'], ['跳起來不會出絕招', 'S4 SD3 D3 W3 -6 F3', 'apunch'],
  ];
  const go = (keys, dir, energy = 100) => { const M = arena(c, c, 500), f = M.f[0], o = M.f[1]; if (dir < 0) { [f.x, o.x] = [o.x, f.x]; f.dir = -1; o.dir = 1; } f.energy = energy; const L = []; for (const p of keys.split(' ')) { const k = p.replace(/[\d-]/g, ''), r = {}; for (const q of k) r[dir < 0 && 'AD'.includes(q) ? KEY[q === 'A' ? 'D' : 'A'] : KEY[q]] = true; for (let i = +p.match(/\d+/)[0]; i--;) L.push(r); } const got = []; for (let i = 0; i < L.length + 12; i++) { M.step(L[i] || {}, {}); if (f.state === 'attack' && (f.t <= 1 || got.at(-1) !== f.moveId)) got.push(f.moveId); } return got.at(-1) || '沒出招'; };
  for (const [name, keys, want, e] of WANT) for (const dir of [1, -1]) { const g = go(keys, dir, e); if (g !== want) fail(`指令「${name}」（面向${dir > 0 ? '右' : '左'}）應該出 ${want}，結果 ${g}`); }
  // 連續放兩次下前＋拳，不可以變成前下前；自己的飛行道具還在場上時不能再丟
  { const M = arena(c, c, 900), f = M.f[0], seen = [], L = [...KAO.typed('236P'), [{}, 75], ...KAO.typed('236P'), [{}, 20]].flatMap(([r, n]) => Array(n).fill(r)); let most = 0; for (const r of L) { M.step(r, {}); if (f.state === 'attack' && f.t <= 1) seen.push(f.moveId); most = Math.max(most, M.shots.length); } if (most > 1 || seen.some(v => v === '623P')) fail('連放兩次下前＋拳不對', seen.join(), most); }
  // 打中以後接絕招
  { const M = arena(c, R[1]), L = [[{ punch: true }, 3], [{}, 4], ...KAO.typed('236K', 1, 2)].flatMap(([r, n]) => Array(n).fill(r)); if (!run(M, 60, i => L[i] || {}).some(e => e.k === 'hit' && e.combo >= 2)) fail('拳接下前＋腳接不起來'); }
  done(`指令按法 ${WANT.length} 種，左右各試一次`);
}
for (const c of R) { const shots = skills(c).filter(([id]) => c.moves[id].shot && c.moves[id].rank < 4).length, need = c.draft ? 1 : 2; if (shots < need) fail(`${c.name} 的遠程絕招只有 ${shots} 招，至少要 ${need} 招`); }
let n = 0; const reach = {};
for (const a of R) for (const b of R) for (const [name, act] of [...Object.entries(MOVES), ...skills(a).filter(([id]) => a.moves[id].dmg).map(([id, key]) => [key, typed(id)])]) {
  n++; if (!run(arena(a, b), 130, act).some(e => e.k === 'hit' && e.by === 0)) fail(`${a.name} 貼身用${name}打不到 ${b.name}`);
  if (name === '拳' || name === '腳') { let g = 0; while (g < 200 && run(arena(a, b, g), 40, act).some(e => e.k === 'hit')) g += 4; (reach[a.name] ??= {})[name + '→' + b.name] = g; }
}
done(`貼身打擊 ${n} 種組合`); console.table(reach);
// 「復原」的招式：回到 2.5 秒前的位置、補回一部分血
for (const a of R) for (const [id] of skills(a).filter(([id]) => a.moves[id].use === 'undo')) { const M = arena(a, R[1], 200), f = M.f[0], x0 = f.x; run(M, 30); f.hp -= 30; run(M, 60, () => ({ left: true })); const x1 = f.x, hp = f.hp; run(M, 50, KAO.typing(id, 8)); if (!(f.hp > hp) || f.hp > hp + 30 || Math.abs(f.x - x0) > 20 || Math.abs(x1 - x0) < 60) fail(`${a.name} 復原不對：血 ${hp}→${f.hp}、位置 ${x0}→${x1}→${f.x}`); }
// 喊「開打！」的時候先搓方向：開打後才按拳腳就要出絕招；開打前就按的拳腳不算
for (const side of [0, 1]) for (let at = 104; at <= 122; at++) { const c = KAO.fighter('juju'), M = new KAO.Match(c, c, 1), k = KAO.typing('236P', at, side ? -1 : 1), seen = []; for (let i = 0; i < 150; i++) { M.step(...(side ? [{}, k(i)] : [k(i), {}])); const f = M.f[side]; if (f.state === 'attack' && f.t <= 1) seen.push(f.moveId); } if (seen[0] !== (at > 109 ? '236P' : undefined)) fail(`${side + 1}P 在開打前後第 ${at - 109} 格按下前＋拳，出了 ${seen.join() || '沒東西'}`); }
// 蓋火鍋：把飛過來的東西拍掉，自己不會受傷
{ const a = KAO.fighter('juju'); for (const b of R) { const M = arena(a, b, 300), k = KAO.typing('236P', 10, -1); let t0 = 0, shot = false, hurt = false; for (let i = 0, go; i < 130; i++) { const s = M.shots.find(s => s.side === 1); if (s && !go && s.x - M.f[0].x < 190) { t0 = i; go = KAO.typing('623P', 6, 1, 2); } M.step(go ? go(i - t0) : {}, k(i)); shot ||= !!s; hurt ||= M.events.some(e => e.k === 'hit' && e.by === 1); } if (!shot || hurt || M.shots.some(s => s.side === 1)) fail(`蓋火鍋拍不掉 ${b.name} 的飛行道具`); } }
// 拋到頭上砸下來的：不管多遠、哪一邊都打得到一下、會倒地；站著蹲著都擋得住；算準時間往前跳躲得掉；快沒血時算一次 K.O.
for (const a of R) for (const b of R) for (const [id] of skills(a).filter(([id]) => a.moves[id].shot?.lob)) {
  const mv = a.moves[id], of = (e, k) => e.filter(x => x.k === k), at = typed(id), N = 200, end = 18 + mv.s + mv.shot.at + mv.shot.lob;
  for (const g of [4, 120, 300, 700]) {
    const M = arena(a, b, g), e = run(M, N, at), h = of(e, 'hit'); if (h.length !== 1 || of(e, 'fall').length !== 1 || h[0].dmg < 24 * a.stats.power || h[0].dmg > 36 * a.stats.power) fail(`${a.name} ${mv.name} 打 ${b.name}（距離 ${g}）應該打中一下、倒地、傷害 24～36，結果 ${h.map(x => x.dmg.toFixed(1)).join() || '沒打到'}`); if (M.shots.length || M.f[0].state !== 'idle') fail(`${a.name} ${mv.name} 打完沒有收乾淨：${M.f[0].state}`);
    for (const low of [false, true]) { const r = run(arena(a, b, g), N, at, i => i < 16 ? {} : { right: true, down: low }); if (of(r, 'hit').length || of(r, 'guard').length !== 1) fail(`${b.name} ${low ? '蹲' : '站'}著擋 ${a.name} 的 ${mv.name}（距離 ${g}）不對`); }
  }
  { const M = arena(b, a, 200), r = run(M, N, null, KAO.typing(id, 18, -1)); if (of(r, 'hit').length !== 1) fail(`${a.name} 在右邊用 ${mv.name} 打不到 ${b.name}`); }
  { let ok = 0; for (let w = end - 34; w < end; w += 2) ok += !of(run(arena(a, b, 420), N, at, i => i >= w && i < w + 3 ? { up: true, left: true } : {}), 'hit').length; if (!ok) fail(`${b.name} 怎麼跳都躲不掉 ${a.name} 的 ${mv.name}`); }
  { const M = arena(a, b, 60); M.f[1].hp = 12; const e = run(M, N, at); if (of(e, 'ko').length !== 1 || M.f[0].wins !== 1 || M.f[1].wins) fail(`${a.name} ${mv.name} 打倒 ${b.name} 的結果不對`); }
}
// 定住（石化）：碰到就停在原地、不扣血、按什麼都沒反應、時間到會動；跳到一半停在空中；被打到馬上解開；擋得住；定住時不能再定一次
for (const a of R) for (const b of R) for (const [id] of skills(a).filter(([id]) => a.moves[id].freeze)) {
  const mv = a.moves[id], at = typed(id), say = (ok, t) => ok || fail(`${a.name} ${mv.name} 對 ${b.name}：${t}`), go = (M, n, f2) => run(M, n, at, f2), fly = mv.shot ? 30 : 0;   // 用飛的要等它飛到
  for (const g of [4, 120, 240]) { const M = arena(a, b, g), o = M.f[1], e = []; for (let i = 0; i < 18 + mv.s + 6 + fly && !o.pause; i++) { M.step(at(i), {}); e.push(...M.events.map(v => ({ ...v }))); } const x = o.x; say(e.filter(v => v.k === 'pause' || v.k === 'stone').length === 1 && o.pause > 0, `距離 ${g} 沒定住`); run(M, mv.freeze - 8, null, i => ({ left: true, punch: i % 6 < 3 })); say(o.x === x && o.state !== 'attack' && o.hp === b.stats.hp, `距離 ${g} 定住時還會動或扣血`); M.f[0].x = 200; run(M, 40, null, () => ({ left: true })); say(!o.pause && o.x !== x, '時間到沒有解開'); }
  { const e = go(arena(a, b, 120), 70, i => i < 16 ? {} : { right: true }); say(e.some(v => v.k === 'guard') && !e.some(v => v.k === 'pause' || v.k === 'stone'), '應該擋得住'); }
  if (mv.shot) { let ok = false; for (let w = 24; w < 60 && !ok; w++) { const e = go(arena(a, b, 240), 110, i => i >= w && i < w + 3 ? { up: true } : {}); ok = !e.some(v => v.k === 'stone'); } say(ok, '怎麼跳都躲不掉'); }
  else { let ok = false; for (let w = 18; w < 34 && !ok; w++) { const M = arena(a, b, 120), o = M.f[1]; go(M, 90, i => i >= w && i < w + 3 ? { up: true } : {}); const N = arena(a, b, 120); let y = 0; for (let i = 0; i < 90; i++) { N.step(at(i), i >= w && i < w + 3 ? { up: true } : {}); const p = N.f[1]; if (p.pause > 20 && p.y < 0) { if (y && y !== p.y) fail(`${b.name} 在空中被定住還會掉下來`); y = p.y; ok = true; } } } say(ok, '跳起來時照不到'); }
  { const M = arena(a, b, 30); go(M, 18 + mv.s + 22 + (fly && 2)); const e = run(M, 14, tap({ punch: true })); say(e.some(v => v.k === 'hit') && !M.f[1].pause, '定住時打不到，或打到沒解開'); }
  { const M = arena(a, b, 120); go(M, 18 + mv.s + 8 + (fly && 12)); const left = M.f[1].pause; M.f[1].pause = 200; M.f[0].energy = 100; M.f[0].go('idle'); M.shots = []; const e = run(M, 60, at); say(left > 0 && !e.some(v => v.k === 'pause' || v.k === 'stone'), '定住時又被定了一次'); }
}
// 暫停鈕：圈圈裡的人和他丟出來的東西都停住（跳到一半也停），擋不住；圈圈外面沒事；時間到接著動；被打到馬上會動
for (const a of R) for (const b of R) for (const [id] of skills(a).filter(([id]) => a.moves[id].hold)) {
  const mv = a.moves[id], at = typed(id), say = (ok, t) => ok || fail(`${a.name} ${mv.name} 對 ${b.name}：${t}`), on = 18 + mv.s + 3;
  for (const f2 of [null, () => ({ right: true }), i => i > 18 && i < 22 ? { up: true } : {}]) { const M = arena(a, b, 120), o = M.f[1]; run(M, on, at, f2); const { x, y } = o; say(o.pause > 0, '沒停住'); run(M, mv.hold - 10, null, () => ({ left: true, punch: true })); say(o.x === x && o.y === y && o.hp === b.stats.hp, '停住時還會動或扣血'); M.f[0].x = 200; run(M, 50, null, () => ({ right: true })); say(!o.pause && o.x !== x, '時間到沒有解開'); }
  { const M = arena(a, b, mv.range + 60); run(M, on, at); say(!M.f[1].pause, '圈圈外面也停住了'); }
  { const M = arena(a, b, 20); run(M, on + 16, at); const e = run(M, 14, tap({ punch: true })); say(e.some(v => v.k === 'hit') && !M.f[1].pause, '停住時打不到，或打到沒解開'); }
  { const M = arena(a, b, 150), k = KAO.typing('236P', 9, -1); let held = false; for (let i = 0; i < 60; i++) { M.step(at(i), k(i)); const s = M.shots.find(s => s.side === 1 && s.hold > 2); if (s) { held = true; const x = s.x; M.step({}, {}); say(s.x === x, '飛行道具停住時還在動'); break; } } if (KAO.STAGE && b.moves['236P'].s < 20) say(held, '飛行道具沒停住'); }
}
// 雷達：充飽才會閃、閃掉不扣血、用掉要重新充；自己有擋就不用；大絕招閃不掉；跳起來不會閃；充電中照樣被打
for (const a of R.filter(c => c.radar)) for (const b of R) {
  const say = (ok, t) => ok || fail(`${a.name} ${a.radar.name} 對 ${b.name}：${t}`), hit = e => e.some(v => v.k === 'hit' && v.by === 1), dodge = e => e.some(v => v.k === 'radar'), set = (gap, full = true) => { const M = arena(a, b, gap); M.f[0].radar = full ? a.radar.cd : 0; return M; }, punch = tap({ punch: true });
  { const M = set(4), e = run(M, 30, null, punch); say(dodge(e) && !hit(e) && M.f[0].hp === a.stats.hp && M.f[0].radar < 40, '沒有閃開拳'); M.f[0].x = M.f[1].x - a.body.cm * 0 - 120; M.f[1].go('idle'); say(hit(run(M, 40, null, i => i < 20 ? { left: true } : i === 20 ? { punch: true } : {})), '用掉以後還在閃'); }
  { const e = run(set(4, false), 30, null, punch); say(!dodge(e) && hit(e), '還沒充飽就閃了'); } { const e = run(set(4), 30, () => ({ left: true }), punch); say(!dodge(e) && !hit(e), '有擋的時候不該用掉雷達'); }
  for (const id of ['236236P', '236236K']) if (b.moves[id]) say(hit(run(set(20), 200, null, KAO.typing(id, 18, -1))), `閃掉了大絕招 ${b.moves[id].name}`);
}
// 從天上掉下來的：站著不動、一直走都打得到神諭；預知後馬上改走另一邊就躲掉、擋得住
for (const a of R) for (const b of R) for (const [id] of skills(a).filter(([id]) => a.moves[id].shot?.sky)) {
  const mv = a.moves[id], w = mv.shot, at = typed(id), say = (ok, t) => ok || fail(`${a.name} ${mv.name} 對 ${b.name}：${t}`), N = 30 + mv.s + (w.fan?.length || 0) * (w.each || 0) + w.lead + w.life, hits = (g, f2) => { const M = arena(a, b, g); M.f[0].x = 700; M.f[1].x = 700 + a.stats.hp * 0 + M.f[0].m.push + M.f[1].m.push + g; M.f.forEach(f => f.bones()); const e = run(M, N, at, f2); say(!M.shots.length, '沒有收掉'); return e; }, n = e => e.filter(v => v.k === 'hit').length;
  const still = i => i < 16 ? {} : { right: true, down: true };
  for (const g of [4, 150, 300]) say(n(hits(g)) === (w.fan?.length || 1), `距離 ${g} 站著不動只打到 ${n(hits(g))} 下`);
  { const r = run((() => { const M = arena(a, b, 200); M.f[1].x = KAO.STAGE - 62; M.f[0].x = M.f[1].x - 320; return M; })(), N, at, still); say(!n(r) && r.some(v => v.k === 'guard'), '擋不住'); }
  if (w.foresee) { say(n(hits(360, () => ({ left: true }))) === 1, '往前走沒有預測到'); say(hits(120, () => ({ right: true })).some(v => v.k === 'hit' || v.k === 'guard'), '往後退沒有預測到（後退快被打到時會自動擋）'); say(!n(hits(300, i => ({ [i < 18 + mv.s ? 'right' : 'left']: true }))), '臨時改方向應該躲得掉'); }
}
{ const a = R[0]; { const go = boost => { const M = arena(a, R[0]); M.f[0].boost = boost; run(M, 30, tap({ punch: true })); return R[0].stats.hp - M.f[1].hp; }; if (Math.abs(go(300) / go(0) - KAO.BOOST) > 1e-6) fail('攻擊力提升不對'); } }
// 噓：不扣血、愣一下；時間內按絕招只會出拳腳、拳腳照樣能打，時間到就恢復；擋得住；電腦被噓了不會一直空按
for (const a of R) for (const b of R) for (const [id] of skills(a).filter(([id]) => a.moves[id].hush)) {
  const mv = a.moves[id], at = typed(id), say = (ok, t) => ok || fail(`${a.name} ${mv.name} 對 ${b.name}：${t}`);
  for (const g of [4, 120]) {
    const M = arena(a, b, g), o = M.f[1], e = run(M, 18 + mv.s + 6, at); say(e.filter(v => v.k === 'hush').length === 1 && o.hush > 0 && o.state === 'hurt' && o.hp === b.stats.hp, `距離 ${g} 沒噓到，或扣了血`);
    M.f[0].x = 400; run(M, 24); const k = KAO.typing('236P', 10, -1), seen = []; for (let i = 0; i < 40; i++) { M.step({}, k(i)); if (o.state === 'attack' && o.t <= 1) seen.push(o.moveId); } say(seen[0] === 'punch', `被噓的時候按下前＋拳，出了 ${seen}`);
    run(M, mv.hush); const k2 = KAO.typing('236P', 10, -1); let back = ''; for (let i = 0; i < 20; i++) { M.step({}, k2(i)); if (o.state === 'attack' && o.t <= 1) back = o.moveId; } say(!o.hush && back === '236P', `時間到還是放不出絕招：${back}`);
  }
  { const M = arena(a, b, 90), e = run(M, 70, at, i => i < 16 ? {} : { right: true }); say(e.some(v => v.k === 'guard') && !M.f[1].hush, '應該擋得住'); }
}
// 查帳：不扣血，對手少多少氣自己就多多少，對手沒氣就拿不到；擋得住。算總帳：血越少打越痛。從地下跳起來的：站著不動打得滿、擋得住、走開就躲掉、收乾淨
for (const a of R) for (const b of R) for (const [id] of skills(a)) {
  const mv = a.moves[id], at = typed(id), say = (ok, t) => ok || fail(`${a.name} ${mv.name} 對 ${b.name}：${t}`), hits = e => e.filter(v => v.k === 'hit').length, still = i => i < 16 ? {} : { right: true };
  if (mv.tax) for (const g of [4, 120]) for (const [has, guard] of [[100, 0], [12, 0], [0, 0], [100, 1]]) {
    const M = arena(a, b, g), [f, o] = M.f; f.energy = 40; o.energy = has; const e = run(M, 70, at, guard ? still : null), n = guard ? 0 : Math.min(has, mv.tax), got = e.filter(v => v.k === 'tax');
    say(got.length === (guard ? 0 : 1) && o.hp === b.stats.hp, `距離 ${g}、${has} 氣、${guard ? '有擋' : '沒擋'}：查到 ${got.length} 次`); if (guard) say(e.some(v => v.k === 'guard') && o.energy >= has, '擋住了氣還是被拿走'); else say(o.energy === has - n && f.energy === 40 - mv.cost + n, `氣不對：自己 ${f.energy}、對手 ${o.energy}`);
  }
  if (mv.bill) { const go = k => { const M = arena(a, b, 40); M.f[0].hp = a.stats.hp * k; const e = run(M, 110, at); return e.find(v => v.k === 'hit')?.dmg; }, hi = go(1), lo = go(0.25); say(Math.abs(lo / hi - (mv.dmg + mv.bill * 0.75) / mv.dmg) < 0.02, `血滿打 ${hi}、剩四分之一打 ${lo}`); }
  if (mv.shot?.dive) for (const g of [4, 150, 300]) {
    const M = arena(a, b, g), e = run(M, 210, at); say(hits(e) === mv.shot.hits && e.some(v => v.k === 'fall'), `距離 ${g} 只打到 ${hits(e)} 下`); say(!M.shots.length && M.f[0].state === 'idle', '打完沒有收乾淨');
    const r = run(arena(a, b, g), 210, at, still); say(!hits(r), `距離 ${g} 擋不住`); say(!hits(run(arena(a, b, g), 210, at, i => ({ right: i > 40 }))), `距離 ${g} 後退躲不掉`);
  }
}
// 會飛回來的：站著不動去和回各打一下、飛回手上就收掉。往兩邊打的：對手在背後也打得到、往外推。從背後衝出來的：自己貼著牆也打得到
for (const a of R) for (const b of R) for (const [id] of skills(a)) {
  const mv = a.moves[id], at = typed(id), side = g => { const M = arena(a, b, g), d = M.f[1].x - M.f[0].x; M.f[0].x = 62; M.f[1].x = 62 + d; M.f.forEach(f => f.bones()); return M; };
  if (mv.shot?.turn) { const M = arena(a, b, 120), e = run(M, 170, at).filter(v => v.k === 'hit'); if (e.length !== 2) fail(`${a.name} ${mv.name} 對 ${b.name} 應該來回各打一下，結果 ${e.length} 下`); const N = arena(a, b, 800); let far = 0; for (let i = 0; i < 170; i++) { N.step(at(i), {}); for (const s of N.shots) far = Math.max(far, s.x - N.f[0].x); } if (N.shots.length || far < 220 || far > 420) fail(`${a.name} ${mv.name} 沒有飛回來，最遠 ${far.toFixed(0)}`); }
  if (mv.around) for (const back of [false, true]) { const M = arena(a, b, 60), [f, o] = M.f; let hit = 0, vx = 0; for (let i = 0; i < 120; i++) { M.step(at(i), {}); if (back && i === 22) o.x = f.x - (o.x - f.x); if (M.events.some(e => e.k === 'hit')) { hit++; vx = o.vx; } } if (hit !== 1 || Math.sign(vx) !== (back ? -1 : 1)) fail(`${a.name} ${mv.name} 打${back ? '背後' : '前面'}的 ${b.name} 不對：${hit} 下、往 ${vx}`); }
  if (mv.shot?.back) for (const g of [4, 200]) { const e = run(side(g), 190, at).filter(v => v.k === 'hit'); if (e.length < mv.shot.hits) fail(`${a.name} 貼牆用 ${mv.name}（距離 ${g}）只打到 ${b.name} ${e.length} 下`); }
}
// 一次丟好幾個的：貼身每個都打得到、不同距離至少中一個、掉到地上就收掉。從背後噴一長條的：遠近都打滿、擋得住、背後打不到、會把飛過來的東西燒掉（貼著地飛的會從火下面鑽過去）。留在原地的雲：對手後來才走進去也會被打、時間到會消失。
// 扮鬼臉：做完加氣、被打斷就沒有。轉身的招式：做完要轉回來
for (const a of R) for (const b of R) for (const [id] of skills(a)) {
  const mv = a.moves[id], w = mv.shot, at = typed(id), say = (ok, t) => ok || fail(`${a.name} ${mv.name} 對 ${b.name}：${t}`), hits = e => e.filter(v => v.k === 'hit').length, still = i => i < 16 ? {} : { right: true };
  if (w?.fan && !w.sky) { const N = 120 + (w.each ? w.fan.length * 15 : 0); say(hits(run(arena(a, b, 4), N, at)) === w.fan.length, '貼身沒有每個都打到'); for (const g of [60, 120, 180]) { const M = arena(a, b, g); say(hits(run(M, N + 10, at)) >= 1, `距離 ${g} 一個都沒打到`); say(!M.shots.length, '沒有收掉'); } }
  if (w?.beam) {
    for (const g of [4, 150, 300]) { const M = arena(a, b, g), e = run(M, 190, at); say(hits(e) === w.hits && e.some(v => v.k === 'fall'), `距離 ${g} 只打到 ${hits(e)} 下`); say(!M.shots.length && M.f[0].state === 'idle', '打完沒有收乾淨'); const r = run(arena(a, b, g), 190, at, still); say(!hits(r) && r.some(v => v.k === 'guard'), `距離 ${g} 擋不住`); }
    { const M = arena(a, b, 60), [f, o] = M.f; let n = 0; for (let i = 0; i < 190; i++) { M.step(at(i), {}); if (i === 22) o.x = f.x - (o.x - f.x); n += M.events.filter(v => v.k === 'hit').length; } say(!n, '站到背後還是被打到'); }
    { const M = arena(a, b, 360), k = KAO.typing('236P', 52, -1); let seen = false, left = true; for (let i = 0; i < 140; i++) { M.step(at(i), k(i)); const s = M.shots.find(s => s.side === 1); seen ||= !!s || M.events.some(e => e.k === 'guard'); left = !!s && s.y < -60; if (s && s.y > -60) break; if (M.events.some(e => e.k === 'hit' && e.by === 1)) say(false, '火擋不住飛過來的東西'); } say(seen && !left, '飛過來的東西沒有燒掉'); }
  }
  if (w?.life && !w.beam && !w.sky) {
    for (const g of [4, 60]) { const e = run(arena(a, b, g), 230, at); say(hits(e) >= 4, `距離 ${g} 只打到 ${hits(e)} 下`); const r = run(arena(a, b, g), 230, at, still); say(!hits(r) && r.some(v => v.k === 'guard'), `距離 ${g} 擋不住`); }
    { const M = arena(a, b, 420); run(M, 90, at); say(M.shots.length === 1, '沒有留在場上'); const e = run(M, 60, null, () => ({ left: true })); say(hits(e) >= 1, '走進去沒有被打到'); } { const M = arena(a, b, 800); run(M, 40 + mv.s + w.life, at); say(!M.shots.length, '時間到沒有消失'); }
  }
  if (mv.spin) { const M = arena(a, b, 300), f = M.f[0]; let back = false; for (let i = 0; i < 120; i++) { M.step(at(i), {}); back ||= f.k.dir === -f.dir; } say(back && f.k.dir === f.dir && f.state === 'idle', '沒有轉過去，或沒有轉回來'); }
  if (mv.use === 'taunt') { const M = arena(a, b, 300), f = M.f[0]; f.energy = 20; run(M, 90, at); say(f.energy === 35, `加氣不對：20 → ${f.energy}`); const N = arena(a, b, 4), p = N.f[0]; p.energy = 20; const e = run(N, 60, at, i => i >= 24 && i < 27 ? { punch: true } : {}); say(hits(e) && !e.some(v => v.k === 'taunt'), '被打到還是加了氣'); }
}
// 跳起來往前踢，從幾個距離試，至少要有一個打得到
for (const a of R) for (const b of R) { let ok = false; for (let g = 40; g <= 240 && !ok; g += 20) for (let w = 16; w <= 30 && !ok; w += 2) ok = run(arena(a, b, g), 60, i => i < 3 ? { up: true, right: true } : i === w ? { kick: true } : {}).some(e => e.k === 'hit'); if (!ok) fail(`${a.name} 跳踢打不到 ${b.name}`); }
// 防禦：中段站著蹲著都擋得住、掃腿要蹲著擋、跳踢要站著擋
for (const a of R) for (const b of R) {
  const st = () => ({ right: true }), cr = () => ({ right: true, down: true }), res = (act, g) => { const e = run(arena(a, b), 80, act, g); return e.some(x => x.k === 'hit') ? 'hit' : e.some(x => x.k === 'guard') ? 'guard' : '沒碰到'; };
  for (const [name, g, want, act] of [['拳', st, 'guard'], ['腳', st, 'guard'], ['掃腿', st, 'hit'], ['掃腿', cr, 'guard'], ...skills(a).filter(([id]) => a.moves[id].dmg && a.moves[id].rank < 4).map(([id, key]) => [key, st, 'guard', typed(id)])]) { const r = res(act || MOVES[name], act ? i => i < 16 ? {} : g() : g); if (r !== want) fail(`${a.name} ${name} 打 ${b.name}（${g === st ? '站' : '蹲'}擋）應該 ${want}，結果 ${r}`); }
}
{ const [a, b] = R, jump = g => { let out = new Set(); for (let d = 40; d <= 200; d += 20) for (let w = 18; w <= 28; w += 2) { const e = run(arena(a, b, d), 50, i => i < 3 ? { up: true, right: true } : i === w ? { kick: true } : {}, g); for (const x of e) if (x.k === 'hit' || x.k === 'guard') out.add(x.k); } return [...out].join(); };
  if (jump(() => ({ right: true })) !== 'guard') fail('站著擋不住跳踢'); if (jump(() => ({ right: true, down: true })) !== 'hit') fail('蹲著不該擋住跳踢'); }
done('防禦規則');
};

// 電腦對電腦：每一對打幾場，看會不會卡住、飛出去，順便看強弱
const play = (a, b, seed, lv = 1) => {
  const M = new KAO.Match(a, b, seed), A = [new KAO.Ai(0, lv), new KAO.Ai(1, lv)], o = { a: a.name, b: b.name, f: 0, sum: 0, longest: 0, kos: 0 };
  while (M.phase !== 'done') {
    M.step(A[0].raw(M), A[1].raw(M)); if (++o.f > 60 * 60 * 8) { fail(`${a.name} 對 ${b.name}（${seed}）打不完`); break; }
    for (const p of M.f) {
      o.sum += p.x * 3 + p.hp; o.longest = Math.max(o.longest, p.combo);
      if (!Number.isFinite(p.x + p.y + p.hp + p.energy + p.k.head.x)) { fail('數值壞掉', p.c.name, p.state); return o; }
      if (p.x < 59 || p.x > KAO.STAGE - 59 || p.y > 0) { fail(`跑出場地 ${p.c.name} ${p.state} ${p.x} ${p.y}（${a.name} 對 ${b.name}，種子 ${seed}）`); return o; }
    }
    if (M.events.some(e => e.k === 'ko')) o.kos++;
  }
  return { ...o, winner: M.winner };
};
const jobs = n => R.flatMap(a => R.flatMap(b => Array.from({ length: n }, (_, i) => [a, b, (i + 1) * 101])));

if (isMainThread) {
  const N = +(process.argv[2] || 12), W = Math.max(1, Math.min(4, os.cpus().length >> 1)), t0 = Date.now(), all = [];
  const parts = Array.from({ length: W }, (_, i) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { i, W, N } }).on('message', m => { bad += m.bad; all.push(...m.out); }).on('error', no).on('exit', ok)));
  rules(); await Promise.all(parts);
  if (all.length !== jobs(N).length) fail(`只跑完 ${all.length} 場`);
  const x = play(R[0], R[1], 5), y = play(R[0], R[1], 5); if (x.sum !== y.sum) fail('同一個種子打出不同結果');
  const win = {}; for (const r of all) if (r.a !== r.b) [r.a, r.b].forEach((n, i) => { const w = win[n] ??= { 場數: 0, 贏: 0 }; w.場數++; if (r.winner === i) w.贏++; }); for (const w of Object.values(win)) w.勝率 = Math.round(w.贏 / w.場數 * 100) + '%';
  const sum = k => all.reduce((s, r) => s + r[k], 0);
  done(`電腦對打 ${all.length} 場，平均 ${(sum('f') / all.length / 60).toFixed(0)} 秒一場，K.O. ${sum('kos')} 次，最長 ${Math.max(...all.map(r => r.longest))} 連擊`); console.table(win);
  console.log(bad ? `有 ${bad} 個問題` : '全部通過', `（${((Date.now() - t0) / 1000).toFixed(1)} 秒）`); process.exit(bad ? 1 : 0);
} else { const { i, W, N } = workerData, out = jobs(N).filter((_, n) => n % W === i).map(j => play(...j)); parentPort.postMessage({ bad, out }); }

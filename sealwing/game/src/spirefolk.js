// 塔裡的人和機關：巡邏的信徒、妖精迷宮、石板、可以熄掉的火盆、字母地板。照原作影片 13～15 的規則重做
// g.done：gold 看過一樓的金門、maze7 走完迷宮、gal 在欄杆後面打完了、dark 火盆全部熄掉了、gems 大家都醒了、word 字母地板走過了
import * as THREE from 'three';
import { say, toast, wait, fade, turn, look, walk, shake } from './director.js';
import { sfx } from './audio.js';
import { burst } from './fx.js';
import { Folk } from './world.js';
import { kit, once } from './sebfolk.js';
import { WORD, PATH, tileAt, tileXZ } from './spiredata.js';
import { fairy } from './sebis.js';

// 一群信徒：跪著或站著，只是場景裡的人，不能講話。y：站在多低的地方
export { RITE } from './spiredata.js';
export function flock(g, m, L, { kneel, dark, dir = 'up', y, who = 'zeal' } = {}) { return L.map(([x, z, d]) => { const a = new Folk(m.scene, g.folkImg, who, x, z, y === undefined ? m.height : () => y); a.dir = d || dir; if (kneel) a.kneel(true); if (dark) a.mesh.material.color.set(0x6a6478); a.sync(0); if (y !== undefined) a.place(); a.out = () => { a.mesh.removeFromParent(); a.shadow.removeFromParent(); const f = m.folk || [], i = f.indexOf(a); if (i >= 0) f.splice(i, 1); }; return Object.assign(a, { npc: who, fixed: true, home: [x, z], map: m }); }); }
// 浮在半空中的卡莉蓮恩：show(0～1) 慢慢出現；by(往旁邊多遠)：對話框放在她旁邊，不蓋到她
export function kalis(g, m, x, y, z, h = 3.7) { const q = g.props.kal, c = new THREE.Mesh(new THREE.PlaneGeometry(h * q.w / q.h, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map: q.tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); c.rotation.x = -.35; c.position.set(x, y, z); c.renderOrder = 6; m.scene.add(c); let on = true; (async () => { while (on) { const t = performance.now() / 1000; c.position.y = y + Math.sin(t * 1.1) * .12; await wait(.016); } })(); return { x, z, mesh: c, by: (dx, up = .5) => ({ x: x + dx, z, tall: 0, notail: true, mesh: { position: { y: y + h * up }, visible: true } }), show(k) { c.material.opacity = .95 * k; }, out() { on = false; c.removeFromParent(); } }; }
const HEY = () => '……外人！\n聖殿裡\n有外人！';
const zeal = (g, k, x0, z0, x1, z1, foes) => g.guard(k, x0, z0, { who: 'zeal', name: '信徒', path: [[x0, z0], [x1, z1]], foes, sees: 4.2, road: HEY });

export function inspire(g, k) {
  const C = (n, x = 'cultb') => Array(n).fill(x);
  if (k === 't2') { zeal(g, 't2', -8, .2, 2, .2, C(2)); zeal(g, 't2', 14, -.4, 5, .6, C(3)); }
  if (k === 'tbook') zeal(g, 'tbook', 4, -1.0, -1.4, -1.0, C(3));
  if (k === 'u1') { zeal(g, 'u1', -3, .2, 6, .2, C(3)); if (g.era > 45) zeal(g, 'u1', 15, .4, 9, .4, ['cultb', 'quad', 'cultb']); }
  if (k === 'uhall' && g.era === 48) { zeal(g, 'uhall', -.6, .2, 4, .2, C(3)); zeal(g, 'uhall', 11, .4, 7, -.4, ['cultb', 'quad', 'cultb', 'quad']); }
  if (k === 'ufire') { if (!g.done.dark) { zeal(g, 'ufire', -1.4, -3.4 + 5, 8, -.2, C(3)); zeal(g, 'ufire', 4.6, -3.2, -4.6, -3.2 + 2.6, ['quad', 'cultb', 'quad']); } bowls(g); }
  if (k === 'vk' && g.era === 50 && !g.done.kris50) zeal(g, 'vk', -4, .2, 3, .2, C(4));
  if (k === 'maze') fairies(g);
}

// ── 妖精迷宮：每間房間三隻妖精各指一個方向，正確的是沒有人說的那一個。走錯就回到第一間
const NAME = { up: '上面', down: '下面', left: '左邊', right: '右邊' }, WAY = ['right', 'up', 'left', 'left', 'up', 'right', 'up'], FROM = { right: [-3.4, 0], left: [3.4, 0], up: [0, 2.7], down: [0, -2.6] };
const LINES = [w => `正在找路的\n流浪者們！\n往${w}\n走吧。`, w => `我的朋友\n都在說謊。\n要走${w}喔。`, w => `正在迷路的\n流浪者們！\n路\n就在${w}。`];
function sprite(g, m, x, z, text) { const b = fairy(m, g.pics.mfairy, x, z, .55, x > 0, .95), a = { x, z, tall: 1.5, mesh: b.mesh, shadow: new THREE.Object3D(), npc: 'fairy', dir: 'down', dir0: 'down', fixed: true, home: [x, z], idle() { }, sync() { }, face() { }, map: m, talk: async () => { sfx('wisp'); await say(a, '妖精', text); } }; (m.folk ||= []).push(a); return a; }
function fairies(g) { const n = g.maze0 || 0, m = g.maze, L = ['up', 'down', 'left', 'right'].filter(d => d !== WAY[n]), at = [[-1.7, -1.4], [1.7, -1.4], [0, .3]]; for (const b of [...m.more.fly]) b.out(); if (n >= WAY.length) return; L.forEach((d, i) => sprite(g, m, ...at[i], LINES[(i + n) % 3](NAME[d]))); }
export async function turnTo(g, e) {
  const n = g.maze0 || 0, { C_, D_, P_, A_, all } = kit(g), d = e.id; g.maze.filled = null; e.to = 'maze'; e.at = FROM[d]; e.dir = d;
  if (d === 'down' && !n) { e.to = 't2'; e.at = [17.0, 0]; e.dir = 'left'; return true; }
  if (d !== WAY[n]) { g.maze0 = 0; sfx('wisp'); toast('妖精的笑聲……好像又回到一開始的房間了。', 2.6); return true; }
  if (!n && all() && once(g, 'maze1')) { g.emote(g.cl, '?'); await C_('多倫？\n你怎麼\n走這邊？', 'calm'); await C_('沒有一個妖精\n叫你\n走這裡吧？', 'worry'); await D_('我只是……\n不相信\n牠們說的話。', 'calm'); await C_('什麼跟什麼嘛。', 'annoyed'); }
  g.maze0 = n + 1; sfx('ok'); if (n + 1 < WAY.length) return true;
  e.to = 'tbook'; e.at = [-6.2, 0]; e.dir = 'right'; if (all() && once(g, 'maze7')) { g.emote(g.pa, '!'); await P_('啊！\n我懂了！\n果然是\n這樣！', 'smile'); await C_('什麼？\n派蒂亞？', 'calm'); await P_('還記得\n馬克斯的\n那本預言嗎？', 'calm'); await P_('「不走\n沒有指示的路，\n就會失去朋友」……\n就是說，\n要走\n沒有人說的路！', 'smile'); g.emote(g.du, '!'); g.emote(g.al, '!'); await C_('多倫！\n你是記得\n那句預言，\n才走這邊的？', 'shock'); await D_('咦？\n……啊，\n那當然啊。', 'smile'); await C_('……聽起來\n不太可靠。', 'worry'); await P_('他一定是\n隨便走的。', 'grin'); await D_('你們\n在想什麼。\n走了啦。', 'annoyed'); } return true;
}

// ── 石板
const V = { vstar: ['「看得見的街道，\n看不見的地方。」', '「同一個空間，\n同一個時間，\n只是看不見，\n也摸不到。」', '「你在找的人，\n會逃到那裡去。」', '「跟著\n你的神的名字走，\n路就會打開。」'], u1: ['「經過七位王，\n卡莉蓮恩的時代\n就會來臨。」', '「在失去光明的\n光彩的時候，\n就會展開\n你的路。」', '「可是\n來到這裡的\n如果不是同伴，\n同伴\n也會拒絕他。」'], uhall: ['「兩把劍\n一起上路，\n重逢的時候\n變成四把。」', '「在旅程\n結束以前，\n依然是\n四把。」'], vk: ['「在你眼前\n展開的，\n是四個海、四座山、\n四個方向。」', '「不要回頭，\n也不要\n再猶豫。」', '「一直往前走，\n路就會打開。」'], vburn: ['「帶著這個預言的人\n會來到這裡。」', '「他們正在找的人\n會回來。\n另外一個\n就會消失。」', '「那個時候，\n愛利思娜\n最後的預言\n就會實現。」'] };
const AFTER = {
  async u1({ D_, P_, A_, C_ }) { await P_('上面\n也有\n愛利思娜的\n預言？', 'calm'); await C_('……不對。\n後半段\n被改過了。', 'worry'); await D_('在法莉亞的地盤\n刻愛利思娜的\n預言。\n真會挑地方。', 'annoyed'); await C_('同伴\n也會拒絕他……\n看了\n心情真差。', 'annoyed'); await D_('我也是。', 'calm'); await P_('寫這個的人，\n要是讓我碰到，\n我一定\n罵他一頓！', 'annoyed'); await A_('……好像\n早就知道\n我們會來。', 'worry'); await A_('阿思達羅德\n也看得到\n未來嗎？', 'worry'); await D_('看得到的話，\n最後一句\n應該寫\n他自己\n輸得很慘。', 'grin'); await A_('……能想得\n這麼簡單\n真好。', 'calm'); },
};
AFTER.uhall = async ({ D_, P_, g }) => { if (g.du.mesh.visible) { await P_('「重逢的時候\n變成四把」……\n多倫，\n我們會\n重逢的吧？', 'worry'); await D_('當然。', 'calm'); return; } await P_('是在說\n他們吧。\n要讓預言\n成真的人……', 'calm'); await P_('「旅程結束以前」……\n那結束以後\n呢？', 'worry'); await P_('最後一定\n有人會\n不見……', 'worry'); await P_('……多倫\n這個笨蛋！\n快點\n出來啦……！', 'annoyed'); };
export const words = (g, n) => g.verse(...V[n]);
export const TABLET = async (g, n) => { g.mode = 'cut'; g.halt(); await g.verse(...V[n]); { const k = kit(g); if (AFTER[n] && (k.all() || n === 'uhall' && g.pa.mesh.visible) && once(g, 'tab_' + n + (n === 'uhall' && g.du.mesh.visible ? 2 : ''))) await AFTER[n]({ ...k, g }); } if (g.mode === 'cut') g.resume(); };

// ── 火盆大廳：全部熄掉，門就開了
function bowls(g) { const m = g.ufire, { B, door, lit } = m.more; if (g.done.dark) { B.forEach(b => b.set(false)); lit(); door(true); return; } if (m.bowled) return; m.bowled = 1; lit(); B.forEach(b => g.spots.push({ map: m, x: b.x, z: b.z + .5, r: 1.25, mark: true, y: 1.7, get off() { return !b.on; }, async use() { g.mode = 'cut'; g.halt(); if (!await g.ask(['把火熄掉', '不管它'], { title: '燒得很旺的火盆' })) { b.set(false); sfx('snap'); for (let i = 0; i < 10; i++) burst(m.air, b.x, .9, b.z + .3, { n: 2, v: .3, up: 1.4, g: -.3, size: .16, life: 1, color: [0x8a90a8, 0x4a5068], glow: .6 }); if (!lit()) { await wait(.6); g.done.dark = 1; sfx('quake'); shake(.6); look(3.2, -3.4); await wait(.5); door(true); sfx('boom'); toast('最後一點火光消失了。北邊的門慢慢打開。', 3); await wait(1.1); } } if (g.mode === 'cut') g.resume(); } })); }

// ── 字母地板：照著 GALADRIEL 的順序，一排踩一格。踩到磚的中間才算，靠近邊線的地方不算（不然斜著跨過去一定會擦到隔壁）
export function letters(g, m) {
  let p = 0, at = '', busy = false; const o = new THREE.Object3D(); o.visible = false;
  const a = { npc: 'rule', x: 99, z: 99, mesh: o, shadow: new THREE.Object3D(), thin: true, idle() { }, sync() { }, map: m, home: [99, 99], async tick(dt, h) {
    if (busy || g.done.word) return; const q = tileAt(h.x, h.z); if (!q) { if (h.z > 3.3 && p) { p = 0; at = ''; m.more.dim(); } return; } const k = q.join(); if (k === at) return; const [c, r] = q, [mx, mz] = tileXZ(c, r); if (Math.abs(h.x - mx) > .36 || Math.abs(h.z - mz) > .26) return; at = k; if (r === p && c === PATH[p]) { m.more.glow(c, r, true); p++; sfx('ok'); if (p === WORD.length) { g.done.word = 1; sfx('charge'); toast('所有的字母一起亮了一下。地板安靜下來了。', 2.8); } return; } if (r < p && c === PATH[r]) return;
    busy = true; g.mode = 'cut'; g.halt(); sfx('blast'); shake(.7); burst(m.air, h.x, .2, h.z, { n: 30, v: 1.6, up: 3.4, size: .1, life: .7, color: [0xffe0a0, 0xff8a60], glow: 3 }); await fade(1, .16, '#ffe8d0'); for (const d of g.party.list) d.hp = Math.max(1, d.hp - Math.ceil(d.hpMax * .08)); m.more.dim(); p = 0; at = ''; for (const [i, b] of [h, ...[g.cl, g.du, g.pa, g.be].filter(b => b.mesh.visible)].entries()) { b.x = (i % 3 - 1) * .8; b.z = 4.2 + (i > 2 ? .9 : 0) + (i ? .3 : 0); turn(b, 'up'); } look(h.x, h.z); g.snap(); await fade(0, .5); toast('腳下的磚噴出火來！又回到起點了。（HP 減少了一點）', 3); g.warp?.(); busy = false; if (g.mode === 'cut') g.resume(); } }; (m.folk ||= []).push(a);
}

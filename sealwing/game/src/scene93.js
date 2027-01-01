// 第一章第八十四段：之後。情節照原作（影片 28 的動畫）：艾斯波的光飛過山谷、草屋和草原；王座前面的儀式；被女孩子圍住的阿路思、穿裙子跌倒的派蒂亞、坐在草地上喝東西的兩個人
import { say, wait, walk, turn, look, fade, shake, tween, close, crane } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { burst, wisps, dust } from './fx.js';
import { put } from './scene34.js';
import { crew, scene } from './scene53.js';
import { lay } from './scene65.js';
import { DONE92 } from './scene92.js';
import { ISLE } from './mine.js';
export const DONE93 = { ...DONE92, feather92: 1 };
// 一群光點從左邊飛到右邊
const fly = async (m, [x0, x1], z, s, n = 3) => { const W = [...Array(n)].map((_, i) => { const w = wisps(m, x0, 2, z + i * .9); w.real = true; return w; }); await tween(s, k => { W.forEach((w, i) => { const q = Math.min(1.1, k * 1.12 - i * .05), X = x0 + (x1 - x0) * q; w.x = X; w.z = z - .9 + i * 1.1; w.y = m.height(X, w.z) + 1.9 + Math.sin(q * 7 + i * 1.8) * .7; if (Math.random() < .3) burst(m.air, X, w.y, w.z, { n: 1, v: .2, up: .1, g: .3, size: .07, life: 1.3, color: [0xd8e8ff, 0xfff4c8], glow: 3 }); }); }); for (const w of W) w.out(); };
export async function scene93(g) {
  const c = await crew(g, 'vale', 'sage', 'lake', 'phall', 'pday', 'eroad'), { du, pa, al, cl, all } = c, { vale, sage, lake, phall, pday, eroad } = g; Object.assign(g.done, DONE93); hush(false);
  if (g.part < 2) {
  // ── 光回來了
  playMusic('ending', 1.5, true); for (const [m, x, z, dx, t] of [[vale, 2, 4, 3, 5.4], [sage, 1.5, -.5, -2, 5.0], [lake, ISLE[0] - 1, ISLE[1] + 1, 3, 5.4]]) { await scene(g, m, [], [x, z], { clear: m === vale ? 'vale' : m === sage ? 'sage' : 'lake', dark: true }); close(.86); g.snap(); fade(0, 1.2, '#ffffff'); tween(t, k => look(x + dx * k, z)); await fly(m, [x - 9.5, x + 11], z + .4, t, 2); await fade(1, .8, '#ffffff'); } close(1);
  // ── 王座前面
  const N = (m, n, x, z, d) => g.npc(m, n, x, z, d, null, { fixed: true, thin: true }); await scene(g, phall, [], [0, -.6], { clear: 'phall', dark: true, zoom: 1.18 }); const qu = N('phall', 'quen', 0, -2.5, 'down'), G = [N('phall', 'rio', -1.9, -2.5, 'right'), N('phall', 'guard', -3.1, -1.3, 'right'), N('phall', 'guard', 3.1, -1.3, 'left'), N('phall', 'knight', -3.2, 2.0, 'right'), N('phall', 'knight', 3.2, 2.0, 'left')]; const K = [g.figure(phall, 'doulunK', -1.9, -.1, { tall: 1.1, sw: 1.0 }), g.figure(phall, 'alusK', 1.9, -.1, { tall: 1.1, sw: 1.0, flip: true }), g.still(phall, 'patiaK', -.15, 1.3)]; await fade(0, 1.4, '#ffffff'); await wait(1.8); await walk(qu, [-.75, -.5], 1.1); turn(qu, 'left'); await wait(1.0); for (const [x, z, k] of [[-1.75, .2, 0], [1.75, .2, 1], [-.05, 1.6, 2]]) { if (k === 1) { await walk(qu, [.75, -.5], 1.2); turn(qu, 'right'); await wait(.6); } if (k === 2) { await walk(qu, [.05, .1], 1.1); turn(qu, 'down'); await wait(.6); } sfx('wisp'); for (let i = 0; i < 8; i++) burst(phall.air, x + Math.sin(i * 2) * .3, .5 + i * .12, z, { n: 2, v: .3, up: .6, size: .07, life: .9, color: [0xfff0b0, 0xffffff], glow: 3 }); await wait(1.0); } await wait(1.6); await fade(1, .8); g.leaveNpc(qu); for (const a of G) g.leaveNpc(a);
  // ── 皇宮前面：阿路思想逃
  await scene(g, pday, [[al, 0, 2.6, 'down'], [du, 3.6, 3.3, 'left']], [.9, 2.3], { clear: 'pday', dark: true }); const R = [['maid', -1.3, 2.9, 'right'], ['rosa', 1.25, 2.1, 'left'], ['lida', -.7, 1.5, 'down'], ['girl', .6, 4.0, 'up']].map(a => N('pday', ...a)); await fade(0, .9); await wait(.5); for (const a of R) g.emote(a, 'heart'); g.emote(al, '!'); turn(al, 'left'); await wait(.8); turn(al, 'right'); await wait(.7); turn(al, 'down'); g.emote(al, '…'); await wait(.7); g.emote(du, 'note'); await wait(.5); await all(walk(al, [[-.5, 3.9], [-4.6, 4.2]], 3.8), wait(.35).then(() => all(...R.map((a, i) => walk(a, [-3.5 + i * .55, 3.1 + (i % 3) * .5], 2.9))))); await wait(.6); await fade(1, .7); for (const a of R) g.leaveNpc(a);
  // ── 大廳：派蒂亞穿裙子
  await scene(g, phall, [[du, -5.4, -1.6, 'right']], [.2, .5], { clear: 'phall', dark: true, zoom: 1.25 }); const pg = N('phall', 'pgown', 3.6, 1.5, 'left'); await fade(0, .9); walk(du, [-1.8, -1.5], 1.5); await walk(pg, [.9, 1.5], 2.0); sfx('land'); pg.show(false); dust(phall.air, .2, 1.8); const pl = lay(g, phall, 'pgownL', .1, 1.5, { flip: true, tall: .8, sw: 1.5 }); g.emote(pl, '!'); shake(.3); await wait(.8); turn(du, 'down'); g.emote(du, '…'); await wait(1.5); await walk(du, [2.2, -1.4], 1.6); await wait(.3); pl.side = 0; g.emote(pl, '…'); await wait(1.3); await fade(1, .8); g.leaveNpc(pg);
  // ── 草地上
  }
  const E = [-6.5, 4.6]; await scene(g, eroad, [], [E[0], E[1] - .6], { clear: 'eroad', music: 'ending', dark: true }); g.still(eroad, 'doulunS', E[0] - .7, E[1]); g.still(eroad, 'patiaG', E[0] + .75, E[1] + .1, { flip: true }); close(1.45); g.snap(); await fade(0, 1.2); await wait(1.5); g.emote({ x: E[0] + .75, z: E[1] + .1, tall: 1, mesh: { visible: true, position: { y: eroad.height(...E) } } }, 'note'); await wait(3.2); g.done.after93 = 1; await fade(1, 1.6); close(1);
}

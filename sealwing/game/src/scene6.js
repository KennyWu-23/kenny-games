// 序章第六段：白髮女子。情節和順序照原作（docs/story.md 第 11 段），台詞重寫；影子慢慢亮起來、牆縫裡透出一絲光是新加的演出。
// 演出順序：阿路思走到岔路，牆上的缺口裡站著一個人影，走出來是一位白髮女子（整段沒有音樂）→ 她不答話，拉住他的手，指向另一邊 → 玩家帶多倫、派蒂亞離開石壁，走過同一個岔路、進同一個缺口 → 長彎道走到一半，插進阿路思和女子：她指著一面牆說「是這邊」→ 回到玩家，走到洞穴又開始大搖。兩組人都不知道對方就在附近
import { say, wait, walk, turn, look, fade, until, tween, close } from './director.js';
import { playMusic, sfx } from './audio.js';
import { GAP } from './fork.js';
const D = '多倫', P = '派蒂亞', A = '阿路思', L = '白髮女子';

export async function scene6(g) {
  const { du, pa, al, la, hold, point, pt, lie, fork, warren, stele } = g, all = (...a) => Promise.all(a);
  const dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode }), aS = (t, face, mode) => say(al, A, t, { face, mode }), wS = (t, who = la) => say(who, L, t, { face: 'calm' });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }, stop = (...l) => { for (const a of l) { a.moving = false; a.sync(0); } }, clear = () => { for (const a of [...g.cast, hold, point, pt, g.ache, ...Object.values(lie)]) a.show(false); };
  const lit = k => { la.mesh.material.color.setScalar(.03 + .97 * k); la.mesh.material.emissiveIntensity = .07 * k; }, haS = (t, face) => say(hold.al, A, t, { face }), hlS = t => say(hold.la, L, t, { face: 'calm' });
  // ── 缺口裡的人影
  g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(2.6); clear(); du.plain = false; g.enter(fork); playMusic(null, .6); set(al, -8.6, 2.6, 'right'); set(la, GAP[0], -7.4, 'down'); lit(0); look(-3.4, -2.2); g.snap(); await wait(.6); await fade(0, 1.6);
  await walk(al, [[-5.0, 1.2], [-3.6, .2]], 1.9); turn(al, 'up'); await wait(.9); await aS('……！！', 'tense'); await wait(.5); tween(2.6, lit); await walk(la, [GAP[0], -4.2], .8); await wait(.4); await walk(la, [.1, -2.6], .9); turn(la, 'down'); await wait(.9);
  await aS('女人……？\n怎麼會在這種地方……', 'tense'); await wS('…………'); await walk(al, [-3.1, -.7], 1.4); turn(al, 'up'); await aS('小姐，你在這裡做什麼？', 'calm'); await wait(.3); await wS('…………'); await wait(.4);
  await walk(al, [-1.4, -2.5], 1.9); turn(al, 'right'); await wait(.5); turn(la, 'left'); await wait(.8); await aS('……是迷路了嗎……？', 'calm', 'think'); await aS('請跟我來吧。這裡太危險了，\n不是你該待的地方。', 'calm'); await walk(al, [la.x - .451, la.z], 1.6); turn(al, 'right'); await wait(.35);
  // ── 伸手 → 她沒有握 → 他轉身要帶路 → 她從後面拉住他的手，換她帶路
  al.show(false); la.show(false); hold.at(la.x - .196, la.z).show(true); close(1.3, 1.4); look(la.x - .2, la.z + .5); await hold.play(0, 7, 12); await haS('來，抓住我的手。', 'calm'); await wait(1.1); await hold.play(8, 13, 10); await wait(.3);
  await hold.play(14, 25, 10); sfx('dash'); await hold.play(26, 33, 13); await wait(.5); await haS('……！', 'shock'); await hlS('…………'); await hold.play(34, 41, 9); await haS('……怎麼了？', 'tense'); await hlS('…………'); await wait(.4);
  await hold.play(42, 47, 9); hold.loop(48, 59, 5); await wait(.6); await hold.play(60, 69, 8); await wait(.2); await hold.play(70, 79, 10); hold.show(false); la.x -= .196 - .255; al.x = la.x - .451; al.show(true); la.show(true); turn(al, 'right'); turn(la, 'right'); close(1, 1.8);
  await walk(la, [[1.4, -2.0], [2.6, -1.7]], .8); look(.2, -1.7); turn(la, 'up'); await wait(.5); la.show(false); pt.raise(la.x, la.z, true); await wait(1.4); await aS('……啊……好、好的。', 'tense'); await wait(.6); await fade(1, 1.4); await wait(1.0);
  // ── 多倫和派蒂亞往裡走
  clear(); g.enter(stele); stele.dark(); g.focus(); set(du, 8.6, -2.9, 'right'); set(pa, 7.4, -2.7, 'right'); look(9, -2.6); g.snap(); playMusic('cave', 1.2, true); fade(0, 1.1); await wait(1.0); await pS('……真的不要緊嗎？', 'worry'); await dS('走了。', 'calm');
  g.play(du, pa, '順著路往<b>右邊</b>走', { leave: h => h.x > 15 }); await until(() => g.exit); g.mode = 'cut'; stop(pa); await fade(1, .7);
  clear(); g.enter(fork); set(du, -13.4, 2.3, 'right'); set(pa, -14.3, 2.3, 'right'); look(-10, 1.4); g.snap(); fade(0, 1.0); await all(walk(du, [-10.6, 2.4], 3.8), walk(pa, [-11.8, 2.5], 3.8));
  g.play(du, pa, '繼續往<b>裡面</b>走', { leave: h => h.x < 0 && h.z < -6.4 }); await until(() => g.exit); g.mode = 'cut'; stop(pa); all(walk(du, [GAP[0], -9.6], 3.8), walk(pa, [[GAP[0], -6], [GAP[0], -9.6]], 3.8)); await fade(1, .7);
  clear(); g.enter(warren); set(du, -13.4, 2.2, 'right'); set(pa, -14.0, 2.4, 'right'); look(-10, 1.0); g.snap(); fade(0, 1.0); g.title('缺口裡面　長長的彎道'); await all(walk(du, [-11.0, 2.0], 3.8), walk(pa, [-12.2, 2.2], 3.8)); g.spawn(-1.6, -2.8, 0xffd66e, .6, ['red', 'red', 'blue']); g.spawn(18.2, -2.4, 0xffd66e, .6, ['gold', 'gold', 'gold', 'red']);
  g.tremor = 9; g.play(du, pa, '順著路往<b>右邊</b>走', { leave: h => h.x > 8.4 }); await until(() => g.exit); g.mode = 'cut'; stop(pa); const keep = [du, pa].map(a => [a.x, a.z, a.dir]); await fade(1, .8); await wait(.4);
  // ── 「是這邊。」
  for (const b of g.roam) b.show(false); clear(); set(la, 48.4, -3.0, 'up'); set(al, 50.1, -2.2, 'up'); look(49.3, -3.0); g.focus(2.6); g.snap(); await fade(0, 1.0); await wait(.7); la.show(false); point.raise(la.x, la.z, true); await wait(1.0); await wS('往這邊走。', point); await aS('……咦？', 'tense'); await wS('是這裡。', point); await wait(.4); await walk(al, [49.9, -4.4], 1.6); turn(al, 'up'); await wait(1.0); turn(al, 'left');
  await aS('可是……這裡沒有路啊。\n你看，是一面牆。', 'calm'); await wait(.3); await point.lower(); la.show(true); await walk(la, [48.8, -4.4], .8); turn(la, 'up'); await wait(.6); await wS('是這邊。'); await wait(.7); await aS('……我們去找別的路吧。', 'calm'); await walk(al, [[51.2, -2.8], [52.8, -1.8]], 1.6); turn(al, 'left'); await wait(1.5); await fade(1, 1.0); await wait(.4);
  // ── 又搖起來了
  clear(); g.focus(); for (const b of g.roam) b.show(true); [du, pa].forEach((a, i) => set(a, ...keep[i])); look(du.x, du.z); g.snap(); fade(0, .8); g.tremor = 10; g.play(du, pa, '順著路往<b>右邊</b>走', { leave: h => h.x > 24.4 }); await until(() => g.exit); g.mode = 'cut'; g.tremor = 0; stop(pa);
  look(24.6, -1.6); g.quake(1.1, 2.0); await wait(.3); await walk(pa, [du.x - 1.1, du.z + .1], 5); turn(pa, 'right'); await wait(1.2); await dS('……！', 'stern'); g.quake(.8, 1.6); await wait(.5); playMusic(null, 1.8); await fade(1, 1.8);
}

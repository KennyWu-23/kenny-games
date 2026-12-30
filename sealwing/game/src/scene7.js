// 序章第七段：牆破了。情節和順序照原作（docs/story.md 第 12 段，加上第 13 段還在洞裡的部分），台詞重寫；白髮女子和阿路思先走進光裡是新加的演出。
// 演出順序：多倫發現洞穴快塌了（從這裡起換緊張的曲子）→ 牆前，阿路思護住女子；她還是指著那面牆 → 他走過去，她讓開，音樂整個停掉 → 一劍劈下去，牆破了，外面的光照進來，換〈出口〉→ 鏡頭沿著路一路拉回多倫、派蒂亞身上，玩家往光的方向跑，曲子不停 → 兩人走進光裡，曲子不停，接到第八段。他們不知道牆是誰劈開的
import { say, wait, walk, turn, look, fade, until, tween } from './director.js';
import { playMusic, sfx } from './audio.js';
import { burst, chop } from './fx.js';
import { SEAM, lift } from './warren.js';
const D = '多倫', P = '派蒂亞', A = '阿路思', L = '白髮女子', BACK = [[49.4, -3.0], [45.4, -1.0], [40.6, -1.0], [36.6, -3.0], [32.6, -3.0], [28.6, -1.6], [24.6, -1.4]];      // BACK：鏡頭拉回來時沿著走的路

export async function scene7(g) {
  const { du, pa, al, la, hold, point, lie, warren, blade } = g, all = (...a) => Promise.all(a);
  const dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode }), aS = (t, face, mode) => say(al, A, t, { face, mode }), wS = (t, who = la) => say(who, L, t, { face: 'calm' });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }, stop = (...l) => { for (const a of l) { a.moving = false; a.sync(0); } }, clear = () => { for (const a of [...g.cast, hold, point, blade, g.ache, ...Object.values(lie)]) a.show(false); };
  const Y = lift(SEAM[0]), spark = (n, y, o) => burst(warren.air, SEAM[0] + .1, Y + y, -4.3, { n, color: [0x8cc4ff, 0xffffff, 0x5c8cff], v: .7, up: .9, g: -.5, size: .05, life: 1.1, glow: 1.7, ...o });
  // ── 快要塌了
  g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(); clear(); du.plain = false; g.enter(warren); warren.crack(false); playMusic(null, .3); set(du, 24.7, -.9, 'right'); set(pa, 23.6, -.8, 'right'); look(24.7, -1.4); g.snap(); await wait(.4); await fade(0, .8);
  g.quake(1.2, 1.8); await wait(.9); turn(pa, 'left'); await wait(.5); turn(pa, 'right'); await dS('……這可不是鬧著玩的。\n這個洞，快塌了……！', 'stern'); playMusic('crumble', .1, true); g.quake(.8, 1.2); await fade(1, .6); await wait(.3);
  // ── 「從這裡出去。」
  clear(); set(la, 51.5, -2.5, 'left'); set(al, 50.9, -2.35, 'left'); look(49.6, -2.9); g.focus(2.6); g.snap(); fade(0, .7); await wait(.3); g.quake(1.4, 1.9); await wait(.4); await aS('嗚啊……！\n小心，靠著我！', 'tense'); g.quake(.6, 1.2); await wait(.5);
  await walk(la, [[50.6, -3.4], [49.7, -4.0]], 1.2); turn(al, 'up'); la.show(false); point.mesh.scale.x = 1; point.at(49.7, -4.0).show(true); await wait(.6); await wS('從這裡出去。', point); await walk(al, [[49.0, -2.6], [48.3, -4.1]], 2.6); turn(al, 'right');
  await aS('你在說什麼？那是牆壁啊。\n沒有路的！', 'tense'); await wait(.4); await wS('是這邊。', point); g.quake(.7, 1.2); await wait(.5); await aS('好、好，我知道了！', 'tense');
  await walk(al, [48.8, -4.7], 1.6); turn(al, 'up'); await wait(.7); turn(al, 'right'); await aS('……你說的，是這裡吧。', 'calm'); await wait(.3); point.show(false); la.show(true); la.x = 49.7; la.z = -4.0; await walk(la, [[50.6, -3.6], [51.6, -3.3]], .8); turn(la, 'left'); await wait(.5);
  // ── 一劍
  playMusic(null, .25); await walk(al, [49.3, -4.2], 1.4); turn(al, 'up'); await wait(1.2); al.show(false); const stroke = (a, b, t) => tween(t, k => blade.cell(Math.min(b, a + Math.floor(k * (b - a + 1))), 0)); blade.cell(0, 0); blade.at(49.3, -4.2).show(true); sfx('unsheathe'); spark(10, .9); await wait(.9); const lamp = g.lamp(warren.scene, 0x9cc8ff, SEAM[0], Y + 1.5, -4.0, 0, 6); tween(1.1, k => { lamp.intensity = 14 * k; }); sfx('aura'); spark(16, .5); wait(.35).then(() => spark(16, .8)); wait(.7).then(() => spark(18, 1.1)); await stroke(1, 3, .8); await stroke(4, 9, .42); await stroke(10, 13, .4);      // 蓄勢 → 舉過肩 → 停在肩上
  sfx('slash'); chop(warren.air, SEAM[0] - .12, Y + 1.3, -4.6, { rot: -.12, w: .55, h: 2.7 }); await stroke(14, 19, .24); stroke(20, 23, .3); sfx('smash'); g.quake(1.5, 1.6); burst(warren.air, SEAM[0], Y + 1.4, -5.2, { n: 46, v: 4.2, up: 4.2, size: .1, life: 1.0, color: [0xa88c70, 0x6b5646, 0xfff0c8], glow: 1.1 }); await wait(.18); await fade(1, .12, '#fffaf0');      // 停一下，看得到劍劈到底的樣子
  // ── 光
  warren.crack(true); lamp.removeFromParent(); blade.show(false); al.show(true); al.z = -4.2; turn(al, 'up'); la.show(true); turn(la, 'left'); await wait(1.3); playMusic('wayout', .1, true); await fade(0, 2.0); await wait(.9); await aS('難……難道……', 'tense'); await walk(al, [49.3, -4.7], .9); await aS('破……破掉了……？！', 'tense'); await wait(.3); turn(al, 'right'); await wait(.5);
  await walk(la, [[50.4, -4.0], [49.6, -5.2]], 1.0); const out = walk(la, [49.5, -8.6], 1.0); await wait(.7); turn(al, 'up'); await wait(.6); await all(out, walk(al, [49.4, -8.4], 1.7)); la.show(false); al.show(false);
  set(du, 24.7, -.9, 'right'); set(pa, 23.6, -.8, 'right'); g.spawn(40.6, -1.2, 0xffd66e, .6, ['red', 'red', 'blue']); await tween(4.6, k => { const e = k * k * (3 - 2 * k) * (BACK.length - 1), i = Math.min(BACK.length - 2, e | 0), f = e - i, [a, b] = [BACK[i], BACK[i + 1]]; look(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); }); g.focus(); g.quake(.9, 1.2); await wait(.5);
  g.tremor = 5; g.play(du, pa, '洞要塌了，快往<b>右邊</b>跑', { leave: h => h.x > 45.4 }); await until(() => g.exit); g.mode = 'cut'; g.tremor = 0; for (const b of g.roam) b.show(false);
  // ── 有出口
  stop(pa); look(48.6, -2.7); await walk(pa, [[45.2, -.5], [47.6, -1.5]], 5); turn(pa, 'up'); await wait(.35); turn(pa, 'left'); await pS('你看！那邊有出口！', 'shout'); walk(du, [46.5, -1.9], 3.4).then(() => turn(du, 'up')); await wait(1.0); await dS('什麼……？', 'stern'); await dS('……這裡會有路？\n剛才根本沒看到啊。', 'stern');
  turn(pa, 'left'); await pS('現在哪管得了那麼多！', 'grin'); g.quake(1.2, 1.6); await wait(.3); await pS('快點，走了啦！', 'shout'); all(walk(pa, [[49.3, -4.2], [49.4, -8.6]], 4.6), wait(.3).then(() => walk(du, [[49.1, -4.2], [49.4, -8.6]], 4.6))); await wait(.9); await fade(1, 1.5, '#fffaf0'); clear(); await wait(1.0);
}

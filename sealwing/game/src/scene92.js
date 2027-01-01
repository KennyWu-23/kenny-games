// 第一章第八十三段：羽毛。情節照原作（影片 28）：白色的羽毛飄進礦坑，多倫醒了過來；佩莉亞說「新的卡莉蓮恩選擇了人類」，說完就不見了；阿路思扶著多倫走出洞口
import { say, wait, walk, turn, look, fade, shake, tween, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { burst } from './fx.js';
import { put } from './scene34.js';
import { crew, scene } from './scene53.js';
import { DONE91 } from './scene91.js';
import { wings, feathers } from './plume.js';
import { MOUTH } from './mine.js';
export const DONE92 = { ...DONE91, king91: 1 };
export async function scene92(g) {
  const c = await crew(g, 'minez', 'mineway', 'white'), { du, pa, al, cl, all, dS, pS, lS, cS } = c, { la } = g, { minez: m, mineway: w, white: wh } = g, [mx, mz] = MOUTH; Object.assign(g.done, DONE92); const wS = t => say(la, '佩莉亞', t, { face: 'calm' });
  // ── 礦坑裡：羽毛落在多倫身上
  await scene(g, m, [], [-.4, -.2], { clear: 'minez', music: 'white', dark: true, zoom: 1.35 }); const L = g.still(m, 'doulunL', -.6, -.3), F = feathers(m, { box: [-4.6, 4.6, -2.8, 2.6], top: 4.6, n: 26 }); await fade(0, 2.0, '#ffffff'); await wait(3.2); L.show(false); const S = g.still(m, 'doulunS', -.6, -.2, {}), A = { x: -.6, z: -.2, tall: 1.05, mesh: S.mesh }, aS = t => say(A, '多倫', t, { face: 'calm' }); await wait(1.2); await aS('……？'); await wait(.9); await aS('……羽毛？'); await wait(1.0); await aS('……\n卡莉蓮恩……？'); await wait(1.2); await fade(1, 1.1, '#ffffff'); F.out();
  // ── 洞口
  await scene(g, w, [[cl, .1, .4, 'up'], [pa, -1.5, 1.4, 'up']], [0, -1.4], { clear: 'mineway', dark: true }); w.mood('still'); w.more.glow(.7); let F2 = feathers(w, { box: [-5.4, 5.4, -3.6, 3.4], top: 5.4, n: 30 }); await fade(0, 1.3, '#ffffff'); await wait(1.3); await cS('妳是……？', 'shock'); await pS('……卡莉蓮恩？', 'calm'); await wait(1.1); await fade(1, 1.1, '#ffffff');
  // ── 白雲裡：最後的話
  la.side = 46; await scene(g, wh, [[al, -.1, 1.5, 'up'], [la, .1, -1.1, 'up']], [0, -.5], { dark: true, zoom: 1.4 }); const W = wings(wh, .1, .98, -1.28, { s: 2.5, tint: 0xe2e7f6 }), F3 = feathers(wh, { box: [-5, 5, -3, 2.4], top: 5, n: 22 }); W.open(1); await fade(0, 1.5, '#ffffff'); await wait(1.2); await lS('佩莉亞。', 'calm'); await wait(.9); turn(la, 'down'); await wait(.6); await wS('阿路思。'); await wait(.5); await wS('新的\n卡莉蓮恩，\n選擇了\n人類。'); await wait(.6); await wS('你……\n還有我。'); await wS('卡莉蓮恩，\n想過過看\n人類的\n生活。'); await wait(1.0);  await wS('我愛你，\n阿路思。'); g.emote(al, '…'); await wait(.9); sfx('away'); for (let i = 0; i < 20; i++) burst(wh.air, .1 + Math.sin(i * 1.7) * .5, .2 + i * .08, -.7, { n: 3, v: .6, up: 1.2, g: -.5, size: .11, life: 1.3, color: [0xffffff, 0xe6dcff], glow: 4 }); await tween(2.4, k => { la.melt(k); W.fade(1 - k); }); la.show(false); la.melt(0); la.side = 0; W.out(); await wait(1.1); await lS('…………', 'worry'); await wait(1.5); await fade(1, 1.6, '#ffffff'); F3.out(); F2.out();
  // ── 洞口：兩個人走出來
  g.done.feather92 = 1; await scene(g, w, [[cl, .9, .9, 'up'], [pa, -1.4, 1.2, 'up']], [0, -.8], { clear: 'mineway', music: 'feather', fresh: true, dark: true }); w.mood('day'); w.more.glow(0); F2 = feathers(w, { box: [-5.4, 5.4, -3.6, 3.4], top: 5.4, n: 18 }); F2.stop(); await fade(0, 1.6, '#ffffff'); await wait(1.0); put(al, mx + .32, mz + .5, 'down'); put(du, mx - .24, mz + .56, 'down'); g.emote(pa, '!'); await all(walk(al, [.36, -2.3], 1.0), walk(du, [-.2, -2.24], 1.0)); turn(al, 'down'); turn(du, 'down'); await pS('多倫……？', 'shock'); await wait(.4); await pS('多倫！', 'shout'); await walk(pa, [-.42, -1.5], 5.6); turn(pa, 'up'); await pS('哇啊……\n啊啊啊……！', 'worry'); g.emote(du, '…'); await dS('……痛。\n很痛啊。\n放開。', 'annoyed'); await wait(.5); await lS('你沒事，\n太好了，\n多倫。', 'smile'); turn(du, 'right'); await dS('……你這小子。\n這句話\n輪不到\n你來說。', 'annoyed'); await wait(.5); await lS('…………', 'worry'); await wait(.5); await dS('……還不錯。', 'calm'); await lS('……嗯。', 'smile'); await wait(.9); await walk(cl, [.95, -1.1], 1.6); turn(al, 'down'); await cS('阿路思……', 'worry'); await lS('讓您\n擔心了。\n對不起，\n公主。', 'smile'); await wait(.4); g.emote(cl, '…'); await walk(cl, [.48, -1.62], 3.4); turn(cl, 'up'); await cS('阿路思……！', 'worry'); await wait(1.8); await tween(1.6, k => { w.more.glow(0); }); F2.stop(); await wait(1.4); await g.exp(10000); await fade(1, 2.0, '#ffffff'); F2.out();
}

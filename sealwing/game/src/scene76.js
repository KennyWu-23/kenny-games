// 第一章第六十七段：卡莉蓮恩的宮。情節照原作（影片 23）：大廳中間的大水晶裡關著移索德，騎士們倒了一地，他們把封印咒文用在他身上；往裡面走，是一間又一間的鏡門。原作走了十分鐘的迷宮縮短成六間，順序寫在大廳的牆上
import { say, wait, walk, turn, look, fade, shake, tween, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { roam5 } from './scene32.js';
import { put } from './scene34.js';
import { crew, gather, scene } from './scene53.js';
import { DONE75 } from './scene75.js';
import { CORE } from './rift.js';
export async function scene76(g) {
  const c = await crew(g, 'khall'), { du, pa, al, cl, be, all, rest, dS, pS, lS, cS, fS } = c, { khall: m } = g; Object.assign(g.done, DONE75, { over75: 1 });
  if (g.part < 2) {
  await scene(g, m, [[al, 0, 6.0, 'up'], [cl, .9, 6.5, 'up'], [du, -.9, 6.4, 'up'], [pa, 1.7, 6.9, 'up'], [be, -1.7, 6.9, 'up']], [0, 3.4], { folk: 'khall', music: 'kpal', fresh: true, dark: true }); await fade(0, 1.4); await wait(.4); g.emote(al, '!'); g.emote(pa, '!'); await pS('有人\n倒在地上……！', 'shock'); await all(walk(al, [-1.5, .9], 3), walk(du, [1.5, .9], 3), walk(cl, [-2.9, 1.9], 3), walk(pa, [.4, 2.3], 2.8), walk(be, [2.9, 2.0], 2.6)); for (const a of [al, du, pa, be]) turn(a, 'up'); turn(cl, 'left'); look(0, -1.0); await wait(.7); await pS('水晶裡面……\n是移索德……！', 'shock'); await dS('…………', 'stern'); await lS('…………', 'worry'); look(-3.0, 1.2); await walk(cl, [-3.9, 2.3], 1.6); await wait(.5); await cS('……巴克……', 'worry'); await wait(1.2); await cS('捷萊特\n也……', 'worry'); await wait(.8); hush(true, .8); look(0, -.6); await wait(.8); await fS('……他們\n用了我的\n封印咒文。'); await fS('把他關起來，\n別人\n就不會\n再死了。\n沒有\n別的辦法。'); await wait(.7); await pS('可是那個\n是要給\n卡莉蓮恩\n用的……', 'worry'); await fS('……嗯。\n所以，\n剩下的\n只有我\n這一次。'); hush(false); await dS('可惡……！\n那個女人\n到底\n在哪裡！', 'shout'); await fS('就在\n這座宮殿\n裡面。'); await wait(.6); turn(cl, 'right'); await cS('走吧。\n……回來的時候，\n再帶他們\n回家。', 'stern'); await lS('是。', 'tense'); await g.exp(3000);
  }
  else await scene(g, m, [[al, 0, 2.6, 'up'], [cl, .9, 3.1, 'up'], [du, -.9, 3.0, 'up'], [pa, 1.7, 3.6, 'up'], [be, -1.7, 3.6, 'up']], [0, 1], { folk: 'khall', music: 'kpal', fresh: true });
  await roam5(g, { hero: al, mate: rest, at: 'khall', tip: '往宮殿裡面走　　大廳的西北邊有一道門', guard: { khall: { kout: async () => { await cS('她就在裡面。\n不能回頭。', 'stern'); } } }, stop: (h, k) => k === 'klong' && h.x > 12.2 && 'door' }); g.mode = 'cut'; g.halt?.(); await fade(1, .6);
}

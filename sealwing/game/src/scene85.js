// 第一章第七十六段：加里德。情節照原作（影片 27 前半）：被礦山挖空的村子、沒有客人的旅館、替死去的人禱告的宜蕾恩；往北就是克萊曼礦山
// 看完結局以後，進度會回到這一段：礦山前面的這個時候，聖麗慈每個地方都可以去
import { say, wait, walk, turn, look, fade, shake } from './director.js';
import { playMusic, sfx } from './audio.js';
import { roam5 } from './scene32.js';
import { crew, scene } from './scene53.js';
import { DONE84 } from './scene84.js';
export async function scene85(g) {
  const c = await crew(g, 'carrid'), { du, pa, al, cl, be, rest, dS, pS, lS, cS, fS } = c, { carrid: m } = g; for (const k of ['crack86', 'light87', 'last88', 'duel89', 'vow90', 'king91', 'feather92', 'after93', 'top94', 'friend95', 'end96']) delete g.done[k]; Object.assign(g.done, DONE84, { bye84: 1, wood84: 1 }); g.rest_();
  if (g.part < 2) { await scene(g, m, [[al, .4, 9.6, 'up'], [cl, -.6, 10.3, 'up'], [du, 1.5, 10.2, 'up'], [pa, .5, 11.0, 'up'], [be, -1.5, 11.2, 'up']], [.4, 8.6], { folk: 'carrid', music: 'carrid', fresh: true }); g.title('加里德'); await wait(1.0); await pS('……好安靜。', 'worry'); await lS('房子\n一半\n都是空的。', 'calm'); await dS('把人\n丟進洞裡\n挖鐵，\n挖完了\n就留下\n這個。', 'calm'); await cS('這裡也是\n我的國家。\n……我\n一次\n都沒有來過。', 'worry'); await wait(.5); await dS('往北走\n就是礦山。\n鐵軌\n會帶路。', 'calm'); }
  else await scene(g, m, [[al, .4, 9.6, 'up'], [cl, -.6, 10.3, 'up'], [du, 1.5, 10.2, 'up'], [pa, .5, 11.0, 'up'], [be, -1.5, 11.2, 'up']], [.4, 8.6], { folk: 'carrid', music: 'carrid', fresh: true });
  await roam5(g, { hero: al, mate: rest, at: 'carrid', tip: '沿著鐵軌往北，去克萊曼礦山　　進去以後就是最後了，還有想去的地方可以先去走走', stop: (h, k) => k === 'mine1' && 'mine' });
}

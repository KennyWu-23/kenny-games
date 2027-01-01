// 第一章第七十四段：土之柱。情節照原作（影片 26 前半）：西卡拉的人說聖麗慈要掉進無底的洞了；鎮子西南邊的山坡上，也有一個石頭排成的十字
import { say, wait, walk, turn, look, fade, shake } from './director.js';
import { playMusic, sfx } from './audio.js';
import { roam5 } from './scene32.js';
import { crew, free, gather, scene } from './scene53.js';
import { DONE81, sealing, five5 } from './scene81.js';
import { EARTH } from './mine.js';
import { put } from './scene34.js';
export async function scene83(g) {
  const c = await crew(g, 'earth', 'sealsky'), { du, pa, al, cl, be, rest, dS, pS, lS, cS, fS } = c, { earth: m } = g, [x, z] = EARTH; Object.assign(g.done, DONE81, { lake81: 1, vow82: 1 });
  if (g.part < 2) {
  await scene(g, m, [[al, x + 3.2, z + 3.4, 'left'], [cl, x + 4.1, z + 3.8, 'left'], [du, x + 2.6, z + 4.3, 'left'], [pa, x + 4.9, z + 3.1, 'left'], [be, x + 5.5, z + 4.0, 'left']], [x + 1.2, z + 1.2], { clear: 'earth', music: 'forest', fresh: true }); await wait(.3); g.emote(pa, '!'); await pS('有了！\n又是十字！', 'smile'); await dS('這次\n是石頭的。', 'calm'); await cS('書上說\n愛利歐思\n在四個方向\n留下了\n四個標誌。\n……原來\n一直\n都在這裡。', 'calm'); await lS('住在\n西卡拉的人，\n每天\n都看得到它\n吧。', 'calm'); await fS('每天\n看得到的東西，\n就不會\n有人去問。'); await gather(five5(g, EARTH)); look(x, z + .6); await wait(.3); g.tremor = .12; sfx('quake'); shake(.5); await fS('來……\n開始吧。');
  await sealing(g, m, EARTH, ['土啊。', '承受了\n所有人的腳步。', '再忍耐一下。\n不要放手。']);
  await pS('停了！', 'smile'); await fS('……咳。\n還有兩個。'); await dS('喂，\n你的臉色\n很難看啊。', 'calm'); await fS('我三百年來\n臉色\n都是這樣。'); g.emote(du, '…'); await cS('下一個\n是木之柱。\n埃思德倫，\n那片樹林。', 'stern'); await lS('會經過\n賽比斯吧。', 'calm'); await lS('菲奧林，\n要不要去\n見賽琳？', 'calm'); g.emote(be, '…'); await wait(.7); await fS('……也好。'); g.done.earth83 = 1; free(g); await g.exp(8000); g.rest_();
  } else { g.done.earth83 = 1; await scene(g, m, [[al, x + .7, z + 2.4, 'down'], [cl, x + 2.6, z + 1, 'down'], [du, x - 1.9, z + 1.6, 'down'], [pa, x - 2.7, z + .7, 'down'], [be, x + 1.9, z + 2.4, 'down']], [x, z + .6], { folk: 'earth', music: 'forest', fresh: true }); }
  await roam5(g, { hero: al, mate: rest, at: 'earth', tip: '去賽比斯，到賽琳的家　　（可以從西卡拉坐馬車）', stop: (h, k) => k === 'sserin' && h.z < 1.7 && 'serin' });
}

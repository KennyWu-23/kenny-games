// 第一章第七十五段：木之柱。情節照原作（影片 26 後半）：賽琳跟菲奧林道別；樹林裡的十字；最後一個在北邊，多倫想到克萊曼礦山
import { say, wait, walk, turn, look, fade, shake, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { roam5 } from './scene32.js';
import { crew, gather, scene } from './scene53.js';
import { DONE81, sealing, five5 } from './scene81.js';
export const WOOD = [-20, -14.6], DONE84 = { ...DONE81, lake81: 1, vow82: 1, earth83: 1 };
export async function scene84(g) {
  const c = await crew(g, 'sserin', 'raymok', 'sealsky'), { du, pa, al, cl, be, rest, dS, pS, lS, cS, fS } = c, { sserin: s, raymok: m } = g, [x, z] = WOOD; Object.assign(g.done, DONE84);
  if (g.part < 2) {
  // ── 賽琳的家
  await scene(g, s, [[be, 1.0, .4, 'up'], [al, -.5, 1.5, 'up'], [cl, -1.4, 1.1, 'up'], [du, 2.2, 1.7, 'up'], [pa, .5, 2.0, 'up']], [.6, -.2], { music: 'feather', folk: 'sserin', fresh: true }); const se = s.folk.find(a => a.npc === 'serin'), sS = (t, f = 'calm') => say(se, '賽琳', t, { face: f }); turn(se, 'down'); await wait(.3); await sS('地面\n今天\n安靜了一點。\n……是你們吧？'); await fS('還有兩個。'); await sS('你的聲音\n都啞了。'); await fS('唸了\n太多首。'); await wait(.8); await sS('…………'); await sS('那麼，\n再見了。\n……祝你好運，\n菲奧林。'); await wait(.5); await fS('不用擔心。\n我們\n很快\n就會\n再見面的。', 'smile'); await wait(.9); g.emote(du, '…'); turn(du, 'left'); await wait(.5); await dS('…………', 'calm'); await wait(.4); await pS('怎麼了，\n多倫？', 'calm'); await dS('……沒什麼。\n走了。', 'calm'); g.done.bye84 = 1;
  await roam5(g, { hero: al, mate: rest, at: 'sserin', tip: '去西邊的埃思德倫，找雷物克樹林裡的十字　　（可以坐馬車到馬達里）', stop: (h, k) => k === 'raymok' && Math.hypot(h.x - x, h.z - z) < 5 && 'wood' });
  await fade(1, .8);
  }
  // ── 樹林裡的十字
  await scene(g, m, [[al, x + 2.8, z + 2.7, 'left'], [cl, x + 3.6, z + 3.3, 'left'], [du, x + 2.2, z + 3.7, 'left'], [pa, x + 4.4, z + 2.6, 'left'], [be, x + 5.0, z + 3.5, 'left']], [x + 1.0, z + 1.0], { clear: 'raymok', music: 'forest', fresh: true }); await wait(.3); await lS('埃思德倫\n要辦的事，\n早就\n辦完了。\n……沒想到\n還要\n再回來。', 'calm'); await dS('這個十字，\n上次經過的時候\n就看過了吧。', 'annoyed'); await pS('那時候\n我還以為\n是誰的墓。', 'calm'); await gather(five5(g, WOOD)); look(x, z + .6); await wait(.3); g.tremor = .12; sfx('quake'); shake(.5); await fS('開始囉。');
  await sealing(g, m, WOOD, ['木啊。', '比王國\n還要老的根啊。', '抓緊了。\n風就快過去了。']);
  g.emote(pa, 'note'); await pS('成功了！\n再封印一個\n就結束了！', 'grin'); await wait(.4); turn(al, 'right'); await lS('可是……\n北邊的柱子\n最難找。', 'worry'); await cS('聖麗慈的\n北邊\n有什麼？', 'calm'); await pS('特利密亞山？', 'calm'); await fS('那裡太西邊了。\n而且\n全是雪，\n沒有火的味道。'); await lS('加里德村……\n再過去\n就沒有路了。', 'calm'); await wait(.5); g.emote(du, '!'); await dS('克萊曼礦山。', 'calm'); await cS('礦山？', 'calm'); await dS('加里德\n再往北。\n整個聖麗慈\n最北邊的山，\n就是那裡。', 'calm'); await dS('火的柱子，\n藏在\n挖得最深的地方。\n……很合理吧。', 'calm'); await cS('嗯。\n先去那裡找。', 'stern'); await pS('走吧！\n加里德！', 'smile'); g.done.wood84 = 1; await g.exp(8000); await fade(1, 1.1);
}

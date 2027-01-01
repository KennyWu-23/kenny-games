// 第一章第七十七段：沒有時間了。情節照原作（影片 27）：礦坑的牆全裂開了，時間一解開就會塌；艾斯波快死了。如果這裡沒有，一切就完了
import { say, wait, walk, turn, look, fade, shake } from './director.js';
import { playMusic, sfx } from './audio.js';
import { burst, dust } from './fx.js';
import { roam5 } from './scene32.js';
import { crew, gather, scene } from './scene53.js';
import { DONE84 } from './scene84.js';
export const DONE86 = { ...DONE84, bye84: 1, wood84: 1 };
export async function scene86(g) {
  const c = await crew(g, 'mine1', 'mineh'), { du, pa, al, cl, be, rest, dS, pS, lS, cS, fS } = c, { mine1: m } = g; Object.assign(g.done, DONE86);
  await scene(g, m, [[al, -10.6, 1.4, 'right'], [cl, -11.6, 1.9, 'right'], [du, -9.4, .9, 'right'], [pa, -9.8, 2.2, 'right'], [be, -12.0, 1.0, 'right']], [-9.6, .6], { clear: 'mine1', music: 'mine', fresh: true }); g.title('克萊曼礦山'); await wait(.9); dust(m.air, -7.4, -1); sfx('quake'); shake(.4); await pS('牆上\n全是\n裂縫……', 'worry'); await dS('快塌了。', 'calm'); await dS('這裡\n也地震過。\n只是\n時間停住，\n才停在\n塌到一半的\n樣子。', 'calm'); await pS('……那，\n要是……', 'worry'); await dS('時間一動，\n就會塌。', 'calm'); await wait(.4); await cS('沒關係。\n我們要在\n時間解開以前\n完成封印。\n不然……\n反正\n一切\n都完了。', 'stern'); await wait(.3); g.emote(pa, '!'); await wait(.3); await pS('等一下！\n艾斯波……\n快要\n死掉了！', 'shock'); g.emote(al, '!'); await pS('我聽得到……\n聲音\n越來越小。\n沒有時間了！\n怎麼辦？', 'shout'); await dS('沒有\n別的辦法。\n只能找\n眼睛\n看得到的\n地方。', 'stern'); await pS('可是\n要是\n不在這裡呢！', 'shout'); await wait(.6); turn(du, 'left'); await dS('那就完了。\n我們的運氣\n也只有\n這樣。', 'calm'); await wait(.7); await cS('……你說得\n沒錯。\n進去吧。', 'stern'); await lS('大家\n不要走散了。', 'tense');
  await roam5(g, { hero: al, mate: rest, at: 'mine1', tip: '往坑道的深處走，找第四個十字', stop: (h, k) => k === 'mineh' && h.x > -6.4 && 'deep' }); g.done.crack86 = 1; await fade(1, .6);
}

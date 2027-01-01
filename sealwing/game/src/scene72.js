// 第一章第六十三段：唱歌。情節照原作（影片 22）：出發前一晚，菲奧林睡不著，來找多倫；封印魔法對一個人只能用一次，多倫說：怕的話就唱歌
import { say, wait, walk, turn, look, fade, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { roam5 } from './scene32.js';
import { put } from './scene34.js';
import { crew, gather, scene } from './scene53.js';
import { DONE69 } from './scene69.js';
export async function scene72(g) {
  const c = await crew(g, 'suite', 'tavern', 'den'), { du, pa, al, cl, be, all, rest, dS, pS, lS, cS, fS } = c, { suite, tavern, den } = g; Object.assign(g.done, DONE69, { spar69: 1, fran: 1, old70: 1, espo71: 1 });
  if (g.part < 2) {
  // ── 半夜的客房
  g.allOff(); suite.night(1); g.enter(suite); g.clearFolk('suite'); playMusic('night', 1, true); const bed = g.sleep(suite, -2.8, -2.0, 'doulun', 'blue'), zS = (t, f = 'calm') => say({ x: -2.8, z: -2.4, tall: 1.2, mesh: { position: { y: 0 }, visible: true } }, '多倫', t, { face: f }); put(be, 4.4, -2.6, 'down'); look(-1.4, -1.0); close(1.1); g.snap(); await fade(0, 1.4); await wait(.8); await zS('嗯……\n嗯嗯……'); sfx('step'); await walk(be, [[3.6, -1.0], [-1.0, -.7]], 1.3); turn(be, 'left'); await wait(.8); await zS('……咳！'); await fade(1, .4); bed.removeFromParent(); const sit = g.still(suite, 'doulunS', -2.1, -1.0, { tall: 1.25 }), sS = (t, f = 'calm') => say(sit, '多倫', t, { face: f }); await fade(0, .5); await sS('……是你啊，\n老頭子。\n站在那裡\n幹什麼？', 'annoyed'); await fS('覺得怪怪的，\n過來看看。'); await sS('吵醒你了？'); await fS('沒有。\n我本來\n就睡不著，\n一直翻身。'); await wait(.5); await sS('……別想\n那麼多。\n你只要想\n封印咒文\n就好了。'); await wait(.9); await fS('多倫。\n你知道\n封印魔法嗎？'); await sS('魔法的事\n別問我。'); await fS('把一個生命\n完全關起來。\n不讓它死，\n也不讓它活。'); await fS('這麼殘忍的\n魔法，\n都有限制。\n一個人，\n對一個對象，\n只能用一次。'); await sS('只有一次？'); await fS('要是我\n封印過她，\n以後就再也\n不能封印她了。\n要換\n別的人來。'); await wait(.7); await sS('…………\n那不要失敗\n不就好了。'); await fS('……要是\n失敗了呢？'); await sS('那換我\n來試試看？\n你問我，\n我怎麼知道。', 'annoyed'); await wait(.8); await fS('…………'); await sS('……你在怕？'); await wait(.5); await fS('要聽\n老實話嗎？'); await sS('不要。\n說謊吧。'); await wait(1.1); await fS('…………'); await wait(.5); await sS('……真麻煩。\n喂。\n怕的話，\n就唱歌。', 'annoyed'); g.emote(be, '?'); await fS('唱歌？'); await sS('對。\n隨便唱什麼\n都行。\n小時候\n學過的那種。'); await fS('見到\n卡莉蓮恩，\n唱歌？'); await sS('很好玩吧。'); await wait(1.0); await fS('…………\n我考慮看看。'); await walk(be, [[1.4, -.6], [3.8, -1.2]], 1.4); turn(be, 'left'); await wait(.5); await fS('唱歌……啊。'); await walk(be, [4.4, -3.4], 1.4); await wait(.6); hush(true, 1.5); await fade(1, 1.6); sit.show(false); suite.night(0); hush(false);
  await scene(g, tavern, [[du, 1.0, 1.4, 'down'], [al, -.4, 1.2, 'down'], [cl, .3, 2.2, 'up'], [pa, 2.2, 1.9, 'left'], [be, 1.9, .7, 'down']], [.8, 1.0], { folk: 'tavern', music: 'yelin', fresh: true }); await pS('大家早……', 'worry'); await cS('里歐派人\n來說，\n人找齊了。', 'calm'); await dS('那就去吧。\n跟巴克\n說一聲。', 'calm'); await lS('……好。', 'calm');
  await roam5(g, { hero: al, mate: rest, at: 'tavern', wild: false, tip: '準備好了，就去皇宮的書房找巴克', stop: (h, k) => k === 'den' && h.z < 2.6 && 'buck' });
  }
  // ── 準備好了嗎
  for (; ;) {
    g.mode = 'cut'; g.halt?.(); if (g.part > 1) { await scene(g, den, [[al, 0, 2.0, 'up'], [cl, .9, 2.3, 'up'], [du, -.9, 2.3, 'up'], [pa, 1.7, 2.9, 'up'], [be, -1.7, 2.9, 'up']], [.2, .6], { folk: 'den', music: 'court' }); g.part = 1; } const bu = den.folk.find(a => a.npc === 'buck'), ri = den.folk.find(a => a.npc === 'rio'); look(.3, .2); await gather([[al, .3, .8, 'up'], [cl, 1.1, 1.2, 'up'], [du, -.7, 1.3, 'up'], [pa, 1.9, 2.0, 'up'], [be, -1.5, 2.0, 'up']]); await say(bu, '巴克', '都準備好了。\n要出發\n去特利密亞山\n了嗎？'); if (!await g.ask(['出發', '等一下'], { title: '跟巴克他們一起去特利密亞山' })) { await say(ri, '里歐', '馬車\n已經在\n前庭等了。'); break; }
    await say(bu, '巴克', '是。\n我在這裡\n等您。'); await roam5(g, { hero: al, mate: rest, at: 'den', wild: false, tip: '準備好了，再回來找巴克', stop: ((gone = false) => (h, k) => { if (k !== 'den') gone = true; return k === 'den' && (gone || h.z > 2.2 && (gone = true, false)) && h.z < 1.9 && 'buck'; })() });
  }
  await g.exp(3000); g.rest_(); await fade(1, 1.2);
}

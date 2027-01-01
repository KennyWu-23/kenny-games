// 第一章第七十八段：光的十字。情節照原作（影片 27）：派蒂亞喊出「時間不夠了」的那一刻，洞頂裂開，照進來的光在地上拼成一個十字；封印成功了……可是多倫抬起頭說：「她來了。」
import { say, wait, walk, turn, look, fade, shake, tween, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { burst, dust } from './fx.js';
import { put } from './scene34.js';
import { crew, gather, scene } from './scene53.js';
import { DONE86 } from './scene86.js';
import { sealing, five5 } from './scene81.js';
import { LIT } from './mine.js';
// 卡莉蓮恩（站著、頭髮和光圈飄在背後的樣子）
export const wrath = (g, m, x, z) => { const b = g.beast(m, 'kalz', x, z); b.sync(); b.low = true; return b; };
export const quake = (m, k = .8, n = 5) => { sfx('boom'); shake(k); for (let i = 0; i < n; i++) dust(m.air, -7 + Math.random() * 14, -3 + Math.random() * 6); };
export async function scene87(g) {
  const c = await crew(g, 'mineh', 'sealsky'), { du, pa, al, cl, be, all, dS, pS, lS, cS, fS } = c, { mineh: m } = g, [x, z] = LIT; Object.assign(g.done, DONE86, { crack86: 1 }); m.more.cross(0);
  if (g.part < 2) {
  await scene(g, m, [[du, -3.6, .2, 'right'], [pa, -4.8, 1.0, 'right'], [al, -2.6, 1.5, 'right'], [cl, -5.0, -.5, 'right'], [be, -6.2, .7, 'right']], [-2.4, .4], { clear: 'mineh', music: 'mine', fresh: true }); await dS('……什麼都\n沒有。', 'tense'); await pS('艾斯波\n快不行了……\n多倫！', 'shout'); await dS('我也知道！\n不要吵！', 'shout'); await lS('快、\n快點找！\n分開找！', 'tense'); await all(walk(du, [2.8, -2.6], 4.6), walk(al, [3.0, 2.9], 4.6), walk(cl, [-3.4, -2.9], 4.2), walk(be, [-4.4, 2.6], 3.6), walk(pa, [-2.2, .9], 2.6)); turn(du, 'up'); turn(al, 'down'); turn(cl, 'up'); await wait(.6); await cS('這邊\n沒有……！', 'worry'); await lS('這邊\n也沒有！', 'shout'); await wait(.3); look(-1.6, .4); playMusic(null, .6); await pS('……不行了。', 'worry'); await pS('時間……\n已經……', 'worry'); await wait(1.2); hush(true, .05); await fade(1, .08, '#ffffff'); await wait(.5); await fade(0, .5, '#ffffff'); hush(false); g.tremor = .5; quake(m, 2.4, 8); for (const a of [du, al, cl, be, pa]) g.emote(a, '!'); await wait(.9); quake(m, 1.8, 6); await dS('動了……！\n時間\n開始動了！', 'shout'); sfx('boom'); shake(2.8); await wait(.4);
  // 洞頂裂開，光照下來
  g.tremor = .2; look(x, z - .3); sfx('crack'); for (let i = 0; i < 20; i++) { burst(m.air, x + (Math.random() - .5) * 4, 4.4, z + (Math.random() - .5) * 2, { n: 2, v: .8, up: -1, g: 9, size: .12, life: .9, color: [0x8a8090, 0x6a6272] }); await wait(.03); } playMusic('feather', .8, true); await tween(2.6, k => m.more.cross(k)); await wait(.9); turn(pa, 'right'); await pS('……什麼？', 'calm'); for (const [a, d] of [[du, 'down'], [al, 'up'], [cl, 'right'], [be, 'right']]) turn(a, d); await dS('這是\n什麼……？', 'calm'); await lS('洞頂裂開……\n光\n從外面\n照進來……？', 'shock'); await wait(.6); await cS('光的……\n十字……', 'shock'); await wait(1.0); g.emote(cl, '!'); await cS('這就是……\n第四個\n十字？', 'shock'); await wait(.4); g.emote(pa, '!'); await pS('是這裡！\n火之柱……\n就是這裡！', 'shout'); await pS('菲奧林！\n快點\n封印！', 'shout');
  } else await scene(g, m, five5(g, LIT), [x, z - .2], { clear: 'mineh', music: 'feather', fresh: true });
  m.more.cross(1); await gather(five5(g, LIT), 5); await wait(.2);
  await sealing(g, m, LIT, ['火啊。', '你是最後一個，也是最先的一個。', '為了還想活下去的人，', '再燒一次吧。'], { clear: 'mineh' });
  // ── 結束了……
  await fS('……成功了。'); await wait(.5); await cS('不搖了……', 'shock'); await cS('聖麗慈……\n封印好了……！', 'smile'); g.emote(pa, 'note'); await pS('萬歲——！', 'grin'); await walk(pa, [x - 1.0, z + .3], 4); await pS('結束了！\n全部\n都結束了！', 'grin'); await cS('太好了……', 'smile'); await wait(.9); await lS('…………', 'calm'); await wait(.7); playMusic(null, 1.4); turn(du, 'up'); await dS('…………', 'stern'); await wait(.6); turn(al, 'left'); await lS('多倫？', 'calm'); await wait(.9); await dS('……來了。', 'stern'); g.emote(al, '!'); await dS('她來了，\n阿路思。', 'stern');
  // ── 卡莉蓮恩
  g.tremor = .25; sfx('warp'); await fade(.6, .25, '#6a50ff'); await gather([[be, -2.9, .6, 'right'], [pa, -1.1, 1.0, 'right'], [du, .5, -1.1, 'right'], [cl, -1.6, 2.5, 'right'], [al, .9, 2.0, 'right']], 9); const q = wrath(g, m, 4.9, -.1), qS = (t, f = 'calm') => say(q, '卡莉蓮恩', t, { face: f }); playMusic('doom', 1, true); quake(m, 2.2, 7); look(2.0, .1); await fade(0, .5, '#6a50ff'); await wait(.5); await pS('卡莉蓮恩……！\n怎麼可能……！', 'shock'); await qS('你們……'); await qS('竟敢……\n竟敢……！'); await qS('我一定……\n要把你們\n送進地獄！'); sfx('aura'); shake(1.2); await qS('去死！\n全部\n去死！'); q.pose(1); sfx('bolt'); for (let i = 0; i < 9; i++) { const k = i / 8; burst(m.air, 3.9 - 4.6 * k, 1.5 - .5 * k, .5 + .5 * k, { n: 5, v: .5, up: .2, g: 0, size: .15, life: .35, color: [0xa080ff, 0xffffff], glow: 5 }); await wait(.025); } sfx('hit'); shake(1.4); g.emote(pa, '!'); await pS('呀啊！', 'shout'); q.pose(0); await walk(pa, [-2.2, 1.6], 7); turn(pa, 'right');
  // ── 菲奧林抱住她
  hush(true, .2); await walk(be, [[1.6, -.2], [4.05, .75]], 9); turn(be, 'right'); sfx('hit'); shake(.8); hush(false); for (let i = 0; i < 12; i++) burst(m.air, 4.2, .4 + i * .14, .7, { n: 3, v: .7, up: .7, size: .1, life: .7, color: [0xfff0a0, 0xffffff], glow: 4 }); be.low = true; await dS('老頭子！？', 'shout'); await qS('菲奧林！\n放手！\n你這是\n什麼意思！'); await all(cS('菲奧林！', 'shock')); await fS('多倫。\n我\n來擋住她。'); await fS('不用\n我的封印。\n只靠\n你們的力量，\n也打得贏她。'); sfx('quake'); shake(1.6); await qS('走開！\n放開我！'); await dS('這……\n老頭子……', 'tense'); await fS('……多倫。\n我這次\n真的\n盡力了。'); await fS('這樣\n還擋不住她，\n那就\n都是你們的錯。\n知道嗎？\n我該做的，\n都做完了。'); await dS('…………', 'tense'); await wait(.8); await fS('多倫。\n你\n在想什麼？'); await fS('沒有時間了！'); await wait(.3); sfx('unsheathe'); hush(true, .3); await dS('……可惡！', 'shout'); g.done.light87 = 1; await g.exp(8000); await fade(1, .3, '#ffffff'); g.tremor = 0; q.dispose(); be.low = false;
}

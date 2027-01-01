// 第一章第七十二段：十字湖。情節照原作（影片 25）：克蕾亞猜對了，湖中間的小島上嵌著一個十字；菲奧林把封印的咒文用在大地上，第一根柱子穩住了
import { say, wait, walk, turn, look, fade, shake, tween, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { burst } from './fx.js';
import { crew, gather, scene } from './scene53.js';
import { DONE77 } from './scene77.js';
import { ISLE } from './mine.js';
export const DONE81 = { ...DONE77, kal77: 1, seal78: 1, wing79: 1, back80: 1 }, CRED = [0xffb060, 0xff6a50, 0x80c8ff, 0x90ff90, 0xfff0a0];
// 五個人站在十字的五個邊（照影片裡的位置）：菲奧林在北邊，多倫西北，派蒂亞西邊，克蕾亞東邊，阿路思南邊
export const five5 = (g, [x, z]) => [[g.be, x + .2, z - 2.5, 'down'], [g.du, x - 1.9, z - 1.9, 'right'], [g.pa, x - 2.7, z + .7, 'right'], [g.cl, x + 2.6, z, 'left'], [g.al, x + .7, z + 2.4, 'up']];
// 封印一根柱子：咒文的光、星雲裡的光塔，再回到十字旁邊。lines＝菲奧林唸的幾句
export async function sealing(g, m, [x, z], lines, o = {}) {
  const sky = g.sealsky, be = g.be, L = five5(g, [x, z]); playMusic('chant', .8, true); for (let i = 0; i < 18; i++) { const a = i * .7; burst(m.air, be.x + Math.cos(a) * .9, m.height(be.x, be.z) + .1 + i * .07, be.z + .1 + Math.sin(a) * .5, { n: 2, v: .1, up: 1.1, g: -.4, size: .1, life: 1, color: [0xd0b0ff, 0xffffff], glow: 3 }); i % 3 === 0 && L.forEach(([a], j) => burst(m.air, a.x, m.height(a.x, a.z) + .3, a.z + .2, { n: 2, v: .2, up: 1.2, g: -.4, size: .09, life: 1, color: [CRED[j], 0xffffff], glow: 3 })); await wait(.06); }
  sfx('blast'); await fade(1, .4, '#ffffff'); g.allOff(); g.enter(sky); look(0, 0); close(.66); g.snap(); sky.tower(0); await fade(0, .9, '#ffffff'); const s = lines.length * 3.7, V = g.verse({ over: true }, ...lines); await tween(s * .92, k => sky.tower(Math.min(1, k * 1.15))); await V; sfx('boom'); await fade(1, .8, '#ffffff'); await wait(.5);
  await scene(g, m, L, [x, z + .6], { clear: o.clear, music: null, dark: true }); g.tremor = 0; sfx('quake'); shake(.9); await fade(0, 1.3, '#ffffff'); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; burst(m.air, x + Math.cos(a) * 1.9, m.height(x, z) + .3, z + Math.sin(a) * 1.55, { n: 2, v: .1, up: 1.4, g: -.3, size: .09, life: 1.2, color: [0xfff0b0, 0xffffff], glow: 3 }); } await wait(.8);
}
export async function scene81(g) {
  const c = await crew(g, 'lake', 'sealsky'), { du, pa, al, cl, be, dS, pS, lS, cS, fS } = c, { lake: m } = g, [x, z] = ISLE; Object.assign(g.done, DONE81); g.rest_();
  await scene(g, m, [[al, x - 2.4, z + 2.6, 'right'], [cl, x - 3.3, z + 2.2, 'right'], [du, x - 4.4, z + 2.9, 'right'], [pa, x - 5.3, z + 2.6, 'right'], [be, x - 6.4, z + 3.0, 'right']], [x - 1.4, z + .6], { clear: 'lake', music: 'forest', fresh: true }); await wait(.3); g.emote(pa, '!'); await pS('十字！\n真的是\n十字！', 'smile'); await cS('水往四邊\n流出去，\n中間……\n也是一個十字。\n……太好了。', 'smile'); await dS('所以呢？\n這堆木頭\n撐著\n整個聖麗慈？', 'calm'); await fS('看得到的\n只是記號。\n柱子\n在下面，\n很深的地方。'); await gather(five5(g, ISLE)); look(x, z + .6); await wait(.3); g.tremor = .12; sfx('quake'); shake(.5); await lS('又開始\n搖了……', 'tense'); await fS('那麼，\n開始\n看看吧。');
  await pS('加油，\n菲奧林！', 'smile'); await cS('拜託你了，\n菲奧林。', 'worry'); await lS('小心一點。', 'calm'); await dS('好好做啊，\n老頭子。\n失敗的話，\n你就完了。', 'annoyed'); await fS('……我知道。\n大家\n都會一起\n完了嘛。'); g.emote(du, '…'); await wait(.5);
  await sealing(g, m, ISLE, ['水啊。', '停在最後一次\n平靜的樣子。', '不要忘記\n你是什麼形狀。']);
  await pS('……？\n好像\n不太搖了？', 'calm'); await wait(.5); g.emote(cl, '!'); await cS('有效……！\n真的\n有效！', 'smile'); g.emote(pa, 'note'); await pS('太棒了！\n我就說嘛！', 'grin'); await dS('妳什麼都\n沒說。', 'annoyed'); await fS('還有三個。\n我的喉嚨\n可能會\n先倒。'); await wait(.3); turn(cl, 'down'); await cS('今天\n先在附近\n過一夜吧。\n天一亮，\n就去西卡拉。', 'calm'); g.done.lake81 = 1; await g.exp(8000); await fade(1, 1.1);
}

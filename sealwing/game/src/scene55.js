// 第一章第四十六段：藍眼要塞的門。情節照原作（影片 16 後段）：賽比斯的人都認得菲奧林；開門的卷軸解開了圓圈的封印。要塞裡面像個山洞，往東的橋被人砍斷了
import { say, wait, walk, turn, look, fade, shake, tween, close, crane, toast } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { burst, dust } from './fx.js';
import { roam5 } from './scene32.js';
import { SEAL } from './moorfolk.js';
import { crew, gather, scene } from './scene53.js';
export async function scene55(g) {
  const c = await crew(g, 'sebis', 'blue', 'moor'), { du, pa, al, cl, be, all, five, rest, dS, pS, lS, cS, fS } = c, [sx, sz] = SEAL; g.party.bag.scroll ||= g.done.fort ? 0 : 1;
  if (g.part < 2) {
  // ── 賽比斯：大家都認得他
  const { sebis } = g; await scene(g, sebis, [[be, 3.2, 3.0, 'up'], [pa, 2.1, 3.8, 'up'], [al, 4.2, 3.9, 'up'], [cl, 1.4, 2.9, 'right'], [du, 5.1, 3.1, 'left']], [3.1, 2.4], { folk: 'sebis', music: 'village' }); const o = g.npc('sebis', 'frans', 3.2, -.6, 'down', null, { fixed: true }); await walk(o, [4.3, 1.6], 2.4); turn(o, 'down'); g.emote(o, '!'); await say(o, '村民', '啊，\n菲奧林！\n真的是你！'); await fS('好久不見。\n你的膝蓋\n好一點沒有？'); await say(o, '村民', '好多了，\n好多了！\n這次去了\n哪裡啊？\n孩子們\n都在等你呢！'); g.emote(pa, '?'); await pS('大家\n都認識你？', 'shock'); await fS('山上\n沒有賣\n麵包嘛。'); await cS('這個村子……\n巴宜\n好像從來\n沒有來過。', 'calm'); await fS('有人\n在保護它。\n從很久以前\n就是這樣了。'); await dS('……又是\n那種\n說一半的\n話。', 'annoyed'); await wait(.2); g.leaveNpc(o); g.fill('sebis', true);
  await roam5(g, { hero: al, mate: rest, at: 'sebis', tip: '去藍眼要塞，解開洞口的封印　　從村子東口往南走　　村子裡的人好像有話想跟菲奧林說', stop: (h, m) => m === 'blue' && Math.hypot(h.x - sx, h.z - sz - 2.4) < 2.6 && 'seal' });
  }
  const { blue: m } = g;
  if (g.part < 3) {
  // ── 解開封印
  if (g.part > 1) await scene(g, m, [[al, sx - .8, sz + 4.6, 'up'], [cl, sx, sz + 4.2, 'up'], [du, sx + .9, sz + 4.7, 'up'], [pa, sx - 1.5, sz + 5.4, 'up'], [be, sx + 1.4, sz + 5.5, 'up']], [sx, sz + 2.6], { folk: 'blue', music: 'chant' }); g.mode = 'cut'; g.halt?.(); look(sx - .3, sz + 2.3); await gather([[cl, sx, sz + 2.5, 'up'], [al, sx - 1.5, sz + 3.2, 'up'], [du, sx + 1.5, sz + 3.2, 'up'], [pa, sx - 2.0, sz + 4.3, 'up'], [be, sx + .9, sz + 4.3, 'up']]); await cS('……就是\n這個圓圈。', 'calm'); await fS('畫得\n真漂亮。\n那位老先生，\n其實\n很厲害呢。'); await dS('快唸吧。', 'calm'); hush(true, .4); await cS('愛利歐思\n守護的門啊。\n我們不是\n來搶的，\n是來讀的。', 'calm', { mode: 'poem' }); await cS('把眼睛\n張開吧。', 'calm', { mode: 'poem' }); sfx('charge'); for (let i = 0; i < 30; i++) { m.more.seal(1 + i * .012); for (let j = 0; j < 2; j++) { const a = i * .5 + j * 3.14; burst(m.air, sx + Math.cos(a) * 1.4, m.height(sx, sz + 1.4) + 1.3 + Math.sin(a) * 1.2, sz + 1.0, { n: 2, v: .2, up: .3, g: 0, size: .09, life: .8, color: [0xffffff, 0xa8ccff], glow: 3.2 }); } await wait(.035); } sfx('blast'); await fade(1, .12, '#ffffff'); m.more.unseal(); m.more.seal(1); g.done.fort = 1; g.party.bag.scroll = 0; g.fill('blue', true); await fade(0, .8); shake(.6); sfx('quake'); for (let i = 0; i < 6; i++) dust(m.air, sx - 1 + i * .4, sz + 1.5); hush(false, .5); await wait(.6); g.emote(pa, '!'); await pS('石頭\n不見了！', 'shock'); await dS('……走吧。', 'calm'); await g.need('fa');
  }
  // ── 要塞入口：斷掉的橋
  await g.need('fa', 'cave'); const { fa } = g; await fade(1, .6); await scene(g, fa, [[al, -12.6, 2.2, 'right'], [cl, -11.8, 2.9, 'right'], [du, -11.0, 2.0, 'right'], [pa, -13.4, 2.9, 'right'], [be, -13.6, 1.8, 'right']], [-11.4, .8], { music: 'cave', fresh: true }); g.title('藍眼要塞　入口'); await wait(.5); await pS('這裡是……\n要塞？\n怎麼看\n都是山洞啊。', 'worry'); await fS('是人挖的。\n三百年前，\n人們躲在\n地底下\n跟法莉亞\n打仗。'); await lS('這麼深的\n坑……\n小心腳下。', 'tense');
  await roam5(g, { hero: al, mate: rest, at: 'fa', tip: '往裡面走', guard: { fa: { fb: async () => { await pS('先看看\n那邊的橋嘛！', 'smile'); } } }, stop: (h, k) => k === 'fa' && h.x > 6.9 && 'bridge' });
  g.mode = 'cut'; g.halt?.(); look(9.0, .2); await gather([[al, 8.3, .9, 'right'], [pa, 8.2, -.3, 'right'], [du, 7.0, 1.3, 'right'], [cl, 6.9, .3, 'right'], [be, 5.9, .8, 'right']]); await pS('路斷掉了！', 'shock'); await walk(du, [7.4, 1.9], 2); await dS('……繩子的\n切口\n很整齊。\n好像是\n有人\n故意的。', 'stern'); await fS('不是野獸\n咬的。\n是人。'); turn(al, 'left'); await lS('有人\n比我們\n先到了？', 'tense'); await pS('誰會\n來這種\n地方啊？', 'worry'); await cS('會不會是\n法莉亞教團\n剩下的人……？', 'worry'); await dS('反正\n這邊\n過不去。\n回去找\n別的路。', 'calm'); g.done.bridge = 1; await g.exp(4000); await wait(.4); await fade(1, .7);
}

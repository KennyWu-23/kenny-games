// 第一章第七十一段：四個十字。情節照原作（影片 24 最後）：克蕾亞說出四根柱子的線索：十字形的湖、山、樹林、岩石；五個人走過停住的世界，穿過裂縫，回到自己的次元
import { say, wait, walk, turn, look, fade, shake, tween, close, view } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { roam5 } from './scene32.js';
import { put } from './scene34.js';
import { crew, gather, scene } from './scene53.js';
import { DONE77 } from './scene77.js';
import { RIFT } from './rift.js';
import { ISLE } from './mine.js';
export async function scene80(g) {
  const c = await crew(g, 'khall', 'trimtop'), { du, pa, al, cl, be, all, rest, dS, pS, lS, cS, fS } = c, { khall, trimtop } = g; Object.assign(g.done, DONE77, { kal77: 1, seal78: 1, wing79: 1 });
  if (g.part < 2) {
  await scene(g, khall, [[cl, 0, 1.4, 'down'], [al, -1.7, 2.1, 'right'], [be, 1.8, 2.0, 'left'], [du, 1.1, 3.4, 'up'], [pa, -.9, 3.5, 'up']], [0, 1.2], { folk: 'khall', music: 'feather', fresh: true, dark: true }); view.gray = 1; await fade(0, 1.4); await cS('派蒂亞，\n沒事了嗎？', 'worry'); await pS('嗯！\n睡一下\n就不痛了。', 'smile'); g.emote(du, '…'); await wait(.5); await cS('四根柱子。\n我想過了。', 'calm'); await cS('「四個方向，\n四個標誌」。\n指的應該是\n東、南、\n西、北。', 'calm'); await cS('「四」這個字，\n也可以\n看成\n往四邊\n伸出去\n的樣子。\n……十字。', 'stern'); g.emote(pa, '!'); await pS('啊！\n我好像\n看過！\n旅行的時候！', 'shock'); await cS('十字形的湖、\n十字形的山、\n十字形的樹林、\n十字形的岩石。', 'calm'); await cS('東邊\n有十字湖。\n西邊的\n埃思德倫\n有樹林。\n南邊的西卡拉\n有小山坡。', 'stern'); await wait(.3); await dS('最後\n一個呢？', 'calm'); await cS('還不知道。\n……可是\n一定\n找得到。', 'stern'); await dS('要是\n妳想錯了呢？', 'calm'); await wait(.5); await cS('那就\n走過去，\n用自己的眼睛\n看。', 'smile'); await fS('繞聖麗慈\n一整圈\n的旅行啊。'); await pS('你們在\n慢什麼啦！\n沒有時間了，\n快點去！', 'shout'); await dS('……\n妳還\n真有精神。', 'annoyed'); await pS('因為……\n這是艾斯波\n留給我們的\n時間嘛。', 'worry'); await wait(.8); await lS('走吧。', 'calm');
  }
  else { await scene(g, khall, [[al, 0, 3.6, 'down'], [cl, .9, 3.0, 'down'], [du, -.9, 3.1, 'down'], [pa, 1.6, 2.4, 'down'], [be, -1.6, 2.4, 'down']], [0, 3], { folk: 'khall', music: 'feather', fresh: true }); view.gray = 1; }
  await roam5(g, { hero: al, mate: rest, at: 'khall', wild: false, tip: '時間停住了　　沿著原路走回山頂的裂縫', guard: { khall: { km0: async () => { await cS('不能再\n浪費時間了。', 'stern'); } }, trimtop2: { rift: async () => { g.sig = 'rift'; return false; } } }, stop: (h, k) => k === 'trimtop2' && h.z < RIFT[1] + 1.9 && Math.abs(h.x) < 1.6 && 'rift' });
  // ── 顏色回來了
  g.mode = 'cut'; g.halt?.(); g.done.back80 = 1; sfx('warp'); await fade(1, .8, '#ffffff'); trimtop.more.hot?.(.25); await scene(g, trimtop, [[al, 0, -3.3, 'down'], [cl, 1.3, -3.6, 'down'], [du, -1.3, -3.5, 'down'], [pa, .7, -2.0, 'down'], [be, -2.5, -2.9, 'down']], [0, -1.6], { clear: 'trimtop', music: 'forest', fresh: true, dark: true }); view.gray = 1; await fade(0, 1.2, '#ffffff'); await wait(.6); await tween(2.2, k => { view.gray = 1 - k; }); await wait(.7); g.emote(pa, '!'); await pS('有顏色了……！', 'smile'); await lS('風也\n在吹。', 'smile'); await fS('這邊的時間\n還在走。\n她那邊，\n還停著。'); await wait(.5); turn(pa, 'up'); await pS('……艾斯波。\n謝謝你們。', 'worry'); await wait(1.2); await cS('不知道\n能撐\n多久。\n我們\n要快。', 'stern'); await dS('先去哪裡？', 'calm'); await cS('最近的\n那一個。\n東邊的……\n十字湖。', 'stern'); await g.exp(8000); g.rest_();
  await roam5(g, { hero: al, mate: rest, at: 'trimtop', tip: '下山，往南走到大路，再往東邊的十字湖　　（可以從首都坐馬車）', stop: (h, k) => k === 'lake' && Math.hypot(h.x - ISLE[0], h.z - ISLE[1]) < 5.4 && 'isle' }); await fade(1, .9);
}

// 第一章第六十八段：等你們很久了。情節照原作（影片 24）：卡莉蓮恩坐在王座上，說她等得快悶死了；五個人跟她的最後一戰
import { say, wait, walk, turn, look, fade, shake, tween, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { burst } from './fx.js';
import { roam5 } from './scene32.js';
import { put } from './scene34.js';
import { crew, gather, scene } from './scene53.js';
import { DONE75 } from './scene75.js';
import { SEAT } from './rift.js';
// 坐在王座上的卡莉蓮恩（整張圖，王座也畫在裡面）
export const enthrone = (g, m) => { const s = g.figure(m, 'kalsit', SEAT[0], SEAT[1] + .25, { tall: 3.1, sw: 2.2 }); return { x: SEAT[0], z: SEAT[1] + .3, tall: 2.9, side: 104, fig: s, mesh: s.mesh, out() { s.show(false); const i = g.stills.indexOf(s); if (i >= 0) g.stills.splice(i, 1); } }; };
export const DONE77 = { ...DONE75, over75: 1, maze76: 1, glass: 1 };
export async function scene77(g) {
  const c = await crew(g, 'klong', 'kthr'), { du, pa, al, cl, be, all, rest, dS, pS, lS, cS, fS } = c, { klong, kthr } = g; Object.assign(g.done, DONE77);
  if (g.part < 2) {
  // ── 門前面
  await scene(g, klong, [[al, 12.9, .5, 'right'], [du, 11.6, 1.1, 'right'], [cl, 11.7, -.5, 'right'], [pa, 10.4, -.3, 'right'], [be, 10.2, 1.5, 'right']], [11.4, .2], { clear: 'klong', music: 'kpal', fresh: true }); await dS('在這裡。\n就在\n這道門後面。', 'stern'); await pS('…………', 'worry'); await fS('她應該也\n知道\n我們來了。'); await dS('那幹嘛\n乖乖坐著等？\n在打\n什麼主意？', 'annoyed'); await fS('……這個嘛。'); await wait(.3); turn(al, 'left'); await cS('她在等我們，\n更好。\n這一次，\n不會再\n讓她跑掉了。', 'stern'); await dS('說得也是。', 'calm'); await wait(.3); turn(du, 'down'); await dS('老頭子。\n要唱哪一首，\n想好了嗎？', 'calm'); await wait(.5); await fS('……還在想。'); await dS('快一點啊。', 'annoyed'); await wait(.5); await lS('……那麼，\n走吧。', 'tense');
  await roam5(g, { hero: al, mate: rest, at: 'klong', wild: false, tip: '準備好了，就走進東邊的門', stop: (h, k) => k === 'kthr' && 'seat' }); g.mode = 'cut'; g.halt?.(); await fade(1, .5);
  }
  // ── 王座
  await scene(g, kthr, [[al, 0, 2.2, 'up'], [du, 1.3, 2.7, 'up'], [cl, -1.3, 2.7, 'up'], [pa, 2.6, 3.4, 'up'], [be, -2.6, 3.4, 'up']], [0, .6], { clear: 'kthr', music: null, dark: true }); hush(true, .1); let q = enthrone(g, kthr); const qS = t => say(q, '卡莉蓮恩', t, { face: 'gown' }); await fade(0, 1.6); await wait(.8); look(0, -.9); await wait(1.2); await qS('大家\n都來啦。'); await wait(.5); await qS('……我在等你們。\n等了\n好久好久。\n快要\n悶死了。'); await lS('……佩莉亞……', 'worry'); await qS('我們都\n浪費\n太多時間了。\n實現預言的\n人們啊。'); await wait(.4); for (const a of [al, du, cl]) g.emote(a, '!'); sfx('aura'); shake(.6); await dS('廢話少說！', 'shout'); await fS('把她打倒在地，\n我才有時間\n唸完咒文！'); await cS('大家，\n上！', 'stern'); hush(false); await fade(1, .25);
  await g.fight({ foes: ['kalx'], place: 'kfield', music: 'doom', lit: true, canFlee: false, tip: '落石和震波會打到所有人。看到她舉起雙手，就先防禦、先補血；被「頭暈」的人要重新集氣' });
  await g.exp(8000);
}

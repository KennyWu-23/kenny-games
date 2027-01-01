// 第一章第七十九段：不要看我的臉。情節照原作（影片 27 最後）：四個人跟卡莉蓮恩的最後一戰；她遮著臉逃走了；多倫和阿路思追進快要塌掉的礦坑
import { say, wait, walk, turn, look, fade, shake, tween, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { burst, dust } from './fx.js';
import { put } from './scene34.js';
import { roam5 } from './scene32.js';
import { crew, scene } from './scene53.js';
import { DONE86 } from './scene86.js';
import { wrath, quake } from './scene87.js';
import { LIT, CURL } from './mine.js';
export const DONE88 = { ...DONE86, crack86: 1, light87: 1 };
export async function scene88(g) {
  const c = await crew(g, 'mineh', 'mined', 'minez'), { du, pa, al, cl, be, all, dS, pS, lS, cS } = c, { mineh: m } = g, [x, z] = LIT; Object.assign(g.done, DONE88); m.more.cross(1);
  if (g.part < 2) {
  g.team('patia', 'doulun', 'alus', 'claire'); g.rest_(); await fade(1, 0);
  await g.fight({ foes: ['kalz'], place: 'mfield', music: 'last', lit: true, canFlee: false, tip: '她的魔法會讓人頭暈、變成石頭。看到她舉起雙手，就先防禦、先補血' });
  await scene(g, m, [[du, .6, -.6, 'right'], [al, .8, 1.3, 'right'], [pa, -1.3, .2, 'right'], [cl, -1.2, 1.9, 'right']], [2.2, .2], { clear: 'mineh', music: null, dark: true }); m.more.cross(1); let q = wrath(g, m, 4.6, .1); const qS = t => say(q, '卡莉蓮恩', t); hush(true, .1); g.tremor = .3; await fade(0, .6); await qS('……呵……\n呵呵……'); await dS('還站得起來\n……！', 'tense'); hush(false); playMusic('last', 1, true); for (let i = 0; i < 14; i++) { burst(m.air, 1.6 + Math.random() * 6, .1, -2 + Math.random() * 4.4, { n: 7, v: .5, up: 3.2, g: -1, size: .17, life: .9, color: [0xff8030, 0xffe080], glow: 6 }); i % 4 === 0 && (sfx('fire'), shake(.8)); await wait(.06); } await qS('燒掉吧……\n你們\n愛的東西，\n全部……！'); await pS('火……！', 'shock'); await dS('退後！\n再來一次！', 'shout'); await fade(1, .3, '#ff9040'); q.dispose();
  for (const d of g.party.list) { d.hp = Math.max(d.hp, Math.round(d.hpMax * .6)); d.ap = Math.max(d.ap, Math.round(d.apMax * .6)); }
  await g.fight({ foes: ['kalzf'], place: 'mblaze', music: 'last', lit: true, canFlee: false, tip: '她急了。火和落石會打到所有人，不要讓大家的血一起變少' });
  // ── 不要看我的臉
  await scene(g, m, [[du, .8, -.5, 'right'], [al, .5, 1.3, 'right'], [pa, -1.3, .2, 'right'], [cl, -1.2, 1.9, 'right']], [2.2, .2], { clear: 'mineh', music: null, dark: true }); m.more.cross(1); q = wrath(g, m, 4.6, .1); hush(true, .1); await fade(0, .8); await wait(.4); sfx('aura'); q.play('hurt', true); await qS('啊……\n啊啊啊啊……！'); await wait(.3); await qS('不要……'); await qS('不要\n看我的臉……！'); g.emote(al, '!'); q.play('hurt', true); shake(.5); await qS('不要看\n我的樣子！\n不要……！'); await wait(.5); await qS('……救我……'); await qS('誰來……\n救救我……！'); await wait(.3); sfx('warp'); for (let i = 0; i < 26; i++) { const a = i * 1.9; burst(m.air, 4.6 + Math.cos(a) * .9, .2 + (i % 13) * .22, .3 + Math.sin(a) * .3, { n: 3, v: .6, up: .8, g: -.5, size: .13, life: .9, color: [0xa890ff, 0xffffff], glow: 4 }); } q.dispose(); await wait(.9); await lS('……！！', 'shock'); hush(false); playMusic('mine', 1, true); await pS('去哪裡了？', 'shock'); g.tremor = .45; quake(m, 2.2, 8); await lS('礦坑\n要塌了！\n大家\n快出去！', 'shout'); await wait(.2); turn(du, 'left'); await dS('派蒂亞！\n帶公主\n先走！', 'shout'); await cS('多倫……！\n那你呢？', 'shock'); await dS('我去追她。\n在這裡\n放她走，\n她又會\n再醒過來。', 'stern'); await walk(du, [2.6, -1.4], 4); await pS('等一下！\n多倫！', 'shout'); await walk(pa, [1.1, -.8], 4); turn(du, 'left'); await dS('派蒂亞！', 'shout'); await wait(.6); await dS('……不要\n露出那種\n情人分手的\n表情。\n我現在\n沒有時間\n也沒有心情\n陪妳鬧。', 'annoyed'); await dS('去外面\n等我。\n知道了嗎？', 'calm'); await wait(1.0); await pS('……好。', 'worry'); await wait(.5); turn(pa, 'down'); await pS('克蕾亞公主，\n走吧！', 'shout'); await walk(al, [1.5, .3], 3); turn(cl, 'right'); await cS('阿路思……！', 'worry'); turn(al, 'left'); await lS('……我很快\n就去找您。', 'calm'); await wait(.4); quake(m, 1.6, 5); await all(walk(pa, [-10.6, .6], 5.4), walk(cl, [-10.8, 1.0], 5.0)); pa.show(false); cl.show(false); await wait(.3); turn(du, 'right'); await dS('……是\n後面那條路。\n走了。', 'stern'); g.done.last88 = 1; await g.exp(12000); g.rest_();
  } else { g.done.last88 = 1; await scene(g, m, [[du, 2.6, -1.4, 'right'], [al, 1.5, .3, 'right']], [2, -.6], { clear: 'mineh', music: 'mine', fresh: true }); pa.show(false); cl.show(false); }
  // ── 兩個人追進去
  g.tremor = .22; const shut = async () => { await dS('她不在那邊。', 'stern'); }; let on = true; (async () => { while (on) { await wait(4 + Math.random() * 4); if (on && g.mode === 'play') { sfx('quake'); shake(.7); } } })();
  await roam5(g, { hero: du, mate: [al], at: 'mineh', wild: false, tip: '追上卡莉蓮恩　　光的十字右上方，往北的路', guard: { mineh: { mine2: shut } }, stop: (h, k) => k === 'minez' && h.x > -5.2 && 'found' }); on = false; g.mode = 'cut'; g.halt?.(); g.tremor = 0; await fade(1, .9);
}

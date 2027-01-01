// 第一章第四十一段：妳的神的名字。情節照原作（影片 15 的中段）：石板說要跟著神的名字走，地板上鋪滿了字母；走廊盡頭克里斯帶著信徒等著，打完就跑；一個看起來很年輕的魔法師把他攔下來，又放他走
import { say, wait, walk, turn, look, fade, shake, tween } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { burst } from './fx.js';
import { roam5, cast5 } from './scene32.js';
import { N_ } from './scene28.js';
import { put } from './scene34.js';
import { four } from './scene45.js';
import { flock, words } from './spirefolk.js';
export async function scene50(g) {
  const { du, pa, al, cl, be } = g, all = (...a) => Promise.all(a), { dS, pS, lS, cS } = cast5(g), T4 = four(g), D = '多倫', C = '克蕾亞'; Object.assign(g.done, { gal: 1, dark: 1, gems: 1 }); await fade(1, .4); await g.need('vstar', 'vlet', 'vk', 'apse');
  const { vstar, vk } = g;
  if (g.part < 2) {
  g.enter(vstar); playMusic('tower', 1, true); const z = flock(g, vstar, [[2.4, -1.6, 'left']])[0]; put(du, -.6, .6, 'up'); put(al, .5, .8, 'up'); put(cl, -1.6, 1.2, 'up'); put(pa, 1.5, 1.4, 'up'); look(0, -.6); g.snap(); await fade(0, .9); await say(z, '信徒', '阿思達羅德大人！\n您在哪裡！\n求求您，\n救救我們啊……！'); await walk(z, [[.2, -2.6], [0, -3.8]], 3); z.show(false); z.out(); await dS('……連自己人\n都丟下了。', 'calm'); await cS('這裡\n又有\n刻著字的石板。', 'calm'); await walk(al, [1.9, -2.7], 2); turn(al, 'up'); await lS('我來唸。', 'calm'); await words(g, 'vstar'); turn(al, 'down'); await cS('……看了\n真不舒服。', 'annoyed'); await pS('阿思達羅德\n連卡莉蓮恩\n會逃到\n別的次元\n都知道嗎？', 'worry'); await cS('寫的人\n是愛利思娜。\n他只是\n抄下來而已。', 'calm'); await dS('跟著\n我的神走？', 'calm'); await lS('那就是……\n愛利歐斯？', 'calm'); await cS('不對。\n這裡是\n法莉亞的聖殿。\n這裡的神，\n是卡莉蓮恩。', 'stern'); await cS('她的名字，\n古代的寫法是\nGALADRIEL。', 'calm'); await dS('開什麼玩笑。\n叫我\n跟著那個魔女走？\n她什麼時候\n變成\n我的神了？', 'shout'); await cS('現在\n不是\n鬧脾氣的時候！', 'shout'); await wait(.3); g.emote(du, '…'); await wait(.6);
  } else g.done.word = 1;
  // ── 字母地板、最上層的走廊
  if (g.part < 3) {
  if (g.part > 1) { g.enter(vk); g.fill('vk', true); put(al, -13, 0, 'right'); put(cl, -13.8, .6, 'right'); put(du, -14, -.4, 'right'); put(pa, -14.2, .9, 'right'); look(-12, 0); g.snap(); await fade(0, .8); }
  await roam5(g, { hero: al, mate: [cl, du, pa], at: g.part > 1 ? 'vk' : 'vstar', tip: '往南走到字母的地板　　照著 G－A－L－A－D－R－I－E－L 的順序，一排踩一格', stop: (h, k) => k === 'vk' && h.x > 5.6 && 'kris' });
  // ── 克里斯
  g.mode = 'cut'; g.halt?.(); const kr = g.npc('vk', 'kris', 11.4, .2, 'left', null, { fixed: true }), kS = (t, f = 'calm') => say(kr, '克里斯', t, { face: f }), Z = flock(g, vk, [[12.4, -.9, 'left'], [12.5, 1.2, 'left']]); look(9.4, .1); playMusic('siege', .3); await all(walk(du, [8.2, .2], 3), walk(al, [7.0, -.5], 3), walk(cl, [7.0, 1.0], 3), walk(pa, [5.9, .3], 3)); for (const a of T4) turn(a, 'right'); await dS('總算\n見面了……', 'stern'); await cS('黑騎士……！', 'stern'); await kS('你們要是\n乖乖待在城裡，\n就不用\n吃這種苦了。'); await kS('我來\n好好\n教訓你們。'); await dS('我也正想\n這麼說。', 'grin'); await cS('你是\n修米絲的仇人，\n也是\n父王的仇人！', 'shout'); await wait(.3); await kS('仇人？\n……你們\n沒有資格\n說這個字。'); sfx('unsheathe'); await fade(1, .3); for (const a of Z) a.out();
  await g.fight({ foes: ['cultb', 'kris50', 'cultb'], music: 'altar', place: 'apse', canFlee: false, tip: '先把兩邊的信徒打倒，再一起打克里斯', intro: async a => { await wait(.3); await N_(a, 'claire', C, '這次絕對不會讓你跑掉！', 'stern', 1.5); await N_(a, 'doulun', D, '他是我的。別跟我搶！', 'grin', 1.5); } });
  put(du, 8.3, .4, 'right'); put(al, 7.1, -.5, 'right'); put(cl, 7.3, 1.2, 'right'); put(pa, 6.0, .4, 'right'); kr.x = 11.4; kr.z = .2; kr.show(true); turn(kr, 'left'); look(9.4, .1); playMusic('omen', .6); g.snap(); await fade(0, .6); await kS('呃……\n…………'); await cS('我要\n砍下你的頭，\n到父王面前\n謝罪！', 'stern'); await kS('叫我謝罪？\n……應該謝罪的，\n是誰！'); await kS('你以為\n我會向\n那種王家\n低頭嗎？'); sfx('dash'); await walk(kr, [14.4, 0], 7); kr.show(false); await dS('站住！', 'shout'); await walk(du, [13.6, 0], 6); await fade(1, .5); g.clearFolk('vk'); vk.filled = null;
  }
  // ── 走廊的另一頭：一個年輕的魔法師
  await g.need('uhall'); const { uhall: m } = g; g.allOff(); g.clearFolk('uhall'); m.filled = null; g.young(true); g.enter(m); const kr = g.npc('uhall', 'kris', -12, .2, 'right', null, { fixed: true }), kS = (t, f = 'calm') => say(kr, '克里斯', t, { face: f }), fS = t => say(be, '菲奧林', t); put(be, 4.6, .1, 'left'); be.show(false); look(-1.2, .1); g.snap(); await fade(0, .7); await walk(kr, [-2.3, .1], 4.4); await wait(.4); await kS('哈……哈……\n阿思達羅德……\n叫我們做這個\n做那個，\n自己\n從來不露面。'); await kS('你在哪裡！\n有種\n現在\n就出來啊！'); await wait(.5); hush(true, .2); be.show(true); await walk(be, [.1, .1], 1.6); g.emote(kr, '!'); await kS('……誰？'); await wait(.4); await kS('擋路的\n都一樣。\n讓開！', 'calm'); await fade(1, .3); hush(false); g.team('begg'); g.level(31, 'begg'); g.rest_();
  await g.fight({ foes: ['kris50b'], solo: 'begg', music: 'battle', place: 'apse', canFlee: false, tip: '這個年輕的魔法師好像很會用石頭的魔法。先用大地島，石頭會更重' });
  g.team('patia', 'doulun', 'alus', 'claire'); put(be, .0, .1, 'left'); kr.x = -2.2; kr.z = .1; turn(kr, 'right'); kr.show(true); look(-1.1, 0); playMusic('void', .8); g.snap(); await fade(0, .8); await kS('咳……！\n……你……\n你是誰？'); await fS('要珍惜\n你的性命。\n這裡\n已經完了。\n快逃吧。'); await fS('活下去\n不是\n丟臉的事。\n你不是還有\n非做不可的事嗎？'); await kS('…………'); await fS('這一次\n我放你走。'); await fS('卡莉蓮恩\n和阿思達羅德\n都走了。\n一個人\n守著這座空塔，\n有什麼用呢？'); await kS('……你到底\n是誰？！'); await fS('這個嘛。\n你一邊活，\n一邊\n慢慢想吧。'); await fS('還不走嗎？\n想留下來\n跟我聊天？'); await wait(.5); await kS('…………\n我會記住你。'); await walk(kr, [[-.4, 1.4], [4, 1.2], [9.4, .4]], 4); g.leaveNpc(kr); turn(be, 'right'); await wait(.5); await fS('那樣最好。\n……也許\n以後\n還會再見面呢。'); await wait(.6); await g.exp(6000); await fade(1, 1);
}

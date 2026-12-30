// 第一章第八段：回市民團。情節照原作（docs/story.md 第 25 段）：派蒂亞勸不住，多倫闖回據點，要找迪斯伯特問清楚；先後跟阿真、菲莉和孫打起來；迪斯伯特出現，卻說他除不掉多倫，放兩個人走
import { say, wait, walk, turn, look, fade, close } from './director.js';
import { playMusic, sfx } from './audio.js';
import { DOOR } from './camp.js';
const D = '多倫', P = '派蒂亞', E = '迪斯伯特', A = '阿真', F = '菲莉', N = '孫';

export async function scene17(g) {
  const { du, pa, de, mi } = g, [fei, zhen, sun] = mi, all = (...a) => Promise.all(a), dS = (t, face) => say(du, D, t, { face }), pS = (t, face) => say(pa, P, t, { face }), eS = (t, face) => say(de, E, t, { face });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }; g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(3.2); close(1); g.allOff(); g.wakeAll(); await fade(1, 0); await g.need('vale', 'camp', 'lodge'); g.clearFolk('lodge', 'loft', 'cellar', 'camp'); const { vale, camp, lodge } = g; lodge.night(0); g.loft?.night(0); g.cellar?.night(0); camp.night?.(0);
  // ── 走出馬達里
  g.enter(vale); playMusic('forest', 1.2, true); set(du, 2.1, 20.8, 'up'); set(pa, 3.0, 21.6, 'up'); look(2, 17.6); g.snap(); fade(0, 1.2); await all(walk(du, [2.2, 17.4], 1.9), walk(pa, [3.2, 17.8], 1.9)); await wait(.3); turn(pa, 'left'); await pS('多倫，\n現在我們要去哪裡？', 'calm'); await wait(.4); await pS('……難道，\n你要回市民團？', 'worry');
  const n = await g.ask(['回市民團', '……'], { title: '要去哪裡？', cancel: false }); if (n) { await pS('不要嚇我啦，多倫！', 'shout'); await pS('欸，要不要去首都看看？\n從很久以前開始，\n我就想在首都做一件……', 'smile'); await dS('…………', 'calm'); await pS('……沒有啦。\n只是想去走走看看。\n嘿嘿。', 'smile'); await wait(.3); turn(du, 'right'); await dS('首都，晚一點再說。\n我要先回市民團一趟。', 'calm'); } else turn(du, 'right');
  await pS('什麼？\n多倫，你瘋啦？', 'shock'); await pS('他們以為你已經死了耶！\n你到底要去做什麼？', 'shout'); await dS('我要見迪斯伯特。', 'stern'); await pS('多倫！\n算了啦！\n可能會死掉耶！', 'shout'); await dS('…………', 'stern');
  // ── 走回據點
  let at = 'vale', near_ = false; const guard = { lodge: {} }; for (; ;) {
    const q = await g.roamer({ hero: du, mate: pa, at, guard, tip: '往東走，回市民團的據點', stop: (h, m) => m === 'camp' && (!near_ && h.x > -9.6 && h.x < 11 ? 'beg' : Math.hypot(h.x - DOOR[0], h.z - DOOR[1]) < .85 && 'in') }); at = q.at; if (q.hit === 'in') break; near_ = true; turn(pa, du.dir);
    await pS('多倫，算了啦！\n偷偷摸摸跑來這裡，\n會死得很慘的！', 'worry'); await pS('求求你，\n我們回去吧！', 'worry'); await dS('你不要一直\n吱吱喳喳的！', 'annoyed'); await pS('多倫！\n拜託你，算了吧……', 'worry');
  }
  // ── 大廳
  g.leave = null; sfx('lid'); await fade(1, .6); g.allOff(); await g.need('planks'); g.enter(lodge); g.clearFolk('lodge'); const m1 = g.npc('lodge', 'mil', 3.6, .6, 'left'), m2 = g.npc('lodge', 'mil3', 2.8, 2.5, 'left'); set(zhen, 1.8, -.6, 'down'); set(fei, 5.6, -1.0, 'left'); set(sun, 6.4, .4, 'left'); set(du, -1, 3.2, 'up'); set(pa, -1.2, 3.5, 'up'); pa.show(false); look(0, 1.0); g.snap(); playMusic('night', .8); await fade(0, .6); await walk(du, [-.9, 1.6], 2.4); pa.show(true); await walk(pa, [-1.9, 2.5], 2.4); turn(du, 'right');
  await say(m1, '團員', '是……是多倫！'); await say(m2, '團員', '是幽靈！\n哇啊啊！'); await dS('讓開。\n我要見隊長。', 'stern'); await walk(zhen, [.9, 1.0], 3); turn(zhen, 'left'); await say(zhen, A, '你這個叛徒！\n你有什麼臉回來！'); await dS('讓開！', 'shout'); await wait(.3); sfx('unsheathe'); await say(zhen, A, '多倫……！\n你居然，拿劍對著我們！'); await dS('滾開！\n看在過去的交情，\n你不動手，\n我就放你一條命。', 'shout'); await wait(.4); await say(zhen, A, '…………\n你完全變了，多倫。'); await say(zhen, A, '我一直把你\n當成好朋友……\n真是恨死我自己了！');
  await g.fight({ foes: ['zhen'], canFlee: false, tip: '這一場不能逃' });
  set(du, -.9, 1.6, 'right'); set(pa, -1.9, 2.5, 'right'); set(zhen, 1.8, .4, 'left'); zhen.show(false); const zk = g.npc('lodge', 'mil2', 1.8, .2, 'left'); zk.kneel?.(1); m1.show(false); m2.show(false); set(fei, 3.8, -.4, 'left'); set(sun, 4.2, 1.4, 'left'); look(.8, .9); g.snap(); playMusic('night', .3); await fade(0, .5); await say(zk, A, '呃……！'); await all(walk(fei, [2.5, .6], 4), walk(sun, [2.2, 2.2], 4)); await say(fei, F, '多倫……\n你到底在幹什麼！\n快回去！'); await say(sun, N, '算了吧，多倫！'); await dS('…………', 'stern'); await dS('讓開。', 'stern');
  await g.fight({ foes: ['fei', 'sun'], canFlee: false, tip: '這一場不能逃' });
  set(du, -.2, 1.4, 'right'); set(pa, -1.6, 2.3, 'right'); fei.show(false); sun.show(false); const fk = g.npc('lodge', 'mil', 3.0, .2, 'left'), sk = g.npc('lodge', 'mil3', 2.4, 2.5, 'left'); look(1.2, .9); g.snap(); playMusic(null, .4); await fade(0, .5); await wait(.4); await pS('……多、多倫……\n不……不需要這樣吧……', 'worry'); await dS('…………', 'stern');
  // ── 迪斯伯特
  await wait(.4); sfx('creak'); set(de, 8.6, .8, 'left'); await walk(de, [5.2, 1.0], 1.7); turn(de, 'left'); playMusic('grief', 1.4); look(2.2, .7); await dS('迪斯伯特。', 'stern'); await eS('……終於來了。', 'calm'); await wait(.4); await dS('這種時候說這個，\n也許很奇怪……\n我……沒有…………', 'calm'); await wait(.4); await dS('……好了，算了。\n事情都到這個地步，\n還有什麼好說的。', 'stern'); await wait(.5); await eS('……憑我的力量，\n除不掉你嗎。', 'calm'); await dS('什麼？', 'stern'); await eS('你……\n還有，你想幫助的人……', 'calm'); await eS('連這一點都不知道，\n才是最大的混亂啊。', 'calm'); await eS('就這樣饒你一命……\n也許比較好。', 'calm'); await dS('…………', 'stern'); await walk(de, [4.2, 1.0], 1.4);
  await eS('別再欺負我的部下了。\n快離開吧，多倫。', 'stern'); await eS('下次見面的時候，\n我們就當作\n彼此是敵人吧。', 'stern'); await wait(.6); await dS('…………', 'calm'); await wait(.4); turn(du, 'left'); await walk(du, [[-.9, 2.2], [-1, 3.4]], 1.6); await all(walk(pa, [-1, 3.3], 1.8), fade(1, 1.1)); g.allOff(); g.clearFolk('lodge'); lodge.filled = 0;
  // ── 外面
  g.enter(camp); playMusic('camp', 1); set(du, DOOR[0], DOOR[1] + 1.6, 'down'); set(pa, DOOR[0] + 1.1, DOOR[1] + 1.5, 'left'); look(DOOR[0] + .4, 1.4); g.snap(); await fade(0, .8); await wait(.6); await dS('…………', 'calm'); await wait(.4); await pS('……現在在這裡，\n也沒什麼事可做了吧。', 'worry'); await pS('走吧，多倫。', 'calm'); await wait(.3); await pS('天也快黑了……\n今天，回修道院\n住一晚好不好？', 'smile'); await dS('……嗯。', 'calm');
  const shut = { camp: { lodge: async () => { await dS('……已經沒什麼\n好說的了。', 'calm'); } } }; await g.roamer({ hero: du, mate: pa, at: 'camp', guard: shut, tip: '往西走，回阿德修道院過夜', stop: (h, m) => m === 'yard' }); g.leave = null; await fade(1, .7); g.allOff();
}

// 序章第四段：橋斷了 → 各自往裡走。情節和順序照原作（docs/story.md 第 9 段），台詞重寫。
// 演出順序：多倫、派蒂亞回到吊橋，橋斷了 → 兩人走後，阿路思也跑到橋邊，前後腳錯過 → 玩家往裡走，洞穴開始搖 → 阿路思在空地發現牆縫，走進去 → 玩家走到底是死路（箱子），折回空地，走進同一道牆縫 → 結滿蜘蛛網的彎路，盡頭有東西
import { say, wait, walk, turn, jump, look, fade, until } from './director.js';
import { sfx, playMusic } from './audio.js';
import { HOLE } from './lair.js';
const D = '多倫', P = '派蒂亞', A = '阿路思';

export async function scene4(g) {
  const { du, pa, al, lie } = g, all = (...a) => Promise.all(a);
  const dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode }), aS = (t, face, mode) => say(al, A, t, { face, mode });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }, stop = (...l) => { for (const a of l) { a.moving = false; a.sync(0); } }, clear = () => { for (const a of g.cast) a.show(false); for (const o of Object.values(lie)) o.show(false); };
  const bodies = () => { const at = [['ka', 5.4, -3.0], ['kb', 3.9, -.7], ['ia', 7.4, 2.7], ['ji', 14.6, -.1], ['kc', 13.1, 2.2]]; for (const [k, x, z] of at) { lie[k].at(x, z); lie[k].show(true); } g.lair.lay(at.map(([, x, z]) => [x, z])); };      // 阿路思原本躺的地方空了
  // ── 橋斷了
  g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(); clear(); g.bridge.reset(); g.bridge.snap(true); g.enter(g.bridge); du.plain = true; set(pa, 21.4, -2.0, 'left'); set(du, 22.9, -1.7, 'left'); look(18.0, -1.5); g.snap(); playMusic('cave', 1.5, true); sfx('gust'); await wait(.4); fade(0, 1.4);
  await all(walk(pa, [18.3, -2.0], 3.8), walk(du, [19.9, -1.6], 3.8)); turn(pa, 'left'); turn(du, 'left'); await wait(.9); await dS('……開什麼玩笑。', 'stern'); await pS('橋……被炸斷了……', 'worry'); await dS('是剛才那場爆炸震斷的？還是說……早就……', 'stern'); await wait(.4);
  await dS('哼。意思是就算有人活下來，也別想走出去？\n那幫傢伙，沒有一個不惹人火大。', 'annoyed'); turn(pa, 'right'); await pS('那、那我們被關在這裡了嗎？\n出不去了？', 'worry'); await jump(pa, .24, .28); await pS('我不要啦——！', 'shout'); await wait(.3); await dS('…………', 'stern'); await pS('…………', 'worry');
  turn(du, 'right'); await wait(.5); await dS('一定還有別的路。進去裡面找。', 'calm'); all(walk(du, [27.6, -1.7], 3.8), wait(.35).then(() => walk(pa, [26.6, -1.8], 3.8))); await wait(1.3); await fade(1, .8); await wait(.9);
  // ── 前後腳錯過
  clear(); set(al, 24.6, -.6, 'left'); look(18.9, -.9); g.snap(); await fade(0, .9); await walk(al, [18.9, -.5], 3.8); turn(al, 'left'); await wait(.5); await aS('……橋！！', 'tense'); await wait(.4); await aS('怎、怎麼會……這下該怎麼辦……', 'tense'); await wait(.9); turn(al, 'right'); await aS('…………\n說不定還有別的路。到裡面看看吧。', 'calm');
  walk(al, [26.4, -1.6], 3.8); await wait(1.1); await fade(1, .8); await wait(.7);
  // ── 往裡面走
  clear(); g.enter(g.deep); set(du, -13.0, 1.0, 'right'); set(pa, -13.9, 1.2, 'right'); look(-9.4, .9); g.snap(); fade(0, 1); g.title('巢穴最深處　往裡面'); await all(walk(du, [-10.6, 1.0], 3.8), walk(pa, [-11.8, 1.1], 3.8));
  g.play(du, pa, '找別的路。一直往<b>裡面</b>走', { leave: h => h.z < -5.6 }); await until(() => g.exit); g.mode = 'cut'; stop(pa);
  // ── 洞穴在搖
  look(du.x + .3, -6.4); g.quake(1.05, 1.7); await wait(.3); turn(du, 'left'); await walk(pa, [du.x - 1.25, du.z + .15], 5); turn(pa, 'right'); await pS('哇啊啊啊——！', 'shout'); await wait(.4); await dS('……這洞穴不太牢靠。', 'stern'); await pS('多倫，這個洞一直在搖耶……！', 'worry'); g.quake(.45, .9); await wait(.7); await pS('嗚……我們不會被活埋在這裡吧！', 'shock'); turn(du, 'up'); await dS('閉嘴。吵死了。', 'annoyed'); await wait(.4); await fade(1, .8);
  const keep = [du, pa].map(a => [a.x, a.z]);
  // ── 阿路思走進牆縫
  clear(); g.enter(g.lair); g.lair.burn(true); bodies(); g.focus(3); set(al, 14.8, -3.2, 'up'); look(16.6, -3.0); g.snap(); await fade(0, .9); await wait(.4); turn(al, 'right'); await wait(.5); await walk(al, [18.2, -2.9], 1.8); turn(al, 'up'); await wait(1.1); await aS('嗯……？', 'calm'); await wait(.4); await aS('……好像沒有別的路了。\n從這裡進去看看……', 'calm');
  await walk(al, [HOLE[0], HOLE[1] - .9], 1.6); al.show(false); await wait(1.1); await fade(1, .8);
  // ── 走到底
  clear(); g.enter(g.deep); g.focus(); [du, pa].forEach((a, i) => set(a, ...keep[i], 'up')); look(du.x, du.z); g.snap(); fade(0, .8); g.tremor = 7; g.play(du, pa, '再往<b>裡面</b>走走看', { leave: h => h.z < -11.6 }); await until(() => g.exit); g.mode = 'cut'; stop(pa); look(4.2, -14.6); await walk(pa, [du.x + (du.x > 4.4 ? -1.2 : 1.2), du.z + .1], 3.8); turn(du, 'up'); turn(pa, 'up'); await wait(.5);
  await dS('……死路。', 'annoyed'); await pS('啊，那邊有個箱子耶！', 'grin'); turn(du, pa.x > du.x ? 'right' : 'left'); await dS('……拿了就走。回剛才的空地再找一次。', 'calm');
  g.play(du, pa, '這裡是死路。順著原路回<b>左邊</b>，再找一次空地', { leave: h => h.x < -12.2 }); await until(() => g.exit); g.mode = 'cut'; stop(pa); await fade(1, .7);
  // ── 回到空地
  clear(); g.enter(g.lair); bodies(); g.focus(2.4); set(du, -2.4, -2.0, 'right'); set(pa, -3.6, -1.9, 'right'); look(-.6, -1.8); g.snap(); fade(0, .9); await all(walk(du, [-.4, -2.0], 3.8), walk(pa, [-1.6, -1.9], 3.8));
  g.play(du, pa, '在<b>空地</b>裡找找看，有沒有漏掉的路', { leave: h => Math.hypot(h.x - HOLE[0], (h.z + 4.7) * 1.1) < 2.1 }); await until(() => g.exit); g.mode = 'cut'; stop(pa); look(16.6, -3.4); await all(walk(du, [HOLE[0] - .3, -4.6], 3.8), walk(pa, [HOLE[0] - 1.5, -4.3], 3.8)); turn(du, 'up'); turn(pa, 'up'); await wait(.5);
  await pS('咦？剛才牆上有這個洞嗎？', 'shock'); await dS('是被炸開的吧。……有風。', 'calm'); await pS('裡面黑漆漆的耶……', 'worry'); await dS('怕就留在這裡。', 'annoyed'); await jump(pa, .2, .26); await pS('誰、誰怕了啊！', 'shout');
  const go = [walk(du, [HOLE[0], HOLE[1] - .9], 1.9).then(() => du.show(false)), wait(.8).then(() => walk(pa, [[HOLE[0], -5.0], [HOLE[0], HOLE[1] - .9]], 2.2)).then(() => pa.show(false))]; await all(...go); await fade(1, .8);
  // ── 蜘蛛網的彎路
  clear(); g.enter(g.nest); g.focus(); set(du, -13.2, 2.5, 'right'); set(pa, -14.2, 2.6, 'right'); look(-9.4, 1.6); g.snap(); fade(0, 1.1); g.title('牆縫裡面'); await all(walk(du, [-11.0, 2.4], 1.9), walk(pa, [-12.2, 2.5], 1.9)); await pS('噁……到處都是蜘蛛網……', 'worry'); g.spawn(1.6, -2.8, 0xffd66e, .6, ['red', 'red', 'blue']); g.spawn(13.4, -.6, 0xffd66e, .6, ['blue', 'gold', 'gold', 'gold']);
  g.tremor = 12; g.play(du, pa, '順著路往<b>右邊</b>走', { leave: h => h.x > 25.4 }); await until(() => g.exit); g.mode = 'cut'; g.tremor = 0; stop(pa);
  look(25.6, -2.4); await all(walk(du, [27.2, -2.7], 1.6), walk(pa, [26.0, -2.5], 1.8)); turn(du, 'right'); turn(pa, 'right'); await wait(.6); await dS('……？', 'stern'); await wait(1.0); await fade(1, 1.8); du.plain = false;
}

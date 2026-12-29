// 序章第一段：寶箱相遇。情節和順序照原作（docs/story.md 第 3、4 段），台詞重寫。
// 演出順序：市民團三人進洞 → 多倫聽到腳步聲 → 派蒂亞找到寶箱（玩家開）→ 巴宜跳出來 → 多倫出手 → 兩人認識 → 同伴把人丟給多倫 → 一起上路。
import { say, wait, walk, turn, jump, leap, flash, look, shake, fade, toast, tween, until } from './director.js';
import { slash, burst, dust } from './fx.js';
import { CHEST } from './cave.js';
import { sfx } from './audio.js';
const [CX, CZ] = CHEST, D = '多倫', P = '派蒂亞', J = '吉絲', I = '宜安';

export async function scene1(g) {
  const { du, pa, ji, ia, clam, cave, air } = g, all = (...a) => Promise.all(a);
  const dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode }), jS = (t, mode) => say(ji, J, t, { mode }), iS = (t, mode) => say(ia, I, t, { mode });
  // ── 市民團進洞
  g.mode = 'cut'; for (const a of [pa, clam]) a.show(false); for (const [a, x, z] of [[ji, -13.6, -1.3], [ia, -13.4, .5], [du, -15, -.5]]) { a.x = x; a.z = z; a.show(true); turn(a, 'right'); }
  look(-6.6, -.3); g.snap(); fade(0, 1.6); await wait(.5); g.title('巴宜的巢穴');
  await all(walk(ji, [-7.0, -1.2], 2.3), walk(ia, [-5.6, .7], 2.3), walk(du, [-8.5, -.2], 2.3)); await wait(.4);
  await iS('呼……這地方陰得連火把都縮著燒。');
  turn(ji, 'down'); await jS('說是來抓法莉亞教徒，我看再走下去，是我們先被巴宜抓去加菜。');
  turn(ia, 'up'); await iS('少觸霉頭。那群混蛋躲哪去了？有膽就出來啊！');
  await wait(.35); await dS('……等等。', 'stern'); turn(ji, 'left'); turn(ia, 'left'); await dS('有人來了。', 'stern'); await jS('啊？');
  look(1.2, -1.4); await walk(du, [[-5.6, .35], [-2.4, .1], [-.6, -1.5]], 4.6); turn(du, 'right');
  // ── 派蒂亞登場
  pa.x = 4.0; pa.z = -10.3; pa.show(true); look(3.2, -2.6); await walk(pa, [[4.0, -4.6]], 3); turn(pa, 'down'); await wait(.3);
  await dS('……女人？一個人，在這種地方？', 'calm', 'think');
  await pS('嗯？那邊好像有東西……', 'calm'); look(3.3, -.4); await walk(pa, [[3.9, -1.5]], 3); await jump(pa); await pS('是寶箱！嘿嘿，這一趟總算沒白跑。', 'grin');
  // ── 玩家操作派蒂亞去開箱子
  g.play(pa, null, '走到寶箱旁邊，按 <b>Z</b> 打開它'); await until(() => g.opened); g.mode = 'cut';
  look(3.0, .7); const right = pa.x >= CX - .2; await walk(pa, right ? (pa.z > CZ ? [[4.35, 2.2], [4.3, .95]] : [4.3, .95]) : pa.z > CZ ? [[2.3, 2.3], [2.3, .8], [4.0, .75], [4.3, .95]] : [[pa.x, .7], [4.3, .95]], 2.8); turn(pa, 'left');
  cave.rattle(); sfx('rattle'); await wait(.9); await pS('……咦？裡面好像有東西在動？', 'shock');
  cave.rattle(); sfx('rattle'); await wait(.55); sfx('lid'); await tween(.22, k => cave.open(k)); shake(.25);
  clam.x = CX; clam.z = CZ - .05; clam.hop = .7; clam.pose(1); clam.show(true); sfx('leap'); look(2.6, .8);
  await all(tween(.55, k => { clam.x = CX - 1.95 * k; clam.z = CZ - .05 + .1 * k; clam.hop = .7 * (1 - k) + 5.2 * k * (1 - k); clam.sync(); }), leap(pa, 5.3, .9, .4, .45)); land(g);
  await wait(.35); await pS('好啊，原來是你這傢伙躲在裡面！', 'shout'); await pS('個頭倒是不小……想打架？來，來啊！', 'grin');
  // ── 巴宜撲過來
  await tween(.5, k => { clam.squash = k; clam.sync(); }); clam.pose(1); sfx('leap'); await tween(.38, k => { clam.squash = 1 - k * 1.6; clam.x = CX - 1.95 + 3.1 * k; clam.z = 1.75 - .7 * k; clam.hop = 5 * k * (1 - k); clam.sync(); }); clam.squash = 0;
  sfx('hit'); shake(.4); flash(pa); burst(air, 4.9, .8, 1, { n: 10, color: [0xffe2b8, 0xffffff], glow: 2 }); await leap(pa, 5.8, .9, .35, .3); await tween(.5, k => { clam.x = 4.5 - 3.2 * k; clam.z = 1.05 + 1.0 * k; clam.hop = 5.4 * k * (1 - k); clam.sync(); }); land(g); clam.pose(0);
  await pS('……呃。這個有點硬。', 'shock');
  // ── 多倫出手
  sfx('dash'); look(2.8, .9); await walk(du, [[.6, -1.1], [3.1, .55]], 9); turn(du, 'left'); dust(air, du.x, du.z); await wait(.15);
  await dS('妳是什麼人？', 'stern'); await pS('現在是問這個的時候嗎！後面、後面啦！', 'shout');
  clam.pose(1); await tween(.35, k => { clam.squash = k; clam.sync(); });
  const cut = async (x, z, dir, o) => { sfx('slash'); await walk(du, [x, z], 16); turn(du, dir); du.strike(true); slash(air, clam.x, .75, clam.z + .3, o); flash(clam, .16); shake(.3); burst(air, clam.x, .6, clam.z + .2, { n: 9, glow: 1.4 }); clam.squash = .8; sfx('crack'); await tween(.16, k => { clam.squash = .8 * (1 - k); clam.sync(); }); await wait(.1); du.strike(false); };
  await cut(2.3, 1.55, 'left', { size: 2.6, rot: .5 }); await cut(.15, 1.75, 'right', { size: 2.7, rot: -.6, flip: true }); await wait(.12);
  sfx('knife'); await leap(pa, 2.5, .75, 1.1, .3); turn(pa, 'left'); pa.strike(true); slash(air, clam.x + .2, .7, clam.z + .3, { size: 1.8, rot: 2.2, color: 0xb8ffd0 }); flash(clam, .14); sfx('crack'); burst(air, clam.x, .6, clam.z + .2, { n: 7 }); await wait(.24); pa.strike(false); await leap(pa, 2.55, .15, .5, .26); turn(pa, 'left');
  await leap(du, .9, 1.4, 1.5, .34); await cut(2.2, 1.6, 'left', { size: 3.4, rot: .15, life: .34 }); sfx('break'); shake(.55); clam.flash.value = 1; await wait(.09);
  clam.show(false); burst(air, clam.x, .5, clam.z + .15, { n: 34, v: 4, up: 5, size: .13, life: 1, glow: 1.1 }); dust(air, clam.x, clam.z); await wait(1.1);
  // ── 認識
  look(1.2, .5); await all(walk(du, [.35, .55], 2.4), walk(pa, [2.35, .5], 2.4)); turn(du, 'right'); turn(pa, 'left'); await wait(.4);
  await pS('…………'); await dS('…………'); await walk(pa, [1.35, .55], 2.6); turn(pa, 'left');
  await pS('你好呀，幸會幸會！我叫派蒂亞。剛才多謝你啦。', 'smile'); await pS('看你一臉兇巴巴的，沒想到這麼熱心嘛。', 'grin'); await dS('…………', 'annoyed');
  // ── 同伴趕到
  ji.x = -6.8; ji.z = -.3; ia.x = -7.8; ia.z = 1.0; look(-.2, .5); await all(walk(ji, [-1.15, -.25], 4), walk(ia, [-2.1, 1.3], 4)); turn(ji, 'right'); turn(ia, 'right');
  await jS('多倫！出什麼事了？'); turn(du, 'left'); await dS('沒事。……有個不要命的自己闖進來了。', 'calm'); await jS('…………');
  await jS('真有你的。叫你抓教徒，你倒是給我抓了位小姐回來？'); await dS('少胡說八道。', 'annoyed');
  await pS('我是來找朋友的。', 'smile'); turn(du, 'right'); await dS('朋友？在這種鬼地方？', 'stern');
  await pS('沒、沒有啦……對，沒什麼！\n你們要往裡面走吧？帶我一起嘛。', 'shock'); await pS('我在這裡迷路了，一個人好怕喔。', 'grin');
  await dS('妳到底在說什麼？妳以為我們來這裡做什麼？', 'annoyed'); await dS('我們不是來野餐的。快點回家去！', 'shout');
  turn(ji, 'down'); turn(ia, 'up'); await jS('這下難辦了，怎麼辦？', 'soft'); await iS('我們好歹是市民團，總不能把人家一個人丟在這裡。', 'soft'); await jS('可是也沒空送她出去啊，教徒都要跑光了。', 'soft');
  await dS('走了。', 'calm'); await walk(du, [-3.1, .5], 2.4); turn(ji, 'left'); turn(ia, 'left');
  await jS('等一下。這裡到處都是巴宜，真要把她一個人留下？'); turn(du, 'right'); await dS('她一個人進得來，就一個人出得去。', 'stern');
  await pS('世上怎麼會有這種人啊……', 'worry', 'think'); await iS('喂，別這麼沒人情味嘛。'); turn(ji, 'right'); await jS('我看她傢伙使得挺順手的，帶著也不礙事吧。'); turn(ji, 'left');
  await dS('…………'); await dS('哼。隨你們的便。', 'annoyed');
  await jS('好，就這麼定了！那你負責保護她，我們先走一步。'); await all(walk(ji, [[-2.6, -.75], [-4.5, -.35]], 3.2), walk(ia, [[-3.2, 1.7], [-5.3, 1.2]], 3.2)); turn(du, 'left'); turn(ji, 'right'); turn(ia, 'right'); look(-2.2, .5);
  await jS('救都救了，這也算緣分。好好幹啊！'); await iS('加油！'); const gone = all(walk(ji, [-13.5, -.8], 4.4), walk(ia, [-13.5, .6], 4.4)).then(() => { ji.show(false); ia.show(false); });
  await wait(.5); await dS('喂！等、等我一下！', 'shout'); await pS('嘿嘿。', 'grin'); await dS('……我遲早會瘋掉。', 'annoyed'); await dS('…………', 'annoyed'); await gone;
  // ── 玩家操作多倫，派蒂亞跟在後面
  g.play(du, pa, '寶箱裡好像還有東西。看完就往<b>左邊</b>的通道走'); await until(() => g.exit); g.mode = 'cut'; look(-10.6, -.2);
  pa.moving = false; pa.sync(0); await walk(pa, [du.x + 1.15, du.z + .1], 2.7); turn(du, 'right'); turn(pa, 'left'); await dS('跟緊，別走丟了。', 'calm'); await pS('是是是，大哥～', 'smile'); await dS('……叫我多倫。', 'annoyed');
  all(walk(du, [-15, -.6], 2.4), wait(.4).then(() => walk(pa, [-14, -.6], 2.4))); await wait(1); await fade(1, 1.2); g.end();
}
function land({ clam, air }) { clam.hop = 0; clam.sync(); clam.squash = 1; sfx('land'); shake(.22); dust(air, clam.x, clam.z + .1); tween(.25, k => { clam.squash = 1 - k; clam.sync(); }); }

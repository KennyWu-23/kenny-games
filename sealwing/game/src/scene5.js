// 序章第五段：石碑。情節和順序照原作（docs/story.md 第 10 段），台詞重寫；刻痕跟著唸詩亮起來是新加的演出。
// 演出順序：派蒂亞跑到前面喊多倫 → 玩家爬坡走到石壁前 → 鏡頭一路抬到頂，派蒂亞從頭唸六段，鏡頭跟著往下移 → 唸完，多倫認出是愛利思娜的預言，想不通怎麼會刻在巴宜的巢穴 → 頭又痛了
import { say, wait, walk, turn, look, fade, until, tween, crane } from './director.js';
import { playMusic } from './audio.js';
import { VERSE } from './stele.js';
const D = '多倫', P = '派蒂亞';

export async function scene5(g) {
  const { du, pa, ache, lie, stele } = g, all = (...a) => Promise.all(a);
  const dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }, stop = (...l) => { for (const a of l) { a.moving = false; a.sync(0); } };
  // ── 石壁上的字
  g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(); crane(); for (const a of g.cast) a.show(false); for (const o of Object.values(lie)) o.show(false); g.enter(stele); stele.dark(); ache.show(false); du.plain = true; set(du, -13.6, 1.6, 'right'); set(pa, -8.8, 1.3, 'right'); look(-8.6, 1.0); g.snap(); playMusic('cave', 1.2); fade(0, 1.1); g.title('巢穴深處　石壁前');
  await walk(du, [-10.4, 1.5], 1.9); await wait(.7); await walk(pa, [[-6.4, 1.1], [-3.4, .1]], 3.8); turn(pa, 'left'); look(-6.2, .8); await wait(.3); await pS('多倫！你快來看！\n這面石壁上，刻了好多東西耶！', 'shock'); await dS('……？', 'stern');
  const ahead = walk(pa, [[1.2, -1.6], [9.0, -3.3]], 3.8).then(() => turn(pa, 'up')); await wait(.5);
  g.play(du, null, '走到<b>石壁</b>前面看看', { leave: h => h.x > 5.2 }); await until(() => g.exit); g.mode = 'cut'; stop(du);
  look(8, -3.3); await all(walk(du, [7.2, -3.2], 3.8), ahead); turn(du, 'up'); await wait(.8); playMusic(null, 1.6);
  // ── 六段詩
  g.focus(4); await wait(.5); await crane(VERSE[0] - .6, 4.2); await wait(.9); playMusic('verse', .4, true); await wait(2.6);
  const read = async (i, t) => { await crane(VERSE[i] - [3.5, 3.5, 3.5, 3.5, 2.7, 2.9][i], i ? 1.7 : 1.5); let now = true; tween(1.1 + t.length * .055, k => { if (now) stele.light(i, k, 1); }); await pS(t, 'calm', 'verse'); now = false; stele.light(i, 1, 1); await wait(.25); tween(1.4, k => stele.light(i, 1, 1 - .72 * k)); };
  await read(0, '那個名字的意義——\n給一人恐懼，給一人憤怒，\n給一人悲傷，給一人歡喜，\n再給一人，愛。');
  await read(1, '七王逝去，\n月亮失去光彩之時，\n幸福的賣藝人\n喚醒了黑暗。');
  await read(2, '光明失去光彩，\n獅子失去頭顱。');
  await read(3, '雙刃啟程，\n重逢之時，已成四刃。\n直到旅途終了，\n四刃依舊是四刃。');
  await read(4, '看得見的街頭，看不見的角落。\n當恐懼決定了愛的命運，\n愛利歐思將展開道路。');
  await read(5, '而在你眼前展開的——\n四片海洋，四塊大陸，\n四座高山，四座湖泊，\n四條樹根，四塊岩石，\n四個方位，四個印記。');
  await wait(.8); playMusic(null, 2.2); tween(2.6, k => { for (let i = 0; i < 6; i++) stele.light(i, 1, .28 * (1 - k)); stele.dim(.97); }); await crane(0, 2.6); g.focus(); await wait(.5);
  // ── 愛利思娜的預言
  playMusic('omen', .3, true); turn(pa, 'left'); await wait(.4); await pS('這……到底在寫什麼啊？', 'worry'); await dS('……是愛利思娜的預言。', 'stern'); await pS('預言？', 'shock'); turn(du, 'right'); await dS('三百年前，從聖麗慈流傳出來的。\n聽說寫的是將來會發生的事……', 'calm'); await dS('只是到現在，沒有一個人看得懂。', 'calm');
  turn(pa, 'up'); await wait(.5); await pS('嗯……可是，到底是誰\n把這種東西刻在這裡的啊？', 'calm'); turn(du, 'up'); await wait(.6); await dS('……對。怪就怪在這裡。', 'stern'); await dS('愛利思娜封印了法莉亞。\n對巴宜來說，那名字連提都不能提。', 'stern'); await dS('她的預言，為什麼會在巴宜的巢穴……', 'stern'); await wait(.5);
  // ── 頭又痛了
  g.pang(1); du.show(false); ache.at(du.x, du.z).show(true); await wait(1.5); turn(pa, 'left'); await wait(.2); await pS('……多倫？你怎麼了？', 'worry'); await dS('沒事。', 'annoyed'); g.pang(.7); await wait(1.0); await walk(pa, [8.6, -3.2], 1.2); turn(pa, 'left'); await pS('多倫……\n你是不是……從剛才就一直在頭痛？', 'worry'); await wait(.9);
  await dS('……不用擔心我。', 'annoyed'); await wait(.8); playMusic(null, 2.4); await fade(1, 2.0); ache.show(false); du.plain = false; await wait(.6);
}

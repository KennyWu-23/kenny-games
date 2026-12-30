// 序章第二段：空地會合。情節和順序照原作（docs/story.md 第 5 段），台詞重寫。
// 演出順序：多倫和派蒂亞走進空地 → 派蒂亞提到「卡莉蓮恩」被多倫制止 → 吉絲、宜安納悶騎士怎麼也知道這裡 → 騎士也說不清是誰報的信 → 阿路思第一次出場 → 隊長叫大家分頭找 → 玩家往右邊走
import { say, wait, walk, turn, jump, look, fade, until } from './director.js';
const D = '多倫', P = '派蒂亞', J = '吉絲', I = '宜安', A = '阿路思', K = '騎士', C = '騎士隊長';

export async function scene2(g) {
  const { du, pa, ji, ia, al, kn: [ka, kb, kc] } = g, all = (...a) => Promise.all(a);
  const dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode }), jS = (t, mode) => say(ji, J, t, { mode }), iS = (t, mode) => say(ia, I, t, { mode });
  const aS = (t, face) => say(al, A, t, { face }), kaS = t => say(ka, K, t), kbS = t => say(kb, K, t), kcS = t => say(kc, C, t);
  // ── 走進空地
  g.mode = 'cut'; g.enter(g.hall);
  for (const [a, x, z, d] of [[du, .9, 6.8, 'up'], [pa, 2.1, 7.4, 'up'], [ji, 6.7, -2.7, 'left'], [ia, 5.4, -2.6, 'right'], [al, -4.7, -.7, 'right'], [ka, -3.5, 1.0, 'up'], [kb, -2.5, -1.0, 'left'], [kc, -1.3, -2.3, 'down']]) { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }
  look(.4, .4); g.snap(); fade(0, 1.4); g.title('巢穴深處　空地'); await all(walk(du, [.9, 1.9], 1.9), walk(pa, [2.2, 1.8], 2.0)); await wait(.4);
  turn(pa, 'left'); await wait(.35); turn(pa, 'right'); await wait(.35); await pS('哇……好多人喔。這是在開什麼大會啊？', 'shock');
  turn(du, 'right'); turn(pa, 'left'); await dS('聽說法莉亞教徒就藏在這附近，我們是來查這件事的。', 'calm'); await pS('嗯？說到這個，你們到底是什麼人啊？', 'calm'); await dS('……市民團。', 'calm');
  await pS('法莉亞教徒，我知道我知道！\n就是那個拜卡莉蓮恩的邪教，對不對？', 'grin'); turn(du, 'left'); await dS('…………', 'stern'); await pS('怎麼了？', 'calm');
  await dS('別在我面前提那個名字。聽了就不舒服。', 'stern'); await pS('咦？', 'shock'); turn(du, 'right'); await dS('……聽懂了沒有，小朋友？', 'annoyed');
  await jump(pa); await pS('我不是說過了嗎，我叫派蒂亞！', 'shout');
  // ── 吉絲和宜安：騎士怎麼也來了
  look(5.2, -1.3); await wait(1); await jS('話說回來，宜安……騎士團怎麼也知道要來這裡？'); await iS('八成是吃飽了沒事做，逛著逛著，就逛到這裡來了吧。');
  // ── 騎士：消息是誰報的
  look(-2.3, -.2); await wait(1.3); await kaS('這下走運了！要是端了那群傢伙的老窩，賞金可少不了。'); await kbS('我到現在還半信半疑。說他們躲在這裡的，到底是誰？你報的？');
  turn(ka, 'right'); await wait(.3); await kaS('這個嘛……哎，誰報的都一樣啦。'); turn(kb, 'down'); await aS('…………', 'calm');
  // ── 阿路思
  turn(ka, 'left'); await kaS('喂，新來的。頭一回出這種任務？'); turn(al, 'down'); await aS('……是。', 'tense'); await kaS('放輕鬆點。你做得再認真，也沒有人會知道的。隨便應付一下就行啦。'); await aS('…………', 'calm');
  await kcS('喂！有空聊天，不如動動你們的腿！分頭進去搜！'); for (const a of [ka, kb]) turn(a, 'right'); turn(al, 'right'); turn(ji, 'left'); await wait(.4); await kcS('快快快，別磨磨蹭蹭的！');
  // ── 大家散開；阿路思走在最後面，回頭看了一眼
  const off = (a, pts, s = 3.8) => walk(a, pts, s).then(() => a.show(false)); look(-1.4, .1);
  const gone = [off(ka, [[-7, 1.2], [-13.6, .4]]), wait(.35).then(() => off(kb, [[-6, -.6], [-13.6, -.4]])), wait(.6).then(() => off(ia, [[9, -3.2], [14.5, -2.6]])), wait(.8).then(() => off(ji, [[9, -3.2], [14.5, -2.6]])), wait(1.1).then(() => off(kc, [[2.8, -2.4], [9, -3.2], [14.5, -2.6]]))];
  await wait(1.2); await walk(al, [-6.6, .3], 1.6); turn(al, 'right'); await wait(1); await off(al, [-13.6, .2], 3.8); await all(...gone);
  // ── 剩下兩個人
  look(1.2, .8); await wait(.5); await pS('走光了耶。那我們呢？', 'calm'); await dS('走右邊。跟緊點。', 'calm');
  for (const [x, z, tint, size, foes] of [[10.6, -2.6, 0xffd66e, .6, ['gold', 'blue']], [15.6, -2.2, 0xff8f7a, .64, ['red', 'gold', 'blue']], [21.6, -2.4, 0x9db4ff, .62, ['blue', 'red', 'red']]]) g.spawn(x, z, tint, size, foes);
  g.play(du, pa, '大家分頭去找教徒了。往<b>右邊</b>的通道走', { leave: h => h.x > 25 }); await until(() => g.exit); g.mode = 'cut'; look(23.6, -1.6);
  // ── 通道盡頭有風
  pa.moving = false; pa.sync(0); await walk(pa, [du.x - 1.15, du.z + .1], 3.8); turn(pa, 'right'); turn(du, 'right'); await pS('嗯？前面有風耶。', 'calm'); await dS('有風就有路。……走路看著腳下。', 'calm'); await pS('你是在擔心我嗎？', 'grin'); await dS('我是懶得撿人。', 'annoyed');
  all(walk(du, [28.4, du.z], 1.6), wait(.4).then(() => walk(pa, [27.4, pa.z], 1.6))); await wait(1); await fade(1, 1.2);
}

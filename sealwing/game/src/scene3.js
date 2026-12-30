// 序章第三段：吊橋 → 自爆 → 倖存。情節和順序照原作（docs/story.md 第 6～8 段），台詞重寫。
// 演出順序：玩家走過吊橋，派蒂亞踩空 → 找到教徒 → 眾人圍住，教徒唸咒 → 多倫發現不對，時間停住，只剩他和派蒂亞能動 → 牆邊護住她，爆炸 → 回到空地，大家都倒下了 → 多倫問她是不是魔法師 → 派蒂亞一個人跟光點說話 → 阿路思醒來
import { say, wait, tween, walk, turn, jump, leap, look, fade, until, shake, view } from './director.js';
import { aura, blast, burst, wisps } from './fx.js';
import { sfx, hush, playMusic } from './audio.js';
import { MID } from './bridge.js'; import { PRIEST, COVER } from './lair.js';
const D = '多倫', P = '派蒂亞', A = '阿路思', K = '騎士', L = '騎士隊長', C = '法莉亞教徒';

export async function scene3(g) {
  const { du, pa, ji, ia, al, kn: [ka, kb, kc], lie, hug } = g, all = (...a) => Promise.all(a), cu = g.cult, chest = c => [c.x, c.mesh.position.y + .82, c.z + .3];
  const dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode }), aS = (t, face) => say(al, A, t, { face }), kaS = t => say(ka, K, t), kbS = t => say(kb, K, t), kcS = t => say(kc, L, t);
  const c1S = t => say(cu[0], C, t), c2S = t => say(cu[1], C, t), c3S = t => say(cu[2], C, t), hdS = (t, face) => say(hug.he, D, t, { face }), hpS = (t, face) => say(hug.she, P, t, { face });
  const lS = t => say(lie.al, A, t), set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); };
  // ── 吊橋
  g.mode = 'cut'; for (const a of g.cast) a.show(false); g.bridge.reset(); g.enter(g.bridge); set(du, -10.6, -.2, 'right'); set(pa, -11.8, .1, 'right'); look(-7.4, -.2); g.snap(); sfx('gust'); fade(0, 1.4); g.title('深谷　吊橋'); await all(walk(du, [-8.6, -.2], 1.9), walk(pa, [-9.9, .1], 1.9)); await wait(.5);
  g.play(du, pa, '走過<b>吊橋</b>，到對面去', { leave: h => h.x > MID - .5 }); await until(() => g.exit); g.mode = 'cut';
  // ── 踩空
  const zb = x => .75 - (x + 3.9) / 21.1 * 2.5; look(MID + .4, zb(MID)); pa.moving = false; pa.sync(0); all(walk(du, [MID + 1.7, zb(MID + 1.7) + .1], 2.2)); await walk(pa, [MID - .04, zb(MID) - .1], 2.6); turn(pa, 'right');
  g.bridge.crack(); sfx('snap'); shake(.8); burst(g.bridge.scene, MID, .1 + pa.mesh.position.y, pa.z + .3, { n: 16, color: [0xa8683a, 0x5a3018], v: 1.6, up: 2.2, size: .07, life: .8 }); await tween(.2, k => { pa.hop = -.5 * k; pa.mesh.rotation.z = -.16 * k; pa.sync(0); }); pS('哇啊——！', 'shout'); turn(du, 'left'); await until(() => !g.talking());
  await walk(du, [MID + .82, zb(MID + .8) + .1], 5); turn(du, 'left'); await dS('小心！', 'shout'); sfx('leap'); all(walk(du, [MID + 2.3, zb(MID + 2.3) + .1], 3.4)); await tween(.42, k => { pa.x = MID - .04 + 1.1 * k; pa.z = zb(pa.x) - .1; pa.hop = -.5 * (1 - k) + 1.5 * k * (1 - k); pa.mesh.rotation.z = -.16 * (1 - k); pa.sync(0); }); pa.hop = 0; pa.sync(0); sfx('creak'); shake(.3); turn(du, 'left'); await wait(.5);
  await pS('呼……差、差一點就掉下去了……', 'worry'); turn(du, 'right'); await wait(.2); await dS('這座橋太舊了，撐不了多久。', 'stern'); turn(du, 'left'); await dS('不是叫你看著腳下嗎？', 'annoyed'); await jump(pa, .18, .24); await pS('哼！', 'shout');
  g.play(du, pa, '橋快撐不住了，往<b>右邊</b>走', { leave: h => h.x > 23.4, keep: { x: MID + .6, z: -9 } }); await until(() => g.exit); g.mode = 'cut'; look(22.6, -1.5); await all(walk(du, [27.6, -1.7], 3.8), walk(pa, [26.4, -1.6], 3.8), fade(1, .9));
  // ── 通道盡頭：找到了
  for (const a of g.cast) a.show(false); g.enter(g.lair); g.lair.burn(false); set(du, -13.0, -1.8, 'right'); set(pa, -14.2, -1.7, 'right'); look(-8.6, -1.6); g.snap(); fade(0, 1); g.title('巢穴最深處'); await all(walk(du, [-11.0, -1.8], 3.8), walk(pa, [-12.2, -1.7], 3.8));
  g.play(du, pa, '前面有聲音。沿著通道往<b>右邊</b>走', { leave: h => h.x > .6 }); await until(() => g.exit); g.mode = 'cut'; look(3.2, -1.4); pa.moving = false; pa.sync(0); await wait(.3); turn(du, 'right'); await dS('找到了！就在這裡！', 'shout'); const run = all(walk(du, [4.2, -1.4], 3.8), walk(pa, [3.2, -1.5], 3.8)); await wait(.3); await fade(1, .7); await run;
  // ── 圍住教徒
  playMusic('chant', 1.2); for (const [a, x, z, d] of [[ka, 6.0, -3.7, 'right'], [kb, 4.7, -1.5, 'right'], [al, 7.5, -1.5, 'up'], [du, 9.9, -1.6, 'up'], [ia, 6.3, 1.5, 'up'], [pa, 11.0, .3, 'up'], [kc, 12.9, 1.3, 'up'], [ji, 14.7, -.3, 'up']]) set(a, x, z, d); cu.forEach((c, i) => { c.at(...PRIEST[i]); c.show(true); }); g.focus(4.2);      // 十一個人站成一圈，景深放寬，前後排都看得清楚
  du.plain = true; look(10.2, -2.6); g.snap(); await fade(0, .9); await wait(.7); await kbS('放棄吧！你們已經無路可逃了！'); const au = cu.map(c => aura(g.lair.air, ...chest(c))), glow = cu.map(c => g.lamp(g.lair.scene, 0xa884ff, c.x, 1.3, c.z + .9)), lit = (i, k) => { au[i].grow(k); tween(1.2, q => { glow[i].intensity = Math.max(glow[i].intensity, 22 * k * q); }); sfx('aura'); };
  await c1S('榮光歸於……法莉亞，卡莉蓮恩。'); lit(0, .55); await c1S('請您……守護我們……常在我們身邊……'); await kaS('別讓他把咒語唸完！'); lit(1, .6); lit(2, .6); lit(0, .8); await c2S('卡莉蓮恩啊……請祝福我們……'); await c2S('我們願將這條命……連同這些異端……\n一併獻上……'); [0, 1, 2].forEach(i => lit(i, 1)); shake(.35); await c3S('祝福……');
  // ── 時間停住
  turn(du, 'down'); await dS('……！\n快跑！', 'shout'); turn(pa, 'left'); await pS('什麼？', 'shock'); turn(al, 'right'); await aS('什麼……？！', 'tense'); turn(kc, 'left'); await kcS('！！');
  const still = [ka, kb, kc, al, ji, ia]; still.forEach(a => { a.frozen = true; }); hush(true, 1.0); sfx('stop'); await tween(1.15, k => { view.gray = k; }); await wait(.55);
  await all(walk(du, [[10.3, -.5], [5.6, .2], [1.6, -1.7], [-3.4, -2.2]], 4.4), wait(.45).then(() => { turn(pa, 'down'); return walk(pa, [[8.6, .4], [5.0, .1], [1.4, -1.6], [-4.4, -2.4]], 4.4); }), wait(1.9).then(() => fade(1, .7)));
  // ── 牆邊
  du.show(false); pa.show(false); hug.at(...COVER); hug.show(true); look(COVER[0] + 1.6, -2.1); g.snap(); await wait(.5); await fade(0, .8); await wait(.6); await hdS('這是怎麼回事……？\n時間……好像停住了……？', 'stern');
  hush(false, 1.5); playMusic(null, .3); sfx('back'); await tween(1.5, k => { view.gray = 1 - k; }); still.forEach(a => { a.frozen = false; }); shake(1.3); sfx('boom'); wait(.18).then(() => { blast(g.lair.air, COVER[0] + 1.6, 2.2, COVER[1] + 3.2, 1.5); wait(.8).then(() => g.flare(1.1)); const hot = g.lamp(g.lair.scene, 0xffa050, COVER[0] + 2.6, 2.2, COVER[1] + 1.6, 0, 14); tween(1.9, k => { hot.intensity = 260 * Math.min(1, k * 2); }).then(() => hot.removeFromParent()); }); hpS('呀啊啊——！', 'shout'); await tween(2.0, k => { shake(1.5 - k * .5); }); await fade(1, .5); await until(() => !g.talking());
  // ── 只剩兩個人
  au.forEach(o => o.out()); glow.forEach(l => l.removeFromParent()); for (const o of [...still, ...cu]) o.show(false); g.lair.burn(true); g.wash(0); await wait(1.6); await fade(0, 1.8); shake(.4); await wait(.3); playMusic('grief', 2); await hdS('吉絲！宜安！', 'shout'); await fade(1, .7);
  hug.show(false); for (const [k, x, z] of [['ka', 5.4, -3.0], ['kb', 3.9, -.7], ['al', 6.3, .9], ['ia', 7.4, 2.7], ['ji', 14.6, -.1], ['kc', 13.1, 2.2]]) { lie[k].at(x, z); lie[k].show(true); } lie.al.cell(0, 0); lie.al.tall = .75; set(du, 4.0, -2.4, 'right'); set(pa, 2.8, -2.0, 'right'); look(8.4, -.6); g.snap(); fade(0, 1.2); await all(walk(du, [[7.4, -1.4], [9.6, .7]], 4.2), wait(.3).then(() => walk(pa, [[7.0, -.6], [11.2, 1.7]], 3.4))); turn(du, 'left'); await wait(.5); await dS('吉絲！！', 'shout'); turn(du, 'right'); await dS('宜安！！', 'shout'); await wait(.9);
  turn(pa, 'left'); await pS('為……為什麼……\n這樣做，他們自己也會死的啊……', 'worry'); turn(du, 'down'); await dS('……是陷阱。\n可惡！我早就覺得不對勁了……！', 'stern'); await wait(.7); turn(du, 'right'); await dS('……喂。', 'calm'); await pS('嗯？', 'calm'); await dS('你……是不是魔法師？', 'stern'); await jump(pa, .22, .26); await pS('咦？？', 'shock'); await dS('剛才時間好像變慢了。是你做的嗎？', 'stern'); await pS('不、不是啊！', 'shock'); await dS('…………', 'stern');
  turn(du, 'left'); await dS('……算了。這筆帳，遲早要跟他們算。', 'stern'); await walk(du, [[7.8, -1.2], [1.0, -1.9]], 3.8); du.show(false);
  // ── 派蒂亞和光點
  look(10.4, -.9); await wait(.9); turn(pa, 'up'); await wait(.7); await pS('……是你們吧？', 'calm'); const w = wisps(g.lair, 11.4, 2.5, -1.7); sfx('wisp'); await wait(1.5); await pS('真是的，別給我惹麻煩好不好！', 'shout'); await pS('跟你們說過多少次了，\n不要來這種地方！', 'shout'); await pS('剛才只差一點，連你們也會受傷耶！', 'worry'); await pS('……好了，快走吧。', 'smile');
  sfx('away'); await tween(.5, k => { w.tight = 1 - .75 * k; }); tween(1.7, k => { w.x = 11.4 - 13 * k * k; w.y = 2.5 + Math.sin(k * 5) * .35; w.z = -1.7 - .5 * k; if (k > .8) w.want = 0; }); await wait(.5); all(walk(pa, [[7.8, -.6], [0, -1.9]], 4.4)); await wait(1.7); await fade(1, 1); w.out(); pa.show(false);
  // ── 阿路思醒來
  look(7.6, -.4); g.snap(); await wait(.9); await fade(0, 1.6); await wait(1.2); lS('……嗯……'); await until(() => !g.talking()); lie.al.cell(1, 0); lie.al.tall = 1.42; sfx('fall'); await wait(.9); lS('發、發生了什麼事……？'); await until(() => !g.talking());
  lie.al.show(false); set(al, 6.3, .9, 'down'); await wait(.6); turn(al, 'left'); await wait(.7); turn(al, 'right'); await wait(.6); await aS('呃……！', 'tense'); look(10.4, -.2); await walk(al, [[9.0, 1.5], [11.6, 1.6]], 3.8); turn(al, 'right'); await wait(.5); await aS('隊長！', 'tense'); await wait(.5); turn(al, 'down'); look(9.4, -.3); await wait(.3); await aS('大家……大家……', 'tense'); await wait(1.2); await fade(1, 2.2); g.focus(); du.plain = false;
}

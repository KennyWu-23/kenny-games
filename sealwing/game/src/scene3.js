// 序章第三段：吊橋 → 自爆 → 倖存。情節和順序照原作（docs/story.md 第 6～8 段），台詞重寫。
// 演出順序：玩家走過吊橋，派蒂亞踩空 → 找到教徒 → 眾人圍住，教徒唸咒 → 多倫發現不對，時間停住，只剩他和派蒂亞能動 → 牆邊護住她，爆炸 → 回到空地，大家都倒下了 → 多倫問她是不是魔法師 → 派蒂亞一個人跟光點說話 → 阿路思醒來
import { say, wait, tween, walk, turn, jump, leap, look, fade, until, shake, view, close } from './director.js';
import { aura, blast, burst, wisps } from './fx.js';
import { sfx, hush, playMusic } from './audio.js';
import { MID } from './bridge.js'; import { PRIEST, COVER } from './lair.js';
const D = '多倫', P = '派蒂亞', A = '阿路思', K = '騎士', L = '騎士隊長', C = '法莉亞教徒';

export async function scene3(g) {
  const { du, pa, ji, ia, al, kn: [ka, kb, kc], lie, hug, slip } = g, all = (...a) => Promise.all(a), cu = g.cult, chest = c => [c.x, c.mesh.position.y + .82, c.z + .3];
  const dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode }), aS = (t, face) => say(al, A, t, { face }), kaS = t => say(ka, K, t), kbS = t => say(kb, K, t), kcS = t => say(kc, L, t);
  const c1S = t => say(cu[0], C, t), c2S = t => say(cu[1], C, t), c3S = t => say(cu[2], C, t), hdS = (t, face) => say(hug.he, D, t, { face }), hpS = (t, face) => say(hug.she, P, t, { face });
  const hs = (t, face) => say(slip.she, P, t, { face }), hd = (t, face) => say(slip.he, D, t, { face });
  const lS = t => say(lie.al, A, t), set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); };
  // ── 吊橋
  g.mode = 'cut'; for (const a of g.cast) a.show(false); g.bridge.reset(); g.enter(g.bridge); set(du, -10.6, -.2, 'right'); set(pa, -11.8, .1, 'right'); look(-7.4, -.2); g.snap(); sfx('gust'); fade(0, 1.4); g.title('深谷　吊橋'); await all(walk(du, [-8.6, -.2], 1.9), walk(pa, [-9.9, .1], 1.9)); await wait(.5);
  g.play(du, pa, '走過<b>吊橋</b>，到對面去', { leave: h => h.x > MID - .5 }); await until(() => g.exit); g.mode = 'cut';
  // ── 踩空：木板先陷下去、裂開 → 她整個人往下掉，兩手勾住前面的木板 → 多倫跑回來滑過去抓住 → 拉上來，兩個人坐在地上喘
  const zb = x => .75 - (x + 3.9) / 21.1 * 2.5, zs = zb(MID) - .1; look(MID + .4, zb(MID)); pa.moving = false; pa.sync(0); const on = walk(du, [MID + 2.5, zb(MID + 2.5) + .1], 2.2); await walk(pa, [MID - .02, zs], 2.4); turn(pa, 'right');
  sfx('creak'); await tween(.42, k => { g.bridge.strain(k); pa.hop = -.1 * k; pa.sync(0); }); await jump(pa, .05, .16); pa.hop = -.1; pa.sync(0); await pS('……咦？', 'shock');
  pa.hop = 0; pa.show(false); slip.at(MID, zs).show(true); g.bridge.crack(); sfx('snap'); shake(.9); burst(g.bridge.scene, MID, .15 + slip.ground(MID, zs), zs + .3, { n: 22, color: [0xa8683a, 0x5a3018], v: 1.9, up: 2.6, size: .075, life: .9 }); hs('哇啊——！', 'shout'); await slip.play(0, 9, 20); shake(.4); slip.loop(10, 21, 14); close(1.3, .9); look(MID + .35, zs + .2); on.then(() => turn(du, 'left')); await until(() => !g.talking());
  turn(du, 'left'); await dS('派蒂亞！！', 'shout'); wait(.1).then(() => sfx('creak')); burst(g.bridge.scene, MID, slip.ground(MID, zs) - .1, zs + .2, { n: 6, color: [0xa8683a, 0x5a3018], v: .5, up: .3, size: .06, life: .9 }); hs('手、手快……抓不住了……！', 'shout'); await walk(du, [MID + .94, zs], 5.6); await until(() => !g.talking());
  du.show(false); sfx('leap'); await slip.play(22, 29, 17); sfx('land'); shake(.35); slip.loop(30, 41, 14); await hd('抓緊了！別往下看！', 'shout'); sfx('creak'); await wait(.5);
  hd('喝啊——！', 'shout'); wait(.36).then(() => { sfx('leap'); }); await slip.play(42, 57, 13); sfx('land'); shake(.5); slip.loop(58, 69, 7); await until(() => !g.talking()); close(1.12, 1.6); await wait(1.0);
  await hs('呼……呼……\n差、差一點就掉下去了……', 'worry'); await hd('呼……這座橋太舊了，撐不了多久。', 'stern'); await slip.play(70, 81, 10); slip.show(false); set(pa, MID + .38, zs, 'right'); set(du, MID + .86, zs, 'left'); close(1, 1.2); await wait(.4);
  await dS('不是叫你看著腳下嗎？\n下次再掉下去，我可不救你。', 'annoyed'); await jump(pa, .18, .24); await pS('哼！', 'shout');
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
  // ── 牆邊：跑到了才發現時間停住；顏色回來、爆炸的那一瞬間，多倫轉身撲過去把她壓在牆邊
  const [hx, hz] = COVER; set(pa, hx + 3.4, -2.3, 'left'); set(du, hx + 4.4, -2.1, 'left'); look(hx + 1.5, -2.2); g.snap(); fade(0, .7); await all(walk(pa, [hx - .2, hz], 4.4), walk(du, [hx + .75, hz + .05], 4.2)); turn(pa, 'left'); await wait(.35); turn(du, 'right'); await wait(.5); await dS('這是怎麼回事……？\n時間……好像停住了……？', 'stern'); turn(pa, 'right'); await pS('大家……都不動了……', 'worry');
  hush(false, 1.5); playMusic(null, .3); sfx('back'); tween(1.5, k => { view.gray = 1 - k; }); await wait(1.05); turn(du, 'left'); dS('趴下！！', 'shout'); await wait(.42); turn(pa, 'left');
  still.forEach(a => { a.frozen = false; }); pa.show(false); du.show(false); hug.at(hx, hz).show(true); close(1.25, .5); look(hx + .5, hz + .7); const dive = hug.play(0, 11, 22); wait(.12).then(() => { shake(1.3); sfx('boom'); wait(.18).then(() => { blast(g.lair.air, COVER[0] + 1.6, 2.2, COVER[1] + 3.2, 1.5); wait(.8).then(() => g.flare(1.1)); const hot = g.lamp(g.lair.scene, 0xffa050, COVER[0] + 2.6, 2.2, COVER[1] + 1.6, 0, 14); tween(1.9, k => { hot.intensity = 260 * Math.min(1, k * 2); }).then(() => hot.removeFromParent()); }); });
  await dive; hug.play(12, 15, 14).then(() => hug.loop(16, 27, 14)); hpS('呀啊啊——！', 'shout'); await tween(2.2, k => { shake(1.5 - k * .5); }); await fade(1, .5); await until(() => !g.talking());
  // ── 只剩兩個人
  au.forEach(o => o.out()); glow.forEach(l => l.removeFromParent()); for (const o of [...still, ...cu]) o.show(false); g.lair.burn(true); g.wash(0); hug.loop(16, 27, 8); await wait(1.6); await fade(0, 1.8); shake(.4); await wait(.5); await hug.play(28, 37, 9); hug.loop(38, 49, 6); playMusic('grief', 2); await wait(.7); await hpS('……咳、咳……', 'worry'); await hdS('……吉絲！宜安！', 'shout'); await fade(1, .7); close(1);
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

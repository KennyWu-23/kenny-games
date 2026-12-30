// 序章第八段：洞穴外面。情節和順序照原作（docs/story.md 第 14、15 段），台詞重寫。
// 演出順序：多倫和派蒂亞從洞口跑出來 → 鏡頭往右移，阿路思和白髮女子站在大岩石前面。她說「能救我的人……就是你」，從腳邊開始一點一點消失在岩石前 → 回到洞口：多倫要去西倫森林，派蒂亞沒有家，兩人鬥完嘴還是一起走。曲子從第七段的〈出口〉一路接下來，跟原作一樣。兩組人都沒看到對方
import { say, wait, walk, turn, look, fade, tween, jump } from './director.js';
import { playMusic, sfx } from './audio.js';
import { burst } from './fx.js';
import { MOUTH, ROCK } from './meadow.js';
const D = '多倫', P = '派蒂亞', A = '阿路思', L = '白髮女子';

export async function scene8(g) {
  const { du, pa, al, la, hold, point, lie, blade, meadow } = g, all = (...a) => Promise.all(a);
  const dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode }), aS = (t, face, mode) => say(al, A, t, { face, mode }), wS = t => say(la, L, t, { face: 'calm' });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }, clear = () => { for (const a of [...g.cast, hold, point, blade, g.ache, ...Object.values(lie)]) a.show(false); };
  // ── 得救了
  g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(2.4); clear(); du.plain = false; g.enter(meadow); meadow.soul(0); la.melt(0); await fade(1, 0, '#fffaf0'); playMusic('wayout', 1); set(du, MOUTH[0], -7.6, 'down'); set(pa, MOUTH[0], -6.6, 'down'); look(-2.4, -2.0); g.snap(); await wait(.3); fade(0, 1.8); await wait(.6);
  await all(walk(pa, [[MOUTH[0], -4.2], [-2.2, -1.7]], 4), wait(.25).then(() => walk(du, [[MOUTH[0], -4.4], [-3.3, -2.9]], 3.6))); turn(pa, 'down'); turn(du, 'down'); await wait(.5); await pS('得救了……！\n呼……我還以為死定了……', 'smile'); await wait(.2); await dS('…………', 'calm'); await wait(.4);
  // ── 「是你」
  set(al, ROCK[0] - 1.15, ROCK[1] + .95, 'right'); set(la, ROCK[0] + .02, ROCK[1] + .85, 'left'); la.mesh.castShadow = true; await tween(2.6, k => { const e = k * k * (3 - 2 * k); look(-2.4 + (ROCK[0] - .4 + 2.4) * e, -2.0 + .1 * e); }); await wait(1.1);
  await aS('謝謝你。\n多虧有你，我才能活著出來。', 'calm'); await aS('不過，那面牆看起來好好的……\n你怎麼知道可以從那裡出去？', 'calm'); await wait(.3); await wS('…………'); await wait(.5); await wS('……果然是你。'); await aS('咦？', 'tense'); await wS('能救我的人……'); await aS('……？', 'tense'); await wait(.4); await wS('……就是你。'); await wait(.3); await aS('…………', 'calm'); await wait(.6);
  // 從腳邊開始往上，一點一點化成光
  sfx('wisp'); tween(1.1, k => meadow.soul(k)); wait(.5).then(() => { la.mesh.castShadow = false; }); let n = 0; await tween(2.7, k => { la.melt(k); la.shadow.visible = k < .12; if (k * 18 > n) { n++; burst(meadow.air, la.x, la.mesh.position.y + .1 + k * 1.7, la.z, { n: 7, color: [0xd8c8ff, 0xffffff, 0xb8c8ff], v: .35, up: .7, g: -.5, size: .045, life: 1.3, glow: 1.5 }); } }); la.show(false); la.melt(0); sfx('away'); tween(1.6, k => meadow.soul(1 - k)); await wait(.9);
  await aS('什麼……？', 'tense'); await walk(al, [ROCK[0] - .5, ROCK[1] + 1.05], 1.6); await wait(.5); turn(al, 'left'); await wait(.5); turn(al, 'down'); await wait(.4); await aS('……？！', 'tense'); await wait(.7); await fade(1, 1.1); await wait(.4);
  // ── 一起走吧
  clear(); set(du, -3.3, -2.9, 'down'); set(pa, -2.2, -1.7, 'up'); look(-2.4, -1.2); g.snap(); await fade(0, 1.0); await wait(.4); await pS('多倫，你要去哪裡？', 'calm'); await dS('……去西倫森林。\n這裡的事，得跟市民團回報。', 'calm');
  await walk(du, [[-3.2, -1.6], [-2.9, -.3]], 1.7); await wait(.3); turn(pa, 'down'); await dS('你也回家去吧。', 'calm'); await wait(.4); await pS('我沒有家。', 'calm'); await wait(.9); turn(du, 'up'); await wait(.5); await dS('…………', 'calm'); await pS('…………', 'calm');
  await dS('先說好，別跟著我。\n我可不養人。', 'annoyed'); await wait(.2); jump(pa, .28, .3); await pS('誰要你養啊！\n我早就是大人了！', 'shout'); await pS('這些年我自己一個人，\n還不是過得好好的。真沒禮貌！', 'shout'); await dS('那就好。', 'calm');
  turn(du, 'down'); await wait(.2); look(-2.6, .2); walk(du, [[-2.8, 2.2], [-3.4, 5.4], [-3.8, 8]], 1.5); await wait(1.3); await pS('……多倫。', 'worry'); await wait(.4); const run = walk(pa, [[-2.4, 1.0], [-3.0, 3.6], [-3.7, 7]], 3.1); await wait(.25); await pS('多倫！等等我，一起走嘛！', 'grin'); await wait(.5); await fade(1, 1.4); await run; clear(); await wait(.4);
}

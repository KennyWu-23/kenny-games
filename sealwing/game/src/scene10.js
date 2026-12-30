// 第一章第一段：西倫森林。情節照原作（docs/story.md 第 17 段）：兩個人穿過森林，走到市民團的據點門口，派蒂亞問「是這裡嗎？」，多倫只嗯了一聲。
// 這是第一張可以自己亂走的地圖：往哪裡走都可以，劇情只在據點門口等著。怪物每次走進森林都會重新出現；寶箱開過就是開過
import { say, wait, walk, turn, look, fade, toast } from './director.js';
import { playMusic, sfx } from './audio.js';
import { burst } from './fx.js';
import { IN, OUT, CHESTS, SIGN } from './forest.js';
import { DOOR, GATE } from './camp.js';
const D = '多倫', P = '派蒂亞';
// 地圖上走動的怪物：[x, z, 這一群有誰（第一隻走在前面）, 最多追多遠]。離路越遠、越深的地方越危險
export const HERD = [[6.6, -16.2, ['cap'], 4], [15.0, -13.8, ['bird', 'cap'], 4.5], [3.2, -5.2, ['cap', 'bird'], 5], [14.8, -2.0, ['bird', 'bird'], 5], [-3.6, .6, ['cap', 'cap'], 5], [-11.6, -5.8, ['worm', 'cap'], 5], [-16.4, 3.0, ['bird', 'cap', 'bird'], 5], [-25.6, 1.6, ['cap', 'worm', 'cap'], 5], [-28.8, -7.0, ['worm', 'worm'], 4.5], [25.6, -.6, ['worm', 'bird'], 4.5], [25.8, -13.6, ['cap', 'worm', 'bird'], 3.6], [-13.6, 8.2, ['cap', 'bird', 'worm'], 4.5], [-27.2, 8.2, ['worm', 'cap', 'cap', 'bird'], 4], [-20.4, -14.6, ['beetle'], 7], [-28.6, -17.4, ['beetle', 'beetle'], 6.5], [-23.4, -21.0, ['beetle', 'worm'], 6]];

export async function scene10(g) {
  const { du, pa } = g, all = (...a) => Promise.all(a), dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }, clear = () => { for (const a of [...g.cast, g.hold, g.point, g.blade, g.ache, ...g.court, ...Object.values(g.lie)]) a.show(false); };
  g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(3.2); clear(); await fade(1, 0); await g.need('forest', 'camp', 'grove'); const { forest, camp } = g;
  if (!g.woods) { g.woods = true; const got = [() => { g.party.bag.revive++; toast('得到了【甦生藥】1 個'); }, () => { g.party.bag.heal += 3; g.party.money += 500; toast('得到了【恢復劑】3 個、500 賽格'); }, () => { g.party.bag.heal += 2; toast('得到了【恢復劑】2 個'); }];
    CHESTS.forEach(([x, z], i) => g.spots.push(g.box(forest, x, z, 1.6, null, () => { g.lids({ open: forest.open(i) }); got[i](); })));
    g.spots.push({ map: forest, x: SIGN[0], z: SIGN[1], r: 1.5, use() { toast('東北：拉林　　西：市民團'); } }, { map: forest, x: forest.spring[0], z: forest.spring[1], r: 1.7, use() { for (const d of g.party.list) { d.hp = d.hpMax; d.ap = d.apMax; } sfx('heal'); for (let i = 0; i < 22; i++) wait(i * .03).then(() => burst(forest.air, du.x + (Math.random() - .5) * 1.6, forest.height(du.x, du.z) + .1, du.z + (Math.random() - .5) * .8, { n: 1, v: .15, up: 1.8, g: -.6, size: .06, life: .8, color: [0xa8ffe8, 0xffffff], glow: 2 })); toast('掬起溪水喝了一口，又清又甜。兩個人的 HP 和 AP 都恢復了！'); } }); }
  const wild = () => { for (const [x, z, foes, far] of HERD) g.prowl(x, z, foes, far); }, edge = h => h.x > 29.6 ? 'east' : h.z < -25.6 ? 'north' : h.z > 15.4 ? 'camp' : null;
  // ── 走進森林
  g.enter(forest); wild(); playMusic('forest', 1.2, true); set(du, IN[0], IN[1] - 2.4, 'down'); set(pa, IN[0] - .9, IN[1] - 3.6, 'down'); look(IN[0], IN[1] + 1.4); g.snap(); fade(0, 1.6); g.title('西倫森林'); await all(walk(du, [IN[0], IN[1] + 1.2], 1.7), walk(pa, [IN[0] - .9, IN[1] + .2], 1.7)); await wait(1.0);
  turn(pa, 'right'); await pS('哇，好大的森林！\n市民團就在這裡面嗎？', 'smile'); await dS('下了石階往西，走到底就是。\n……別亂跑，這裡的怪物可不少。', 'calm'); await pS('知道啦，知道啦！', 'grin');
  // ── 自由走動：在森林和據點外圍之間來回都可以，走到木屋門口才往下演
  let at = 'forest', tip = '<b>方向鍵</b> 移動　<b>Z</b> 調查　<b>C</b> 狀態、道具　往西走，去市民團的據點'; for (; ;) {
    if (at === 'forest') {
      g.play(du, pa, tip, { leave: h => !!edge(h) }); await g.gone(); const e = edge(du);
      if (e !== 'camp') { toast(e === 'east' ? '通往拉林的路還沒做好，之後的版本會開放。' : '那邊只剩下塌掉的洞穴了。'); await wait(.2); const x = e === 'east' ? 28.4 : du.x, z = e === 'east' ? du.z : -24.2; await all(walk(du, [x, z], 3), walk(pa, [x - (e === 'east' ? .9 : -.8), z], 3)); tip = ''; continue; }
      await fade(1, .5); at = 'camp'; g.enter(camp); playMusic('camp', .8); set(du, GATE[0] + 1.0, GATE[1], 'left'); set(pa, GATE[0] + 1.8, GATE[1] + .1, 'left'); look(9.4, 1.0); g.snap(); fade(0, .7); g.title('市民團據點'); await all(walk(du, GATE.map((v, i) => v - (i ? 0 : 1.6)), 3), walk(pa, [GATE[0] - .5, GATE[1] + .1], 3)); tip = '木屋的門開著';
    } else {
      g.play(du, pa, tip, { leave: h => h.x > 14.9 || Math.hypot(h.x - DOOR[0], h.z - DOOR[1]) < .75 }); await g.gone(); if (du.x < 8) break;
      await fade(1, .5); at = 'forest'; g.enter(forest); wild(); playMusic('forest', .8); set(du, OUT[0], OUT[1] + 2, 'up'); set(pa, OUT[0] + .5, OUT[1] + 2.8, 'up'); look(OUT[0], OUT[1] - 2); g.snap(); fade(0, .7); await all(walk(du, OUT, 3), walk(pa, [OUT[0] + .4, OUT[1] + 1], 3)); tip = '';
    }
  }
  // ── 據點門口
  g.leave = null; await all(walk(du, [DOOR[0], DOOR[1] + .15], 2.4), walk(pa, [DOOR[0] + 1.15, DOOR[1] + .75], 2.4)); turn(du, 'up'); turn(pa, 'left'); look(DOOR[0] + .4, .4); await wait(.6); await pS('是這裡嗎？', 'calm'); await wait(.4); await dS('嗯……', 'calm'); await wait(.4); turn(pa, 'up'); sfx('lid'); await wait(.3); du.show(false); await walk(pa, [DOOR[0], DOOR[1] + .1], 2); await fade(1, .9); pa.show(false); await wait(.3);
}

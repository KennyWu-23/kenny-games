// 第一章第四段：派蒂亞脫逃。情節照原作（docs/story.md 第 19 段）：被吵醒，兩個團員衝進來；她一個人打贏了，樓下到處是守衛，只好躲躲藏藏找到窗戶，跳下去
import { say, wait, walk, turn, look, fade, toast, tween, close } from './director.js';
import { playMusic, sfx } from './audio.js';
import { makeWatch } from './watch.js';
const P = '派蒂亞';

export async function scene13(g) {
  const { du, pa, mi, cult } = g, all = (...a) => Promise.all(a), pS = (t, face, mode) => say(pa, P, t, { face, mode }), [fei, zhen, sun] = mi;
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }, clear = () => { for (const a of [...g.cast, g.hold, g.point, g.blade, g.ache, ...g.court, ...Object.values(g.lie), ...cult, ...Object.values(g.pose)]) a.show(false); };
  g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(3.2); close(1); clear(); await fade(1, 0); await g.need('camp', 'lodge', 'loft', 'planks'); g.clearFolk('lodge', 'loft', 'cellar'); g.wakeAll(); const { loft } = g; loft.night(1); g.enter(loft); playMusic('night', .6);
  const bed = g.sleep(loft, -7.2, -2.0, 'patia'); look(-8.4, -.6); g.snap(); await fade(0, .8); await wait(.4); sfx('rattle'); await wait(.5); await say({ x: -7.2, z: -2.4, mesh: { position: { y: 0 }, visible: true }, tall: 1.2 }, P, '嗯……什麼事啊……\n好吵喔……', { face: 'calm' }); bed.removeFromParent(); set(pa, -8.2, -1.2, 'right'); await wait(.4);
  set(sun, -4.9, -.2, 'left'); set(fei, -4.0, -.2, 'left'); sfx('smash'); await all(walk(sun, [-6.6, -.7], 5), wait(.15).then(() => walk(fei, [-6.4, .8], 5))); await pS('咦？\n多倫，怎麼回事？', 'shock'); await say(sun, '團員', '她也是一夥的！'); await say(fei, '團員', '抓住她！'); await pS('什麼？\n等、等一下啦！', 'shout');
  await g.fight({ foes: ['mil3', 'mil2'], solo: 'patia', canFlee: false }); sun.show(false); fei.show(false); set(pa, -7.4, .2, 'right'); look(-7.4, -.2); g.snap(); playMusic('night', .5); await fade(0, .5); await wait(.4); await pS('呼、呼……\n嚇死我了。', 'worry'); await pS('多倫呢……？\n不管了，先逃出去再說！', 'shout');
  // ── 躲守衛：亮亮的扇形是他們看得到的地方
  let clue = false, busy = false; const W = makeWatch(g, loft, [{ who: 'mil', path: [[-3.6, -.4], [2.9, -.4]], hold: 1.5, foes: ['mil'] }, { who: 'mil3', path: [[3.0, .4, .6], [-1.6, .4, .8]], hold: 1.3, foes: ['mil3'] }, { who: 'mil2', path: [[6.4, -.9], [10.9, -.9, 1.8], [10.9, .6], [6.6, 1.6]], hold: 1.1, foes: ['mil2'] }], { async onCaught(a, close_) {
    if (busy) return; if (close_) { if (!clue) { clue = true; toast('呼……差點被發現了。', 1.8); } return; } busy = true; g.mode = 'cut'; pa.moving = false; pa.sync(0); turn(a, Math.abs(pa.x - a.x) > Math.abs(pa.z - a.z) ? pa.x > a.x ? 'right' : 'left' : pa.z > a.z ? 'down' : 'up'); await say(a, '團員', '在那裡！'); const r = await g.fight({ foes: a.foes, solo: 'patia' }); if (r === 'win') W.drop(a); else g.calm = 3.5; fade(0, .5); busy = false; g.play(pa, null, '', { leave: g.leave, keep: g.keep }); g.onPlay = tick; } });
  // 兩個守衛的路線錯開，箱子和桌子後面看不到
  g.loftWatch = W; const tick = (dt, h) => W.tick(dt, h); const down = h => h.z < -3.0 && Math.abs(h.x - 1.4) < .7, win = h => h.x > 9.6 && h.x < 11.3 && h.z < -2.4; let tried = false;
  for (; ;) {
    const p = g.play(pa, null, '亮亮的扇形是守衛看得到的範圍，別走進去', { leave: h => down(h) || win(h) }); g.onPlay = tick; await g.gone(); if (win(pa)) break;
    await pS(tried ? '樓下過不去啦……' : '哇，樓下也有人守著……\n到底要往哪邊走才好？', 'worry'); tried = true; await walk(pa, [1.4, -2.1], 2.4);
  }
  g.onPlay = null; while (W.G.length) W.drop(W.G[0]); look(10.2, -1.6); await walk(pa, [10.4, -2.7], 2); turn(pa, 'up'); await pS('有了，窗戶！', 'smile'); await pS('應該有地方\n可以跳下去吧……', 'worry'); await wait(.5); await pS('……好，來吧。', 'shout'); await pS('一、二、三……\n跳！', 'shout'); sfx('leap'); await tween(.4, k => { pa.hop = 1.5 * k; pa.z = -2.7 - .7 * k; pa.sync(0); }); pa.show(false); pa.hop = 0; sfx('flee'); await fade(1, .6); g.clearFolk('loft'); await wait(.7);
}

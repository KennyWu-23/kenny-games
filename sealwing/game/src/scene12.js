// 第一章第三段：陷害。情節照原作（docs/story.md 第 19 段）：半夜聽到聲音，黑影把多倫引到地下室；黑暗中一劍揮下去，倒下的卻是愛利歐思的聖職者；迪斯伯特帶人下來，一口咬定他是法莉亞教徒的內應
import { say, wait, walk, turn, look, fade, shake, tween, flash, close } from './director.js';
import { playMusic, sfx } from './audio.js';
import { burst, slash } from './fx.js';
const D = '多倫', E = '迪斯伯特', A = '阿真', F = '菲莉';

export async function scene12(g) {
  const { du, pa, de, mi, cult } = g, all = (...a) => Promise.all(a), dS = (t, face, mode) => say(du, D, t, { face, mode }), eS = (t, face) => say(de, E, t, { face });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }, clear = () => { for (const a of [...g.cast, g.hold, g.point, g.blade, g.ache, ...g.court, ...Object.values(g.lie), ...cult, ...Object.values(g.pose)]) a.show(false); }; const [fei, zhen, sun] = mi;
  g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(3.2); close(1); clear(); await fade(1, 0); await g.need('camp', 'lodge', 'loft', 'cellar', 'planks'); g.clearFolk('lodge', 'loft', 'cellar'); g.wakeAll(); const { lodge, loft, cellar } = g; for (const m of [lodge, loft, cellar]) m.night(1); du.plain = true;
  // ── 半夜
  g.enter(loft); g.sleep(loft, -7.2, -2.0, 'patia'); const bed = g.sleep(loft, -12.0, -2.0, 'doulun'); look(-10.2, -1.0); g.snap(); await fade(0, 1.4); await wait(1.2); sfx('creak'); await wait(.9); sfx('rattle'); await wait(.5); bed.removeFromParent(); set(du, -11.2, -1.6, 'right'); sfx('leap'); await jumpy(du); await dS('嗯……？', 'calm'); await dS('什麼聲音？', 'stern'); playMusic('night', 1.6, true);
  const ghost = cult[0]; ghost.mesh.material.color.set(0x34303c); ghost.shadow.visible = false; const slip = async (m, pts, s) => { ghost.enter(m); ghost.gone.value = 0; ghost.at(...pts[0]); ghost.show(true); sfx('gust'); for (let i = 1; i < pts.length; i++) { const [x0, z0] = pts[i - 1], [x1, z1] = pts[i]; ghost.mesh.scale.x = x1 > x0 ? -1 : 1; await tween(Math.hypot(x1 - x0, z1 - z0) / s, k => { ghost.hop = Math.abs(Math.sin(k * 14)) * .06; ghost.at(x0 + (x1 - x0) * k, z0 + (z1 - z0) * k); }); } await tween(.3, k => ghost.melt(k)); ghost.show(false); };
  // 追到樓下，再追到地下室。每到一個地方，黑影都剛好從門口閃過去
  let at = 'loft', seen = {}; const guard = { lodge: { camp: async () => { await dS('不在外面。\n剛才那個影子，是往北邊的門去了。', 'stern'); } }, loft: {} };
  for (; ;) {
    const q = await g.roamer({ hero: du, at, wild: false, guard, tip: seen.lodge ? '黑影往地下室去了' : '看看是什麼聲音', stop: (h, m) => m === 'cellar' ? 'end' : m === 'loft' && !seen.loft && h.x > -5.4 ? 'loft' : m === 'lodge' && !seen.lodge ? 'lodge' : null }); at = q.at; if (q.hit === 'end') break; seen[q.hit] = 1;
    if (q.hit === 'loft') { look(-1, -1); const s = slip(loft, [[2.6, .4], [1.4, -1.6], [1.4, -3.4]], 6.5); await wait(.35); await jumpy(du); await s; await dS('那身斗篷……\n法莉亞教徒？', 'stern'); await dS('怎麼會在這裡……！', 'stern'); }
    else { look(0, -1.4); await slip(lodge, [[.8, 2.6], [2.6, .6], [3.2, -2.0], [3.2, -3.9]], 7); await dS('地下室……！', 'stern'); }
  }
  // ── 地下室：伸手不見五指
  look(1.0, -.4); playMusic(null, 1); g.wash(-.86); await walk(du, [2.4, -1.3], 1.6); turn(du, 'left'); await wait(.9); sfx('creak'); await wait(.8); turn(du, 'down'); await wait(.5); sfx('rattle'); turn(du, 'left'); await wait(.4); await dS('……在那裡！', 'shout'); const lie = g.pose.priest; lie.enter(cellar); lie.show(false);
  sfx('dash'); await walk(du, [.2, .1], 8); du.strike(true); sfx('unsheathe'); slash(cellar.air, -.9, .8, .4, { size: 2.5, rot: .5 }); shake(.6); await fade(1, .04, '#fff'); sfx('hit'); lie.at(-1.3, .3); lie.show(true); await fade(0, .5); du.strike(false); await wait(.5); sfx('land'); await wait(.9);
  // 亮起來，才看清楚倒下的是誰
  look(-.4, .1); close(1.18, 2.2); await tween(1.6, k => g.wash(-.86 * (1 - k))); await wait(.5); await dS('…………！', 'shout'); await wait(.5); await dS('是……愛利歐思的\n聖職者……？', 'shout'); await dS('為什麼……\n難道，從一開始就是——', 'stern'); await wait(.3);
  const from = n => ({ x: 3.4, z: -3.4, mesh: { position: { y: 0 }, visible: true }, tall: 1.8 }); await say(from(), '團員', '剛才那是什麼聲音？'); await say(from(), '團員', '地下室有人！'); close(1, 1); turn(du, 'right'); look(1.2, -.4);
  g.npc(cellar, 'monk', 3.4, -3.2, 'down').show(false); const monk = cellar.folk[0]; set(zhen, 3.4, -3.3, 'down'); playMusic('night', .6); await walk(zhen, [3.3, -1.6], 3); set(fei, 3.4, -3.3, 'down'); const w1 = walk(fei, [4.3, -.7], 3); set(de, 3.4, -3.3, 'down'); de.show(false); await w1; monk.show(true); await walk(monk, [2.6, -1.9], 2.6); de.show(true); await walk(de, [3.2, -2.4], 2.2); turn(zhen, 'left'); turn(fei, 'left'); monk.dir = 'left'; monk.sync(0); turn(de, 'left');
  await say(zhen, A, '多倫……？\n你在這裡做什麼？'); await dS('…………', 'stern'); await walk(monk, [[1.0, -1.5]], 2.4); await say(monk, '修士', '他……他殺了聖職者！'); await say(monk, '修士', '噢，愛利歐思……\n怎麼會發生這麼悲慘的事……'); await dS('等等，他說不定還有救。\n快點替他治療！', 'shout'); await wait(.3); await walk(de, [[2.6, -.9]], 1.6); turn(de, 'left');
  await eS('……總算露出真面目了。', 'stern'); await dS('什麼？', 'stern'); await say(zhen, A, '隊長……？'); await eS('我早就覺得不對勁。', 'stern'); await eS('同伴全死了，\n只有他一個人活著回來。', 'stern'); await eS('我們當中，有人跟\n法莉亞教徒串通。', 'stern'); await dS('迪斯伯特！', 'shout'); await eS('是你把他們\n引進陷阱的吧，多倫？', 'stern'); await dS('你在說什麼……\n你說我是法莉亞教徒？', 'stern'); await wait(.3); await eS('抓住他！', 'stern');
  await dS('等一下！\n你要誤會我，隨你便。', 'shout'); await dS('可是別說我跟那群人\n是一夥的……！', 'shout'); await eS('……不必再說了。', 'stern'); await all(walk(zhen, [1.4, -.8], 3), walk(fei, [2.0, .8], 3), walk(de, [2.2, .1], 2.4));
  // ── 一個人對三個人
  await g.fight({ foes: ['mil', 'des', 'mil2'], solo: 'doulun', canFlee: false, tip: '這一場不能逃　　<b>防禦</b>可以少受一半以上的傷' }); g.done.desword = true; if (!g.party.gear.includes('desword') && g.party.list[1].eq.weapon !== 'desword') { if (g.party.list[1].eq.weapon) g.party.gear.push('desword'); else g.party.list[1].eq.weapon = 'desword'; }
  monk.x = -.6; monk.z = -1.2; monk.dir = 'down'; monk.sync(0); set(du, .4, .2, 'right'); set(de, 2.4, .1, 'left'); set(zhen, 1.8, -1.5, 'left'); set(fei, 2.2, 1.5, 'left'); look(1.4, -.2); g.snap(); playMusic('night', .3); await fade(0, .5);
  await dS('夠了！\n我不想跟你們打！', 'shout'); await say(zhen, A, '收手吧，多倫！\n事到如今，說什麼都沒用了！'); await dS('……哼！', 'stern'); await all(walk(du, [[2.6, -.6], [3.4, -1.8], [3.4, -3.5]], 6.4), wait(.18).then(async () => { sfx('hit'); shake(.4); await all(walk(zhen, [.9, -1.9], 5), walk(de, [2.6, .9], 4)); })); du.show(false); sfx('dash'); turn(de, 'up'); await wait(.3);
  await say(de, E, '別讓他跑了！', { face: 'stern' }); await say(fei, F, '還有樓上那個女孩子！\n她也是一夥的！'); await all(walk(zhen, [[3.4, -2.0], [3.4, -3.5]], 5), wait(.3).then(() => walk(fei, [[3.4, -.8], [3.4, -3.5]], 5)), fade(1, .9)); clear(); g.clearFolk('cellar'); await wait(.3);
}
const jumpy = a => tween(.26, k => { a.hop = 1.0 * k * (1 - k); a.sync(0); });

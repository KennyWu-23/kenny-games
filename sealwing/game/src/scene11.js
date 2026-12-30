// 第一章第二段：市民團的據點。情節照原作（docs/story.md 第 18 段）：同伴迎接多倫 → 二樓房間裡看見主教來訪 → 樓下奧登巴克和迪斯伯特的密談 → 迪斯伯特問「真的只有你們兩個人嗎？」→ 回房睡覺
import { say, wait, walk, turn, look, fade, toast, tween, close } from './director.js';
import { playMusic, sfx } from './audio.js';
import { DOOR } from './camp.js';
const D = '多倫', P = '派蒂亞', E = '迪斯伯特', O = '奧登巴克', F = '菲莉', A = '阿真', N = '孫';

export async function scene11(g) {
  const { du, pa, de, mi, oden } = g, all = (...a) => Promise.all(a), dS = (t, face, mode) => say(du, D, t, { face, mode }), pS = (t, face, mode) => say(pa, P, t, { face, mode }), eS = (t, face) => say(de, E, t, { face }), oS = (t, face) => say(oden, O, t, { face });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }, clear = () => { for (const a of [...g.cast, g.hold, g.point, g.blade, g.ache, ...g.court, ...Object.values(g.lie)]) a.show(false); };
  g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(3.2); close(1); clear(); await fade(1, 0); await g.need('camp', 'lodge', 'loft', 'cellar', 'planks'); g.clearFolk('lodge', 'loft', 'cellar'); const { camp, lodge, loft, cellar } = g; for (const m of [lodge, loft, cellar]) m.night(0); du.plain = false;
  const [fei, zhen, sun] = mi, fS = t => say(fei, F, t), aS = t => say(zhen, A, t), nS = t => say(sun, N, t);
  // ── 大廳：同伴圍過來
  g.enter(lodge); playMusic('camp', 1); set(fei, -2.7, 1.5, 'left'); set(zhen, .9, 1.6, 'left'); set(sun, 2.2, -1.6, 'down'); set(du, -1, 4.6, 'up'); set(pa, -1, 5.4, 'up'); look(-.8, 1.4); g.snap(); fade(0, 1); g.title('市民團　大廳'); sfx('lid');
  await all(walk(du, [-1, 2.9], 2), wait(.3).then(() => walk(pa, [-.2, 3.35], 2))); turn(fei, 'down'); turn(zhen, 'down'); await wait(.3); await aS('……多倫？'); await all(walk(fei, [-2.0, 2.3], 2.6), walk(zhen, [.3, 2.1], 2.6), walk(sun, [2.0, 1.6], 2.4)); turn(fei, 'right'); turn(zhen, 'left'); turn(sun, 'left');
  await aS('真的是你！\n你沒事啊，多倫！'); await dS('……嗯。', 'calm'); await dS('迪斯伯特在哪裡？', 'calm'); await fS('這個……'); await wait(.3); set(de, 5.4, -.4, 'left'); await say(de, E, '是誰回來了？', { face: 'calm' }); await walk(de, [[3.6, -.4], [3.6, 1.7], [2.9, 2.4]], 2); turn(de, 'left'); await walk(sun, [2.0, 1.3], 2); turn(sun, 'down');
  await fS('隊長，是多倫。\n多倫回來了。'); turn(du, 'right'); await eS('多倫……？\n怎麼回事，其他人呢？', 'calm'); await dS('是陷阱。', 'stern'); await dS('從一開始，那個洞穴\n就是為了引我們進去。', 'stern'); await wait(.3); await eS('……就你一個人回來？', 'stern'); await dS('運氣好罷了。', 'calm'); await dS('抱歉。任務沒有完成，\n還把吉絲和宜安……', 'stern'); await wait(.6);
  await eS('…………', 'calm'); await eS('不。能回來一個，也是萬幸。', 'calm'); await eS('該道歉的是我。\n是我判斷錯誤，害了大家。', 'calm'); await eS('你也累了吧。\n樓上的房間空著，先去歇一會兒。', 'calm'); await walk(de, [[3.6, 1.7], [3.6, -.4], [7.4, -.4]], 2); de.show(false);
  // ── 自由走動
  for (const a of mi) a.show(false); const N1 = (who, x, z, d, f) => g.npc(lodge, who, x, z, d, f), talk = {};
  N1('mil2', -2.9, 2.3, 'right', async a => { const s = t => say(a, F, t); const z = talk.zhen, zS = t => say(z, A, t); if (!talk.f) { talk.f = 1; await s('最近法莉亞的教徒\n好像越來越多了。'); await dS('好像是。', 'calm'); await s('你聽說過嗎？\n他們在偷偷訓練騎士，\n叫作「黑騎士團」。'); await s('聽說裡頭大半，\n都是當年修曼特爵手下的人。'); await zS('對啊對啊，還說背後有個\n厲害得不得了的傢伙在撐腰。'); await s('好像叫……阿思達羅德。\n能同時使喚五種元素，\n毀掉一座村子也不費吹灰之力！'); await zS('又來了，又開始吹牛。'); await s('是真的啦！'); await zS('那你說，跟那位偉大的\n愛利思娜比起來，誰厲害？'); await s('這個……嗯……'); } else await s('我真的沒有吹牛啦！'); });
  talk.zhen = N1('mil', -1.7, 1.6 + .9, 'left', async a => { const s = t => say(a, A, t); if (talk.a) return s('……你也早點休息吧。'); talk.a = 1; await s('那位小姐是誰？\n你從哪裡帶回來的？'); await dS('在洞穴裡碰到的。', 'calm'); await s('吉絲跟宜安沒能回來，\n你倒是救了個不認識的人？'); await dS('…………', 'stern'); await wait(.4); await s('……對不起。\n我說過頭了。'); });
  N1('mil3', 3.6, 1.2, 'left', async a => { const s = t => say(a, N, t); if (talk.n) return s('真沒想到吉絲跟宜安會……\n…………'); talk.n = 1; await s('真沒想到吉絲跟宜安會……'); await s('對了，過兩天愛利歐思的\n修士們會來。'); await dS('他們？好久沒見了。', 'calm'); await s('是啊。我想跟隊長說，\n今年的祝福祭，\n就連大家的追思也一起辦吧。'); });
  // 先一起上樓；出門到處逛也可以
  let at = 'lodge', room = false; const out = {}; const r = await g.roamer({ hero: du, mate: pa, at, tip: '<b>Z</b> 跟人說話、調查　　樓上有房間可以休息', stop: (h, m) => m === 'loft' && h.x < -7.2 && 'room', guard: out });
  // ── 二樓：窗外來了一位主教
  look(-9.6, -1.0); await all(walk(pa, [-9.6, -2.5], 3), walk(du, [-10.4 + .1, -.5], 2)); turn(pa, 'up'); turn(du, 'right'); await pS('床耶！今天終於\n不用睡地上了！', 'grin'); await wait(.3); await pS('……咦？\n多倫，你來看！有人來了！', 'shock'); await walk(du, [-10.45, -2.35], 2); turn(du, 'up'); await wait(.3);
  await fade(1, .5); g.enter(camp); const pr = g.npc(camp, 'priest', 12.6, 1.9, 'left'); pr.thin = true; oden.enter(camp); oden.pose = 10; oden.mesh.scale.x = 1; oden.at(11, 1.6); oden.show(true); look(7.5, 1.0); g.snap(); await fade(0, .5); const X = oden.x; pr.moving = true;
  tween(7, k => { const e = X - 12.4 * k; oden.at(e, 1.6 - .5 * k); oden.hop = Math.abs(Math.sin(e * 3.6)) * .05; oden.place(); pr.face(-1, 0); pr.x = e + 1.7; pr.z = oden.z + .35; pr.sync(.03); look(e + .4, .8); }); await wait(1.2); await say(oden, P, '好氣派喔……\n那是誰呀？', { face: 'smile' }); await say(oden, D, '愛利歐思教團的主教。\n平常住在皇宮裡，\n偶爾會到這兒來祭拜。', { face: 'calm' }); await say(oden, P, '哇，這裡是那麼了不起的地方嗎？', { face: 'shock' }); await wait(1.2);
  await fade(1, .5); g.leaveNpc(pr); oden.hop = 0; oden.show(false); g.enter(loft); set(pa, -9.6, -2.5, 'up'); set(du, -10.45, -2.35, 'right'); look(-9.7, -1.4); g.snap(); await fade(0, .5);
  await dS('市民團追查法莉亞教徒，\n一直很有成績。', 'calm'); turn(pa, 'left'); await pS('嗯……難怪。', 'smile'); await pS('那個迪斯伯特，\n感覺也是個很好的人。\n有點像貴族，對吧？', 'smile'); await dS('……嗯。', 'calm'); await wait(.4); await pS('我啊，好像會喜歡上這裡。', 'smile'); await pS('多倫，我可不可以\n也加入市民團？', 'grin'); await pS('我也……嘿嘿，\n想做一點好事嘛。', 'grin'); await dS('…………', 'calm'); await dS('也好。\n我去跟迪斯伯特說說看。', 'calm');
  // ── 樓下：密談
  await fade(1, .7); du.show(false); pa.show(false); g.enter(lodge); playMusic('omen', .6); set(de, 9.7 - 1.6, 1.0, 'right'); oden.enter(lodge); oden.pose = 10; oden.at(10.7, 1.1); oden.mesh.scale.x = 1; oden.show(true); look(9.2, -.1); close(1.12); g.snap(); lodge.night(.0); g.wash(-.22); fade(0, .8); await wait(.8);
  await oS('怎麼了，臉色這麼差？', 'calm'); await eS('……有一個人，活著回來了。', 'stern'); await oS('哦？是什麼樣的人？', 'sly'); await eS('一個無名小卒。', 'calm'); await eS('幾年前加入的。只要能對付\n法莉亞教徒，什麼任務都肯接。', 'calm'); await oS('他知道些什麼嗎？', 'calm'); await eS('看起來不像。', 'calm'); await wait(.4); await oS('可是，哪怕只有一點可能，\n也不能輕易放過。', 'sly'); await oS('預言裡說的那個人……\n說不定，就是他。', 'sly'); await eS('…………', 'stern'); await oS('你下得了手嗎？\n再怎麼說，也是你的部下。', 'calm'); await wait(.5); turn(de, 'down'); await eS('……沒關係。', 'stern'); await oS('…………', 'sly'); await wait(.4);
  await fade(1, .7); g.wash(0); close(1); oden.show(false); oden.enter(g.study); de.show(false); g.enter(loft); playMusic('camp', .8); set(pa, -8.4, -1.0, 'left'); set(du, -9.9, -.8, 'right'); look(-9.2, -1.0); g.snap(); await fade(0, .6); await pS('呼啊……好累喔。\n我要睡了。', 'smile'); await pS('晚安，多倫！', 'smile'); await walk(pa, [-8.2, -1.6], 1.6); await fade(1, .35); pa.show(false); g.sleep(loft, -7.2, -2.0, 'patia'); await fade(0, .5); await wait(.3); await dS('…………\n先去找迪斯伯特。', 'calm');
  // ── 一個人在據點裡走走，找迪斯伯特談
  set(de, 10.0, -1.6, 'down'); de.enter(lodge); g.npc(loft, 'mil', -2.6, -.6, 'down', async a => { await say(a, '團員', '你不覺得隊長\n很有貴族的派頭嗎？'); await dS('不知道。', 'calm'); });
  const kidGuard = { lodge: { camp: async () => { await dS('……差點忘了，\n那個小鬼還在樓上。', 'annoyed'); } } }; let met = false, pos = 'loft';
  for (; ;) {
    const q = await g.roamer({ hero: du, at: pos, tip: met ? '回二樓的房間休息' : '迪斯伯特的房間在大廳東邊', guard: kidGuard, stop: (h, m) => m === 'lodge' && !met && h.x > 7.0 ? 'des' : m === 'loft' && h.x < -10.4 && h.z < .2 ? 'bed' : null }); pos = q.at;
    if (q.hit === 'bed') { if (met) break; await dS('還不能睡。\n先跟迪斯伯特把話說完。', 'calm'); await walk(du, [-9.2, .4], 2); continue; }
    look(9.0, -.6); await walk(du, [8.0, .8], 2); turn(du, 'up'); await walk(de, [[8.0 + .1, -1.9]], 1.6); turn(de, 'down'); await eS('多倫啊。', 'calm'); await eS('洞穴裡面……\n真的只有你們兩個人？', 'stern'); await dS('你是什麼意思？', 'calm'); await eS('沒有別人了嗎？', 'stern'); await dS('有一隊救援的騎士，\n剛好跟我們碰上。', 'calm'); await dS('全都倒在那些傢伙手裡了。', 'stern'); await eS('…………', 'calm'); await dS('你為什麼覺得\n還會有別人？', 'stern'); await eS('…………', 'calm'); await dS('你是不是知道些什麼？', 'stern'); await wait(.5); turn(de, 'left'); await eS('沒什麼。\n……我很累了，讓我歇一歇吧。', 'calm'); await dS('……好吧。', 'calm'); await eS('改天再說。', 'calm'); met = true; g.lodgeDes = true; await walk(du, [7.4, .6], 2);
  }
  // ── 睡覺
  look(-11.2, -1.2); await walk(du, [-11.2, -1.4], 1.6); turn(du, 'down'); await dS('…………\n今天，實在太長了。', 'calm'); playMusic(null, 1.4); await fade(1, 1.2); du.show(false); de.show(false); g.clearFolk('lodge', 'loft'); await wait(.6);
}

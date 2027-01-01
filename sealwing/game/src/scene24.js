// 第一章第十五段：水道出口、修道院。情節照原作（影片 6 的前半）：四個人從地下水道走出首都，回到阿德修道院，跟里歐、巴克會合；多倫看不起丟下公主逃走的騎士，阿路思為他們拔劍，多倫和派蒂亞離開了大祭壇
import { say, wait, walk, turn, look, fade, close, shake, tween, toast } from './director.js';
import { playMusic, sfx } from './audio.js';
import { leo } from './outer.js';
import { HATCH } from './under.js';
const D = '多倫', P = '派蒂亞', L = '阿路思', C = '克蕾亞', R = '里歐', B = '巴克', K = '騎士';
// 第二十四、二十五段共用：大祭壇裡的里歐、巴克和三個騎士，站位照原作（祭台左前方、散開的四個人）
export function court24(g, talk = {}) {
  g.clearFolk('sanctum'); const m = 'sanctum', r = leo(g, 1.6, -1.5, talk.rio), b = g.npc(m, 'buck', .9, .5, 'up', talk.buck, { fixed: true }), k = [[-.5, 1.7, 'up'], [.9, 2.5, 'up'], [2.6, 1.0, 'left']].map(([x, z, d], i) => g.npc(m, 'knight', x, z, d, talk.k?.[i], { fixed: true })); return { r, b, k };
}
// 劇情還在進行，暫時不能去的地方
export const G24 = g => ({ vale: { camp: async () => { await say(g.du, D, '……據點就算了。\n帶著公主過去，\n只會把他們也捲進來。', { face: 'stern' }); } } });

export async function scene24(g) {
  const { du, pa, al, cl } = g, all = (...a) => Promise.all(a), T = (a, n) => (t, face, o) => say(a, n, t, { face, ...o }), dS = T(du, D), pS = T(pa, P), lS = T(al, L), cS = T(cl, C);
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.hop = 0; a.moving = false; a.show(true); turn(a, d); }; g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(3.2); close(1); g.allOff(); g.wakeAll(); await fade(1, 0); await g.need('basin', 'drains'); g.done.claire = 1; g.done.jel = 1; g.team('alus', 'doulun', 'claire', 'patia'); g.level(Math.max(15, g.who('alus').lv), 'alus', 'claire'); g.rest_(); const crew = [cl, du, pa];
  if (g.part < 2) {
  // ── 水道裡
  g.clearFolk('basin'); g.enter(g.basin); playMusic('under', 1, true); set(al, .2, 1.4, 'down'); set(cl, 1.1, .5, 'down'); set(du, -.8, .4, 'down'); set(pa, .1, -.3, 'down'); look(.4, .6); g.snap(); await fade(0, .9); await dS('南邊是出口，\n東北邊是\n他們住的村子。', 'calm'); await pS('地底下的村子耶！\n去看看嘛！', 'smile'); await dS('又不是來觀光的。', 'annoyed'); await cS('……我也想看看。', 'calm'); g.emote(du, 'sweat'); await wait(.6);
  let at = 'basin', hi = 0; const guard = { ...G24(g) };
  for (; ;) {
    const q = await g.roamer({ hero: al, mate: crew, at, guard, tip: hi < 2 ? '往南走，從水道的出口離開首都　　東北邊的樓梯通往地下村' : hi < 3 ? '往北走，經過首都西郊、馬達里，回阿德修道院' : '回阿德修道院　　馬達里的北邊，西倫平原往西', stop: (h, m) => m === 'burrow' && !g.done.inn24 && h.z > -2.6 ? 'vil' : m === 'outfall' && hi < 2 && h.z > -2.2 ? 'out' : m === 'town' && hi < 3 && Math.abs(h.x) < 9 && 'town' || m === 'yard' && h.x < 6.4 && 'yard' }); at = q.at; g.leave = null;
    if (q.hit === 'yard') break;
    if (q.hit === 'vil') { g.done.inn24 = 1; for (const a of crew) turn(a, 'down'); await pS('哇……\n真的有人\n住在這裡耶。', 'shock'); await cS('原來首都的底下，\n還有另一個城鎮……', 'worry'); await cS('我在皇宮裡\n住了二十五年，\n從來沒有人告訴我。', 'worry'); continue; }
    if (q.hit === 'out') { hi = 2; look(al.x, al.z); await all(walk(cl, [al.x + 1.3, al.z + .1], 3), walk(du, [al.x - 1.3, al.z - .2], 3), walk(pa, [al.x + .2, al.z + 1.0], 3)); turn(cl, 'right'); await pS('出來了——！', 'grin'); await pS('空氣好香喔！\n太陽好大喔！', 'grin'); await cS('……外面的天空，\n原來這麼寬。', 'smile'); await lS('公主殿下，\n您沒有出過城嗎？', 'calm'); await cS('出來過好幾次。\n可是前後左右，\n總是站滿了人。', 'calm'); await cS('什麼都看不到。', 'calm'); await dS('要感動等一下再說。\n往北走，\n沿著石頭路就行了。', 'calm'); continue; }
    hi = 3; await lS('到馬達里了。\n要買什麼的話，\n趁現在吧。', 'calm'); await dS('武器、藥，\n一樣都不能省。', 'calm'); await pS('錢給我管，\n我最會殺價了！', 'grin'); await dS('妳那個叫偷。', 'annoyed');
  }
  }
  // ── 修道院門前
  await g.need('yard', 'nave', 'refect', 'corr', 'sanctum'); const { yard, sanctum } = g; await fade(1, .4); g.enter(yard); playMusic('abbey', .8); set(pa, 3.8, 4.6, 'left'); set(du, 5.0, 5.0, 'left'); set(cl, 6.1, 4.8, 'left'); set(al, 7.2, 5.2, 'left'); look(3.2, 3.6); g.snap(); fade(0, .7); await all(walk(pa, [.2, 2.7], 2.6), wait(.2).then(() => walk(du, [-.9, 4.0], 2.6)), wait(.3).then(() => walk(cl, [.5, 4.4], 2.6)), wait(.4).then(() => walk(al, [1.9, 4.2], 2.6))); for (const a of [pa, du, cl, al]) turn(a, 'up'); look(.4, 2.6); await wait(.8);
  await dS('……又回來了。', 'calm'); await wait(.4); await pS('…………', 'worry'); await wait(.6); turn(cl, 'left'); await cS('……大家怎麼了？', 'calm'); await dS('沒什麼。', 'calm'); await cS('你對誰\n都是這樣說話的嗎？', 'calm'); await dS('好了，進去吧。', 'annoyed'); await wait(.2); sfx('lid'); await all(...[pa, du, cl, al].map((a, i) => wait(i * .35).then(async () => { await walk(a, [[0, 2.4], [0, 1.3]], 2.4); a.show(false); }))); await fade(1, .5);
  const Q = court24(g);
  // ── 找里歐
  if (g.part < 3) {
  g.enter(g.nave); playMusic('abbey', .8); g.clearFolk('nave', 'refect'); set(al, 0, 3.4, 'up'); set(cl, .7, 4.0, 'up'); set(du, -.8, 4.1, 'up'); set(pa, 0, 4.6, 'up'); look(0, 2.0); g.snap(); await fade(0, .8); await cS('應該就在裡面。\n餐廳再往西，\n修道士自己用的地方。', 'calm'); await g.roamer({ hero: al, mate: crew, at: 'nave', tip: '去大祭壇找里歐　　餐廳的西邊，走廊上的門', guard: { nave: { yard: async () => { await cS('先去見里歐吧。', 'calm'); } } }, stop: (h, m) => m === 'sanctum' }); g.leave = null; await fade(1, .3);
  }
  // ── 大祭壇：里歐和巴克
  const { r, b, k } = Q, rS = t => say(r, R, t), bS = (t, f = 'calm') => say(b, B, t, { face: f }), kS = (i, t) => say(k[i], K, t); g.enter(sanctum); g.fill('sanctum'); playMusic('court', 1); g.allOff(); look(-1.4, 1.0); g.snap(); for (const a of [cl, al, du, pa]) set(a, -5.4, 4.2, 'up'); for (const a of [al, du, pa]) a.show(false); fade(0, 1.2); await walk(cl, [[-5.2, 2.6], [-2.6, .4]], 2.2); turn(cl, 'right'); for (const [a, ...p] of [[al, [-5.2, 2.6], [-3.6, -.7]], [du, [-5.2, 2.8], [-4.4, .8]], [pa, [-5.2, 3.0], [-5.0, 1.9]]]) { a.show(true); walk(a, p, 2.4).then(() => turn(a, 'right')); await wait(.35); } look(-1.0, .2);
  await rS('公主！'); b.dir = 'left'; b.sync(0); await bS('公主殿下！'); await cS('里歐！巴克！', 'smile'); await walk(cl, [-.9, -.5], 2.4); turn(cl, 'right'); await wait(.4); await fade(1, .5); await wait(.4);
  // 多倫靠到石碑上
  du.show(false); const lean = g.still(sanctum, 'doulunX', -6.55, 1.0, { tall: 1.7, sw: 1.0, flip: true }), xS = T(lean, D); set(pa, -5.2, 2.3, 'up'); set(al, -2.1, -1.3, 'right'); set(cl, -.7, -.7, 'right'); k[2].dir = 'left'; k[2].sync(0); look(-1.6, .2); g.snap(); await fade(0, .6); await rS('您平安無事……\n真是太好了。\n老臣擔心得睡不著。'); await cS('還好，\n大家也都沒事。', 'smile'); await bS('我們遭到\n修米絲殿下那一派的\n騎士襲擊。'); await cS('……我已經\n知道了。', 'worry'); await wait(.3); await bS('全都是\n奧本夏瑪那個混帳\n搞的鬼！'); await bS('一定是他，\n在背後操縱著\n修米絲殿下。'); await bS('公主，現在的耶林，\n已經成了那些\n爭權奪利之人的地盤！'); await cS('…………', 'worry'); await bS('論繼承的順序，\n論這些年\n是誰守著這座城——'); await bS('該繼承王位的，\n本來就是\n克蕾亞公主您啊！'); await kS(0, '沒錯！\n這個仇一定要報！'); await kS(1, '那些叛徒，\n就由我們騎士\n親手除掉！'); await cS('……夠了。', 'stern'); await bS('公主！\n他們要的只有權力。\n您就這樣原諒他們嗎？'); await wait(.4);
  playMusic(null, .5); await xS('真可笑。', 'annoyed'); g.emote(b, '!'); await wait(.3); for (const a of [b, ...k]) { a.dir = 'left'; a.sync(0); } turn(cl, 'left'); turn(al, 'left'); await wait(.4); look(-2.6, .5); playMusic('omen', .8); await bS('他是誰？'); await cS('啊……他是幫我\n逃出首都的人。', 'worry'); await xS('到底是誰，\n一直留在公主身邊？', 'calm'); await xS('…………', 'calm'); turn(pa, 'right'); await xS('啊，我想起來了。', 'calm'); await xS('在城門前面，\n丟下公主逃走的，\n就是你們嘛。', 'stern'); await xS('為了保住自己的命，\n把公主丟在後面，\n一路逃到這裡來。', 'stern'); await xS('你們居然還活著啊。\n真是太可笑了。', 'annoyed'); await bS('你說什麼！'); await lS('算了吧。', 'tense'); await lS('他們是直到最後，\n都沒有背叛公主的\n忠臣。', 'tense'); await xS('忠臣？', 'annoyed'); await xS('看不清局勢，\n東張西望，\n最後哪裡都去不了。', 'calm'); await xS('到了現在，\n才跑來對公主\n說些好聽的話。', 'calm'); await xS('……誰都\n看得出來吧。', 'annoyed');
  // ── 阿路思拔劍
  al.show(false); const sw = g.duel(sanctum, 'alus', -3.0, -.7, { flip: false }); sfx('unsheathe'); shake(.12); for (const a of [cl, pa]) g.emote(a, '!'); await tween(.3, q => sw.at(-2.1 - 1.6 * q, -1.3 + 1.0 * q)); await wait(.4); look(-3.9, .4); close(1.14, .8); await rS('你這個\n來歷不明的……'); await say(sw, L, '把那句話收回去。', { face: 'tense' }); await xS('…………', 'stern'); await wait(.5); await xS('把劍收起來。', 'stern'); await say(sw, L, '收回去！', { face: 'shout' }); await xS('……真是\n討人厭的傢伙。', 'annoyed'); await say(sw, L, '彼此彼此！', { face: 'shout' }); await wait(.2); await walk(cl, [[-2.4, .2], [-4.6, .4]], 3.4); turn(cl, 'left'); await cS('都給我住手！', 'stern'); await wait(.3); await cS('連我們自己\n都要打起來，\n以後怎麼辦？', 'stern'); sw.show?.(false); g.stances.splice(g.stances.indexOf(sw), 1); sw.dispose(); set(al, -3.7, -.4, 'left'); sfx('ok'); await xS('……誰跟妳\n是「我們」？', 'calm'); await cS('什麼？', 'shock'); lean.show(false); set(du, -6.3, .9, 'right'); await wait(.3); await dS('別把我\n當成妳的人。', 'stern'); await dS('我該做的事，\n已經做完了。', 'calm'); await dS('別以為我會\n一直跟著妳。', 'stern'); close(1, 1.4); playMusic('grief', 1.4); await wait(.3); await walk(du, [[-5.6, 1.6], [-5.4, 3.0], [-5.4, 4.6]], 2.0); du.show(false); sfx('lid'); turn(cl, 'down'); await wait(.7); turn(pa, 'right'); await pS('哼！', 'shout'); await walk(pa, [[-5.4, 3.0], [-5.4, 4.6]], 3.2); pa.show(false); sfx('lid'); await wait(.8); await rS('這……這……\n太無禮了！'); await wait(.4); await cS('…………', 'worry'); await wait(.6); await fade(1, 1.4); g.allOff(); close(1); await wait(.3);
}

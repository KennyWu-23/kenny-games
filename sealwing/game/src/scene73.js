// 第一章第六十四段：特利密亞山。情節照原作（影片 22）：騎士和魔法師在山上紮營；營地的角落，克蕾亞問多倫：如果我下令殺阿路思，你會怎麼做？
import { say, wait, walk, turn, look, fade, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { roam5 } from './scene32.js';
import { put } from './scene34.js';
import { crew, gather, scene } from './scene53.js';
import { DONE69 } from './scene69.js';
// 讓隊友站在地圖上，可以走過去說話；down() 收回來
export const stand = (g, m, L) => { const A = L.map(([a, x, z, d, talk]) => { put(a, x, z, d); Object.assign(a, { npc: 'crew', dir0: d, home: [x, z], map: m, talk, fixed: false, wander: 0, goal: null }); (m.folk ||= []).push(a); return a; }); return () => { for (const a of A) { const i = m.folk.indexOf(a); if (i >= 0) m.folk.splice(i, 1); a.talk = null; } }; };
export async function scene73(g) {
  const c = await crew(g, 'trim'), { du, pa, al, cl, be, all, dS, pS, lS, cS, fS } = c, { trim: m } = g; Object.assign(g.done, DONE69, { spar69: 1, fran: 1, old70: 1, espo71: 1, song72: 1 });
  if (g.part < 2) {
  await scene(g, m, [[cl, -1.0, 4.4, 'up'], [be, 1.0, 4.7, 'up'], [du, -2.4, 5.4, 'up'], [pa, 2.4, 5.6, 'up'], [al, .2, 6.2, 'up']], [0, 3.6], { clear: 'trim', music: 'forest', fresh: true, dark: true }); const N = (w, x, z, d) => g.npc('trim', w, x, z, d, null, { fixed: true, thin: true }), ri = N('rio', -.9, 1.9, 'down'), bu = N('buck', .9, 1.7, 'down'), k1 = N('knight', -3.0, 1.6, 'down'), k2 = N('guard', 2.9, 1.6, 'down'), k3 = N('knight', -4.6, 2.8, 'right'); await fade(0, 1.4); g.title('特利密亞山'); await wait(1.4); await say(ri, '里歐', '老臣相信，\n我們的騎士\n一定做得到。'); await say(bu, '巴克', '您放心。\n我會把她\n封印起來，\n再帶著大家\n回來。'); await dS('這麼快\n就學會\n咒文了？', 'calm'); await fS('來不及教。\n我只好把咒文\n直接刻在\n那些魔法師\n身上。'); await fS('跟有人\n把復活的咒文\n刻給那個教徒，\n是一樣的辦法。\n只能用\n一次。'); await dS('……一次啊。', 'calm'); await cS('希望\n就這樣\n順利結束。', 'worry'); await wait(.3); turn(pa, 'left'); await pS('多倫……', 'worry'); turn(du, 'right'); await dS('嗯？', 'calm'); await pS('我們……\n讓阿路思\n先離開這裡，\n會不會\n比較好？', 'worry', { mode: 'soft' }); await wait(.7); await dS('…………', 'calm'); await fade(1, .9); for (const a of [ri, bu, k1, k2, k3]) g.leaveNpc(a);
  }
  // ── 營地裡走走
  m.filled = null; g.fill('trim', true); await scene(g, m, [[du, -1.0, 4.6, 'right']], [0, 4], { music: 'forest', dark: true }); const down = stand(g, m, [
    [pa, 4.8, 2.8, 'down', async () => { await pS('這裡的果子\n可以吃嗎？', 'calm'); await pS('……我還是\n不餓。', 'worry'); }],
    [al, -7.0, 5.8, 'right', async () => { await lS('這樣\n就可以了嗎？', 'worry'); await lS('大家都去了，\n只有我\n留在這裡……', 'worry'); await dS('…………', 'calm'); }],
    [be, 1.6, 8.2, 'up', async () => { await fS('咒文\n都刻好了。\n剩下的，\n只能\n相信他們。'); }],
    [cl, 15.2, 3.4, 'up', async () => { g.sig = 'claire'; }]]); await fade(0, .8);
  await roam5(g, { hero: du, mate: null, at: 'trim', wild: false, tip: '在營地走走　　克蕾亞好像在東邊堆貨的地方', guard: { trim: { eroad: async () => { await dS('人都\n還在這裡。\n不能走開。', 'calm'); }, trimtop: async () => { await dS('裂縫\n還沒有\n準備好。', 'calm'); } } }, stop: h => h.x > 12.6 && h.z > 1 && 'claire' });
  // ── 堆貨的角落
  down(); g.mode = 'cut'; g.halt?.(); await fade(1, .4); await scene(g, m, [[cl, 15.2, 3.0, 'up'], [du, 13.4, 3.9, 'right']], [14.8, 2.6], { clear: 'trim', music: 'oath', fresh: true }); await walk(du, [14.0, 3.2], 1.6); turn(cl, 'left'); await cS('派蒂亞說，\n讓阿路思\n離開比較好。', 'calm'); await dS('……嗯。', 'calm'); await cS('我沒有辦法\n阻止她\n靠近阿路思。\n要是她\n要的就是他，\n不如我們\n守在他\n旁邊。', 'worry'); await dS('…………', 'calm'); await wait(.4); turn(cl, 'down'); await cS('菲奧林\n告訴過我，\n總有一天，\n要對阿路思\n做決定。', 'worry'); await cS('我想了\n好久。\n可是不管\n怎麼想，\n答案都一樣。', 'worry'); await wait(.8); hush(true, .5); await cS('……我要……\n除掉他嗎？', 'worry'); await wait(1.0); hush(false); await dS('說不定\n還有別人。', 'calm'); await cS('還有別人\n有那種體質？', 'calm'); await dS('不知道。', 'calm'); await cS('不知道……？', 'worry'); await dS('我只知道，\n這種事\n要由主君\n來決定。\n阿路思\n也會這麼想。', 'calm'); g.emote(cl, '!'); turn(cl, 'left'); await cS('你叫我……\n主君？', 'shock'); await wait(.5); await cS('我從來\n沒有命令過\n你們。\n因為我\n一直把你們\n當成朋友。', 'worry'); await dS('妳有資格\n下命令。', 'calm'); await wait(1.0); await cS('那……\n要是我說\n要殺了\n阿路思，\n你會\n怎麼做？', 'stern'); await wait(.7); await dS('等妳下了\n命令，\n我自然會\n回答妳。', 'calm'); await wait(.9); await dS('現在\n就要下嗎？', 'stern'); g.emote(cl, '!'); await cS('……！', 'shock'); await wait(1.0); await cS('…………', 'worry'); await walk(cl, [[14.6, 4.6], [11.2, 5.0]], 2.2); cl.show(false); await wait(.9); turn(du, 'down'); await dS('…………', 'calm'); await dS('老實說……\n我想\n痛痛快快\n跟他\n打一場。', 'calm', { mode: 'think' }); await dS('不是上次\n那種\n開玩笑的。', 'calm', { mode: 'think' }); await wait(1.2); await g.exp(3000); await fade(1, 1.3);
}

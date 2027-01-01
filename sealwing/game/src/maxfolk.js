// 馬克斯、愛密莉亞、賢人哈利卡思，雷物克樹林的幻蟲和木之柱。照原作影片 12 的內容重寫
// g.done：maxdoor 門破了、coco 除掉幻蟲了、bambi 答應幫比利找小鹿、petal 聽過三個妖精的花
import { say, toast, wait, fade, turn, look, walk, shake } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { COCO } from './max.js';
import { N_ } from './scene28.js';
const D = '多倫', P = '派蒂亞', A = '阿路思', C = '克蕾亞', B = '貝加路思';
const once = (g, k) => !g.done[k] && (g.done[k] = 1);
export const voices = g => { const T = (a, n) => (t, face = 'calm', o) => say(a, n, t, { face, ...o }); return { dS: T(g.du, D), pS: T(g.pa, P), lS: T(g.al, A), cS: T(g.cl, C), bS: T(g.be, B), all: () => [g.du, g.pa, g.cl, g.al].every(a => a.mesh.visible) }; };

// 馬克斯回答問題。第四十段裡面問、之後隨時回來也可以問
export const TOPICS = ['關於你自己', '那隻食人菇', '愛利歐思', '愛利思娜', '耶林', '阿思達羅德', '封印術'];
export async function answer(g, a, n) {
  const s = t => say(a, '馬克斯', t), { dS, pS, cS, lS, all } = voices(g), five = all();
  if (n === 0) { if (five) await cS('聽說王宮的文件，\n都要經過你\n才能發布。\n為什麼辭掉了？', 'calm'); await s('宮裡\n人太多了。'); await s('跟人來往，\n對我來說\n是一輩子的難事。'); await s('心裡不自在，\n房子再漂亮，\n也比不上\n自己的家。'); }
  if (n === 1) { if (five) { await dS('那是什麼？\n為什麼巴宜\n在你家裡\n走來走去？', 'stern'); } await s('啊，\n那是我的寵物。'); if (five) { g.emote(g.pa, '?'); await pS('寵物……？', 'shock'); } await s('不用擔心。\n牠一生下來\n就離開父母，\n一直跟著我。\n很溫馴的。'); if (five) await pS('……嗯……\n好像……\n有點可愛？', 'worry'); }
  if (n === 2) { await s('人類\n真正害怕的，\n不是巴宜，\n也不是法莉亞。'); await s('是愛利歐思\n這個存在。'); await s('看得見的東西，\n再可怕\n也有辦法對付。'); await s('可是，\n有一個沒有形體的\n巨大的東西，\n一直在高處\n看著我們……'); await s('比起被巴宜咬死，\n人說不定\n更怕被祂討厭。'); }
  if (n === 3) { await s('聖麗慈的歷史上，\n沒有一個魔法師\n比她更偉大。\n以後\n也不會有。'); await s('我們用的\n元素魔法，\n大部分\n都是從她開始的。'); await s('只有召喚、\n保護和治療，\n是後來的人\n自己發展出來的。'); }
  if (n === 4) { await s('耶林\n是守護人類的人。'); await s('……抱歉，\n我知道的\n就這麼多。\n跟他有關的紀錄，\n少得奇怪。'); }
  if (n === 5) { await s('在幕後操縱\n整個法莉亞教團，\n自己卻\n一次也沒有\n露過面。'); await s('連身邊的人，\n都不知道\n他長什麼樣子。'); await s('有人說\n他不是人。\n……他的魔法\n到底有多厲害，\n我也想像不出來。'); }
  if (n === 6) { await s('愛利思娜\n封印卡莉蓮恩的時候，\n才十歲。'); if (five) await lS('十歲……！', 'shock'); await s('以前\n沒有人做過\n那樣的封印。\n是她自己\n領悟出來的。'); await s('要是那個魔法\n還留在這世上，\n大概……\n就在她親自挑選的人\n身上吧。'); }
}
// 香菇怪寵物：在房間裡慢慢走來走去
function pet(g, m, x, z) { const b = g.beast(m, 'cap', x, z); Object.assign(b, { npc: 'petcap', wander: 0, home: [x, z], dir: 'down', x0: x, t0: 0, idle() { }, moving: false }); let goal = null, c = 1; const go = () => { if (b.dead) return; const dt = .05; if (!goal) { b.pose(0); if ((c -= dt) < 0) { const a = Math.random() * 6.28; goal = [x + Math.cos(a) * 1.3, z + Math.sin(a) * .7]; } } else { const dx = goal[0] - b.x, dz = goal[1] - b.z, d = Math.hypot(dx, dz); if (d < .06) { goal = null; c = 1 + Math.random() * 3; } else { b.pose(3); b.flip = dx < 0; b.x += dx / d * .7 * dt; b.z += dz / d * .7 * dt; } } b.sync(); setTimeout(go, 50); }; go(); return b; }
export function maxfolk(g, k) {
  const { dS, pS, lS, cS, all } = voices(g), N = (w, x, z, d, t, o) => g.npc(k, w, x, z, d, t, o), m = g[k];
  if (k === 'maxh') { m.more.door(g.done.maxdoor || g.era !== 40 ? 1 : 0); N('emil', 3.3, -2.35, 'down', async a => { const s = t => say(a, '愛密莉亞', t); if (g.era < 41) { await s('馬克斯\n不見客人。'); return; } if (g.done.coco && all() && once(g, 'emilcoco')) { await s('樹林裡的幻蟲，\n是你們除掉的吧？'); await cS('妳怎麼知道？', 'calm'); await s('回來的時候，\n鞋子上\n都是樹林的泥巴啊。'); await s('……謝謝你們。\n西娜\n終於可以\n安心睡覺了。'); return; } await s('不要只走\n眼前的那條路。'); await s('用你們的力量\n去幫助別人。\n總有一天，\n別人\n也會幫助你們的。'); if (!g.done.emildoor && all()) { g.done.emildoor = 1; turn(a, 'left'); await s('……還有，\n門錢\n要記得付。'); await dS('…………', 'annoyed'); } }, { fixed: true }); return; }
  if (k === 'maxr') { m.pet && (m.pet.dead = 1, m.pet.dispose()); m.pet = pet(g, m, -3.6, 1.2); N('max', 1.6, -2.0, 'down', async a => { const s = t => say(a, '馬克斯', t); if (g.era === 40 && !g.done.maxbook) return; if (g.era < 42) await s('哈利卡思\n就住在\n西北邊的森林裡。\n脾氣很怪，\n你們\n要有心理準備。'); else await s('又是你們啊。\n這次……\n麻煩用走的\n進來。'); for (; ;) { const n = await g.ask([...TOPICS, '不問了'], { title: '要問馬克斯什麼？' }); if (n < 0 || n >= TOPICS.length) return s('路上小心。\n……還有，\n請把門\n帶上。\n啊，門已經\n沒有了。'); await answer(g, a, n); } }, { fixed: true, far: .9 }); return; }
  if (k === 'raymok') { if (!g.done.coco) { const b = m.coco = g.beast(m, 'coco', ...COCO); b.sync(); } }
}
maxfolk.pillar = async g => { const { dS, pS, cS, bS, all } = voices(g); if (!all()) { await wait(.2); toast('用粗木頭架起來的柱子，外面圍了一圈石頭。摸起來是溫的。', 3.6); return; }
  if (!once(g, 'pillar')) { toast('木之柱。風停了，它也還在輕輕地響。', 3); await wait(.3); return; } await pS('這個是什麼？\n好大喔。', 'calm'); await cS('木之柱。\n我在書上\n看過。', 'calm'); await cS('愛利歐思\n用四根柱子\n撐住這塊大地。\n這是西邊的那一根。', 'calm'); await dS('……就這樣\n擺在樹林裡？\n沒人看著？', 'annoyed'); if (g.be.mesh.visible) { g.emote(g.be, '…'); await wait(.8); await bS('不用人看啊。\n樹\n會看著。', 'smile'); } await wait(.2); };
maxfolk.hut = async g => { toast(g.era < 41 ? '門關著，裡面沒有人。煙囪卻還在冒煙。' : '門從裡面閂著。屋頂上傳來打呼的聲音。', 3); };

// ── 阿米馬伊特的幻蟲
export async function cocoon(g) {
  const { dS, pS, lS, cS, all } = voices(g), m = g.raymok, [x, z] = COCO, [du, pa, al, cl, be] = [g.du, g.pa, g.al, g.cl, g.be]; g.mode = 'cut'; g.halt(); const crew = [al, cl, du, pa, be].filter(a => a.mesh.visible), at = [[2.6, 1.6], [3.5, .8], [2.7, .1], [4.2, 1.9], [4.9, .9]];
  look(x + 1.6, z + .4); await Promise.all(crew.map((a, i) => walk(a, [x + at[i][0], z + at[i][1]], 3))); for (const a of crew) turn(a, 'left'); hush(true, .4); sfx('throb'); shake(.25); await wait(.8);
  if (all()) { g.emote(pa, '!'); await pS('哇……\n好大……！\n它在動耶！', 'shock'); await cS('還沒孵出來。\n要動手，\n只有現在。', 'stern'); } else { await dS('這就是\n那隻幻蟲……', 'stern'); }
  if (await g.ask(['趁牠還沒醒，動手', '先離開'], { title: '阿米馬伊特的幻蟲　　很強，先存好檔' })) { hush(false); await Promise.all(crew.map((a, i) => walk(a, [x + at[i][0] + 2.4, z + at[i][1]], 3))); return g.resume(); }
  hush(false); const r = await g.fight({ foes: ['coco', 'worm40', 'worm40'], music: 'trial', place: 'grove', canFlee: true, tip: '幻蟲不會動，可是牠的絲會打到所有人。先清掉旁邊的毛蟲', intro: async a => { await wait(.5); await N_(a, 'doulun', D, '睡著的時候\n最好對付！', 'stern', 1.3); } });
  if (r !== 'win') { g.calm = 3; await fade(0, .5); return g.resume(); }
  g.done.coco = 1; m.coco?.dispose(); m.coco = null; playMusic('forest', 1); crew.forEach((a, i) => { a.x = x + at[i][0]; a.z = z + at[i][1]; turn(a, 'left'); a.sync(0); }); look(x + 1.8, z + .4); g.snap(); await fade(0, .8); await wait(.5);
  if (all()) { await cS('……這到底\n是什麼啊？', 'calm'); await dS('阿米馬伊特的\n幻蟲。\n很會吃的傢伙。', 'calm'); await dS('幸好\n在牠醒來以前\n除掉了。', 'calm'); await cS('……嗯。', 'calm'); await wait(.3); turn(du, 'right'); await dS('打得很好嘛。\n別發抖了。', 'smile'); g.emote(cl, '!'); await cS('你、\n你在說什麼？\n我哪有發抖！', 'shout'); await pS('嘻嘻，\n公主的臉\n好紅喔！', 'grin'); await cS('才沒有！', 'shout'); }
  await g.exp(26000); g.gift({ heal3: 2, money: 1500 }); await wait(.8); g.resume();
}

// ── 賢人
export function sagefolk(g) {
  if (g.era < 42) return; const { dS, pS, cS, all } = voices(g); g.npc('sage', 'hali', 1.2, -4.2, 'down', async a => { const s = t => say(a, '哈利卡思', t); if (g.done.serin59) { await s('人死了，\n約定還在。\n……你們\n也有要守的\n約定吧。\n快去。'); return; } if (g.done.scroll) { await s('卷軸\n不是給你了嗎？'); await s('藍眼要塞\n在瓦爾傑特\n過去的地方。\n路很遠，\n自己小心。'); return; } if (g.done.stone1) { await s('又是你們。\n……哼。\n這次的眼神\n倒是不一樣了。'); await s('法莉亞教徒\n趕走了沒有？\n還沒有？\n那就快去！'); return; } await s('我沒有東西\n可以跟你們說。'); await s('先把\n法莉亞教徒\n趕出這個國家，\n再來找我！'); if (all() && once(g, 'halibye')) { await pS('老爺爺，\n那屋頂上\n不冷嗎？', 'calm'); await s('…………\n冷。'); } }, { fixed: true });
}

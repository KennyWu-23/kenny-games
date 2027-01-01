// 四根柱子的旅行：十字湖和小山坡的十字、加里德的人、公墓的宜蕾恩、克萊曼礦山。台詞照原作影片 25～27 的內容重寫
// g.done：lake81 十字湖封印了、earth83 土之柱、wood84 木之柱、iren 跟宜蕾恩說過話、light87 光的十字
import { say, toast, wait, turn } from './director.js';
import { sfx } from './audio.js';
import { lodge } from './sebfolk.js';
import { driver } from './moorfolk.js';
const once = (g, k) => !g.done[k] && (g.done[k] = 1), L = (n, ...t) => async a => { for (const s of t) await say(a, n, s); }, all = g => [g.du, g.pa, g.cl, g.al].every(a => a.mesh.visible) && g.era > 80;
const kit = g => { const T = (a, n) => (t, f = 'calm') => say(a, n, t, { face: f }); return { dS: T(g.du, '多倫'), pS: T(g.pa, '派蒂亞'), lS: T(g.al, '阿路思'), cS: T(g.cl, '克蕾亞'), fS: T(g.be, '菲奧林') }; };
export const mines = (g, k) => {
  const { dS, pS, lS, cS, fS } = kit(g), N = (w, x, z, d, n, t, o) => g.npc(k, w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), late = g.era > 64;
  if (k === 'carrid') {
    driver(g, 'carrid');
    N('digg', 7.4, -5.4, 'down', '老礦工', late ? ['這陣子\n一直在晃。\n礦坑裡面\n到處都是\n裂縫。', '你們要進去？\n……聽到\n木頭在叫，\n就馬上跑。'] : ['以前啊，\n整個聖麗慈的鐵，\n都是從這條鐵軌\n運出去的。', '後來\n挖得太深了。\n……太深了。'], { fixed: true });
    N('wido', -11.8, 1.8, 'down', '寡婦', late ? ['我先生\n進了礦坑，\n就沒有\n出來。', '大地震的那天，\n我居然在想……\n這樣\n就可以\n去陪他了。'] : ['從這裡\n往東走，\n就是公墓。', '我每天都去。\n反正\n家裡\n也沒有人等我。'], { wander: .8 });
    N('elder', 3.0, 3.6, 'left', '老人', late ? ['年輕的\n都走光了。\n說是要逃。', '逃去哪裡？\n整塊地\n都在\n往下掉啊。'] : ['這個村子\n以前\n有三百戶人家。', '現在\n你用手指頭\n就數得完。'], { wander: .7 });
    N('kid', 13.6, 2.6, 'down', '小女孩', late ? ['媽媽說，\n地底下\n有人在搖床，\n要哄\n卡莉蓮恩\n睡覺。', '……可是\n她好像\n睡不著。'] : ['那個車子\n是我的城堡。\n不可以\n上來喔。'], { wander: .9 });
  }
  if (k === 'carinn') {
    N('jeik', -4.8, -2.9, 'down', '捷宜克', async a => { const s = t => say(a, '捷宜克', t); if (once(g, 'jeik')) { await s('……客人？\n真的是\n客人？'); await s('抱歉，\n我太久\n沒說\n「歡迎光臨」了。'); if (all(g)) { await pS('一個客人\n都沒有嗎？', 'worry'); await s('最後一個，\n是兩年前\n來找\n失蹤哥哥的人。\n他也進了\n礦坑。'); await dS('……\n結果呢？', 'calm'); await s('房間\n還幫他\n留著。'); } } await lodge(g, a, '捷宜克', 60, '要住一晚嗎？\n床單\n是乾淨的。\n我每天\n都有換。'); }, { fixed: true });
    N('man', -6.0, 2.5, 'up', '喝酒的礦工', late ? ['時間\n停住的那一天，\n我正好\n在喝酒。', '等我發現的時候，\n杯子裡的酒\n已經\n停在半空中了。\n……大家\n都說我醉了。'] : ['鐵挖完了，\n就挖銀。\n銀挖完了，\n就挖命。'], { fixed: true });
  }
  if (k === 'grave') {
    N('iren', 3.0, -.5, 'up', '宜蕾恩', async a => { const s = t => say(a, '宜蕾恩', t); if (once(g, 'iren')) { if (all(g)) await dS('妳在這裡\n做什麼？', 'calm'); await s('……替死去的人\n禱告。'); await s('這幾十年，\n死在這座村子的人，\n比整個聖麗慈\n加起來\n還要多。'); if (all(g)) { await cS('這麼多……\n王宮的紀錄裡，\n從來\n沒有寫過。', 'worry'); await s('是啊。\n所以\n總要有一個人\n記得。'); await lS('…………', 'worry'); await cS('……等一切結束，\n我會再來的。\n到時候，\n請妳把名字\n一個一個\n告訴我。', 'stern'); g.emote(a, '…'); await wait(.9); await s('……好。\n我會\n慢慢唸給您聽。'); } return; } await s('這一排，\n都是\n同一天\n走的。'); await s('願他們\n睡得\n比活著的時候\n安穩。'); }, { fixed: true });
  }
  if (k === 'mineway' && g.era < 88) N('guard', -3.6, -1.6, 'down', '守坑口的人', late ? ['不要進去。\n上個月\n崩了兩次。', '……算了。\n會到這裡來的，\n都是\n勸不動的人。'] : ['裡面\n已經\n沒有在挖了。', '想進去的話，\n我不攔你。\n只是\n也不會\n去救你。'], { fixed: true });
};
// ── 湖和小山坡的十字
mines.pillar = async (g, k) => { const { pS, cS } = kit(g), lake = k === 'lake', on = g.done[lake ? 'lake81' : 'earth83']; if (on) { toast(lake ? '水之柱。石頭上的文字還亮著一點點光。' : '土之柱。把手放上去，感覺得到很深的地方有東西撐著。', 3.2); await wait(.3); return; } toast(lake ? '草地上嵌著一個木頭拼的十字，外面圍了一圈石塊。摸起來是溫的。' : '石頭排成的十字。大概是很久以前的人留下來的，上面卻一點青苔都沒有。', 3.6); await wait(.3); };
// ── 加里德釘死的門、旅館的床、墓碑
const SHUT = [[-15.4, -3.2, '門被木板釘死了。從縫裡看進去，桌上還擺著三個盤子。'], [16.4, -4.6, '門推不開。門框上刻著一排小孩的身高，最上面那條線旁邊沒有寫年紀。'], [-15.4, 9.2, '屋頂塌了一半。門上釘著一張紙，字已經看不清楚了。']];
mines.doors = () => SHUT.map(([x, z, t]) => ({ x, z: z + .5, r: 1.2, use() { toast(t, 3.4); } }));
mines.bed = () => [{ x: 4.5, z: -1.5, r: 1.3, use() { toast('床單又白又平，一點皺摺都沒有。', 2.6); } }];
mines.tombs = () => [[-9.6, -1.2, '上面刻著：「比爾、羅恩、小羅恩」。三個名字，同一個日子。'], [9.8, 1.6 + .6, '沒有名字。只刻了一把十字鎬。'], [-3.4, 5.4, '「你說天黑以前會回來。」']].map(([x, z, t]) => ({ x, z, r: 1.5, use() { toast(t, 3.2); } }));
// ── 礦坑的洞口、大廳後面的路
mines.mouth = async g => { if (g.era > 91) { toast('洞口被石頭整個埋住了。', 2.6); await wait(.2); return false; } return true; };
mines.deep = async g => { if (g.era === 88) return true; toast('後面的路被落石堵住了，只聽得到風從縫裡吹過來的聲音。', 3); await wait(.2); return false; };

// 吉普賽人的營地和山路上的人。照原作影片 9 的內容重寫。g.done：witch 阿路思把白髮女子帶走了、moved 整個營地連夜搬走了、pelia 打過佩莉亞
import { say, toast, wait, fade, turn } from './director.js';
import { sfx } from './audio.js';
import { kit, once, school, lodge } from './sebfolk.js';
const L = (n, ...t) => async a => { for (const s of t) await say(a, n, s); };
export function camp9(g) {
  const { D_, P_, A_, C_, B_ } = kit(g), N = (w, x, z, d, n, t, o) => g.npc('gypsy', w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), five = () => g.be.mesh.visible, gone = !!g.done.moved; g.gypsy.more.camp(!gone); if (gone) return;
  N('gyp', -12.6, -1.6, 'down', '流浪的商人', async a => { await say(a, '流浪的商人', '需要的東西\n大家換一換。\n價錢很公道的。'); const n = await g.ask(['看看武器', '看看道具', '走了'], { title: `身上有 ${g.party.money} 賽格` }); if (n === 0) await g.shop(['long', 'scimitar', 'hammer', 'whammer', 'broad', 'axe'], '武器車'); else if (n === 1) await g.shop(['heal', 'heal2', 'magic', 'magic2', 'revive'], '雜貨車'); });
  N('shaman', 12.6, -1.8, 'down', '夏曼', a => school(g, a, '夏曼', '對魔法\n有興趣嗎？\n姊姊教你一招。', [['isle', 'claire', '火焰島', 3000, 15], ['raise', 'patia', '回生術', 4000, 25], ['slide', 'begg', '山崩', 2000, 15]], async s => { await s('跑江湖的人啊，\n什麼都要會一點。'); await s('不過說到魔法，\n那個胖胖的傢伙\n才真的厲害。\n他住在首都。'); }));
  N('gyp', .4, -1.2, 'down', '流浪的人', ['歡迎歡迎，\n旅行的朋友！', '今天晚上\n沒有地方睡的人，\n都是我的朋友。', '過來跟我們\n一起玩一玩\n再走吧。'], { fixed: true });
  N('und2', 2.6, 1.8, 'left', '流浪的少年', ['我們是賣藝的。\n走到哪裡，\n哪裡就是家。', '……有時候也想\n在同一個地方\n住久一點啦。'], { fixed: true });
  N('gypw', -1.4, 1.6, 'right', '流浪的婦人', async a => { const s = '要不要住一晚？\n給我一點點錢，\n我就借你們棉被。'; await lodge(g, a, '流浪的婦人', 20, s); }, { fixed: true });
  // 南邊的小營火：說魔女害了他們的人
  N('gypw', 16.0, 9.0, 'right', '流浪的婦人', ['都是那個魔女……\n我的家人\n全都死了。', '這個仇，\n我一定要報！'], { fixed: true });
  N('old', 17.6, 8.0, 'down', '老人', g.done.witch ? ['……魔女……', '那個年輕的騎士，\n也被魔女\n迷住了啊……\n可憐哪……'] : ['……魔女……\n魔女又出現了……', '一定要把她\n除掉才行……'], { fixed: true });
  N('girl', 5.0, 5.8, 'right', '流浪的小女孩', ['是魔女！\n魔女出現了！'], { wander: 1.0 }); N('kid', 6.6, 6.4, 'left', '流浪的小男孩', ['最近這附近\n常常看到魔女……\n我好怕喔……'], { wander: .8 });
}
export function glen9() { }

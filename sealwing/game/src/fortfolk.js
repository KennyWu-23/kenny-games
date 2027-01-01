// 藍眼要塞裡面的事件：斷橋、長苔的大石頭、刻字的石壁、往外面的樓梯。劇情在 scene55～59
// g.done：fort 封印解開了、bridge 看過斷橋、moss 石頭炸開了、verse57 讀過石壁、out59 可以從營地出去了
import { say, toast, wait } from './director.js';
import { sfx } from './audio.js';
import { kit, once } from './sebfolk.js';
// 石壁上的預言（劇情裡克蕾亞念的，之後回來也讀得到）
export const VERSE = ['「有黑暗本質的人，\n其中一個\n不會是\n他們的同伴。」', '「兩把劍\n會互相碰撞。\n第十個王，\n不會從他們的種族\n出來。」'];
export function fort(g, k) { const m = g[k]; if (k === 'fb' && g.done.moss) m.more.clear(); }
const cut = f => async g => { if (g.mode !== 'play') return; g.mode = 'cut'; g.halt(); await f(g); if (g.mode === 'cut') g.resume(); };
fort.bridge = cut(async g => { const { D_, C_, P_, all } = kit(g); if (g.era > 54 && all() && once(g, 'bridge2') && g.done.bridge) { await P_('還是斷的。', 'worry'); await D_('當然是斷的。\n妳以為它會\n自己長回去嗎？', 'annoyed'); return; } toast('木橋斷了。繩子的切口很整齊，不是野獸咬的。', 3.2); await wait(.3); });
fort.rock = cut(async g => { if (g.era === 56 && !g.done.moss) { g.mode = 'play'; g.sig = 'rock'; return; } toast('長滿青苔的大石頭，把路整個堵住了。推不動。', 3); await wait(.3); });
fort.wall = cut(async g => { if (!g.done.verse57) return; const { C_, all } = kit(g); sfx('wisp'); for (const t of VERSE) await say(g.hero || g.du, '石壁', t); if (all() && once(g, 'wall2')) await C_('……走吧。\n不要再看了。', 'worry'); });
fort.out = async g => { if (g.done.out59) return true; toast('樓梯上面吹下來一陣風，聞得到草的味道。', 3); await wait(.2); };

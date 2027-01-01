// 羅德索移和埃思德倫神殿的事件：插在地上的劍、石座、踏板、拉桿、鐵柵。劇情在 scene60～63
// g.done：kirai 拿到奇萊之劍、seal60 石座打開了、lever61 拉桿拉下了（石門全開）、isol61 打過移索德了、cage 鐵柵打開了、teri63 見過堤利安了
import { say, toast, wait, tween, shake, walk, turn } from './director.js';
import { sfx } from './audio.js';
import { kit, once } from './sebfolk.js';
const cut = f => async (g, ...a) => { if (g.mode !== 'play') return; g.mode = 'cut'; g.halt(); await f(g, ...a); if (g.mode === 'cut') g.resume(); }, sig = (g, v) => { g.mode = 'play'; g.sig = v; };
export function esder(g, k) {
  const m = g[k]; if (k === 'rode' && g.done.kirai) m.more.take();
  if (k === 'ea') { m.more.gate.set(g.done.seal60 ? 1 : 0); m.more.shrine.glow(g.done.seal60 ? 1 : 0); if (g.done.seal60) m.more.pads.forEach(p => p.press(true)); }
  if (k === 'eb') { const all = !!g.done.lever61; m.more.gates.forEach((q, i) => q.set(all || i < 4 && m.more.pads[i].who || i === 4 && m.more.pads[4].who ? 1 : 0)); if (all) { m.more.pull(); m.more.pads.forEach(p => { p.who = null; p.press(true); }); } }
  if (k === 'ee' && g.done.cage) m.more.open(1);
}
esder.sword = cut(async g => { if (g.era === 60 && !g.done.kirai) return sig(g, 'sword'); toast('一把舊的大劍，插在石頭中間。不知道為什麼，不敢伸手去碰。', 3.2); await wait(.3); });
esder.door = async g => { if (g.done.seal60) return true; toast('石門關得緊緊的。', 2.4); await wait(.2); };
esder.altar = cut(async g => { if (g.done.seal60) { toast('八個花紋都亮著，發出一點溫溫的光。', 2.6); return wait(.2); } if (g.era === 61 && g.done.kirai) return sig(g, 'altar'); toast('黑色的石座，前面刻著八個圓形的花紋。上面的細縫，好像可以插進什麼東西。', 3.4); await wait(.3); });
esder.back = cut(async (g, i) => { sig(g, 'back' + i); });
esder.lever = cut(async g => sig(g, 'lever'));
esder.angel = async g => { if (g.done.isol61) return true; toast('門前面站著一個人影。', 2.4); await wait(.2); };
esder.cage = cut(async g => { if (!(g.party.bag.tkey > 0)) { toast('通往下面的石階，用鐵柵鎖住了。鎖孔很大，鑰匙應該還在這座神殿裡。', 3.4); return wait(.3); } g.party.bag.tkey--; g.done.cage = 1; sfx('lid'); toast('用鑰匙打開了鎖'); await wait(.5); sfx('grind'); await tween(1.0, k => g.ee.more.open(k)); g.ee.more.open(1); });
esder.wall = cut(async g => { const { C_, D_, all } = kit(g); toast('刻著預言的石壁，中間被打碎了。只剩下兩邊的幾個字。', 3.2); await wait(.4); if (all() && once(g, 'wall63')) { await D_('碎成這樣，\n拼不回來了。', 'annoyed'); await C_('……沒關係。\n走吧。', 'calm'); } });

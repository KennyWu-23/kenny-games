// 錄動圖：用真的 Chrome 開遊戲、真的按鍵走，一格一格錄下來（時間由這支程式推進，不會掉格），只錄畫面中間一塊，存成 JPG；再用 tools/clip.py 合成動圖。
// 用法：bash tools/clip.sh '<片段 JSON>'。片段：{name, map, x, z, who:[0 多倫 1 派蒂亞 2 阿路思 3 克蕾亞，第一個是主角], box:[寬,高,往下移], keys:[["r",秒],["",秒],["slow r",秒]…]}；battle:戰場名, foes:[…]＝戰鬥（要單獨錄）；party:[名字…]＝只有這幾個人上場；out:.6＝縮小
import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), [prof, chrome, json] = process.argv.slice(2), FPS = 30, CODE = { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', slow: 'ShiftLeft', z: 'KeyZ' }, nap = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: chrome, userDataDir: prof, headless: true, defaultViewport: { width: 2560, height: 1440 }, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files', '--mute-audio'] });
setTimeout(async () => { console.log('超時，先停'); await b.close().catch(() => { }); process.exit(2); }, (+process.env.SHOT_MAX || 100) * 1000);
let bad = 0;
try {
  const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('ERR', e.message); });
  await p.evaluateOnNewDocument(() => { const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let vt = null, q = []; performance.now = () => vt ?? now(); window.requestAnimationFrame = f => vt === null ? raf(f) : (q.push(f), 1);
    window.__rec = { on() { vt = now(); }, off() { vt = null; const s = q; q = []; s.forEach(f => raf(f)); }, step(ms) { vt += ms; const s = q; q = []; s.forEach(f => f(vt)); } }; });
  await p.goto(pathToFileURL(path.join(dir, '../game/index.html')).href); await p.waitForFunction('window.__sw && window.__sw.ready', { timeout: 40000 });
  await p.evaluate(`void (location.hash='#85.2')`); await p.keyboard.press('KeyZ'); await p.keyboard.press('KeyH'); for (let i = 0; i < 300 && !await p.evaluate(`__sw.g.mode==='play'`); i++) { await p.keyboard.press('KeyZ'); await nap(90); }
  for (const c of JSON.parse(json)) {
    const out = path.join(dir, 'shots/clip', c.name); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
    await p.evaluate(async c => { const g = __sw.g; if (c.battle) { const T = c.party || ['doulun', 'patia', 'alus', 'claire']; g.team(...T); g.level(40, ...T); g.rest_(); await g.need(c.battle); g.fight({ foes: c.foes, canFlee: false, place: c.battle }); return; }
      await g.need(c.map); g.fill(c.map); if (__sw.map !== g[c.map]) g.enter(g[c.map]); const A = window.P ||= [...new Set(Object.values(g).filter(a => a && a.mesh && a.gait && a.mesh.parent === __sw.hero.mesh.parent && a.tex.image.width > 9000))].slice(0, 4), W = c.who.map(i => A[i]);
      for (const o of [...Object.values(g), ...(g.crew?.() || [])]) if (o && o.mesh && o.gait && !W.includes(o) && o.show && (A.includes(o) || o.x !== undefined && Math.hypot(o.x - c.x, o.z - c.z) < 3)) o.show(false);
      W.forEach((a, i) => { a.enter(__sw.map); a.frozen = a.moving = false; a.show(true); a.x = c.x - i * (c.side || .95); a.z = c.z; a.dir = 'down'; a.sync(0); }); g.play(W[0], W.slice(1), ''); W.slice(1).forEach((a, i) => { a.x = c.x - (i + 1) * (c.side || .95); a.sync(0); }); g.rest = 999; __sw.view.tx = c.x; __sw.view.tz = c.z; g.snap(); }, c);
    if (c.battle) await nap(c.lead || 3500); else await nap(900);
    const [bw, bh, dy = 0, dx = 0] = c.box; await p.evaluate(() => { __rec.on(); }); await nap(60); let n = 0, held = []; await p.evaluate(() => { __rec.step(16); });
    for (const [k, sec] of c.keys) {
      const want = k.split(' ').filter(Boolean); for (const h of held) if (!want.includes(h)) await p.keyboard.up(CODE[h]); for (const h of want) if (!held.includes(h)) await p.keyboard.down(CODE[h]); held = want;
      for (let left = Math.round(sec * FPS); left > 0;) { const m = Math.min(left, 15); left -= m;
        const F = await p.evaluate(async (m, bw, bh, dx, dy, FPS, real, out) => { const cv = document.querySelector('#c'), k = window.__cv ||= document.createElement('canvas'); k.width = bw * out; k.height = bh * out; const q = k.getContext('2d'), R = [], s = cv.width / innerWidth; for (let i = 0; i < m; i++) { const t = Date.now(); __rec.step(500 / FPS); __rec.step(500 / FPS); q.drawImage(cv, Math.round((cv.width - bw * s) / 2 + dx), Math.round((cv.height - bh * s) / 2 + dy), bw * s, bh * s, 0, 0, k.width, k.height); R.push(k.toDataURL('image/jpeg', .94).slice(23)); const w = real ? 1000 / FPS - (Date.now() - t) : 0; await new Promise(r => setTimeout(r, Math.max(0, w))); } return R; }, m, bw, bh, dx, dy, FPS, !!c.battle, c.out || 1);
        for (const f of F) fs.writeFileSync(path.join(out, String(n++).padStart(4, '0') + '.jpg'), Buffer.from(f, 'base64')); } }
    for (const h of held) await p.keyboard.up(CODE[h]); const at = await p.evaluate(() => { __rec.off(); return [__sw.g.mode, __sw.hero.x.toFixed(1), __sw.hero.z.toFixed(1)].join(' '); }); console.log(c.name, n, '格', at); await nap(100);
  }
} finally { await b.close(); }
process.exit(bad ? 1 : 0);

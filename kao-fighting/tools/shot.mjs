// 用真的 Chrome 開遊戲、按鍵、截圖。步驟（依序做）：
// {"poses":["idle1",…],"shot":"名稱"} 姿勢一覽、
// {"query":"?p1=…"} 重新載入、{"press":"KeyF"}、{"hold":["KeyD"],"ms":500}、{"wait":毫秒}、{"until":"條件"}、{"eval":"程式"}、{"shot":"名稱"}
import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), [prof, chrome, steps, query = ''] = process.argv.slice(2), nap = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: chrome, userDataDir: prof, headless: true, defaultViewport: { width: 1280, height: 720 }, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
try {
  const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('ERR', e.message); }); p.on('console', m => ['error', 'warn'].includes(m.type()) && (bad++, console.log(m.type(), m.text().slice(0, 400))));
  const open = async q => { await p.goto(pathToFileURL(path.join(dir, '../game/index.html')).href + q); await p.waitForFunction('window.__kao && window.__kao.ready', { timeout: 15000 }); };
  await open(query);
  for (const s of JSON.parse(steps)) {
    if (s.poses) { await p.addScriptTag({ path: path.join(dir, 'poses.js') }); await p.evaluate(n => showPoses(n), s.poses); }
    if (s.query != null) await open(s.query);
    if (s.press) { await p.keyboard.down(s.press); await nap(s.ms || 50); await p.keyboard.up(s.press); await nap(50); }
    if (s.hold) { for (const k of s.hold) await p.keyboard.down(k); await nap(s.ms || 400); if (s.shot) await p.screenshot({ path: path.join(dir, 'shots', s.shot + '.png') }); for (const k of s.hold) await p.keyboard.up(k); }
    if (s.wait) await nap(s.wait);
    if (s.until) await p.waitForFunction(s.until, { timeout: s.ms || 15000, polling: 'raf' }).catch(() => { bad++; console.log('等不到', s.until); });
    if (s.eval) console.log(JSON.stringify(await p.evaluate(s.eval)));
    if (s.shot && !s.hold) await p.screenshot({ path: path.join(dir, 'shots', s.shot + '.png') });
  }
  console.log('每秒', await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t < 1000 ? requestAnimationFrame(f) : r(n); }; requestAnimationFrame(f); })), '格');
} finally { await b.close(); }
process.exit(bad ? 1 : 0);

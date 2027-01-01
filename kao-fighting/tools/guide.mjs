import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), [prof, chrome, ...ids] = process.argv.slice(2), nap = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
const b = await puppeteer.launch({ executablePath: chrome, userDataDir: prof, headless: true, defaultViewport: { width: 1280, height: 1000 }, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
try {
  const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('ERR', e.message); }); p.on('console', m => ['error', 'warn'].includes(m.type()) && (bad++, console.log(m.type(), m.text().slice(0, 300))));
  await p.goto(pathToFileURL(path.join(dir, '../docs/game_guide.html')).href); await p.waitForFunction('window.KAO_GUIDE?.ready', { timeout: 15000 });
  const r = await p.evaluate(() => KAO_GUIDE.check()); console.log(`示範 ${r.n} 個`, r.bad.length ? r.bad : '都有打到', r.links.length ? '目錄連不到：' + r.links : '目錄都連得到'); bad += r.bad.length + r.links.length;
  await p.evaluate(() => { const a = document.querySelectorAll('.hero h4'); a[2].id = 'x-act'; a[3].id = 'x-own'; for (const e of a) e.style.scrollMarginTop = '78px'; });
  for (const id of ids.length ? ids : await p.evaluate(() => ['top', 'x-act', 'x-own', 'live', ...[...document.querySelectorAll('section')].map(s => s.id)])) {
    await p.evaluate(i => i === 'top' ? scrollTo(0, 0) : document.getElementById(i).scrollIntoView(), id); await nap(700); await p.screenshot({ path: path.join(dir, 'shots', `guide_${id}.png`) });
  }
  console.log('整頁高', await p.evaluate(() => document.documentElement.scrollHeight), '左右有沒有超出', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), '每秒', await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t < 1000 ? requestAnimationFrame(f) : r(n); }; requestAnimationFrame(f); })), '格');
} finally { await b.close(); }
process.exit(bad ? 1 : 0);

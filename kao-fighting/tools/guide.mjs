import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), [prof, chrome, ...ids] = process.argv.slice(2), nap = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
const b = await puppeteer.launch({ executablePath: chrome, userDataDir: prof, headless: true, defaultViewport: { width: 1280, height: 1000 }, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
try {
  const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('ERR', e.message); }); p.on('console', m => ['error', 'warn'].includes(m.type()) && (bad++, console.log(m.type(), m.text().slice(0, 300))));
  await p.goto(pathToFileURL(path.join(dir, '../docs/game_guide.html')).href); await p.waitForFunction('window.KAO_GUIDE?.ready', { timeout: 15000 });
  const r = await p.evaluate(() => KAO_GUIDE.check()); console.log(`示範 ${r.n} 個`, r.bad.length ? r.bad : '都有打到', r.links.length ? '目錄連不到：' + r.links : '目錄都連得到'); bad += r.bad.length + r.links.length;
  // 每一頁各拍一張，第一個人物多拍「動作」「表情」兩個分頁；檢查左右有沒有超出，印每頁多高
  const list = ids.length ? ids : await p.evaluate(() => [...KAO_GUIDE.pages.flatMap((id, i) => i === 1 ? [id, id + ':act', id + ':face'] : [id]), 'live']), high = [];
  for (const s of list) { const [id, tab = 'own'] = s.split(':'), r = await p.evaluate((id, tab) => { KAO_GUIDE.showTab(tab); KAO_GUIDE.open(id); return [document.documentElement.scrollHeight, document.documentElement.scrollWidth > innerWidth]; }, id, tab); if (r[1]) { bad++; console.log('左右超出', s); } high.push(s + ' ' + r[0]); await nap(450); await p.screenshot({ path: path.join(dir, 'shots', `guide_${s.replace(':', '_')}.png`) }); }
  console.log('每頁高', high.join('、'), '每秒', await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t < 1000 ? requestAnimationFrame(f) : r(n); }; requestAnimationFrame(f); })), '格');
} finally { await b.close(); }
process.exit(bad ? 1 : 0);

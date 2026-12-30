import puppeteer from 'puppeteer-core';
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), [prof, chrome] = process.argv.slice(2); let bad = 0; const fail = m => { bad++; console.log('✗', m); };
const b = await puppeteer.launch({ executablePath: chrome, userDataDir: prof, headless: true, args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
try {
  const p = await b.newPage(); p.on('pageerror', e => fail(e.message)); p.on('requestfailed', r => r.failure()?.errorText !== 'net::ERR_ABORTED' && fail('載入失敗 ' + r.url()));
  for (const [n, w, h] of [['pc', 1400, 900], ['phone', 390, 844]]) {
    await p.setViewport({ width: w, height: h, isMobile: w < 500, hasTouch: w < 500 }); await p.goto(pathToFileURL(path.join(dir, '../docs/game_guide.html')).href, { waitUntil: 'load' });
    const H = await p.evaluate(async () => { document.querySelectorAll('img[loading]').forEach(i => { i.loading = 'eager'; }); document.documentElement.style.scrollBehavior = 'auto'; for (let y = 0; y < document.body.scrollHeight; y += innerHeight * .8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } scrollTo(0, 0); return document.body.scrollHeight; });
    const r = await p.evaluate(() => { const blank = [...document.querySelectorAll('canvas')].filter(c => !c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v)).length; return { canvas: document.querySelectorAll('canvas').length, blank, broken: [...document.images].filter(i => !i.naturalWidth).map(i => i.src), wide: document.documentElement.scrollWidth - innerWidth, lines: document.querySelectorAll('.line').length, sounds: document.querySelectorAll('#sounds button').length }; });
    console.log(n, H, JSON.stringify(r)); if (r.blank || r.broken.length || r.wide > 0) fail(n + ' 有東西沒出來或太寬');
    await p.screenshot({ path: path.join(dir, `shots/guide_${n}.png`), fullPage: true });
  }
  for (const s of await p.$$('#sounds button')) await s.evaluate(e => e.click()); await new Promise(r => setTimeout(r, 900));
} finally { await b.close(); }
console.log(bad ? '有問題' : '設定集檢查通過'); process.exit(bad ? 1 : 0);

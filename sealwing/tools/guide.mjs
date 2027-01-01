import puppeteer from 'puppeteer-core';
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), [prof, chrome] = process.argv.slice(2); let bad = 0; const fail = m => { bad++; console.log('✗', m); };
const b = await puppeteer.launch({ executablePath: chrome, userDataDir: prof, headless: true, args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
try {
  const p = await b.newPage(); p.on('pageerror', e => fail(e.message)); p.on('requestfailed', r => r.failure()?.errorText !== 'net::ERR_ABORTED' && fail('載入失敗 ' + r.url()));
  for (const [n, w, h] of [['pc', 1400, 900]]) {      // 只有電腦版，沒有手機版
    await p.setViewport({ width: w, height: h }); await p.goto(pathToFileURL(path.join(dir, '../docs/game_guide.html')).href, { waitUntil: 'load' });
    const H = await p.evaluate(async () => { document.querySelectorAll('img[loading]').forEach(i => { i.loading = 'eager'; }); document.documentElement.style.scrollBehavior = 'auto'; for (let y = 0; y < document.body.scrollHeight; y += innerHeight * .8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } scrollTo(0, 0); return document.body.scrollHeight; });
    const r = await p.evaluate(() => { const blank = [...document.querySelectorAll('canvas')].filter(c => !c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v)).length; return { canvas: document.querySelectorAll('canvas').length, blank, broken: [...document.images].filter(i => !i.naturalWidth).map(i => i.src), wide: Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('section, .man, .foe, .acts, .stage')].map(e => Math.round(e.getBoundingClientRect().right - innerWidth))), lines: document.querySelectorAll('.line').length, sounds: document.querySelectorAll('#sounds button').length }; });
    console.log(n, H, JSON.stringify(r)); if (r.blank || r.broken.length || r.wide > 0) fail(n + ' 有東西沒出來或太寬');
    for (const [i, id] of (process.argv[4] ? process.argv.slice(4) : ['atlas', 'people', 'alus', 'claire', 'begg', 'lady', 'town', 'enemy', 'battle', 'scene', 'sound', 'guard9', 'mil']).entries()) { await p.evaluate(q => { (/^[#.]/.test(q) ? document.querySelector(q) : document.getElementById(q) || document.querySelector(`[data-id=${q}]`)).scrollIntoView(); scrollBy(0, -60); }, id); await new Promise(r => setTimeout(r, 300)); await p.screenshot({ path: path.join(dir, `shots/guide_${n}_${i}.png`) }); }      // 整頁太長，一張截不完：一節一張
  }
  for (const s of await p.$$('#sounds button')) await s.evaluate(e => e.click()); await new Promise(r => setTimeout(r, 900));
} finally { await b.close(); }
console.log(bad ? '有問題' : '設定集檢查通過'); process.exit(bad ? 1 : 0);

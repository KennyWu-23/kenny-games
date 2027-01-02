// 檢查大地圖：每一段的路都走得通、名字和編號沒有互相蓋住；截圖放 tools/shots/atlas*.png
import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), [prof, chrome, ...want] = process.argv.slice(2); let bad = 0;
const b = await puppeteer.launch({ executablePath: chrome, userDataDir: prof, headless: true, args: ['--allow-file-access-from-files', '--mute-audio'] });
try {
  const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('✗', e.message); }); await p.setViewport({ width: 1920, height: 1400 });
  await p.goto(pathToFileURL(path.join(dir, '../docs/game_guide.html')).href + '#atlas', { waitUntil: 'load' }); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); });
  const hit = await p.evaluate(() => {
    const L = [...document.querySelectorAll('#map .place')].flatMap(g => [...g.children].map(c => ({ n: g.textContent + (c.tagName === 'text' ? '' : '（圖）'), g, r: c.getBoundingClientRect() }))).concat([...document.querySelectorAll('#map .num, #map .diff')].map(g => ({ n: '編號 ' + g.textContent, g, r: g.getBoundingClientRect() })));
    const out = [], box = document.querySelector('#map svg').getBoundingClientRect(); for (let i = 0; i < L.length; i++) { const a = L[i].r; if (a.left < box.left + 10 || a.right > box.right - 10 || a.top < box.top + 10 || a.bottom > box.bottom - 10) out.push(L[i].n + ' 出界'); for (let j = i + 1; j < L.length; j++) { const c = L[j].r, w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (L[i].g !== L[j].g && w > 2 && h > 3) out.push(`${L[i].n} × ${L[j].n} ${Math.round(w)}x${Math.round(h)}`); } } return out;
  }); for (const h of hit) { bad++; console.log('✗ 疊到', h); }
  for (let n = 1; n <= 96; n++) { const t = await p.evaluate(k => { const e = [...document.querySelectorAll('#map .num')].find(g => g.textContent === String(k)); e.dispatchEvent(new MouseEvent('click', { bubbles: true })); const no = document.querySelector('#card .no').textContent.split('　')[0], d = [...document.querySelectorAll('#card button')].some(x => x.textContent === '看這一段'); return `${d ? '' : '沒有按鈕！ '}${no} ${document.querySelector('#card h3').textContent}｜${document.querySelector('#card .way').textContent}｜路 ${document.querySelectorAll('#map .trail').length}`; }, n); console.log(t); if (t.includes('！')) bad++; if (want.includes(String(n))) await p.screenshot({ path: path.join(dir, `shots/atlas${n}.png`) }); }
  await p.evaluate(() => { [...document.querySelectorAll('#map .place')].find(g => g.textContent === '阿德修道院').dispatchEvent(new MouseEvent('click', { bubbles: true })); scrollTo(0, document.querySelector('#diffs').getBoundingClientRect().top + scrollY - 900); }); await p.screenshot({ path: path.join(dir, 'shots/atlas_diff.png') });
} finally { await b.close(); }
console.log(bad ? '有問題' : '大地圖檢查通過'); process.exit(bad ? 1 : 0);

// 檢查設定集：每一頁、每一段劇情、每個人、每種敵人都打開一次，看小圖有沒有畫出來、圖有沒有破、有沒有太寬；後面可以寫要截圖的頁，例如 heroes/patia story/22
import puppeteer from 'puppeteer-core';
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), [prof, chrome, ...want] = process.argv.slice(2); let bad = 0; const fail = m => { bad++; console.log('✗', m); };
const W = +process.env.W || 1400, b = await puppeteer.launch({ executablePath: chrome, userDataDir: prof, headless: true, args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const sum = { n: 0, all: 0, lines: 0, max: 0 };
// 開一個視窗，看完 tabs 這幾頁；劇情那組沒有動圖，可以放在後面同時跑
async function look3(tabs, last) {
  const cdp = await b.target().createCDPSession(), { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', newWindow: true }), p = await (await b.waitForTarget(x => x._targetId === targetId)).page(); let now = ''; const mine = Date.now(); p.on('pageerror', e => fail(now + ' ' + e.message)); p.on('requestfailed', r => r.failure()?.errorText !== 'net::ERR_ABORTED' && fail('載入失敗 ' + r.url()));
  await p.setViewport({ width: W, height: Math.round(W * .6) }); await p.goto(pathToFileURL(path.join(dir, '../docs/game_guide.html')).href, { waitUntil: 'load' });
  const open = h => { now = h; return p.evaluate(async h => { location.hash = h; await new Promise(r => setTimeout(r, 30)); document.querySelectorAll('main img[loading]').forEach(i => { i.loading = 'eager'; }); for (let i = 0; i < 60 && [...document.images].some(i => !i.complete); i++) await new Promise(r => setTimeout(r, 50)); }, '#' + h); };
  const look = async (h, list) => {      // 全部的小圖捲過一遍再看
    const r = await p.evaluate(async list => { const empty = () => [...document.querySelectorAll(list ? 'main canvas' : '.body canvas, .acts canvas, main > canvas')].filter(c => !c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v)); for (let y = 0; y < document.body.scrollHeight && empty().length; y += innerHeight) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } document.querySelectorAll('.list').forEach(l => { l.scrollTop = 0; }); for (const l of document.querySelectorAll('.list')) for (let y = 0; y < l.scrollHeight && empty().length; y += 700) { l.scrollTop = y; await new Promise(r => setTimeout(r, 60)); } for (let i = 0; i < 60 && empty().length; i++) { const c = empty()[0]; c.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 50)); } scrollTo(0, 0);
      const wide = [...document.querySelectorAll('main *')].filter(e => !e.closest('svg') && !e.closest('.tw') && e.getBoundingClientRect().right > innerWidth + 1).map(e => e.className || e.tagName); return { n: document.querySelectorAll('main canvas').length, blank: empty().length, broken: [...document.images].filter(i => !i.naturalWidth).map(i => i.src), wide: [...new Set(wide)], text: /undefined|NaN|\[object/.exec(document.querySelector('main').textContent)?.[0], table: [...document.querySelectorAll('.tw')].filter(t => t.scrollWidth > t.clientWidth + 1).length, lines: document.querySelectorAll('.line').length, talk: document.querySelectorAll('.do').length, h: document.body.scrollHeight }; }, list);
    if (r.blank || r.broken.length || r.wide.length || r.text || r.table) fail(h + ' ' + JSON.stringify(r)); return r;
  };
  if (tabs) {
    const sub = () => p.$$eval('.list a[href], main .tab', L => L.map(a => a.getAttribute('href').slice(1)));
    for (const t of tabs) {
      await open(t); const S = t === 'heroes' ? ['patia', 'doulun', 'alus', 'claire', 'begg', 'fion'].map(k => 'heroes/' + k) : await sub();
      for (const h of S.length ? S : [t]) { await open(h); const r = await look(h, h === S[0] || !S.length || t === 'folk'); if (/^story.f/.test(h)) r.lines = await p.evaluate(() => { [...document.querySelectorAll('.body .tabs button')].find(b => b.textContent === '全部').click(); return document.querySelectorAll('.line').length; }); sum.n++; sum.all += r.n; if (r.h > sum.max) { sum.max = r.h; sum.at = h; } sum.lines += r.lines; if (t === 'story' && !r.lines && !r.talk && h !== 'story/93') fail(h + ' 沒有台詞'); if (/heroes|cast/.test(t)) for (let i = 1, n = (await p.$$('.acts .tabs button')).length; i < n; i++) { await p.evaluate(i => document.querySelectorAll('.acts .tabs button')[i].click(), i); await new Promise(r => setTimeout(r, 120)); await look(h + ' 第' + (i + 1) + '個動作'); } }
      console.log('看完', t, Math.round((Date.now() - mine) / 1000) + ' 秒');
    }
    if (!last) return;
    await open('story/1'); const hit = await p.evaluate(async () => { const q = document.querySelector('.find input'); q.value = '卡莉蓮恩'; q.dispatchEvent(new Event('input')); await new Promise(r => setTimeout(r, 300)); const t = document.querySelector('.body .lead').textContent, n = document.querySelectorAll('.body .line').length; q.value = ''; q.dispatchEvent(new Event('input')); return [t, n, document.querySelector('.body h2').textContent]; }); console.log('搜尋：' + hit.join('｜')); if (!hit[1] || hit[2] === '搜尋結果') fail('搜尋不對');
    await open('sound'); for (const s of await p.$$('.sfx1')) await s.evaluate(e => e.click()); for (const t of await p.$$('.tracks button')) { const ok = await t.evaluate(async e => { e.click(); const a = document.querySelector('.player audio'); for (let i = 0; i < 40 && a.readyState < 3; i++) await new Promise(r => setTimeout(r, 25)); return a.readyState >= 2 && !a.error; }); if (!ok) fail('放不出來 ' + await t.evaluate(e => e.textContent)); }
  }
  else for (const [i, h] of want.entries()) { const [u, click] = h.split('@'); await open(u); if (click) await p.evaluate(t => { const [n, y] = t.split(':'); if (n) [...document.querySelectorAll('main button')].find(b => b.textContent === n).click(); if (y) scrollTo(0, +y); }, click); await new Promise(r => setTimeout(r, 400)); await p.screenshot({ path: path.join(dir, `shots/guide_pc_${i}.png`) }); }
}
try {
  if (want.length) await look3(); else { const back = look3(['story']); await new Promise(r => setTimeout(r, 1500)); await Promise.all([back, look3(['intro', 'heroes', 'cast', 'foes', 'folk', 'atlas', 'battle', 'items', 'notes', 'sound'], true)]); console.log(`${sum.n} 頁、${sum.all} 個小圖、${sum.lines} 句台詞，最長的一頁 ${sum.at} ${sum.max} 像素`); }
} finally { await b.close(); }
console.log(bad ? '有問題' : '設定集檢查通過'); process.exit(bad ? 1 : 0);

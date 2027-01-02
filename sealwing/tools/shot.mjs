// 截圖和操作測試：用真的 Chrome 開 game/index.html。
// SHOT_PAGE：改開別的頁（比較舊版用，放在 tools/ 底下的相對路徑）。
// 用法：bash tools/shot.sh '<步驟 JSON>'。步驟：{go:"條件或台詞"} {until:"條件或台詞"} {warp:[x,z,方向]} {wait:毫秒} {hold:"ArrowRight",ms:800} {press:"KeyZ"} {click:[x,y]} {shot:"名稱"} {eval:"程式"}
import puppeteer from 'puppeteer-core';
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), [prof, chrome, steps, size = '1600x900'] = process.argv.slice(2), [w, h] = size.split('x').map(Number);
const b = await puppeteer.launch({ executablePath: chrome, userDataDir: prof, headless: true, defaultViewport: { width: w, height: h }, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files', '--mute-audio'] });
let bad = 0; const MAX = +process.env.SHOT_MAX || 0; if (MAX) setTimeout(async () => { console.log('超過', MAX, '秒，先停'); await b.close().catch(() => { }); process.exit(2); }, MAX * 1000);      // SHOT_MAX：最多跑幾秒，時間到自己把 Chrome 關好（從外面砍會留下關不掉的 Chrome）。SHOT_STOP=1：等不到就拍一張 stuck 馬上結束
try {
  const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('ERR', e.message); }); p.on('console', m => ['error', 'warn'].includes(m.type()) && (bad++, console.log(m.type(), m.text().slice(0, 600))));
  const t0 = Date.now(); await p.goto(pathToFileURL(path.join(dir, process.env.SHOT_PAGE || '../game/index.html')).href); await p.waitForFunction('window.__sw && window.__sw.ready', { timeout: 40000 }); console.log('載入', Date.now() - t0, 'ms');
  console.log(await p.evaluate(() => { const g = __sw.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; }));
  for (const s of JSON.parse(steps)) {
    if (s.click) await p.mouse.click(...s.click); if (s.warp) await p.evaluate(a => __sw.warp(...a), s.warp); if (s.press) await p.keyboard.press(s.press); if (s.hold) { const ks = [].concat(s.hold); for (const k of ks) await p.keyboard.down(k); await new Promise(r => setTimeout(r, s.ms || 500)); if (s.shot) await p.screenshot({ path: path.join(dir, 'shots', s.shot + '.png') }); for (const k of ks) await p.keyboard.up(k); }
    // go：一直按 Z（下一句）到條件成立，或對話框出現這段文字；until：只等不按
    const ok = s.go || s.until; if (ok) { const t = Date.now(), f = /[_.(]/.test(ok) ? ok : `document.querySelector('#dlg').classList.contains('end')&&document.querySelector('#dlg .text').textContent.includes('${ok}')`; while (!await p.evaluate(f)) { if (Date.now() - t > (s.ms || 25000)) { bad++; console.log('等不到', ok, await p.evaluate(() => [__sw.g.mode, __sw.g.era, document.querySelector('#dlg .text').textContent.slice(0, 40)].join(' '))); if (process.env.SHOT_STOP) { await p.screenshot({ path: path.join(dir, 'shots', 'stuck.png') }); await b.close(); process.exit(1); } break; } if (s.go) await p.keyboard.press('KeyZ'); await new Promise(r => setTimeout(r, s.go ? 90 : 25)); } }
    if (s.wait) await new Promise(r => setTimeout(r, s.wait)); if (s.shot && !s.hold) await p.screenshot({ path: path.join(dir, 'shots', s.shot + '.png') }); if (s.eval) console.log(JSON.stringify(await p.evaluate(s.eval)));
  }
  const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 1500 ? requestAnimationFrame(f) : r(n / 1.5); }; requestAnimationFrame(f); })); console.log('每秒', fps.toFixed(0), '格', JSON.stringify(await p.evaluate(() => __sw.renderer.info.render)));
} finally { await b.close(); }
process.exit(bad ? 1 : 0);

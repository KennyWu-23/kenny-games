// 截圖和操作測試：用真的 Chrome 開 game/index.html。
// 用法：bash tools/shot.sh '<步驟 JSON>'。步驟：{warp:[x,z,方向]} {wait:毫秒} {hold:"ArrowRight",ms:800} {press:"KeyZ"} {shot:"名稱"} {eval:"程式"}
import puppeteer from 'puppeteer-core';
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), [prof, chrome, steps, size = '1600x900'] = process.argv.slice(2), [w, h] = size.split('x').map(Number);
const b = await puppeteer.launch({ executablePath: chrome, userDataDir: prof, headless: true, defaultViewport: { width: w, height: h }, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files', '--mute-audio'] });
let bad = 0;
try {
  const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('ERR', e.message); }); p.on('console', m => ['error', 'warn'].includes(m.type()) && (bad++, console.log(m.type(), m.text().slice(0, 600))));
  const t0 = Date.now(); await p.goto(pathToFileURL(path.join(dir, '../game/index.html')).href); await p.waitForFunction('window.__sw && window.__sw.ready', { timeout: 40000 }); console.log('載入', Date.now() - t0, 'ms');
  console.log(await p.evaluate(() => { const g = __sw.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; }));
  for (const s of JSON.parse(steps)) {
    if (s.warp) await p.evaluate(a => __sw.warp(...a), s.warp); if (s.press) await p.keyboard.press(s.press); if (s.hold) { const ks = [].concat(s.hold); for (const k of ks) await p.keyboard.down(k); await new Promise(r => setTimeout(r, s.ms || 500)); if (s.shot) await p.screenshot({ path: path.join(dir, 'shots', s.shot + '.png') }); for (const k of ks) await p.keyboard.up(k); }
    if (s.wait) await new Promise(r => setTimeout(r, s.wait)); if (s.shot && !s.hold) await p.screenshot({ path: path.join(dir, 'shots', s.shot + '.png') }); if (s.eval) console.log(JSON.stringify(await p.evaluate(s.eval)));
  }
  const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 1500 ? requestAnimationFrame(f) : r(n / 1.5); }; requestAnimationFrame(f); })); console.log('每秒', fps.toFixed(0), '格', JSON.stringify(await p.evaluate(() => __sw.renderer.info.render)));
} finally { await b.close(); }
process.exit(bad ? 1 : 0);

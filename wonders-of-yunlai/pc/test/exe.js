'use strict';
// 打包好的 exe 真的開一次：node --experimental-websocket test/exe.js（視窗模式、靜音，約 15 秒；用正式的存檔位置，已經有存檔就不跑）
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), exe = path.join(__dirname, '../dist/Wonders of Yunlai-win32-x64/WondersOfYunlai.exe'), D = path.join(process.env.APPDATA, 'WondersOfYunlai'), wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  if (fs.existsSync(path.join(D, 'settings.json'))) return console.log('已經有玩過的紀錄，不動它，跳過');
  fs.mkdirSync(D, { recursive: true }); fs.writeFileSync(path.join(D, 'settings.json'), JSON.stringify({ yunlai_lang: 'tw', yunlai_cfg: JSON.stringify({ bgm: 0, sfx: 0, va: 3, kv: 3 }), fullscreen: false }));
  const t0 = Date.now(), p = spawn(exe, ['--remote-debugging-port=9333'], { stdio: 'ignore' }); let u; for (let i = 0; i < 60 && !u; i++) { await wait(200); u = await fetch('http://127.0.0.1:9333/json').then(r => r.json()).then(l => (l.find(x => x.type === 'page') || {}).webSocketDebuggerUrl).catch(() => null); }
  if (!u) { console.log('NG 連不上', p.exitCode); p.kill(); return; }
  const w = new WebSocket(u); await new Promise(r => { w.onopen = r; }); let id = 0; const js = s => new Promise(r => { const n = ++id; const h = m => { const o = JSON.parse(m.data); if (o.id === n) { w.removeEventListener('message', h); r(o.result.result ? o.result.result.value : o); } }; w.addEventListener('message', h); w.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression: s, awaitPromise: true, returnByValue: true } })); });
  let ok = false; for (let i = 0; i < 100 && !ok; i++) { ok = await js('!!(window.G && G.st && G.st.mode === "title")') === true; await wait(100); }
  console.log((ok ? 'OK' : 'NG') + ' exe 開得起來，' + ((Date.now() - t0) / 1000).toFixed(1) + ' 秒到標題；錯誤：' + (await js('document.getElementById("err").textContent') || '沒有'));
  const fps = 'new Promise(r => { const T = []; const f = t => { T.push(t); T.length < 180 ? requestAnimationFrame(f) : r(((T.length - 1) * 1000 / (T.at(-1) - T[0])).toFixed(1) + " 格／秒，最慢一格 " + Math.max(...T.slice(1).map((t, i) => t - T[i])).toFixed(0) + " 毫秒"); }; requestAnimationFrame(f); })';
  await wait(1500); console.log('   視窗：' + await js('innerWidth + "×" + innerHeight + "，倍率 " + devicePixelRatio') + '；' + await js(fps)); await js('PC.setFull(true)'); await wait(1500); console.log('   全螢幕：' + await js('innerWidth + "×" + innerHeight + "（螢幕 " + screen.width + "×" + screen.height + "）"') + '；' + await js(fps)); console.log((await js('innerWidth === screen.width && innerHeight === screen.height') ? 'OK' : 'NG') + ' 全螢幕填滿');
  await js('localStorage.setItem("kenny_games_adventure_slot9", JSON.stringify({ hero: 0, t: 1 }))'); console.log((fs.existsSync(path.join(D, 'saves/slot10.json')) ? 'OK' : 'NG') + ' 存檔寫到 ' + D); await js('PC.quit()').catch(() => 0); await Promise.race([new Promise(r => p.on('exit', r)), wait(5000)]); console.log((p.exitCode === 0 ? 'OK' : 'NG') + ' 從選單離開，程式真的關掉 ' + p.exitCode); if (p.exitCode === null) p.kill();
  for (const f of ['saves/slot10.json', 'settings.json', 'settings.json.bak']) fs.rmSync(path.join(D, f), { force: true }); process.exit(0); // 只清這次測試放的檔案
})();

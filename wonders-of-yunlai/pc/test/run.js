'use strict';
// PC 版檢查：在看不見的視窗裡真的把遊戲跑起來。用法（在 pc/）：npx electron test/run.js [tw|cn|en]，圖存在 test/out/
// 使用者資料固定放 test/.data，只清存檔、不換資料夾（一直開新的設定檔會鎖住 Windows 帳號）
const { app, ipcMain } = require('electron'), fs = require('fs'), path = require('path'), lang = process.argv.find(a => /^(tw|cn|en)$/.test(a)) || 'tw';
const dir = path.join(__dirname, '.data'), out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true }); fs.rmSync(path.join(dir, 'saves'), { recursive: true, force: true }); fs.rmSync(path.join(dir, 'settings.json'), { force: true }); fs.rmSync(path.join(dir, 'settings.json.bak'), { force: true });
fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({ yunlai_lang: lang, fullscreen: false }));
global.YUNLAI_TEST = { dir, win: { width: 1280, height: 720, useContentSize: true, minWidth: 0 } };
const got = []; ipcMain.on('ach', (_, id) => got.push(id));
const log = [], ok = (n, v, x) => { log.push(v); console.log((v ? 'OK ' : 'NG ') + n + (x === undefined ? '' : ' ' + x)); }, wait = ms => new Promise(r => setTimeout(r, ms));
app.on('browser-window-created', (_, w) => {
  const c = w.webContents, js = s => c.executeJavaScript(s), key = async (k, ms = 60) => { c.sendInputEvent({ type: 'keyDown', keyCode: k }); await wait(ms); c.sendInputEvent({ type: 'keyUp', keyCode: k }); await wait(140); };
  const shot = async n => fs.writeFileSync(path.join(out, lang + '_' + n + '.png'), (await c.capturePage()).toPNG()), until = async (s, ms = 20000) => { for (let t = 0; t < ms; t += 100) { if (await js(s).catch(() => false)) return true; await wait(100); } return false; };
  c.setFrameRate(60); c.on('console-message', e => { if ((/error/i.test(e.level) || /Refused/.test(e.message)) && !/example\.com/.test(e.message)) { ok('沒有錯誤訊息', false, e.message.slice(0, 200)); } });
  c.once('did-finish-load', async () => { try {
    ok('遊戲載入完成', await until('!!(window.G && G.st && G.st.mode === "title" && G.logo && G.logo.complete)')); await until('G.world.prep("hub", 9)'); await wait(1500);
    ok('畫面上沒有錯誤', !(await js('document.getElementById("err").textContent')), await js('document.getElementById("err").textContent'));
    ok('語言', await js('LANG.id') === lang, await js('LANG.id'));
    ok('字型用附上的檔案', await js('[...document.fonts].filter(f => f.status === "loaded").length') >= 2, await js('[...document.fonts].filter(f => f.status === "loaded").map(f => f.family).join("、")'));
    ok('網頁碰不到電腦', await js('typeof require + typeof process') === 'undefinedundefined'); ok('連不到網路', await js('fetch("https://example.com").then(() => false, () => true)'));
    await shot('title'); await key('Up'); ok('標題最後一項是離開', await js('G.st.menu') === 4);
    await key('Up'); await key('Up'); await key('z'); ok('打開設定', await js('!!G.st.cfgUI')); await key('Down'); await key('Down'); await key('Down'); await key('Down'); await wait(200); await shot('cfg');
    await key('Up'); await key('Right'); ok('設定寫進檔案', /autosave\\?":false/.test(fs.readFileSync(path.join(dir, 'settings.json'), 'utf8'))); await key('Escape');
    await js('G.st.menu = 3; 0'); await key('z'); await wait(200); await shot('help'); await key('z'); await js('G.st.cfgUI = { sel: 5, keys: { sel: 0 } }; 0'); await wait(200); await shot('keys'); await js('G.st.cfgUI = null; 0');
    // 手把：做一支假的手把，按 A，提示要換成手把的按鈕
    await js('window.PADB = Array.from({ length: 17 }, () => ({ pressed: false })); navigator.getGamepads = () => [{ connected: true, buttons: PADB, axes: [0, 0] }]; 0'); await js('PADB[13].pressed = true; 0'); await wait(150); await js('PADB[13].pressed = false; 0'); await wait(250); await shot('pad');
    await js('G.st.menu = 0; PADB[0].pressed = true; 0'); await wait(150); await js('PADB[0].pressed = false; 0'); await wait(300); ok('手把按 A 進到選角', await js('G.st.mode') === 'select', await js('G.st.mode'));
    ok('有聲音（手把按下去就開）', await js('G.audio() && G.audio().state') === 'running', await js('G.audio() && G.audio().state'));
    await js('delete navigator.getGamepads; 0'); await key('z'); ok('進到開場', await until('G.st.mode === "intro"')); for (let i = 0; i < 60 && await js('G.st.mode') !== 'play'; i++) await key('Escape');
    ok('進到遊戲', await until('G.st.mode === "play" && !G.st.fade')); for (let i = 0; i < 40 && await js('!!G.st.dialog'); i++) await key('z'); await wait(1000); await shot('play'); await js('G.st.talker = null; G.dev.talkTo("tudi"); G.st.dialog.n = 1e4; 0'); await wait(400); await shot('talk'); ok('對話沒有超出框（附上的字型）', await js('G.st.dialog.pg.flat().every(l => 70 + G.tw(l) * (G.lang === "en" ? 7 : 8) < 303)')); await js('G.st.dialog = null; 0'); await wait(200);
    // 存檔：從選單存一次，檔案要在，內容要對
    await key('Escape'); await wait(200); ok('暫停選單', await js('!!G.st.pause')); await shot('pause'); const rows = await js('G.st.pause.sel'); void rows;
    await js('G.st.flags.boss_cellar = true; 0'); for (let i = 0; i < 10 && !(await js('!!G.st.slots')); i++) { await key('z'); if (await js('!!(G.st.slots)')) break; if (await js('!!(G.st.cfgUI || G.st.book || G.st.ebook || (G.st.pause && (G.st.pause.treasure || G.st.pause.map || G.st.pause.items || G.st.pause.quest)))')) await key('Escape'); if (!(await js('!!G.st.pause'))) await key('Escape'); await key('Down'); }
    ok('找得到存檔', await js('!!G.st.slots')); await js('G.st.slots && (G.st.slots.sel = 1); 0'); await key('z'); await wait(300); const f = path.join(dir, 'saves/slot02.json'); ok('存檔寫成檔案', fs.existsSync(f) && JSON.parse(fs.readFileSync(f)).flags.boss_cellar === true);
    await key('z'); await wait(300); ok('存第二次留下備份', fs.existsSync(f + '.bak'));
    await js('G.st.slots = null; G.st.pause = null; 0'); await wait(1300); ok('成就通知送出去（只有該有的那個）', got.join() === 'ACH_BOSS_01', got.join());
    // 存檔壞掉（寫到一半停電）：要用備份救回來；重新開啟後讀得到
    fs.writeFileSync(f, '{"hero":0,"ma'); await js('window.ACHS = []; 0'); c.reload(); await wait(500); ok('重新載入', await until('!!(window.G && G.st && G.st.mode === "title")')); await wait(800);
    ok('壞掉的存檔用備份救回來', await js('!!(JSON.parse(localStorage.kenny_games_adventure_slot1 || "{}").flags || {}).boss_cellar')); ok('關掉重開，設定還在', await js('JSON.parse(localStorage.yunlai_cfg).autosave') === false);
    let n = null; try { n = require('steamworks.js'); } catch (e) { n = e.message; } ok('Steam 元件載得進來（沒有真的連 Steam）', !!n && typeof n.init === 'function', typeof n === 'string' ? n : '');
    console.log((log.every(Boolean) ? 'OK 全部 ' : 'NG 有問題 ') + log.filter(Boolean).length + '／' + log.length); } catch (e) { console.log('NG 檢查中斷', e.stack); } app.exit(log.every(Boolean) ? 0 : 1); });
  setTimeout(() => { console.log('NG 超過時間'); app.exit(1); }, 75000);
});
require('../build/app/main.js');

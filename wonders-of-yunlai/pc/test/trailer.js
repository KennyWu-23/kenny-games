'use strict';
// 錄預告片的素材：真的玩遊戲，時間由這支程式一格一格推（每秒 60 格），所以電腦再慢也不會掉格。用法（在 pc/，先跑過 node build.js）：
//   npx electron test/trailer.js tw|cn|en 片段名稱…   每段存成 test/out/trailer/<語言>_<名稱>.mp4 和 .json（音效在第幾格）；剪接在 tools/trailer.py
//   npx electron test/trailer.js scout 地圖…          找取景點：每張地圖挑幾條走得通的路拍縮圖
const { app } = require('electron'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const A = process.argv.slice(2), lang = A.find(a => /^(tw|cn|en)$/.test(a)) || 'tw', names = A.filter(a => !/^(tw|cn|en|scout)$/.test(a) && !a.startsWith('-') && !/trailer\.js$/.test(a)), scout = A.includes('scout');
const dir = path.join(__dirname, '.data'), out = path.join(__dirname, 'out/trailer'), wait = ms => new Promise(r => setTimeout(r, ms)), FF = process.env.FFMPEG;
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(dir, { recursive: true }); fs.rmSync(path.join(dir, 'saves'), { recursive: true, force: true });
fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({ yunlai_lang: lang, fullscreen: false }));
app.commandLine.appendSwitch('force-device-scale-factor', '1');
global.YUNLAI_TEST = { dir, win: { width: 1920, height: 1200, useContentSize: true, minWidth: 0 } }; // 遊戲是 16:10，錄 1920×1200 再裁成 16:9
const shots = fs.readFileSync(path.join(__dirname, 'store_shots.js'), 'utf8'), LIB = fs.readFileSync(path.join(__dirname, '../../tools/checks/q_lib.js'), 'utf8') + /\+ `\n([\s\S]*?)const snap = /.exec(shots)[1] + /const put = .*\n/.exec(shots)[0] + `
const hold = (c, on) => { (window.HELD = window.HELD || {}); if (!!HELD[c] === !!on) return; HELD[c] = on; (on ? dn : up)(c); }, KD = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'];
const go4 = (dx, dy) => { hold('ArrowRight', dx > 0); hold('ArrowLeft', dx < 0); hold('ArrowDown', dy > 0); hold('ArrowUp', dy < 0); }, tap = async c => { dn(c); await W(40); up(c); };
const at = (x, y, d) => { P.x = x * 16 + 8; P.y = y * 16 + 13; if (d != null) P.dir = d; }, clear = () => { st.ents = st.ents.filter(e => !e.enemy); }, rec = () => { window.REC = true; }, cut = () => { window.REC = false; window.DONE = true; };
const frame = () => new Promise(r => NEXT.push(r)); await ready(); G.noAhead = true;
`;
// 時間改成假的：performance.now、計時器、每格更新都由 STEP 推
const HOOK = `{ let vt = performance.now(), id = 1, T = [], Q = []; const real = window.setTimeout.bind(window); window.NEXT = []; window.SND = []; window.REC = false; window.DONE = false; window.FN = 0; window.OFF = 0; let s = 12345; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  performance.now = () => vt; window.setTimeout = (f, ms = 0, ...a) => { T.push({ t: vt + Math.max(1, ms), f, a, id: ++id }); return id; }; window.clearTimeout = i => { T = T.filter(o => o.id !== i); }; window.requestAnimationFrame = f => { Q.push(f); return ++id; };
  const C = document.createElement('canvas'); C.width = 1920; C.height = 1080; const c = C.getContext('2d'), cv = document.getElementById('game'), flush = async () => { for (let i = 0; i < 12; i++) await null; }, pl = G.sound.play; G.sound.play = (n, v, p, w) => { if (window.REC) SND.push([FN, n, v, p || 1, w || 0]); };
  const dw = G.world.draw; G.world.draw = (...a) => { if (window.SAFE && G.st.p) { G.st.p.inv = 0; G.st.toast = null; } return dw.apply(G.world, a); };
  window.STEP = async () => { vt += 1000 / 60; for (let g = 0; g < 9; g++) { const d = T.filter(o => o.t <= vt).sort((a, b) => a.t - b.t); if (!d.length) break; T = T.filter(o => o.t > vt); for (const o of d) { o.f(...o.a); await flush(); } } if (window.SAFE && G.st.p) G.st.p.inv = 0.05; const q = Q; Q = []; q.forEach(f => f(vt)); const n = NEXT; NEXT = []; n.forEach(f => f()); await flush();
    if (!window.REC) return ''; c.drawImage(cv, 0, -OFF * 6); FN++; return C.toDataURL('image/jpeg', 0.96); };
  window.RUN = async n => { for (let i = 0; i < n && !window.REC && !window.DONE; i++) await STEP(); return window.REC || window.DONE; }; window.REALT = real; } 0`;
const CLIPS = require('./trailer_clips.js');
app.on('browser-window-created', (_, w) => { const c = w.webContents, js = s => c.executeJavaScript(s); c.setAudioMuted(true); c.setFrameRate(60);
  c.on('console-message', e => { if (/error/i.test(e.level)) console.log('ERR ' + e.message.slice(0, 300)); });
  const until = async (s, ms = 30000) => { for (let t = 0; t < ms; t += 100) { if (await js(s).catch(() => 0)) return 1; await wait(100); } return 0; };
  c.once('did-finish-load', async () => { try { w.setContentSize(1920, 1200);
    for (const name of scout ? names : names.length ? names : Object.keys(CLIPS)) { const K = scout ? { q: `map=${name}&hero=0`, code: CLIPS.scout } : CLIPS[name]; if (!K) { console.log('沒有這一段：' + name); continue; } const t0 = Date.now();
      await c.loadURL('yunlai://game/index.html?' + K.q); if (!await until('!!(window.G && G.st && (G.st.mode === "play" || G.st.mode === "intro") && !G.st.fade && G.sound.ready())')) { console.log('NG ' + name + ' 進不去'); continue; }
      await wait(1500); await js(HOOK); if (K.off) await js(`OFF = ${K.off}; 0`); if (K.nohud) await js('G.noHud = true; 0');
      let end = null; js(`(async () => { ${K.raw ? '' : LIB}\n${K.code}\n})()`).then(r => { end = r || 'ok'; js('DONE = true; 0').catch(() => 0); }, e => { end = 'ERR ' + e; js('DONE = true; 0').catch(() => 0); });
      if (scout) { while (end === null) await js('STEP().then(() => 0)'); fs.writeFileSync(path.join(out, 'scout_' + name + '.jpg'), Buffer.from(end.split(',')[1], 'base64')); console.log('scout ' + name); continue; }
      for (let i = 0; i < 400 && !await js('RUN(15)') && end === null; i++) if (Date.now() - t0 > 60000) break;
      if (end !== null || !await js('REC')) { console.log('NG ' + name + ' 沒開始錄 ' + end); continue; }
      const f = path.join(out, `${lang}_${name}`), N = Math.round(K.sec * 60), p = spawn(FF, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '60', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', f + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] }); const fin = new Promise(r => p.on('close', r)); let n = 0;
      while (n < N) { const d = await js('STEP()'); if (!d) break; n++; if (!p.stdin.write(Buffer.from(d.slice(23), 'base64'))) await new Promise(r => p.stdin.once('drain', r)); }
      p.stdin.end(); await fin; fs.writeFileSync(f + '.json', JSON.stringify({ n, snd: await js('SND'), note: await js('window.NOTE || []'), name: await js('(G.maps[G.st.map] || {}).name') })); console.log(`${name} ${n}/${N} 格，${((Date.now() - t0) / 1000).toFixed(0)} 秒 ${end && end !== 'ok' ? end : ''}` + await js('document.getElementById("err").textContent')); }
    app.exit(0); } catch (e) { console.log('NG ' + e.stack); app.exit(1); } });
  setTimeout(() => { console.log('NG 超過時間'); app.exit(1); }, 590000); });
require('../build/app/main.js');

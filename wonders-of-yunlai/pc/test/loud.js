'use strict';
// PC 版量音量：真的跑遊戲，把送到喇叭的聲音錄下來，印出每一格音量「聽起來多大聲」（LUFS，數字越小越小聲；電腦遊戲大多在 -18～-24，流行歌大約 -14）
// 用法（在 pc/，先 node build.js；FFMPEG＝ffmpeg 的路徑）：npx electron test/loud.js 哪一種 [格數,格數…]；哪一種：m 小鎮音樂、f 魔王戰音樂、s 揮武器的音效、b 魔王戰全部（一次約 50 秒，看小鎮音樂 10 格 -29 左右、預設 5 格 -38 左右）；格數沒寫就量 10,5。每一格都從曲子開頭錄，才能互相比。資料放 test/.data，全程靜音
const { app } = require('electron'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const KIND = process.argv.find(a => /^[mfsb]$/.test(a)) || 'm', LV = (process.argv.find(a => /^\d+(,\d+)*$/.test(a)) || '10,5').split(',').map(Number), dir = path.join(__dirname, '.data'), out = path.join(__dirname, 'out/loud'), wait = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({ yunlai_lang: 'tw', fullscreen: false }));
global.YUNLAI_TEST = { dir, win: { width: 1280, height: 720, useContentSize: true, minWidth: 0 } };
// 所有接到喇叭的線都再接一條到錄音機
const TAP = `{ const o = AudioNode.prototype.connect; window.REC = null; AudioNode.prototype.connect = function (d, ...a) { if (d instanceof AudioDestinationNode && !this.tap) { const ac = d.context; if (!window.TP) { const p = window.TP = ac.createScriptProcessor(4096, 2, 2); p.tap = 1; p.onaudioprocess = e => { if (REC) REC.push([e.inputBuffer.getChannelData(0).slice(), e.inputBuffer.getChannelData(1).slice()]); }; o.call(p, d); } o.call(this, TP); } return o.call(this, d, ...a); }; } 0`;
const GRAB = `(() => { const R = REC; REC = null; const n = R.length * 4096, f = new Float32Array(n * 2); R.forEach(([l, r], k) => { for (let i = 0; i < 4096; i++) { f[(k * 4096 + i) * 2] = l[i]; f[(k * 4096 + i) * 2 + 1] = r[i]; } }); const u = new Uint8Array(f.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return [G.audio().sampleRate, btoa(s)]; })()`;
app.on('browser-window-created', (_, w) => { const c = w.webContents, js = s => c.executeJavaScript(s), tap = async k => { c.sendInputEvent({ type: 'keyDown', keyCode: k }); await wait(50); c.sendInputEvent({ type: 'keyUp', keyCode: k }); await wait(90); }; c.setAudioMuted(true); c.setFrameRate(60);
  const rec = async (name, sec, busy) => { await js('REC = []; 0'); const t = Date.now(); while (Date.now() - t < sec * 1000) { if (busy) await busy(); else await wait(100); } const [sr, b] = await js(GRAB), f = path.join(out, name + '.f32'); fs.writeFileSync(f, Buffer.from(b, 'base64'));
    const e = spawnSync(process.env.FFMPEG, ['-hide_banner', '-nostats', '-f', 'f32le', '-ar', sr, '-ac', '2', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, s = e.slice(e.lastIndexOf('Summary')); return [/I:\s+(\S+) LUFS/.exec(s), /Peak:\s+(\S+) dBFS/.exec(s)].map(m => m ? m[1] : '？'); };
  c.once('did-finish-load', async () => { try {
    for (let i = 0; i < 200 && !(await js('!!(window.G && G.st && G.st.mode === "title" && G.sound.ready())').catch(() => 0)); i++) await wait(100);
    await js(TAP); await tap('z'); await wait(300); if (await js('G.st.mode') !== 'select') await tap('z'); await tap('z'); await wait(2500);
    const SC = [
      ['小鎮音樂', 1, 0, `G.dev.loadMap('hub', 20, 14, 0)`, 12],
      ['魔王戰音樂', 1, 0, `{ const b = G.maps.cellar.ents.find(e => e.type === 'boss' && !e.guard); G.dev.loadMap('cellar', b.x, b.y + 3, 0); G.dev.enterRoom(); }`, 12],
      ['揮武器的音效', 0, 1, `G.dev.loadMap('hub', 20, 14, 0)`, 4, () => tap('z')],
      ['魔王戰全部', 1, 1, `{ const b = G.maps.cellar.ents.find(e => e.type === 'boss' && !e.guard); G.dev.loadMap('cellar', b.x, b.y + 3, 0); G.dev.enterRoom(); }`, 12, () => tap('z')]];
    await js(`setInterval(() => { const p = G.st.p; if (p) { p.hp = p.maxHp; p.inv = 9; } G.st.dialog = null; }, 50); 0`);
    for (const [n, m, s, go, sec, busy] of SC.filter((q, i) => 'mfsb'[i] === KIND)) { await js(`{ ${go} } G.st.mode = 'play'; 0`); const L = [];
      for (const v of LV) { await js(`G.dev.cfg.bgm = 0; 0`); await wait(v === LV[0] ? 2000 : 800); await js(`G.dev.cfg.bgm = ${m * v}; G.dev.cfg.sfx = ${s * v}; 0`); for (let i = 0; m && i < 80 && !(await js('{ const n = G.orch.now(); !!n && !n.wait }')); i++) await wait(50); await wait(1500); if (n === '揮武器的音效') await js(`G.st.ents.length = 0; 0`); const [i, p] = await rec(n + v, sec, busy); L.push(`${v} 格 ${i}（最高 ${p}）`); }
      console.log(n + '：' + L.join('　')); }
    console.log('曲子', await js('JSON.stringify(G.orch.now())'));
  } catch (e) { console.log('NG', e.stack); } app.exit(0); }); setTimeout(() => { console.log('NG 超過時間'); app.exit(1); }, 90000); });
require(path.join(__dirname, '../build/app/main.js'));

// 打包：game/src/main.js → game/app.js（一個檔案，直接點兩下 index.html 也能玩，不用開伺服器）
//       game/src/guide.js → docs/guide.js（設定集的數值、台詞、動作都從遊戲的程式拿，改遊戲之後重新 build 就會跟著更新）
import { build, context } from 'esbuild';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = p => path.join(root, p);
const base = { bundle: true, format: 'iife', target: 'es2021', minify: true, legalComments: 'eof', logLevel: 'info' };
// 音樂太大，不包進 app.js：每首另外做成 game/music/曲名.js，遊戲要放的時候才載入（GitHub 一個檔案不能超過 100 MB）
const song = { name: 'song', setup(b) { b.onLoad({ filter: /\.ogg$/ }, a => { const n = path.basename(a.path, '.ogg'), f = at(`game/music/${n}.js`), t = `(window.SONG ||= {}).${n} = '${readFileSync(a.path).toString('base64')}';\n`; mkdirSync(at('game/music'), { recursive: true }); if (!existsSync(f) || readFileSync(f, 'utf8') !== t) writeFileSync(f, t); return { contents: `export default '${n}';`, loader: 'js' }; }); } };
// 居民、怪物、坐躺跪的姿勢也一樣：每張另外做成 game/pics/名字.js，開場時載入
const folk = { name: 'folk', setup(b) { b.onLoad({ filter: /assets[\\/](folk|foe)[\\/].*\.webp$/ }, a => { const n = path.basename(a.path, '.webp'), f = at(`game/pics/${n}.js`), t = `(window.PICS ||= {}).${n} = 'data:image/webp;base64,${readFileSync(a.path).toString('base64')}';\n`; mkdirSync(at('game/pics'), { recursive: true }); if (!existsSync(f) || readFileSync(f, 'utf8') !== t) writeFileSync(f, t); return { contents: `export default '${n}';`, loader: 'js' }; }); } };
const game = { ...base, entryPoints: [at('game/src/main.js')], outfile: at('game/app.js'), loader: { '.png': 'dataurl', '.webp': 'dataurl', '.glsl': 'text' }, plugins: [song, folk] };
const script = { name: 'script', setup(b) { b.onResolve({ filter: /^script:/ }, a => ({ path: at('game/src/' + a.path.slice(7)), namespace: 'script' })); b.onLoad({ filter: /.*/, namespace: 'script' }, a => ({ contents: readFileSync(a.path, 'utf8'), loader: 'text', watchFiles: [a.path] })); } };   // script:檔名＝把劇本當文字讀進來
const guide = { ...base, entryPoints: [at('game/src/guide.js')], outfile: at('docs/guide.js'), loader: { '.ogg': 'empty' }, plugins: [script] };
if (process.argv.includes('--watch')) for (const o of [game, guide]) await (await context(o)).watch(); else await Promise.all([build(game), build(guide)]);

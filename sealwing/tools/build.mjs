// 打包：game/src/main.js → game/app.js（一個檔案，直接點兩下 index.html 也能玩，不用開伺服器）
//       game/src/guide.js → docs/guide.js（設定集的數值、台詞、動作都從遊戲的程式拿，改遊戲之後重新 build 就會跟著更新）
import { build, context } from 'esbuild';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = p => path.join(root, p);
const base = { bundle: true, format: 'iife', target: 'es2021', minify: true, legalComments: 'eof', logLevel: 'info' };
const game = { ...base, entryPoints: [at('game/src/main.js')], outfile: at('game/app.js'), loader: { '.png': 'dataurl', '.webp': 'dataurl', '.ogg': 'dataurl', '.mp3': 'dataurl', '.glsl': 'text' } };
const script = { name: 'script', setup(b) { b.onResolve({ filter: /^script:/ }, a => ({ path: at('game/src/' + a.path.slice(7)), namespace: 'script' })); b.onLoad({ filter: /.*/, namespace: 'script' }, a => ({ contents: readFileSync(a.path, 'utf8'), loader: 'text', watchFiles: [a.path] })); } };   // script:檔名＝把劇本當文字讀進來
const guide = { ...base, entryPoints: [at('game/src/guide.js')], outfile: at('docs/guide.js'), loader: { '.ogg': 'empty' }, plugins: [script] };
if (process.argv.includes('--watch')) for (const o of [game, guide]) await (await context(o)).watch(); else await Promise.all([build(game), build(guide)]);
